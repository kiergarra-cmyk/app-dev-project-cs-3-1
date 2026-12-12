<?php

use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\OfficialController;
use App\Http\Controllers\Api\VisitorController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::get('/visitors', [VisitorController::class, 'index']);
    Route::post('/visitors', [VisitorController::class, 'store']);
    Route::put('/visitors/{id}', [VisitorController::class, 'update']);
    Route::patch('/visitors/{id}/timeout', [VisitorController::class, 'timeOut']);

    Route::get('/officials', [OfficialController::class, 'index']);
    Route::post('/officials', [OfficialController::class, 'store']);
    Route::put('/officials/{id}', [OfficialController::class, 'update']);

    Route::get('/audit-logs', [AuditLogController::class, 'index']);
});
