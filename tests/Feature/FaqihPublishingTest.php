<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\CoverProposal;
use App\Models\ManualInvoice;
use App\Models\ManuscriptProject;
use App\Models\PublishingPackage;
use App\Models\RoyaltyRecord;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FaqihPublishingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_public_pages_render_professionally_without_ai_or_agent_terms(): void
    {
        foreach (['/', '/tentang-kami', '/katalog', '/buku/sujud-yang-menuntun', '/paket', '/artikel', '/kirim-naskah', '/login'] as $uri) {
            $resp = $this->get($uri);
            $resp->assertStatus(200);
            $resp->assertDontSee('AI Agent', false);
            $resp->assertDontSee('AI Production', false);
            $resp->assertDontSee('Agent 0', false);
        }

        // Pastikan kotak pengujian / kredensial demo TIDAK tampil di halaman login publik!
        $this->get('/login')
            ->assertDontSee('Akses 3 Peran Pengujian')
            ->assertDontSee('FaqihSuper2026!');

        // Beranda elegan & bersih (tanpa Standar Legalitas, Paket, & Kalkulator di Beranda; Best Seller & Testimoni CMS tetap tampil)
        $this->get('/')
            ->assertSee('Best Seller')
            ->assertSee('Transisi Otomatis')
            ->assertDontSee('Alur Penerbitan Terpadu')
            ->assertDontSee('Perbandingan Legalitas: ISBN vs QRCBN')
            ->assertDontSee('Simulasi Biaya Cetak')
            ->assertSee('Kata Para Penulis Kami')
            ->assertSee('Pertanyaan yang Sering Diajukan (FAQ)');

        // Unduh Template Surat Pernyataan Keaslian Karya
        $this->get('/unduh-template-surat')->assertStatus(200);

        // Pesan Langsung dari Website (Toko Buku Online)
        $book = Book::where('slug', 'sujud-yang-menuntun')->firstOrFail();
        $this->get('/buku/sujud-yang-menuntun')->assertSee('Pesan Langsung dari Website');
        $orderResp = $this->post("/buku/{$book->id}/pesan", [
            'quantity' => 2,
            'customer_name' => 'Rina Kartika',
            'customer_phone' => '081234567890',
            'shipping_address' => 'Jl. Sudirman No. 12',
            'city' => 'Makassar',
            'courier' => 'JNE Reguler',
            'payment_method' => 'Transfer Bank BCA',
        ]);
        $orderResp->assertRedirect();
        $order = BookOrder::where('customer_name', 'Rina Kartika')->firstOrFail();
        $this->assertEquals(($book->discount_price * 2) + 22000, $order->total_amount);
        $this->assertDatabaseHas('manual_invoices', ['invoice_number' => $order->invoice_number, 'payment_type' => 'STORE_ORDER']);
        $this->get('/pesanan/' . urlencode($order->invoice_number))->assertStatus(200)->assertSee('Rina Kartika');
    }

    public function test_author_login_by_project_number_and_6_tab_portal_features(): void
    {
        // Login Penulis via Nomor Proyek (FKP-2026-001)
        $this->post('/login', [
            'email' => 'FKP-2026-001',
            'password' => 'penulis123',
        ])->assertRedirect('/portal');

        $author = User::where('email', 'abdi@faqihpublishing.com')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'dua-jarak-3bahasa')->firstOrFail();

        $this->actingAs($author)->get('/portal/proyek/dua-jarak-3bahasa')
            ->assertStatus(200)
            ->assertSee('Sampul & ACC Draf')
            ->assertSee('Progres & Timeline')
            ->assertSee('Tagihan & Royalti')
            ->assertSee('Chat Redaksi')
            ->assertSee('Riwayat Aktivitas')
            ->assertSee('Profil Penulis')
            ->assertSee('Surat Pernyataan Keaslian Karya')
            ->assertDontSee('AI Agent', false);

        // Update Profil Penulis
        $this->actingAs($author)->post('/portal/profil', [
            'name' => 'Moh. Abdi Anugrah',
            'phone' => '085155317799',
            'address' => 'Jl. Trans Sulawesi No. 10, Palu',
        ])->assertSessionHas('success');
        $this->assertEquals('Jl. Trans Sulawesi No. 10, Palu', $author->fresh()->address);

        // Penulis biasa DILARANG masuk /admin maupun trigger generate cover/layout
        $this->actingAs($author)->get('/admin')->assertStatus(403);
        $this->actingAs($author)->post("/admin/proyek/{$proj->id}/propose-covers")->assertStatus(403);
        $this->actingAs($author)->post("/admin/proyek/{$proj->id}/process-layout")->assertStatus(403);
    }

    public function test_cover_revision_strictly_restricted_to_special_packages(): void
    {
        $author = User::where('email', 'abdi@faqihpublishing.com')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'dua-jarak-3bahasa')->firstOrFail();
        $paketHemat = PublishingPackage::where('slug', 'paket-hemat')->firstOrFail();
        $paketReguler = PublishingPackage::where('slug', 'paket-reguler')->firstOrFail();

        $proj->update(['package_id' => $paketHemat->id, 'cover_revisions_used' => 0]);
        $this->actingAs($author)->post("/portal/proyek/{$proj->id}/revisi-cover", [
            'base_choice' => 'v1/option-1',
            'notes' => 'Minta ganti warna',
        ])->assertSessionHas('error');
        $this->assertNotEquals('REVISI_COVER', $proj->fresh()->status);

        $proj->update(['package_id' => $paketReguler->id, 'cover_revisions_used' => 0]);
        $this->actingAs($author)->post("/portal/proyek/{$proj->id}/revisi-cover", [
            'base_choice' => 'v1/option-1',
            'notes' => 'Mohon perbesar judul dan gunakan warna emas hangat.',
        ])->assertSessionHas('success');
        $this->assertEquals('REVISI_COVER', $proj->fresh()->status);
    }

    public function test_superadmin_11_modules_live_cms_and_strict_admin_boundary(): void
    {
        $superAdmin = User::where('email', 'superadmin@faqihpublishing.com')->firstOrFail();
        $admin = User::where('email', 'admin@faqihpublishing.com')->firstOrFail();

        // Super Admin melihat semua modul termasuk Manajemen User (dan Database & Migrasi sudah dihapus dari tab)
        $this->actingAs($superAdmin)->get('/admin')
            ->assertStatus(200)
            ->assertSee('Edit CMS')
            ->assertSee('Pemantauan SLA')
            ->assertSee('Paket & Tarif')
            ->assertSee('ISBN & Legalitas')
            ->assertSee('Saluran Jual')
            ->assertSee('Artikel & Blog')
            ->assertSee('Manajemen User')
            ->assertDontSee('Database & Migrasi')
            ->assertSee('Laba Rugi (P&L)')
            ->assertSee('Pengeluaran (OpEx)')
            ->assertSee('Kata Para Penulis (Testimoni Beranda)')
            ->assertSee('Impor Data dari Naskah Penulis');

        // Studio Sync Bridge API (terproteksi token — APP_KEY tidak lagi diterima sebagai fallback!)
        config(['faqih.studio_sync_token' => null]);
        $this->getJson('/api/studio-sync/pending')->assertStatus(401);
        $this->withToken(config('app.key'))->getJson('/api/studio-sync/pending')->assertStatus(401);
        config(['faqih.studio_sync_token' => 'ValidStudioToken2026!']);
        $this->withToken('ValidStudioToken2026!')->getJson('/api/studio-sync/pending')->assertStatus(200)->assertJsonStructure(['jobs']);

        // Super Admin CRUD Manajemen User (Tambah, Reset Sandi, Hapus)
        $this->actingAs($superAdmin)->post('/admin/akun', [
            'name' => 'Editor Baru Redaksi',
            'email' => 'editor.baru@faqihpublishing.com',
            'phone' => '08123450000',
            'role' => 'admin',
            'password' => 'Rahasia2026!',
        ])->assertSessionHas('generated_user_credential');
        $newUser = User::where('email', 'editor.baru@faqihpublishing.com')->firstOrFail();

        $this->actingAs($superAdmin)->post("/admin/akun/{$newUser->id}/reset-password")
            ->assertSessionHas('generated_user_credential');

        // Admin biasa DILARANG akses Manajemen User
        $this->actingAs($admin)->post('/admin/akun', [
            'name' => 'Unauthorized', 'email' => 'unauth@test.com', 'role' => 'admin', 'password' => '123456',
        ])->assertStatus(403);

        $this->actingAs($superAdmin)->delete("/admin/akun/{$newUser->id}")->assertSessionHas('success');
        $this->assertDatabaseMissing('users', ['email' => 'editor.baru@faqihpublishing.com']);

        // Super Admin catat pengeluaran OpEx
        $this->actingAs($superAdmin)->post('/admin/pengeluaran', [
            'expense_date' => date('Y-m-d'),
            'category' => 'Percetakan & Kertas',
            'description' => 'Cetak 20 eks Softcover Doff',
            'amount' => 500000,
        ])->assertSessionHas('success');
        $this->assertDatabaseHas('financial_expenses', ['description' => 'Cetak 20 eks Softcover Doff']);

        // Super Admin ubah Hero Headline di CMS -> langsung tampil live di Beranda!
        $this->actingAs($superAdmin)->post('/admin/cms', [
            'brandName' => 'Faqih Publishing',
            'companyLegalName' => 'CV. Faqih Karya Publishing',
            'heroHeadline' => 'Penerbitan Buku Profesional Kebanggaan Nusantara',
            'heroSubheadline' => 'Layanan penerbitan resmi ber-ISBN Perpusnas RI.',
            'showStats' => '1',
            'showPackagesSection' => '1',
        ])->assertRedirect();

        $this->get('/')->assertStatus(200)->assertSee('Penerbitan Buku Profesional Kebanggaan Nusantara');

        // Admin Redaksi biasa melihat modul operasional + bisa input Invoice & Penjualan, tapi DILARANG akses CMS / OpEx / Backup
        $this->actingAs($admin)->get('/admin')
            ->assertStatus(200)
            ->assertSee('Ringkasan')
            ->assertSee('Pemantauan SLA')
            ->assertSee('+ Buat Invoice Manual')
            ->assertSee('+ Input Penjualan')
            ->assertDontSee('Visual Content & Menu Reorder Editor', false)
            ->assertDontSee('+ Input Pengeluaran', false);

        $this->actingAs($admin)->post('/admin/cms', ['heroHeadline' => 'Hack'])->assertStatus(403);
        $this->actingAs($admin)->post('/admin/pengeluaran', ['expense_date' => date('Y-m-d'), 'category' => 'Tes', 'description' => 'Tes', 'amount' => 10000])->assertStatus(403);
        $this->actingAs($admin)->post('/admin/migrasi-firebase')->assertStatus(403);
        $this->actingAs($admin)->get('/admin/ekspor-backup-json')->assertStatus(403);
    }

    public function test_admin_catalog_royalty_manual_invoice_and_articles_crud(): void
    {
        $admin = User::where('email', 'admin@faqihpublishing.com')->firstOrFail();

        // Admin biasa terbitkan Invoice Manual Multi-Item (Popup Gambar 3)
        $this->actingAs($admin)->post('/admin/invoice-manual', [
            'invoice_number' => 'INV-MANUAL/FKP/2026/8888',
            'invoice_date' => '2026-12-27',
            'customer_name' => 'Dr. Andi Pratama',
            'customer_address' => 'Jl. Malioboro No. 45, Yogyakarta',
            'payment_type' => 'COMBINED',
            'payment_status' => 'PENDING',
            'payment_method' => 'Transfer Bank BCA',
            'items_json' => json_encode([
                ['description' => 'Biaya Paket Penerbitan Buku', 'quantity' => 1, 'unit_price' => 1850000],
                ['description' => 'Order Cetak Eksemplar Penulis', 'quantity' => 10, 'unit_price' => 25000],
            ]),
            'discount' => 100000,
        ])->assertSessionHas('success');

        $inv = ManualInvoice::where('invoice_number', 'INV-MANUAL/FKP/2026/8888')->firstOrFail();
        $this->assertEquals(2000000, $inv->total_amount);
        $this->assertCount(2, $inv->items);

        // Admin Edit Invoice Manual
        $this->actingAs($admin)->post("/admin/invoice-manual/{$inv->id}/update", [
            'invoice_number' => 'INV-MANUAL/FKP/2026/8888',
            'invoice_date' => '2026-12-27',
            'customer_name' => 'Prof. Dr. Andi Pratama',
            'payment_type' => 'COMBINED',
            'payment_status' => 'LUNAS',
            'payment_method' => 'Transfer Bank Mandiri',
            'items_json' => json_encode([
                ['description' => 'Biaya Paket Penerbitan Buku (Revisi)', 'quantity' => 1, 'unit_price' => 1950000],
            ]),
            'discount' => 50000,
        ])->assertSessionHas('success');
        $this->assertEquals('Prof. Dr. Andi Pratama', $inv->fresh()->customer_name);
        $this->assertEquals(1900000, $inv->fresh()->total_amount);
        $this->assertEquals('LUNAS', $inv->fresh()->payment_status);

        // Admin Tambah & Edit Buku lengkap beserta Saluran Jual
        $this->actingAs($admin)->post('/admin/katalog', [
            'title' => 'Hukum Kontrak Bisnis',
            'author_name' => 'Dr. Fajar Santoso',
            'category' => 'Hukum',
            'book_size' => '15,5 x 23 cm (UNESCO)',
            'page_count' => 220,
            'price' => 98000,
            'synopsis' => 'Referensi hukum kontrak modern.',
            'direct_buy_available' => '1',
            'shopee_url' => 'https://shopee.co.id/faqih-kontrak',
            'tokopedia_url' => 'https://tokopedia.com/faqih-kontrak',
        ])->assertSessionHas('success');
        $createdBook = Book::where('title', 'Hukum Kontrak Bisnis')->firstOrFail();
        $this->assertEquals('https://shopee.co.id/faqih-kontrak', $createdBook->shopee_url);

        $this->actingAs($admin)->post("/admin/katalog/{$createdBook->id}/update", [
            'title' => 'Hukum Kontrak Bisnis Edisi Revisi',
            'author_name' => 'Dr. Fajar Santoso',
            'category' => 'Hukum',
            'price' => 105000,
            'google_play_url' => 'https://play.google.com/store/books/kontrak',
            'direct_buy_available' => '1',
        ])->assertSessionHas('success');
        $this->assertEquals('Hukum Kontrak Bisnis Edisi Revisi', $createdBook->fresh()->title);
        $this->assertEquals('https://play.google.com/store/books/kontrak', $createdBook->fresh()->google_play_url);

        $this->actingAs($admin)->get("/admin/invoice-manual/{$inv->id}/cetak")->assertStatus(200)->assertSee('Prof. Dr. Andi Pratama');

        // Terbitkan Artikel Edukasi
        $this->actingAs($admin)->post('/admin/artikel', [
            'title' => 'Cara Menyusun Daftar Isi Otomatis Buku Ajar',
            'category' => 'Penerbitan',
            'author' => 'Tim Redaksi',
            'excerpt' => 'Panduan praktis daftar isi otomatis sesuai standar Perpusnas.',
            'content' => 'Konten edukasi lengkap tentang standar buku ajar Perpusnas RI.',
        ])->assertSessionHas('success');
        $this->assertDatabaseHas('articles', ['title' => 'Cara Menyusun Daftar Isi Otomatis Buku Ajar']);

        // Catat Royalti & Tandai Lunas
        $this->actingAs($admin)->post('/admin/royalti', [
            'book_title' => 'Metodologi Riset Hukum',
            'author_name' => 'Dr. Ahmad Fauzi',
            'channel' => 'Shopee',
            'copies_sold' => 20,
            'unit_price' => 95000,
            'royalty_percent' => 15,
        ])->assertSessionHas('success');

        $royalty = RoyaltyRecord::where('book_title', 'Metodologi Riset Hukum')->firstOrFail();
        $this->actingAs($admin)->post("/admin/royalti/{$royalty->id}/update", [
            'book_title' => 'Metodologi Riset Hukum Edisi 2',
            'author_name' => 'Dr. Ahmad Fauzi',
            'channel' => 'Tokopedia',
            'copies_sold' => 25,
            'unit_price' => 95000,
            'royalty_percent' => 15,
            'payout_status' => 'Paid',
        ])->assertSessionHas('success');
        $this->assertEquals('Paid', $royalty->fresh()->payout_status);
        $this->assertEquals('Metodologi Riset Hukum Edisi 2', $royalty->fresh()->book_title);
        $this->actingAs($admin)->delete("/admin/royalti/{$royalty->id}")->assertSessionHas('success');
        $this->assertDatabaseMissing('royalty_records', ['id' => $royalty->id]);
    }

    public function test_firebase_migration_command_imports_backup_idempotently(): void
    {
        $backupPath = 'C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\68189ebc-dc73-4a30-a63f-4d0c5d99fc13\\scratch\\old_server_storage.json';
        if (!file_exists($backupPath)) {
            $this->markTestSkipped('Backup snapshot tidak ditemukan di lingkungan uji.');
        }

        $this->artisan('faqih:migrate-firebase', ['--file' => $backupPath])->assertSuccessful();
        $booksCountFirst = Book::count();

        $this->artisan('faqih:migrate-firebase', ['--file' => $backupPath])->assertSuccessful();
        $this->assertEquals($booksCountFirst, Book::count());
    }

    public function test_studio_sync_bridge_authenticates_via_config_token_and_custom_header(): void
    {
        config(['faqih.studio_sync_token' => 'FaqihStudioTestToken2026!']);

        $this->getJson('/api/studio-sync/pending')->assertStatus(401);
        $this->withHeader('X-Studio-Token', 'TokenSalah')->getJson('/api/studio-sync/pending')->assertStatus(401);

        $this->withHeader('X-Studio-Token', 'FaqihStudioTestToken2026!')
            ->getJson('/api/studio-sync/pending')
            ->assertOk()
            ->assertJsonStructure(['jobs']);

        $this->withHeader('Authorization', 'Bearer FaqihStudioTestToken2026!')
            ->getJson('/api/studio-sync/pending')
            ->assertOk()
            ->assertJsonStructure(['jobs']);

        $admin = User::where('email', 'admin@faqihpublishing.com')->firstOrFail();
        $project = ManuscriptProject::firstOrFail();
        $job = \App\Models\ProductionJob::create([
            'project_id' => $project->id,
            'job_type' => 'propose_covers',
            'status' => 'queued',
        ]);

        // Pastikan route POST api/studio-sync bebas middleware CSRF/PreventRequestForgery
        $uploadRoute = app('router')->getRoutes()->getByName('studio.sync.upload');
        $this->assertNotNull($uploadRoute);
        $this->assertNotContains('web', $uploadRoute->gatherMiddleware());

        $this->withHeader('X-Studio-Token', 'FaqihStudioTestToken2026!')
            ->postJson("/api/studio-sync/jobs/{$job->id}/claim")
            ->assertOk()
            ->assertJsonPath('ok', true);

        $this->actingAs($admin)
            ->getJson("/admin/proyek/{$project->id}/status-produksi")
            ->assertOk()
            ->assertJsonPath('status', 'processing')
            ->assertJsonPath('has_job', true);
    }

    public function test_finance_audit_and_monthly_mutation_running_balance(): void
    {
        $superAdmin = User::where('email', 'superadmin@faqihpublishing.com')->firstOrFail();
        $admin = User::where('email', 'admin@faqihpublishing.com')->firstOrFail();

        // Buat royalti berstatus migrasi "Lunas Ditransfer" + OpEx bulan ini
        RoyaltyRecord::create([
            'book_title' => 'Buku Uji Mutasi',
            'author_name' => 'Penulis Uji',
            'channel' => 'shopee',
            'copies_sold' => 10,
            'unit_price' => 100000,
            'gross_revenue' => 1000000,
            'author_royalty_amount' => 200000,
            'publisher_net_profit' => 800000,
            'payout_status' => 'Lunas Ditransfer',
            'payout_date' => now()->format('Y-m-d'),
        ]);

        \App\Models\FinancialExpense::create([
            'expense_date' => now()->format('Y-m-d'),
            'category' => 'Operasional',
            'description' => 'Biaya Uji Mutasi',
            'amount' => 150000,
            'reference_number' => 'EXP-TEST-01',
            'recorded_by' => $superAdmin->name,
        ]);

        $summary = \App\Services\FinanceLedgerService::build(
            ManuscriptProject::with('package')->get(),
            RoyaltyRecord::all(),
            ManualInvoice::all(),
            \App\Models\BookOrder::all(),
            \App\Models\FinancialExpense::all()
        );

        // Pastikan status "Lunas Ditransfer" terhitung di royalty_paid & saldo akhir bulan === net_cash
        $this->assertGreaterThanOrEqual(200000, $summary['royalty_paid']);
        $latestMonth = reset($summary['monthly_mutations']);
        $this->assertEquals($summary['net_cash'], $latestMonth['closing_balance']);
        $this->assertEquals(
            $latestMonth['opening_balance'] + $latestMonth['total_in'] - $latestMonth['total_out'],
            $latestMonth['closing_balance']
        );

        // Ekspor CSV Mutasi Bulanan hanya boleh diakses Super Admin
        $this->actingAs($admin)->get('/admin/ekspor-mutasi-csv')->assertStatus(403);
        $this->actingAs($superAdmin)->get('/admin/ekspor-mutasi-csv')->assertOk();

        // Agent 7: Kit Promosi Kontekstual (Antrean Tim Promosi & Upload Studio Sync + 1-Klik Terbitkan Artikel Blog)
        config(['faqih.studio_sync_token' => 'test-promo-bridge']);
        $project = ManuscriptProject::firstOrFail();
        $this->actingAs($admin)
            ->post("/admin/proyek/{$project->id}/promo-kit", ['price' => 89000])
            ->assertSessionHas('success');

        $promoJob = \App\Models\ProductionJob::where('project_id', $project->id)
            ->where('job_type', 'generate_promo_kit')
            ->where('status', 'queued')
            ->latest('id')
            ->firstOrFail();

        $this->withHeaders(['X-Studio-Token' => 'test-promo-bridge'])
            ->postJson("/api/studio-sync/jobs/{$promoJob->id}/upload", [
                'promo_kit_json' => json_encode([
                    'price' => 89000,
                    'ig_caption' => 'Caption kontekstual sesuai isi buku.',
                    'reels_script' => 'Skrip Reels kontekstual.',
                    'carousel_slides' => "Slide 1: Hook\nSlide 2: Kutipan asli",
                    'wa_broadcast' => 'Broadcast WA personal.',
                    'marketplace_desc' => 'Deskripsi Shopee/Tokopedia sesuai isi buku.',
                    'blog_article' => [
                        'title' => 'Ulasan Buku ' . $project->title,
                        'category' => 'Rilis Buku',
                        'excerpt' => 'Ringkasan mendalam sesuai isi buku.',
                        'content' => 'Artikel bedah buku kontekstual.',
                    ],
                ]),
                'summary_message' => 'Kit Promosi kontekstual selesai.',
            ])
            ->assertOk();

        $this->assertNotEmpty($project->fresh()->promo_kit['ig_caption'] ?? null);
        $this->assertNotEmpty($project->fresh()->promo_kit['marketplace_desc'] ?? null);

        $beforeArticles = \App\Models\Article::count();
        $this->actingAs($admin)
            ->post("/admin/proyek/{$project->id}/promo-artikel")
            ->assertSessionHas('success');
        $this->assertEquals($beforeArticles + 1, \App\Models\Article::count());

        // Meta Graph API Auto-Post (Super Admin set config, Admin blocked 403, Publish via Http::fake)
        $this->actingAs($admin)->post('/admin/meta-settings', ['metaPageId' => '123'])->assertStatus(403);
        $this->actingAs($superAdmin)->post('/admin/meta-settings', [
            'metaPageId' => '1122334455',
            'metaIgBusinessId' => '17841400001',
            'metaAccessToken' => 'EAA_TEST_TOKEN',
        ])->assertSessionHas('success');

        $tmpCover = storage_path('app/test_promo_cover.png');
        file_put_contents($tmpCover, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='));
        \App\Models\CoverProposal::create([
            'project_id' => $project->id,
            'version' => 'v1',
            'option_id' => 'option-1',
            'name' => 'Konsep Uji',
            'front_path' => $tmpCover,
            'mockup_photo_path' => $tmpCover,
            'is_approved' => true,
        ]);

        \Illuminate\Support\Facades\Http::fake([
            'https://graph.facebook.com/v21.0/17841400001/media' => \Illuminate\Support\Facades\Http::response(['id' => 'ig_container_99'], 200),
            'https://graph.facebook.com/v21.0/17841400001/media_publish' => \Illuminate\Support\Facades\Http::response(['id' => 'ig_post_99'], 200),
            'https://graph.facebook.com/v21.0/1122334455/photos' => \Illuminate\Support\Facades\Http::response(['id' => 'fb_photo_88', 'post_id' => 'fb_post_88'], 200),
        ]);

        $this->actingAs($admin)->post("/admin/proyek/{$project->id}/social-post", [
            'platform' => 'both',
            'image_kind' => 'photo',
            'caption' => 'Peluncuran buku terbaru Faqih Publishing!',
        ])->assertSessionHas('success');

        $sp = \App\Models\SocialPost::latest('id')->firstOrFail();
        $this->assertEquals('published', $sp->status);
        $this->assertEquals('ig_post_99', $sp->ig_post_id);
        $this->assertEquals('fb_post_88', $sp->fb_post_id);
        @unlink($tmpCover);
    }

    public function test_security_audit_fixes_prevent_account_takeover_and_cover_idor(): void
    {
        $pkg = PublishingPackage::firstOrFail();

        // 1. Guest submit naskah memakai email Super Admin TIDAK boleh auto-login!
        $fakeDocx = \Illuminate\Http\UploadedFile::fake()->create('naskah.docx', 50, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        $resp = $this->post('/kirim-naskah', [
            'title' => 'Percobaan Ambil Alih Akun',
            'author_name' => 'Penyerang',
            'author_email' => 'superadmin@faqihpublishing.com',
            'author_phone' => '08111111111',
            'genre' => 'auto',
            'book_size' => 'a5',
            'publishing_type' => 'ISBN',
            'package_id' => $pkg->id,
            'manuscript' => $fakeDocx,
        ]);
        $resp->assertRedirect(route('login'));
        $this->assertGuest();

        // 2. IDOR cover asset: penulis lain tidak boleh akses proposal milik proyek penulis A
        $proj = ManuscriptProject::firstOrFail();
        $proposal = CoverProposal::create([
            'project_id' => $proj->id,
            'version' => 'v1',
            'option_id' => 'option-1',
            'design_language' => 'ABSTRAK',
            'name' => 'Cover Rahasia',
            'front_path' => public_path('logo.png'),
        ]);

        $otherAuthor = User::create([
            'name' => 'Penulis Lain',
            'email' => 'lain@example.com',
            'role' => 'author',
            'password' => \Illuminate\Support\Facades\Hash::make('secret123'),
        ]);

        $this->actingAs($otherAuthor)->get("/cover-asset/{$proposal->id}/front")->assertStatus(403);
    }

    public function test_finance_deduplication_book_order_royalty_and_invoice_preview_download(): void
    {
        $admin = User::where('email', 'admin@faqihpublishing.com')->firstOrFail();
        $author = User::where('email', 'abdi@faqihpublishing.com')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'dua-jarak-3bahasa')->firstOrFail();
        $proj->update(['publishing_fee_amount' => 1500000, 'publishing_fee_status' => 'Unpaid']);

        // 1. Invoice Manual terhubung project_id -> LUNAS otomatis sinkron ke proyek & tidak double-counting!
        $this->actingAs($admin)->post('/admin/invoice-manual', [
            'project_id' => $proj->id,
            'invoice_number' => 'INV-SYNC/FKP/2026/0001',
            'invoice_date' => now()->toDateString(),
            'customer_name' => $proj->author_name,
            'customer_email' => $proj->author_email,
            'payment_type' => 'PUBLISHING_FEE',
            'payment_status' => 'LUNAS',
            'items_json' => json_encode([
                ['description' => 'Biaya Paket Penerbitan', 'quantity' => 1, 'unit_price' => 1500000],
            ]),
        ])->assertSessionHas('success');

        $this->assertEquals('Verified', $proj->fresh()->publishing_fee_status);
        $inv = ManualInvoice::where('invoice_number', 'INV-SYNC/FKP/2026/0001')->firstOrFail();

        $summary = \App\Services\FinanceLedgerService::build(
            collect([$proj->fresh()]),
            collect(),
            collect([$inv]),
            collect(),
            collect(),
            collect()
        );
        // Harus 1.500.000 (BUKAN 3.000.000!)
        $this->assertEquals(1500000, $summary['stream_publishing']);

        // 2. Penulis bisa preview & download Invoice Manual miliknya + Invoice Paket/Cetak terpisah
        $this->actingAs($author)->get(route('portal.manual-invoice', $inv))->assertOk()->assertSee('INV-SYNC/FKP/2026/0001');
        $dlManual = $this->actingAs($author)->get(route('portal.manual-invoice', [$inv, 'download' => 1]));
        $dlManual->assertOk();
        $this->assertStringContainsString('attachment;', (string) $dlManual->headers->get('Content-Disposition'));

        $dlProj = $this->actingAs($author)->get(route('portal.invoice', [$proj->slug, 'type' => 'package', 'download' => 1]));
        $dlProj->assertOk();
        $this->assertStringContainsString('attachment;', (string) $dlProj->headers->get('Content-Disposition'));

        // 3. Verifikasi BookOrder otomatis kurangi stok, tambah sold_count, buat RoyaltyRecord, tanpa double-counting retail
        $book = Book::where('slug', 'sujud-yang-menuntun')->firstOrFail();
        $initialStock = (int) $book->stock_count;
        $this->post("/buku/{$book->id}/pesan", [
            'quantity' => 3,
            'customer_name' => 'Budi Pembeli',
            'customer_phone' => '081299998888',
            'shipping_address' => 'Jl. Merdeka No. 1',
            'city' => 'Palu',
            'courier' => 'Ambil di Kantor Redaksi Palu',
            'payment_method' => 'Transfer Bank BCA',
        ])->assertRedirect();

        $order = BookOrder::where('customer_name', 'Budi Pembeli')->firstOrFail();
        $this->actingAs($admin)->post("/admin/pesanan/{$order->id}/verifikasi")->assertSessionHas('success');

        $this->assertEquals($initialStock - 3, $book->fresh()->stock_count);
        $royalty = RoyaltyRecord::where('book_order_id', $order->id)->first();
        $this->assertNotNull($royalty);

        $storeInv = ManualInvoice::where('invoice_number', $order->invoice_number)->firstOrFail();
        $summaryRetail = \App\Services\FinanceLedgerService::build(
            collect(),
            collect([$royalty]),
            collect([$storeInv]),
            collect([$order->fresh()]),
            collect(),
            collect()
        );
        // Retail gross hanya dihitung SEKALI (dari STORE_ORDER invoice), bukan 2x!
        $this->assertEquals($order->total_amount, $summaryRetail['stream_retail']);
        $this->assertEquals($royalty->author_royalty_amount, $summaryRetail['royalty_pending']);

        // 4. Tolak bukti pembayaran proyek dengan alasan
        $proj->update(['publishing_fee_status' => 'PendingVerification']);
        $this->actingAs($admin)->post(route('admin.project.reject-payment', $proj), [
            'kind' => 'fee',
            'reason' => 'Foto struk transfer buram',
        ])->assertSessionHas('success');
        $this->assertEquals('Unpaid', $proj->fresh()->publishing_fee_status);
        $this->assertEquals('Foto struk transfer buram', $proj->fresh()->publishing_fee_rejection_reason);
    }

    public function test_admin_can_edit_project_author_and_kirim_naskah_does_not_prefill_admin_identity(): void
    {
        $admin = User::where('role', 'admin')->firstOrFail();
        $author = User::where('email', 'abdi@faqihpublishing.com')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'dua-jarak-3bahasa')->firstOrFail();

        // Buat katalog buku & royalti terkait agar sinkronisasi teruji
        $book = Book::updateOrCreate(['slug' => $proj->slug], [
            'project_id' => $proj->id,
            'user_id' => $proj->user_id,
            'title' => $proj->title,
            'author_name' => 'Admin Redaksi Faqih Publishing',
            'cover_image' => '/covers/sujud-yang-menuntun.jpg',
            'isbn' => '978-623-0000-00-0',
            'publishing_type' => 'ISBN',
            'book_size' => '14,8 x 21 cm (A5)',
            'page_count' => 120,
            'publish_year' => 2026,
            'price' => 85000,
            'discount_price' => 75000,
            'category' => 'Akademik',
            'synopsis' => 'Sinopsis uji.',
        ]);

        $royalty = RoyaltyRecord::create([
            'project_id' => $proj->id,
            'book_title' => $proj->title,
            'author_name' => 'Admin Redaksi Faqih Publishing',
            'author_email' => $admin->email,
            'channel' => 'Website Resmi',
            'copies_sold' => 5,
            'unit_price' => 80000,
            'gross_revenue' => 400000,
            'author_royalty_amount' => 60000,
            'publisher_net_profit' => 340000,
            'payout_status' => 'Pending',
        ]);

        // Penulis biasa tidak boleh mengubah identitas penulis lewat endpoint admin
        $this->actingAs($author)->post(route('admin.project.update-author', $proj), [
            'author_name' => 'Bukan Admin',
        ])->assertStatus(403);

        // Halaman detail proyek admin menampilkan tombol Edit Penulis
        $this->actingAs($admin)->get(route('admin.project.show', $proj))
            ->assertOk()
            ->assertSee('Edit Penulis');

        // Admin memperbarui nama, email, dan nomor WhatsApp penulis
        $this->actingAs($admin)->post(route('admin.project.update-author', $proj), [
            'author_name' => 'Dr. Siti Rahmawati, M.Pd.',
            'author_email' => 'siti.rahmawati@example.com',
            'author_phone' => '081234567899',
        ])->assertSessionHas('success');

        $proj->refresh();
        $this->assertEquals('Dr. Siti Rahmawati, M.Pd.', $proj->author_name);
        $this->assertEquals('siti.rahmawati@example.com', $proj->author_email);
        $this->assertEquals('081234567899', $proj->author_phone);
        $this->assertEquals('Dr. Siti Rahmawati, M.Pd.', $book->fresh()->author_name);
        $this->assertEquals('Dr. Siti Rahmawati, M.Pd.', $royalty->fresh()->author_name);
        $this->assertEquals('siti.rahmawati@example.com', $royalty->fresh()->author_email);
        $this->assertDatabaseHas('project_logs', [
            'project_id' => $proj->id,
            'action' => 'UPDATE_PENULIS',
        ]);

        // Saat admin membuka /kirim-naskah, kolom nama & email penulis tidak otomatis terisi akun admin
        $this->actingAs($admin)->get('/kirim-naskah')
            ->assertOk()
            ->assertSee('Mode Unggah Admin:')
            ->assertDontSee('value="' . $admin->name . '"', false)
            ->assertDontSee('value="' . $admin->email . '"', false);
    }

    public function test_custom_book_size_and_qrcbn_or_isbn_options_across_project_catalog_and_carousel(): void
    {
        $admin = User::where('role', 'admin')->firstOrFail();
        $pkg = PublishingPackage::firstOrFail();

        // 1. Input Naskah Baru Redaksi dengan ukuran custom + ISBN & QRCBN
        $this->actingAs($admin)->post(route('admin.project.create'), [
            'title' => '730 Hari Yasyfi Di Bumi Allah',
            'author_name' => 'Khairunnisa',
            'author_email' => 'khairunnisa@example.com',
            'author_phone' => '085183760102',
            'genre' => 'auto',
            'book_size' => 'custom',
            'custom_book_size' => '14 x 20 cm (B6)',
            'publishing_type' => 'ISBN & QRCBN',
            'package_id' => $pkg->id,
        ])->assertRedirect();

        $project = ManuscriptProject::where('title', '730 Hari Yasyfi Di Bumi Allah')->firstOrFail();
        $this->assertEquals('14 x 20 cm (B6)', $project->book_size);
        $this->assertEquals('ISBN & QRCBN', $project->publishing_type);
        $this->actingAs($admin)->get(route('admin.project.show', $project))
            ->assertOk()
            ->assertSee('14 x 20 cm (B6)')
            ->assertSee('ISBN &amp; QRCBN', false);

        // 2. Tambah Buku di Katalog dengan QRCBN & ukuran custom
        $this->actingAs($admin)->post(route('admin.books.store'), [
            'title' => 'Buku Uji QRCBN Custom',
            'author_name' => 'Khairunnisa',
            'category' => 'Keislaman & Refleksi',
            'publishing_type' => 'QRCBN',
            'isbn' => 'QRCBN-62-1234-5678',
            'book_size' => 'custom',
            'custom_book_size' => '17,6 x 25 cm (B5)',
            'page_count' => 180,
            'price' => 65000,
            'synopsis' => 'Sinopsis buku uji QRCBN dengan ukuran B5 custom.',
        ])->assertRedirect();

        $book = Book::where('title', 'Buku Uji QRCBN Custom')->firstOrFail();
        $this->assertEquals('QRCBN', $book->publishing_type);
        $this->assertEquals('17,6 x 25 cm (B5)', $book->book_size);
        $this->get(route('book.detail', $book->slug))
            ->assertOk()
            ->assertSee('QRCBN')
            ->assertSee('17,6 x 25 cm (B5)');

        // 3. Pendaftaran buku otomatis lewat modal Carousel Kutipan Buku dengan ISBN & QRCBN + ukuran custom
        $this->actingAs($admin)->post(route('admin.editorial.carousel.store'), [
            'book_title' => 'Buku Carousel Custom',
            'book_author' => 'Khairunnisa',
            'auto_register_catalog' => 1,
            'book_price' => 65000,
            'book_pages' => 144,
            'book_publishing_type' => 'ISBN & QRCBN',
            'book_isbn' => '978-623-0001-23-4',
            'book_size' => 'custom',
            'custom_book_size' => '13 x 19 cm',
            'carousel_style' => 'quotes',
            'platform' => 'both',
        ])->assertRedirect();

        $carouselBook = Book::where('title', 'Buku Carousel Custom')->firstOrFail();
        $this->assertEquals('ISBN & QRCBN', $carouselBook->publishing_type);
        $this->assertEquals('13 x 19 cm', $carouselBook->book_size);
    }

    public function test_admin_can_register_ready_to_publish_book_and_queue_agent_mockup(): void
    {
        config(['faqih.studio_sync_token' => 'test-studio-secret']);

        $admin = User::where('role', 'admin')->firstOrFail();
        $pkg = PublishingPackage::firstOrFail();

        $coverUpload = \Illuminate\Http\UploadedFile::fake()->image('cover_final.png', 600, 900);
        $pdfUpload = \Illuminate\Http\UploadedFile::fake()->create('isi_final.pdf', 120, 'application/pdf');

        $this->actingAs($admin)->post(route('admin.project.create'), [
            'production_mode' => 'ready_to_publish',
            'title' => 'Buku Sudah Jadi Tinggal QRCBN',
            'author_name' => 'Khairunnisa',
            'author_email' => 'khairunnisa.ready@example.com',
            'author_phone' => '085183760102',
            'genre' => 'novel',
            'book_size' => 'custom',
            'custom_book_size' => '14 x 20 cm',
            'publishing_type' => 'QRCBN',
            'package_id' => $pkg->id,
            'ready_cover_file' => $coverUpload,
            'ready_layout_pdf' => $pdfUpload,
            'queue_agent_mockup' => 1,
        ])->assertRedirect();

        $project = ManuscriptProject::where('title', 'Buku Sudah Jadi Tinggal QRCBN')->firstOrFail();
        $this->assertEquals('SIAP_PENGAJUAN_ISBN', $project->status);
        $this->assertEquals('QRCBN', $project->publishing_type);
        $this->assertNotNull($project->clean_pdf_path);
        $this->assertNotNull($project->approved_cover_front_path);
        $this->assertFileExists($project->approved_cover_front_path);

        // Halaman proyek buku yang sudah punya PDF final tidak meminta upload .docx & tidak menampilkan tombol layout
        $this->actingAs($admin)->get(route('admin.project.show', $project))
            ->assertOk()
            ->assertSee('PDF Final Tersedia (Tidak Perlu Layout)')
            ->assertDontSee('Berkas Naskah (.docx) Belum Terlampir pada Proyek Ini')
            ->assertDontSee('📐 Proses Tata Letak & Pracetak', false)
            ->assertDontSee('Gunakan & Proses Tata Letak', false);

        $job = \App\Models\ProductionJob::where('project_id', $project->id)
            ->where('job_type', 'render_mockup')
            ->firstOrFail();
        $this->assertEquals('queued', $job->status);

        // Studio Sync API mengambil antrean render_mockup dan mengunduh cover final
        $pending = $this->withHeader('X-Studio-Token', 'test-studio-secret')
            ->getJson(route('studio.sync.pending'))
            ->assertOk();
        $this->assertTrue(collect($pending->json('jobs'))->contains(fn ($j) => $j['id'] === $job->id && ($j['project']['has_cover'] ?? false) === true));

        $this->withHeader('X-Studio-Token', 'test-studio-secret')
            ->get(route('studio.sync.cover', $project))
            ->assertOk();

        // Agent mengunggah hasil Mockup 3D & Foto Studio — status proyek tetap SIAP_PENGAJUAN_ISBN
        $mockupFile = \Illuminate\Http\UploadedFile::fake()->image('mockup_3d.png', 800, 800);
        $photoFile = \Illuminate\Http\UploadedFile::fake()->image('mockup_photo.png', 800, 1000);
        $this->withHeader('X-Studio-Token', 'test-studio-secret')
            ->post(route('studio.sync.upload', $job), [
                'mockup' => $mockupFile,
                'photo' => $photoFile,
                'summary_message' => 'Mockup 3D & Foto Studio selesai dibuat.',
            ])
            ->assertOk();

        $this->assertEquals('SIAP_PENGAJUAN_ISBN', $project->fresh()->status);
        $this->assertEquals('completed', $job->fresh()->status);
        $proposal = $project->proposals()->firstOrFail();
        $this->assertStringContainsString('mockup_3d.png', (string) $proposal->mockup_path);
        $this->assertStringContainsString('mockup_photo.png', (string) $proposal->mockup_photo_path);

        // Admin juga bisa memicu ulang Render Mockup dari halaman proyek
        $this->actingAs($admin)->post(route('admin.project.render-mockup', $project))
            ->assertSessionHas('success');
        $this->assertEquals(2, \App\Models\ProductionJob::where('project_id', $project->id)->where('job_type', 'render_mockup')->count());
    }

    public function test_full_audit_upgrades_seo_security_metadata_jobs_notifications_and_reset_password(): void
    {
        config(['faqih.studio_sync_token' => 'audit-studio-token']);
        $admin = User::where('role', 'admin')->firstOrFail();
        $author = User::where('email', 'abdi@faqihpublishing.com')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'dua-jarak-3bahasa')->firstOrFail();

        // 1. Direct ISBN/QRCBN save tanpa rebuild layout + notifikasi ke penulis
        $this->actingAs($admin)->post(route('admin.project.inject-isbn', $proj), [
            'type' => 'QRCBN',
            'code' => 'QRCBN-62-9988-7766',
            'skip_rebuild' => 1,
        ])->assertSessionHas('success');
        $this->assertEquals('SIAP_CETAK', $proj->fresh()->status);
        $this->assertEquals('QRCBN-62-9988-7766', $proj->fresh()->isbn_code);
        $this->assertDatabaseHas('project_messages', [
            'project_id' => $proj->id,
            'sender_name' => 'Notifikasi Redaksi',
        ]);

        // 2. Edit Metadata Lengkap (Judul, Penulis, Ukuran Custom, Legalitas)
        $this->actingAs($admin)->post(route('admin.project.update-metadata', $proj), [
            'title' => 'Dua Jarak Edisi Revisi',
            'author_name' => 'Moh. Abdi Anugrah, M.Pd.',
            'author_email' => 'abdi@faqihpublishing.com',
            'author_phone' => '085155317788',
            'book_size' => 'custom',
            'custom_book_size' => '14 x 20 cm',
            'publishing_type' => 'ISBN & QRCBN',
        ])->assertSessionHas('success');
        $this->assertEquals('Dua Jarak Edisi Revisi', $proj->fresh()->title);
        $this->assertEquals('14 x 20 cm', $proj->fresh()->book_size);
        $this->assertEquals('ISBN & QRCBN', $proj->fresh()->publishing_type);

        // 3. Studio Bridge heartbeat + Retry/Cancel ProductionJob
        $this->withHeader('X-Studio-Token', 'audit-studio-token')
            ->getJson(route('studio.sync.pending'))
            ->assertOk();
        $this->actingAs($admin)->get(route('admin.dashboard'))
            ->assertOk()
            ->assertSee('Studio Bridge: Online');

        $job = \App\Models\ProductionJob::create([
            'project_id' => $proj->id,
            'job_type' => 'render_mockup',
            'status' => 'queued',
        ]);
        $this->actingAs($admin)->post(route('admin.studio-jobs.cancel', $job))->assertRedirect();
        $this->assertEquals('failed', $job->fresh()->status);
        $this->actingAs($admin)->post(route('admin.studio-jobs.retry', $job))->assertRedirect();
        $this->assertEquals('queued', $job->fresh()->status);

        // 4. OpenGraph SEO meta tags & Sitemap XML
        $book = Book::where('slug', 'sujud-yang-menuntun')->firstOrFail();
        $this->get(route('book.detail', $book->slug))
            ->assertOk()
            ->assertSee('property="og:image"', false)
            ->assertSee('property="og:type" content="book"', false);
        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee(route('book.detail', $book->slug), false);

        // 5. BookOrder access_token privacy
        $order = BookOrder::create([
            'invoice_number' => 'INV-WEB/FKP/2027/999-11',
            'access_token' => 'secret-order-token-123456',
            'book_id' => $book->id,
            'book_title' => $book->title,
            'quantity' => 1,
            'unit_price' => 75000,
            'subtotal' => 75000,
            'shipping_cost' => 0,
            'total_amount' => 75000,
            'courier' => 'Ambil di Kantor Redaksi Palu',
            'customer_name' => 'Pembeli Privat',
            'customer_phone' => '081200001111',
            'shipping_address' => 'Jl. Rahasia 1',
            'city' => 'Palu',
            'payment_method' => 'Transfer Bank BCA',
            'payment_status' => 'Pending',
        ]);
        \Illuminate\Support\Facades\Auth::logout();
        $this->get('/pesanan/' . urlencode($order->invoice_number))->assertStatus(403);
        $this->get('/pesanan/' . urlencode($order->invoice_number) . '?token=secret-order-token-123456')
            ->assertOk()
            ->assertSee('Pembeli Privat');

        // 6. Lupa & Reset Kata Sandi Penulis
        $this->get(route('password.request'))->assertOk();
        $this->post(route('password.email'), ['email' => $author->email])->assertSessionHas('success');
        $this->assertDatabaseHas('password_reset_tokens', ['email' => $author->email]);

        $plainToken = 'unit-test-reset-token-abc';
        \Illuminate\Support\Facades\DB::table('password_reset_tokens')->where('email', $author->email)->update([
            'token' => \Illuminate\Support\Facades\Hash::make($plainToken),
            'created_at' => now(),
        ]);
        $this->post(route('password.update'), [
            'token' => $plainToken,
            'email' => $author->email,
            'password' => 'SandiBaru2027!',
            'password_confirmation' => 'SandiBaru2027!',
        ])->assertRedirect(route('login'));
        $this->assertTrue(\Illuminate\Support\Facades\Hash::check('SandiBaru2027!', $author->fresh()->password));

        // 7. Scheduled maintenance commands
        $this->artisan('faqih:cleanup-stale-jobs')->assertExitCode(0);
        $this->artisan('faqih:backup-database')->assertExitCode(0);
    }

    public function test_promo_kit_text_edit_download_and_single_slide_agent_or_manual_revision(): void
    {
        config(['faqih.studio_sync_token' => 'promo-slide-token']);
        $admin = User::where('role', 'admin')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'dua-jarak-3bahasa')->firstOrFail();

        $promoDir = public_path('promo-media');
        if (!is_dir($promoDir)) mkdir($promoDir, 0755, true);
        $s1File = 'test_s1_' . uniqid() . '.png';
        $s2File = 'test_s2_' . uniqid() . '.png';
        $s3File = 'test_s3_' . uniqid() . '.png';
        foreach ([$s1File, $s2File, $s3File] as $fn) {
            file_put_contents($promoDir . DIRECTORY_SEPARATOR . $fn, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='));
        }
        $baseUrl = rtrim((string) config('app.url'), '/') . '/promo-media/';
        $url1 = $baseUrl . $s1File;
        $url2 = $baseUrl . $s2File;
        $url3 = $baseUrl . $s3File;

        $proj->update([
            'promo_kit' => [
                'price' => 85000,
                'ig_caption' => 'Caption awal',
                'reels_script' => 'Skrip awal',
                'carousel_slides' => 'Konsep awal',
                'wa_broadcast' => 'WA awal',
                'marketplace_desc' => 'Marketplace awal',
                'blog_article' => ['title' => 'Judul Awal', 'excerpt' => 'Ringkasan awal', 'content' => 'Isi awal'],
                'carousel_media_urls' => [$url1, $url2, $url3],
            ],
        ]);

        // 1. Edit teks IG Caption & Draf Artikel Blog tanpa menghapus slide carousel
        $this->actingAs($admin)->post(route('admin.project.promo-kit.update', $proj), [
            'field' => 'ig_caption',
            'content' => 'Caption Instagram hasil edit admin!',
        ])->assertSessionHas('success');

        $this->actingAs($admin)->post(route('admin.project.promo-kit.update', $proj), [
            'field' => 'blog_article',
            'blog_title' => 'Judul Artikel Baru',
            'blog_excerpt' => 'Ringkasan Baru',
            'content' => 'Konten artikel yang sudah disunting.',
        ])->assertSessionHas('success');

        $kit = $proj->fresh()->promo_kit;
        $this->assertEquals('Caption Instagram hasil edit admin!', $kit['ig_caption']);
        $this->assertEquals('Judul Artikel Baru', $kit['blog_article']['title']);
        $this->assertEquals([$url1, $url2, $url3], $kit['carousel_media_urls']);

        // 2. Download 1 slide carousel
        $dl = $this->actingAs($admin)->get(route('admin.project.promo-kit.download-slide', [$proj, 1]));
        $dl->assertOk();
        $this->assertStringContainsString('attachment;', (string) $dl->headers->get('Content-Disposition'));

        // 3. Minta Agent merevisi HANYA Slide 2 (index 1)
        $this->actingAs($admin)->post(route('admin.project.promo-kit.revise-slide', [$proj, 1]), [
            'notes' => 'Perbesar judul dan ubah latar menjadi krem hangat',
        ])->assertSessionHas('success');

        $job = \App\Models\ProductionJob::where('project_id', $proj->id)
            ->where('job_type', 'revise_promo_slide')
            ->latest('id')
            ->firstOrFail();
        $this->assertEquals(1, $job->payload['slide_index']);

        // Agent mengunggah hasil revisi HANYA Slide 2 -> Slide 1 & Slide 3 harus tetap sama!
        $revImg = \Illuminate\Http\UploadedFile::fake()->image('slide2_revised.png', 400, 500);
        $this->withHeader('X-Studio-Token', 'promo-slide-token')
            ->post(route('studio.sync.upload', $job), [
                'slide_image' => $revImg,
                'summary_message' => 'Slide 2 selesai direvisi.',
            ])
            ->assertOk();

        $afterAgent = $proj->fresh()->promo_kit['carousel_media_urls'];
        $this->assertCount(3, $afterAgent);
        $this->assertEquals($url1, $afterAgent[0]);
        $this->assertNotEquals($url2, $afterAgent[1]);
        $this->assertEquals($url3, $afterAgent[2]);

        // 4. Ganti langsung secara manual HANYA Slide 1 (index 0)
        $manualImg = \Illuminate\Http\UploadedFile::fake()->image('slide1_manual.png', 400, 500);
        $this->actingAs($admin)->post(route('admin.project.promo-kit.revise-slide', [$proj, 0]), [
            'replacement_image' => $manualImg,
        ])->assertSessionHas('success');

        $afterManual = $proj->fresh()->promo_kit['carousel_media_urls'];
        $this->assertNotEquals($url1, $afterManual[0]);
        $this->assertEquals($afterAgent[1], $afterManual[1]);
        $this->assertEquals($url3, $afterManual[2]);

        // Bersihkan file uji di public/promo-media
        foreach ([$afterManual[0], $afterManual[1], $afterManual[2]] as $u) {
            if (preg_match('#/promo-media/([^/?\#]+)$#', (string) $u, $m)) {
                @unlink($promoDir . DIRECTORY_SEPARATOR . basename($m[1]));
            }
        }
    }

    public function test_admin_can_set_and_edit_book_specifications_on_publish_and_catalog_edit(): void
    {
        $admin = User::where('role', 'admin')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'dua-jarak-3bahasa')->firstOrFail();

        // 1. Rilis ke Katalog dengan spesifikasi buku lengkap (paper_type, cover_type, book_size, page_count, discount_price)
        $this->actingAs($admin)->post(route('admin.project.publish', $proj), [
            'price' => 100000,
            'discount_price' => 90000,
            'category' => 'Buku Anak Islami',
            'page_count' => 64,
            'book_size' => '15 x 15 cm',
            'paper_type' => 'Art Paper 150gr Full Color',
            'cover_type' => 'Boardbook Hardcover',
            'synopsis' => 'Sinopsis buku cerita anak bergambar Islami.',
        ])->assertSessionHas('success');

        $book = Book::where('slug', $proj->slug)->firstOrFail();
        $this->assertEquals('Art Paper 150gr Full Color', $book->paper_type);
        $this->assertEquals('Boardbook Hardcover', $book->cover_type);
        $this->assertEquals('15 x 15 cm', $book->book_size);
        $this->assertEquals(64, $book->page_count);
        $this->assertEquals(90000, $book->discount_price);

        // 2. Edit spesifikasi buku dari tab Katalog Buku
        $this->actingAs($admin)->post(route('admin.books.update', $book), [
            'title' => $book->title,
            'author_name' => $book->author_name,
            'category' => 'Buku Anak Islami',
            'publishing_type' => 'QRCBN',
            'isbn' => '62-547-1772-585',
            'book_size' => 'custom',
            'custom_book_size' => '15 x 15 cm',
            'paper_type' => 'Ivory 260gr (Boardbook)',
            'cover_type' => 'Hardcover Glossy',
            'page_count' => 72,
            'price' => 100000,
            'discount_price' => 90000,
            'synopsis' => 'Sinopsis diperbarui.',
        ])->assertRedirect();

        $book->refresh();
        $this->assertEquals('Ivory 260gr (Boardbook)', $book->paper_type);
        $this->assertEquals('Hardcover Glossy', $book->cover_type);
        $this->assertEquals(72, $book->page_count);
    }
}
