<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\CoverProposal;
use App\Models\ManuscriptProject;
use App\Models\ProductionJob;
use App\Models\ProjectLog;
use App\Models\SocialPost;
use App\Services\CmsConfigService;
use App\Services\EditorialCalendarService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class StudioSyncController extends Controller
{
    protected function authorizeBridge(Request $request): void
    {
        $configured = trim((string) config('faqih.studio_sync_token', ''));
        $provided = trim((string) ($request->header('X-Studio-Token', '') ?: $request->bearerToken() ?: ''));
        abort_unless($configured !== '' && hash_equals($configured, $provided), 401, 'Unauthorized studio bridge.');
    }

    public function pendingJobs(Request $request)
    {
        $this->authorizeBridge($request);
        \App\Models\SiteSetting::setValue('studioBridgeLastSeen', now()->toIso8601String());

        $jobs = ProductionJob::with('project')
            ->where('status', 'queued')
            ->orderBy('id')
            ->take(5)
            ->get()
            ->map(function (ProductionJob $j) {
                $p = $j->project;
                return [
                    'id' => $j->id,
                    'job_type' => $j->job_type,
                    'payload' => $j->payload ?? [],
                    'project' => $p ? [
                        'id' => $p->id,
                        'slug' => $p->slug,
                        'title' => $p->title,
                        'author_name' => $p->author_name,
                        'genre' => $p->genre,
                        'book_size' => $p->book_size,
                        'publishing_type' => $p->publishing_type,
                        'edition' => $p->edition,
                        'publish_year' => $p->publish_year,
                        'isbn_code' => $p->isbn_code,
                        'synopsis' => $p->synopsis,
                        'has_manuscript' => (bool) (
                            ($p->clean_docx_path && file_exists($p->clean_docx_path))
                            || ($p->manuscript_docx_path && file_exists($p->manuscript_docx_path))
                            || ($p->clean_pdf_path && file_exists($p->clean_pdf_path))
                        ),
                        'manuscript_url' => route('studio.sync.manuscript', $p),
                        'cover_url' => route('studio.sync.project-cover', $p),
                        'actual_pages' => $p->actual_pages,
                        'book_url' => rtrim((string) config('app.url'), '/') . '/buku/' . $p->slug,
                        'has_cover' => (bool) ($p->approved_cover_front_path && file_exists($p->approved_cover_front_path)),
                        'cover_url' => route('studio.sync.cover', $p),
                    ] : null,
                ];
            });

        return response()->json(['jobs' => $jobs]);
    }

    public function claimJob(Request $request, ProductionJob $job)
    {
        $this->authorizeBridge($request);
        $job->update(['status' => 'processing', 'started_at' => now()]);
        if ($job->project) {
            $label = match ($job->job_type) {
                'propose_covers' => 'perancangan 2 konsep desain sampul & mockup',
                'revise_cover' => 'revisi desain sampul versi terbaru',
                'render_mockup' => 'pembuatan Mockup 3D Katalog & Foto Studio dari cover final',
                'process_layout' => 'tata letak isi buku, penyuntingan EYD V & berkas Perpusnas',
                'inject_isbn' => 'pemasangan ISBN & barcode sampul belakang',
                'rebuild_fullwrap' => 'pembuatan Sampul Belakang Full-Wrap & pemasangan blurb/sinopsis',
                'generate_promo_kit' => 'penyusunan Kit Promosi kontekstual & desain Carousel 6 Slide sesuai isi buku',
                'revise_promo_slide' => 'revisi 1 slide Carousel promosi sesuai catatan redaksi',
                default => 'tahap produksi pracetak',
            };
            ProjectLog::create([
                'project_id' => $job->project->id,
                'actor' => 'Tim Desain & Pracetak',
                'action' => 'SEDANG_DIPROSES',
                'message' => "Tim sedang mengerjakan {$label}.",
            ]);
        }
        return response()->json(['ok' => true, 'job_id' => $job->id]);
    }

    public function downloadManuscript(Request $request, ManuscriptProject $project)
    {
        $this->authorizeBridge($request);
        $path = null;
        foreach ([$project->clean_docx_path, $project->manuscript_docx_path, $project->clean_pdf_path] as $cand) {
            if ($cand && file_exists($cand)) {
                $path = $cand;
                break;
            }
        }
        abort_unless($path, 404);
        return response()->download($path);
    }

    public function downloadProjectCover(Request $request, ManuscriptProject $project)
    {
        $this->authorizeBridge($request);
        $proposal = $project->proposals()->where('is_approved', true)->first()
            ?? $project->proposals()->latest('id')->first();
        $candidates = [
            $proposal?->front_path,
            $proposal?->mockup_photo_path,
            $proposal?->mockup_path,
            $project->approved_cover_front_path,
        ];
        $path = null;
        foreach ($candidates as $c) {
            if ($c && file_exists($c)) {
                $path = $c;
                break;
            }
        }
        abort_unless($path, 404);
        return response()->download($path);
    }

    public function downloadCover(Request $request, ManuscriptProject $project)
    {
        $this->authorizeBridge($request);
        $path = $project->approved_cover_front_path;
        if (!$path || !file_exists($path)) {
            $fallback = $project->proposals()->where('is_approved', true)->first() ?? $project->proposals()->first();
            $path = $fallback?->front_path;
        }
        abort_unless($path && file_exists($path), 404);
        return response()->download($path);
    }

    public function uploadJobResult(Request $request, ProductionJob $job)
    {
        $this->authorizeBridge($request);
        $project = $job->project;
        abort_unless($project, 404);

        $folderSlug = strlen($project->slug) > 70
            ? Str::limit($project->slug, 55, '') . '-' . $project->id
            : $project->slug;
        $baseDir = storage_path('app/studio_outputs/' . $folderSlug);
        if (!is_dir($baseDir)) mkdir($baseDir, 0755, true);

        $saveUploaded = function (string $field, string $subPath) use ($request, $baseDir): ?string {
            if (!$request->hasFile($field)) return null;
            $dir = $baseDir . DIRECTORY_SEPARATOR . dirname($subPath);
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            $dest = $baseDir . DIRECTORY_SEPARATOR . $subPath;
            $request->file($field)->move(dirname($dest), basename($dest));
            return $dest;
        };

        // 1. Terima Opsi Desain Sampul (propose_covers / revise_cover) atau Mockup 3D & Foto Studio (render_mockup)
        if ($job->job_type === 'render_mockup' && ($request->hasFile('mockup') || $request->hasFile('photo') || $request->hasFile('mockup_0') || $request->hasFile('photo_0'))) {
            $payload = is_array($job->payload) ? $job->payload : [];
            $proposal = !empty($payload['source_cover_proposal_id'])
                ? CoverProposal::where('project_id', $project->id)->find($payload['source_cover_proposal_id'])
                : ($project->proposals()->where('is_approved', true)->first() ?? $project->proposals()->first());

            $ver = $proposal?->version ?? ($payload['version'] ?? 'final');
            $opt = $proposal?->option_id ?? ($payload['option_id'] ?? 'ready-cover');
            $mockupPath = $saveUploaded('mockup', "covers/{$ver}/{$opt}/mockup_3d.png")
                ?: $saveUploaded('mockup_0', "covers/{$ver}/{$opt}/mockup_3d.png");
            $photoPath = $saveUploaded('photo', "covers/{$ver}/{$opt}/mockup_photo.png")
                ?: $saveUploaded('photo_0', "covers/{$ver}/{$opt}/mockup_photo.png");

            if ($proposal) {
                $patch = [];
                if ($mockupPath) $patch['mockup_path'] = $mockupPath;
                if ($photoPath) $patch['mockup_photo_path'] = $photoPath;
                if (!empty($patch)) $proposal->update($patch);
            } else {
                CoverProposal::create([
                    'project_id' => $project->id,
                    'version' => $ver,
                    'option_id' => $opt,
                    'design_language' => 'COVER FINAL PENULIS',
                    'name' => 'Cover Final (Siap Terbit)',
                    'mood' => 'Mockup 3D Katalog & Foto Studio dikerjakan oleh Tim Desain Redaksi.',
                    'front_path' => $project->approved_cover_front_path ?: ($mockupPath ?: ''),
                    'mockup_path' => $mockupPath ?: $project->approved_cover_front_path,
                    'mockup_photo_path' => $photoPath ?: ($mockupPath ?: $project->approved_cover_front_path),
                    'is_approved' => true,
                ]);
            }

            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => 'Tim Desain Redaksi',
                'action' => 'MOCKUP_SELESAI',
                'message' => 'Mockup 3D Katalog & Foto Studio dari cover final telah selesai dikerjakan dan siap digunakan untuk rilis katalog.',
            ]);
        } elseif ($request->filled('proposals_json')) {
            $proposals = json_decode((string) $request->input('proposals_json'), true) ?: [];
            $keptByVersion = [];
            foreach ($proposals as $idx => $prop) {
                $ver = $prop['version'] ?? 'v1';
                $opt = $prop['option_id'] ?? ('option-' . ($idx + 1));
                $keptByVersion[$ver][] = $opt;
                $frontPath = $saveUploaded("front_{$idx}", "covers/{$ver}/{$opt}/front_cover.png");
                $mockupPath = $saveUploaded("mockup_{$idx}", "covers/{$ver}/{$opt}/mockup_3d.png");
                $photoPath = $saveUploaded("photo_{$idx}", "covers/{$ver}/{$opt}/mockup_photo.png");

                $existingProp = CoverProposal::where('project_id', $project->id)
                    ->where('version', $ver)
                    ->where('option_id', $opt)
                    ->first();

                CoverProposal::updateOrCreate(
                    ['project_id' => $project->id, 'version' => $ver, 'option_id' => $opt],
                    [
                        'design_language' => $prop['design_language'] ?? ($existingProp?->design_language ?? strtoupper($opt)),
                        'name' => $prop['name'] ?? ($existingProp?->name ?? "Opsi {$opt}"),
                        'mood' => $prop['mood'] ?? ($existingProp?->mood ?? ''),
                        'revision_notes' => $prop['revision_notes'] ?? $existingProp?->revision_notes,
                        'front_path' => $frontPath ?: $existingProp?->front_path,
                        'mockup_path' => $mockupPath ?: $existingProp?->mockup_path,
                        'mockup_photo_path' => $photoPath ?: $existingProp?->mockup_photo_path,
                    ]
                );
            }
            if ($job->job_type === 'propose_covers') {
                foreach ($keptByVersion as $ver => $keptOpts) {
                    CoverProposal::where('project_id', $project->id)
                        ->where('version', $ver)
                        ->whereNotIn('option_id', $keptOpts)
                        ->delete();
                }
            }
            if ($job->job_type !== 'render_mockup') {
                $project->update([
                    'status' => 'MENUNGGU_PILIHAN_PENULIS',
                    'pending_revision_base' => null,
                    'pending_revision_notes' => null,
                ]);
            }
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => 'Tim Desain Redaksi',
                'action' => $job->job_type === 'render_mockup' ? 'MOCKUP_SELESAI' : 'DESAIN_COVER_SELESAI',
                'message' => $job->job_type === 'render_mockup'
                    ? 'Mockup 3D Katalog & Foto Studio dari cover final telah siap digunakan.'
                    : 'Konsep desain sampul beserta Mockup 3D Katalog & Foto Studio telah siap ditinjau di Portal Penulis.',
            ]);
        }

        // 2. Terima Berkas Layout, Pracetak, Perpusnas & ISBN
        $fileMap = [
            'preview_pdf' => ['col' => 'preview_pdf_path', 'dest' => 'output/preview_watermark.pdf'],
            'clean_pdf' => ['col' => 'clean_pdf_path', 'dest' => 'output/siap_cetak.pdf'],
            'clean_docx' => ['col' => 'clean_docx_path', 'dest' => 'output/siap_cetak.docx'],
            'fullwrap' => ['col' => 'fullwrap_cover_path', 'dest' => 'output/cover_fullwrap.png'],
            'perpusnas_prelim' => ['col' => 'perpusnas_prelim_pdf', 'dest' => 'perpusnas/01_preliminaries.pdf'],
            'perpusnas_dummy' => ['col' => 'perpusnas_dummy_pdf', 'dest' => 'perpusnas/02_dummy.pdf'],
            'perpusnas_surat' => ['col' => 'perpusnas_surat_docx', 'dest' => 'perpusnas/04_surat_keaslian.docx'],
            'perpusnas_metadata' => ['col' => 'perpusnas_metadata_md', 'dest' => 'perpusnas/05_metadata.md'],
            'perpusnas_audit' => ['col' => 'perpusnas_audit_md', 'dest' => 'perpusnas/06_audit.md'],
            'qc_report' => ['col' => 'qc_report_md', 'dest' => 'output/laporan_qc.md'],
            'proofreading_report' => ['col' => 'proofreading_report_md', 'dest' => 'output/laporan_proofreading.md'],
        ];

        $projUpdates = [];
        foreach ($fileMap as $field => $cfg) {
            $saved = $saveUploaded($field, $cfg['dest']);
            if ($saved) {
                $projUpdates[$cfg['col']] = $saved;
            }
        }
        foreach (['actual_pages', 'kolasi', 'spine_mm', 'qc_verdict', 'perpusnas_verdict', 'isbn_code', 'google_drive_folder_url'] as $meta) {
            if ($request->filled($meta)) {
                $projUpdates[$meta] = $request->input($meta);
            }
        }
        if ($request->filled('google_drive_files_json')) {
            $gdFiles = json_decode((string) $request->input('google_drive_files_json'), true);
            if (is_array($gdFiles)) {
                $projUpdates['google_drive_files'] = array_merge($project->google_drive_files ?? [], $gdFiles);
            }
        }
        if ($request->filled('next_status')) {
            $projUpdates['status'] = $request->input('next_status');
        } elseif (!empty($projUpdates) && !$request->filled('proposals_json')) {
            $projUpdates['status'] = $job->job_type === 'inject_isbn' ? 'SIAP_CETAK' : 'MENUNGGU_APPROVAL_NASKAH';
        }
        if (!empty($projUpdates)) {
            $project->update($projUpdates);
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => 'Tim Pracetak & Redaksi',
                'action' => strtoupper($job->job_type) . '_SELESAI',
                'message' => $request->input('summary_message', 'Berkas pracetak & tata letak berhasil diperbarui dan siap ditinjau.'),
            ]);
        }

        // 3. Terima Kit Promosi Kontekstual & Slide Visual Carousel 6 Slide (generate_promo_kit)
        // 3b. Terima Revisi 1 Slide Tertentu Carousel Promosi (revise_promo_slide — HANYA ganti slide target!)
        if ($job->job_type === 'revise_promo_slide' || $request->filled('replace_slide_index')) {
            $payload = is_array($job->payload) ? $job->payload : [];
            $slideIndex = (int) $request->input('replace_slide_index', $payload['slide_index'] ?? -1);
            $uploadedSlide = $request->file('slide_image')
                ?: $request->file("carousel_slide_{$slideIndex}")
                ?: $request->file('carousel_slide_0');

            if ($slideIndex >= 0 && $uploadedSlide) {
                $promoDir = public_path('promo-media');
                if (!is_dir($promoDir)) mkdir($promoDir, 0755, true);

                $ext = strtolower($uploadedSlide->getClientOriginalExtension() ?: 'png');
                if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true)) $ext = 'png';
                $slideNum = $slideIndex + 1;
                $fname = 'promo_' . Str::limit($project->slug, 40, '') . '_s' . $slideNum . '_rev_' . Str::random(4) . '.' . $ext;
                $uploadedSlide->move($promoDir, $fname);
                $newUrl = rtrim((string) config('app.url'), '/') . '/promo-media/' . $fname;

                $promoKit = is_array($project->promo_kit) ? $project->promo_kit : [];
                $slides = array_values(array_filter((array) ($promoKit['carousel_media_urls'] ?? [])));

                // Hapus file slide lama yang diganti agar tidak jadi file yatim
                if (isset($slides[$slideIndex]) && preg_match('#/promo-media/([^/?\#]+)$#', (string) $slides[$slideIndex], $m)) {
                    $oldPath = public_path('promo-media' . DIRECTORY_SEPARATOR . basename($m[1]));
                    $promoRoot = realpath($promoDir) ?: '';
                    if (file_exists($oldPath) && $promoRoot !== '' && str_starts_with((string) realpath($oldPath), $promoRoot)) {
                        @unlink($oldPath);
                    }
                }

                $slides[$slideIndex] = $newUrl;
                $promoKit['carousel_media_urls'] = array_values($slides);
                if ($request->filled('carousel_slides_text')) {
                    $promoKit['carousel_slides'] = (string) $request->input('carousel_slides_text');
                }
                $promoKit['updated_at'] = now()->toDateTimeString();
                $project->update(['promo_kit' => $promoKit]);

                ProjectLog::create([
                    'project_id' => $project->id,
                    'actor' => 'Divisi Promosi & Publikasi',
                    'action' => 'REVISI_SLIDE_CAROUSEL_SELESAI',
                    'message' => "Slide {$slideNum} Carousel berhasil direvisi dan diganti oleh Agent Studio tanpa mengubah slide lainnya.",
                ]);
            }
        } elseif ($request->filled('promo_kit_json')) {
            $promoKit = json_decode((string) $request->input('promo_kit_json'), true);
            if (is_array($promoKit)) {
                $promoSlides = [];
                $promoDir = public_path('promo-media');
                if (!is_dir($promoDir)) mkdir($promoDir, 0755, true);
                for ($i = 0; $i < 10; $i++) {
                    if ($request->hasFile("carousel_slide_{$i}")) {
                        $file = $request->file("carousel_slide_{$i}");
                        $ext = strtolower($file->getClientOriginalExtension() ?: 'png');
                        if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) $ext = 'png';
                        $fname = 'promo_' . Str::limit($project->slug, 40, '') . '_s' . ($i + 1) . '_' . Str::random(4) . '.' . $ext;
                        $file->move($promoDir, $fname);
                        $promoSlides[] = rtrim((string) config('app.url'), '/') . '/promo-media/' . $fname;
                    }
                }
                if (!empty($promoSlides)) {
                    $promoKit['carousel_media_urls'] = $promoSlides;
                }
                $promoKit['generated_at'] = now()->toDateTimeString();
                $project->update(['promo_kit' => $promoKit]);
                ProjectLog::create([
                    'project_id' => $project->id,
                    'actor' => 'Divisi Promosi & Publikasi',
                    'action' => 'KIT_PROMOSI_SELESAI',
                    'message' => 'Kit Promosi kontekstual (IG, Reels, WA, Marketplace, Blog)' . (!empty($promoSlides) ? ' beserta ' . count($promoSlides) . ' slide visual Carousel' : '') . ' telah siap digunakan.',
                ]);
            }
        }

        $finalStatus = $request->input('status', 'completed');
        $summaryMsg = $request->input('summary_message', 'Selesai diproses.');

        if ($finalStatus === 'failed') {
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => 'Tim Desain & Pracetak',
                'action' => 'PROSES_TERKENDALA',
                'message' => 'Proses belum dapat diselesaikan: ' . $summaryMsg,
            ]);
        }

        $job->update([
            'status' => $finalStatus,
            'result_message' => $summaryMsg,
            'completed_at' => now(),
        ]);

        return response()->json(['ok' => true, 'project_status' => $project->fresh()->status]);
    }

    /**
     * Daftar slot kalender konten harian (Senin–Jumat) & Hari Besar Nasional/Islam yang belum memiliki draf.
     */
    public function editorialSlots(Request $request)
    {
        $this->authorizeBridge($request);
        $days = min(30, max(1, (int) $request->query('days', 7)));
        $onlyOpen = $request->boolean('only_open', true);

        $slots = EditorialCalendarService::upcomingSlots($days);
        if ($onlyOpen) {
            $slots = array_values(array_filter($slots, fn (array $s) => !$s['already_queued'] || !empty($s['needs_poster'])));
        }

        $carouselRequests = SocialPost::with('book')
            ->where('carousel_status', 'queued_for_design')
            ->orderBy('scheduled_at')
            ->get()
            ->map(function (SocialPost $p) {
                $msPath = ($p->source_manuscript_path && file_exists($p->source_manuscript_path))
                    ? $p->source_manuscript_path
                    : (($p->book?->manuscript_path && file_exists($p->book->manuscript_path)) ? $p->book->manuscript_path : null);

                return [
                    'post_id' => $p->id,
                    'title' => $p->title,
                    'book_id' => $p->book_id,
                    'book_slug' => $p->book?->slug,
                    'book_url' => $p->book ? (rtrim((string) config('app.url'), '/') . '/buku/' . $p->book->slug) : (rtrim((string) config('app.url'), '/') . '/katalog'),
                    'book_title' => $p->book?->title,
                    'book_author' => $p->book?->author_name,
                    'book_category' => $p->book?->category,
                    'book_isbn' => $p->book?->isbn,
                    'book_pages' => $p->book?->page_count,
                    'book_size' => $p->book?->book_size,
                    'paper_type' => $p->book?->paper_type,
                    'cover_type' => $p->book?->cover_type,
                    'price' => $p->book?->price,
                    'is_preorder' => (bool) ($p->book?->is_preorder ?? false),
                    'preorder_price' => $p->book?->preorder_price,
                    'preorder_note' => $p->book?->preorder_note,
                    'preorder_end_date' => $p->book?->preorder_end_date?->format('Y-m-d'),
                    'book_synopsis' => $p->book?->synopsis,
                    'carousel_style' => $p->carousel_style ?: 'quotes',
                    'scheduled_date' => $p->scheduled_date?->format('Y-m-d'),
                    'scheduled_at' => $p->scheduled_at?->toIso8601String(),
                    'has_manuscript' => (bool) $msPath,
                    'manuscript_url' => $msPath
                        ? route('studio.sync.editorial.file', [$p, 'manuscript'])
                        : null,
                    'has_cover' => (bool) ($p->source_cover_path && file_exists($p->source_cover_path)),
                    'cover_url' => ($p->source_cover_path && file_exists($p->source_cover_path))
                        ? route('studio.sync.editorial.file', [$p, 'cover'])
                        : $p->image_url,
                ];
            });

        return response()->json([
            'timezone' => EditorialCalendarService::TIMEZONE,
            'default_publish_hour' => EditorialCalendarService::DEFAULT_PUBLISH_HOUR,
            'slots' => $slots,
            'carousel_requests' => $carouselRequests,
            'upcoming_holidays' => EditorialCalendarService::upcomingHolidays(30),
        ]);
    }

    public function downloadEditorialFile(Request $request, SocialPost $socialPost, string $kind)
    {
        $this->authorizeBridge($request);
        $path = $kind === 'manuscript'
            ? ($socialPost->source_manuscript_path ?: $socialPost->book?->manuscript_path)
            : $socialPost->source_cover_path;
        abort_unless($path && file_exists($path), 404);
        return response()->download($path);
    }

    /**
     * Unggah draf poster visual (1 gambar atau multi-slide Carousel) & caption dari Studio Kreatif (status: pending_approval).
     */
    public function uploadEditorialDraft(Request $request)
    {
        $this->authorizeBridge($request);

        $data = $request->validate([
            'post_id' => 'nullable|integer|exists:social_posts,id',
            'scheduled_date' => 'required|date',
            'scheduled_at' => 'nullable|date',
            'content_type' => 'required|in:daily,holiday',
            'pillar' => 'required|string|max:80',
            'title' => 'required|string|max:200',
            'caption' => 'required|string|max:3500',
            'platform' => 'nullable|in:instagram,facebook,both',
            'poster' => 'nullable|image|max:10240',
            'slides' => 'nullable|array|max:10',
            'slides.*' => 'image|max:10240',
            'image_url' => 'nullable|url|max:500',
            'media_urls' => 'nullable|array|max:10',
            'media_urls.*' => 'url|max:500',
        ]);

        $dir = public_path('promo-media');
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $uploadedSlides = [];
        if ($request->hasFile('slides')) {
            foreach ($request->file('slides') as $idx => $file) {
                $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
                if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) $ext = 'jpg';
                $fileName = 'editorial_' . $data['scheduled_date'] . '_s' . ($idx + 1) . '_' . Str::random(5) . '.' . $ext;
                $file->move($dir, $fileName);
                $uploadedSlides[] = rtrim((string) config('app.url'), '/') . '/promo-media/' . $fileName;
            }
        } else {
            for ($i = 0; $i < 10; $i++) {
                if ($request->hasFile("slide_{$i}")) {
                    $file = $request->file("slide_{$i}");
                    $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
                    if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) $ext = 'jpg';
                    $fileName = 'editorial_' . $data['scheduled_date'] . '_s' . ($i + 1) . '_' . Str::random(5) . '.' . $ext;
                    $file->move($dir, $fileName);
                    $uploadedSlides[] = rtrim((string) config('app.url'), '/') . '/promo-media/' . $fileName;
                }
            }
        }

        $imageUrl = $data['image_url'] ?? null;
        if (empty($uploadedSlides) && $request->hasFile('poster')) {
            $ext = strtolower($request->file('poster')->getClientOriginalExtension() ?: 'png');
            if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) {
                $ext = 'png';
            }
            $fileName = 'editorial_' . $data['scheduled_date'] . '_' . Str::random(6) . '.' . $ext;
            $request->file('poster')->move($dir, $fileName);
            $imageUrl = rtrim((string) config('app.url'), '/') . '/promo-media/' . $fileName;
        }

        $mediaUrls = !empty($uploadedSlides)
            ? $uploadedSlides
            : (!empty($data['media_urls']) ? array_values($data['media_urls']) : ($imageUrl ? [$imageUrl] : null));
        $primaryImage = is_array($mediaUrls) && !empty($mediaUrls) ? $mediaUrls[0] : $imageUrl;

        $scheduledAt = !empty($data['scheduled_at'])
            ? Carbon::parse($data['scheduled_at'])->setTimezone(config('app.timezone', 'UTC'))
            : Carbon::parse($data['scheduled_date'] . ' ' . EditorialCalendarService::DEFAULT_PUBLISH_HOUR . ':00', EditorialCalendarService::TIMEZONE)
                ->setTimezone(config('app.timezone', 'UTC'));

        $existing = !empty($data['post_id'])
            ? SocialPost::find($data['post_id'])
            : SocialPost::whereIn('content_type', ['daily', 'holiday'])
                ->whereDate('scheduled_date', $data['scheduled_date'])
                ->where('status', 'pending_approval')
                ->first();

        // Opsional: daftarkan buku ke Katalog Buku langsung dari Studio Sync jika belum ada
        $linkedBook = null;
        if ($request->boolean('register_book') && $request->filled('book_title')) {
            $bTitle = trim((string) $request->input('book_title'));
            $bSlug = Str::slug($bTitle) ?: ('buku-' . time());
            $linkedBook = Book::where('slug', $bSlug)->first();
            if (!$linkedBook) {
                $catCover = '/covers/sujud-yang-menuntun.jpg';
                if ($existing && $existing->source_cover_path && file_exists($existing->source_cover_path)) {
                    $coversDir = public_path('covers');
                    if (!is_dir($coversDir)) mkdir($coversDir, 0755, true);
                    $ext = strtolower(pathinfo($existing->source_cover_path, PATHINFO_EXTENSION) ?: 'jpg');
                    $catFile = $bSlug . '.' . $ext;
                    copy($existing->source_cover_path, $coversDir . DIRECTORY_SEPARATOR . $catFile);
                    $catCover = '/covers/' . $catFile;
                }
                $cms = CmsConfigService::all();
                $defaultWa = 'https://wa.me/' . ($cms['whatsappNumber'] ?? config('faqih.whatsapp', '6285340212420'))
                    . '?text=' . urlencode("Halo Faqih Publishing, saya ingin memesan buku \"{$bTitle}\"");
                $linkedBook = Book::create([
                    'slug' => $bSlug,
                    'title' => $bTitle,
                    'author_name' => trim((string) $request->input('book_author', 'Penulis Faqih Publishing')),
                    'cover_image' => $catCover,
                    'isbn' => trim((string) $request->input('book_isbn', 'Sementara Proses')) ?: 'Sementara Proses',
                    'publishing_type' => 'ISBN',
                    'book_size' => '14,8 x 21 cm',
                    'paper_type' => 'Bookpaper Premium 55gr',
                    'cover_type' => 'Softcover Doff',
                    'page_count' => max(20, (int) $request->input('book_pages', 150)),
                    'publish_year' => (int) date('Y'),
                    'price' => max(10000, (int) $request->input('book_price', 75000)),
                    'category' => trim((string) $request->input('book_category', 'Keislaman & Refleksi')),
                    'synopsis' => trim((string) $request->input('book_synopsis', "Buku \"{$bTitle}\" terbitan resmi CV. Faqih Karya Publishing.")),
                    'whatsapp_buy_url' => $defaultWa,
                    'is_new_release' => true,
                    'stock_count' => 50,
                ]);
            }
        }

        // Perbarui metadata & Mockup Foto Studio pada Buku Katalog yang terhubung (ISBN, halaman, kategori, sinopsis, cover studio)
        $targetBook = $linkedBook ?: $existing?->book;
        if ($targetBook) {
            $bPatch = [];
            if ($request->filled('book_isbn')) $bPatch['isbn'] = trim((string) $request->input('book_isbn'));
            if ($request->filled('book_pages') && (int) $request->input('book_pages') >= 20) $bPatch['page_count'] = (int) $request->input('book_pages');
            if ($request->filled('book_category')) $bPatch['category'] = trim((string) $request->input('book_category'));
            if ($request->filled('book_synopsis')) $bPatch['synopsis'] = trim((string) $request->input('book_synopsis'));
            if ($request->hasFile('studio_cover')) {
                $coversDir = public_path('covers');
                if (!is_dir($coversDir)) mkdir($coversDir, 0755, true);
                $ext = strtolower($request->file('studio_cover')->getClientOriginalExtension() ?: 'jpg');
                if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) $ext = 'jpg';
                $scName = $targetBook->slug . '_studio_' . time() . '.' . $ext;
                $request->file('studio_cover')->move($coversDir, $scName);
                $bPatch['cover_image'] = '/covers/' . $scName;
            }
            if (!empty($bPatch)) {
                $targetBook->update($bPatch);
            }
        }

        $parsedQuotes = null;
        if ($request->filled('carousel_quotes_json')) {
            $decodedQ = json_decode((string) $request->input('carousel_quotes_json'), true);
            if (is_array($decodedQ)) $parsedQuotes = array_values($decodedQ);
        }

        if ($existing) {
            $existing->update([
                'book_id' => $linkedBook?->id ?? $existing->book_id,
                'content_type' => $data['content_type'],
                'pillar' => $data['pillar'],
                'title' => $data['title'],
                'caption' => $data['caption'],
                'platform' => $data['platform'] ?? $existing->platform ?? 'both',
                'image_kind' => (is_array($mediaUrls) && count($mediaUrls) > 1) ? 'carousel' : 'editorial',
                'image_url' => $primaryImage ?: $existing->image_url,
                'media_urls' => $mediaUrls ?: $existing->media_urls,
                'carousel_quotes' => $parsedQuotes ?: $existing->carousel_quotes,
                'carousel_status' => (is_array($mediaUrls) && count($mediaUrls) > 1) ? 'ready' : $existing->carousel_status,
                'scheduled_at' => $scheduledAt,
            ]);
            $post = $existing->fresh();
        } else {
            $post = SocialPost::create([
                'project_id' => null,
                'book_id' => $linkedBook?->id,
                'content_type' => $data['content_type'],
                'pillar' => $data['pillar'],
                'title' => $data['title'],
                'scheduled_date' => $data['scheduled_date'],
                'platform' => $data['platform'] ?? 'both',
                'caption' => $data['caption'],
                'image_kind' => (is_array($mediaUrls) && count($mediaUrls) > 1) ? 'carousel' : 'editorial',
                'image_url' => $primaryImage,
                'media_urls' => $mediaUrls,
                'carousel_quotes' => $parsedQuotes,
                'carousel_status' => (is_array($mediaUrls) && count($mediaUrls) > 1) ? 'ready' : null,
                'status' => 'pending_approval',
                'scheduled_at' => $scheduledAt,
                'created_by' => 'Tim Kreatif Redaksi',
            ]);
        }

        return response()->json([
            'ok' => true,
            'post_id' => $post->id,
            'book_id' => $post->book_id,
            'book_url' => $post->book ? (rtrim((string) config('app.url'), '/') . '/buku/' . $post->book->slug) : null,
            'status' => $post->status,
            'is_carousel' => $post->isCarousel(),
            'slides_count' => count($post->allMediaUrls()),
            'image_url' => $post->image_url,
            'scheduled_date' => $post->scheduled_date?->format('Y-m-d'),
        ]);
    }
}
