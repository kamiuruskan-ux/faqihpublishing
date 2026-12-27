<?php

namespace App\Services;

use App\Models\CoverProposal;
use App\Models\ManuscriptProject;
use App\Models\ProductionJob;
use App\Models\ProjectLog;
use Illuminate\Support\Facades\Process;
use RuntimeException;

class FaqihAgentService
{
    protected string $agentPath;
    protected string $nodeBin;

    public function __construct()
    {
        $this->agentPath = rtrim((string) config('faqih.agent_path'), '\\/');
        $this->nodeBin = config('faqih.node_binary', 'node');
    }

    public function hasLocalStudio(): bool
    {
        return $this->agentPath !== '' && file_exists($this->agentPath . DIRECTORY_SEPARATOR . 'orchestrator.js');
    }

    protected function runOrchestrator(array $args, int $timeout = 240): string
    {
        $orchestrator = $this->agentPath . DIRECTORY_SEPARATOR . 'orchestrator.js';
        if (!file_exists($orchestrator)) {
            throw new RuntimeException('Layanan studio sedang memproses antrean. Silakan coba beberapa saat lagi.');
        }

        $command = array_merge([$this->nodeBin, $orchestrator], $args);
        $result = Process::timeout($timeout)
            ->path($this->agentPath)
            ->run($command);

        $output = trim($result->output() . "\n" . $result->errorOutput());
        if ($result->failed()) {
            throw new RuntimeException('Terjadi kendala saat memproses berkas produksi. Silakan periksa format naskah (.docx) dan coba kembali.');
        }

        return $output;
    }

    public function syncCoverHistory(ManuscriptProject $project): void
    {
        $histFile = $this->agentPath . DIRECTORY_SEPARATOR . 'projects' . DIRECTORY_SEPARATOR . $project->slug . DIRECTORY_SEPARATOR . '00_cover_history.json';
        if (!file_exists($histFile)) {
            return;
        }

        $history = json_decode(file_get_contents($histFile), true);
        if (!is_array($history) || empty($history['revisions'])) {
            return;
        }

        $approvedKey = isset($history['approved']['version'], $history['approved']['optionId'])
            ? $history['approved']['version'] . '/' . $history['approved']['optionId']
            : null;

        foreach ($history['revisions'] as $rev) {
            $ver = $rev['version'] ?? 'v1';
            $revNotes = $rev['revisionNotes'] ?? null;
            foreach (($rev['options'] ?? []) as $opt) {
                $optId = $opt['id'] ?? 'option-1';
                $key = "{$ver}/{$optId}";
                CoverProposal::updateOrCreate(
                    [
                        'project_id' => $project->id,
                        'version' => $ver,
                        'option_id' => $optId,
                    ],
                    [
                        'design_language' => $opt['designLanguage'] ?? 'ABSTRAK',
                        'name' => $opt['name'] ?? $optId,
                        'mood' => $opt['mood'] ?? null,
                        'prompt' => $opt['prompt'] ?? null,
                        'front_path' => $opt['frontPath'] ?? '',
                        'mockup_path' => $opt['mockupPath'] ?? null,
                        'mockup_photo_path' => $opt['mockupPhotoPath'] ?? null,
                        'art_path' => $opt['artPath'] ?? null,
                        'revision_notes' => $revNotes,
                        'is_approved' => $approvedKey === $key,
                    ]
                );
            }
        }
    }

    public function syncProjectState(ManuscriptProject $project): void
    {
        $stateFile = $this->agentPath . DIRECTORY_SEPARATOR . 'projects' . DIRECTORY_SEPARATOR . $project->slug . DIRECTORY_SEPARATOR . 'project_state.json';
        if (!file_exists($stateFile)) {
            return;
        }

        $state = json_decode(file_get_contents($stateFile), true);
        if (!is_array($state)) {
            return;
        }

        $out = $state['outputs'] ?? [];
        $project->update([
            'actual_pages' => $state['totalPages'] ?? $project->actual_pages,
            'kolasi' => $state['kolasiPerpusnas'] ?? $project->kolasi,
            'spine_mm' => isset($state['spineMm']) ? $state['spineMm'] . ' mm' : $project->spine_mm,
            'approved_cover_front_path' => $state['approvedCover']['frontPath'] ?? $project->approved_cover_front_path,
            'preview_pdf_path' => $out['previewWatermarkPdf'] ?? $project->preview_pdf_path,
            'clean_pdf_path' => $out['cleanPdf'] ?? $project->clean_pdf_path,
            'clean_docx_path' => $out['cleanDocx'] ?? $project->clean_docx_path,
            'fullwrap_cover_path' => $out['fullWrapCover'] ?? $project->fullwrap_cover_path,
            'perpusnas_prelim_pdf' => $out['perpusnasPrelimPdf'] ?? $project->perpusnas_prelim_pdf,
            'perpusnas_dummy_pdf' => isset($out['perpusnasPackDir']) ? $out['perpusnasPackDir'] . DIRECTORY_SEPARATOR . '02_Dummy_Buku_Lengkap_Perpusnas.pdf' : $project->perpusnas_dummy_pdf,
            'perpusnas_surat_docx' => isset($out['perpusnasPackDir']) ? $out['perpusnasPackDir'] . DIRECTORY_SEPARATOR . '04_Surat_Pernyataan_Keaslian.docx' : $project->perpusnas_surat_docx,
            'perpusnas_metadata_md' => isset($out['perpusnasPackDir']) ? $out['perpusnasPackDir'] . DIRECTORY_SEPARATOR . '05_Form_Metadata_Perpusnas.md' : $project->perpusnas_metadata_md,
            'perpusnas_audit_md' => $out['perpusnasAudit'] ?? $project->perpusnas_audit_md,
            'qc_report_md' => $out['qcReport'] ?? $project->qc_report_md,
            'proofreading_report_md' => $out['proofreadingReport'] ?? $project->proofreading_report_md,
            'qc_verdict' => $state['qcVerdict'] ?? $project->qc_verdict,
            'perpusnas_verdict' => $state['perpusnasVerdict'] ?? $project->perpusnas_verdict,
        ]);
    }

