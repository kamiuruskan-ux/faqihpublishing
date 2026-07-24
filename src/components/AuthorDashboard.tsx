import React, { useState } from 'react';
import { BookProject, BookProjectStatus, UserSession } from '../types';
import { 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Download, 
  MessageSquare, 
  Sparkles, 
  ChevronRight, 
  ShieldCheck, 
  User, 
  LogOut, 
  DollarSign, 
  AlertCircle,
  ExternalLink,
  Award,
  BarChart3
} from 'lucide-react';

interface AuthorDashboardProps {
  session: UserSession;
  projects: BookProject[];
  royalties?: any[];
  onLogout: () => void;
  onNavigate: (view: any) => void;
}

const STAGES: { name: BookProjectStatus; label: string; desc: string }[] = [
  { name: 'Draft', label: 'Draf Naskah', desc: 'Naskah masuk ke database redaksi' },
  { name: 'Menunggu Editing', label: 'Proses Editing', desc: 'Pemeriksaan EBI, tata bahasa & alur' },
  { name: 'Desain Cover', label: 'Desain Cover', desc: 'Pembuatan opsi konsep cover buku' },
  { name: 'Layout', label: 'Layout Isi', desc: 'Penataan tata letak halaman & bab' },
  { name: 'Approval Penulis', label: 'Approval Penulis', desc: 'Pemeriksaan dummy PDF oleh penulis' },
  { name: 'Proses ISBN', label: 'Pengajuan ISBN', desc: 'Registrasi nomor ISBN ke Perpusnas RI' },
  { name: 'Upload Marketplace', label: 'Etalase Online', desc: 'Pendaftaran produk di Shopee & Tokopedia' },
  { name: 'Cetak Vendor', label: 'Cetak Percetakan', desc: 'Proses cetak fisik softcover/hardcover' },
  { name: 'Selesai', label: 'Terbit & Dikirim', desc: 'Buku siap dipasarkan & dikirim' }
];

