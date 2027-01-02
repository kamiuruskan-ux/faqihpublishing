<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\AuthorPrintOrder;
use App\Models\Book;
use App\Models\BookOrder;
use App\Models\CoverProposal;
use App\Models\FinancialExpense;
use App\Models\ManualInvoice;
use App\Models\ManuscriptProject;
use App\Models\ProductionJob;
use App\Models\ProjectLog;
use App\Models\ProjectMessage;
use App\Models\PublishingPackage;
use App\Models\RoyaltyRecord;
use App\Models\SiteSetting;
use App\Models\SocialPost;
use App\Models\User;
use App\Services\AuthorNotificationService;
use App\Services\BookCarouselGeneratorService;
use App\Services\CmsConfigService;
use App\Services\EditorialCalendarService;
use App\Services\FaqihAgentService;
use App\Services\FinanceLedgerService;
use App\Services\PromoKitService;
use App\Services\SocialPublisherService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function dashboard()
    {
        $projects = ManuscriptProject::with(['proposals', 'package', 'messages', 'logs', 'printOrders'])->latest()->get();
        $books = Book::latest()->get();
        $royalties = RoyaltyRecord::latest()->get();
        $packages = PublishingPackage::orderBy('sort_order')->get();
        $articles = Article::latest('published_at')->get();
        $invoices = ManualInvoice::latest()->get();
        $bookOrders = BookOrder::latest()->get();
        $printOrders = AuthorPrintOrder::with('project')->latest()->get();
        $expenses = FinancialExpense::latest('expense_date')->get();
        $users = User::orderBy('role')->orderBy('name')->get();
        $cms = CmsConfigService::all();

        $slaOverdue = $projects->filter(fn ($p) => $p->slaStatus()['code'] === 'overdue')->count();
        $slaWarning = $projects->filter(fn ($p) => $p->slaStatus()['code'] === 'warning')->count();
        $unreadChats = $projects->sum(fn ($p) => $p->unreadMessagesForAdmin());
        $pendingPayments = $projects->where('publishing_fee_status', 'PendingVerification')->count()
            + $projects->where('author_print_order_status', 'PendingVerification')->count()
            + $printOrders->where('status', 'PendingVerification')->count()
            + $bookOrders->where('payment_status', 'Pending')->count();

        $finance = FinanceLedgerService::build($projects, $royalties, $invoices, $bookOrders, $expenses, $printOrders);

        $editorialPosts = SocialPost::whereIn('content_type', ['daily', 'holiday'])
            ->orderByRaw("CASE status WHEN 'pending_approval' THEN 1 WHEN 'scheduled' THEN 2 WHEN 'failed' THEN 3 ELSE 4 END")
            ->orderBy('scheduled_at')
            ->get();
        $upcomingSlots = EditorialCalendarService::upcomingSlots(14);
        $upcomingHolidays = EditorialCalendarService::upcomingHolidays(90);
        $metaConfigured = SocialPublisherService::isConfigured();
        $productionJobs = ProductionJob::with('project')->latest('id')->take(25)->get();
        $studioBridgeLastSeenRaw = SiteSetting::getValue('studioBridgeLastSeen');
        $studioBridgeLastSeen = $studioBridgeLastSeenRaw ? \Carbon\Carbon::parse($studioBridgeLastSeenRaw) : null;
        $studioBridgeOnline = $studioBridgeLastSeen ? $studioBridgeLastSeen->gt(now()->subSeconds(90)) : false;

        $stats = [
            'total_projects' => $projects->count(),
            'waiting_cover' => $projects->whereIn('status', ['NASKAH_MASUK', 'PROSES_COVER', 'MENUNGGU_PILIHAN_PENULIS', 'REVISI_COVER', 'COVER_DISETUJUI_PENULIS'])->count(),
            'revision_requests' => $projects->where('status', 'REVISI_COVER')->count(),
            'ready_isbn' => $projects->where('status', 'SIAP_PENGAJUAN_ISBN')->count(),
            'ready_print' => $projects->whereIn('status', ['SIAP_CETAK', 'TERBIT'])->count(),
            'books' => $books->count(),
            'articles' => $articles->count(),
            'pending_editorial' => $editorialPosts->where('status', 'pending_approval')->count(),
            'sla_overdue' => $slaOverdue,
            'sla_warning' => $slaWarning,
            'unread_chats' => $unreadChats,
            'pending_payments' => $pendingPayments,
            'total_royalty_pending' => $finance['royalty_pending'],
            'total_royalty_paid' => $finance['royalty_paid'],
            'total_gross_revenue' => $finance['total_gross'],
            'total_net_profit' => $finance['net_profit'],
        ];

        return view('admin.dashboard', compact(
            'projects', 'books', 'royalties', 'packages', 'articles', 'invoices', 'bookOrders', 'printOrders', 'expenses', 'users', 'cms', 'stats', 'finance',
            'editorialPosts', 'upcomingSlots', 'upcomingHolidays', 'metaConfigured',
            'productionJobs', 'studioBridgeLastSeen', 'studioBridgeOnline'
        ));
    }

    public function showProject(ManuscriptProject $project)
    {
        $project->load(['proposals', 'logs', 'messages', 'package', 'printOrders', 'manualInvoices', 'socialPosts', 'book']);

        // Tandai pesan dari penulis sebagai sudah dibaca oleh Admin
        ProjectMessage::where('project_id', $project->id)
            ->where('sender_role', 'author')
            ->whereNull('read_by_admin_at')
            ->update(['read_by_admin_at' => now()]);

        $proposalsByVersion = $project->proposals->groupBy('version');
        $readFile = fn (?string $p) => ($p && file_exists($p)) ? file_get_contents($p) : null;
        $latestJob = ProductionJob::where('project_id', $project->id)->latest('id')->first();
        $hasManuscript = (bool) ($project->manuscript_docx_path && file_exists($project->manuscript_docx_path));
        $hasReadyPdf = (bool) ($project->clean_pdf_path && file_exists($project->clean_pdf_path));
        $packages = PublishingPackage::orderBy('sort_order')->get();

        return view('admin.project', [
            'project' => $project,
            'proposalsByVersion' => $proposalsByVersion,
            'latestJob' => $latestJob,
            'hasManuscript' => $hasManuscript,
            'hasReadyPdf' => $hasReadyPdf,
            'packages' => $packages,
            'metaConfigured' => SocialPublisherService::isConfigured(),
            'perpusnasAudit' => $readFile($project->perpusnas_audit_md),
            'perpusnasMetadata' => $readFile($project->perpusnas_metadata_md),
            'qcReport' => $readFile($project->qc_report_md),
            'proofreadingReport' => $readFile($project->proofreading_report_md),
        ]);
    }

    public function productionStatus(ManuscriptProject $project)
    {
        $job = ProductionJob::where('project_id', $project->id)->latest('id')->first();
        $label = match ($job?->job_type) {
            'propose_covers' => 'Perancangan 2 Konsep Desain Sampul & Mockup',
            'revise_cover' => 'Revisi Desain Sampul Versi Baru',
            'render_mockup' => 'Pembuatan Mockup 3D Katalog & Foto Studio',
            'generate_promo_kit' => 'Penyusunan Kit Promosi & Carousel 6 Slide',
            'revise_promo_slide' => 'Revisi 1 Slide Carousel Promosi',
            'process_layout' => 'Tata Letak Isi, EYD V & Berkas Perpusnas',
            'inject_isbn' => 'Pemasangan ISBN & Barcode Sampul',
            default => 'Produksi Studio Redaksi',
        };

        return response()->json([
            'has_job' => (bool) $job,
            'job_id' => $job?->id,
            'status' => $job?->status,
            'job_label' => $label,
            'result_message' => $job?->result_message,
            'started_at' => $job?->started_at?->format('H:i:s'),
            'completed_at' => $job?->completed_at?->format('H:i:s'),
            'created_at' => $job?->created_at?->format('H:i:s'),
            'project_status' => $project->statusLabel(),
            'proposals_count' => $project->proposals()->count(),
        ]);
    }

    public function uploadManuscript(Request $request, ManuscriptProject $project)
    {
        $request->validate(['manuscript' => 'required|file|mimes:docx|max:25600']);
        $dir = storage_path('app/manuscripts');
        if (!is_dir($dir)) mkdir($dir, 0755, true);
        $fileName = $project->slug . '_' . time() . '.docx';
        $request->file('manuscript')->move($dir, $fileName);
        $project->update(['manuscript_docx_path' => $dir . DIRECTORY_SEPARATOR . $fileName]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'UNGGAH_NASKAH',
            'message' => 'Berkas naskah (.docx) berhasil diunggah ke proyek redaksi dan siap diproses.',
        ]);

        return back()->with('success', 'Berkas naskah (.docx) berhasil diunggah! Anda kini dapat memulai perancangan sampul & tata letak.');
    }

    public function uploadManualCover(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'front_cover' => 'required|file|mimes:png,jpg,jpeg,webp|max:15360',
            'mockup_image' => 'nullable|file|mimes:png,jpg,jpeg,webp|max:15360',
            'photo_image' => 'nullable|file|mimes:png,jpg,jpeg,webp|max:15360',
            'label' => 'nullable|string|max:120',
        ]);

        $safeSlug = Str::limit($project->slug, 50, '') . '-' . $project->id;
        $optId = 'manual-' . time();
        $dir = storage_path("app/studio_outputs/{$safeSlug}/covers/manual/{$optId}");
        if (!is_dir($dir)) mkdir($dir, 0755, true);

        $frontExt = $request->file('front_cover')->getClientOriginalExtension() ?: 'png';
        $request->file('front_cover')->move($dir, "front_cover.{$frontExt}");
        $frontPath = $dir . DIRECTORY_SEPARATOR . "front_cover.{$frontExt}";

        $mockupPath = $frontPath;
        if ($request->hasFile('mockup_image')) {
            $mExt = $request->file('mockup_image')->getClientOriginalExtension() ?: 'png';
            $request->file('mockup_image')->move($dir, "mockup_3d.{$mExt}");
            $mockupPath = $dir . DIRECTORY_SEPARATOR . "mockup_3d.{$mExt}";
        }

        $photoPath = $mockupPath;
        if ($request->hasFile('photo_image')) {
            $pExt = $request->file('photo_image')->getClientOriginalExtension() ?: 'png';
            $request->file('photo_image')->move($dir, "mockup_photo.{$pExt}");
            $photoPath = $dir . DIRECTORY_SEPARATOR . "mockup_photo.{$pExt}";
        }

        $label = trim((string) ($data['label'] ?? '')) ?: 'Sampul Manual Redaksi';
        CoverProposal::create([
            'project_id' => $project->id,
            'version' => 'manual',
            'option_id' => $optId,
            'design_language' => 'UPLOAD MANUAL',
            'name' => $label,
            'mood' => 'Desain sampul diunggah secara manual oleh Tim Redaksi.',
            'front_path' => $frontPath,
            'mockup_path' => $mockupPath,
            'mockup_photo_path' => $photoPath,
        ]);

        if (in_array($project->status, ['NASKAH_MASUK', 'PROSES_COVER'], true)) {
            $project->update(['status' => 'MENUNGGU_PILIHAN_PENULIS']);
        }

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'UPLOAD_COVER_MANUAL',
            'message' => "Tim Redaksi mengunggah sampul manual: {$label}.",
        ]);

        return back()->with('success', "Sampul manual \"{$label}\" berhasil diunggah dan siap dipilih atau diproses ke tata letak!");
    }

    // === MODUL 1: EDIT CMS (KHUSUS SUPER ADMIN) ===
    public function updateCms(Request $request)
    {
        $pairs = [
            'brandName' => $request->input('brandName', 'Faqih Publishing'),
            'companyLegalName' => $request->input('companyLegalName', 'CV. Faqih Karya Publishing'),
            'tagline' => $request->input('tagline', ''),
            'heroHeadline' => $request->input('heroHeadline', ''),
            'heroSubheadline' => $request->input('heroSubheadline', ''),
            'ctaHeadline' => $request->input('ctaHeadline', ''),
            'ctaSubheadline' => $request->input('ctaSubheadline', ''),
            'phone' => $request->input('phone', ''),
            'whatsappNumber' => preg_replace('/[^0-9]/', '', (string) $request->input('whatsappNumber', '6285155317760')),
            'email' => $request->input('email', ''),
            'address' => $request->input('address', ''),
            'footerDescription' => $request->input('footerDescription', ''),
            'footerCopyright' => $request->input('footerCopyright', ''),
            'showStats' => $request->boolean('showStats'),
            'showIsbnVsQrcbn' => $request->boolean('showIsbnVsQrcbn'),
            'showPackagesSection' => $request->boolean('showPackagesSection'),
            'statsMode' => $request->input('statsMode', 'auto'),
            'statBooksPublished' => $request->input('statBooksPublished', '150+'),
            'statAuthorsRegistered' => $request->input('statAuthorsRegistered', '320+'),
            'statIsbnIssued' => $request->input('statIsbnIssued', '100% Resmi'),
            'statAuthorRating' => $request->input('statAuthorRating', '4.9 / 5.0'),
            'defaultAuthorPrintPrice' => max(5000, (int) $request->input('defaultAuthorPrintPrice', 25000)),
            'slaCoverDays' => max(1, (int) $request->input('slaCoverDays', 3)),
            'slaLayoutDays' => max(1, (int) $request->input('slaLayoutDays', 5)),
            'slaIsbnDays' => max(1, (int) $request->input('slaIsbnDays', 10)),
            'slaCetakDays' => max(1, (int) $request->input('slaCetakDays', 7)),
            'aboutTitle' => $request->input('aboutTitle', ''),
            'aboutDescription' => $request->input('aboutDescription', ''),
            'aboutVisionTitle' => $request->input('aboutVisionTitle', ''),
            'aboutVisionDesc' => $request->input('aboutVisionDesc', ''),
            'aboutLegalIsbnId' => $request->input('aboutLegalIsbnId', ''),
            'aboutLegalNib' => $request->input('aboutLegalNib', ''),
        ];

        // Menu Navigasi Sortable & Visibilitas
        if ($request->filled('nav_menu_json')) {
            $decodedNav = json_decode((string) $request->input('nav_menu_json'), true);
            if (is_array($decodedNav)) {
                $pairs['navMenuItems'] = $decodedNav;
            }
        }

        // Fitur Keunggulan Sortable
        if ($request->filled('features_json')) {
            $decodedFeat = json_decode((string) $request->input('features_json'), true);
            if (is_array($decodedFeat)) {
                $pairs['featuresList'] = $decodedFeat;
            }
        }

        // Testimoni "Kata Para Penulis" Live CMS
        if ($request->filled('testimonials_json')) {
            $decodedTesti = json_decode((string) $request->input('testimonials_json'), true);
            if (is_array($decodedTesti)) {
                $cleanTesti = array_values(array_filter(array_map(function ($t) {
                    $name = trim((string) ($t['name'] ?? ''));
                    $quote = trim((string) ($t['quote'] ?? ''));
                    if ($name === '' || $quote === '') return null;
                    return [
                        'name' => $name,
                        'role' => trim((string) ($t['role'] ?? 'Penulis Faqih Publishing')),
                        'quote' => $quote,
                        'rating' => max(1, min(5, (int) ($t['rating'] ?? 5))),
                    ];
                }, $decodedTesti)));
                $pairs['testimonials'] = $cleanTesti;
            }
        }

        // Rekening Bank Resmi
        $bankNames = $request->input('bank_name', []);
        $bankNumbers = $request->input('bank_number', []);
        $bankHolders = $request->input('bank_holder', []);
        if (is_array($bankNames) && count($bankNames) > 0) {
            $banks = [];
            foreach ($bankNames as $i => $bn) {
                $bn = trim((string) $bn);
                $num = trim((string) ($bankNumbers[$i] ?? ''));
                $holder = trim((string) ($bankHolders[$i] ?? 'CV Faqih Karya Publishing'));
                if ($bn !== '' && $num !== '') {
                    $banks[] = ['bankName' => $bn, 'accountNumber' => $num, 'accountHolder' => $holder];
                }
            }
            if (!empty($banks)) {
                $pairs['officialBankAccounts'] = $banks;
            }
        }

        CmsConfigService::saveMany($pairs);
        return redirect()->to(route('admin.dashboard') . '#cms')->with('success', 'Perubahan CMS & tampilan website berhasil disimpan dan langsung aktif secara live!');
    }

    public function resetCms()
    {
        CmsConfigService::saveMany(CmsConfigService::defaults());
        return redirect()->to(route('admin.dashboard') . '#cms')->with('success', 'Pengaturan CMS berhasil dikembalikan ke bawaan standar Faqih Publishing.');
    }

    // === MODUL 3: INPUT NASKAH BARU OLEH REDAKSI & PRODUKSI PRACETAK ===
    public function createProject(Request $request)
    {
        $data = $request->validate([
            'production_mode' => 'nullable|in:full,ready_to_publish',
            'title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'author_email' => 'required|email|max:160',
            'author_phone' => 'required|string|max:40',
            'genre' => 'required|in:auto,novel,academic',
            'book_size' => 'required|in:a5,unesco,custom',
            'custom_book_size' => 'required_if:book_size,custom|nullable|string|max:60',
            'publishing_type' => 'required|in:ISBN,QRCBN,ISBN & QRCBN',
            'package_id' => 'required|exists:publishing_packages,id',
            'manuscript' => 'nullable|file|mimes:docx|max:25600',
            'ready_cover_file' => 'required_if:production_mode,ready_to_publish|nullable|file|mimes:png,jpg,jpeg,webp|max:15360',
            'ready_layout_pdf' => 'nullable|file|mimes:pdf|max:51200',
            'ready_layout_docx' => 'nullable|file|mimes:docx|max:30720',
            'ready_fullwrap_file' => 'nullable|file|mimes:png,jpg,jpeg,webp,pdf|max:25600',
            'isbn_code' => 'nullable|string|max:60',
            'queue_agent_mockup' => 'nullable|boolean',
            'notes' => 'nullable|string|max:2000',
        ]);

        $isReadyBook = ($data['production_mode'] ?? 'full') === 'ready_to_publish';

        $normalizedEmail = strtolower(trim($data['author_email']));
        $generatedPassword = null;
        $user = User::where('email', $normalizedEmail)->first();
        if (!$user) {
            $generatedPassword = 'FKP-' . rand(100000, 999999);
            $user = User::create([
                'name' => $data['author_name'],
                'email' => $normalizedEmail,
                'role' => 'author',
                'phone' => $data['author_phone'],
                'password' => Hash::make($generatedPassword),
            ]);
        }

        $slug = Str::slug($data['title']);
        if (ManuscriptProject::where('slug', $slug)->exists()) {
            $slug .= '-' . time();
        }

        $docxPath = null;
        if ($request->hasFile('manuscript')) {
            $dir = storage_path('app/manuscripts');
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            $fileName = $slug . '_' . time() . '.docx';
            $request->file('manuscript')->move($dir, $fileName);
            $docxPath = $dir . DIRECTORY_SEPARATOR . $fileName;
        }

        $pkg = PublishingPackage::findOrFail($data['package_id']);
        $projNum = ManuscriptProject::generateProjectNumber();
        $cms = CmsConfigService::all();

        $bookSize = $data['book_size'] === 'custom'
            ? trim((string) ($data['custom_book_size'] ?? ''))
            : $data['book_size'];

        $isbnCode = trim((string) ($data['isbn_code'] ?? '')) ?: null;
        $initialStatus = $isReadyBook
            ? ($isbnCode ? 'SIAP_CETAK' : 'SIAP_PENGAJUAN_ISBN')
            : 'NASKAH_MASUK';
        $slaDays = $isReadyBook
            ? (int) ($cms['slaIsbnDays'] ?? 10)
            : (int) ($cms['slaCoverDays'] ?? 3);

        $project = ManuscriptProject::create([
            'project_number' => $projNum,
            'slug' => $slug,
            'user_id' => $user->id,
            'package_id' => $pkg->id,
            'title' => $data['title'],
            'genre' => $data['genre'],
            'book_size' => $bookSize,
            'author_name' => $data['author_name'],
            'author_email' => $normalizedEmail,
            'author_phone' => $data['author_phone'],
            'publishing_type' => $data['publishing_type'],
            'isbn_code' => $isbnCode,
            'publish_year' => date('Y'),
            'edition' => 'Cetakan Pertama, ' . date('Y'),
            'status' => $initialStatus,
            'publishing_fee_amount' => $pkg->price,
            'publishing_fee_status' => 'Unpaid',
            'editor_assigned' => Auth::user()->name,
            'current_stage_deadline' => now()->addDays($slaDays)->toDateString(),
            'manuscript_docx_path' => $docxPath,
            'notes' => $data['notes'] ?? null,
            'author_approved_manuscript_at' => $isReadyBook ? now() : null,
        ]);

        $queuedMockup = false;
        if ($isReadyBook) {
            $safeSlug = Str::limit($project->slug, 50, '') . '-' . $project->id;
            $baseDir = storage_path("app/studio_outputs/{$safeSlug}");
            $outDir = $baseDir . DIRECTORY_SEPARATOR . 'output';
            $coverDir = $baseDir . DIRECTORY_SEPARATOR . 'covers' . DIRECTORY_SEPARATOR . 'final' . DIRECTORY_SEPARATOR . 'ready-cover';
            if (!is_dir($outDir)) mkdir($outDir, 0755, true);
            if (!is_dir($coverDir)) mkdir($coverDir, 0755, true);

            $projUpdates = [];
            if ($request->hasFile('ready_layout_pdf')) {
                $request->file('ready_layout_pdf')->move($outDir, 'siap_cetak.pdf');
                $pdfPath = $outDir . DIRECTORY_SEPARATOR . 'siap_cetak.pdf';
                $projUpdates['clean_pdf_path'] = $pdfPath;
                $projUpdates['preview_pdf_path'] = $pdfPath;
            }
            if ($request->hasFile('ready_layout_docx')) {
                $request->file('ready_layout_docx')->move($outDir, 'siap_cetak.docx');
                $finalDocxPath = $outDir . DIRECTORY_SEPARATOR . 'siap_cetak.docx';
                $projUpdates['clean_docx_path'] = $finalDocxPath;
                if (!$project->manuscript_docx_path) {
                    $projUpdates['manuscript_docx_path'] = $finalDocxPath;
                }
            }
            if ($request->hasFile('ready_fullwrap_file')) {
                $fwExt = strtolower($request->file('ready_fullwrap_file')->getClientOriginalExtension() ?: 'png');
                $request->file('ready_fullwrap_file')->move($outDir, "cover_fullwrap.{$fwExt}");
                $projUpdates['fullwrap_cover_path'] = $outDir . DIRECTORY_SEPARATOR . "cover_fullwrap.{$fwExt}";
            }

            $proposal = null;
            if ($request->hasFile('ready_cover_file')) {
                $cExt = strtolower($request->file('ready_cover_file')->getClientOriginalExtension() ?: 'png');
                $request->file('ready_cover_file')->move($coverDir, "front_cover.{$cExt}");
                $frontPath = $coverDir . DIRECTORY_SEPARATOR . "front_cover.{$cExt}";

                // Buat pratinjau instan Mockup 3D & Foto Studio di server agar langsung tampil (lalu disempurnakan Agent Studio)
                $instantStudioPath = $coverDir . DIRECTORY_SEPARATOR . 'mockup_photo.jpg';
                $instantMockupPath = $coverDir . DIRECTORY_SEPARATOR . 'mockup_3d.jpg';
                $renderedInstant = BookCarouselGeneratorService::renderStudioBookMockup($frontPath, $instantStudioPath);
                if ($renderedInstant) {
                    @copy($instantStudioPath, $instantMockupPath);
                }

                $proposal = CoverProposal::create([
                    'project_id' => $project->id,
                    'version' => 'final',
                    'option_id' => 'ready-cover',
                    'design_language' => 'COVER FINAL PENULIS',
                    'name' => 'Cover Final (Siap Terbit)',
                    'mood' => 'Buku sudah jadi (cover & layout final) — tinggal kode terbit ISBN/QRCBN. Mockup 3D & Foto Studio dikerjakan oleh Agent Studio.',
                    'front_path' => $frontPath,
                    'mockup_path' => $renderedInstant ? $instantMockupPath : $frontPath,
                    'mockup_photo_path' => $renderedInstant ? $instantStudioPath : $frontPath,
                    'is_approved' => true,
                ]);

                $projUpdates['approved_cover_version'] = 'final';
                $projUpdates['approved_cover_option'] = 'ready-cover';
                $projUpdates['approved_cover_front_path'] = $frontPath;
            }

            if (!empty($projUpdates)) {
                $project->update($projUpdates);
            }

            if ($proposal && $request->boolean('queue_agent_mockup', true)) {
                ProductionJob::create([
                    'project_id' => $project->id,
                    'job_type' => 'render_mockup',
                    'payload' => [
                        'source_cover_proposal_id' => $proposal->id,
                        'version' => 'final',
                        'option_id' => 'ready-cover',
                        'title' => $project->title,
                        'author' => $project->author_name,
                        'book_size' => $project->book_size,
                        'publishing_type' => $project->publishing_type,
                    ],
                    'status' => 'queued',
                ]);
                $queuedMockup = true;
            }

            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'INPUT_BUKU_SIAP_TERBIT',
                'message' => "Buku siap terbit {$projNum} (cover & layout final) didaftarkan pada {$pkg->name} ({$project->publishing_type})."
                    . ($queuedMockup ? ' Permintaan Mockup 3D & Foto Studio telah masuk antrean Agent Studio.' : ''),
            ]);
        } else {
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'INPUT_NASKAH_REDAKSI',
                'message' => "Proyek naskah {$projNum} didaftarkan langsung oleh Tim Redaksi pada {$pkg->name}.",
            ]);
        }

        $nextHint = $isReadyBook
            ? ($queuedMockup
                ? ' Buku masuk tahap Siap Pengajuan ISBN/QRCBN & pembuatan Mockup 3D + Foto Studio telah masuk antrean Agent Studio.'
                : ' Buku masuk tahap Siap Pengajuan ISBN/QRCBN.')
            : ' Silakan mulai tahap perancangan desain sampul.';

        $redirect = redirect()->route('admin.project.show', $project)
            ->with('success', "Naskah {$projNum} berhasil didaftarkan!" . ($generatedPassword ? " Akun penulis baru dibuat — Email: {$user->email} | Sandi sementara: {$generatedPassword}." : '') . $nextHint);

        return $redirect;
    }

    public function queueMockupRender(ManuscriptProject $project)
    {
        $proposal = $project->proposals()->where('is_approved', true)->first() ?? $project->proposals()->first();
        $frontPath = $project->approved_cover_front_path ?: $proposal?->front_path;
        if (!$frontPath || !file_exists($frontPath)) {
            return back()->with('error', 'Unggah cover depan final terlebih dahulu sebelum meminta pembuatan Mockup 3D & Foto Studio.');
        }

        if (!$project->approved_cover_front_path) {
            $project->update([
                'approved_cover_front_path' => $frontPath,
                'approved_cover_version' => $proposal?->version ?? 'final',
                'approved_cover_option' => $proposal?->option_id ?? 'ready-cover',
            ]);
        }

        // Render pratinjau instan Mockup 3D & Foto Studio di server agar langsung tampil sembari menunggu Agent Studio
        if ($proposal) {
            $outDir = dirname($frontPath);
            $instantStudioPath = $outDir . DIRECTORY_SEPARATOR . 'mockup_photo.jpg';
            $instantMockupPath = $outDir . DIRECTORY_SEPARATOR . 'mockup_3d.jpg';
            if (BookCarouselGeneratorService::renderStudioBookMockup($frontPath, $instantStudioPath)) {
                @copy($instantStudioPath, $instantMockupPath);
                $proposal->update([
                    'mockup_path' => $instantMockupPath,
                    'mockup_photo_path' => $instantStudioPath,
                ]);
            }
        }

        ProductionJob::create([
            'project_id' => $project->id,
            'job_type' => 'render_mockup',
            'payload' => [
                'source_cover_proposal_id' => $proposal?->id,
                'version' => $proposal?->version ?? 'final',
                'option_id' => $proposal?->option_id ?? 'ready-cover',
                'title' => $project->title,
                'author' => $project->author_name,
                'book_size' => $project->book_size,
                'publishing_type' => $project->publishing_type,
            ],
            'status' => 'queued',
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'ANTREAN_MOCKUP_AGENT',
            'message' => 'Permintaan pembuatan Mockup 3D Katalog & Foto Studio dari cover final telah diteruskan ke Agent Studio.',
        ]);

        return back()->with('success', 'Permintaan pembuatan Mockup 3D & Foto Studio telah masuk antrean Agent Studio!');
    }

    public function runProposeCovers(ManuscriptProject $project, FaqihAgentService $agent)
    {
        try {
            $res = $agent->proposeCovers($project);
            $msg = $res === 'QUEUED'
                ? 'Permintaan 2 konsep desain sampul telah masuk antrean Studio Desain Redaksi. Hasil akan otomatis tampil setelah selesai.'
                : '2 Konsep Desain Sampul beserta Foto Studio & Mockup 3D Katalog berhasil dibuat!';
            return back()->with('success', $msg);
        } catch (\Throwable $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function processCoverRevision(Request $request, ManuscriptProject $project, FaqihAgentService $agent)
    {
        $data = $request->validate([
            'base_choice' => 'required|string|max:60',
            'notes' => 'required|string|max:1200',
            'title_color' => 'nullable|string|max:20',
            'title_scale' => 'nullable|numeric|min:0.7|max:1.5',
            'title_font' => 'nullable|string|max:60',
            'preset' => 'nullable|string|max:40',
        ]);

        try {
            $res = $agent->reviseCover($project, $data['base_choice'], $data['notes'], $data);
            $msg = $res === 'QUEUED'
                ? 'Instruksi revisi sampul telah diteruskan ke Studio Desain Redaksi. Versi pembaruan akan otomatis tampil setelah selesai.'
                : 'Versi revisi sampul baru berhasil dibuat dan langsung tampil di Portal Penulis!';
            return back()->with('success', $msg);
        } catch (\Throwable $e) {
            return back()->with('error', 'Gagal memproses revisi sampul: ' . $e->getMessage());
        }
    }

    public function processLayout(Request $request, ManuscriptProject $project, FaqihAgentService $agent)
    {
        $proposalId = $request->input('proposal_id');
        $proposal = $proposalId
            ? CoverProposal::where('project_id', $project->id)->findOrFail($proposalId)
            : ($project->proposals()->where('is_approved', true)->first() ?? $project->proposals()->first());

        if (!$proposal) {
            return back()->with('error', 'Belum ada opsi sampul pada proyek ini. Buat 2 Opsi Desain Sampul terlebih dahulu.');
        }

        try {
            $res = $agent->approveCoverAndProduce($project, $proposal);
            $msg = $res === 'QUEUED'
                ? 'Permintaan tata letak isi, penyuntingan EYD V, sampul full wrap & berkas ISBN Perpusnas telah diteruskan ke Divisi Pracetak. Hasil akan tampil otomatis setelah selesai.'
                : 'Tata letak isi buku, penyuntingan EYD V, PDF Preview Ber-Watermark, Cover Full Wrap, Audit QC, dan Paket Pengajuan ISBN Perpusnas selesai diproses!';
            return back()->with('success', $msg);
        } catch (\Throwable $e) {
            return back()->with('error', 'Gagal memproses tata letak: ' . $e->getMessage());
        }
    }

    public function generatePromoKit(Request $request, ManuscriptProject $project)
    {
        $price = max(10000, (int) $request->input('price', 85000));
        $isPreorder = $request->boolean('is_preorder');
        $preorderPrice = $isPreorder && $request->filled('preorder_price')
            ? max(10000, (int) $request->input('preorder_price'))
            : null;
        $preorderNote = trim((string) $request->input('preorder_note', ''));
        $preorderEndDate = $request->filled('preorder_end_date') ? (string) $request->input('preorder_end_date') : null;

        // Sinkronkan status Pre-Order ke Katalog Buku bila proyek ini sudah terbit di katalog
        $catalogBook = Book::where('project_id', $project->id)->orWhere('slug', $project->slug)->first();
        if ($catalogBook) {
            $catalogBook->update([
                'price' => $price,
                'is_preorder' => $isPreorder,
                'preorder_price' => $preorderPrice,
                'preorder_note' => $preorderNote ?: $catalogBook->preorder_note,
                'preorder_end_date' => $preorderEndDate ?: $catalogBook->preorder_end_date,
            ]);
        }

        ProductionJob::where('project_id', $project->id)
            ->where('job_type', 'generate_promo_kit')
            ->whereIn('status', ['queued', 'processing'])
            ->update(['status' => 'cancelled', 'result_message' => 'Digantikan permintaan terbaru.']);

        ProductionJob::create([
            'project_id' => $project->id,
            'job_type' => 'generate_promo_kit',
            'status' => 'queued',
            'payload' => [
                'price' => $price,
                'is_preorder' => $isPreorder,
                'preorder_price' => $preorderPrice,
                'preorder_note' => $preorderNote,
                'preorder_end_date' => $preorderEndDate,
                'requested_by' => Auth::user()->name,
            ],
        ]);

        $poTag = $isPreorder ? ' (Mode Pre-Order)' : '';
        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'ANTREAN_KIT_PROMOSI',
            'message' => "Permintaan penyusunan Kit Promosi kontekstual{$poTag} & Desain Carousel 6 Slide sesuai isi buku telah dikirim ke Tim Promosi & Redaksi.",
        ]);

        return back()->with('success', "Permintaan Kit Promosi kontekstual{$poTag} & Desain Carousel 6 Slide telah dikirim ke Tim Promosi & Redaksi.");
    }

    public function updatePromoKit(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'field' => 'required|in:ig_caption,reels_script,carousel_slides,wa_broadcast,marketplace_desc,blog_article',
            'content' => 'nullable|string|max:20000',
            'blog_title' => 'nullable|string|max:250',
            'blog_excerpt' => 'nullable|string|max:600',
        ]);

        $kit = is_array($project->promo_kit) ? $project->promo_kit : PromoKitService::generate($project);

        if ($data['field'] === 'blog_article') {
            $blog = is_array($kit['blog_article'] ?? null) ? $kit['blog_article'] : [];
            if (array_key_exists('blog_title', $data) && $data['blog_title'] !== null) {
                $blog['title'] = trim($data['blog_title']);
            }
            if (array_key_exists('blog_excerpt', $data) && $data['blog_excerpt'] !== null) {
                $blog['excerpt'] = trim($data['blog_excerpt']);
            }
            $blog['content'] = (string) ($data['content'] ?? '');
            $kit['blog_article'] = $blog;
        } else {
            $kit[$data['field']] = (string) ($data['content'] ?? '');
        }

        $kit['updated_at'] = now()->toDateTimeString();
        $project->update(['promo_kit' => $kit]);

        $labelMap = [
            'ig_caption' => 'Caption Instagram Feed',
            'reels_script' => 'Skrip Reels / TikTok',
            'carousel_slides' => 'Konsep 6 Slide Carousel',
            'wa_broadcast' => 'Broadcast WhatsApp',
            'marketplace_desc' => 'Deskripsi Shopee / Tokopedia',
            'blog_article' => 'Draf Artikel Blog',
        ];
        $label = $labelMap[$data['field']] ?? $data['field'];

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'EDIT_KIT_PROMOSI',
            'message' => "Teks {$label} pada Kit Promosi berhasil diperbarui secara manual.",
        ]);

        return back()->with('success', "Perubahan teks {$label} berhasil disimpan!");
    }

    public function revisePromoSlide(Request $request, ManuscriptProject $project, int $index)
    {
        $kit = is_array($project->promo_kit) ? $project->promo_kit : [];
        $slides = array_values(array_filter((array) ($kit['carousel_media_urls'] ?? [])));

        if ($index < 0 || $index >= count($slides)) {
            return back()->with('error', 'Slide Carousel yang dipilih tidak ditemukan.');
        }

        $data = $request->validate([
            'notes' => 'nullable|string|max:1500',
            'replacement_image' => 'nullable|image|max:10240',
        ]);

        $slideNumber = $index + 1;

        // Opsi 1: Ganti langsung 1 slide secara manual bila admin mengunggah gambar pengganti
        if ($request->hasFile('replacement_image')) {
            $promoDir = public_path('promo-media');
            if (!is_dir($promoDir)) mkdir($promoDir, 0755, true);

            $file = $request->file('replacement_image');
            $ext = strtolower($file->getClientOriginalExtension() ?: 'png');
            if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true)) $ext = 'png';
            $fname = 'promo_' . Str::limit($project->slug, 40, '') . '_s' . $slideNumber . '_manual_' . Str::random(4) . '.' . $ext;
            $file->move($promoDir, $fname);
            $newUrl = rtrim((string) config('app.url'), '/') . '/promo-media/' . $fname;

            $oldUrl = (string) ($slides[$index] ?? '');
            if (preg_match('#/promo-media/([^/?\#]+)$#', $oldUrl, $m)) {
                $oldPath = public_path('promo-media' . DIRECTORY_SEPARATOR . basename($m[1]));
                $publicRoot = realpath($promoDir) ?: '';
                if (file_exists($oldPath) && $publicRoot !== '' && str_starts_with((string) realpath($oldPath), $publicRoot)) {
                    @unlink($oldPath);
                }
            }

            $slides[$index] = $newUrl;
            $kit['carousel_media_urls'] = array_values($slides);
            $kit['updated_at'] = now()->toDateTimeString();
            $project->update(['promo_kit' => $kit]);

            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'GANTI_SLIDE_CAROUSEL',
                'message' => "Gambar Slide {$slideNumber} Carousel berhasil diganti secara manual tanpa mengubah slide lainnya.",
            ]);

            return back()->with('success', "Gambar Slide {$slideNumber} berhasil diganti! Slide lainnya tetap utuh.");
        }

        // Opsi 2: Minta Agent Studio merevisi HANYA slide tersebut sesuai instruksi
        $notes = trim((string) ($data['notes'] ?? ''));
        if ($notes === '') {
            return back()->with('error', 'Tuliskan catatan revisi untuk Agent atau unggah gambar pengganti terlebih dahulu.');
        }

        ProductionJob::create([
            'project_id' => $project->id,
            'job_type' => 'revise_promo_slide',
            'payload' => [
                'slide_index' => $index,
                'slide_number' => $slideNumber,
                'current_slide_url' => $slides[$index],
                'notes' => $notes,
                'carousel_slides_text' => (string) ($kit['carousel_slides'] ?? ''),
                'price' => (int) ($kit['price'] ?? 85000),
                'title' => $project->title,
                'author' => $project->author_name,
            ],
            'status' => 'queued',
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'REVISI_SLIDE_CAROUSEL',
            'message' => "Permintaan revisi khusus Slide {$slideNumber} Carousel diteruskan ke Agent Studio: \"{$notes}\".",
        ]);

        return back()->with('success', "Permintaan revisi khusus Slide {$slideNumber} telah masuk antrean Agent Studio. Hanya Slide {$slideNumber} yang akan diganti setelah selesai.");
    }

    public function downloadPromoSlide(ManuscriptProject $project, int $index)
    {
        $kit = is_array($project->promo_kit) ? $project->promo_kit : [];
        $slides = array_values(array_filter((array) ($kit['carousel_media_urls'] ?? [])));

        abort_unless($index >= 0 && $index < count($slides), 404, 'Slide tidak ditemukan.');

        $url = (string) $slides[$index];
        if (preg_match('#/promo-media/([^/?\#]+)$#', $url, $m)) {
            $path = public_path('promo-media' . DIRECTORY_SEPARATOR . basename($m[1]));
            $promoRoot = realpath(public_path('promo-media')) ?: '';
            abort_unless(file_exists($path) && $promoRoot !== '' && str_starts_with((string) realpath($path), $promoRoot), 404);
            $ext = pathinfo($path, PATHINFO_EXTENSION) ?: 'png';
            $downloadName = Str::limit($project->slug, 45, '') . '_slide_' . ($index + 1) . '.' . $ext;
            return response()->download($path, $downloadName);
        }

        return redirect()->away($url);
    }

    public function publishPromoArticle(ManuscriptProject $project)
    {
        $kit = $project->promo_kit ?: PromoKitService::generate($project);
        $draft = $kit['blog_article'] ?? null;
        if (!$draft || empty($draft['title'])) {
            return back()->with('error', 'Draf artikel belum tersedia. Klik Siapkan Kit Promosi terlebih dahulu.');
        }

        $slug = Str::slug($draft['title']);
        if (Article::where('slug', $slug)->exists()) {
            $slug .= '-' . time();
        }

        Article::create([
            'title' => $draft['title'],
            'slug' => $slug,
            'category' => $draft['category'] ?? 'Rilis Buku',
            'author' => 'Tim Redaksi Faqih Publishing',
            'author_role' => 'Divisi Publikasi & Literasi',
            'read_time' => '3 menit baca',
            'excerpt' => $draft['excerpt'] ?? Str::limit($draft['content'] ?? '', 180),
            'content' => $draft['content'] ?? '',
            'published_at' => now(),
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'ARTIKEL_PROMOSI_TERBIT',
            'message' => "Artikel ulasan buku \"{$project->title}\" berhasil diterbitkan ke halaman Artikel & Blog website.",
        ]);

        return back()->with('success', 'Artikel ulasan buku berhasil diterbitkan langsung ke halaman Artikel & Edukasi website!');
    }

    public function publishSocialPost(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'platform' => 'required|in:both,instagram,facebook',
            'image_kind' => 'required|in:photo,mockup,front,carousel',
            'caption' => 'required|string|max:2200',
            'scheduled_at' => 'nullable|date',
        ]);

        $mediaUrls = null;
        if ($data['image_kind'] === 'carousel') {
            $carouselSlides = array_values(array_filter((array) ($project->promo_kit['carousel_media_urls'] ?? [])));
            if (count($carouselSlides) < 2) {
                return back()->with('error', 'Desain visual Carousel 6 Slide belum tersedia untuk proyek ini. Klik Perbarui Kit Promosi terlebih dahulu.');
            }
            $mediaUrls = $carouselSlides;
            $imageUrl = $carouselSlides[0];
        } else {
            try {
                $imageUrl = SocialPublisherService::stagePublicPromoImage($project, $data['image_kind']);
            } catch (\Throwable $e) {
                return back()->with('error', $e->getMessage());
            }
        }

        $scheduledAt = !empty($data['scheduled_at']) ? \Carbon\Carbon::parse($data['scheduled_at']) : null;
        $isFuture = $scheduledAt && $scheduledAt->isFuture();

        $post = SocialPost::create([
            'project_id' => $project->id,
            'platform' => $data['platform'],
            'image_kind' => $data['image_kind'],
            'image_url' => $imageUrl,
            'media_urls' => $mediaUrls,
            'caption' => $data['caption'],
            'status' => $isFuture ? 'scheduled' : 'pending',
            'scheduled_at' => $isFuture ? $scheduledAt : null,
            'created_by' => Auth::user()->name,
        ]);

        if ($isFuture) {
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'JADWAL_POST_SOSMED',
                'message' => 'Publikasi media sosial (' . strtoupper($data['platform']) . ') dijadwalkan pada ' . $scheduledAt->format('d M Y H:i') . '.',
            ]);
            return back()->with('success', 'Konten promosi berhasil dijadwalkan tayang pada ' . $scheduledAt->format('d M Y H:i') . '!');
        }

        $result = SocialPublisherService::publish($post);
        if ($result->status === 'published') {
            $warn = $result->error_message ? " (Catatan: {$result->error_message})" : '';
            return back()->with('success', 'Konten promosi berhasil dipublikasikan ke media sosial!' . $warn);
        }

        return back()->with('error', 'Publikasi media sosial belum berhasil: ' . ($result->error_message ?: 'Periksa koneksi Meta API di Super Admin → Edit CMS.'));
    }

    public function deleteSocialPost(SocialPost $socialPost)
    {
        $isEditorial = $socialPost->project_id === null;
        $publicRoot = realpath(public_path()) ?: '';
        $storageRoot = realpath(storage_path('app')) ?: '';

        $urls = array_values(array_unique(array_filter(array_merge(
            [$socialPost->image_url],
            is_array($socialPost->media_urls) ? $socialPost->media_urls : []
        ))));
        foreach ($urls as $url) {
            if (is_string($url) && preg_match('#/promo-media/([^/?\#]+)$#', $url, $m)) {
                $cand = public_path('promo-media' . DIRECTORY_SEPARATOR . basename($m[1]));
                if (file_exists($cand) && $publicRoot !== '' && str_starts_with((string) realpath($cand), $publicRoot)) {
                    @unlink($cand);
                }
            }
        }
        foreach ([$socialPost->source_manuscript_path, $socialPost->source_cover_path] as $srcPath) {
            if (is_string($srcPath) && $srcPath !== '' && file_exists($srcPath)) {
                $real = (string) realpath($srcPath);
                if (($storageRoot !== '' && str_starts_with($real, $storageRoot)) || ($publicRoot !== '' && str_starts_with($real, $publicRoot) && str_contains($real, 'promo-media'))) {
                    @unlink($srcPath);
                }
            }
        }

        $socialPost->delete();
        if ($isEditorial) {
            return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
                ->with('success', 'Konten kalender media sosial & berkas medianya berhasil dihapus.');
        }
        return back()->with('success', 'Riwayat / jadwal publikasi media sosial & berkas medianya berhasil dihapus.');
    }

    public function updateMetaCredentials(Request $request)
    {
        $data = $request->validate([
            'metaPageId' => 'nullable|string|max:120',
            'metaIgBusinessId' => 'nullable|string|max:120',
            'metaAccessToken' => 'nullable|string|max:1000',
        ]);

        SiteSetting::setValue('metaPageId', trim((string) ($data['metaPageId'] ?? '')));
        SiteSetting::setValue('metaIgBusinessId', trim((string) ($data['metaIgBusinessId'] ?? '')));
        if (!empty(trim((string) ($data['metaAccessToken'] ?? '')))) {
            SiteSetting::setValue('metaAccessToken', trim((string) $data['metaAccessToken']));
        }

        return redirect()->to(route('admin.dashboard') . '#cms')->with('success', 'Konfigurasi koneksi Meta (Instagram Business & Facebook Page) berhasil disimpan!');
    }

    public function deleteProject(ManuscriptProject $project)
    {
        $title = $project->title;
        $filesToClean = array_filter([
            $project->manuscript_docx_path,
            $project->publishing_fee_receipt_path,
            $project->author_print_order_receipt_path,
            $project->statement_file_path,
            $project->statement_signed_path,
        ]);
        foreach ($filesToClean as $filePath) {
            if (is_string($filePath) && str_starts_with(realpath($filePath) ?: '', realpath(storage_path('app')) ?: '') && file_exists($filePath)) {
                @unlink($filePath);
            }
        }
        $project->delete();
        return redirect()->to(route('admin.dashboard') . '#projects')->with('success', "Proyek naskah \"{$title}\" berhasil dihapus.");
    }

    public function uploadStatementTemplate(Request $request)
    {
        $request->validate(['template_file' => 'required|file|mimes:docx,doc,pdf|max:10240']);
        $dir = storage_path('app/templates');
        if (!is_dir($dir)) mkdir($dir, 0755, true);
        $origName = $request->file('template_file')->getClientOriginalName();
        $ext = $request->file('template_file')->getClientOriginalExtension();
        $fileName = 'template_surat_pernyataan.' . $ext;
        $request->file('template_file')->move($dir, $fileName);

        SiteSetting::setValue('templateStatementPath', $dir . DIRECTORY_SEPARATOR . $fileName);
        SiteSetting::setValue('templateStatementName', $origName);

        return back()->with('success', "Template Surat Pernyataan Keaslian Karya ({$origName}) berhasil diunggah dan kini dapat diunduh seluruh penulis di Portal Penulis!");
    }

    public function verifyBookOrderPayment(BookOrder $order)
    {
        DB::transaction(function () use ($order) {
            $wasAlreadyPaid = $order->payment_status === 'Paid';
            $order->update(['payment_status' => 'Paid']);
            ManualInvoice::where('invoice_number', $order->invoice_number)->update([
                'payment_status' => 'LUNAS',
                'paid_at' => now(),
            ]);

            $book = $order->book;
            if ($book && !$wasAlreadyPaid) {
                $book->update([
                    'stock_count' => max(0, (int) $book->stock_count - (int) $order->quantity),
                    'sold_count' => (int) $book->sold_count + (int) $order->quantity,
                ]);
            }

            // Otomatis catat Royalti Penulis untuk pesanan website ini (tanpa duplikasi)
            if ($book && !RoyaltyRecord::where('book_order_id', $order->id)->exists()) {
                $project = $book->project ?? ManuscriptProject::where('slug', $book->slug)->first();
                $royaltyPct = 15.0;
                if ($project?->package?->royalty_percentage && preg_match('/(\d+(?:\.\d+)?)/', (string) $project->package->royalty_percentage, $m)) {
                    $royaltyPct = max(1.0, min(100.0, (float) $m[1]));
                }
                $gross = (int) $order->subtotal;
                $royaltyAmt = (int) round($gross * ($royaltyPct / 100));
                $authorEmail = $project?->author_email ?? $book->user?->email;
                $bankDetails = $project?->user?->bank_account_details ?? $book->user?->bank_account_details;

                RoyaltyRecord::create([
                    'project_id' => $project?->id,
                    'book_order_id' => $order->id,
                    'book_title' => $book->title,
                    'author_name' => $project?->author_name ?? $book->author_name,
                    'author_email' => $authorEmail,
                    'channel' => 'Website Resmi',
                    'copies_sold' => (int) $order->quantity,
                    'unit_price' => (int) $order->unit_price,
                    'gross_revenue' => $gross,
                    'author_royalty_amount' => $royaltyAmt,
                    'publisher_net_profit' => max(0, $gross - $royaltyAmt),
                    'payout_status' => 'Pending',
                    'bank_account_details' => $bankDetails,
                    'notes' => "Otomatis dari Pesanan Website {$order->invoice_number} ({$royaltyPct}%)",
                ]);
            }
        });

        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Pembayaran pesanan website {$order->invoice_number} diverifikasi LUNAS, stok diperbarui, dan royalti penulis dicatat otomatis.");
    }

    public function updateProjectAuthor(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'author_name' => 'required|string|max:200',
            'author_email' => 'nullable|email|max:160',
            'author_phone' => 'nullable|string|max:40',
        ]);

        $oldName = $project->author_name;
        $newName = trim($data['author_name']);
        $newEmail = isset($data['author_email']) && trim($data['author_email']) !== ''
            ? strtolower(trim($data['author_email']))
            : $project->author_email;
        $newPhone = isset($data['author_phone']) && trim($data['author_phone']) !== ''
            ? trim($data['author_phone'])
            : $project->author_phone;

        DB::transaction(function () use ($project, $oldName, $newName, $newEmail, $newPhone) {
            $project->update([
                'author_name' => $newName,
                'author_email' => $newEmail,
                'author_phone' => $newPhone,
            ]);

            // Sinkronkan nama penulis ke Katalog Buku apabila buku sudah terbit
            Book::where('project_id', $project->id)
                ->orWhere('slug', $project->slug)
                ->update(['author_name' => $newName]);

            // Sinkronkan nama & email penulis ke catatan Royalti terkait proyek ini
            RoyaltyRecord::where('project_id', $project->id)->update([
                'author_name' => $newName,
                'author_email' => $newEmail,
            ]);

            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'UPDATE_PENULIS',
                'message' => "Identitas penulis diperbarui dari \"{$oldName}\" menjadi \"{$newName}\".",
            ]);
        });

        return back()->with('success', "Nama penulis berhasil diperbarui menjadi \"{$newName}\". Jika desain sampul atau tata letak sudah dibuat sebelumnya, silakan proses ulang agar nama terbaru tampil di sampul & halaman hak cipta.");
    }

    public function updateProjectMetadata(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'author_email' => 'nullable|email|max:160',
            'author_phone' => 'nullable|string|max:40',
            'book_size' => 'required|string|max:60',
            'custom_book_size' => 'required_if:book_size,custom|nullable|string|max:60',
            'publishing_type' => 'required|in:ISBN,QRCBN,ISBN & QRCBN',
            'package_id' => 'nullable|exists:publishing_packages,id',
        ]);

        $newTitle = trim($data['title']);
        $newName = trim($data['author_name']);
        $newEmail = isset($data['author_email']) && trim($data['author_email']) !== ''
            ? strtolower(trim($data['author_email']))
            : $project->author_email;
        $newPhone = isset($data['author_phone']) && trim($data['author_phone']) !== ''
            ? trim($data['author_phone'])
            : $project->author_phone;
        $resolvedSize = strtolower(trim($data['book_size'])) === 'custom'
            ? trim((string) ($data['custom_book_size'] ?? $project->book_size))
            : trim($data['book_size']);

        DB::transaction(function () use ($project, $data, $newTitle, $newName, $newEmail, $newPhone, $resolvedSize) {
            $update = [
                'title' => $newTitle,
                'author_name' => $newName,
                'author_email' => $newEmail,
                'author_phone' => $newPhone,
                'book_size' => $resolvedSize,
                'publishing_type' => $data['publishing_type'],
            ];
            if (!empty($data['package_id'])) {
                $update['package_id'] = (int) $data['package_id'];
            }
            $project->update($update);

            Book::where('project_id', $project->id)
                ->orWhere('slug', $project->slug)
                ->update([
                    'title' => $newTitle,
                    'author_name' => $newName,
                    'book_size' => $project->displayBookSize(),
                    'publishing_type' => $data['publishing_type'],
                ]);

            RoyaltyRecord::where('project_id', $project->id)->update([
                'book_title' => $newTitle,
                'author_name' => $newName,
                'author_email' => $newEmail,
            ]);

            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'UPDATE_METADATA',
                'message' => "Metadata proyek diperbarui — Judul: \"{$newTitle}\", Penulis: \"{$newName}\", Ukuran: {$project->displayBookSize()}, Legalitas: {$data['publishing_type']}.",
            ]);
        });

        return back()->with('success', "Metadata proyek \"{$newTitle}\" berhasil diperbarui dan disinkronkan ke katalog & royalti.");
    }

    public function retryProductionJob(ProductionJob $job)
    {
        $job->update([
            'status' => 'queued',
            'started_at' => null,
            'completed_at' => null,
            'result_message' => 'Dimasukkan ulang ke antrean oleh ' . Auth::user()->name,
        ]);

        return redirect()->to(route('admin.dashboard') . '#dashboard')
            ->with('success', "Job #{$job->id} ({$job->job_type}) berhasil dimasukkan ulang ke antrean Studio Bridge.");
    }

    public function cancelProductionJob(ProductionJob $job)
    {
        $job->update([
            'status' => 'failed',
            'completed_at' => now(),
            'result_message' => 'Dibatalkan manual oleh ' . Auth::user()->name,
        ]);

        return redirect()->to(route('admin.dashboard') . '#dashboard')
            ->with('success', "Job #{$job->id} ({$job->job_type}) dibatalkan dari antrean.");
    }

    public function updateOperational(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'status' => 'required|string|max:40',
            'editor_assigned' => 'nullable|string|max:120',
            'designer_assigned' => 'nullable|string|max:120',
            'vendor_name' => 'nullable|string|max:120',
            'current_stage_deadline' => 'nullable|date',
            'publishing_fee_status' => 'nullable|in:Unpaid,PendingVerification,Verified',
            'author_print_order_status' => 'nullable|in:None,PendingPayment,PendingVerification,Paid,Printing,Shipped',
            'author_print_price_per_copy' => 'nullable|integer|min:5000',
            'tracking_resi' => 'nullable|string|max:120',
            'shopee_link' => 'nullable|url|max:300',
            'tokopedia_link' => 'nullable|url|max:300',
            'notes' => 'nullable|string|max:2000',
        ]);

        $updates = array_filter($data, fn ($v) => $v !== null);

        if (($updates['publishing_fee_status'] ?? null) === 'Verified' && !$project->publishing_fee_verified_at) {
            $updates['publishing_fee_verified_at'] = now();
            $updates['publishing_fee_rejection_reason'] = null;
        }
        if (in_array($updates['author_print_order_status'] ?? null, ['Paid', 'Printing', 'Shipped'], true) && !$project->author_print_order_paid_at) {
            $updates['author_print_order_paid_at'] = now();
            $updates['author_print_order_rejection_reason'] = null;
        }

        $project->update($updates);

        // Sinkronkan tautan marketplace ke Katalog Buku apabila buku sudah terbit
        if (array_key_exists('shopee_link', $updates) || array_key_exists('tokopedia_link', $updates)) {
            Book::where('project_id', $project->id)
                ->orWhere('slug', $project->slug)
                ->update(array_filter([
                    'shopee_url' => $updates['shopee_link'] ?? null,
                    'tokopedia_url' => $updates['tokopedia_link'] ?? null,
                ], fn ($v) => $v !== null));
        }

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'UPDATE_OPERASIONAL',
            'message' => "Status diperbarui ke \"{$project->statusLabel()}\" | Deadline: " . ($project->current_stage_deadline?->format('d M Y') ?? '-'),
        ]);

        return back()->with('success', 'Data operasional, SLA & distribusi proyek berhasil diperbarui.');
    }

    public function verifyProjectPayment(Request $request, ManuscriptProject $project)
    {
        $kind = $request->input('kind', 'fee');
        if ($kind === 'print') {
            DB::transaction(function () use ($project) {
                $now = now();
                $project->update([
                    'author_print_order_status' => 'Paid',
                    'author_print_order_paid_at' => $project->author_print_order_paid_at ?: $now,
                    'author_print_order_rejection_reason' => null,
                ]);
                $latestOrder = $project->printOrders()->first();
                if ($latestOrder && !$latestOrder->isPaid()) {
                    $latestOrder->update([
                        'status' => 'Paid',
                        'paid_at' => $latestOrder->paid_at ?: $now,
                        'rejection_reason' => null,
                    ]);
                }
                ProjectLog::create([
                    'project_id' => $project->id,
                    'actor' => Auth::user()->name,
                    'action' => 'VERIFIKASI_ORDER_CETAK',
                    'message' => 'Pembayaran order cetak eksemplar tambahan penulis diverifikasi LUNAS.',
                ]);
            });
            return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Pembayaran order cetak \"{$project->title}\" terverifikasi LUNAS.");
        }

        DB::transaction(function () use ($project) {
            $project->update([
                'publishing_fee_status' => 'Verified',
                'publishing_fee_verified_at' => $project->publishing_fee_verified_at ?: now(),
                'publishing_fee_rejection_reason' => null,
            ]);
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'VERIFIKASI_BIAYA_PAKET',
                'message' => 'Pembayaran biaya paket penerbitan diverifikasi LUNAS oleh Tim Keuangan.',
            ]);
        });
        AuthorNotificationService::notifyMilestone(
            $project,
            'Pembayaran Paket Penerbitan Terverifikasi',
            'Pembayaran biaya paket penerbitan Anda telah diverifikasi LUNAS oleh Tim Keuangan. Terima kasih!'
        );
        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Pembayaran paket penerbitan \"{$project->title}\" terverifikasi LUNAS.");
    }

    public function rejectProjectPayment(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'kind' => 'required|in:fee,print',
            'reason' => 'required|string|max:500',
        ]);

        DB::transaction(function () use ($project, $data) {
            if ($data['kind'] === 'print') {
                $project->update([
                    'author_print_order_status' => 'PendingPayment',
                    'author_print_order_rejection_reason' => $data['reason'],
                ]);
                $latestOrder = $project->printOrders()->first();
                if ($latestOrder) {
                    $latestOrder->update([
                        'status' => 'Rejected',
                        'rejection_reason' => $data['reason'],
                    ]);
                }
                $label = 'Order Cetak Tambahan';
            } else {
                $project->update([
                    'publishing_fee_status' => 'Unpaid',
                    'publishing_fee_rejection_reason' => $data['reason'],
                ]);
                $label = 'Biaya Paket Penerbitan';
            }

            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'TOLAK_BUKTI_BAYAR',
                'message' => "Bukti transfer {$label} ditolak: \"{$data['reason']}\". Penulis diminta mengunggah ulang bukti yang valid.",
            ]);

            ProjectMessage::create([
                'project_id' => $project->id,
                'user_id' => Auth::id(),
                'sender_role' => 'admin',
                'sender_name' => Auth::user()->name,
                'message' => "[Verifikasi Pembayaran — {$label}] Mohon maaf, bukti transfer belum dapat diverifikasi: {$data['reason']}. Silakan unggah ulang bukti transfer yang sesuai di tab Tagihan & Royalti.",
                'read_by_admin_at' => now(),
            ]);
        });

        return back()->with('success', 'Bukti transfer ditolak beserta alasan dan notifikasi pesan telah dikirim ke penulis.');
    }

    public function verifyPrintOrder(AuthorPrintOrder $printOrder)
    {
        DB::transaction(function () use ($printOrder) {
            $now = now();
            $printOrder->update([
                'status' => 'Paid',
                'paid_at' => $printOrder->paid_at ?: $now,
                'rejection_reason' => null,
            ]);
            if ($printOrder->project) {
                $printOrder->project->update([
                    'author_print_order_status' => 'Paid',
                    'author_print_order_paid_at' => $now,
                    'author_print_order_rejection_reason' => null,
                ]);
                ProjectLog::create([
                    'project_id' => $printOrder->project->id,
                    'actor' => Auth::user()->name,
                    'action' => 'VERIFIKASI_ORDER_CETAK',
                    'message' => "Pembayaran order cetak {$printOrder->order_number} ({$printOrder->copies} eks) diverifikasi LUNAS.",
                ]);
            }
        });

        return back()->with('success', "Order cetak {$printOrder->order_number} berhasil diverifikasi LUNAS.");
    }

    public function rejectPrintOrder(Request $request, AuthorPrintOrder $printOrder)
    {
        $data = $request->validate(['reason' => 'required|string|max:500']);
        DB::transaction(function () use ($printOrder, $data) {
            $printOrder->update([
                'status' => 'Rejected',
                'rejection_reason' => $data['reason'],
            ]);
            if ($printOrder->project) {
                $printOrder->project->update([
                    'author_print_order_status' => 'PendingPayment',
                    'author_print_order_rejection_reason' => $data['reason'],
                ]);
                ProjectMessage::create([
                    'project_id' => $printOrder->project->id,
                    'user_id' => Auth::id(),
                    'sender_role' => 'admin',
                    'sender_name' => Auth::user()->name,
                    'message' => "[Order Cetak {$printOrder->order_number}] Bukti transfer belum dapat diverifikasi: {$data['reason']}.",
                    'read_by_admin_at' => now(),
                ]);
            }
        });

        return back()->with('success', "Order cetak {$printOrder->order_number} ditolak dan catatan telah dikirim ke penulis.");
    }

    public function injectIsbn(Request $request, ManuscriptProject $project, FaqihAgentService $agent)
    {
        $data = $request->validate([
            'type' => 'required|in:ISBN,QRCBN,ISBN & QRCBN',
            'code' => 'required|string|max:50',
            'back_blurb' => 'nullable|string|max:3000',
            'skip_rebuild' => 'nullable|boolean',
        ]);

        $code = trim($data['code']);
        $backBlurb = trim((string) ($data['back_blurb'] ?? ''));
        if ($backBlurb !== '') {
            $project->update(['synopsis' => $backBlurb]);
            Book::where('project_id', $project->id)
                ->orWhere('slug', $project->slug)
                ->update(['synopsis' => $backBlurb]);
        }
        $hasManuscript = (bool) ($project->manuscript_docx_path && file_exists($project->manuscript_docx_path));
        $hasReadyPdf = (bool) ($project->clean_pdf_path && file_exists($project->clean_pdf_path));

        // Untuk buku sudah jadi (PDF final) atau saat opsi simpan kode langsung dicentang: simpan tanpa rebuild layout Word
        if ($request->boolean('skip_rebuild') || ($hasReadyPdf && !$hasManuscript)) {
            $project->update([
                'publishing_type' => $data['type'],
                'isbn_code' => $code,
                'status' => 'SIAP_CETAK',
            ]);

            Book::where('project_id', $project->id)
                ->orWhere('slug', $project->slug)
                ->update([
                    'publishing_type' => $data['type'],
                    'isbn' => $code,
                ]);

            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'ISBN_TERBIT',
                'message' => "{$data['type']} {$code} berhasil dicatat langsung pada proyek (tanpa rebuild layout). Status diperbarui menjadi Siap Cetak.",
            ]);

            AuthorNotificationService::notifyMilestone(
                $project,
                "{$data['type']} Resmi Terbit",
                "Selamat! Nomor {$data['type']} buku Anda telah terbit: {$code}. Status proyek kini Siap Cetak."
            );

            return back()->with('success', "{$data['type']} {$code} berhasil disimpan! Status proyek diperbarui ke Siap Cetak & disinkronkan ke katalog.");
        }

        try {
            $agent->injectIsbn($project, $data['type'], $code);
            return back()->with('success', "{$data['type']} {$code} berhasil dipasang pada Halaman Hak Cipta (DOCX+PDF) & Barcode Sampul Belakang!");
        } catch (\Throwable $e) {
            return back()->with('error', 'Gagal memasang kode ISBN: ' . $e->getMessage());
        }
    }

    public function rebuildFullwrapCover(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'back_blurb' => 'required|string|min:20|max:3000',
            'isbn_code' => 'nullable|string|max:50',
        ]);

        $blurb = trim($data['back_blurb']);
        $updates = ['synopsis' => $blurb];
        if (!empty($data['isbn_code'])) {
            $updates['isbn_code'] = trim($data['isbn_code']);
        }
        $project->update($updates);

        Book::where('project_id', $project->id)
            ->orWhere('slug', $project->slug)
            ->update(['synopsis' => $blurb]);

        ProductionJob::create([
            'project_id' => $project->id,
            'job_type' => 'rebuild_fullwrap',
            'status' => 'queued',
            'payload' => [
                'back_blurb' => $blurb,
                'isbn_code' => $project->fresh()->isbn_code,
                'requested_by' => Auth::user()->name,
            ],
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'ANTREAN_SAMPUL_BELAKANG',
            'message' => 'Blurb / sinopsis sampul belakang disimpan dan permintaan render Sampul Belakang Full-Wrap telah dikirim ke Tim Desain & Pracetak.',
        ]);

        return back()->with('success', 'Blurb / sinopsis sampul belakang berhasil disimpan dan tugas render Sampul Belakang Full-Wrap telah dikirim ke antrean Tim Pracetak.');
    }

    public function publishToCatalog(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'price' => 'required|integer|min:10000',
            'discount_price' => 'nullable|integer|min:10000',
            'category' => 'required|string|max:80',
            'page_count' => 'nullable|integer|min:1',
            'book_size' => 'nullable|string|max:60',
            'paper_type' => 'nullable|string|max:120',
            'cover_type' => 'nullable|string|max:120',
            'synopsis' => 'nullable|string|max:5000',
        ]);

        $approvedProposal = $project->proposals()->where('is_approved', true)->first();
        $srcCover = ($approvedProposal && $approvedProposal->mockup_path && file_exists($approvedProposal->mockup_path))
            ? $approvedProposal->mockup_path
            : $project->approved_cover_front_path;

        $coverUrl = '/covers/sujud-yang-menuntun.jpg';
        if ($srcCover && file_exists($srcCover)) {
            $coversDir = public_path('covers');
            if (!is_dir($coversDir)) mkdir($coversDir, 0755, true);
            $destName = $project->slug . '.png';
            copy($srcCover, $coversDir . DIRECTORY_SEPARATOR . $destName);
            $coverUrl = '/covers/' . $destName;
        }

        $resolvedBookSize = trim((string) ($data['book_size'] ?? '')) ?: $project->displayBookSize();
        $resolvedPaperType = trim((string) ($data['paper_type'] ?? '')) ?: 'Bookpaper Premium 55gr';
        $resolvedCoverType = trim((string) ($data['cover_type'] ?? '')) ?: 'Softcover Doff';
        $resolvedPages = !empty($data['page_count'])
            ? (int) $data['page_count']
            : ($project->actual_pages ?: $project->estimated_pages);
        $resolvedDiscount = array_key_exists('discount_price', $data) && $data['discount_price'] !== null
            ? (int) $data['discount_price']
            : max(15000, $data['price'] - 10000);
        $resolvedSynopsis = trim((string) ($data['synopsis'] ?? ''))
            ?: ($project->notes ?: "Buku terbitan resmi CV. Faqih Karya Publishing karya {$project->author_name}.");

        Book::updateOrCreate(['slug' => $project->slug], [
            'project_id' => $project->id,
            'user_id' => $project->user_id,
            'title' => $project->title,
            'author_name' => $project->author_name,
            'cover_image' => $coverUrl,
            'isbn' => $project->isbn_code ?: 'Sementara Proses',
            'publishing_type' => $project->publishing_type,
            'book_size' => $resolvedBookSize,
            'paper_type' => $resolvedPaperType,
            'cover_type' => $resolvedCoverType,
            'page_count' => $resolvedPages,
            'publish_year' => (int) $project->publish_year,
            'price' => $data['price'],
            'discount_price' => $resolvedDiscount,
            'category' => $data['category'],
            'synopsis' => $resolvedSynopsis,
            'shopee_url' => $project->shopee_link,
            'tokopedia_url' => $project->tokopedia_link,
            'whatsapp_buy_url' => 'https://wa.me/' . config('faqih.whatsapp') . '?text=' . urlencode("Halo Faqih Publishing, saya ingin memesan buku \"{$project->title}\""),
            'is_new_release' => true,
        ]);

        $projPatch = ['status' => 'TERBIT'];
        if (!empty($data['page_count'])) $projPatch['actual_pages'] = (int) $data['page_count'];
        $project->update($projPatch);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'RILIS_KATALOG',
            'message' => "Buku \"{$project->title}\" resmi dirilis ke Katalog Online Faqih Publishing!",
        ]);

        AuthorNotificationService::notifyMilestone(
            $project,
            'Buku Resmi Terbit di Katalog Online',
            "Selamat! Buku \"{$project->title}\" kini resmi tayang di Katalog Online Faqih Publishing: " . route('book.detail', $project->slug)
        );

        return back()->with('success', 'Buku resmi diterbitkan ke Katalog Publik dengan Mockup 3D Katalog!');
    }

    // === MODUL 5: PAKET & TARIF (KHUSUS SUPER ADMIN) ===
    public function storePackage(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'tagline' => 'required|string|max:300',
            'price' => 'required|integer|min:100000',
            'original_price' => 'nullable|integer|min:100000',
            'included_copies' => 'required|integer|min:0',
            'turnaround_time' => 'required|string|max:80',
            'royalty_percentage' => 'required|string|max:120',
            'target_author' => 'nullable|string|max:200',
            'allows_cover_revision' => 'nullable|boolean',
            'max_cover_revisions' => 'required|integer|min:0|max:99',
            'features_text' => 'required|string',
        ]);

        $features = array_values(array_filter(array_map('trim', preg_split('/\r?\n/', $data['features_text']))));
        $slug = Str::slug($data['name']);
        if (PublishingPackage::where('slug', $slug)->exists()) $slug .= '-' . time();

        PublishingPackage::create([
            'slug' => $slug,
            'name' => $data['name'],
            'tagline' => $data['tagline'],
            'price' => $data['price'],
            'original_price' => $data['original_price'] ?? null,
            'included_copies' => $data['included_copies'],
            'turnaround_time' => $data['turnaround_time'],
            'royalty_percentage' => $data['royalty_percentage'],
            'target_author' => $data['target_author'] ?? 'Penulis Umum',
            'allows_cover_revision' => $request->boolean('allows_cover_revision'),
            'max_cover_revisions' => $data['max_cover_revisions'],
            'cover_options_count' => $request->boolean('allows_cover_revision') ? 3 : 1,
            'features' => $features,
            'sort_order' => PublishingPackage::count() + 1,
        ]);

        return redirect()->to(route('admin.dashboard') . '#packages')->with('success', 'Paket penerbitan baru berhasil ditambahkan.');
    }

    public function updatePackageRule(Request $request, PublishingPackage $package)
    {
        $data = $request->validate([
            'name' => 'nullable|string|max:120',
            'tagline' => 'nullable|string|max:300',
            'price' => 'required|integer|min:100000',
            'original_price' => 'nullable|integer|min:100000',
            'included_copies' => 'nullable|integer|min:0',
            'turnaround_time' => 'nullable|string|max:80',
            'royalty_percentage' => 'nullable|string|max:120',
            'allows_cover_revision' => 'nullable|boolean',
            'max_cover_revisions' => 'required|integer|min:0|max:99',
            'features_text' => 'nullable|string',
        ]);

        $update = [
            'price' => $data['price'],
            'allows_cover_revision' => $request->boolean('allows_cover_revision'),
            'max_cover_revisions' => $data['max_cover_revisions'],
            'popular' => $request->boolean('popular', $package->popular),
        ];
        foreach (['name', 'tagline', 'original_price', 'included_copies', 'turnaround_time', 'royalty_percentage'] as $f) {
            if ($request->filled($f)) $update[$f] = $data[$f];
        }
        if ($request->filled('features_text')) {
            $update['features'] = array_values(array_filter(array_map('trim', preg_split('/\r?\n/', $data['features_text']))));
        }

        $package->update($update);
        return redirect()->to(route('admin.dashboard') . '#packages')->with('success', "Pengaturan {$package->name} berhasil diperbarui.");
    }

    public function deletePackage(PublishingPackage $package)
    {
        $package->delete();
        return redirect()->to(route('admin.dashboard') . '#packages')->with('success', 'Paket penerbitan dihapus.');
    }

    // === MODUL 7: SALURAN JUAL ===
    public function updateBookChannels(Request $request, Book $book)
    {
        $data = $request->validate([
            'whatsapp_buy_url' => 'nullable|url|max:350',
            'shopee_url' => 'nullable|url|max:350',
            'tokopedia_url' => 'nullable|url|max:350',
            'google_play_url' => 'nullable|url|max:350',
        ]);
        $book->update($data);

        // Sinkronkan balik tautan marketplace ke proyek naskah asal bila terhubung
        if ($book->project_id) {
            ManuscriptProject::where('id', $book->project_id)->update([
                'shopee_link' => $data['shopee_url'] ?? $book->shopee_url,
                'tokopedia_link' => $data['tokopedia_url'] ?? $book->tokopedia_url,
            ]);
        }

        return redirect()->to(route('admin.dashboard') . '#marketplace')->with('success', "Tautan saluran penjualan untuk \"{$book->title}\" berhasil diperbarui.");
    }

    // === MODUL 8: MANAJEMEN KATALOG BUKU (LENGKAP + SALURAN JUAL) ===
    public function storeBook(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'category' => 'required|string|max:80',
            'publishing_type' => 'nullable|in:ISBN,QRCBN,ISBN & QRCBN',
            'isbn' => 'nullable|string|max:60',
            'book_size' => 'required|string|max:60',
            'custom_book_size' => 'required_if:book_size,custom|nullable|string|max:60',
            'paper_type' => 'nullable|string|max:120',
            'cover_type' => 'nullable|string|max:120',
            'page_count' => 'required|integer|min:20',
            'publish_year' => 'nullable|integer|min:2000|max:2100',
            'price' => 'required|integer|min:10000',
            'discount_price' => 'nullable|integer|min:10000',
            'stock_count' => 'nullable|integer|min:0',
            'synopsis' => 'required|string',
            'whatsapp_buy_url' => 'nullable|url|max:350',
            'shopee_url' => 'nullable|url|max:350',
            'tokopedia_url' => 'nullable|url|max:350',
            'google_play_url' => 'nullable|url|max:350',
            'cover_file' => 'nullable|image|max:8192',
        ]);

        $slug = Str::slug($data['title']);
        if (Book::where('slug', $slug)->exists()) $slug .= '-' . time();
        $coverUrl = '/covers/sujud-yang-menuntun.jpg';
        if ($request->hasFile('cover_file')) {
            $coversDir = public_path('covers');
            if (!is_dir($coversDir)) mkdir($coversDir, 0755, true);
            $rawName = $slug . '_raw_' . time() . '.' . $request->file('cover_file')->getClientOriginalExtension();
            $rawPath = $coversDir . DIRECTORY_SEPARATOR . $rawName;
            $request->file('cover_file')->move($coversDir, $rawName);

            $studioName = $slug . '_studio_' . time() . '.jpg';
            $studioPath = $coversDir . DIRECTORY_SEPARATOR . $studioName;
            if (BookCarouselGeneratorService::renderStudioBookMockup($rawPath, $studioPath)) {
                $coverUrl = '/covers/' . $studioName;
            } else {
                $coverUrl = '/covers/' . $rawName;
            }
        }

        $cms = CmsConfigService::all();
        $defaultWa = 'https://wa.me/' . ($cms['whatsappNumber'] ?? config('faqih.whatsapp')) . '?text=' . urlencode("Halo Faqih Publishing, saya ingin memesan buku \"{$data['title']}\"");

        $resolvedBookSize = strtolower(trim($data['book_size'])) === 'custom'
            ? trim((string) ($data['custom_book_size'] ?? '14,8 x 21 cm (A5)'))
            : trim($data['book_size']);

        Book::create([
            'slug' => $slug,
            'title' => $data['title'],
            'author_name' => $data['author_name'],
            'category' => $data['category'],
            'publishing_type' => $data['publishing_type'] ?? 'ISBN',
            'isbn' => ($data['isbn'] ?? null) ?: 'Sementara Proses',
            'book_size' => $resolvedBookSize,
            'paper_type' => trim((string) ($data['paper_type'] ?? '')) ?: 'Bookpaper Premium 55gr',
            'cover_type' => trim((string) ($data['cover_type'] ?? '')) ?: 'Softcover Doff',
            'page_count' => $data['page_count'],
            'publish_year' => $data['publish_year'] ?? (int) date('Y'),
            'price' => $data['price'],
            'discount_price' => $data['discount_price'] ?? null,
            'stock_count' => $data['stock_count'] ?? 25,
            'is_best_seller' => $request->boolean('is_best_seller'),
            'is_new_release' => $request->boolean('is_new_release', true),
            'direct_buy_available' => $request->boolean('direct_buy_available', true),
            'synopsis' => $data['synopsis'],
            'shopee_url' => $data['shopee_url'] ?? null,
            'tokopedia_url' => $data['tokopedia_url'] ?? null,
            'google_play_url' => $data['google_play_url'] ?? null,
            'cover_image' => $coverUrl,
            'whatsapp_buy_url' => ($data['whatsapp_buy_url'] ?? null) ?: $defaultWa,
        ]);

        return redirect()->to(route('admin.dashboard') . '#books')->with('success', 'Buku baru beserta saluran jualnya berhasil ditambahkan ke Katalog Publik.');
    }

    public function updateBook(Request $request, Book $book)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'category' => 'required|string|max:80',
            'publishing_type' => 'nullable|in:ISBN,QRCBN,ISBN & QRCBN',
            'isbn' => 'nullable|string|max:60',
            'book_size' => 'nullable|string|max:60',
            'custom_book_size' => 'required_if:book_size,custom|nullable|string|max:60',
            'paper_type' => 'nullable|string|max:120',
            'cover_type' => 'nullable|string|max:120',
            'page_count' => 'nullable|integer|min:1',
            'publish_year' => 'nullable|integer|min:2000|max:2100',
            'price' => 'required|integer|min:10000',
            'discount_price' => 'nullable|integer|min:10000',
            'stock_count' => 'nullable|integer|min:0',
            'synopsis' => 'nullable|string',
            'whatsapp_buy_url' => 'nullable|url|max:350',
            'shopee_url' => 'nullable|url|max:350',
            'tokopedia_url' => 'nullable|url|max:350',
            'google_play_url' => 'nullable|url|max:350',
            'cover_file' => 'nullable|image|max:8192',
        ]);

        $resolvedUpdateSize = $book->book_size;
        if (!empty($data['book_size'])) {
            $resolvedUpdateSize = strtolower(trim($data['book_size'])) === 'custom'
                ? (trim((string) ($data['custom_book_size'] ?? '')) ?: $book->book_size)
                : trim($data['book_size']);
        }

        $update = [
            'title' => $data['title'],
            'author_name' => $data['author_name'],
            'category' => $data['category'],
            'publishing_type' => $data['publishing_type'] ?? $book->publishing_type,
            'isbn' => ($data['isbn'] ?? null) ?: $book->isbn,
            'book_size' => $resolvedUpdateSize,
            'paper_type' => trim((string) ($data['paper_type'] ?? '')) ?: $book->paper_type,
            'cover_type' => trim((string) ($data['cover_type'] ?? '')) ?: $book->cover_type,
            'page_count' => $data['page_count'] ?? $book->page_count,
            'publish_year' => $data['publish_year'] ?? $book->publish_year,
            'price' => $data['price'],
            'discount_price' => $data['discount_price'] ?? null,
            'stock_count' => $data['stock_count'] ?? $book->stock_count,
            'synopsis' => array_key_exists('synopsis', $data) && $data['synopsis'] !== null ? $data['synopsis'] : $book->synopsis,
            'whatsapp_buy_url' => $data['whatsapp_buy_url'] ?? $book->whatsapp_buy_url,
            'shopee_url' => $data['shopee_url'] ?? $book->shopee_url,
            'tokopedia_url' => $data['tokopedia_url'] ?? $book->tokopedia_url,
            'google_play_url' => $data['google_play_url'] ?? $book->google_play_url,
            'is_best_seller' => $request->boolean('is_best_seller'),
            'direct_buy_available' => $request->boolean('direct_buy_available', true),
        ];
        if ($request->hasFile('cover_file')) {
            $coversDir = public_path('covers');
            if (!is_dir($coversDir)) mkdir($coversDir, 0755, true);
            $rawName = $book->slug . '_raw_' . time() . '.' . $request->file('cover_file')->getClientOriginalExtension();
            $rawPath = $coversDir . DIRECTORY_SEPARATOR . $rawName;
            $request->file('cover_file')->move($coversDir, $rawName);

            $studioName = $book->slug . '_studio_' . time() . '.jpg';
            $studioPath = $coversDir . DIRECTORY_SEPARATOR . $studioName;
            if (BookCarouselGeneratorService::renderStudioBookMockup($rawPath, $studioPath)) {
                $update['cover_image'] = '/covers/' . $studioName;
            } else {
                $update['cover_image'] = '/covers/' . $rawName;
            }
        }
        $book->update($update);
        return redirect()->to(route('admin.dashboard') . '#books')->with('success', "Data buku \"{$book->title}\" & saluran jual berhasil diperbarui.");
    }

    public function deleteBook(Book $book)
    {
        $cover = (string) $book->cover_image;
        if (str_starts_with($cover, '/covers/') && $cover !== '/covers/sujud-yang-menuntun.jpg') {
            $stillUsed = Book::where('id', '!=', $book->id)->where('cover_image', $cover)->exists();
            $cand = public_path(ltrim($cover, '/'));
            $coversRoot = realpath(public_path('covers')) ?: '';
            if (!$stillUsed && file_exists($cand) && $coversRoot !== '' && str_starts_with((string) realpath($cand), $coversRoot)) {
                @unlink($cand);
            }
        }
        $book->delete();
        return redirect()->to(route('admin.dashboard') . '#books')->with('success', 'Buku dihapus dari Katalog.');
    }

    // === MODUL 9: KEUANGAN, ROYALTI & INVOICE MANUAL ===
    public function storeRoyalty(Request $request)
    {
        $data = $request->validate([
            'project_id' => 'nullable|exists:manuscript_projects,id',
            'book_title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'author_email' => 'nullable|email|max:160',
            'channel' => 'required|string|max:60',
            'copies_sold' => 'required|integer|min:1',
            'unit_price' => 'required|integer|min:1000',
            'royalty_percent' => 'required|numeric|min:1|max:100',
            'bank_account_details' => 'nullable|string|max:200',
        ]);

        // Otomatis tautkan ke proyek & email penulis apabila belum diisi
        $linkedProject = !empty($data['project_id'])
            ? ManuscriptProject::with('user')->find($data['project_id'])
            : ManuscriptProject::with('user')
                ->whereRaw('LOWER(title) = ?', [strtolower(trim($data['book_title']))])
                ->first();

        $authorEmail = $data['author_email'] ?? $linkedProject?->author_email;
        $bankDetails = $data['bank_account_details'] ?? $linkedProject?->user?->bank_account_details;

        $gross = $data['copies_sold'] * $data['unit_price'];
        $royalty = (int) round($gross * ($data['royalty_percent'] / 100));
        $net = max(0, $gross - $royalty);

        RoyaltyRecord::create([
            'project_id' => $linkedProject?->id,
            'book_title' => $data['book_title'],
            'author_name' => $data['author_name'],
            'author_email' => $authorEmail,
            'channel' => $data['channel'],
            'copies_sold' => $data['copies_sold'],
            'unit_price' => $data['unit_price'],
            'gross_revenue' => $gross,
            'author_royalty_amount' => $royalty,
            'publisher_net_profit' => $net,
            'payout_status' => 'Pending',
            'bank_account_details' => $bankDetails,
        ]);

        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', 'Catatan penjualan & royalti penulis berhasil disimpan.');
    }

    public function markRoyaltyPaid(RoyaltyRecord $royalty)
    {
        $royalty->update([
            'payout_status' => 'Paid',
            'payout_date' => now()->toDateString(),
        ]);
        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', 'Status pencairan royalti diperbarui menjadi LUNAS (Paid).');
    }

    public function updateRoyalty(Request $request, RoyaltyRecord $royalty)
    {
        $data = $request->validate([
            'book_title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'author_email' => 'nullable|email|max:160',
            'channel' => 'required|string|max:60',
            'copies_sold' => 'required|integer|min:1',
            'unit_price' => 'required|integer|min:1000',
            'royalty_percent' => 'required|numeric|min:1|max:100',
            'payout_status' => 'required|in:Pending,Paid',
            'bank_account_details' => 'nullable|string|max:200',
        ]);

        $gross = $data['copies_sold'] * $data['unit_price'];
        $royaltyAmt = (int) round($gross * ($data['royalty_percent'] / 100));
        $net = max(0, $gross - $royaltyAmt);

        $royalty->update([
            'book_title' => $data['book_title'],
            'author_name' => $data['author_name'],
            'author_email' => $data['author_email'] ?? null,
            'channel' => $data['channel'],
            'copies_sold' => $data['copies_sold'],
            'unit_price' => $data['unit_price'],
            'gross_revenue' => $gross,
            'author_royalty_amount' => $royaltyAmt,
            'publisher_net_profit' => $net,
            'payout_status' => $data['payout_status'],
            'payout_date' => $data['payout_status'] === 'Paid' ? ($royalty->payout_date ?: now()->toDateString()) : null,
            'bank_account_details' => $data['bank_account_details'] ?? null,
        ]);

        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', 'Catatan penjualan & royalti berhasil diperbarui.');
    }

    public function deleteRoyalty(RoyaltyRecord $royalty)
    {
        $royalty->delete();
        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', 'Catatan penjualan & royalti dihapus.');
    }

    public function storeManualInvoice(Request $request)
    {
        $data = $request->validate([
            'project_id' => 'nullable|exists:manuscript_projects,id',
            'invoice_number' => 'nullable|string|max:80',
            'invoice_date' => 'nullable|string|max:40',
            'customer_name' => 'required|string|max:160',
            'customer_email' => 'nullable|email|max:160',
            'customer_phone' => 'nullable|string|max:40',
            'customer_address' => 'nullable|string|max:500',
            'book_title' => 'nullable|string|max:200',
            'payment_type' => 'required|string|max:60',
            'payment_status' => 'required|in:PENDING,LUNAS,VERIFIED',
            'payment_method' => 'nullable|string|max:120',
            'items_json' => 'nullable|string',
            'item_description' => 'nullable|string|max:250',
            'item_qty' => 'nullable|integer|min:1',
            'item_price' => 'nullable|integer|min:0',
            'discount' => 'nullable|integer|min:0',
            'notes' => 'nullable|string|max:800',
        ]);

        $items = [];
        if (!empty($data['items_json'])) {
            $parsed = json_decode($data['items_json'], true);
            if (is_array($parsed)) {
                foreach ($parsed as $row) {
                    $desc = trim((string) ($row['description'] ?? ''));
                    $qty = max(1, (int) ($row['quantity'] ?? 1));
                    $price = max(0, (int) ($row['unit_price'] ?? 0));
                    if ($desc !== '') {
                        $items[] = [
                            'description' => $desc,
                            'quantity' => $qty,
                            'unit_price' => $price,
                            'total' => $qty * $price,
                        ];
                    }
                }
            }
        }

        if (empty($items)) {
            $desc = trim((string) ($data['item_description'] ?? 'Biaya Layanan Penerbitan'));
            $qty = max(1, (int) ($data['item_qty'] ?? 1));
            $price = max(0, (int) ($data['item_price'] ?? 0));
            $items[] = [
                'description' => $desc,
                'quantity' => $qty,
                'unit_price' => $price,
                'total' => $qty * $price,
            ];
        }

        $subtotal = array_sum(array_column($items, 'total'));
        $discount = (int) ($data['discount'] ?? 0);
        $total = max(0, $subtotal - $discount);

        $invNum = trim((string) ($data['invoice_number'] ?? ''));
        if ($invNum === '' || ManualInvoice::where('invoice_number', $invNum)->exists()) {
            $invNum = 'INV-MANUAL/FKP/' . date('Y') . '/' . str_pad((string) rand(1000, 9999), 4, '0', STR_PAD_LEFT);
        }

        $invDate = $data['invoice_date'] ?? now()->toDateString();
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $invDate)) {
            $invDate = \Carbon\Carbon::parse($invDate)->format('d F Y');
        }

        $linkedProject = !empty($data['project_id']) ? ManuscriptProject::find($data['project_id']) : null;
        $linkedUserId = $linkedProject?->user_id;
        if (!$linkedUserId && !empty($data['customer_email'])) {
            $linkedUserId = User::where('email', strtolower(trim($data['customer_email'])))->value('id');
        }
        $isPaidNow = FinanceLedgerService::isInvoicePaid($data['payment_status']);

        $invoice = DB::transaction(function () use ($linkedProject, $linkedUserId, $invNum, $invDate, $data, $items, $subtotal, $discount, $total, $isPaidNow) {
            $invoice = ManualInvoice::create([
                'project_id' => $linkedProject?->id,
                'user_id' => $linkedUserId,
                'invoice_number' => $invNum,
                'invoice_date' => $invDate,
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'] ?? $linkedProject?->author_email,
                'customer_phone' => $data['customer_phone'] ?? $linkedProject?->author_phone,
                'customer_address' => $data['customer_address'] ?? null,
                'payment_method' => ($data['payment_method'] ?? null) ?: 'Transfer Bank BCA',
                'payment_status' => $data['payment_status'],
                'paid_at' => $isPaidNow ? now() : null,
                'payment_type' => $data['payment_type'],
                'book_title' => $data['book_title'] ?? $linkedProject?->title,
                'items' => $items,
                'subtotal' => $subtotal,
                'discount' => $discount,
                'total_amount' => $total,
                'notes' => $data['notes'] ?? null,
            ]);

            if ($isPaidNow) {
                $this->syncManualInvoiceToProject($invoice);
            }

            return $invoice;
        });

        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Invoice resmi {$invoice->invoice_number} berhasil diterbitkan!");
    }

    public function updateManualInvoice(Request $request, ManualInvoice $invoice)
    {
        $data = $request->validate([
            'invoice_number' => 'required|string|max:80|unique:manual_invoices,invoice_number,' . $invoice->id,
            'invoice_date' => 'required|string|max:40',
            'customer_name' => 'required|string|max:160',
            'customer_email' => 'nullable|email|max:160',
            'customer_phone' => 'nullable|string|max:40',
            'customer_address' => 'nullable|string|max:500',
            'book_title' => 'nullable|string|max:200',
            'payment_type' => 'required|string|max:60',
            'payment_status' => 'required|in:PENDING,LUNAS,VERIFIED',
            'payment_method' => 'nullable|string|max:120',
            'items_json' => 'nullable|string',
            'discount' => 'nullable|integer|min:0',
            'notes' => 'nullable|string|max:800',
        ]);

        $items = $invoice->items ?? [];
        if (!empty($data['items_json'])) {
            $parsed = json_decode($data['items_json'], true);
            if (is_array($parsed) && count($parsed) > 0) {
                $clean = [];
                foreach ($parsed as $row) {
                    $desc = trim((string) ($row['description'] ?? ''));
                    $qty = max(1, (int) ($row['quantity'] ?? 1));
                    $price = max(0, (int) ($row['unit_price'] ?? 0));
                    if ($desc !== '') {
                        $clean[] = [
                            'description' => $desc,
                            'quantity' => $qty,
                            'unit_price' => $price,
                            'total' => $qty * $price,
                        ];
                    }
                }
                if (!empty($clean)) {
                    $items = $clean;
                }
            }
        }

        $subtotal = array_sum(array_column($items, 'total'));
        $discount = (int) ($data['discount'] ?? 0);
        $total = max(0, $subtotal - $discount);

        $invDate = $data['invoice_date'];
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $invDate)) {
            $invDate = \Carbon\Carbon::parse($invDate)->format('d F Y');
        }

        $isPaidNow = FinanceLedgerService::isInvoicePaid($data['payment_status']);

        DB::transaction(function () use ($invoice, $data, $invDate, $items, $subtotal, $discount, $total, $isPaidNow) {
            $invoice->update([
                'invoice_number' => trim($data['invoice_number']),
                'invoice_date' => $invDate,
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'] ?? null,
                'customer_phone' => $data['customer_phone'] ?? null,
                'customer_address' => $data['customer_address'] ?? null,
                'payment_method' => ($data['payment_method'] ?? null) ?: $invoice->payment_method,
                'payment_status' => $data['payment_status'],
                'paid_at' => $isPaidNow ? ($invoice->paid_at ?: now()) : null,
                'payment_type' => $data['payment_type'],
                'book_title' => $data['book_title'] ?? null,
                'items' => $items,
                'subtotal' => $subtotal,
                'discount' => $discount,
                'total_amount' => $total,
                'notes' => $data['notes'] ?? null,
            ]);

            // Sinkronkan status BookOrder bila invoice ini berasal dari pesanan website
            BookOrder::where('invoice_number', $invoice->invoice_number)->update([
                'payment_status' => $isPaidNow ? 'Paid' : 'Pending',
            ]);

            if ($isPaidNow) {
                $this->syncManualInvoiceToProject($invoice);
            }
        });

        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Invoice {$invoice->invoice_number} berhasil diperbarui!");
    }

    public function deleteManualInvoice(ManualInvoice $invoice)
    {
        $invoice->delete();
        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', 'Invoice manual berhasil dihapus.');
    }

    public function storeExpense(Request $request)
    {
        $data = $request->validate([
            'expense_date' => 'required|date',
            'category' => 'required|string|max:80',
            'description' => 'required|string|max:250',
            'amount' => 'required|integer|min:1000',
            'reference_number' => 'nullable|string|max:80',
            'payment_method' => 'nullable|string|max:80',
        ]);

        FinancialExpense::create([
            'expense_date' => $data['expense_date'],
            'category' => $data['category'],
            'description' => $data['description'],
            'amount' => $data['amount'],
            'reference_number' => $data['reference_number'] ?? ('EXP-' . date('Ymd-His')),
            'payment_method' => ($data['payment_method'] ?? null) ?: 'Transfer Bank',
            'recorded_by' => Auth::user()->name,
        ]);

        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', 'Pengeluaran operasional (OpEx) berhasil dicatat ke laporan keuangan.');
    }

    public function updateExpense(Request $request, FinancialExpense $expense)
    {
        $data = $request->validate([
            'expense_date' => 'required|date',
            'category' => 'required|string|max:80',
            'description' => 'required|string|max:250',
            'amount' => 'required|integer|min:1000',
            'reference_number' => 'nullable|string|max:80',
        ]);
        $expense->update($data);
        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', 'Catatan pengeluaran operasional diperbarui.');
    }

    public function deleteExpense(FinancialExpense $expense)
    {
        $expense->delete();
        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', 'Catatan pengeluaran operasional dihapus.');
    }

    public function markManualInvoicePaid(ManualInvoice $invoice)
    {
        DB::transaction(function () use ($invoice) {
            $invoice->update([
                'payment_status' => 'LUNAS',
                'paid_at' => $invoice->paid_at ?: now(),
            ]);

            $linkedOrder = BookOrder::where('invoice_number', $invoice->invoice_number)->first();
            if ($linkedOrder && $linkedOrder->payment_status !== 'Paid') {
                $this->verifyBookOrderPayment($linkedOrder);
            }

            $this->syncManualInvoiceToProject($invoice);
        });

        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Invoice {$invoice->invoice_number} ditandai LUNAS dan disinkronkan.");
    }

    protected function syncManualInvoiceToProject(ManualInvoice $invoice): void
    {
        if (!$invoice->project_id) {
            return;
        }
        $project = ManuscriptProject::find($invoice->project_id);
        if (!$project) {
            return;
        }

        $type = strtoupper(trim((string) $invoice->payment_type));
        $now = $invoice->paid_at ?: now();
        $updates = [];

        if (in_array($type, ['PUBLISHING_FEE', 'COMBINED'], true) && $project->publishing_fee_status !== 'Verified') {
            $updates['publishing_fee_status'] = 'Verified';
            $updates['publishing_fee_verified_at'] = $project->publishing_fee_verified_at ?: $now;
            $updates['publishing_fee_rejection_reason'] = null;
        }
        if (in_array($type, ['AUTHOR_PRINT_ORDER', 'COMBINED'], true) && !in_array($project->author_print_order_status, ['Paid', 'Printing', 'Shipped'], true)) {
            $updates['author_print_order_status'] = 'Paid';
            $updates['author_print_order_paid_at'] = $project->author_print_order_paid_at ?: $now;
            $updates['author_print_order_rejection_reason'] = null;
        }

        if (!empty($updates)) {
            $project->update($updates);
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'SINKRON_INVOICE_LUNAS',
                'message' => "Invoice {$invoice->invoice_number} dilunasi — status pembayaran proyek otomatis diperbarui.",
            ]);
        }
    }

    public function showManualInvoice(Request $request, ManualInvoice $invoice)
    {
        $cms = CmsConfigService::all();
        $isDownload = $request->boolean('download');
        $isEmbedded = $request->boolean('embed');
        $backUrl = route('admin.dashboard') . '#royalties';

        if ($isDownload) {
            $html = view('admin.invoice-print', compact('invoice', 'cms', 'isDownload', 'isEmbedded', 'backUrl'))->render();
            $safeNum = preg_replace('/[^A-Za-z0-9\-_]/', '_', $invoice->invoice_number);
            return response($html, 200, [
                'Content-Type' => 'text/html; charset=UTF-8',
                'Content-Disposition' => "attachment; filename=\"Invoice_{$safeNum}.html\"",
            ]);
        }

        return view('admin.invoice-print', compact('invoice', 'cms', 'isDownload', 'isEmbedded', 'backUrl'));
    }

    // === MODUL 10: ARTIKEL & BLOG ===
    public function storeArticle(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'category' => 'required|string|max:80',
            'author' => 'required|string|max:120',
            'author_role' => 'nullable|string|max:120',
            'read_time' => 'nullable|string|max:40',
            'excerpt' => 'required|string|max:500',
            'content' => 'required|string',
        ]);

        $slug = Str::slug($data['title']);
        if (Article::where('slug', $slug)->exists()) $slug .= '-' . time();

        Article::create([
            'slug' => $slug,
            'title' => $data['title'],
            'category' => $data['category'],
            'author' => $data['author'],
            'author_role' => ($data['author_role'] ?? null) ?: 'Tim Redaksi Faqih Publishing',
            'read_time' => ($data['read_time'] ?? null) ?: '4 Menit Baca',
            'excerpt' => $data['excerpt'],
            'content' => $data['content'],
            'published_at' => now(),
        ]);

        return redirect()->to(route('admin.dashboard') . '#articles')->with('success', 'Artikel baru berhasil dipublikasikan ke Blog Edukasi.');
    }

    public function updateArticle(Request $request, Article $article)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'category' => 'required|string|max:80',
            'author' => 'required|string|max:120',
            'read_time' => 'nullable|string|max:40',
            'excerpt' => 'required|string|max:500',
            'content' => 'required|string',
        ]);
        $article->update([
            'title' => $data['title'],
            'category' => $data['category'],
            'author' => $data['author'],
            'read_time' => ($data['read_time'] ?? null) ?: $article->read_time,
            'excerpt' => $data['excerpt'],
            'content' => $data['content'],
        ]);
        return redirect()->to(route('admin.dashboard') . '#articles')->with('success', "Artikel \"{$article->title}\" berhasil diperbarui.");
    }

    public function deleteArticle(Article $article)
    {
        $article->delete();
        return redirect()->to(route('admin.dashboard') . '#articles')->with('success', 'Artikel dihapus.');
    }

    // === MODUL 11: DATABASE, MIGRASI FIREBASE, EKSPOR & AKUN (KHUSUS SUPER ADMIN) ===
    public function runFirebaseMigration(Request $request)
    {
        $mode = $request->input('mode', 'file');
        $params = [];

        if ($mode === 'live') {
            $params['--live'] = true;
            if ($request->filled('project_id')) $params['--project-id'] = $request->input('project_id');
            if ($request->filled('database_id')) $params['--database-id'] = $request->input('database_id');
            if ($request->filled('token')) $params['--token'] = $request->input('token');
            if ($request->hasFile('service_account_json')) {
                $request->validate(['service_account_json' => 'file|mimes:json,txt|max:2048']);
                $dir = storage_path('app/firebase_imports');
                if (!is_dir($dir)) mkdir($dir, 0755, true);
                $saName = 'sa_' . time() . '.json';
                $request->file('service_account_json')->move($dir, $saName);
                $params['--service-account'] = $dir . DIRECTORY_SEPARATOR . $saName;
            }
        } else {
            $request->validate(['backup_json' => 'required|file|mimes:json,txt|max:20480']);
            $dir = storage_path('app/firebase_imports');
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            $fileName = 'firebase_import_' . time() . '.json';
            $request->file('backup_json')->move($dir, $fileName);
            $params['--file'] = $dir . DIRECTORY_SEPARATOR . $fileName;
        }

        Artisan::call('faqih:migrate-firebase', $params);
        $out = trim(Artisan::output());
        if (!empty($params['--service-account']) && file_exists($params['--service-account'])) {
            @unlink($params['--service-account']);
        }

        return redirect()->to(route('admin.dashboard') . '#settings')->with('success', "Migrasi Firebase selesai:\n" . $out);
    }

    public function exportBackupJson()
    {
        $payload = [
            'exported_at' => now()->toIso8601String(),
            'cms' => CmsConfigService::all(),
            'packages' => PublishingPackage::all(),
            'books' => Book::all(),
            'projects' => ManuscriptProject::with(['messages', 'logs', 'proposals'])->get(),
            'articles' => Article::all(),
            'royalties' => RoyaltyRecord::all(),
            'manual_invoices' => ManualInvoice::all(),
        ];

        $fileName = 'faqih_publishing_backup_' . date('Ymd_His') . '.json';
        return response()->streamDownload(function () use ($payload) {
            echo json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        }, $fileName, ['Content-Type' => 'application/json']);
    }

    public function exportRoyaltiesCsv()
    {
        $rows = RoyaltyRecord::latest()->get();
        $fileName = 'laporan_royalti_faqih_' . date('Ymd_His') . '.csv';
        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['ID', 'Judul Buku', 'Penulis', 'Email', 'Kanal', 'Qty', 'Harga Satuan', 'Omzet', 'Royalti Penulis', 'Laba Penerbit', 'Status', 'Tgl Bayar']);
            foreach ($rows as $r) {
                fputcsv($out, [
                    $r->id, $r->book_title, $r->author_name, $r->author_email, $r->channel,
                    $r->copies_sold, $r->unit_price, $r->gross_revenue, $r->author_royalty_amount,
                    $r->publisher_net_profit, $r->payout_status, $r->payout_date,
                ]);
            }
            fclose($out);
        }, $fileName, ['Content-Type' => 'text/csv']);
    }

    public function exportMonthlyMutationCsv(Request $request)
    {
        $finance = FinanceLedgerService::build(
            ManuscriptProject::with('package')->get(),
            RoyaltyRecord::all(),
            ManualInvoice::all(),
            BookOrder::all(),
            FinancialExpense::all(),
            AuthorPrintOrder::with('project')->get()
        );
        $month = (string) $request->query('month', $finance['default_month']);
        $mut = $finance['monthly_mutations'][$month] ?? reset($finance['monthly_mutations']);
        $fileName = 'mutasi_keuangan_' . ($mut['month_key'] ?? date('Y-m')) . '.csv';

        return response()->streamDownload(function () use ($mut) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Periode', $mut['month_label'] ?? '-']);
            fputcsv($out, ['Saldo Awal Bulan', $mut['opening_balance'] ?? 0]);
            fputcsv($out, ['Total Pemasukan', $mut['total_in'] ?? 0]);
            fputcsv($out, ['Total Pengeluaran', $mut['total_out'] ?? 0]);
            fputcsv($out, ['Saldo Akhir Bulan', $mut['closing_balance'] ?? 0]);
            fputcsv($out, []);
            fputcsv($out, ['Tanggal', 'Referensi', 'Sumber / Kategori', 'Pihak / Klien', 'Keterangan', 'Masuk (Rp)', 'Keluar (Rp)', 'Saldo Berjalan (Rp)']);
            foreach (($mut['entries'] ?? []) as $e) {
                fputcsv($out, [
                    $e['date'], $e['ref'], $e['source'], $e['party'], $e['description'],
                    $e['cash_in'], $e['cash_out'], $e['running_balance'],
                ]);
            }
            fclose($out);
        }, $fileName, ['Content-Type' => 'text/csv']);
    }

    public function storeUser(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:160',
            'email' => 'required|email|max:160|unique:users,email',
            'phone' => 'nullable|string|max:40',
            'address' => 'nullable|string|max:500',
            'role' => 'required|in:superadmin,admin,author',
            'password' => 'required|string|min:6|max:64',
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => strtolower(trim($data['email'])),
            'phone' => $data['phone'] ?? null,
            'address' => $data['address'] ?? null,
            'role' => $data['role'],
            'password' => Hash::make($data['password']),
        ]);

        return redirect()->to(route('admin.dashboard') . '#users')
            ->with('success', "Akun {$user->name} ({$user->email}) berhasil dibuat dengan peran {$user->roleLabel()}.")
            ->with('generated_user_credential', [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'password' => $data['password'],
                'role' => $user->roleLabel(),
            ]);
    }

    public function updateUserAccount(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => 'nullable|string|max:160',
            'email' => 'nullable|email|max:160|unique:users,email,' . $user->id,
            'phone' => 'nullable|string|max:40',
            'role' => 'required|in:superadmin,admin,author',
            'new_password' => 'nullable|string|min:6|max:64',
        ]);

        $update = ['role' => $data['role']];
        if (!empty($data['name'])) $update['name'] = $data['name'];
        if (!empty($data['email'])) $update['email'] = strtolower(trim($data['email']));
        if (array_key_exists('phone', $data) && $data['phone'] !== null) $update['phone'] = $data['phone'];
        if (!empty($data['new_password'])) {
            $update['password'] = Hash::make($data['new_password']);
        }
        $user->update($update);

        $redirect = redirect()->to(route('admin.dashboard') . '#users')
            ->with('success', "Akun {$user->email} diperbarui ke peran {$user->roleLabel()}.");

        if (!empty($data['new_password'])) {
            $redirect->with('generated_user_credential', [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'password' => $data['new_password'],
                'role' => $user->roleLabel(),
            ]);
        }

        return $redirect;
    }

    public function resetUserPassword(User $user)
    {
        $newPass = 'FKP-' . rand(100000, 999999);
        $user->update(['password' => Hash::make($newPass)]);

        return redirect()->to(route('admin.dashboard') . '#users')
            ->with('success', "Kata sandi {$user->name} ({$user->email}) berhasil direset.")
            ->with('generated_user_credential', [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'password' => $newPass,
                'role' => $user->roleLabel(),
            ]);
    }

    public function deleteUser(User $user)
    {
        if ($user->id === Auth::id()) {
            return redirect()->to(route('admin.dashboard') . '#users')
                ->with('error', 'Anda tidak dapat menghapus akun Super Admin yang sedang aktif digunakan.');
        }
        $email = $user->email;
        $user->delete();
        return redirect()->to(route('admin.dashboard') . '#users')
            ->with('success', "Akun {$email} berhasil dihapus dari sistem.");
    }

    // ── KALENDER KONTEN HARIAN & HARI BESAR NASIONAL/ISLAM (SEMI-OTOMATIS) ──

    protected function saveEditorialPoster(Request $request, string $field = 'poster'): ?string
    {
        if (!$request->hasFile($field)) {
            return null;
        }
        $dir = public_path('promo-media');
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        $ext = strtolower($request->file($field)->getClientOriginalExtension() ?: 'png');
        if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) {
            $ext = 'png';
        }
        $fileName = 'editorial_' . date('Ymd_His') . '_' . Str::random(5) . '.' . $ext;
        $request->file($field)->move($dir, $fileName);
        return rtrim((string) config('app.url'), '/') . '/promo-media/' . $fileName;
    }

    public function generateEditorialDrafts(Request $request)
    {
        $days = min(14, max(1, (int) $request->input('days', 7)));
        $created = EditorialCalendarService::ensureUpcomingDrafts($days, Auth::user()->name ?? 'Tim Redaksi');

        $count = count($created);
        $msg = $count > 0
            ? "{$count} draf konten harian & Hari Besar untuk {$days} hari ke depan berhasil disiapkan (status Menunggu Persetujuan). Silakan tinjau, unggah poster bila perlu, lalu klik Setujui & Jadwalkan."
            : "Seluruh slot jadwal Senin–Jumat & Hari Besar untuk {$days} hari ke depan sudah memiliki draf di antrean.";

        return redirect()->to(route('admin.dashboard') . '#editorial-calendar')->with('success', $msg);
    }

    public function storeEditorialPost(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'content_type' => 'required|in:daily,holiday',
            'pillar' => 'nullable|string|max:80',
            'platform' => 'required|in:instagram,facebook,both',
            'caption' => 'required|string|max:3500',
            'scheduled_at' => 'nullable|date',
            'mode' => 'required|in:pending,schedule,now',
            'poster' => 'nullable|image|max:10240',
        ]);

        $imageUrl = $this->saveEditorialPoster($request, 'poster');
        $scheduledAt = !empty($data['scheduled_at'])
            ? Carbon::parse($data['scheduled_at'], EditorialCalendarService::TIMEZONE)->setTimezone(config('app.timezone', 'UTC'))
            : now();

        $status = match ($data['mode']) {
            'schedule' => 'scheduled',
            'now' => 'scheduled',
            default => 'pending_approval',
        };

        $post = SocialPost::create([
            'project_id' => null,
            'content_type' => $data['content_type'],
            'pillar' => $data['pillar'] ?: ($data['content_type'] === 'holiday' ? 'Hari Besar Nasional' : 'Konten Harian'),
            'title' => $data['title'],
            'scheduled_date' => $scheduledAt->copy()->setTimezone(EditorialCalendarService::TIMEZONE)->format('Y-m-d'),
            'platform' => $data['platform'],
            'caption' => $data['caption'],
            'image_kind' => 'editorial',
            'image_url' => $imageUrl,
            'status' => $status,
            'scheduled_at' => $scheduledAt,
            'created_by' => Auth::user()->name ?? 'Admin Redaksi',
            'approved_by' => $data['mode'] !== 'pending' ? (Auth::user()->name ?? 'Admin Redaksi') : null,
            'approved_at' => $data['mode'] !== 'pending' ? now() : null,
        ]);

        if ($data['mode'] === 'now') {
            $res = SocialPublisherService::publish($post);
            if ($res->status === 'published') {
                return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
                    ->with('success', "Konten \"{$post->title}\" berhasil dipublikasikan langsung ke media sosial!");
            }
            return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
                ->with('error', 'Publikasi belum berhasil: ' . ($res->error_message ?: 'Periksa koneksi Meta di Edit CMS.'));
        }

        $label = $status === 'scheduled' ? 'disetujui & dijadwalkan' : 'disimpan sebagai Menunggu Persetujuan';
        return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
            ->with('success', "Konten \"{$post->title}\" berhasil {$label}.");
    }

    public function updateEditorialPost(Request $request, SocialPost $socialPost)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'platform' => 'required|in:instagram,facebook,both',
            'caption' => 'required|string|max:3500',
            'scheduled_at' => 'nullable|date',
            'poster' => 'nullable|image|max:10240',
            'posters' => 'nullable|array|max:10',
            'posters.*' => 'image|max:10240',
        ]);

        $update = [
            'title' => $data['title'],
            'platform' => $data['platform'],
            'caption' => $data['caption'],
        ];

        if (!empty($data['scheduled_at'])) {
            $dt = Carbon::parse($data['scheduled_at'], EditorialCalendarService::TIMEZONE)->setTimezone(config('app.timezone', 'UTC'));
            $update['scheduled_at'] = $dt;
            $update['scheduled_date'] = $dt->copy()->setTimezone(EditorialCalendarService::TIMEZONE)->format('Y-m-d');
        }

        if ($request->hasFile('posters')) {
            $urls = [];
            foreach ($request->file('posters') as $idx => $file) {
                $dir = public_path('promo-media');
                if (!is_dir($dir)) mkdir($dir, 0755, true);
                $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
                if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) $ext = 'jpg';
                $fileName = 'editorial_slide_' . date('Ymd_His') . '_' . ($idx + 1) . '_' . Str::random(4) . '.' . $ext;
                $file->move($dir, $fileName);
                $urls[] = rtrim((string) config('app.url'), '/') . '/promo-media/' . $fileName;
            }
            if (!empty($urls)) {
                $update['media_urls'] = $urls;
                $update['image_url'] = $urls[0];
                $update['carousel_status'] = count($urls) > 1 ? 'ready' : null;
            }
        } else {
            $newPoster = $this->saveEditorialPoster($request, 'poster');
            if ($newPoster) {
                $update['image_url'] = $newPoster;
                $update['media_urls'] = [$newPoster];
            }
        }

        $socialPost->update($update);

        return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
            ->with('success', "Perubahan konten \"{$socialPost->title}\" berhasil disimpan.");
    }

    public function storeBookCarousel(Request $request)
    {
        $data = $request->validate([
            'book_id' => 'nullable|integer|exists:books,id',
            'book_title' => 'nullable|string|max:200',
            'book_author' => 'nullable|string|max:160',
            'auto_register_catalog' => 'nullable|boolean',
            'book_category' => 'nullable|string|max:80',
            'book_price' => 'nullable|integer|min:10000',
            'is_preorder' => 'nullable|boolean',
            'preorder_price' => 'nullable|integer|min:10000',
            'preorder_note' => 'nullable|string|max:255',
            'preorder_end_date' => 'nullable|date',
            'paper_type' => 'nullable|string|max:80',
            'cover_type' => 'nullable|string|max:80',
            'book_pages' => 'nullable|integer|min:20',
            'book_publishing_type' => 'nullable|in:ISBN,QRCBN,ISBN & QRCBN',
            'book_isbn' => 'nullable|string|max:60',
            'book_size' => 'nullable|string|max:60',
            'custom_book_size' => 'required_if:book_size,custom|nullable|string|max:60',
            'book_synopsis' => 'nullable|string|max:3000',
            'carousel_style' => 'required|in:quotes,takeaways',
            'platform' => 'required|in:instagram,facebook,both',
            'scheduled_at' => 'nullable|date',
            'caption' => 'nullable|string|max:3500',
            'manuscript' => 'nullable|file|mimes:docx,pdf,txt|max:30720',
            'cover' => 'nullable|image|max:10240',
            'slides' => 'nullable|array|max:10',
            'slides.*' => 'image|max:10240',
        ]);

        $book = !empty($data['book_id']) ? Book::find($data['book_id']) : null;
        $bookTitle = trim((string) (($data['book_title'] ?? '') ?: ($book?->title ?? '')));
        $bookAuthor = trim((string) (($data['book_author'] ?? '') ?: ($book?->author_name ?? '')));

        if ($bookTitle === '') {
            return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
                ->with('error', 'Pilih buku dari katalog website atau tuliskan judul buku terlebih dahulu.');
        }

        // Simpan naskah yang diunggah (atau gunakan naskah yang tersimpan di buku katalog / proyek naskah)
        $manuscriptPath = null;
        if ($request->hasFile('manuscript')) {
            $dir = storage_path('app/editorial_sources/manuscripts');
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            $ext = strtolower($request->file('manuscript')->getClientOriginalExtension() ?: 'docx');
            $fname = Str::slug($bookTitle) . '_' . time() . '.' . $ext;
            $request->file('manuscript')->move($dir, $fname);
            $manuscriptPath = $dir . DIRECTORY_SEPARATOR . $fname;
        } elseif ($book) {
            if (!empty($book->manuscript_path) && file_exists($book->manuscript_path)) {
                $manuscriptPath = $book->manuscript_path;
            } else {
                $matchedProject = ManuscriptProject::where('slug', $book->slug)
                    ->orWhere('title', $book->title)
                    ->latest('id')
                    ->first();
                if ($matchedProject) {
                    foreach ([$matchedProject->clean_docx_path, $matchedProject->manuscript_docx_path, $matchedProject->clean_pdf_path] as $cand) {
                        if ($cand && file_exists($cand)) {
                            $manuscriptPath = $cand;
                            break;
                        }
                    }
                }
            }
        }

        // Simpan cover yang diunggah (atau gunakan cover buku katalog yang sudah ada di website)
        $coverPath = null;
        $coverUrl = null;
        $catalogCoverRel = null;
        if ($request->hasFile('cover')) {
            $dir = public_path('promo-media');
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            $ext = strtolower($request->file('cover')->getClientOriginalExtension() ?: 'jpg');
            if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) $ext = 'jpg';
            $fname = 'book_cover_' . Str::slug($bookTitle) . '_' . time() . '.' . $ext;
            $request->file('cover')->move($dir, $fname);
            $coverPath = $dir . DIRECTORY_SEPARATOR . $fname;
            $coverUrl = rtrim((string) config('app.url'), '/') . '/promo-media/' . $fname;

            // Buat Mockup Foto Studio 3D otomatis untuk Katalog Buku
            $coversDir = public_path('covers');
            if (!is_dir($coversDir)) mkdir($coversDir, 0755, true);
            $studioName = Str::slug($bookTitle) . '_studio_' . time() . '.jpg';
            $studioPath = $coversDir . DIRECTORY_SEPARATOR . $studioName;
            if (BookCarouselGeneratorService::renderStudioBookMockup($coverPath, $studioPath)) {
                $catalogCoverRel = '/covers/' . $studioName;
            } else {
                $catName = Str::slug($bookTitle) . '_' . time() . '.' . $ext;
                copy($coverPath, $coversDir . DIRECTORY_SEPARATOR . $catName);
                $catalogCoverRel = '/covers/' . $catName;
            }

            // Simpan naskah & mockup sementara ke buku katalog yang sudah ada bila baru diunggah
            if ($book) {
                $bUpdate = [];
                if ($catalogCoverRel) $bUpdate['cover_image'] = $catalogCoverRel;
                if ($manuscriptPath && empty($book->manuscript_path)) $bUpdate['manuscript_path'] = $manuscriptPath;
                if (!empty($bUpdate)) $book->update($bUpdate);
            }
        } elseif ($book && !empty($book->cover_image)) {
            $ci = (string) $book->cover_image;
            $coverUrl = str_starts_with($ci, 'http') ? $ci : (rtrim((string) config('app.url'), '/') . '/' . ltrim($ci, '/'));
            $localCand = public_path(ltrim($ci, '/'));
            if (file_exists($localCand)) {
                $coverPath = $localCand;
            }
            if ($manuscriptPath && empty($book->manuscript_path)) {
                $book->update(['manuscript_path' => $manuscriptPath]);
            }
        }

        // Analisis naskah PDF/DOCX secara otomatis: ekstrak jumlah halaman, ISBN, kategori, sinopsis & 3 kutipan asli
        $analysis = BookCarouselGeneratorService::analyzeManuscript(
            $manuscriptPath,
            $bookTitle,
            $bookAuthor,
            $data['carousel_style'],
            trim((string) (($data['book_synopsis'] ?? '') ?: ($book?->synopsis ?? '')))
        );

        $resolvedCategory = trim((string) ($data['book_category'] ?? '')) ?: ($analysis['category'] ?: 'Keislaman & Refleksi');
        $resolvedPages = !empty($data['book_pages']) ? (int) $data['book_pages'] : ($analysis['page_count'] ?: 150);
        $resolvedIsbn = trim((string) ($data['book_isbn'] ?? '')) ?: ($analysis['isbn'] ?: 'Sementara Proses');
        $resolvedSynopsis = trim((string) ($data['book_synopsis'] ?? '')) ?: $analysis['synopsis'];

        // Daftarkan buku baru secara otomatis ke Katalog Buku website bila belum terdaftar
        $autoRegistered = false;
        if (!$book && $request->boolean('auto_register_catalog', true)) {
            $existingBySlug = Book::where('slug', Str::slug($bookTitle))->first();
            if ($existingBySlug) {
                $book = $existingBySlug;
                // Lengkapi metadata katalog jika sebelumnya masih default
                $bookPatch = [];
                if ($analysis['page_count'] && $book->page_count === 150) $bookPatch['page_count'] = $analysis['page_count'];
                if ($analysis['isbn'] && $book->isbn === 'Sementara Proses') $bookPatch['isbn'] = $analysis['isbn'];
                if (!empty($bookPatch)) $book->update($bookPatch);
            } else {
                $slug = Str::slug($bookTitle) ?: ('buku-' . time());
                if (Book::where('slug', $slug)->exists()) {
                    $slug .= '-' . time();
                }
                $cms = CmsConfigService::all();
                $defaultWa = 'https://wa.me/' . ($cms['whatsappNumber'] ?? config('faqih.whatsapp', '6285340212420'))
                    . '?text=' . urlencode("Halo Faqih Publishing, saya ingin memesan buku \"{$bookTitle}\"");

                $resolvedPublishingType = $data['book_publishing_type'] ?? 'ISBN';
                $rawBookSize = trim((string) ($data['book_size'] ?? ''));
                $resolvedBookSize = match (strtolower($rawBookSize)) {
                    'custom' => trim((string) ($data['custom_book_size'] ?? '')) ?: '14,8 x 21 cm (A5)',
                    'unesco' => '15,5 x 23 cm (UNESCO)',
                    'a5', '' => '14,8 x 21 cm (A5)',
                    default => $rawBookSize,
                };

                $book = Book::create([
                    'slug' => $slug,
                    'title' => $bookTitle,
                    'author_name' => $bookAuthor ?: 'Penulis Faqih Publishing',
                    'cover_image' => $catalogCoverRel ?: '/covers/sujud-yang-menuntun.jpg',
                    'manuscript_path' => $manuscriptPath,
                    'isbn' => $resolvedIsbn,
                    'publishing_type' => $resolvedPublishingType,
                    'book_size' => $resolvedBookSize,
                    'paper_type' => trim((string) ($data['paper_type'] ?? '')) ?: 'Bookpaper Premium 55gr',
                    'cover_type' => trim((string) ($data['cover_type'] ?? '')) ?: 'Softcover Doff',
                    'page_count' => $resolvedPages,
                    'publish_year' => (int) date('Y'),
                    'price' => (int) ($data['book_price'] ?? 85000),
                    'is_preorder' => $request->boolean('is_preorder'),
                    'preorder_price' => $request->boolean('is_preorder') && !empty($data['preorder_price']) ? (int) $data['preorder_price'] : null,
                    'preorder_note' => trim((string) ($data['preorder_note'] ?? '')) ?: null,
                    'preorder_end_date' => $data['preorder_end_date'] ?? null,
                    'category' => $resolvedCategory,
                    'synopsis' => $resolvedSynopsis,
                    'whatsapp_buy_url' => $defaultWa,
                    'is_new_release' => true,
                    'stock_count' => 50,
                ]);
                $autoRegistered = true;
            }
        } elseif ($book && $request->has('is_preorder')) {
            $book->update([
                'is_preorder' => $request->boolean('is_preorder'),
                'price' => !empty($data['book_price']) ? (int) $data['book_price'] : $book->price,
                'preorder_price' => $request->boolean('is_preorder') && !empty($data['preorder_price']) ? (int) $data['preorder_price'] : $book->preorder_price,
                'preorder_note' => trim((string) ($data['preorder_note'] ?? '')) ?: $book->preorder_note,
                'preorder_end_date' => $data['preorder_end_date'] ?? $book->preorder_end_date,
                'paper_type' => trim((string) ($data['paper_type'] ?? '')) ?: $book->paper_type,
                'cover_type' => trim((string) ($data['cover_type'] ?? '')) ?: $book->cover_type,
            ]);
        }

        $catalogLink = $book ? (rtrim((string) config('app.url'), '/') . '/buku/' . $book->slug) : (rtrim((string) config('app.url'), '/') . '/katalog');

        // Jika Admin langsung mengunggah slide carousel sendiri, langsung siap; jika tidak, kirim ke antrean Tim Kreatif (Studio Desain)
        // agar naskah PDF dibaca utuh, kutipan asli dipilih, mockup foto studio katalog dibuat, & caption kontekstual disusun!
        $slideUrls = [];
        if ($request->hasFile('slides')) {
            $dir = public_path('promo-media');
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            foreach ($request->file('slides') as $idx => $file) {
                $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
                if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) $ext = 'jpg';
                $fname = 'carousel_' . Str::slug($bookTitle) . '_s' . ($idx + 1) . '_' . Str::random(4) . '.' . $ext;
                $file->move($dir, $fname);
                $slideUrls[] = rtrim((string) config('app.url'), '/') . '/promo-media/' . $fname;
            }
        }

        $styleLabel = $data['carousel_style'] === 'takeaways' ? 'Intisari Buku' : 'Kutipan Pilihan';
        $title = "Sorotan Buku ({$styleLabel}): {$bookTitle}" . ($bookAuthor ? " — {$bookAuthor}" : '');

        $defaultCaption = !empty($slideUrls)
            ? BookCarouselGeneratorService::buildCaption(
                $bookTitle,
                $bookAuthor,
                $catalogLink,
                $data['carousel_style'],
                $resolvedCategory,
                $resolvedSynopsis,
                $analysis['highlights']
            )
            : "📚 {$styleLabel} dari Buku \"{$bookTitle}\"" . ($bookAuthor ? "\n✍️ Karya: {$bookAuthor}" : '')
                . "\n\n(Sedang disiapkan Tim Kreatif Redaksi: pembacaan naskah utuh, 3 kutipan asli, 5 slide carousel, mockup foto studio katalog, dan caption kontekstual.)\n\n"
                . "🌐 {$catalogLink}";

        $scheduledAt = !empty($data['scheduled_at'])
            ? Carbon::parse($data['scheduled_at'], EditorialCalendarService::TIMEZONE)->setTimezone(config('app.timezone', 'UTC'))
            : Carbon::now(EditorialCalendarService::TIMEZONE)->next(Carbon::WEDNESDAY)->setTime(8, 0)->setTimezone(config('app.timezone', 'UTC'));

        $post = SocialPost::create([
            'project_id' => null,
            'book_id' => $book?->id,
            'content_type' => 'daily',
            'pillar' => 'Sorotan Literasi & Katalog',
            'carousel_style' => $data['carousel_style'],
            'carousel_status' => count($slideUrls) > 0 ? 'ready' : 'queued_for_design',
            'carousel_quotes' => count($slideUrls) > 0 ? $analysis['highlights'] : null,
            'source_manuscript_path' => $manuscriptPath,
            'source_cover_path' => $coverPath,
            'title' => $title,
            'scheduled_date' => $scheduledAt->copy()->setTimezone(EditorialCalendarService::TIMEZONE)->format('Y-m-d'),
            'platform' => $data['platform'],
            'caption' => trim((string) (($data['caption'] ?? '') ?: $defaultCaption)),
            'image_kind' => 'carousel',
            'image_url' => $slideUrls[0] ?? $coverUrl,
            'media_urls' => !empty($slideUrls) ? $slideUrls : null,
            'status' => 'pending_approval',
            'scheduled_at' => $scheduledAt,
            'created_by' => Auth::user()->name ?? 'Admin Redaksi',
        ]);

        $metaParts = [];
        if ($autoRegistered) $metaParts[] = "terdaftar di Katalog ({$resolvedCategory})";
        $metaInfo = !empty($metaParts) ? ' Buku otomatis ' . implode(', ', $metaParts) . '.' : '';
        $msg = !empty($slideUrls)
            ? "Carousel \"{$bookTitle}\" (" . count($slideUrls) . " slide) siap ditinjau di tab Menunggu Persetujuan.{$metaInfo}"
            : "Tugas pembuatan Carousel 5 Slide, Mockup Foto Studio Katalog, & Caption kontekstual untuk \"{$bookTitle}\" berhasil dikirim ke antrean Tim Kreatif Redaksi!{$metaInfo}";

        return redirect()->to(route('admin.dashboard') . '#editorial-calendar')->with('success', $msg);
    }

    public function regenerateBookCarousel(Request $request, SocialPost $socialPost)
    {
        if ($request->input('mode') === 'queue_studio') {
            $socialPost->update(['carousel_status' => 'queued_for_design']);
            return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
                ->with('success', "Tugas pembuatan ulang Carousel 5 Slide, Mockup Studio & Caption untuk \"{$socialPost->title}\" dikirim ke antrean Tim Kreatif Redaksi.");
        }

        $book = $socialPost->book;
        $rawTitle = $book?->title ?: preg_replace('/^Sorotan Buku \([^)]+\):\s*/i', '', (string) $socialPost->title);
        $parts = explode(' — ', (string) $rawTitle, 2);
        $bookTitle = trim($parts[0] ?: 'Buku Pilihan');
        $bookAuthor = $book?->author_name ?: trim($parts[1] ?? 'Penulis Faqih Publishing');
        $style = $socialPost->carousel_style ?: 'quotes';

        $customQuotes = array_values(array_filter(
            array_map(fn ($q) => trim((string) $q), (array) $request->input('quotes', [])),
            fn ($q) => $q !== ''
        ));

        $analysis = BookCarouselGeneratorService::analyzeManuscript(
            $socialPost->source_manuscript_path ?: $book?->manuscript_path,
            $bookTitle,
            $bookAuthor,
            $style,
            (string) ($book?->synopsis ?? '')
        );
        $highlights = count($customQuotes) >= 1 ? $customQuotes : $analysis['highlights'];

        if ($book) {
            $patch = [];
            if ($analysis['page_count'] && $book->page_count === 150) $patch['page_count'] = $analysis['page_count'];
            if ($analysis['isbn'] && $book->isbn === 'Sementara Proses') $patch['isbn'] = $analysis['isbn'];
            if (!empty($patch)) $book->update($patch);
        }

        $bookUrl = $book ? (rtrim((string) config('app.url'), '/') . '/buku/' . $book->slug) : (rtrim((string) config('app.url'), '/') . '/katalog');
        $coverPath = $socialPost->source_cover_path;
        if ((!$coverPath || !file_exists($coverPath)) && $book && !empty($book->cover_image)) {
            $cand = public_path(ltrim((string) $book->cover_image, '/'));
            if (file_exists($cand)) $coverPath = $cand;
        }

        $slides = BookCarouselGeneratorService::renderSlides([
            'book_title' => $bookTitle,
            'book_author' => $bookAuthor,
            'carousel_style' => $style,
            'book_url' => $bookUrl,
            'highlights' => $highlights,
            'cover_path' => $coverPath,
        ]);

        if (empty($slides)) {
            return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
                ->with('error', 'Ekstensi grafis server belum tersedia untuk merender slide.');
        }

        $caption = BookCarouselGeneratorService::buildCaption(
            $bookTitle,
            $bookAuthor,
            $bookUrl,
            $style,
            $book?->category ?: $analysis['category'],
            $book?->synopsis ?: $analysis['synopsis'],
            $highlights
        );

        $socialPost->update([
            'image_kind' => 'carousel',
            'image_url' => $slides[0],
            'media_urls' => $slides,
            'carousel_quotes' => $highlights,
            'carousel_status' => 'ready',
            'caption' => $caption,
        ]);

        return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
            ->with('success', "5 Slide Carousel & caption untuk \"{$bookTitle}\" berhasil diperbarui!");
    }

    public function approveEditorialPost(Request $request, SocialPost $socialPost)
    {
        if (empty($socialPost->allMediaUrls())) {
            return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
                ->with('error', 'Unggah poster visual / slide carousel terlebih dahulu sebelum menyetujui & menjadwalkan konten.');
        }

        $socialPost->update([
            'status' => 'scheduled',
            'approved_by' => Auth::user()->name ?? 'Admin Redaksi',
            'approved_at' => now(),
            'error_message' => null,
        ]);

        $when = $socialPost->scheduled_at
            ? $socialPost->scheduled_at->copy()->setTimezone(EditorialCalendarService::TIMEZONE)->format('d M Y H:i') . ' WITA'
            : 'segera';

        return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
            ->with('success', "Konten \"{$socialPost->title}\" disetujui & dijadwalkan tayang pada {$when}.");
    }

    public function publishEditorialPostNow(SocialPost $socialPost)
    {
        $socialPost->update([
            'approved_by' => $socialPost->approved_by ?: (Auth::user()->name ?? 'Admin Redaksi'),
            'approved_at' => $socialPost->approved_at ?: now(),
        ]);

        $res = SocialPublisherService::publish($socialPost);
        if ($res->status === 'published') {
            return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
                ->with('success', "Konten \"{$socialPost->title}\" berhasil dipublikasikan langsung ke Instagram/Facebook!");
        }

        return redirect()->to(route('admin.dashboard') . '#editorial-calendar')
            ->with('error', 'Publikasi gagal: ' . ($res->error_message ?: 'Periksa kredensial Meta di Edit CMS.'));
    }
}
