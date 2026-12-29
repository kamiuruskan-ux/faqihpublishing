<?php

namespace App\Http\Controllers;

use App\Models\AuthorPrintOrder;
use App\Models\CoverProposal;
use App\Models\ManualInvoice;
use App\Models\ManuscriptProject;
use App\Models\ProjectLog;
use App\Models\ProjectMessage;
use App\Models\RoyaltyRecord;
use App\Services\CmsConfigService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthorPortalController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $projects = $user->isAdmin()
            ? ManuscriptProject::with(['proposals', 'package', 'messages', 'printOrders'])->latest()->get()
            : ManuscriptProject::with(['proposals', 'package', 'messages', 'printOrders'])
                ->where(fn ($q) => $q->where('user_id', $user->id)->orWhere('author_email', $user->email))
                ->latest()->get();

        $projectIds = $projects->pluck('id');

        $royalties = $user->isAdmin()
            ? RoyaltyRecord::latest()->get()
            : RoyaltyRecord::where(function ($q) use ($user, $projectIds) {
                $q->where('author_email', $user->email)
                    ->orWhereIn('project_id', $projectIds);
            })->latest()->get();

        $manualInvoices = $user->isAdmin()
            ? ManualInvoice::where('payment_type', '!=', 'STORE_ORDER')->latest()->take(20)->get()
            : ManualInvoice::where('payment_type', '!=', 'STORE_ORDER')
                ->where(function ($q) use ($user, $projectIds) {
                    $q->where('user_id', $user->id)
                        ->orWhere('customer_email', $user->email)
                        ->orWhereIn('project_id', $projectIds);
                })
                ->latest()
                ->get();

        return view('portal.index', compact('projects', 'royalties', 'manualInvoices'));
    }

    public function show(string $slug)
    {
        $project = ManuscriptProject::with(['proposals', 'logs', 'messages', 'package', 'royalties', 'printOrders', 'manualInvoices'])
            ->where('slug', $slug)
            ->firstOrFail();

        $this->authorizeProject($project);

        // Tandai pesan dari Admin sebagai sudah dibaca oleh Penulis
        if (!Auth::user()->isAdmin()) {
            ProjectMessage::where('project_id', $project->id)
                ->where('sender_role', 'admin')
                ->whereNull('read_by_author_at')
                ->update(['read_by_author_at' => now()]);
        }

        $proposalsByVersion = $project->proposals->groupBy('version');
        $cms = CmsConfigService::all();
        $bankAccounts = $cms['officialBankAccounts'] ?? [];
        $authorRoyalties = RoyaltyRecord::where('project_id', $project->id)
            ->orWhere('author_email', $project->author_email)
            ->latest()->get();

        $projectInvoices = ManualInvoice::where('payment_type', '!=', 'STORE_ORDER')
            ->where(function ($q) use ($project) {
                $q->where('project_id', $project->id)
                    ->orWhere(function ($sub) use ($project) {
                        $sub->where('customer_email', $project->author_email)
                            ->where('book_title', $project->title);
                    });
            })
            ->latest()
            ->get();

        return view('portal.project', compact('project', 'proposalsByVersion', 'bankAccounts', 'authorRoyalties', 'projectInvoices'));
    }

    public function requestCoverRevision(Request $request, ManuscriptProject $project)
    {
        $this->authorizeProject($project);

        if ($project->status === 'REVISI_COVER' && $project->pending_revision_notes) {
            return back()->with('error', 'Permintaan revisi sampul sebelumnya masih dalam antrean Tim Desain Redaksi. Mohon tunggu hasilnya sebelum mengajukan revisi berikutnya.');
        }

        if (!$project->canRequestCoverRevision()) {
            return back()->with('error', 'Fitur permintaan revisi sampul hanya tersedia pada Paket Reguler & Paket Premium (atau kuota revisi Anda telah terpakai). Silakan hubungi Redaksi untuk peningkatan paket.');
        }

        $data = $request->validate([
            'base_choice' => 'required|string|max:60',
            'notes' => 'required|string|max:1200',
        ]);

        DB::transaction(function () use ($project, $data) {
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
                'read_by_author_at' => now(),
            ]);

            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'PERMINTAAN_REVISI_COVER',
                'message' => "Penulis mengajukan revisi sampul ({$data['base_choice']}): \"{$data['notes']}\". Menunggu pemrosesan Tim Desain Redaksi.",
            ]);
        });

        return back()->with('success', 'Permintaan revisi sampul Anda telah diterima Tim Desain Redaksi. Versi pembaruan akan segera tampil di Portal Penulis.');
    }

    public function approveCover(Request $request, ManuscriptProject $project, CoverProposal $proposal)
    {
        $this->authorizeProject($project);
        abort_if($proposal->project_id !== $project->id, 403);

        DB::transaction(function () use ($project, $proposal) {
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
        });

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

    public function uploadManuscriptRevision(Request $request, ManuscriptProject $project)
    {
        $this->authorizeProject($project);
        $request->validate([
            'manuscript' => 'required|file|mimes:docx|max:25600',
            'revision_note' => 'nullable|string|max:500',
        ]);

        $dir = storage_path('app/manuscripts');
        if (!is_dir($dir)) mkdir($dir, 0755, true);
        $oldPath = $project->manuscript_docx_path;
        $fileName = $project->slug . '_rev_' . time() . '.docx';
        $request->file('manuscript')->move($dir, $fileName);
        $newPath = $dir . DIRECTORY_SEPARATOR . $fileName;

        $project->update(['manuscript_docx_path' => $newPath]);

        if ($oldPath && $oldPath !== $newPath && file_exists($oldPath)) {
            @unlink($oldPath);
        }

        $note = trim((string) $request->input('revision_note', ''));
        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'REVISI_NASKAH_PENULIS',
            'message' => 'Penulis mengunggah pembaruan berkas naskah (.docx).' . ($note !== '' ? " Catatan: \"{$note}\"" : ''),
        ]);

        return back()->with('success', 'Pembaruan berkas naskah (.docx) berhasil diunggah ke Tim Redaksi.');
    }

    public function uploadStatement(Request $request, ManuscriptProject $project)
    {
        $this->authorizeProject($project);
        $request->validate(['statement' => 'required|file|mimes:pdf,jpg,jpeg,png,docx|max:10240']);

        $dir = storage_path('app/statements');
        if (!is_dir($dir)) mkdir($dir, 0755, true);
        $oldPath = $project->statement_file_path;
        $origName = $request->file('statement')->getClientOriginalName();
        $name = "surat_{$project->slug}_" . time() . '.' . $request->file('statement')->getClientOriginalExtension();
        $request->file('statement')->move($dir, $name);
        $newPath = $dir . DIRECTORY_SEPARATOR . $name;

        $project->update([
            'statement_file_path' => $newPath,
            'statement_file_name' => $origName,
            'statement_uploaded_at' => now(),
        ]);

        if ($oldPath && $oldPath !== $newPath && file_exists($oldPath)) {
            @unlink($oldPath);
        }

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => Auth::user()->name,
            'action' => 'UPLOAD_SURAT_PERNYATAAN',
            'message' => "Penulis mengunggah Surat Pernyataan Keaslian Karya bermaterai ({$origName}).",
        ]);

        return back()->with('success', 'Surat Pernyataan Keaslian Karya berhasil diunggah ke arsip redaksi.');
    }

    public function sendMessage(Request $request, ManuscriptProject $project)
    {
        $this->authorizeProject($project);
        $data = $request->validate(['message' => 'required|string|max:1500']);
        $isAdmin = Auth::user()->isAdmin();

        ProjectMessage::create([
            'project_id' => $project->id,
            'user_id' => Auth::id(),
            'sender_role' => $isAdmin ? 'admin' : 'author',
            'sender_name' => Auth::user()->name,
            'message' => $data['message'],
            'read_by_admin_at' => $isAdmin ? now() : null,
            'read_by_author_at' => $isAdmin ? null : now(),
        ]);

        return back()->with('success', 'Pesan terkirim.');
    }

    public function uploadFeeReceipt(Request $request, ManuscriptProject $project)
    {
        $this->authorizeProject($project);
        $request->validate(['receipt' => 'required|file|mimes:jpg,jpeg,png,pdf|max:10240']);

        $dir = storage_path('app/receipts');
        if (!is_dir($dir)) mkdir($dir, 0755, true);
        $oldPath = $project->publishing_fee_receipt_path;
        $name = "fee_{$project->slug}_" . time() . '.' . $request->file('receipt')->getClientOriginalExtension();
        $request->file('receipt')->move($dir, $name);
        $newPath = $dir . DIRECTORY_SEPARATOR . $name;

        $project->update([
            'publishing_fee_receipt_path' => $newPath,
            'publishing_fee_status' => 'PendingVerification',
            'publishing_fee_rejection_reason' => null,
        ]);

        if ($oldPath && $oldPath !== $newPath && file_exists($oldPath)) {
            @unlink($oldPath);
        }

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
        if (!$project->author_print_price_per_copy || $project->author_print_price_per_copy < 1000) {
            return back()->with('error', 'Harga cetak khusus penulis untuk buku ini belum ditetapkan oleh Tim Redaksi. Silakan hubungi Redaksi via Chat untuk penetapan harga sesuai ketebalan halaman.');
        }

        $data = $request->validate([
            'copies' => 'required|integer|min:1|max:5000',
            'shipping_address' => 'nullable|string|max:500',
            'receipt' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:10240',
        ]);

        $unitPrice = (int) $project->author_print_price_per_copy;
        $total = $unitPrice * $data['copies'];
        $receiptPath = null;

        if ($request->hasFile('receipt')) {
            $dir = storage_path('app/receipts');
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            $name = "print_{$project->slug}_" . time() . '.' . $request->file('receipt')->getClientOriginalExtension();
            $request->file('receipt')->move($dir, $name);
            $receiptPath = $dir . DIRECTORY_SEPARATOR . $name;
        }

        $status = $receiptPath ? 'PendingVerification' : 'PendingPayment';
        $shippingAddr = $data['shipping_address'] ?? $project->author_print_order_address ?? Auth::user()->address;

        $order = DB::transaction(function () use ($project, $data, $unitPrice, $total, $shippingAddr, $status, $receiptPath) {
            $order = AuthorPrintOrder::create([
                'project_id' => $project->id,
                'user_id' => Auth::id(),
                'order_number' => AuthorPrintOrder::generateOrderNumber($project),
                'copies' => $data['copies'],
                'unit_price' => $unitPrice,
                'total_amount' => $total,
                'shipping_address' => $shippingAddr,
                'status' => $status,
                'receipt_path' => $receiptPath,
            ]);

            // Mirror pesanan terbaru ke kolom proyek untuk kompatibilitas tampilan ringkasan
            $project->update([
                'author_print_order_copies' => $data['copies'],
                'author_print_order_total' => $total,
                'author_print_order_address' => $shippingAddr,
                'author_print_order_status' => $status,
                'author_print_order_receipt_path' => $receiptPath ?: $project->author_print_order_receipt_path,
                'author_print_order_rejection_reason' => null,
            ]);

            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => Auth::user()->name,
                'action' => 'ORDER_CETAK',
                'message' => "Penulis memesan cetak tambahan {$order->order_number}: {$data['copies']} eksemplar (Total Rp " . number_format($total, 0, ',', '.') . ').',
            ]);

            return $order;
        });

        return back()->with('success', "Pesanan cetak {$order->order_number} ({$data['copies']} eksemplar) berhasil tercatat!");
    }

    public function updateProfile(Request $request)
    {
        $user = Auth::user();
        $data = $request->validate([
            'name' => 'required|string|max:160',
            'phone' => 'nullable|string|max:40',
            'address' => 'nullable|string|max:500',
            'bank_account_details' => 'nullable|string|max:250',
            'new_password' => 'nullable|string|min:6|confirmed',
        ]);

        $updates = [
            'name' => $data['name'],
            'phone' => $data['phone'] ?? $user->phone,
            'address' => $data['address'] ?? $user->address,
            'bank_account_details' => $data['bank_account_details'] ?? $user->bank_account_details,
        ];
        if (!empty($data['new_password'])) {
            $updates['password'] = Hash::make($data['new_password']);
        }
        $user->update($updates);

        // Sinkronkan juga ke seluruh proyek milik penulis ini
        ManuscriptProject::where('user_id', $user->id)
            ->orWhere('author_email', $user->email)
            ->update([
                'author_name' => $updates['name'],
                'author_phone' => $updates['phone'] ?? '',
                'author_address' => $updates['address'],
            ]);

        return back()->with('success', 'Profil, rekening royalti & informasi akun penulis berhasil diperbarui.');
    }

    public function invoice(Request $request, string $slug)
    {
        $project = ManuscriptProject::with(['package', 'printOrders'])->where('slug', $slug)->firstOrFail();
        $this->authorizeProject($project);

        $invoiceType = in_array($request->query('type'), ['package', 'print', 'all'], true)
            ? $request->query('type')
            : 'all';
        $printOrder = $request->filled('order')
            ? $project->printOrders->firstWhere('id', (int) $request->query('order'))
            : $project->printOrders->first();
        $cms = CmsConfigService::all();
        $isDownload = $request->boolean('download');
        $isEmbedded = $request->boolean('embed');

        if ($isDownload) {
            $html = view('portal.invoice', compact('project', 'invoiceType', 'printOrder', 'cms', 'isDownload', 'isEmbedded'))->render();
            $safeNum = preg_replace('/[^A-Za-z0-9\-_]/', '_', $project->displayProjectNumber());
            $suffix = $invoiceType === 'all' ? '' : '_' . $invoiceType;
            return response($html, 200, [
                'Content-Type' => 'text/html; charset=UTF-8',
                'Content-Disposition' => "attachment; filename=\"Invoice_{$safeNum}{$suffix}.html\"",
            ]);
        }

        return view('portal.invoice', compact('project', 'invoiceType', 'printOrder', 'cms', 'isDownload', 'isEmbedded'));
    }

    public function showManualInvoice(Request $request, ManualInvoice $invoice)
    {
        $user = Auth::user();
        if (!$user->isAdmin()) {
            $ownsProject = $invoice->project_id && ManuscriptProject::where('id', $invoice->project_id)
                ->where(fn ($q) => $q->where('user_id', $user->id)->orWhere('author_email', $user->email))
                ->exists();
            $ownsEmail = $invoice->customer_email && strtolower($invoice->customer_email) === strtolower($user->email);
            abort_unless($invoice->user_id === $user->id || $ownsProject || $ownsEmail, 403, 'Anda tidak memiliki akses ke invoice ini.');
        }

        $cms = CmsConfigService::all();
        $isDownload = $request->boolean('download');
        $isEmbedded = $request->boolean('embed');
        $backUrl = $user->isAdmin() ? (route('admin.dashboard') . '#royalties') : route('portal.index');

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

    public function serveCoverAsset(CoverProposal $proposal, string $kind)
    {
        abort_unless($proposal->project, 404);
        $this->authorizeProject($proposal->project);

        $path = match ($kind) {
            'mockup' => $proposal->mockup_path,
            'photo' => $proposal->mockup_photo_path ?: $proposal->mockup_path,
            default => $proposal->front_path,
        };
        abort_unless($path && file_exists($path), 404);
        if (request()->boolean('download')) {
            $ext = pathinfo($path, PATHINFO_EXTENSION) ?: 'png';
            $slug = Str::limit($proposal->project?->slug ?: 'cover', 50, '');
            $filename = "{$slug}_{$proposal->version}_{$proposal->option_id}_{$kind}.{$ext}";
            return response()->download($path, $filename);
        }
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
            'statement' => $project->statement_file_path,
        ];

        $file = $map[$type] ?? null;
        abort_unless($file && file_exists($file), 404, 'Berkas belum tersedia.');

        if (!Auth::user()->isAdmin() && in_array($type, ['clean_pdf', 'clean_docx', 'perpusnas_dummy'], true)) {
            abort(403, 'Berkas master cetak hanya tersedia untuk Tim Redaksi.');
        }

        $inlineTypes = ['preview_pdf', 'clean_pdf', 'fullwrap', 'approved_cover', 'perpusnas_prelim', 'perpusnas_dummy', 'fee_receipt', 'print_receipt', 'statement'];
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
        if ($project->user_id !== $user->id && strtolower((string) $project->author_email) !== strtolower((string) $user->email)) {
            abort(403, 'Anda tidak memiliki akses ke proyek naskah ini.');
        }
    }
}
