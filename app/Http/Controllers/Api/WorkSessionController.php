<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\WorkSessionResource;
use App\Models\WorkSession;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WorkSessionController extends Controller
{
    public function clockIn(Request $request): JsonResponse
    {
        $userId = auth()->id();
        $today = now()->format('Y-m-d');

        $existing = WorkSession::where('user_id', $userId)
            ->whereDate('date', $today)
            ->whereNull('ended_at')
            ->first();

        if ($existing) {
            return $this->error('You already have an active session. Clock out first.', null, 422);
        }

        $session = WorkSession::create([
            'user_id' => $userId,
            'date' => $today,
            'started_at' => now(),
        ]);

        return $this->created(new WorkSessionResource($session), 'Clocked in');
    }

    public function clockOut(Request $request): JsonResponse
    {
        $userId = auth()->id();
        $today = now()->format('Y-m-d');

        $session = WorkSession::where('user_id', $userId)
            ->whereDate('date', $today)
            ->whereNull('ended_at')
            ->first();

        if (! $session) {
            return $this->error('No active session to clock out.', null, 422);
        }

        $endedAt = now();
        $durationMinutes = Carbon::parse($session->started_at)->diffInMinutes($endedAt);

        $session->update([
            'ended_at' => $endedAt,
            'duration_minutes' => $durationMinutes,
        ]);

        return $this->success(new WorkSessionResource($session->fresh()), 'Clocked out');
    }

    public function activeSession(): JsonResponse
    {
        $session = WorkSession::where('user_id', auth()->id())
            ->whereDate('date', now()->format('Y-m-d'))
            ->whereNull('ended_at')
            ->first();

        return $this->success($session ? new WorkSessionResource($session) : null);
    }

    public function todaysSessions(): JsonResponse
    {
        $sessions = WorkSession::where('user_id', auth()->id())
            ->whereDate('date', now()->format('Y-m-d'))
            ->orderByDesc('started_at')
            ->get();

        return $this->success(WorkSessionResource::collection($sessions));
    }

    public function history(Request $request): JsonResponse
    {
        $query = WorkSession::where('user_id', auth()->id())
            ->orderByDesc('date')
            ->orderByDesc('started_at');

        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('date', [$request->start_date, $request->end_date]);
        }

        $sessions = $query->paginate(15);

        return $this->success([
            'sessions' => WorkSessionResource::collection($sessions),
            'meta' => [
                'current_page' => $sessions->currentPage(),
                'last_page' => $sessions->lastPage(),
                'per_page' => $sessions->perPage(),
                'total' => $sessions->total(),
            ],
        ]);
    }
}
