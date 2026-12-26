<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Services\FaqihAgentService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function dashboard()
    {
        $projects = ManuscriptProject::with(['proposals', 'package'])->latest()->get();
        $booksCount = Book::count();
        $stats = [
            'total_projects' => $projects->count(),
            'waiting_cover' => $projects->whereIn('status', ['NASKAH_MASUK', 'MENUNGGU_PILIHAN_PENULIS', 'REVISI_COVER'])->count(),
            'ready_isbn' => $projects->where('status', 'SIAP_PENGAJUAN_ISBN')->count(),
            'ready_print' => $projects->whereIn('status', ['SIAP_CETAK', 'TERBIT'])->count(),
            'books' => $booksCount,
        ];

        return view('admin.dashboard', compact('projects', 'stats'));
    }

    public function showProject(ManuscriptProject $project)
    {
        $project->load(['proposals', 'logs', 'package']);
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
            return back()->with('success', 'Agent 0 selesai membuat 3 Bahasa Desain Cover + Mockup 3D!');
        } catch (\Throwable $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function injectIsbn(Request $request, ManuscriptProject $project, FaqihAgentService $agent)
    {
        $data = $request->validate([
            'type' => 'required|in:ISBN,QRCBN',
            'code' => 'required|string|max:50',
        ]);

        try {
            $agent->injectIsbn($project, $data['type'], trim($data['code']));
            return back()->with('success', "{$data['type']} {$data['code']} berhasil disuntikkan ke Halaman Hak Cipta (DOCX+PDF) & Barcode Cover Belakang!");
        } catch (\Throwable $e) {
            return back()->with('error', 'Gagal menyuntikkan ISBN: ' . $e->getMessage());
        }
    }

    public function publishToCatalog(Request $request, ManuscriptProject $project)
    {
        $data = $request->validate([
            'price' => 'required|integer|min:15000',
            'category' => 'required|string|max:80',
        ]);

        // Salin cover yang disetujui ke public/covers agar tampil di Katalog Umum
        $coverUrl = '/covers/sujud-yang-menuntun.jpg';
        if ($project->approved_cover_front_path && file_exists($project->approved_cover_front_path)) {
            $destName = $project->slug . '.png';
            $destPath = public_path('covers/' . $destName);
            copy($project->approved_cover_front_path, $destPath);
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
            'whatsapp_buy_url' => 'https://wa.me/' . config('faqih.whatsapp') . '?text=' . urlencode("Halo Faqih Publishing, saya ingin memesan buku \"{$project->title}\""),
            'is_new_release' => true,
        ]);

        $project->update(['status' => 'TERBIT']);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => 'Admin Redaksi',
            'action' => 'PUBLISHED_TO_CATALOG',
            'message' => "Buku \"{$project->title}\" resmi dirilis ke Katalog Online Faqih Publishing!",
        ]);

        return back()->with('success', 'Buku resmi diterbitkan ke Katalog Publik Faqih Publishing!');
    }
}
