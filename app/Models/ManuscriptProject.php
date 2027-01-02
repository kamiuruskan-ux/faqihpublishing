<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ManuscriptProject extends Model
{
    protected $guarded = [];

    protected $casts = [
        'author_approved_manuscript_at' => 'datetime',
        'statement_uploaded_at' => 'datetime',
        'publishing_fee_verified_at' => 'datetime',
        'author_print_order_paid_at' => 'datetime',
        'stage_deadlines' => 'array',
        'current_stage_deadline' => 'date',
        'google_drive_files' => 'array',
        'promo_kit' => 'array',
    ];

    public function package()
    {
        return $this->belongsTo(PublishingPackage::class, 'package_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function proposals()
    {
        return $this->hasMany(CoverProposal::class, 'project_id')->orderByDesc('id');
    }

    public function logs()
    {
        return $this->hasMany(ProjectLog::class, 'project_id')->latest();
    }

    public function messages()
    {
        return $this->hasMany(ProjectMessage::class, 'project_id')->orderBy('created_at');
    }

    public function royalties()
    {
        return $this->hasMany(RoyaltyRecord::class, 'project_id')->latest();
    }

    public function socialPosts()
    {
        return $this->hasMany(SocialPost::class, 'project_id')->latest();
    }

    public function printOrders()
    {
        return $this->hasMany(AuthorPrintOrder::class, 'project_id')->latest();
    }

    public function manualInvoices()
    {
        return $this->hasMany(ManualInvoice::class, 'project_id')->latest();
    }

    public function book()
    {
        return $this->hasOne(Book::class, 'project_id');
    }

    public static function generateProjectNumber(): string
    {
        $year = date('Y');
        $seq = (int) self::max('id') + 1;
        do {
            $num = 'FKP-' . $year . '-' . str_pad((string) $seq, 3, '0', STR_PAD_LEFT);
            $seq++;
        } while (self::where('project_number', $num)->exists());

        return $num;
    }

    public function unreadMessagesForAdmin(): int
    {
        return $this->messages
            ->where('sender_role', 'author')
            ->whereNull('read_by_admin_at')
            ->count();
    }

    public function unreadMessagesForAuthor(): int
    {
        return $this->messages
            ->where('sender_role', 'admin')
            ->whereNull('read_by_author_at')
            ->count();
    }

    public function displayProjectNumber(): string
    {
        return $this->project_number ?: ('FKP-' . ($this->publish_year ?: date('Y')) . '-' . str_pad((string) $this->id, 3, '0', STR_PAD_LEFT));
    }

    public function displayBookSize(): string
    {
        return match (strtolower(trim((string) $this->book_size))) {
            'a5', '' => 'A5 (14,8 × 21 cm)',
            'unesco' => 'UNESCO (15,5 × 23 cm)',
            default => (string) $this->book_size,
        };
    }

    public function canRequestCoverRevision(): bool
    {
        $pkg = $this->package;
        if (!$pkg || !$pkg->allows_cover_revision) {
            return false;
        }
        return $this->cover_revisions_used < $pkg->max_cover_revisions;
    }

    public function remainingCoverRevisions(): int
    {
        $pkg = $this->package;
        if (!$pkg || !$pkg->allows_cover_revision) {
            return 0;
        }
        return max(0, $pkg->max_cover_revisions - $this->cover_revisions_used);
    }

    /**
     * Status SLA otomatis untuk Modul 4 (Pemantauan SLA)
     */
    public function slaStatus(): array
    {
        if (in_array($this->status, ['TERBIT', 'SIAP_CETAK'], true)) {
            return ['code' => 'completed', 'label' => 'Selesai / On Track', 'days' => 0];
        }
        if (!$this->current_stage_deadline) {
            return ['code' => 'unset', 'label' => 'Belum Diatur', 'days' => null];
        }
        $diff = (int) now()->startOfDay()->diffInDays($this->current_stage_deadline->startOfDay(), false);
        if ($diff < 0) {
            return ['code' => 'overdue', 'label' => 'Melewati SLA (' . abs($diff) . ' hari)', 'days' => $diff];
        }
        if ($diff <= 2) {
            return ['code' => 'warning', 'label' => 'Mendekati Tenggat (' . $diff . ' hari)', 'days' => $diff];
        }
        return ['code' => 'ontrack', 'label' => 'Tepat Waktu (' . $diff . ' hari lagi)', 'days' => $diff];
    }

    public function progressPercent(): int
    {
        return match ($this->status) {
            'NASKAH_MASUK' => 15,
            'PROSES_COVER' => 28,
            'MENUNGGU_PILIHAN_PENULIS' => 40,
            'REVISI_COVER' => 45,
            'COVER_DISETUJUI_PENULIS' => 55,
            'PROSES_LAYOUT' => 65,
            'MENUNGGU_APPROVAL_NASKAH' => 78,
            'SIAP_PENGAJUAN_ISBN' => 88,
            'SIAP_CETAK' => 95,
            'TERBIT' => 100,
            default => 10,
        };
    }

    public function statusLabel(): string
    {
        return match ($this->status) {
            'NASKAH_MASUK' => 'Naskah Diterima Redaksi',
            'PROSES_COVER' => 'Perancangan Desain Cover',
            'MENUNGGU_PILIHAN_PENULIS' => 'Menunggu Pilihan Cover Penulis',
            'REVISI_COVER' => 'Permintaan Revisi Cover',
            'COVER_DISETUJUI_PENULIS' => 'Cover Disetujui — Antrean Tata Letak',
            'PROSES_LAYOUT' => 'Proses Tata Letak & Pracetak',
            'MENUNGGU_APPROVAL_NASKAH' => 'Menunggu ACC Dummy Naskah',
            'SIAP_PENGAJUAN_ISBN' => 'Proses Pengajuan ISBN Perpusnas',
            'SIAP_CETAK' => 'ISBN Terbit — Siap Cetak',
            'TERBIT' => 'Buku Resmi Terbit',
            default => $this->status,
        };
    }
}
