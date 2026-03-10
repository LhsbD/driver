<?php

use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\TargetController;
use App\Http\Controllers\Api\TripController;
use App\Http\Controllers\Api\WorkSessionController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('dashboard', [DashboardController::class, 'today']);
    Route::get('dashboard/week', [DashboardController::class, 'week']);

    Route::get('trips/today', [TripController::class, 'todayList']);
    Route::apiResource('trips', TripController::class)->parameters(['trip' => 'id']);

    Route::get('expenses/today', [ExpenseController::class, 'todayList']);
    Route::get('expenses/categories', [ExpenseController::class, 'categories']);
    Route::apiResource('expenses', ExpenseController::class)->parameters(['expense' => 'id']);

    Route::get('targets/today', [TargetController::class, 'today']);
    Route::post('targets/set', [TargetController::class, 'setTarget']);
    Route::post('targets/default', [TargetController::class, 'updateDefault']);
    Route::get('targets', [TargetController::class, 'index']);

    Route::get('analytics/daily', [AnalyticsController::class, 'daily']);
    Route::get('analytics/weekly', [AnalyticsController::class, 'weekly']);
    Route::get('analytics/monthly', [AnalyticsController::class, 'monthly']);
    Route::get('analytics/all-time', [AnalyticsController::class, 'allTime']);
    Route::get('analytics/expense-breakdown', [AnalyticsController::class, 'expenseBreakdown']);
    Route::get('analytics/earnings-trend', [AnalyticsController::class, 'earningsTrend']);

    Route::post('sessions/clock-in', [WorkSessionController::class, 'clockIn']);
    Route::post('sessions/clock-out', [WorkSessionController::class, 'clockOut']);
    Route::get('sessions/active', [WorkSessionController::class, 'activeSession']);
    Route::get('sessions/today', [WorkSessionController::class, 'todaysSessions']);
    Route::get('sessions', [WorkSessionController::class, 'history']);

    Route::get('profile', [ProfileController::class, 'show']);
    Route::patch('profile', [ProfileController::class, 'update']);
});