export const AuthorDashboard: React.FC<AuthorDashboardProps> = ({
  session,
  projects,
  royalties,
  onLogout,
  onNavigate
}) => {
  // Find project matching author's project number or email
  const authorProjects = projects.filter(
    (p) => 
      p.projectNumber.toLowerCase() === session.projectNumber?.toLowerCase() ||
      p.authorEmail.toLowerCase() === session.email?.toLowerCase()
  );

  const activeProject = authorProjects[0] || projects[0]; // Fallback to first demo project if none match

  const getCurrentStepIndex = (status: BookProjectStatus) => {
    const idx = STAGES.findIndex((s) => s.name === status);
    return idx >= 0 ? idx : 0;
  };

  const currentStepIdx = getCurrentStepIndex(activeProject.status);

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Top Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-bold flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Portal Resmi Penulis CV Faqih Karya Publishing
              </span>
              <span className="px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-xs">
                No. Proyek: {activeProject.projectNumber}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-white">
              Selamat Datang, {session.authorName || activeProject.authorName}
            </h1>
            <p className="text-slate-400 text-sm max-w-2xl">
              Pantau status pengerjaan naskah Anda, unduh draf layout, berikan persetujuan cover, serta pantau laporan penjualan royalti buku.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={`https://wa.me/6281234567890?text=Halo%20Redaksi%20Faqih%20Publishing,%20saya%20penulis%20dengan%20no%20proyek%20${activeProject.projectNumber}%20ingin%20bertanya`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center gap-2 shadow"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Tanya Redaksi</span>
            </a>

            <button
              onClick={onLogout}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all flex items-center gap-2 border border-slate-700"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Detailed Progress Tracker & Project Overview */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Active Book Card */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider block">
                  Buku Yang Sedang Diproses
                </span>
                <h2 className="font-serif text-2xl font-bold text-white mt-0.5">
                  "{activeProject.title}"
                </h2>
                <p className="text-xs text-slate-400">
                  Genre: {activeProject.genre} • Paket: {activeProject.selectedPackage}
                </p>
              </div>

              <div className="px-4 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-center shrink-0">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">
                  Estimasi Selesai
                </span>
                <span className="text-xs font-bold font-mono text-amber-400">
                  {activeProject.estimatedCompletionDate}
                </span>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">Progress Pengerjaan Total:</span>
                <span className="font-mono font-bold text-sky-400">{activeProject.progressPercent}% Completed</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-950 border border-slate-800 overflow-hidden p-0.5">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-amber-400 transition-all duration-500"
                  style={{ width: `${activeProject.progressPercent}%` }}
                />
              </div>
            </div>

            {/* 9 Stages Interactive Timeline */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                Tahapan Pengerjaan Naskah (9 Step Operations)
              </h3>

              <div className="grid grid-cols-1 gap-3">
                {STAGES.map((stage, idx) => {
                  const isDone = idx < currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  
                  return (
                    <div 
                      key={stage.name}
                      className={`p-4 rounded-2xl border transition-all flex items-start gap-4 ${
                        isCurrent
                          ? 'bg-sky-500/10 border-sky-500/40 shadow-lg shadow-sky-500/5'
                          : isDone
                          ? 'bg-slate-950/60 border-emerald-500/20'
                          : 'bg-slate-950/20 border-slate-800/60 opacity-60'
                      }`}
                    >
                      <div className="shrink-0 mt-0.5">
                        {isDone ? (
                          <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                        ) : isCurrent ? (
                          <div className="w-7 h-7 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center font-extrabold text-xs animate-pulse">
                            {idx + 1}
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-slate-800 text-slate-500 flex items-center justify-center font-bold text-xs">
                            {idx + 1}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className={`text-sm font-bold ${
                            isCurrent ? 'text-sky-300' : isDone ? 'text-emerald-300' : 'text-slate-400'
                          }`}>
                            {stage.label}
                          </h4>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500 text-slate-950">
                              STATUS SAAT INI
                            </span>
                          )}
                          {isDone && (
                            <span className="text-[10px] font-medium text-emerald-400">
                              Selesai
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {stage.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Editorial Notes & Approval Box */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" />
              Catatan Redaksi & Approval Penulis
            </h3>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2">
              <p className="font-semibold text-sky-400">Pesan dari Tim Redaksi Faqih Publishing:</p>
              <p className="leading-relaxed italic text-slate-300">
                "{activeProject.notes || 'Naskah Anda sedang berada dalam tahap penataan layout dan pemeriksaan EBI oleh tim editor senior.'}"
              </p>
            </div>

            {/* Quick Approval Action */}
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-emerald-300">Konfirmasi Approval Layout & Cover</p>
                <p className="text-[11px] text-slate-400">Persetujuan Anda dibutuhkan sebelum berkas dikirim ke portal ISBN Perpusnas.</p>
              </div>

              <a
                href={`https://wa.me/6281234567890?text=Halo%20Redaksi%20Faqih%20Publishing,%20saya%20penulis%20${encodeURIComponent(activeProject.authorName)}%20menyetujui%20layout%20cover%20naskah%20${encodeURIComponent(activeProject.title)}`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all text-center shrink-0"
              >
                Setujui Draft / Acc Terbit
              </a>
            </div>
          </div>

        </div>

        {/* Right 1 Col: Team Info, Documents, ISBN & Royalties */}
        <div className="space-y-6">
          
          {/* Team Info Card */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400">
              Tim Redaksi Penanggung Jawab
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">Editor Senior</span>
                  <span className="font-bold text-white">{activeProject.editorAssigned || 'Dian Permana'}</span>
                </div>
                <Award className="w-5 h-5 text-amber-400" />
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">Desainer Cover & Layouter</span>
                  <span className="font-bold text-white">{activeProject.designerAssigned || 'Fajri Art Studio'}</span>
                </div>
                <Sparkles className="w-5 h-5 text-sky-400" />
              </div>
            </div>
          </div>

          {/* Legal ISBN Card */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Status Legalitas ISBN Perpusnas</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-[10px] text-slate-500 block uppercase">Nomor Registrasi ISBN</span>
              <p className="font-mono font-extrabold text-base text-amber-400">
                {activeProject.isbnNumber || 'Dalam Proses Permohonan Perpusnas'}
              </p>
              <p className="text-[11px] text-slate-400">
                Diterbitkan secara resmi oleh Perpustakaan Nasional Republik Indonesia.
              </p>
            </div>
          </div>

          {/* Sales & Royalty Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                Laporan Royalti Penulis
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                Update Bulanan
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex justify-between items-end border-b border-slate-800/80 pb-2">
                <span className="text-xs text-slate-400">Buku Terjual (Marketplace & Direct):</span>
                <span className="font-mono font-bold text-white text-sm">48 Eksemplar</span>
              </div>

              <div className="flex justify-between items-end">
                <span className="text-xs text-slate-400">Akumulasi Royalti Anda:</span>
                <span className="font-mono font-extrabold text-emerald-400 text-base">Rp 1.440.000</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-normal">
              * Royalty dikirimkan langsung ke rekening penulis setiap tanggal 25 bulan berjalan.
            </p>
          </div>

          {/* Marketplace Links if published */}
          {(activeProject.shopeeLink || activeProject.tokopediaLink) && (
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Etalase Marketplace Resmi
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {activeProject.shopeeLink && (
                  <a
                    href={activeProject.shopeeLink}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-300 font-bold text-xs text-center flex items-center justify-center gap-1 transition-colors"
                  >
                    <span>Shopee Store</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {activeProject.tokopediaLink && (
                  <a
                    href={activeProject.tokopediaLink}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs text-center flex items-center justify-center gap-1 transition-colors"
                  >
                    <span>Tokopedia</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
