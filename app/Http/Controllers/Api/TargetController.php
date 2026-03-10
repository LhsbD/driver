<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SetTargetRequest;
use App\Http\Resources\DailyTargetResource;
use App\Models\DailyTarget;
use App\Services\EarningsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TargetController extends Controller
{
    public function __construct(
        private readonly EarningsService $earningsService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = DailyTarget::where('user_id', auth()->id())
            ->orderByDesc('target_date');

        if ($request->has('month') && $request->has('year')) {
            $query->whereMonth('target_date', $request->month)
                ->whereYear('target_date', $request->year);
        }

        $targets = $query->get();

        return $this->success(DailyTargetResource::collection($targets));
    }

    public function setTarget(SetTargetRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['user_id'] = auth()->id();

        $target = DailyTarget::updateOrCreate(
            [
                'user_id' => auth()->id(),
                'target_date' => $data['target_date'],
            ],
            ['target_amount' => $data['target_amount']]
        );

        return $this->success(new DailyTargetResource($target), 'Target set');
    }

    public function today(): JsonResponse
    {
        $targetAmount = $this->earningsService->getTargetForDate(auth()->id(), now()->format('Y-m-d'));

        return $this->success([
            'target_amount' => $targetAmount,
            'target_amount_formatted' => number_format($targetAmount, 2).' MAD',
        ]);
    }

    public function updateDefault(Request $request): JsonResponse
    {
        $request->validate([
            'default_daily_target' => ['required', 'numeric', 'min:1', 'max:99999.99'],
        ]);

        $user = auth()->user();
        $user->default_daily_target = $request->default_daily_target;
        $user->save();

        return $this->success([
            'default_daily_target' => (float) $user->default_daily_target,
        ], 'Default target updated');
    }
}
