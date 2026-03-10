<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ExpenseResource;
use App\Http\Resources\TripResource;
use App\Http\Resources\WorkSessionResource;
use App\Models\Expense;
use App\Models\Trip;
use App\Models\WorkSession;
use App\Services\AnalyticsService;
use App\Services\EarningsService;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(
        private readonly EarningsService $earningsService,
        private readonly AnalyticsService $analyticsService
    ) {}

    public function today(): JsonResponse
    {
        $userId = auth()->id();
        $date = now()->format('Y-m-d');

        $summary = $this->earningsService->getDailySummary($userId, $date);

        $trips = Trip::where('user_id', $userId)
            ->whereDate('trip_date', $date)
            ->orderByDesc('recorded_at')
            ->get();

        $expenses = Expense::where('user_id', $userId)
            ->whereDate('expense_date', $date)
            ->orderByDesc('created_at')
            ->get();

        $activeSession = WorkSession::where('user_id', $userId)
            ->whereDate('date', $date)
            ->whereNull('ended_at')
            ->first();

        $todaySessions = WorkSession::where('user_id', $userId)
            ->whereDate('date', $date)
            ->orderByDesc('started_at')
            ->get();

        return $this->success([
            'summary' => $summary,
            'trips' => TripResource::collection($trips),
            'expenses' => ExpenseResource::collection($expenses),
            'active_session' => $activeSession ? new WorkSessionResource($activeSession) : null,
            'today_sessions' => WorkSessionResource::collection($todaySessions),
        ]);
    }

    public function week(): JsonResponse
    {
        $weeklySummary = $this->analyticsService->getWeeklySummary(
            auth()->id(),
            now()->format('Y-m-d')
        );

        return $this->success(['days' => $weeklySummary]);
    }
}
