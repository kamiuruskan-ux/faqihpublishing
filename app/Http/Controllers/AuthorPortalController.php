<?php

namespace App\Http\Controllers;

use App\Models\CoverProposal;
use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Models\ProjectMessage;
use App\Models\RoyaltyRecord;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthorPortalController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $projects = $user->isAdmin()
            ? ManuscriptProject::with(['proposals', 'package'])->latest()->get()
            : ManuscriptProject::with(['proposals', 'package'])
                ->where(fn ($q) => $q->where('user_id', $user->id)->orWhere('author_email', $user->email))
                ->latest()->get();

        $royalties = $user->isAdmin()
            ? RoyaltyRecord::latest()->get()
            : RoyaltyRecord::where('author_email', $user->email)->latest()->get();

        return view('portal.index', compact('projects', 'royalties'));
    }

    public function show(string $slug)
    {
        $project = ManuscriptProject::with(['proposals', 'logs', 'messages', 'package', 'royalties'])
            ->where('slug', $slug)
            ->firstOrFail();

        $this->authorizeProject($project);

        $proposalsByVersion = $project->proposals->groupBy('version');
        $bankAccounts = SiteSetting::getValue('officialBankAccounts', [
            ['bankName' => 'Bank BCA', 'accountNumber' => '783-091-8899', 'accountHolder' => 'CV Faqih Karya Publishing'],
            ['bankName' => 'Bank Mandiri', 'accountNumber' => '137-00-1928-0012', 'accountHolder' => 'CV Faqih Karya Publishing'],
            ['bankName' => 'Bank BRI', 'accountNumber' => '0112-01-002891-50-3', 'accountHolder' => 'CV Faqih Karya Publishing'],
            ['bankName' => 'Bank Syariah Indonesia (BSI)', 'accountNumber' => '718-2930-112', 'accountHolder' => 'CV Faqih Karya Publishing'],
        ]);

        return view('portal.project', compact('project', 'proposalsByVersion', 'bankAccounts'));
    }

    /**
     * Penulis hanya mengajukan permintaan revisi (khusus paket yang mengizinkan revisi cover).
     * Eksekusi pembuatan revisi dilakukan oleh Admin Redaksi.
     */
    public function requestCoverRevision(Request $request, ManuscriptProject $project)
    {
        $this->authorizeProject($project);

        if (!$project->canRequestCoverRevision()) {
            return back()->with('error', 'Fitur permintaan revisi sampul hanya tersedia pada Paket Reguler & Paket Premium (atau kuota revisi Anda telah terpakai). Silakan hubungi Redaksi untuk peningkatan paket.');
        }

        $data = $request->validate([
            'base_choice' => 'required|string|max:60',
            'notes' => 'required|string|max:1200',
        ]);

        $project->update([
            'status' => 'REVISI_COVER',
            'cover_revisions_used' => $project->cover_revisions_used + 1,
            'pending_revision_base' => $data['base_choice'],
            'pending_revision_notes' => $data['notes'],
        ]);

        ProjectMessage::create([
            'project_id' => $project->id,
            'user_id' => Auth::id(),
            'sender_role' => 'author',
            'sender_name' => Auth::user()->name,
            'message' => "[Permintaan Revisi Sampul — {$data['base_choice']}] {$data['notes']}",
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'PERMINTAAN_REVISI_COVER',
            'message' => "Penulis mengajukan revisi sampul ({$data['base_choice']}): \"{$data['notes']}\". Menunggu pemrosesan Tim Desain Redaksi.",
        ]);

        return back()->with('success', 'Permintaan revisi sampul Anda telah diterima Tim Desain Redaksi. Versi pembaruan akan segera tampil di Portal Penulis.');
    }

    /**
     * Penulis memilih & menyetujui sampul favoritnya.
     * Proses layout & pracetak dijalankan oleh Admin Redaksi setelah konfirmasi ini.
     */
    public function approveCover(Request $request, ManuscriptProject $project, CoverProposal $proposal)
    {
        $this->authorizeProject($project);
        abort_if($proposal->project_id !== $project->id, 403);

        $project->proposals()->update(['is_approved' => false]);
        $proposal->update(['is_approved' => true]);

        $project->update([
            'approved_cover_version' => $proposal->version,
            'approved_cover_option' => $proposal->option_id,
            'approved_cover_front_path' => $proposal->front_path,
            'status' => 'COVER_DISETUJUI_PENULIS',
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'COVER_DISETUJUI',
            'message' => "Penulis menyetujui desain sampul {$proposal->name} ({$proposal->version}/{$proposal->option_id}). Menunggu Tim Redaksi memproses tata letak isi buku.",
        ]);

        return back()->with('success', "Terima kasih! Pilihan desain sampul ({$proposal->name}) telah dikonfirmasi. Tim Redaksi akan segera memproses tata letak isi buku Anda.");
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
            'action' => 'ACC_DUMMY_NASKAH',
            'message' => 'Penulis menyetujui (ACC) draf layout & sampul cetak. Siap dilanjutkan ke pengajuan ISBN Perpustakaan Nasional RI.',
        ]);

        return back()->with('success', 'Draf tata letak & sampul telah di-ACC. Tim Legalitas kami segera memproses pengajuan ISBN ke Perpustakaan Nasional RI.');
    }

    public function sendMessage(Request $request, ManuscriptProject $project)
    {
        $this->authorizeProject($project);
        $data = $request->validate(['message' => 'required|string|max:1500']);

        ProjectMessage::create([
            'project_id' => $project->id,
            'user_id' => Auth::id(),
            'sender_role' => Auth::user()->isAdmin() ? 'admin' : 'author',
            'sender_name' => Auth::user()->name,
            'message' => $data['message'],
        ]);

        return back()->with('success', 'Pesan terkirim.');
    }

    public function uploadFeeReceipt(Request $request, ManuscriptProject $project)
    {
        $this->authorizeProject($project);
        $request->validate(['receipt' => 'required|file|mimes:jpg,jpeg,png,pdf|max:10240']);

        $dir = storage_path('app/receipts');
        if (!is_dir($dir)) mkdir($dir, 0755, true);
        $name = "fee_{$project->slug}_" . time() . '.' . $request->file('receipt')->getClientOriginalExtension();
        $request->file('receipt')->move($dir, $name);

        $project->update([
            'publishing_fee_receipt_path' => $dir . DIRECTORY_SEPARATOR . $name,
            'publishing_fee_status' => 'PendingVerification',
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'UPLOAD_BUKTI_BAYAR',
            'message' => 'Penulis mengunggah bukti transfer biaya paket penerbitan. Menunggu verifikasi Tim Keuangan.',
        ]);

        return back()->with('success', 'Bukti transfer biaya penerbitan berhasil diunggah dan menunggu verifikasi Tim Keuangan.');
    }

    public function storePrintOrder(Request $request, ManuscriptProject $project)
    {
        $this->authorizeProject($project);
        $data = $request->validate([
            'copies' => 'required|integer|min:1|max:5000',
            'receipt' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:10240',
        ]);

        $unitPrice = $project->author_print_price_per_copy ?: 25000;
        $total = $unitPrice * $data['copies'];
        $receiptPath = $project->author_print_order_receipt_path;

        if ($request->hasFile('receipt')) {
            $dir = storage_path('app/receipts');
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            $name = "print_{$project->slug}_" . time() . '.' . $request->file('receipt')->getClientOriginalExtension();
            $request->file('receipt')->move($dir, $name);
            $receiptPath = $dir . DIRECTORY_SEPARATOR . $name;
        }

        $project->update([
            'author_print_order_copies' => $data['copies'],
            'author_print_order_total' => $total,
            'author_print_order_status' => $receiptPath ? 'PendingVerification' : 'PendingPayment',
            'author_print_order_receipt_path' => $receiptPath,
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'ORDER_CETAK',
            'message' => "Penulis memesan cetak tambahan {$data['copies']} eksemplar (Total Rp " . number_format($total, 0, ',', '.') . ').',
        ]);

        return back()->with('success', "Pesanan cetak {$data['copies']} eksemplar tercatat!");
    }

    public function invoice(string $slug)
    {
        $project = ManuscriptProject::with('package')->where('slug', $slug)->firstOrFail();
        $this->authorizeProject($project);
        return view('portal.invoice', compact('project'));
    }

    public function serveCoverAsset(CoverProposal $proposal, string $kind)
    {
        $path = match ($kind) {
            'mockup' => $proposal->mockup_path,
            'photo' => $proposal->mockup_photo_path ?: $proposal->mockup_path,
            default => $proposal->front_path,
        };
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
            'fee_receipt' => $project->publishing_fee_receipt_path,
            'print_receipt' => $project->author_print_order_receipt_path,
        ];

        $file = $map[$type] ?? null;
        abort_unless($file && file_exists($file), 404, 'Berkas belum tersedia.');

        if (!Auth::user()->isAdmin() && in_array($type, ['clean_pdf', 'clean_docx', 'perpusnas_dummy'], true)) {
            abort(403, 'Berkas master cetak hanya tersedia untuk Tim Redaksi.');
        }

        $inlineTypes = ['preview_pdf', 'clean_pdf', 'fullwrap', 'approved_cover', 'perpusnas_prelim', 'perpusnas_dummy', 'fee_receipt', 'print_receipt'];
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
