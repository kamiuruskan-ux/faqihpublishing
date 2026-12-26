<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\Book;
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

        // Super Admin melihat semua modul elegan (tanpa angka 1,2,3) termasuk Edit CMS, Laba Rugi (P&L), OpEx, Database & Migrasi
        $this->actingAs($superAdmin)->get('/admin')
            ->assertStatus(200)
            ->assertSee('Edit CMS')
            ->assertSee('Pemantauan SLA')
            ->assertSee('Paket & Tarif')
            ->assertSee('ISBN & Legalitas')
            ->assertSee('Saluran Jual')
            ->assertSee('Artikel & Blog')
            ->assertSee('Database & Migrasi')
            ->assertSee('Laba Rugi (P&L)')
            ->assertSee('Pengeluaran (OpEx)')
            ->assertSee('Impor Data dari Naskah Penulis');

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
        $this->actingAs($admin)->get("/admin/invoice-manual/{$inv->id}/cetak")->assertStatus(200)->assertSee('Dr. Andi Pratama');
        $this->actingAs($admin)->post("/admin/invoice-manual/{$inv->id}/paid")->assertSessionHas('success');
        $this->assertEquals('LUNAS', $inv->fresh()->payment_status);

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
        $this->actingAs($admin)->post("/admin/royalti/{$royalty->id}/paid")->assertSessionHas('success');
        $this->assertEquals('Paid', $royalty->fresh()->payout_status);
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
}
