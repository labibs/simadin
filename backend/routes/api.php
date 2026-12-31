<?php

use App\Http\Controllers\Api\V1\AcademicResourceController;
use App\Http\Controllers\Api\V1\SessionController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', fn () => response()->json([
        'status' => 'ok',
        'service' => 'simadin-api',
    ]));

    Route::middleware('throttle:6,1')->post('/login', [SessionController::class, 'store']);
    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/user', [SessionController::class, 'show']);
        Route::get('/user/photo', [SessionController::class, 'showPhoto']);
        Route::post('/user/photo', [SessionController::class, 'storePhoto']);
        Route::delete('/user/photo', [SessionController::class, 'destroyPhoto']);
        Route::post('/logout', [SessionController::class, 'destroy']);

        Route::middleware('can:access-academics')->group(function (): void {
            Route::post('/classrooms/resolve', [AcademicResourceController::class, 'resolveClassroom']);
            Route::get('/{resource}', [AcademicResourceController::class, 'index']);
            Route::post('/{resource}', [AcademicResourceController::class, 'store']);
            Route::get('/{resource}/{id}', [AcademicResourceController::class, 'show'])->whereNumber('id');
            Route::put('/{resource}/{id}', [AcademicResourceController::class, 'update'])->whereNumber('id');
            Route::delete('/{resource}/{id}', [AcademicResourceController::class, 'destroy'])->whereNumber('id');
        });
    });
});
