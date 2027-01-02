<?php

use App\Http\Controllers\Admin\AdminStudioJobController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AuthorPortalController;
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Route;

// Halaman Publik Faqih Publishing
Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/tentang-kami', [PublicController::class, 'about'])->name('about');
Route::get('/katalog', [PublicController::class, 'catalog'])->name('catalog');
Route::get('/buku/{slug}', [PublicController::class, 'bookDetail'])->name('book.detail');
Route::post('/buku/{book}/pesan', [PublicController::class, 'storeBookOrder'])->middleware('throttle:15,1')->name('book.order.store');
Route::get('/pesanan/{invoiceNumber}', [PublicController::class, 'showBookOrder'])->where('invoiceNumber', '.*')->name('book.order.show');
Route::get('/paket', [PublicController::class, 'packages'])->name('packages');
Route::get('/artikel', [PublicController::class, 'articles'])->name('articles');
Route::get('/artikel/{slug}', [PublicController::class, 'articleDetail'])->name('article.detail');
Route::get('/kirim-naskah', [PublicController::class, 'submitForm'])->name('kirim-naskah');
Route::post('/kirim-naskah', [PublicController::class, 'storeSubmission'])->middleware('throttle:10,1')->name('kirim-naskah.store');
Route::get('/unduh-template-surat', [PublicController::class, 'downloadStatementTemplate'])->name('template.statement.download');
Route::get('/sitemap.xml', [PublicController::class, 'sitemap'])->name('sitemap');

