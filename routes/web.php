<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AuthorPortalController;
use App\Http\Controllers\PublicController;
use App\Models\Book;
use App\Models\ManuscriptProject;
use App\Models\PublishingPackage;
use App\Models\RoyaltyRecord;
use App\Services\FaqihAgentService;
use Illuminate\Http\Request;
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

// Portal Penulis & Aset Produksi
Route::middleware('auth')->group(function () {
    Route::get('/portal', [AuthorPortalController::class, 'index'])->name('portal.index');
    Route::get('/portal/proyek/{slug}', [AuthorPortalController::class, 'show'])->name('portal.project');
    Route::get('/portal/proyek/{slug}/invoice', [AuthorPortalController::class, 'invoice'])->name('portal.invoice');
    Route::post('/portal/proyek/{project}/revisi-cover', [AuthorPortalController::class, 'requestCoverRevision'])->name('portal.cover.revise');
    Route::post('/portal/proyek/{project}/setujui-cover/{proposal}', [AuthorPortalController::class, 'approveCover'])->name('portal.cover.approve');
    Route::post('/portal/proyek/{project}/acc-naskah', [AuthorPortalController::class, 'approveManuscript'])->name('portal.manuscript.approve');
    Route::post('/portal/proyek/{project}/pesan', [AuthorPortalController::class, 'sendMessage'])->name('portal.message.store');
    Route::post('/portal/proyek/{project}/bukti-bayar', [AuthorPortalController::class, 'uploadFeeReceipt'])->name('portal.fee.upload');
    Route::post('/portal/proyek/{project}/order-cetak', [AuthorPortalController::class, 'storePrintOrder'])->name('portal.print.order');

    Route::get('/cover-asset/{proposal}/{kind}', [AuthorPortalController::class, 'serveCoverAsset'])->name('asset.cover');
    Route::get('/berkas-proyek/{project}/{type}', [AuthorPortalController::class, 'serveProjectFile'])->name('asset.project');

    // Panel Admin Redaksi (Hanya Admin yang boleh generate desain sampul, revisi, layout, ISBN, katalog, royalti & migrasi)
    Route::prefix('admin')->name('admin.')->group(function () {
        $adminOnly = fn () => abort_unless(Auth::user()->isAdmin(), 403);

        Route::get('/', function () use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->dashboard();
        })->name('dashboard');

        Route::get('/proyek/{project}', function (ManuscriptProject $project) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->showProject($project);
        })->name('project.show');

        Route::post('/proyek/{project}/propose-covers', function (ManuscriptProject $project, FaqihAgentService $agent) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->runProposeCovers($project, $agent);
        })->name('project.propose');

        Route::post('/proyek/{project}/revise-cover', function (Request $req, ManuscriptProject $project, FaqihAgentService $agent) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->processCoverRevision($req, $project, $agent);
        })->name('project.revise-cover');

        Route::post('/proyek/{project}/process-layout', function (Request $req, ManuscriptProject $project, FaqihAgentService $agent) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->processLayout($req, $project, $agent);
        })->name('project.layout');

        Route::post('/proyek/{project}/operasional', function (Request $req, ManuscriptProject $project) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->updateOperational($req, $project);
        })->name('project.operational');

        Route::post('/proyek/{project}/inject-isbn', function (Request $req, ManuscriptProject $project, FaqihAgentService $agent) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->injectIsbn($req, $project, $agent);
        })->name('project.inject-isbn');

        Route::post('/proyek/{project}/publish', function (Request $req, ManuscriptProject $project) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->publishToCatalog($req, $project);
        })->name('project.publish');

        Route::post('/katalog', function (Request $req) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->storeBook($req);
        })->name('books.store');

        Route::delete('/katalog/{book}', function (Book $book) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->deleteBook($book);
        })->name('books.delete');

        Route::post('/royalti', function (Request $req) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->storeRoyalty($req);
        })->name('royalties.store');

        Route::post('/royalti/{royalty}/paid', function (RoyaltyRecord $royalty) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->markRoyaltyPaid($royalty);
        })->name('royalties.paid');

        Route::post('/paket/{package}', function (Request $req, PublishingPackage $package) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->updatePackageRule($req, $package);
        })->name('packages.update');

        Route::post('/migrasi-firebase', function (Request $req) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->runFirebaseMigration($req);
        })->name('firebase.migrate');
    });
});
