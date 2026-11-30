<?php

use App\Http\Controllers\Api\BarangayLogController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [BarangayLogController::class, 'login']);
Route::get('/visitors', [BarangayLogController::class, 'visitors']);
Route::post('/visitors', [BarangayLogController::class, 'storeVisitor']);
Route::patch('/visitors/{id}/timeout', [BarangayLogController::class, 'timeOutVisitor']);
Route::get('/officials', [BarangayLogController::class, 'officials']);
Route::post('/officials', [BarangayLogController::class, 'storeOfficial']);
Route::get('/audit-logs', [BarangayLogController::class, 'auditLogs']);