<?php

namespace App\Services;

use App\Models\Expense;
use App\Models\Trip;
use App\Models\WorkSession;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AnalyticsService
{
    public function __construct(
        private readonly EarningsService $earningsService
    ) {}

    /**
     * Get week summary (Mon–Sun of the given date's week).
     *
     * @return array<int, array{date: string, day_name: string, gross: float, expenses: float, net: float, target: float, met_target: bool}>
     */
    public function getWeeklySummary(int $userId, string $anyDateInWeek): array
    {
        $date = Carbon::parse($anyDateInWeek);
        $startOfWeek = $date->copy()->startOfWeek(Carbon::MONDAY);
        $result = [];

        for ($i = 0; $i < 7; $i++) {
            $dayDate = $startOfWeek->copy()->addDays($i);
            $dateStr = $dayDate->format('Y-m-d');

            $summary = $this->earningsService->getDailySummary($userId, $dateStr);
            $target = $this->earningsService->getTargetForDate($userId, $dateStr);

            $result[] = [
                'date' => $dateStr,
                'day_name' => $dayDate->format('l'),
                'gross' => $summary['gross_income'],
                'expenses' => $summary['total_expenses'],
                'net' => $summary['net_profit'],
                'target' => $target,
                'met_target' => $summary['net_profit'] >= $target,
            ];
        }

        return $result;
    }

    /**
     * Get monthly summary for a given year and month.
     *
     * @return array{total_gross: float, total_expenses: float, total_net: float, active_days: int, avg_daily_net: float, best_day: array|null, worst_day: array|null, targets_met: int, consistency_pct: float, expense_ratio_pct: float, daily_breakdown: array}
     */
    public function getMonthlySummary(int $userId, int $year, int $month): array
    {
        $startDate = Carbon::create($year, $month, 1)->startOfMonth();
        $endDate = $startDate->copy()->endOfMonth();

        $tripsByDay = Trip::where('user_id', $userId)
            ->whereBetween('trip_date', [$startDate, $endDate])
            ->selectRaw('trip_date as date, SUM(amount) as gross')
            ->groupBy('trip_date')
            ->pluck('gross', 'date')
            ->map(fn ($v) => (float) $v);

        $expensesByDay = Expense::where('user_id', $userId)
            ->whereBetween('expense_date', [$startDate, $endDate])
            ->selectRaw('expense_date as date, SUM(amount) as total')
            ->groupBy('expense_date')
            ->pluck('total', 'date')
            ->map(fn ($v) => (float) $v);

        $activeDays = $tripsByDay->keys()->unique()->count();
        $totalGross = $tripsByDay->sum();
        $totalExpenses = $expensesByDay->sum();
        $totalNet = $totalGross - $totalExpenses;

        $dailyBreakdown = [];
        $targetsMet = 0;
        $bestDay = null;
        $worstDay = null;

        foreach ($tripsByDay->keys()->merge($expensesByDay->keys())->unique() as $dateStr) {
            $gross = $tripsByDay->get($dateStr, 0);
            $expenses = $expensesByDay->get($dateStr, 0);
            $net = $gross - $expenses;
            $target = $this->earningsService->getTargetForDate($userId, $dateStr);

            $dailyBreakdown[] = [
                'date' => $dateStr,
                'gross' => $gross,
                'expenses' => $expenses,
                'net' => $net,
                'target' => $target,
                'met_target' => $net >= $target,
            ];

            if ($net >= $target) {
                $targetsMet++;
            }

            if ($bestDay === null || $net > ($bestDay['net'] ?? 0)) {
                $bestDay = ['date' => $dateStr, 'net' => $net];
            }
            if ($worstDay === null || $net < ($worstDay['net'] ?? PHP_FLOAT_MAX)) {
                $worstDay = ['date' => $dateStr, 'net' => $net];
            }
        }

        $consistencyPct = $activeDays > 0 ? ($targetsMet / $activeDays) * 100 : 0;
        $expenseRatioPct = $totalGross > 0 ? ($totalExpenses / $totalGross) * 100 : 0;
        $avgDailyNet = $activeDays > 0 ? $totalNet / $activeDays : 0;

        return [
            'total_gross' => round($totalGross, 2),
            'total_expenses' => round($totalExpenses, 2),
            'total_net' => round($totalNet, 2),
            'active_days' => $activeDays,
            'avg_daily_net' => round($avgDailyNet, 2),
            'best_day' => $bestDay,
            'worst_day' => $worstDay,
            'targets_met' => $targetsMet,
            'consistency_pct' => round($consistencyPct, 2),
            'expense_ratio_pct' => round($expenseRatioPct, 2),
            'daily_breakdown' => $dailyBreakdown,
        ];
    }

    /**
     * Get all-time statistics for a user.
     *
     * @return array{total_gross_all_time: float, total_net_all_time: float, total_active_days: int, lifetime_trips: int, avg_trip_value: float, best_single_day: float|null, most_expensive_category: string|null, total_hours_worked: float}
     */
    public function getAllTimeStats(int $userId): array
    {
        $totalGross = (float) Trip::where('user_id', $userId)->sum('amount');
        $totalExpenses = (float) Expense::where('user_id', $userId)->sum('amount');
        $totalNet = $totalGross - $totalExpenses;
        $lifetimeTrips = Trip::where('user_id', $userId)->count();
        $totalActiveDays = (int) Trip::where('user_id', $userId)
            ->selectRaw('COUNT(DISTINCT trip_date) as c')
            ->value('c');
        $avgTripValue = $lifetimeTrips > 0 ? $totalGross / $lifetimeTrips : 0;

        $bestDay = Trip::where('user_id', $userId)
            ->selectRaw('trip_date, SUM(amount) as gross')
            ->groupBy('trip_date')
            ->get()
            ->map(function ($row) use ($userId) {
                $expenses = (float) Expense::where('user_id', $userId)
                    ->whereDate('expense_date', $row->trip_date)
                    ->sum('amount');

                return (float) $row->gross - $expenses;
            })
            ->max();

        $mostExpensive = Expense::where('user_id', $userId)
            ->selectRaw('category, SUM(amount) as total')
            ->groupBy('category')
            ->orderByDesc('total')
            ->first();

        $totalMinutes = WorkSession::where('user_id', $userId)
            ->whereNotNull('duration_minutes')
            ->sum('duration_minutes');

        return [
            'total_gross_all_time' => round($totalGross, 2),
            'total_net_all_time' => round($totalNet, 2),
            'total_active_days' => $totalActiveDays,
            'lifetime_trips' => $lifetimeTrips,
            'avg_trip_value' => round($avgTripValue, 2),
            'best_single_day' => $bestDay !== null ? round($bestDay, 2) : null,
            'most_expensive_category' => $mostExpensive?->category,
            'total_hours_worked' => round($totalMinutes / 60, 2),
        ];
    }

    /**
     * Get expense breakdown by category for a given date range.
     *
     * @return array<int, array{category: string, total: float, percentage_of_expenses: float}>
     */
    public function getExpenseBreakdown(int $userId, string $startDate, string $endDate): array
    {
        $totals = Expense::where('user_id', $userId)
            ->whereBetween('expense_date', [$startDate, $endDate])
            ->selectRaw('category, SUM(amount) as total')
            ->groupBy('category')
            ->get();

        $sumTotal = $totals->sum('total');

        return $totals->map(function ($row) use ($sumTotal) {
            $pct = $sumTotal > 0 ? ((float) $row->total / $sumTotal) * 100 : 0;

            return [
                'category' => $row->category,
                'total' => round((float) $row->total, 2),
                'percentage_of_expenses' => round($pct, 2),
            ];
        })->values()->all();
    }

    /**
     * Get daily net profit array for the last N days (for line chart).
     *
     * @return array<int, array{date: string, net_profit: float}>
     */
    public function getEarningsTrend(int $userId, int $days = 30): array
    {
        $endDate = Carbon::today();
        $startDate = $endDate->copy()->subDays($days);

        $tripsByDay = Trip::where('user_id', $userId)
            ->whereBetween('trip_date', [$startDate, $endDate])
            ->selectRaw('trip_date as date, SUM(amount) as gross')
            ->groupBy('trip_date')
            ->pluck('gross', 'date');

        $expensesByDay = Expense::where('user_id', $userId)
            ->whereBetween('expense_date', [$startDate, $endDate])
            ->selectRaw('expense_date as date, SUM(amount) as total')
            ->groupBy('expense_date')
            ->pluck('total', 'date');

        $allDates = $tripsByDay->keys()->merge($expensesByDay->keys())->unique()->sort()->values();

        $result = [];
        foreach ($allDates as $dateStr) {
            $gross = (float) $tripsByDay->get($dateStr, 0);
            $expenses = (float) $expensesByDay->get($dateStr, 0);
            $result[] = [
                'date' => $dateStr,
                'net_profit' => round($gross - $expenses, 2),
            ];
        }

        return $result;
    }
}
