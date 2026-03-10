<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AnalyticsService;
use App\Services\EarningsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnalyticsController extends Controller
{
    public function __construct(
        private readonly EarningsService $earningsService,
        private readonly AnalyticsService $analyticsService
    ) {}

    public function daily(Request $request): JsonResponse
    {
        $date = $request->get('date', now()->format('Y-m-d'));
        $summary = $this->earningsService->getDailySummary(auth()->id(), $date);

        return $this->success($summary);
    }

    public function weekly(Request $request): JsonResponse
    {
        $week = $request->get('week', now()->format('Y-m-d'));
        $summary = $this->analyticsService->getWeeklySummary(auth()->id(), $week);

        return $this->success(['days' => $summary]);
    }

    public function monthly(Request $request): JsonResponse
    {
        $month = (int) $request->get('month', now()->month);
        $year = (int) $request->get('year', now()->year);
        $summary = $this->analyticsService->getMonthlySummary(auth()->id(), $year, $month);

        return $this->success($summary);
    }

    public function allTime(): JsonResponse
    {
        $stats = $this->analyticsService->getAllTimeStats(auth()->id());

        return $this->success($stats);
    }

    public function expenseBreakdown(Request $request): JsonResponse
    {
        $startDate = $request->get('start_date', now()->subDays(30)->format('Y-m-d'));
        $endDate = $request->get('end_date', now()->format('Y-m-d'));
        $breakdown = $this->analyticsService->getExpenseBreakdown(
            auth()->id(),
            $startDate,
            $endDate
        );

        return $this->success(['breakdown' => $breakdown]);
    }

    public function earningsTrend(Request $request): JsonResponse
    {
        $days = min(90, max(7, (int) $request->get('days', 30)));
        $trend = $this->analyticsService->getEarningsTrend(auth()->id(), $days);

        return $this->success(['trend' => $trend]);
    }
}
