<?php

use App\Http\Controllers\ApprovalController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProcurementController;
use App\Http\Controllers\RequestController;
use App\Http\Controllers\VendorController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/login', [AuthController::class, 'login']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Dashboard (all roles)
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Notifications (all roles)
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

    // Audit trail (all roles, access controlled in controller)
    Route::get('/requests/{id}', [RequestController::class, 'show']);
    Route::get('/requests/{id}/audit-trail', [RequestController::class, 'auditTrail']);
    Route::get('/audit-logs', [\App\Http\Controllers\AuditController::class, 'index']);

    Route::middleware('role:requester')->group(function () {
        Route::get('/requests', [RequestController::class, 'index']);
        Route::post('/requests', [RequestController::class, 'store']);
        Route::put('/requests/{id}', [RequestController::class, 'update']);
        Route::post('/requests/{id}/submit', [RequestController::class, 'submit']);
        Route::post('/requests/{id}/cancel', [RequestController::class, 'cancel']);
    });

    // Manager approval routes
    Route::middleware('role:manager')->prefix('approvals/manager')->group(function () {
        Route::get('/pending', [ApprovalController::class, 'managerPending']);
        Route::post('/{id}/approve', [ApprovalController::class, 'managerApprove']);
        Route::post('/{id}/reject', [ApprovalController::class, 'managerReject']);
        Route::get('/history', [ApprovalController::class, 'managerHistory']);
    });

    // Finance approval routes
    Route::middleware('role:finance')->prefix('approvals/finance')->group(function () {
        Route::get('/pending', [ApprovalController::class, 'financePending']);
        Route::post('/{id}/approve', [ApprovalController::class, 'financeApprove']);
        Route::post('/{id}/reject', [ApprovalController::class, 'financeReject']);
        Route::get('/history', [ApprovalController::class, 'financeHistory']);
    });

    // Procurement routes
    Route::middleware('role:procurement')->prefix('procurement')->group(function () {
        Route::get('/pending', [ProcurementController::class, 'pending']);
        Route::post('/{id}/create-po', [ProcurementController::class, 'createPO']);
        Route::put('/po/{id}/status', [ProcurementController::class, 'updatePOStatus']);
        Route::get('/po', [ProcurementController::class, 'listPOs']);
        Route::post('/{id}/complete', [ProcurementController::class, 'complete']);

        // Vendor CRUD
        Route::apiResource('vendors', VendorController::class);
    });
});
