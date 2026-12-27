<?php

namespace App\Http\Controllers;

use App\Models\Article;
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
use App\Models\User;
use App\Services\CmsConfigService;
use App\Services\FaqihAgentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function dashboard()
    {
        $projects = ManuscriptProject::with(['proposals', 'package', 'messages', 'logs'])->latest()->get();
        $books = Book::latest()->get();
        $royalties = RoyaltyRecord::latest()->get();
        $packages = PublishingPackage::orderBy('sort_order')->get();
        $articles = Article::latest('published_at')->get();
        $invoices = ManualInvoice::latest()->get();
        $bookOrders = BookOrder::latest()->get();
        $expenses = FinancialExpense::latest('expense_date')->get();
        $users = User::orderBy('role')->orderBy('name')->get();
        $cms = CmsConfigService::all();

        $slaOverdue = $projects->filter(fn ($p) => $p->slaStatus()['code'] === 'overdue')->count();
        $slaWarning = $projects->filter(fn ($p) => $p->slaStatus()['code'] === 'warning')->count();
        $pendingPayments = $projects->where('publishing_fee_status', 'PendingVerification')->count()
            + $projects->where('author_print_order_status', 'PendingVerification')->count()
            + $bookOrders->where('payment_status', 'Pending')->count();

        // Multi-Stream Akuntansi Terintegrasi (3 Major Streams)
        $paidInvoices = $invoices->filter(fn ($i) => in_array(strtoupper((string) $i->payment_status), ['LUNAS', 'VERIFIED', 'PAID'], true));
        $streamPublishing = (int) $projects->where('publishing_fee_status', 'Verified')
            ->sum(fn ($p) => $p->publishing_fee_amount ?: ($p->package?->price ?? 0))
            + (int) $paidInvoices->whereIn('payment_type', ['PUBLISHING_FEE', 'COMBINED', 'CUSTOM_SERVICE'])->sum('total_amount');

        $streamRetail = (int) $royalties->sum('gross_revenue')
            + (int) $paidInvoices->where('payment_type', 'STORE_ORDER')->sum('total_amount');

        $streamPrint = (int) $projects->whereIn('author_print_order_status', ['Paid', 'Printing', 'Shipped'])->sum('author_print_order_total')
            + (int) $paidInvoices->where('payment_type', 'AUTHOR_PRINT_ORDER')->sum('total_amount');

        $totalGrossAll = $streamPublishing + $streamRetail + $streamPrint;
        $royaltyPaid = (int) $royalties->where('payout_status', 'Paid')->sum('author_royalty_amount');
        $royaltyPending = (int) $royalties->where('payout_status', 'Pending')->sum('author_royalty_amount');
        $royaltyPool = $royaltyPaid + $royaltyPending;
        $totalOpex = (int) $expenses->sum('amount');
        $netOperatingProfit = $totalGrossAll - $royaltyPool - $totalOpex;
        $netMargin = $totalGrossAll > 0 ? round(($netOperatingProfit / $totalGrossAll) * 100, 1) : 0.0;

        $ordersByInv = $bookOrders->keyBy('invoice_number');
        $verifiedPayments = collect();
        foreach ($projects->where('publishing_fee_status', 'Verified') as $p) {
            $verifiedPayments->push([
                'date' => $p->updated_at->format('d M Y'),
                'ref' => $p->displayProjectNumber(),
                'source' => 'Biaya Terbit Paket',
                'customer' => $p->author_name,
                'title' => $p->title,
                'amount' => (int) ($p->publishing_fee_amount ?: ($p->package?->price ?? 0)),
                'receipt_url' => $p->publishing_fee_receipt_path ? route('asset.project', [$p, 'fee_receipt']) : null,
                'invoice_url' => route('portal.invoice', [$p->slug, 'type' => 'package']),
            ]);
        }
        foreach ($projects->whereIn('author_print_order_status', ['Paid', 'Printing', 'Shipped']) as $p) {
            $verifiedPayments->push([
                'date' => $p->updated_at->format('d M Y'),
                'ref' => $p->displayProjectNumber() . '-CETAK',
                'source' => 'Order Cetak Penulis',
                'customer' => $p->author_name,
                'title' => $p->title . " ({$p->author_print_order_copies} eks)",
                'amount' => (int) $p->author_print_order_total,
                'receipt_url' => $p->author_print_order_receipt_path ? route('asset.project', [$p, 'print_receipt']) : null,
                'invoice_url' => route('portal.invoice', [$p->slug, 'type' => 'print']),
            ]);
        }
        foreach ($paidInvoices as $inv) {
            $linkedOrder = $ordersByInv->get($inv->invoice_number);
            $verifiedPayments->push([
                'date' => $inv->invoice_date,
                'ref' => $inv->invoice_number,
                'source' => $linkedOrder ? 'Pesanan Website' : 'Invoice Manual',
                'customer' => $inv->customer_name,
                'title' => $inv->book_title ?: $inv->payment_type,
                'amount' => (int) $inv->total_amount,
                'receipt_url' => ($linkedOrder && $linkedOrder->receipt_path) ? route('admin.orders.receipt', $linkedOrder) : null,
                'invoice_url' => route('admin.invoices.print', $inv),
            ]);
        }

        $finance = [
            'stream_publishing' => $streamPublishing,
            'stream_retail' => $streamRetail,
            'stream_print' => $streamPrint,
            'total_gross' => $totalGrossAll,
            'royalty_pool' => $royaltyPool,
            'royalty_paid' => $royaltyPaid,
            'royalty_pending' => $royaltyPending,
            'total_opex' => $totalOpex,
            'net_profit' => $netOperatingProfit,
            'net_margin' => $netMargin,
            'verified_payments' => $verifiedPayments,
            'cash_inflow' => $totalGrossAll,
            'cash_outflow' => $royaltyPaid + $totalOpex,
            'net_cash' => $totalGrossAll - ($royaltyPaid + $totalOpex),
        ];

        $stats = [
            'total_projects' => $projects->count(),
            'waiting_cover' => $projects->whereIn('status', ['NASKAH_MASUK', 'PROSES_COVER', 'MENUNGGU_PILIHAN_PENULIS', 'REVISI_COVER', 'COVER_DISETUJUI_PENULIS'])->count(),
            'revision_requests' => $projects->where('status', 'REVISI_COVER')->count(),
            'ready_isbn' => $projects->where('status', 'SIAP_PENGAJUAN_ISBN')->count(),
            'ready_print' => $projects->whereIn('status', ['SIAP_CETAK', 'TERBIT'])->count(),
            'books' => $books->count(),
            'articles' => $articles->count(),
            'sla_overdue' => $slaOverdue,
            'sla_warning' => $slaWarning,
            'pending_payments' => $pendingPayments,
            'total_royalty_pending' => $royaltyPending,
            'total_royalty_paid' => $royaltyPaid,
            'total_gross_revenue' => $totalGrossAll,
            'total_net_profit' => $netOperatingProfit,
        ];

        return view('admin.dashboard', compact(
            'projects', 'books', 'royalties', 'packages', 'articles', 'invoices', 'bookOrders', 'expenses', 'users', 'cms', 'stats', 'finance'
        ));
    }

    public function showProject(ManuscriptProject $project)
    {
        $project->load(['proposals', 'logs', 'messages', 'package']);
        $proposalsByVersion = $project->proposals->groupBy('version');
        $readFile = fn (?string $p) => ($p && file_exists($p)) ? file_get_contents($p) : null;
        $latestJob = ProductionJob::where('project_id', $project->id)->latest('id')->first();
        $hasManuscript = (bool) ($project->manuscript_docx_path && file_exists($project->manuscript_docx_path));

        return view('admin.project', [
            'project' => $project,
            'proposalsByVersion' => $proposalsByVersion,
            'latestJob' => $latestJob,
            'hasManuscript' => $hasManuscript,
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
            'propose_covers' => 'Perancangan 3 Konsep Desain Sampul & Mockup',
            'revise_cover' => 'Revisi Desain Sampul Versi Baru',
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
            'title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'author_email' => 'required|email|max:160',
            'author_phone' => 'required|string|max:40',
            'genre' => 'required|in:auto,novel,academic',
            'book_size' => 'required|in:a5,unesco',
            'publishing_type' => 'required|in:ISBN,QRCBN',
            'package_id' => 'required|exists:publishing_packages,id',
            'manuscript' => 'nullable|file|mimes:docx|max:25600',
            'notes' => 'nullable|string|max:2000',
        ]);

        $user = User::firstOrCreate(
            ['email' => $data['author_email']],
            [
                'name' => $data['author_name'],
                'role' => 'author',
                'phone' => $data['author_phone'],
                'password' => Hash::make('penulis123'),
            ]
        );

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
        $projNum = 'FKP-' . date('Y') . '-' . str_pad((string) (ManuscriptProject::count() + 1), 3, '0', STR_PAD_LEFT);
        $cms = CmsConfigService::all();

        $project = ManuscriptProject::create([
            'project_number' => $projNum,
            'slug' => $slug,
            'user_id' => $user->id,
            'package_id' => $pkg->id,
            'title' => $data['title'],
            'genre' => $data['genre'],
            'book_size' => $data['book_size'],
            'author_name' => $data['author_name'],
            'author_email' => $data['author_email'],
            'author_phone' => $data['author_phone'],
            'publishing_type' => $data['publishing_type'],
            'publish_year' => date('Y'),
            'edition' => 'Cetakan Pertama, ' . date('Y'),
            'status' => 'NASKAH_MASUK',
            'publishing_fee_amount' => $pkg->price,
            'publishing_fee_status' => 'Unpaid',
            'editor_assigned' => Auth::user()->name,
            'current_stage_deadline' => now()->addDays((int) ($cms['slaCoverDays'] ?? 3))->toDateString(),
            'manuscript_docx_path' => $docxPath,
            'notes' => $data['notes'] ?? null,
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'INPUT_NASKAH_REDAKSI',
            'message' => "Proyek naskah {$projNum} didaftarkan langsung oleh Tim Redaksi pada {$pkg->name}.",
        ]);

        return redirect()->route('admin.project.show', $project)
            ->with('success', "Naskah {$projNum} berhasil didaftarkan! Silakan mulai tahap perancangan desain sampul.");
    }

    public function runProposeCovers(ManuscriptProject $project, FaqihAgentService $agent)
    {
        try {
            $res = $agent->proposeCovers($project);
            $msg = $res === 'QUEUED'
                ? 'Permintaan 3 konsep desain sampul telah masuk antrean Studio Desain Redaksi. Hasil akan otomatis tampil setelah selesai.'
                : '3 Opsi Desain Sampul (Abstrak, Berkarakter, Tipografi) beserta Mockup 3D Katalog & Foto Studio berhasil dibuat!';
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
            return back()->with('error', 'Belum ada opsi sampul pada proyek ini. Buat 3 Opsi Desain Sampul terlebih dahulu.');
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

    public function deleteProject(ManuscriptProject $project)
    {
        $title = $project->title;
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
        $order->update(['payment_status' => 'Paid']);
        ManualInvoice::where('invoice_number', $order->invoice_number)->update(['payment_status' => 'LUNAS']);
        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Pembayaran pesanan website {$order->invoice_number} diverifikasi LUNAS.");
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

        $project->update(array_filter($data, fn ($v) => $v !== null));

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
            $project->update(['author_print_order_status' => 'Paid']);
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'VERIFIKASI_ORDER_CETAK',
                'message' => 'Pembayaran order cetak eksemplar tambahan penulis diverifikasi LUNAS.',
            ]);
            return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Pembayaran order cetak \"{$project->title}\" terverifikasi LUNAS.");
        }

        $project->update(['publishing_fee_status' => 'Verified']);
        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'VERIFIKASI_BIAYA_PAKET',
            'message' => 'Pembayaran biaya paket penerbitan diverifikasi LUNAS oleh Tim Keuangan.',
        ]);
        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Pembayaran paket penerbitan \"{$project->title}\" terverifikasi LUNAS.");
    }

    public function injectIsbn(Request $request, ManuscriptProject $project, FaqihAgentService $agent)
    {
        $data = $request->validate([
            'type' => 'required|in:ISBN,QRCBN',
            'code' => 'required|string|max:50',
        ]);

        try {
            $agent->injectIsbn($project, $data['type'], trim($data['code']));
            return back()->with('success', "{$data['type']} {$data['code']} berhasil dipasang pada Halaman Hak Cipta (DOCX+PDF) & Barcode Sampul Belakang!");
        } catch (\Throwable $e) {
            return back()->with('error', 'Gagal memasang kode ISBN: ' . $e->getMessage());
        }
    }

    public function publishToCatalog(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'price' => 'required|integer|min:15000',
            'category' => 'required|string|max:80',
        ]);

        $approvedProposal = $project->proposals()->where('is_approved', true)->first();
        $srcCover = ($approvedProposal && $approvedProposal->mockup_path && file_exists($approvedProposal->mockup_path))
            ? $approvedProposal->mockup_path
            : $project->approved_cover_front_path;

        $coverUrl = '/covers/sujud-yang-menuntun.jpg';
        if ($srcCover && file_exists($srcCover)) {
            $destName = $project->slug . '.png';
            copy($srcCover, public_path('covers/' . $destName));
            $coverUrl = '/covers/' . $destName;
        }

        Book::updateOrCreate(['slug' => $project->slug], [
            'title' => $project->title,
            'author_name' => $project->author_name,
            'cover_image' => $coverUrl,
            'isbn' => $project->isbn_code ?: 'Sementara Proses',
            'publishing_type' => $project->publishing_type,
            'book_size' => $project->book_size === 'unesco' ? '15,5 x 23 cm (UNESCO)' : '14,8 x 21 cm (A5)',
            'page_count' => $project->actual_pages ?: $project->estimated_pages,
            'publish_year' => (int) $project->publish_year,
            'price' => $data['price'],
            'discount_price' => max(15000, $data['price'] - 10000),
            'category' => $data['category'],
            'synopsis' => $project->notes ?: "Buku terbitan resmi CV. Faqih Karya Publishing karya {$project->author_name}.",
            'shopee_url' => $project->shopee_link,
            'tokopedia_url' => $project->tokopedia_link,
            'whatsapp_buy_url' => 'https://wa.me/' . config('faqih.whatsapp') . '?text=' . urlencode("Halo Faqih Publishing, saya ingin memesan buku \"{$project->title}\""),
            'is_new_release' => true,
        ]);

        $project->update(['status' => 'TERBIT']);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'RILIS_KATALOG',
            'message' => "Buku \"{$project->title}\" resmi dirilis ke Katalog Online Faqih Publishing!",
        ]);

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
        return redirect()->to(route('admin.dashboard') . '#marketplace')->with('success', "Tautan saluran penjualan untuk \"{$book->title}\" berhasil diperbarui.");
    }

    // === MODUL 8: MANAJEMEN KATALOG BUKU (LENGKAP + SALURAN JUAL) ===
    public function storeBook(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'category' => 'required|string|max:80',
            'isbn' => 'nullable|string|max:60',
            'book_size' => 'required|string|max:60',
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
            $name = $slug . '.' . $request->file('cover_file')->getClientOriginalExtension();
            $request->file('cover_file')->move(public_path('covers'), $name);
            $coverUrl = '/covers/' . $name;
        }

        $cms = CmsConfigService::all();
        $defaultWa = 'https://wa.me/' . ($cms['whatsappNumber'] ?? config('faqih.whatsapp')) . '?text=' . urlencode("Halo Faqih Publishing, saya ingin memesan buku \"{$data['title']}\"");

        Book::create([
            'slug' => $slug,
            'title' => $data['title'],
            'author_name' => $data['author_name'],
            'category' => $data['category'],
            'isbn' => ($data['isbn'] ?? null) ?: 'Sementara Proses',
            'book_size' => $data['book_size'],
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
            'isbn' => 'nullable|string|max:60',
            'book_size' => 'nullable|string|max:60',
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

        $update = [
            'title' => $data['title'],
            'author_name' => $data['author_name'],
            'category' => $data['category'],
            'isbn' => ($data['isbn'] ?? null) ?: $book->isbn,
            'book_size' => ($data['book_size'] ?? null) ?: $book->book_size,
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
            $name = $book->slug . '_' . time() . '.' . $request->file('cover_file')->getClientOriginalExtension();
            $request->file('cover_file')->move(public_path('covers'), $name);
            $update['cover_image'] = '/covers/' . $name;
        }
        $book->update($update);
        return redirect()->to(route('admin.dashboard') . '#books')->with('success', "Data buku \"{$book->title}\" & saluran jual berhasil diperbarui.");
    }

    public function deleteBook(Book $book)
    {
        $book->delete();
        return redirect()->to(route('admin.dashboard') . '#books')->with('success', 'Buku dihapus dari Katalog.');
    }

    // === MODUL 9: KEUANGAN, ROYALTI & INVOICE MANUAL ===
    public function storeRoyalty(Request $request)
    {
        $data = $request->validate([
            'book_title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'author_email' => 'nullable|email|max:160',
            'channel' => 'required|string|max:60',
            'copies_sold' => 'required|integer|min:1',
            'unit_price' => 'required|integer|min:1000',
            'royalty_percent' => 'required|numeric|min:1|max:100',
            'bank_account_details' => 'nullable|string|max:200',
        ]);

        $gross = $data['copies_sold'] * $data['unit_price'];
        $royalty = (int) round($gross * ($data['royalty_percent'] / 100));
        $net = max(0, $gross - $royalty);

        RoyaltyRecord::create([
            'book_title' => $data['book_title'],
            'author_name' => $data['author_name'],
            'author_email' => $data['author_email'] ?? null,
            'channel' => $data['channel'],
            'copies_sold' => $data['copies_sold'],
            'unit_price' => $data['unit_price'],
            'gross_revenue' => $gross,
            'author_royalty_amount' => $royalty,
            'publisher_net_profit' => $net,
            'payout_status' => 'Pending',
            'bank_account_details' => $data['bank_account_details'] ?? null,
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

        ManualInvoice::create([
            'invoice_number' => $invNum,
            'invoice_date' => $invDate,
            'customer_name' => $data['customer_name'],
            'customer_email' => $data['customer_email'] ?? null,
            'customer_phone' => $data['customer_phone'] ?? null,
            'customer_address' => $data['customer_address'] ?? null,
            'payment_method' => ($data['payment_method'] ?? null) ?: 'Transfer Bank BCA',
            'payment_status' => $data['payment_status'],
            'payment_type' => $data['payment_type'],
            'book_title' => $data['book_title'] ?? null,
            'items' => $items,
            'subtotal' => $subtotal,
            'discount' => $discount,
            'total_amount' => $total,
            'notes' => $data['notes'] ?? null,
        ]);

        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Invoice resmi {$invNum} berhasil diterbitkan!");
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

        $invoice->update([
            'invoice_number' => trim($data['invoice_number']),
            'invoice_date' => $invDate,
            'customer_name' => $data['customer_name'],
            'customer_email' => $data['customer_email'] ?? null,
            'customer_phone' => $data['customer_phone'] ?? null,
            'customer_address' => $data['customer_address'] ?? null,
            'payment_method' => ($data['payment_method'] ?? null) ?: $invoice->payment_method,
            'payment_status' => $data['payment_status'],
            'payment_type' => $data['payment_type'],
            'book_title' => $data['book_title'] ?? null,
            'items' => $items,
            'subtotal' => $subtotal,
            'discount' => $discount,
            'total_amount' => $total,
            'notes' => $data['notes'] ?? null,
        ]);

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
        $invoice->update(['payment_status' => 'LUNAS']);
        return redirect()->to(route('admin.dashboard') . '#royalties')->with('success', "Invoice {$invoice->invoice_number} ditandai LUNAS.");
    }

    public function showManualInvoice(ManualInvoice $invoice)
    {
        return view('admin.invoice-print', compact('invoice'));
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
}
