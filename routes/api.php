<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\PermitController;
use App\Http\Controllers\Api\V1\PermitApprovalController;

/*
|--------------------------------------------------------------------------
| API Routes for Danial Steel PTW Workflow & n8n Integration
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {
    // Permit Management Endpoints
    Route::get('/permits', [PermitController::class, 'index']);
    Route::post('/permits', [PermitController::class, 'store']);
    Route::get('/permits/{id}', [PermitController::class, 'show']);

    // Approval API Endpoints (Support JSON POST & Direct Signed URL GET)
    Route::post('/permits/{id}/approve', [PermitApprovalController::class, 'approve']);
    Route::get('/permits/{id}/approve', [PermitApprovalController::class, 'approve']);

    Route::post('/permits/{id}/reject', [PermitApprovalController::class, 'reject']);
    Route::get('/permits/{id}/reject', [PermitApprovalController::class, 'reject']);
});
