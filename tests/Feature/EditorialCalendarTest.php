<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use App\Models\SocialPost;
use App\Models\User;
use App\Services\EditorialCalendarService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
}
