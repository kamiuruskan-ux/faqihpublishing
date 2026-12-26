<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\CoverProposal;
use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Models\ProjectMessage;
use App\Models\PublishingPackage;
use App\Models\RoyaltyRecord;
use App\Models\SiteSetting;
use App\Services\FaqihAgentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function dashboard()
    {
        $projects = ManuscriptProject::with(['proposals', 'package'])->latest()->get();
        $books = Book::latest()->get();
        $royalties = RoyaltyRecord::latest()->get();
        $packages = PublishingPackage::orderBy('sort_order')->get();

        $stats = [
            'total_projects' => $projects->count(),
            'waiting_cover' => $projects->whereIn('status', ['NASKAH_MASUK', 'MENUNGGU_PILIHAN_PENULIS', 'REVISI_COVER', 'COVER_DISETUJUI_PENULIS'])->count(),
            'ready_isbn' => $projects->where('status', 'SIAP_PENGAJUAN_ISBN')->count(),
            'ready_print' => $projects->whereIn('status', ['SIAP_CETAK', 'TERBIT'])->count(),
            'books' => $books->count(),
            'total_royalty_pending' => $royalties->where('payout_status', 'Pending')->sum('author_royalty_amount'),
            'total_gross_revenue' => $royalties->sum('gross_revenue'),
        ];

        return view('admin.dashboard', compact('projects', 'books', 'royalties', 'packages', 'stats'));
    }

    public function showProject(ManuscriptProject $project)
    {
        $project->load(['proposals', 'logs', 'messages', 'package']);
        $proposalsByVersion = $project->proposals->groupBy('version');
        $readFile = fn (?string $p) => ($p && file_exists($p)) ? file_get_contents($p) : null;

        return view('admin.project', [
            'project' => $project,
            'proposalsByVersion' => $proposalsByVersion,
            'perpusnasAudit' => $readFile($project->perpusnas_audit_md),
            'perpusnasMetadata' => $readFile($project->perpusnas_metadata_md),
            'qcReport' => $readFile($project->qc_report_md),
            'proofreadingReport' => $readFile($project->proofreading_report_md),
        ]);
    }

    public function runProposeCovers(ManuscriptProject $project, FaqihAgentService $agent)
    {
        try {
            $agent->proposeCovers($project);
            return back()->with('success', '3 Opsi Desain Sampul (Abstrak, Berkarakter, Tipografi) beserta Mockup 3D Katalog & Foto Studio berhasil dibuat!');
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
            $agent->reviseCover($project, $data['base_choice'], $data['notes'], $data);
            return back()->with('success', 'Versi revisi sampul baru berhasil dibuat dan langsung tampil di Portal Penulis!');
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
            $agent->approveCoverAndProduce($project, $proposal);
            return back()->with('success', 'Tata letak isi buku, penyuntingan EYD V, PDF Preview Ber-Watermark, Cover Full Wrap, Audit QC, dan Paket Pengajuan ISBN Perpusnas selesai diproses!');
        } catch (\Throwable $e) {
            return back()->with('error', 'Gagal memproses tata letak: ' . $e->getMessage());
        }
    }

    public function updateOperational(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'status' => 'required|string|max:40',
            'editor_assigned' => 'nullable|string|max:120',
            'designer_assigned' => 'nullable|string|max:120',
            'vendor_name' => 'nullable|string|max:120',
            'current_stage_deadline' => 'nullable|date',
            'publishing_fee_status' => 'required|in:Unpaid,PendingVerification,Verified',
            'author_print_order_status' => 'required|in:None,PendingPayment,PendingVerification,Paid,Printing,Shipped',
            'tracking_resi' => 'nullable|string|max:120',
            'shopee_link' => 'nullable|url|max:300',
            'tokopedia_link' => 'nullable|url|max:300',
            'notes' => 'nullable|string|max:2000',
        ]);

        $project->update($data);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'UPDATE_OPERASIONAL',
            'message' => "Status diperbarui ke \"{$project->statusLabel()}\" | Pembayaran: {$data['publishing_fee_status']} | Order Cetak: {$data['author_print_order_status']}",
        ]);

        return back()->with('success', 'Data operasional, pembayaran & distribusi proyek berhasil diperbarui.');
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

        // Gunakan Mockup 3D Katalog sebagai gambar etalase buku agar 100% seragam dengan katalog Faqih Publishing!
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
            'actor' => 'Redaksi Faqih Publishing',
            'action' => 'RILIS_KATALOG',
            'message' => "Buku \"{$project->title}\" resmi dirilis ke Katalog Online Faqih Publishing!",
        ]);

        return back()->with('success', 'Buku resmi diterbitkan ke Katalog Publik dengan Mockup 3D Katalog!');
    }

    // --- MANAJEMEN KATALOG BUKU ---
    public function storeBook(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'author_name' => 'required|string|max:200',
            'category' => 'required|string|max:80',
            'isbn' => 'nullable|string|max:60',
            'book_size' => 'required|string|max:60',
            'page_count' => 'required|integer|min:20',
            'price' => 'required|integer|min:10000',
            'discount_price' => 'nullable|integer|min:10000',
            'synopsis' => 'required|string',
            'shopee_url' => 'nullable|url|max:300',
            'tokopedia_url' => 'nullable|url|max:300',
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

        Book::create([
            'slug' => $slug,
            'title' => $data['title'],
            'author_name' => $data['author_name'],
            'category' => $data['category'],
            'isbn' => $data['isbn'] ?: 'Sementara Proses',
            'book_size' => $data['book_size'],
            'page_count' => $data['page_count'],
            'price' => $data['price'],
            'discount_price' => $data['discount_price'] ?? null,
            'synopsis' => $data['synopsis'],
            'shopee_url' => $data['shopee_url'] ?? null,
            'tokopedia_url' => $data['tokopedia_url'] ?? null,
            'cover_image' => $coverUrl,
            'whatsapp_buy_url' => 'https://wa.me/' . config('faqih.whatsapp') . '?text=' . urlencode("Halo Faqih Publishing, saya ingin memesan buku \"{$data['title']}\""),
        ]);

        return back()->with('success', 'Buku baru berhasil ditambahkan ke Katalog Publik.');
    }

    public function deleteBook(Book $book)
    {
        $book->delete();
        return back()->with('success', 'Buku dihapus dari Katalog.');
    }

    // --- KEUANGAN & ROYALTI PENULIS ---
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

        return back()->with('success', 'Catatan penjualan & royalti penulis berhasil disimpan.');
    }

    public function markRoyaltyPaid(RoyaltyRecord $royalty)
    {
        $royalty->update([
            'payout_status' => 'Paid',
            'payout_date' => now()->toDateString(),
        ]);
        return back()->with('success', 'Status pencairan royalti diperbarui menjadi LUNAS (Paid).');
    }

    // --- ATURAN PAKET & MIGRASI FIREBASE ---
    public function updatePackageRule(Request $request, PublishingPackage $package)
    {
        $data = $request->validate([
            'price' => 'required|integer|min:100000',
            'allows_cover_revision' => 'nullable|boolean',
            'max_cover_revisions' => 'required|integer|min:0|max:99',
        ]);

        $package->update([
            'price' => $data['price'],
            'allows_cover_revision' => $request->boolean('allows_cover_revision'),
            'max_cover_revisions' => $data['max_cover_revisions'],
        ]);

        return back()->with('success', "Pengaturan {$package->name} berhasil diperbarui.");
    }

    public function runFirebaseMigration(Request $request)
    {
        $mode = $request->input('mode', 'file');
        $params = [];

        if ($mode === 'live') {
            $params['--live'] = true;
            if ($request->filled('project_id')) $params['--project-id'] = $request->input('project_id');
            if ($request->filled('database_id')) $params['--database-id'] = $request->input('database_id');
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

        return back()->with('success', "Migrasi Firebase selesai:\n" . $out);
    }
}