// Autentikasi (Super Admin, Admin Redaksi, Penulis)
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1')->name('login.post');
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1')->name('register.post');
Route::get('/lupa-sandi', [AuthController::class, 'showForgotPassword'])->name('password.request');
Route::post('/lupa-sandi', [AuthController::class, 'sendResetLink'])->middleware('throttle:6,1')->name('password.email');
Route::get('/reset-sandi/{token}', [AuthController::class, 'showResetPassword'])->name('password.reset');
Route::post('/reset-sandi', [AuthController::class, 'resetPassword'])->middleware('throttle:10,1')->name('password.update');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Portal Penulis & Aset Produksi
Route::middleware('auth')->group(function () {
    Route::get('/portal', [AuthorPortalController::class, 'index'])->name('portal.index');
    Route::post('/portal/profil', [AuthorPortalController::class, 'updateProfile'])->name('portal.profile.update');
    Route::get('/portal/proyek/{slug}', [AuthorPortalController::class, 'show'])->name('portal.project');
    Route::get('/portal/proyek/{slug}/invoice', [AuthorPortalController::class, 'invoice'])->name('portal.invoice');
    Route::get('/portal/invoice-manual/{invoice}', [AuthorPortalController::class, 'showManualInvoice'])->name('portal.manual-invoice');
    Route::post('/portal/proyek/{project}/revisi-cover', [AuthorPortalController::class, 'requestCoverRevision'])->name('portal.cover.revise');
    Route::post('/portal/proyek/{project}/setujui-cover/{proposal}', [AuthorPortalController::class, 'approveCover'])->name('portal.cover.approve');
    Route::post('/portal/proyek/{project}/acc-naskah', [AuthorPortalController::class, 'approveManuscript'])->name('portal.manuscript.approve');
    Route::post('/portal/proyek/{project}/unggah-revisi-naskah', [AuthorPortalController::class, 'uploadManuscriptRevision'])->name('portal.manuscript.upload');
    Route::post('/portal/proyek/{project}/surat-pernyataan', [AuthorPortalController::class, 'uploadStatement'])->name('portal.statement.upload');
    Route::post('/portal/proyek/{project}/pesan', [AuthorPortalController::class, 'sendMessage'])->name('portal.message.store');
    Route::post('/portal/proyek/{project}/bukti-bayar', [AuthorPortalController::class, 'uploadFeeReceipt'])->name('portal.fee.upload');
    Route::post('/portal/proyek/{project}/order-cetak', [AuthorPortalController::class, 'storePrintOrder'])->name('portal.print.order');

    Route::get('/cover-asset/{proposal}/{kind}', [AuthorPortalController::class, 'serveCoverAsset'])->name('asset.cover');
    Route::get('/berkas-proyek/{project}/{type}', [AuthorPortalController::class, 'serveProjectFile'])->name('asset.project');

    // Panel Admin Redaksi & Super Admin CMS (bebas Closure agar route:cache kompatibel)
    Route::prefix('admin')->name('admin.')->middleware('admin')->group(function () {
        Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');

        // MODUL 3 & 4: Progres Naskah, Input Naskah Redaksi, Produksi Pracetak & SLA
        Route::post('/proyek', [AdminController::class, 'createProject'])->name('project.create');
        Route::get('/proyek/{project}', [AdminController::class, 'showProject'])->name('project.show');
        Route::get('/proyek/{project}/status-produksi', [AdminController::class, 'productionStatus'])->name('project.production-status');
        Route::post('/proyek/{project}/unggah-naskah', [AdminController::class, 'uploadManuscript'])->name('project.upload-manuscript');
        Route::post('/proyek/{project}/upload-manual-cover', [AdminController::class, 'uploadManualCover'])->name('project.upload-manual-cover');
        Route::post('/proyek/{project}/render-mockup', [AdminController::class, 'queueMockupRender'])->name('project.render-mockup');
        Route::post('/proyek/{project}/propose-covers', [AdminController::class, 'runProposeCovers'])->name('project.propose');
        Route::post('/proyek/{project}/revise-cover', [AdminController::class, 'processCoverRevision'])->name('project.revise-cover');
        Route::post('/proyek/{project}/process-layout', [AdminController::class, 'processLayout'])->name('project.layout');
        Route::post('/proyek/{project}/penulis', [AdminController::class, 'updateProjectAuthor'])->name('project.update-author');
        Route::post('/proyek/{project}/metadata', [AdminController::class, 'updateProjectMetadata'])->name('project.update-metadata');
        Route::post('/studio-jobs/{job}/retry', [AdminStudioJobController::class, 'retry'])->name('studio-jobs.retry');
        Route::post('/studio-jobs/{job}/cancel', [AdminStudioJobController::class, 'cancel'])->name('studio-jobs.cancel');
        Route::post('/proyek/{project}/operasional', [AdminController::class, 'updateOperational'])->name('project.operational');
        Route::post('/proyek/{project}/verifikasi-bayar', [AdminController::class, 'verifyProjectPayment'])->name('project.verify-payment');
        Route::post('/proyek/{project}/tolak-bayar', [AdminController::class, 'rejectProjectPayment'])->name('project.reject-payment');
        Route::post('/proyek/{project}/inject-isbn', [AdminController::class, 'injectIsbn'])->name('project.inject-isbn');
        Route::post('/proyek/{project}/fullwrap-cover', [AdminController::class, 'rebuildFullwrapCover'])->name('project.fullwrap');
        Route::post('/proyek/{project}/publish', [AdminController::class, 'publishToCatalog'])->name('project.publish');
        Route::post('/proyek/{project}/promo-kit', [AdminController::class, 'generatePromoKit'])->name('project.promo-kit');
        Route::post('/proyek/{project}/promo-kit/simpan', [AdminController::class, 'updatePromoKit'])->name('project.promo-kit.update');
        Route::post('/proyek/{project}/promo-kit/slide/{index}/revisi', [AdminController::class, 'revisePromoSlide'])->name('project.promo-kit.revise-slide');
        Route::get('/proyek/{project}/promo-kit/slide/{index}/unduh', [AdminController::class, 'downloadPromoSlide'])->name('project.promo-kit.download-slide');
        Route::post('/proyek/{project}/promo-artikel', [AdminController::class, 'publishPromoArticle'])->name('project.promo-article');
        Route::post('/proyek/{project}/social-post', [AdminController::class, 'publishSocialPost'])->name('project.social-post');
        Route::delete('/social-post/{socialPost}', [AdminController::class, 'deleteSocialPost'])->name('social-post.delete');

        // Kalender Konten Harian & Hari Besar Nasional/Islam (Di luar proyek buku)
        Route::post('/kalender-konten/siapkan-draf', [AdminController::class, 'generateEditorialDrafts'])->name('editorial.generate');
        Route::post('/kalender-konten/carousel-buku', [AdminController::class, 'storeBookCarousel'])->name('editorial.carousel.store');
        Route::post('/kalender-konten/{socialPost}/buat-slide', [AdminController::class, 'regenerateBookCarousel'])->name('editorial.carousel.regenerate');
        Route::post('/kalender-konten', [AdminController::class, 'storeEditorialPost'])->name('editorial.store');
        Route::post('/kalender-konten/{socialPost}/update', [AdminController::class, 'updateEditorialPost'])->name('editorial.update');
        Route::post('/kalender-konten/{socialPost}/setujui', [AdminController::class, 'approveEditorialPost'])->name('editorial.approve');
        Route::post('/kalender-konten/{socialPost}/terbitkan', [AdminController::class, 'publishEditorialPostNow'])->name('editorial.publish-now');

        Route::delete('/proyek/{project}', [AdminController::class, 'deleteProject'])->name('project.delete');

        Route::post('/order-cetak/{printOrder}/verifikasi', [AdminController::class, 'verifyPrintOrder'])->name('print-order.verify');
        Route::post('/order-cetak/{printOrder}/tolak', [AdminController::class, 'rejectPrintOrder'])->name('print-order.reject');

        Route::post('/template-surat', [AdminController::class, 'uploadStatementTemplate'])->name('template.statement.upload');

        Route::get('/pesanan/{order}/bukti', [PublicController::class, 'serveBookOrderReceipt'])->name('orders.receipt');
        Route::post('/pesanan/{order}/verifikasi', [AdminController::class, 'verifyBookOrderPayment'])->name('orders.verify');

        // MODUL 7 & 8: Saluran Jual & Manajemen Katalog Buku
        Route::post('/katalog', [AdminController::class, 'storeBook'])->name('books.store');
        Route::post('/katalog/{book}/update', [AdminController::class, 'updateBook'])->name('books.update');
        Route::post('/katalog/{book}/saluran', [AdminController::class, 'updateBookChannels'])->name('books.channels');
        Route::delete('/katalog/{book}', [AdminController::class, 'deleteBook'])->name('books.delete');

        // MODUL 9: Keuangan, Royalti & Invoice Manual
        Route::post('/royalti', [AdminController::class, 'storeRoyalty'])->name('royalties.store');
        Route::post('/royalti/{royalty}/paid', [AdminController::class, 'markRoyaltyPaid'])->name('royalties.paid');
        Route::post('/royalti/{royalty}/update', [AdminController::class, 'updateRoyalty'])->name('royalties.update');
        Route::delete('/royalti/{royalty}', [AdminController::class, 'deleteRoyalty'])->name('royalties.delete');

        Route::post('/invoice-manual', [AdminController::class, 'storeManualInvoice'])->name('invoices.store');
        Route::post('/invoice-manual/{invoice}/update', [AdminController::class, 'updateManualInvoice'])->name('invoices.update');
        Route::post('/invoice-manual/{invoice}/paid', [AdminController::class, 'markManualInvoicePaid'])->name('invoices.paid');
        Route::get('/invoice-manual/{invoice}/cetak', [AdminController::class, 'showManualInvoice'])->name('invoices.print');
        Route::delete('/invoice-manual/{invoice}', [AdminController::class, 'deleteManualInvoice'])->name('invoices.delete');

        // MODUL 10: Artikel & Blog
        Route::post('/artikel', [AdminController::class, 'storeArticle'])->name('articles.store');
        Route::post('/artikel/{article}/update', [AdminController::class, 'updateArticle'])->name('articles.update');
        Route::delete('/artikel/{article}', [AdminController::class, 'deleteArticle'])->name('articles.delete');

        Route::get('/ekspor-royalti-csv', [AdminController::class, 'exportRoyaltiesCsv'])->name('export.royalties.csv');

        // KHUSUS SUPER ADMIN
        Route::middleware('superadmin')->group(function () {
            // MODUL 1: Edit CMS
            Route::post('/cms', [AdminController::class, 'updateCms'])->name('cms.update');
            Route::post('/cms/reset', [AdminController::class, 'resetCms'])->name('cms.reset');
            Route::post('/meta-settings', [AdminController::class, 'updateMetaCredentials'])->name('meta.update');

            // MODUL 5: Paket & Tarif
            Route::post('/paket', [AdminController::class, 'storePackage'])->name('packages.store');
            Route::post('/paket/{package}', [AdminController::class, 'updatePackageRule'])->name('packages.update');
            Route::delete('/paket/{package}', [AdminController::class, 'deletePackage'])->name('packages.delete');

            // Pengeluaran (OpEx)
            Route::post('/pengeluaran', [AdminController::class, 'storeExpense'])->name('expenses.store');
            Route::post('/pengeluaran/{expense}/update', [AdminController::class, 'updateExpense'])->name('expenses.update');
            Route::delete('/pengeluaran/{expense}', [AdminController::class, 'deleteExpense'])->name('expenses.delete');

            // MODUL 11: Database, Migrasi Firebase, Ekspor & Manajemen Akun
            Route::post('/migrasi-firebase', [AdminController::class, 'runFirebaseMigration'])->name('firebase.migrate');
            Route::get('/ekspor-backup-json', [AdminController::class, 'exportBackupJson'])->name('export.json');
            Route::get('/ekspor-mutasi-csv', [AdminController::class, 'exportMonthlyMutationCsv'])->name('export.mutations.csv');

            Route::post('/akun', [AdminController::class, 'storeUser'])->name('users.store');
            Route::post('/akun/{user}', [AdminController::class, 'updateUserAccount'])->name('users.update');
            Route::post('/akun/{user}/reset-password', [AdminController::class, 'resetUserPassword'])->name('users.reset-password');
            Route::delete('/akun/{user}', [AdminController::class, 'deleteUser'])->name('users.delete');
        });
    });
});
