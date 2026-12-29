<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\AcademicResourceController;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', fn () => response()->json([
        'status' => 'ok',
        'service' => 'simadin-api',
    ]));

    // Shared CRUD endpoints for the academic master data and MVP workflows.
    Route::get('/{resource}', [AcademicResourceController::class, 'index']);
    Route::post('/{resource}', [AcademicResourceController::class, 'store']);
    Route::get('/{resource}/{id}', [AcademicResourceController::class, 'show'])->whereNumber('id');
    Route::put('/{resource}/{id}', [AcademicResourceController::class, 'update'])->whereNumber('id');
    Route::delete('/{resource}/{id}', [AcademicResourceController::class, 'destroy'])->whereNumber('id');
});
