<?php

namespace App\Http\Controllers;

use App\Models\CoverProposal;
use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Services\FaqihAgentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthorPortalController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $projects = $user->isAdmin()
            ? ManuscriptProject::with('proposals')->latest()->get()
            : ManuscriptProject::with('proposals')
                ->where(fn ($q) => $q->where('user_id', $user->id)->orWhere('author_email', $user->email))
                ->latest()->get();

        return view('portal.index', compact('projects'));
    }

    public function show(string $slug)
    {
        $project = ManuscriptProject::with(['proposals', 'logs', 'package'])
            ->where('slug', $slug)
            ->firstOrFail();

        $this->authorizeProject($project);

        $proposalsByVersion = $project->proposals->groupBy('version');
        $proofreadingText = ($project->proofreading_report_md && file_exists($project->proofreading_report_md))
            ? file_get_contents($project->proofreading_report_md)
            : null;
        $qcText = ($project->qc_report_md && file_exists($project->qc_report_md))
            ? file_get_contents($project->qc_report_md)
            : null;

        return view('portal.project', compact('project', 'proposalsByVersion', 'proofreadingText', 'qcText'));
    }

    public function requestCoverRevision(Request $request, ManuscriptProject $project, FaqihAgentService $agent)
    {
        $this->authorizeProject($project);

        $data = $request->validate([
            'base_choice' => 'required|string',
            'notes' => 'required|string|max:1000',
            'title_color' => 'nullable|string|max:20',
            'title_scale' => 'nullable|numeric|min:0.7|max:1.5',
            'title_font' => 'nullable|string|max:60',
            'preset' => 'nullable|string|max:40',
        ]);

        try {
            $agent->reviseCover($project, $data['base_choice'], $data['notes'], $data);
            return back()->with('success', 'Revisi cover versi baru berhasil dibuat AI Agent! Silakan tinjau hasilnya di bawah.');
        } catch (\Throwable $e) {
            return back()->with('error', 'Gagal memproses revisi cover: ' . $e->getMessage());
        }
    }

    public function approveCover(Request $request, ManuscriptProject $project, CoverProposal $proposal, FaqihAgentService $agent)
    {
        $this->authorizeProject($project);
        abort_if($proposal->project_id !== $project->id, 403);

        try {
            $agent->approveCoverAndProduce($project, $proposal);
            return back()->with('success', "Cover {$proposal->version}/{$proposal->option_id} dikonfirmasi! AI Agent telah menyelesaikan Proofreading EYD V, Auto-Layout Word/PDF, Cover Full Wrap, QC, dan Paket Perpusnas RI.");
        } catch (\Throwable $e) {
            return back()->with('error', 'Terjadi kendala saat menjalankan AI Layout Pipeline: ' . $e->getMessage());
        }
    }

    public function approveManuscript(ManuscriptProject $project)
    {
        $this->authorizeProject($project);

        $project->update([
            'author_approved_manuscript_at' => now(),
            'status' => $project->isbn_code ? 'SIAP_CETAK' : 'SIAP_PENGAJUAN_ISBN',
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'AUTHOR_ACC_MANUSCRIPT',
            'message' => 'Penulis telah menyetujui (ACC) Preview Naskah & Cover Full Wrap. Siap pengajuan ISBN ke Perpustakaan Nasional RI.',
        ]);

        return back()->with('success', 'Terima kasih! Preview naskah telah di-ACC. Tim Redaksi Faqih Publishing segera mengajukan ISBN ke Perpusnas RI.');
    }

    public function serveCoverAsset(CoverProposal $proposal, string $kind)
    {
        $path = $kind === 'mockup' ? $proposal->mockup_path : $proposal->front_path;
        abort_unless($path && file_exists($path), 404);
        return response()->file($path);
    }

    public function serveProjectFile(ManuscriptProject $project, string $type)
    {
        $this->authorizeProject($project);

        $map = [
            'preview_pdf' => $project->preview_pdf_path,
            'clean_pdf' => $project->clean_pdf_path,
            'clean_docx' => $project->clean_docx_path,
            'fullwrap' => $project->fullwrap_cover_path,
            'approved_cover' => $project->approved_cover_front_path,
            'perpusnas_prelim' => $project->perpusnas_prelim_pdf,
            'perpusnas_dummy' => $project->perpusnas_dummy_pdf,
            'perpusnas_surat' => $project->perpusnas_surat_docx,
            'perpusnas_metadata' => $project->perpusnas_metadata_md,
            'perpusnas_audit' => $project->perpusnas_audit_md,
        ];

        $file = $map[$type] ?? null;
        abort_unless($file && file_exists($file), 404, 'Berkas belum tersedia.');

        // Penulis biasa hanya boleh mengunduh preview PDF / fullwrap / surat keaslian, sedangkan admin bisa akses semua file cetak mentah
        if (!Auth::user()->isAdmin() && in_array($type, ['clean_pdf', 'clean_docx', 'perpusnas_dummy'], true)) {
            abort(403, 'Berkas master cetak hanya tersedia untuk Tim Redaksi.');
        }

        $inlineTypes = ['preview_pdf', 'clean_pdf', 'fullwrap', 'approved_cover', 'perpusnas_prelim', 'perpusnas_dummy'];
        if (in_array($type, $inlineTypes, true) && !request()->boolean('download')) {
            return response()->file($file);
        }

        return response()->download($file);
    }

    protected function authorizeProject(ManuscriptProject $project): void
    {
        $user = Auth::user();
        if ($user->isAdmin()) {
            return;
        }
        if ($project->user_id !== $user->id && $project->author_email !== $user->email) {
            abort(403, 'Anda tidak memiliki akses ke proyek naskah ini.');
        }
    }
}
