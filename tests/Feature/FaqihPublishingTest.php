<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\CoverProposal;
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
        foreach (['/', '/katalog', '/buku/sujud-yang-menuntun', '/paket', '/artikel', '/kirim-naskah', '/login'] as $uri) {
            $resp = $this->get($uri);
            $resp->assertStatus(200);
            $resp->assertDontSee('AI Agent', false);
            $resp->assertDontSee('AI Production', false);
            $resp->assertDontSee('Agent 0', false);
        }
    }

    public function test_author_portal_mockups_chat_invoice_and_strict_admin_block(): void
    {
        $author = User::where('email', 'abdi@faqihpublishing.com')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'dua-jarak-3bahasa')->firstOrFail();

        $this->actingAs($author)->get('/portal')
            ->assertStatus(200)
            ->assertSee('Dua Jarak yang Bertemu')
            ->assertSee('Laporan Royalti Penulis')
            ->assertDontSee('AI Agent', false);

        $this->actingAs($author)->get('/portal/proyek/dua-jarak-3bahasa')
            ->assertStatus(200)
            ->assertSee('Mockup 3D')
            ->assertSee('Foto Studio')
            ->assertSee('Desain Datar')
            ->assertSee('Pesan Langsung dengan Tim Redaksi')
            ->assertDontSee('AI Agent', false);

        // Cetak Invoice
        $this->actingAs($author)->get('/portal/proyek/dua-jarak-3bahasa/invoice')
            ->assertStatus(200)
            ->assertSee('CV. FAQIH KARYA PUBLISHING');

        // Chat Penulis ke Redaksi
        $this->actingAs($author)->post("/portal/proyek/{$proj->id}/pesan", [
            'message' => 'Halo Redaksi, mohon konfirmasi jadwal cetak.',
        ])->assertRedirect();
        $this->assertDatabaseHas('project_messages', [
            'project_id' => $proj->id,
            'sender_role' => 'author',
            'message' => 'Halo Redaksi, mohon konfirmasi jadwal cetak.',
        ]);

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

        // Pada Paket Hemat (allows_cover_revision = false), permintaan revisi harus ditolak
        $proj->update(['package_id' => $paketHemat->id, 'cover_revisions_used' => 0]);
        $this->actingAs($author)->post("/portal/proyek/{$proj->id}/revisi-cover", [
            'base_choice' => 'v1/option-1',
            'notes' => 'Minta ganti warna',
        ])->assertSessionHas('error');
        $this->assertNotEquals('REVISI_COVER', $proj->fresh()->status);

        // Pada Paket Reguler (allows_cover_revision = true), permintaan revisi berhasil dicatat untuk Admin
        $proj->update(['package_id' => $paketReguler->id, 'cover_revisions_used' => 0]);
        $this->actingAs($author)->post("/portal/proyek/{$proj->id}/revisi-cover", [
            'base_choice' => 'v1/option-1',
            'notes' => 'Mohon perbesar judul dan gunakan warna emas hangat.',
        ])->assertSessionHas('success');
        $this->assertEquals('REVISI_COVER', $proj->fresh()->status);
        $this->assertEquals(1, $proj->fresh()->cover_revisions_used);
    }

    public function test_author_cover_approval_only_confirms_choice_for_admin_layout(): void
    {
        $author = User::where('email', 'abdi@faqihpublishing.com')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'dua-jarak-3bahasa')->firstOrFail();
        $prop = CoverProposal::where('project_id', $proj->id)->firstOrFail();

        $this->actingAs($author)->post("/portal/proyek/{$proj->id}/setujui-cover/{$prop->id}")
            ->assertSessionHas('success');

        $this->assertEquals('COVER_DISETUJUI_PENULIS', $proj->fresh()->status);
        $this->assertTrue((bool) $prop->fresh()->is_approved);
    }

    public function test_admin_4_tab_dashboard_catalog_royalty_and_project_workspace(): void
    {
        $admin = User::where('email', 'admin@faqihpublishing.com')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'peradilan-pajak-kuasa-hukum')->firstOrFail();

        $this->actingAs($admin)->get('/admin')
            ->assertStatus(200)
            ->assertSee('Panel Redaksi & Produksi', false)
            ->assertSee('Manajemen Katalog Buku')
            ->assertSee('Keuangan & Royalti Penulis', false)
            ->assertSee('Migrasi Utuh Data Firebase ke Laravel');

        $this->actingAs($admin)->get("/admin/proyek/{$proj->id}")
            ->assertStatus(200)
            ->assertSee('Buat 3 Opsi Desain Sampul')
            ->assertSee('Proses Tata Letak & Pracetak', false)
            ->assertSee('Paket Berkas Cetak & Pengajuan ISBN Perpusnas RI', false)
            ->assertSee('Pemasangan ISBN / QRCBN 1-Klik');

        // Admin Tambah Buku ke Katalog
        $this->actingAs($admin)->post('/admin/katalog', [
            'title' => 'Metodologi Riset Hukum Modern',
            'author_name' => 'Dr. Ahmad Fauzi',
            'category' => 'Hukum',
            'isbn' => '978-623-0000-11-9',
            'book_size' => '15,5 x 23 cm (UNESCO)',
            'page_count' => 210,
            'price' => 95000,
            'synopsis' => 'Buku referensi metodologi penelitian hukum kontemporer.',
        ])->assertSessionHas('success');
        $this->assertDatabaseHas('books', ['title' => 'Metodologi Riset Hukum Modern']);

        // Admin Catat Penjualan & Royalti + Tandai Lunas
        $this->actingAs($admin)->post('/admin/royalti', [
            'book_title' => 'Metodologi Riset Hukum Modern',
            'author_name' => 'Dr. Ahmad Fauzi',
            'author_email' => 'ahmad@faqihpublishing.com',
            'channel' => 'Shopee',
            'copies_sold' => 20,
            'unit_price' => 95000,
            'royalty_percent' => 15,
        ])->assertSessionHas('success');

        $royalty = RoyaltyRecord::where('book_title', 'Metodologi Riset Hukum Modern')->firstOrFail();
        $this->assertEquals(1900000, $royalty->gross_revenue);
        $this->assertEquals(285000, $royalty->author_royalty_amount);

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

        // Jalankan ulang untuk memastikan idempoten (tidak menduplikasi data!)
        $this->artisan('faqih:migrate-firebase', ['--file' => $backupPath])->assertSuccessful();
        $this->assertEquals($booksCountFirst, Book::count());
    }
}
