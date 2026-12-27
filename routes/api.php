<?php

use App\Http\Controllers\StudioSyncController;
use Illuminate\Support\Facades\Route;

// Studio Sync Bridge API (Stateless API group — bebas CSRF, dilindungi STUDIO_SYNC_TOKEN)
Route::prefix('studio-sync')->group(function () {
    Route::get('/pending', [StudioSyncController::class, 'pendingJobs'])->name('studio.sync.pending');
    Route::post('/jobs/{job}/claim', [StudioSyncController::class, 'claimJob'])->name('studio.sync.claim');
    Route::get('/manuscript/{project}', [StudioSyncController::class, 'downloadManuscript'])->name('studio.sync.manuscript');
    Route::post('/jobs/{job}/upload', [StudioSyncController::class, 'uploadJobResult'])->name('studio.sync.upload');
});
