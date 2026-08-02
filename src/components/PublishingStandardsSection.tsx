import React, { useState } from 'react';
import { downloadSuratKeaslianDoc } from '../lib/documentGenerator';
import { Award, QrCode, FileText, CheckCircle2, Download, Copy, ExternalLink, AlertCircle, ShieldCheck, X } from 'lucide-react';

export const PublishingStandardsSection: React.FC = () => {
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const authenticityTemplateText = `SURAT PERNYATAAN KEASLIAN KARYA DAN BEBAS PLAGIARISME

Yang bertanda tangan di bawah ini:

Nama Lengkap       : [Isi Nama Lengkap Penulis beserta Gelar]
NIK / No. KTP      : [Isi Nomor KTP Penulis]
Alamat Lengkap     : [Isi Alamat Domisili]
No. HP / WhatsApp  : [Isi Nomor WA]
Email              : [Isi Email Penulis]

Dengan ini menyatakan dengan sesungguhnya bahwa naskah buku yang berjudul:
" [ISI JUDUL BUKU LENGKAP] "

1. Adalah benar-benar karya asli (original) ciptaan saya sendiri, bukan hasil jiplakan, penerjemahan tanpa izin, atau plagiarisme dari karya orang lain baik sebagian maupun seluruhnya.
2. Naskah ini belum pernah diterbitkan di penerbit lain yang terikat kontrak hak cipta eksklusif.
3. Naskah ini tidak mengandung unsur SARA, ujaran kebencian, pornografi, maupun pelanggaran hukum Republik Indonesia.
4. Apabila di kemudian hari terbukti terdapat pelanggaran Hak Cipta atau klaim dari pihak ketiga atas naskah ini, saya bersedia bertanggung jawab secara penuh secara hukum dan membebaskan pihak CV Faqih Karya Publishing dari segala tuntutan hukum.

Demikian Surat Pernyataan ini saya buat dengan sebenarnya dalam keadaan sadar dan tanpa paksaan dari pihak manapun, untuk dipergunakan sebagai syarat pengurusan legalitas ISBN di Perpustakaan Nasional Republik Indonesia (Perpusnas RI).

[ Kota, Tanggal Bulan Tahun ]
Yang Menyatakan,

( Materai Rp 10.000 )

________________________
[ Nama Lengkap & Tanda Tangan Penulis ]`;

  const handleCopy = () => {
    navigator.clipboard.writeText(authenticityTemplateText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="py-16 bg-slate-900 border-y border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
            Standar Legalitas Buku
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white">
            Perbandingan Legalitas: <span className="text-amber-400">ISBN</span> vs <span className="text-sky-400">QRCBN</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Pahami perbedaan antara nomor ISBN resmi Perpustakaan Nasional RI dan QRCBN digital agar Anda dapat memilih jenis penerbitan yang paling sesuai dengan kebutuhan naskah Anda.
          </p>
        </div>

        {/* Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Card 1: ISBN */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-950 border border-amber-500/30 hover:border-amber-500/60 transition-all space-y-6 relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 px-4 py-1.5 bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider rounded-bl-2xl border-b border-l border-amber-500/30">
              Standar Formal Perpusnas RI
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Award className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-white">ISBN (International Standard Book Number)</h3>
                <p className="text-xs text-amber-400 font-medium">Lembaga Resmi: Perpusnas RI (Perpustakaan Nasional)</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Pengodean internasional resmi 13 digit untuk buku cetak dan e-book yang terdaftar dalam database Perpusnas RI. Sangat cocok untuk <strong className="text-white">Dosen, Guru, Peneliti, dan Buku Akademik (KUM/PAK)</strong>.
            </p>

            <div className="space-y-3 text-xs border-t border-slate-800 pt-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-slate-200"><strong>Pengurusan:</strong> Diproses oleh CV Faqih ke portal Perpusnas RI (3-7 hari kerja).</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-slate-200"><strong>Wajib Deposit Buku:</strong> Penulis/Penerbit wajib menyerahkan 2 eksemplar ke Perpusnas RI & 1 eksemplar ke Perpusda.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-amber-300 font-semibold">
                  Syarat Wajib: Wajib mengunggah Surat Statement Keaslian Karya (Bermaterai Rp 10.000).
                </span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowTemplateModal(true)}
                className="w-full py-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs transition-all flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" />
                <span>Lihat & Unduh Template Surat Pernyataan Keaslian</span>
              </button>
            </div>
          </div>

          {/* Card 2: QRCBN */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-950 border border-sky-500/30 hover:border-sky-500/60 transition-all space-y-6 relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 px-4 py-1.5 bg-sky-500/20 text-sky-300 text-[10px] font-bold uppercase tracking-wider rounded-bl-2xl border-b border-l border-sky-500/30">
              Penerbitan Digital / Instant
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <QrCode className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-white">QRCBN (Quick Response Code Book Number)</h3>
                <p className="text-xs text-sky-400 font-medium">Standar Digital: Asosiasi Penerbit & Barcode Nasional</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Pengodean buku berbasis QR Code terintegrasi server verifikasi digital. Sangat praktis untuk <strong className="text-white">Buku Antologi, Komik, Modul Praktikum, Novel Indie, & E-Book Cepat</strong>.
            </p>

            <div className="space-y-3 text-xs border-t border-slate-800 pt-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span className="text-slate-200"><strong>Proses Cepat 1x24 Jam:</strong> Bebas antrean Perpusnas RI, langsung terbit dan berbarcode.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span className="text-slate-200"><strong>Bebas Wajib Deposit:</strong> Tidak perlu mencetak dan mengirim eksemplar fisik ke deposit nasional.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span className="text-slate-200"><strong>Sertifikat Digital:</strong> Dilengkapi QR Barcode resmi yang bisa discan langsung oleh pembaca.</span>
              </div>
            </div>

            <div className="pt-2">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Cocok untuk cetak jumlah terbatas / POD</span>
                <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">Terbit Cepat</span>
              </div>
            </div>
          </div>

        </div>

        {/* Template Modal */}
        {showTemplateModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl relative animate-scaleIn">
              
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-white text-lg">
                      Template Surat Statement Keaslian Karya
                    </h3>
                    <p className="text-xs text-slate-400">
                      Syarat Mutlak Pengurusan ISBN di Perpusnas RI oleh CV Faqih
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowTemplateModal(false)}
                  className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-4 flex-grow">
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Salin atau unduh teks di bawah ini, sesuaikan variabel dalam tanda kurung siku [ ], cetak di atas kertas A4, tempelkan materai Rp 10.000, ttd penulis, lalu upload saat pengajuan naskah.
                  </span>
                </div>

                <pre className="p-5 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed select-all">
                  {authenticityTemplateText}
                </pre>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-slate-800 bg-slate-950 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400 font-mono">
                  {copied ? '✓ Teks berhasil disalin!' : 'Klik tombol di kanan untuk menyalin'}
                </span>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => downloadSuratKeaslianDoc()}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download .doc</span>
                  </button>
                  <button
                    onClick={handleCopy}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow"
                  >
                    <Copy className="w-4 h-4" />
                    <span>{copied ? 'Tersalin!' : 'Salin Teks'}</span>
                  </button>
                  <button
                    onClick={() => setShowTemplateModal(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs"
                  >
                    Tutup
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
