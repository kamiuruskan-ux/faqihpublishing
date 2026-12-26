<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ManuscriptProject extends Model
{
    protected $guarded = [];

    protected $casts = [
        'author_approved_manuscript_at' => 'datetime',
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

    public function progressPercent(): int
    {
        return match ($this->status) {
            'NASKAH_MASUK' => 15,
            'PROSES_COVER_AI' => 25,
            'MENUNGGU_PILIHAN_PENULIS', 'REVISI_COVER' => 40,
            'PROSES_LAYOUT_AI' => 55,
            'MENUNGGU_APPROVAL_NASKAH' => 70,
            'SIAP_PENGAJUAN_ISBN' => 85,
            'SIAP_CETAK' => 95,
            'TERBIT' => 100,
            default => 10,
        };
    }

    public function statusLabel(): string
    {
        return match ($this->status) {
            'NASKAH_MASUK' => 'Naskah Masuk',
            'PROSES_COVER_AI' => 'AI Membuat 3 Opsi Cover',
            'MENUNGGU_PILIHAN_PENULIS' => 'Menunggu Pilihan Cover Penulis',
            'REVISI_COVER' => 'Revisi Cover Sedang Diproses',
            'PROSES_LAYOUT_AI' => 'AI Mengolah Naskah & Layout',
            'MENUNGGU_APPROVAL_NASKAH' => 'Menunggu ACC Preview Naskah',
            'SIAP_PENGAJUAN_ISBN' => 'Siap Pengajuan ISBN Perpusnas',
            'SIAP_CETAK' => 'ISBN Terpasang — Siap Cetak',
            'TERBIT' => 'Buku Resmi Terbit',
            default => $this->status,
        };
    }
}
