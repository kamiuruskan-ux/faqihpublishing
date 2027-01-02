<?php

namespace App\Services;

use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Models\SiteSetting;
use App\Models\SocialPost;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class SocialPublisherService
{
    public const GRAPH_BASE = 'https://graph.facebook.com/v21.0';

    public static function credentials(): array
    {
        return [
            'page_id' => trim((string) (SiteSetting::getValue('metaPageId') ?: config('faqih.meta_page_id', ''))),
            'ig_business_id' => trim((string) (SiteSetting::getValue('metaIgBusinessId') ?: config('faqih.meta_ig_business_id', ''))),
            'access_token' => trim((string) (SiteSetting::getValue('metaAccessToken') ?: config('faqih.meta_access_token', ''))),
        ];
    }

    public static function isConfigured(): bool
    {
        $c = self::credentials();
        return $c['access_token'] !== '' && ($c['ig_business_id'] !== '' || $c['page_id'] !== '');
    }

    /**
     * Salin gambar sampul pilihan ke public/promo-media/ agar dapat diakses publik via HTTPS oleh crawler Meta.
     */
    public static function stagePublicPromoImage(ManuscriptProject $project, string $kind = 'photo'): string
    {
        $proposal = $project->proposals()->where('is_approved', true)->first()
            ?? $project->proposals()->latest('id')->first();

        $candidates = [];
        if ($proposal) {
            if ($kind === 'mockup') {
                $candidates = [$proposal->mockup_path, $proposal->mockup_photo_path, $proposal->front_path];
            } elseif ($kind === 'front') {
                $candidates = [$proposal->front_path, $proposal->mockup_photo_path, $proposal->mockup_path];
            } else {
                $candidates = [$proposal->mockup_photo_path, $proposal->mockup_path, $proposal->front_path];
            }
        }

        $src = null;
        foreach ($candidates as $path) {
            if (is_string($path) && $path !== '' && file_exists($path)) {
                $src = $path;
                break;
            }
        }

        if (!$src) {
            throw new RuntimeException('Gambar sampul belum tersedia pada proyek ini. Buat desain sampul terlebih dahulu.');
        }

        $dir = public_path('promo-media');
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $ext = strtolower(pathinfo($src, PATHINFO_EXTENSION) ?: 'jpg');
        if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) {
            $ext = 'jpg';
        }
        $fileName = $project->slug . '_' . $kind . '_' . time() . '.' . $ext;
        $dest = $dir . DIRECTORY_SEPARATOR . $fileName;
        copy($src, $dest);

        return rtrim((string) config('app.url'), '/') . '/promo-media/' . $fileName;
    }

    /**
     * Publikasikan satu SocialPost ke Instagram Business dan/atau Facebook Page via Meta Graph API v21.0.
     */
    public static function publish(SocialPost $post): SocialPost
    {
        $creds = self::credentials();
        if ($creds['access_token'] === '') {
            $post->update([
                'status' => 'failed',
                'error_message' => 'Meta Access Token belum dikonfigurasi. Isi kredensial Meta di menu Super Admin → Edit CMS.',
            ]);
            return $post;
        }

        $mediaUrls = $post->allMediaUrls();
        if (empty($mediaUrls) && $post->project) {
            try {
                $imageUrl = self::stagePublicPromoImage($post->project, $post->image_kind ?: 'photo');
                $post->update(['image_url' => $imageUrl]);
                $mediaUrls = [$imageUrl];
            } catch (\Throwable $e) {
                $post->update(['status' => 'failed', 'error_message' => $e->getMessage()]);
                return $post;
            }
        }
        if (empty($mediaUrls)) {
            $post->update([
                'status' => 'failed',
                'error_message' => 'Poster visual / slide carousel belum tersedia. Unggah gambar terlebih dahulu sebelum menerbitkan ke Instagram/Facebook.',
            ]);
            return $post;
        }

        $isCarousel = count($mediaUrls) > 1;
        $wantIg = in_array($post->platform, ['instagram', 'both'], true);
        $wantFb = in_array($post->platform, ['facebook', 'both'], true);
        $errors = [];
        $igId = $post->ig_post_id;
        $fbId = $post->fb_post_id;

        if ($wantIg && empty($igId)) {
            if ($creds['ig_business_id'] === '') {
                $errors[] = 'Instagram Business Account ID belum diisi.';
            } else {
                $igRes = $isCarousel
                    ? self::publishCarouselToInstagram($creds['ig_business_id'], $creds['access_token'], $mediaUrls, $post->caption)
                    : self::publishToInstagram($creds['ig_business_id'], $creds['access_token'], $mediaUrls[0], $post->caption);
                if ($igRes['ok']) {
                    $igId = $igRes['id'];
                } else {
                    $errors[] = 'Instagram: ' . $igRes['error'];
                }
            }
        }

        if ($wantFb && empty($fbId)) {
            if ($creds['page_id'] === '') {
                $errors[] = 'Facebook Page ID belum diisi.';
            } else {
                $fbRes = $isCarousel
                    ? self::publishCarouselToFacebookPage($creds['page_id'], $creds['access_token'], $mediaUrls, $post->caption)
                    : self::publishToFacebookPage($creds['page_id'], $creds['access_token'], $mediaUrls[0], $post->caption);
                if ($fbRes['ok']) {
                    $fbId = $fbRes['id'];
                } else {
                    $errors[] = 'Facebook: ' . $fbRes['error'];
                }
            }
        }

        $succeeded = ($wantIg ? !empty($igId) : true) && ($wantFb ? !empty($fbId) : true) && empty($errors);
        $partial = (!empty($igId) || !empty($fbId)) && !empty($errors);

        $post->update([
            'status' => $succeeded ? 'published' : ($partial ? 'published' : 'failed'),
            'published_at' => ($succeeded || $partial) ? now() : null,
            'ig_post_id' => $igId,
            'fb_post_id' => $fbId,
            'error_message' => empty($errors) ? null : implode(' | ', $errors),
        ]);

        if ($post->project && ($succeeded || $partial)) {
            $targets = [];
            if ($igId) $targets[] = 'Instagram';
            if ($fbId) $targets[] = 'Facebook Page';
            ProjectLog::create([
                'project_id' => $post->project->id,
                'actor' => $post->created_by ?: 'Divisi Promosi Redaksi',
                'action' => 'POST_SOSMED_TERBIT',
                'message' => 'Konten promosi buku berhasil dipublikasikan otomatis ke ' . implode(' & ', $targets) . '.',
            ]);
        }

        return $post->fresh();
    }

    protected static function publishToInstagram(string $igUserId, string $token, string $imageUrl, string $caption): array
    {
        try {
            // Langkah 1: Buat Media Container di Instagram Graph API
            $createResp = Http::timeout(30)->asForm()->post(self::GRAPH_BASE . "/{$igUserId}/media", [
                'image_url' => $imageUrl,
                'caption' => $caption,
                'access_token' => $token,
            ]);
            if (!$createResp->ok() || empty($createResp->json('id'))) {
                return ['ok' => false, 'error' => $createResp->json('error.message') ?: ('HTTP ' . $createResp->status())];
            }
            $creationId = (string) $createResp->json('id');

            // Langkah 1b: Tunggu Instagram selesai memproses container (cegah error "Media ID is not available")
            $isTest = app()->runningUnitTests();
            if (!$isTest) {
                for ($attempt = 0; $attempt < 8; $attempt++) {
                    sleep(2);
                    $statusResp = Http::timeout(15)->get(self::GRAPH_BASE . "/{$creationId}", [
                        'fields' => 'status_code,status',
                        'access_token' => $token,
                    ]);
                    $code = strtoupper((string) $statusResp->json('status_code', ''));
                    if ($code === 'FINISHED' || $code === 'PUBLISHED') {
                        break;
                    }
                    if ($code === 'ERROR' || $code === 'EXPIRED') {
                        return ['ok' => false, 'error' => 'Instagram gagal memproses gambar (' . ($statusResp->json('status') ?: $code) . ').'];
                    }
                }
            }

            // Langkah 2: Publikasikan Container (dengan 1x retry jika masih belum siap)
            $pubResp = null;
            for ($try = 0; $try < 2; $try++) {
                $pubResp = Http::timeout(30)->asForm()->post(self::GRAPH_BASE . "/{$igUserId}/media_publish", [
                    'creation_id' => $creationId,
                    'access_token' => $token,
                ]);
                if ($pubResp->ok() && !empty($pubResp->json('id'))) {
                    return ['ok' => true, 'id' => (string) $pubResp->json('id')];
                }
                $errMsg = (string) ($pubResp->json('error.message') ?: '');
                if (!$isTest && $try === 0 && (stripos($errMsg, 'not available') !== false || stripos($errMsg, 'not ready') !== false)) {
                    sleep(3);
                    continue;
                }
                break;
            }

            return ['ok' => false, 'error' => $pubResp?->json('error.message') ?: ('Publish HTTP ' . ($pubResp?->status() ?? 0))];
        } catch (\Throwable $e) {
            return ['ok' => false, 'error' => $e->getMessage()];
        }
    }

    protected static function publishToFacebookPage(string $pageId, string $token, string $imageUrl, string $caption): array
    {
        try {
            $resp = Http::timeout(30)->asForm()->post(self::GRAPH_BASE . "/{$pageId}/photos", [
                'url' => $imageUrl,
                'caption' => $caption,
                'published' => 'true',
                'access_token' => $token,
            ]);
            if (!$resp->ok() || empty($resp->json('id'))) {
                return ['ok' => false, 'error' => $resp->json('error.message') ?: ('HTTP ' . $resp->status())];
            }
            return ['ok' => true, 'id' => (string) $resp->json('post_id', $resp->json('id'))];
        } catch (\Throwable $e) {
            return ['ok' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Publikasikan Multi-Slide Carousel (2–10 slide) ke Instagram Business via Meta Graph API v21.0.
     */
    protected static function publishCarouselToInstagram(string $igUserId, string $token, array $imageUrls, string $caption): array
    {
        try {
            $isTest = app()->runningUnitTests();
            $childIds = [];
            foreach (array_slice($imageUrls, 0, 10) as $idx => $url) {
                $childResp = Http::timeout(30)->asForm()->post(self::GRAPH_BASE . "/{$igUserId}/media", [
                    'image_url' => $url,
                    'is_carousel_item' => 'true',
                    'access_token' => $token,
                ]);
                if (!$childResp->ok() || empty($childResp->json('id'))) {
                    return ['ok' => false, 'error' => 'Slide ' . ($idx + 1) . ': ' . ($childResp->json('error.message') ?: ('HTTP ' . $childResp->status()))];
                }
                $childIds[] = (string) $childResp->json('id');
            }

            if (!$isTest) {
                sleep(3);
            }

            $parentResp = Http::timeout(30)->asForm()->post(self::GRAPH_BASE . "/{$igUserId}/media", [
                'media_type' => 'CAROUSEL',
                'children' => implode(',', $childIds),
                'caption' => $caption,
                'access_token' => $token,
            ]);
            if (!$parentResp->ok() || empty($parentResp->json('id'))) {
                return ['ok' => false, 'error' => 'Carousel parent: ' . ($parentResp->json('error.message') ?: ('HTTP ' . $parentResp->status()))];
            }
            $parentId = (string) $parentResp->json('id');

            if (!$isTest) {
                for ($attempt = 0; $attempt < 8; $attempt++) {
                    sleep(2);
                    $statusResp = Http::timeout(15)->get(self::GRAPH_BASE . "/{$parentId}", [
                        'fields' => 'status_code,status',
                        'access_token' => $token,
                    ]);
                    $code = strtoupper((string) $statusResp->json('status_code', ''));
                    if ($code === 'FINISHED' || $code === 'PUBLISHED') {
                        break;
                    }
                    if ($code === 'ERROR' || $code === 'EXPIRED') {
                        return ['ok' => false, 'error' => 'Instagram gagal memproses carousel (' . ($statusResp->json('status') ?: $code) . ').'];
                    }
                }
            }

            $pubResp = null;
            for ($try = 0; $try < 2; $try++) {
                $pubResp = Http::timeout(30)->asForm()->post(self::GRAPH_BASE . "/{$igUserId}/media_publish", [
                    'creation_id' => $parentId,
                    'access_token' => $token,
                ]);
                if ($pubResp->ok() && !empty($pubResp->json('id'))) {
                    return ['ok' => true, 'id' => (string) $pubResp->json('id')];
                }
                $errMsg = (string) ($pubResp->json('error.message') ?: '');
                if (!$isTest && $try === 0 && (stripos($errMsg, 'not available') !== false || stripos($errMsg, 'not ready') !== false)) {
                    sleep(3);
                    continue;
                }
                break;
            }

            return ['ok' => false, 'error' => $pubResp?->json('error.message') ?: ('Publish Carousel HTTP ' . ($pubResp?->status() ?? 0))];
        } catch (\Throwable $e) {
            return ['ok' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Publikasikan Multi-Foto (Carousel) ke Facebook Page via unpublished photos + attached_media feed post.
     */
    protected static function publishCarouselToFacebookPage(string $pageId, string $token, array $imageUrls, string $caption): array
    {
        try {
            $attached = [];
            foreach (array_slice($imageUrls, 0, 10) as $idx => $url) {
                $photoResp = Http::timeout(30)->asForm()->post(self::GRAPH_BASE . "/{$pageId}/photos", [
                    'url' => $url,
                    'published' => 'false',
                    'access_token' => $token,
                ]);
                if (!$photoResp->ok() || empty($photoResp->json('id'))) {
                    return ['ok' => false, 'error' => 'Foto ' . ($idx + 1) . ': ' . ($photoResp->json('error.message') ?: ('HTTP ' . $photoResp->status()))];
                }
                $attached[] = ['media_fbid' => (string) $photoResp->json('id')];
            }

            $payload = [
                'message' => $caption,
                'access_token' => $token,
            ];
            foreach ($attached as $i => $item) {
                $payload["attached_media[{$i}]"] = json_encode($item);
            }

            $feedResp = Http::timeout(30)->asForm()->post(self::GRAPH_BASE . "/{$pageId}/feed", $payload);
            if (!$feedResp->ok() || empty($feedResp->json('id'))) {
                return ['ok' => false, 'error' => $feedResp->json('error.message') ?: ('Feed HTTP ' . $feedResp->status())];
            }
            return ['ok' => true, 'id' => (string) $feedResp->json('id')];
        } catch (\Throwable $e) {
            return ['ok' => false, 'error' => $e->getMessage()];
        }
    }
}
