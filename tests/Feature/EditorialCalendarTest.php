<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use App\Models\SocialPost;
use App\Models\User;
use App\Services\EditorialCalendarService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class EditorialCalendarTest extends TestCase
{
    use RefreshDatabase;

    public function test_calendar_includes_mon_fri_and_weekend_islamic_national_holidays_only(): void
    {
        // 2027-06-05 (Sabtu biasa) -> tidak ada slot
        // 2027-06-06 (Minggu, Tahun Baru Islam 1 Muharram 1449 H) -> WAJIB ada slot holiday!
        $slots = EditorialCalendarService::upcomingSlots(7, Carbon::parse('2027-06-01', EditorialCalendarService::TIMEZONE));
        $byDate = collect($slots)->keyBy('date');

        $this->assertTrue($byDate->has('2027-06-01')); // Selasa - Hari Lahir Pancasila
        $this->assertSame('holiday', $byDate->get('2027-06-01')['content_type']);

        $this->assertTrue($byDate->has('2027-06-02')); // Rabu - harian
        $this->assertSame('daily', $byDate->get('2027-06-02')['content_type']);

        $this->assertFalse($byDate->has('2027-06-05')); // Sabtu biasa -> libur!

        $this->assertTrue($byDate->has('2027-06-06')); // Minggu -> Tahun Baru Islam!
        $this->assertSame('holiday', $byDate->get('2027-06-06')['content_type']);
        $this->assertSame('Hari Besar Islam', $byDate->get('2027-06-06')['pillar']);

        // Pastikan hari besar agama di luar Islam TIDAK masuk kalender
        $this->assertNull(EditorialCalendarService::holidayOnDate(Carbon::parse('2027-12-25'))); // Natal
        $this->assertNull(EditorialCalendarService::holidayOnDate(Carbon::parse('2027-03-09'))); // Nyepi
        $this->assertNull(EditorialCalendarService::holidayOnDate(Carbon::parse('2027-05-21'))); // Waisak
    }

    public function test_semi_automatic_approval_and_scheduled_publish_flow(): void
    {
        config(['faqih.studio_sync_token' => 'test-studio-secret']);
        SiteSetting::setValue('metaPageId', '107730491196524');
        SiteSetting::setValue('metaIgBusinessId', '17841442910944865');
        SiteSetting::setValue('metaAccessToken', 'fake-page-token');

        // 1. Studio Sync API mengirim draf konten harian (status harus pending_approval)
        $resp = $this->withHeaders(['X-Studio-Token' => 'test-studio-secret'])
            ->postJson('/api/studio-sync/editorial-draft', [
                'scheduled_date' => '2027-01-04',
                'scheduled_at' => now()->subMinute()->toIso8601String(),
                'content_type' => 'daily',
                'pillar' => 'Tips Menulis',
                'title' => 'Tips Menulis: Konsistensi 500 Kata',
                'caption' => 'Menulis 500 kata per hari melahirkan buku dalam 2 bulan. #FaqihPublishing',
                'platform' => 'both',
                'image_url' => 'https://faqihpublishing.web.id/promo-media/sample.png',
            ]);

        $resp->assertOk()->assertJson(['ok' => true, 'status' => 'pending_approval']);
        $post = SocialPost::findOrFail($resp->json('post_id'));
        $this->assertNull($post->project_id);

        // 2. Scheduler TIDAK boleh mempublikasikan status pending_approval
        Http::fake([
            'graph.facebook.com/v21.0/17841442910944865/media' => Http::response(['id' => 'ig_container_1'], 200),
            'graph.facebook.com/v21.0/17841442910944865/media_publish' => Http::response(['id' => 'ig_post_99'], 200),
            'graph.facebook.com/v21.0/107730491196524/photos' => Http::response(['id' => 'fb_photo_88', 'post_id' => 'fb_post_88'], 200),
        ]);
        Artisan::call('faqih:publish-scheduled-posts');
        $this->assertSame('pending_approval', $post->fresh()->status);
        Http::assertNothingSent();

        // 3. Admin menyetujui & menjadwalkan dari dashboard
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)
            ->post(route('admin.editorial.approve', $post))
            ->assertRedirect(route('admin.dashboard') . '#editorial-calendar');

        $this->assertSame('scheduled', $post->fresh()->status);
        $this->assertNotNull($post->fresh()->approved_at);

        // 4. Setelah disetujui, scheduler otomatis menerbitkan ke IG & FB via Meta Graph API
        Artisan::call('faqih:publish-scheduled-posts');

        $fresh = $post->fresh();
        $this->assertSame('published', $fresh->status);
        $this->assertSame('ig_post_99', $fresh->ig_post_id);
        $this->assertSame('fb_post_88', $fresh->fb_post_id);
    }

    public function test_admin_can_generate_weekly_drafts_via_dashboard_button(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)
            ->post(route('admin.editorial.generate'), ['days' => 7])
            ->assertRedirect(route('admin.dashboard') . '#editorial-calendar');

        $this->assertGreaterThanOrEqual(5, SocialPost::whereIn('content_type', ['daily', 'holiday'])->count());
        $this->assertSame(0, SocialPost::whereIn('content_type', ['daily', 'holiday'])->where('status', 'scheduled')->count());
    }

    public function test_book_carousel_upload_and_multi_slide_publish_to_ig_and_fb(): void
    {
        config(['faqih.studio_sync_token' => 'test-studio-secret']);
        SiteSetting::setValue('metaPageId', '107730491196524');
        SiteSetting::setValue('metaIgBusinessId', '17841442910944865');
        SiteSetting::setValue('metaAccessToken', 'fake-page-token');

        $admin = User::factory()->create(['role' => 'admin']);
        $manuscript = UploadedFile::fake()->createWithContent(
            'naskah_contoh.txt',
            "ISBN: 978-623-888-123-4\n\n"
            . "Buku ini hadir sebagai perjalanan batin mengajak pembaca menyelami makna doa dan zikir dalam sujud kepada Allah.\n\n"
            . "Semakin dalam seseorang memahami doa, semakin rendah ia di hadapan Allah, dan semakin tinggi Allah di dalam hatinya.\n\n"
            . "Berdoa bukan tanda pasrah yang lemah, melainkan ikhtiar batin tertinggi yang membuka pintu rahmat-Nya.\n\n"
            . "Doa dengan hati yang hadir, meski singkat dan sederhana, lebih utama daripada doa panjang tanpa kesadaran.\n"
        );

        // 1. Admin unggah naskah buku baru -> otomatis terdaftar di katalog (ISBN & kategori otomatis) + LANGSUNG generate 5 slide & caption!
        $this->actingAs($admin)
            ->post(route('admin.editorial.carousel.store'), [
                'book_title' => 'Jejak Aksara di Langit Palu',
                'book_author' => 'Habil Zakiyyurajul',
                'auto_register_catalog' => 1,
                'book_price' => 89000,
                'carousel_style' => 'quotes',
                'platform' => 'both',
                'manuscript' => $manuscript,
            ])
            ->assertRedirect(route('admin.dashboard') . '#editorial-calendar');

        $post = SocialPost::with('book')->where('pillar', 'Sorotan Literasi & Katalog')->latest('id')->firstOrFail();
        $this->assertNotNull($post->book_id);
        $this->assertSame('Keislaman & Refleksi', $post->book->category);
        $this->assertSame('978-623-888-123-4', $post->book->isbn);
        $this->assertSame('ready', $post->carousel_status);
        $this->assertTrue($post->isCarousel());
        $this->assertCount(5, $post->allMediaUrls());
        $this->assertStringContainsString('/buku/jejak-aksara-di-langit-palu', $post->caption);
        $this->assertNotNull($post->source_manuscript_path);
        $this->assertFileExists($post->source_manuscript_path);

        // 2. Publikasikan Carousel 5 Slide ke Instagram & Facebook (Multi-Foto)
        Http::fake([
            'graph.facebook.com/v21.0/17841442910944865/media' => Http::response(['id' => 'ig_item_or_parent'], 200),
            'graph.facebook.com/v21.0/17841442910944865/media_publish' => Http::response(['id' => 'ig_carousel_777'], 200),
            'graph.facebook.com/v21.0/107730491196524/photos' => Http::response(['id' => 'fb_unpub_photo'], 200),
            'graph.facebook.com/v21.0/107730491196524/feed' => Http::response(['id' => 'fb_carousel_888'], 200),
        ]);

        $this->actingAs($admin)
            ->post(route('admin.editorial.publish-now', $post))
            ->assertRedirect(route('admin.dashboard') . '#editorial-calendar');

        $post->refresh();
        $this->assertSame('published', $post->status);
        $this->assertSame('ig_carousel_777', $post->ig_post_id);
        $this->assertSame('fb_carousel_888', $post->fb_post_id);

        // Bersihkan file dummy tes
        if ($post->source_manuscript_path && file_exists($post->source_manuscript_path)) {
            @unlink($post->source_manuscript_path);
        }
        foreach ($post->allMediaUrls() as $u) {
            $local = public_path(parse_url($u, PHP_URL_PATH) ?: '');
            if ($local && file_exists($local)) @unlink($local);
        }
    }
}
