<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AuthorPortalController;
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// Halaman Publik Faqih Publishing
Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/katalog', [PublicController::class, 'catalog'])->name('catalog');
Route::get('/buku/{slug}', [PublicController::class, 'bookDetail'])->name('book.detail');
Route::get('/paket', [PublicController::class, 'packages'])->name('packages');
Route::get('/artikel', [PublicController::class, 'articles'])->name('articles');
Route::get('/artikel/{slug}', [PublicController::class, 'articleDetail'])->name('article.detail');
Route::get('/kirim-naskah', [PublicController::class, 'submitForm'])->name('kirim-naskah');
Route::post('/kirim-naskah', [PublicController::class, 'storeSubmission'])->name('kirim-naskah.store');

// Autentikasi
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.post');
Route::post('/register', [AuthController::class, 'register'])->name('register.post');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Portal Penulis & Streaming Aset AI
Route::middleware('auth')->group(function () {
    Route::get('/portal', [AuthorPortalController::class, 'index'])->name('portal.index');
    Route::get('/portal/proyek/{slug}', [AuthorPortalController::class, 'show'])->name('portal.project');
    Route::post('/portal/proyek/{project}/revisi-cover', [AuthorPortalController::class, 'requestCoverRevision'])->name('portal.cover.revise');
    Route::post('/portal/proyek/{project}/setujui-cover/{proposal}', [AuthorPortalController::class, 'approveCover'])->name('portal.cover.approve');
    Route::post('/portal/proyek/{project}/acc-naskah', [AuthorPortalController::class, 'approveManuscript'])->name('portal.manuscript.approve');

    Route::get('/cover-asset/{proposal}/{kind}', [AuthorPortalController::class, 'serveCoverAsset'])->name('asset.cover');
    Route::get('/ai-file/{project}/{type}', [AuthorPortalController::class, 'serveProjectFile'])->name('asset.project');

    // Panel Admin Redaksi & AI Production Center
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/', function () {
            abort_unless(Auth::user()->isAdmin(), 403);
            return app(AdminController::class)->dashboard();
        })->name('dashboard');

        Route::get('/proyek/{project}', function (\App\Models\ManuscriptProject $project) {
            abort_unless(Auth::user()->isAdmin(), 403);
            return app(AdminController::class)->showProject($project);
        })->name('project.show');

        Route::post('/proyek/{project}/propose-covers', function (\App\Models\ManuscriptProject $project, \App\Services\FaqihAgentService $agent) {
            abort_unless(Auth::user()->isAdmin(), 403);
            return app(AdminController::class)->runProposeCovers($project, $agent);
        })->name('project.propose');

        Route::post('/proyek/{project}/inject-isbn', function (\Illuminate\Http\Request $req, \App\Models\ManuscriptProject $project, \App\Services\FaqihAgentService $agent) {
            abort_unless(Auth::user()->isAdmin(), 403);
            return app(AdminController::class)->injectIsbn($req, $project, $agent);
        })->name('project.inject-isbn');

        Route::post('/proyek/{project}/publish', function (\Illuminate\Http\Request $req, \App\Models\ManuscriptProject $project) {
            abort_unless(Auth::user()->isAdmin(), 403);
            return app(AdminController::class)->publishToCatalog($req, $project);
        })->name('project.publish');
    });
});
