<?php

namespace Tests\Feature;

use App\Models\ManuscriptProject;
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

    public function test_public_pages_render_successfully(): void
    {
        foreach (['/', '/katalog', '/buku/sujud-yang-menuntun', '/paket', '/artikel', '/kirim-naskah', '/login'] as $uri) {
            $this->get($uri)->assertStatus(200);
        }
    }

    public function test_author_portal_and_cover_proposals_work(): void
    {
        $author = User::where('email', 'abdi@faqihpublishing.com')->firstOrFail();

        $this->actingAs($author)->get('/portal')->assertStatus(200)->assertSee('Dua Jarak yang Bertemu');
        $this->actingAs($author)->get('/portal/proyek/dua-jarak-3bahasa')
            ->assertStatus(200)
            ->assertSee('ABSTRAK')
            ->assertSee('KARAKTER')
            ->assertSee('TIPOGRAFI');

        // Penulis biasa tidak boleh masuk /admin
        $this->actingAs($author)->get('/admin')->assertStatus(403);
    }

    public function test_admin_ai_center_and_perpusnas_pack_work(): void
    {
        $admin = User::where('email', 'admin@faqihpublishing.com')->firstOrFail();
        $proj = ManuscriptProject::where('slug', 'peradilan-pajak-kuasa-hukum')->firstOrFail();

        $this->actingAs($admin)->get('/admin')->assertStatus(200)->assertSee('Hukum Peradilan Pajak: Kuasa Hukum');
        $this->actingAs($admin)->get("/admin/proyek/{$proj->id}")
            ->assertStatus(200)
            ->assertSee('Paket ISBN Perpusnas RI')
            ->assertSee('Suntik ISBN / QRCBN 1-Klik');
    }
}
