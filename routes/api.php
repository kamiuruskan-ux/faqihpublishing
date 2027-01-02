<?php

use App\Http\Controllers\StudioSyncController;
use Illuminate\Support\Facades\Route;

// Studio Sync Bridge API (Stateless API group — bebas CSRF, dilindungi STUDIO_SYNC_TOKEN)
Route::prefix('studio-sync')->group(function () {
    Route::get('/pending', [StudioSyncController::class, 'pendingJobs'])->name('studio.sync.pending');
    Route::post('/jobs/{job}/claim', [StudioSyncController::class, 'claimJob'])->name('studio.sync.claim');
    Route::get('/manuscript/{project}', [StudioSyncController::class, 'downloadManuscript'])->name('studio.sync.manuscript');
    Route::get('/cover/{project}', [StudioSyncController::class, 'downloadCover'])->name('studio.sync.cover');
    Route::get('/project-cover/{project}', [StudioSyncController::class, 'downloadProjectCover'])->name('studio.sync.project-cover');
    Route::post('/jobs/{job}/upload', [StudioSyncController::class, 'uploadJobResult'])->name('studio.sync.upload');

    // Kalender Konten Harian & Hari Besar Nasional/Islam (Mode Semi-Otomatis)
    Route::get('/editorial-slots', [StudioSyncController::class, 'editorialSlots'])->name('studio.sync.editorial.slots');
    Route::get('/editorial-file/{socialPost}/{kind}', [StudioSyncController::class, 'downloadEditorialFile'])->name('studio.sync.editorial.file');
    Route::post('/editorial-draft', [StudioSyncController::class, 'uploadEditorialDraft'])->name('studio.sync.editorial.draft');
});
