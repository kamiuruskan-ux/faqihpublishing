<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AuthorPortalController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\StudioSyncController;
use App\Models\Article;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\FinancialExpense;
use App\Models\ManualInvoice;
use App\Models\ManuscriptProject;
use App\Models\ProductionJob;
use App\Models\PublishingPackage;
use App\Models\RoyaltyRecord;
use App\Models\User;
use App\Services\FaqihAgentService;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// Halaman Publik Faqih Publishing
Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/tentang-kami', [PublicController::class, 'about'])->name('about');
Route::get('/katalog', [PublicController::class, 'catalog'])->name('catalog');
Route::get('/buku/{slug}', [PublicController::class, 'bookDetail'])->name('book.detail');
Route::post('/buku/{book}/pesan', [PublicController::class, 'storeBookOrder'])->name('book.order.store');
Route::get('/pesanan/{invoiceNumber}', [PublicController::class, 'showBookOrder'])->where('invoiceNumber', '.*')->name('book.order.show');
Route::get('/paket', [PublicController::class, 'packages'])->name('packages');
Route::get('/artikel', [PublicController::class, 'articles'])->name('articles');
Route::get('/artikel/{slug}', [PublicController::class, 'articleDetail'])->name('article.detail');
Route::get('/kirim-naskah', [PublicController::class, 'submitForm'])->name('kirim-naskah');
Route::post('/kirim-naskah', [PublicController::class, 'storeSubmission'])->name('kirim-naskah.store');
Route::get('/unduh-template-surat', [PublicController::class, 'downloadStatementTemplate'])->name('template.statement.download');

// Studio Sync Bridge API (Token-Protected, bebas CSRF)
Route::prefix('api/studio-sync')->withoutMiddleware([VerifyCsrfToken::class])->group(function () {
    Route::get('/pending', [StudioSyncController::class, 'pendingJobs'])->name('studio.sync.pending');
    Route::post('/jobs/{job}/claim', [StudioSyncController::class, 'claimJob'])->name('studio.sync.claim');
    Route::get('/manuscript/{project}', [StudioSyncController::class, 'downloadManuscript'])->name('studio.sync.manuscript');
    Route::post('/jobs/{job}/upload', [StudioSyncController::class, 'uploadJobResult'])->name('studio.sync.upload');
});