    public function proposeCovers(ManuscriptProject $project): string
    {
        if (!$this->hasLocalStudio()) {
            ProductionJob::create([
                'project_id' => $project->id,
                'job_type' => 'propose_covers',
                'payload' => [
                    'title' => $project->title,
                    'author' => $project->author_name,
                    'genre' => $project->genre,
                ],
                'status' => 'queued',
            ]);
            $project->update(['status' => 'PROSES_COVER']);
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => 'Tim Redaksi',
                'action' => 'ANTREAN_DESAIN_COVER',
                'message' => 'Permintaan perancangan 3 konsep desain sampul beserta Mockup 3D & Foto Studio telah diteruskan ke Studio Desain.',
            ]);
            return 'QUEUED';
        }

        if (!$project->manuscript_docx_path || !file_exists($project->manuscript_docx_path)) {
            throw new RuntimeException('Berkas naskah (.docx) belum tersedia pada proyek ini.');
        }

        $args = [
            'cover-propose',
            '--input', $project->manuscript_docx_path,
            '--project', $project->slug,
            '--title', $project->title,
            '--author', $project->author_name,
            '--edition', $project->edition,
            '--year', $project->publish_year,
            '--id-type', $project->publishing_type,
        ];
        if (in_array($project->genre, ['novel', 'academic'], true)) {
            $args[] = '--genre';
            $args[] = $project->genre;
        }

        $log = $this->runOrchestrator($args, 180);
        $this->syncCoverHistory($project);

        $project->update([
            'status' => 'MENUNGGU_PILIHAN_PENULIS',
            'ai_last_log' => $log,
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => 'Tim Desain Redaksi',
            'action' => 'DESAIN_COVER',
            'message' => '3 opsi desain sampul (Abstrak, Berkarakter, Tipografi) lengkap dengan Mockup 3D & Foto Studio telah disiapkan untuk ditinjau penulis.',
        ]);

        return $log;
    }

    public function reviseCover(ManuscriptProject $project, string $baseChoice, string $notes, array $opts = []): string
    {
        if (!$this->hasLocalStudio()) {
            ProductionJob::create([
                'project_id' => $project->id,
                'job_type' => 'revise_cover',
                'payload' => [
                    'base_choice' => $baseChoice,
                    'notes' => $notes,
                    'title_color' => $opts['title_color'] ?? null,
                    'title_scale' => $opts['title_scale'] ?? null,
                    'title_font' => $opts['title_font'] ?? null,
                    'preset' => $opts['preset'] ?? null,
                ],
                'status' => 'queued',
            ]);
            $project->update(['status' => 'REVISI_COVER']);
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => 'Tim Redaksi',
                'action' => 'ANTREAN_REVISI_COVER',
                'message' => "Instruksi revisi sampul ({$baseChoice}) telah diteruskan ke Studio Desain.",
            ]);
            return 'QUEUED';
        }

        $args = [
            'cover-revise',
            '--project', $project->slug,
            '--base', $baseChoice,
            '--notes', $notes,
        ];
        if (!empty($opts['title_color']) && $opts['title_color'] !== 'auto') {
            $args[] = '--title-color';
            $args[] = $opts['title_color'];
        }
        if (!empty($opts['title_scale'])) {
            $args[] = '--title-scale';
            $args[] = (string) $opts['title_scale'];
        }
        if (!empty($opts['title_font'])) {
            $args[] = '--title-font';
            $args[] = $opts['title_font'];
        }
        if (!empty($opts['preset'])) {
            $args[] = '--preset';
            $args[] = $opts['preset'];
        }

        $log = $this->runOrchestrator($args, 180);
        $this->syncCoverHistory($project);

        $project->update([
            'status' => 'MENUNGGU_PILIHAN_PENULIS',
            'pending_revision_base' => null,
            'pending_revision_notes' => null,
            'ai_last_log' => $log,
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => 'Tim Desain Redaksi',
            'action' => 'REVISI_COVER',
            'message' => "Revisi sampul baru telah selesai dibuat berdasarkan {$baseChoice}. Catatan: \"{$notes}\"",
        ]);

        return $log;
    }

    public function approveCoverAndProduce(ManuscriptProject $project, CoverProposal $proposal): string
    {
        $choice = "{$proposal->version}/{$proposal->option_id}";
        $project->proposals()->update(['is_approved' => false]);
        $proposal->update(['is_approved' => true]);
        $project->update([
            'approved_cover_version' => $proposal->version,
            'approved_cover_option' => $proposal->option_id,
            'approved_cover_front_path' => $proposal->front_path,
            'status' => 'PROSES_LAYOUT',
        ]);

        if (!$this->hasLocalStudio()) {
            ProductionJob::create([
                'project_id' => $project->id,
                'job_type' => 'process_layout',
                'payload' => [
                    'choice' => $choice,
                    'book_size' => $project->book_size ?: 'a5',
                    'paper_type' => $project->paper_type ?: 'bookpaper55',
                ],
                'status' => 'queued',
            ]);
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => 'Tim Redaksi',
                'action' => 'ANTREAN_TATA_LETAK',
                'message' => "Instruksi tata letak isi buku, penyuntingan EYD V, sampul cetak full wrap, dan berkas ISBN Perpusnas (tema {$choice}) telah diteruskan ke Divisi Pracetak.",
            ]);
            return 'QUEUED';
        }

        $args = [
            'cover-approve',
            '--project', $project->slug,
            '--choice', $choice,
            '--edition', $project->edition,
            '--year', $project->publish_year,
            '--id-type', $project->publishing_type,
            '--size', $project->book_size ?: 'a5',
            '--paper', $project->paper_type ?: 'bookpaper55',
        ];
        if ($project->manuscript_docx_path && file_exists($project->manuscript_docx_path)) {
            $args[] = '--input';
            $args[] = $project->manuscript_docx_path;
        }
        if (in_array($project->genre, ['novel', 'academic'], true)) {
            $args[] = '--genre';
            $args[] = $project->genre;
        }

        $log = $this->runOrchestrator($args, 300);

        $project->proposals()->update(['is_approved' => false]);
        $proposal->update(['is_approved' => true]);

        $project->update([
            'approved_cover_version' => $proposal->version,
            'approved_cover_option' => $proposal->option_id,
            'approved_cover_front_path' => $proposal->front_path,
            'status' => 'MENUNGGU_APPROVAL_NASKAH',
            'ai_last_log' => $log,
        ]);

        $this->syncProjectState($project);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => 'Tim Tata Letak & Pracetak',
            'action' => 'LAYOUT_SELESAI',
            'message' => "Penyuntingan EYD V, tata letak isi buku, sampul cetak full wrap, audit QC, dan berkas pengajuan ISBN Perpusnas telah selesai disiapkan.",
        ]);

        return $log;
    }

    public function injectIsbn(ManuscriptProject $project, string $type, string $code): string
    {
        if (!$this->hasLocalStudio()) {
            $project->update([
                'publishing_type' => $type,
                'isbn_code' => $code,
                'status' => 'SIAP_CETAK',
            ]);
            ProductionJob::create([
                'project_id' => $project->id,
                'job_type' => 'inject_isbn',
                'payload' => ['type' => $type, 'code' => $code],
                'status' => 'queued',
            ]);
            ProjectLog::create([
                'project_id' => $project->id,
                'actor' => 'Divisi Legalitas & ISBN',
                'action' => 'ISBN_TERBIT',
                'message' => "{$type} {$code} telah dicatat dan diteruskan ke Divisi Pracetak untuk pembaruan halaman hak cipta dan barcode sampul belakang.",
            ]);
            return 'QUEUED';
        }

        $args = [
            'inject-isbn',
            '--project', $project->slug,
            '--type', $type,
            '--code', $code,
        ];

        $log = $this->runOrchestrator($args, 180);
        $this->syncProjectState($project);

        $project->update([
            'publishing_type' => $type,
            'isbn_code' => $code,
            'status' => 'SIAP_CETAK',
            'ai_last_log' => $log,
        ]);

        ProjectLog::create([
            'project_id' => $project->id,
            'actor' => 'Divisi Legalitas & ISBN',
            'action' => 'ISBN_TERBIT',
            'message' => "{$type} {$code} telah dipasang pada halaman hak cipta dan barcode sampul belakang. Master cetak siap naik produksi.",
        ]);

        return $log;
    }
}
