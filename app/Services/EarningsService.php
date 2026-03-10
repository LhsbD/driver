<?php

namespace App\Services;

use App\Models\Expense;
use App\Models\Trip;
use App\Models\User;
use App\Models\WorkSession;

class EarningsService
{
    /**
     * Get full daily summary for a given user and date.
     *
     * @return array{gross_income: float, total_expenses: float, net_profit: float, target_amount: float, progress_pct: float, remaining: float, status: string, hours_worked: float, hourly_rate: float|null}
     */
    public function getDailySummary(int $userId, string $date): array
    {
        $grossIncome = (float) Trip::where('user_id', $userId)
            ->whereDate('trip_date', $date)
            ->sum('amount');

        $totalExpenses = (float) Expense::where('user_id', $userId)
            ->whereDate('expense_date', $date)
            ->sum('amount');

        $netProfit = $grossIncome - $totalExpenses;
        $targetAmount = $this->getTargetForDate($userId, $date);

        $progressPct = $targetAmount > 0
            ? max(0, (float) (($netProfit / $targetAmount) * 100))
            : 0;

        $remaining = max(0, $targetAmount - $netProfit);
        $status = $this->getProgressStatus($netProfit, $targetAmount);
        $hoursWorked = $this->getHoursWorked($userId, $date);
        $hourlyRate = $this->getHourlyRate($netProfit, $hoursWorked);

        return [
            'gross_income' => round($grossIncome, 2),
            'total_expenses' => round($totalExpenses, 2),
            'net_profit' => round($netProfit, 2),
            'target_amount' => round($targetAmount, 2),
            'progress_pct' => round($progressPct, 2),
            'remaining' => round($remaining, 2),
            'status' => $status,
            'hours_worked' => round($hoursWorked, 2),
            'hourly_rate' => $hourlyRate !== null ? round($hourlyRate, 2) : null,
        ];
    }

    public function getTargetForDate(int $userId, string $date): float
    {
        $target = \App\Models\DailyTarget::where('user_id', $userId)
            ->whereDate('target_date', $date)
            ->first();

        if ($target !== null) {
            return (float) $target->target_amount;
        }

        $user = User::find($userId);

        return $user && $user->default_daily_target > 0
            ? (float) $user->default_daily_target
            : 200.00;
    }

    public function getProgressStatus(float $netProfit, float $target): string
    {
        if ($netProfit <= 0) {
            return 'Not Started';
        }

        if ($target <= 0) {
            return 'Target Reached! 🎉';
        }

        $progressPct = ($netProfit / $target) * 100;

        if ($progressPct >= 100) {
            return 'Target Reached! 🎉';
        }

        if ($progressPct >= 50) {
            return 'On Track';
        }

        return 'Behind Schedule';
    }

    public function getHoursWorked(int $userId, string $date): float
    {
        $sessions = WorkSession::where('user_id', $userId)
            ->whereDate('date', $date)
            ->whereNotNull('ended_at')
            ->get();

        $totalMinutes = 0;
        foreach ($sessions as $session) {
            $totalMinutes += $session->duration_minutes ?? 0;
        }

        return $totalMinutes / 60;
    }

    public function getHourlyRate(float $netProfit, float $hoursWorked): ?float
    {
        if ($hoursWorked <= 0) {
            return null;
        }

        return $netProfit / $hoursWorked;
    }
}