// Autentikasi (Super Admin, Admin Redaksi, Penulis)
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.post');
Route::post('/register', [AuthController::class, 'register'])->name('register.post');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Portal Penulis & Aset Produksi
Route::middleware('auth')->group(function () {
    Route::get('/portal', [AuthorPortalController::class, 'index'])->name('portal.index');
    Route::post('/portal/profil', [AuthorPortalController::class, 'updateProfile'])->name('portal.profile.update');
    Route::get('/portal/proyek/{slug}', [AuthorPortalController::class, 'show'])->name('portal.project');
    Route::get('/portal/proyek/{slug}/invoice', [AuthorPortalController::class, 'invoice'])->name('portal.invoice');
    Route::post('/portal/proyek/{project}/revisi-cover', [AuthorPortalController::class, 'requestCoverRevision'])->name('portal.cover.revise');
    Route::post('/portal/proyek/{project}/setujui-cover/{proposal}', [AuthorPortalController::class, 'approveCover'])->name('portal.cover.approve');
    Route::post('/portal/proyek/{project}/acc-naskah', [AuthorPortalController::class, 'approveManuscript'])->name('portal.manuscript.approve');
    Route::post('/portal/proyek/{project}/surat-pernyataan', [AuthorPortalController::class, 'uploadStatement'])->name('portal.statement.upload');
    Route::post('/portal/proyek/{project}/pesan', [AuthorPortalController::class, 'sendMessage'])->name('portal.message.store');
    Route::post('/portal/proyek/{project}/bukti-bayar', [AuthorPortalController::class, 'uploadFeeReceipt'])->name('portal.fee.upload');
    Route::post('/portal/proyek/{project}/order-cetak', [AuthorPortalController::class, 'storePrintOrder'])->name('portal.print.order');

    Route::get('/cover-asset/{proposal}/{kind}', [AuthorPortalController::class, 'serveCoverAsset'])->name('asset.cover');
    Route::get('/berkas-proyek/{project}/{type}', [AuthorPortalController::class, 'serveProjectFile'])->name('asset.project');

    // Panel Admin Redaksi & Super Admin CMS
    Route::prefix('admin')->name('admin.')->group(function () {
        $adminOnly = fn () => abort_unless(Auth::user()->isAdmin(), 403);
        $superAdminOnly = fn () => abort_unless(Auth::user()->isSuperAdmin(), 403, 'Modul ini khusus Super Admin CMS.');

        // Dashboard 11-Modul (Super Admin melihat 11 modul; Admin Redaksi melihat modul operasional)
        Route::get('/', function () use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->dashboard();
        })->name('dashboard');

        // MODUL 1: Edit CMS (KHUSUS SUPER ADMIN)
        Route::post('/cms', function (Request $req) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->updateCms($req);
        })->name('cms.update');
        Route::post('/cms/reset', function () use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->resetCms();
        })->name('cms.reset');

        // MODUL 3 & 4: Progres Naskah, Input Naskah Redaksi, Produksi Pracetak & SLA
        Route::post('/proyek', function (Request $req) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->createProject($req);
        })->name('project.create');

        Route::get('/proyek/{project}', function (ManuscriptProject $project) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->showProject($project);
        })->name('project.show');

        Route::get('/proyek/{project}/status-produksi', function (ManuscriptProject $project) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->productionStatus($project);
        })->name('project.production-status');

        Route::post('/proyek/{project}/unggah-naskah', function (Request $req, ManuscriptProject $project) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->uploadManuscript($req, $project);
        })->name('project.upload-manuscript');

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

        Route::post('/proyek/{project}/verifikasi-bayar', function (Request $req, ManuscriptProject $project) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->verifyProjectPayment($req, $project);
        })->name('project.verify-payment');

        Route::post('/proyek/{project}/inject-isbn', function (Request $req, ManuscriptProject $project, FaqihAgentService $agent) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->injectIsbn($req, $project, $agent);
        })->name('project.inject-isbn');

        Route::post('/proyek/{project}/publish', function (Request $req, ManuscriptProject $project) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->publishToCatalog($req, $project);
        })->name('project.publish');

        Route::delete('/proyek/{project}', function (ManuscriptProject $project) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->deleteProject($project);
        })->name('project.delete');

        Route::post('/template-surat', function (Request $req) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->uploadStatementTemplate($req);
        })->name('template.statement.upload');

        Route::get('/pesanan/{order}/bukti', [PublicController::class, 'serveBookOrderReceipt'])->name('orders.receipt');
        Route::post('/pesanan/{order}/verifikasi', function (BookOrder $order) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->verifyBookOrderPayment($order);
        })->name('orders.verify');

        // MODUL 5: Paket & Tarif (KHUSUS SUPER ADMIN)
        Route::post('/paket', function (Request $req) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->storePackage($req);
        })->name('packages.store');

        Route::post('/paket/{package}', function (Request $req, PublishingPackage $package) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->updatePackageRule($req, $package);
        })->name('packages.update');

        Route::delete('/paket/{package}', function (PublishingPackage $package) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->deletePackage($package);
        })->name('packages.delete');

        // MODUL 7 & 8: Saluran Jual & Manajemen Katalog Buku
        Route::post('/katalog', function (Request $req) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->storeBook($req);
        })->name('books.store');

        Route::post('/katalog/{book}/update', function (Request $req, Book $book) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->updateBook($req, $book);
        })->name('books.update');

        Route::post('/katalog/{book}/saluran', function (Request $req, Book $book) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->updateBookChannels($req, $book);
        })->name('books.channels');

        Route::delete('/katalog/{book}', function (Book $book) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->deleteBook($book);
        })->name('books.delete');

        // MODUL 9: Keuangan, Royalti & Invoice Manual
        Route::post('/royalti', function (Request $req) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->storeRoyalty($req);
        })->name('royalties.store');

        Route::post('/royalti/{royalty}/paid', function (RoyaltyRecord $royalty) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->markRoyaltyPaid($royalty);
        })->name('royalties.paid');

        Route::post('/royalti/{royalty}/update', function (Request $req, RoyaltyRecord $royalty) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->updateRoyalty($req, $royalty);
        })->name('royalties.update');

        Route::delete('/royalti/{royalty}', function (RoyaltyRecord $royalty) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->deleteRoyalty($royalty);
        })->name('royalties.delete');

        Route::post('/invoice-manual', function (Request $req) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->storeManualInvoice($req);
        })->name('invoices.store');

        Route::post('/invoice-manual/{invoice}/update', function (Request $req, ManualInvoice $invoice) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->updateManualInvoice($req, $invoice);
        })->name('invoices.update');

        Route::post('/invoice-manual/{invoice}/paid', function (ManualInvoice $invoice) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->markManualInvoicePaid($invoice);
        })->name('invoices.paid');

        Route::get('/invoice-manual/{invoice}/cetak', function (ManualInvoice $invoice) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->showManualInvoice($invoice);
        })->name('invoices.print');

        Route::delete('/invoice-manual/{invoice}', function (ManualInvoice $invoice) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->deleteManualInvoice($invoice);
        })->name('invoices.delete');

        Route::post('/pengeluaran', function (Request $req) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->storeExpense($req);
        })->name('expenses.store');

        Route::post('/pengeluaran/{expense}/update', function (Request $req, FinancialExpense $expense) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->updateExpense($req, $expense);
        })->name('expenses.update');

        Route::delete('/pengeluaran/{expense}', function (FinancialExpense $expense) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->deleteExpense($expense);
        })->name('expenses.delete');

        // MODUL 10: Artikel & Blog
        Route::post('/artikel', function (Request $req) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->storeArticle($req);
        })->name('articles.store');

        Route::post('/artikel/{article}/update', function (Request $req, Article $article) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->updateArticle($req, $article);
        })->name('articles.update');

        Route::delete('/artikel/{article}', function (Article $article) use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->deleteArticle($article);
        })->name('articles.delete');

        // MODUL 11: Database, Migrasi Firebase, Ekspor & Manajemen Akun (KHUSUS SUPER ADMIN)
        Route::post('/migrasi-firebase', function (Request $req) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->runFirebaseMigration($req);
        })->name('firebase.migrate');

        Route::get('/ekspor-backup-json', function () use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->exportBackupJson();
        })->name('export.json');

        Route::get('/ekspor-royalti-csv', function () use ($adminOnly) {
            $adminOnly();
            return app(AdminController::class)->exportRoyaltiesCsv();
        })->name('export.royalties.csv');

        Route::post('/akun', function (Request $req) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->storeUser($req);
        })->name('users.store');

        Route::post('/akun/{user}', function (Request $req, User $user) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->updateUserAccount($req, $user);
        })->name('users.update');

        Route::post('/akun/{user}/reset-password', function (User $user) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->resetUserPassword($user);
        })->name('users.reset-password');

        Route::delete('/akun/{user}', function (User $user) use ($superAdminOnly) {
            $superAdminOnly();
            return app(AdminController::class)->deleteUser($user);
        })->name('users.delete');
    });
});
