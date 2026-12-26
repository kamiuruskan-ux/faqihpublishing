@extends('layouts.app')
@section('title', 'Admin Kontrol AI: ' . $project->title)

@section('content')
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8" x-data="{ tab: 'perpusnas', busy: false }">
    <!-- Header -->
    <div class="bg-navy-950 text-white rounded-3xl p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
            <div class="flex items-center gap-2 text-xs text-slate-400 mb-2">
                <a href="{{ route('admin.dashboard') }}" class="hover:text-white">← Panel Admin</a>
                <span>•</span>
                <span class="font-mono text-gold-400">{{ $project->project_number }}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-gold-500 text-white font-bold">{{ $project->statusLabel() }}</span>
            </div>
            <h1 class="font-display text-3xl font-bold">{{ $project->title }}</h1>
            <p class="text-sm text-slate-300 mt-1">{{ $project->author_name }} • {{ strtoupper($project->genre) }} • {{ strtoupper($project->book_size) }} • Kolasi: {{ $project->kolasi ?: '-' }} • Spine: {{ $project->spine_mm ?: '-' }}</p>
        </div>
        <div class="flex flex-wrap gap-3">
            <a href="{{ route('portal.project', $project->slug) }}" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold">Lihat Portal Penulis ↗</a>
            <form action="{{ route('admin.project.propose', $project) }}" method="POST" @submit="busy = true">
                @csrf
                <button :disabled="busy" class="px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-white text-xs font-bold disabled:opacity-50">
                    🔄 Generate Ulang 3 Opsi Cover
                </button>
            </form>
        </div>
    </div>

    <!-- Baris 1: 1-KLIK SUNTIK ISBN + PAKET PERPUSNAS + RILIS KATALOG -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Paket Berkas Perpusnas RI -->
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
                <h2 class="font-display text-lg font-bold text-navy-900">🏛️ Paket ISBN Perpusnas RI</h2>
                <span class="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">Siap Unggah</span>
            </div>
            <p class="text-xs text-slate-600">{{ $project->perpusnas_verdict ?: 'Jalankan Approval Cover untuk men-generate paket otomatis.' }}</p>
            <div class="space-y-2 text-xs font-bold">
                @if($project->perpusnas_prelim_pdf)
                    <a href="{{ route('asset.project', [$project, 'perpusnas_prelim', 'download' => 1]) }}" class="flex items-center justify-between p-3 rounded-xl bg-ivory-50 hover:bg-ivory-100 border border-ivory-200 text-navy-900">
                        <span>1. Lampiran Preliminaries (PDF)</span><span class="text-faqih-600">Unduh ↓</span>
                    </a>
                @endif
                @if($project->perpusnas_dummy_pdf)
                    <a href="{{ route('asset.project', [$project, 'perpusnas_dummy', 'download' => 1]) }}" class="flex items-center justify-between p-3 rounded-xl bg-ivory-50 hover:bg-ivory-100 border border-ivory-200 text-navy-900">
                        <span>2. Dummy Buku Bersih (PDF)</span><span class="text-faqih-600">Unduh ↓</span>
                    </a>
                @endif
                @if($project->approved_cover_front_path)
                    <a href="{{ route('asset.project', [$project, 'approved_cover', 'download' => 1]) }}" class="flex items-center justify-between p-3 rounded-xl bg-ivory-50 hover:bg-ivory-100 border border-ivory-200 text-navy-900">
                        <span>3. Cover Depan 300 DPI (PNG)</span><span class="text-faqih-600">Unduh ↓</span>
                    </a>
                @endif
                @if($project->perpusnas_surat_docx)
                    <a href="{{ route('asset.project', [$project, 'perpusnas_surat', 'download' => 1]) }}" class="flex items-center justify-between p-3 rounded-xl bg-ivory-50 hover:bg-ivory-100 border border-ivory-200 text-navy-900">
                        <span>4. Surat Keaslian Karya (.docx)</span><span class="text-faqih-600">Unduh ↓</span>
                    </a>
                @endif
            </div>
            <a href="https://isbn.perpusnas.go.id" target="_blank" class="block text-center py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800">
                Buka Portal isbn.perpusnas.go.id ↗
            </a>
        </div>

        <!-- 1-Klik Suntik ISBN & Barcode -->
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm flex flex-col justify-between">
            <div>
                <h2 class="font-display text-lg font-bold text-navy-900 mb-1">🏷️ Suntik ISBN / QRCBN 1-Klik</h2>
                <p class="text-xs text-slate-600 mb-4">Begitu nomor terbit dari Perpusnas, masukkan di sini. AI otomatis mengupdate <strong>Halaman Hak Cipta (.docx + .pdf)</strong> sekaligus memasang <strong>Barcode EAN-13</strong> di Cover Belakang Full Wrap!</p>
                <form action="{{ route('admin.project.inject-isbn', $project) }}" method="POST" class="space-y-3" @submit="busy = true">
                    @csrf
                    <div class="grid grid-cols-3 gap-2">
                        <select name="type" class="px-3 py-2.5 rounded-xl border border-ivory-200 text-xs font-bold bg-ivory-50">
                            <option value="ISBN" @selected($project->publishing_type === 'ISBN')>ISBN</option>
                            <option value="QRCBN" @selected($project->publishing_type === 'QRCBN')>QRCBN</option>
                        </select>
                        <input type="text" name="code" value="{{ old('code', $project->isbn_code) }}" required placeholder="978-623-XXXX-XX-X" class="col-span-2 px-3 py-2.5 rounded-xl border border-ivory-200 text-xs font-mono">
                    </div>
                    <button type="submit" :disabled="busy" class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition disabled:opacity-50">
                        <span x-show="!busy">⚡ Suntik ke Naskah & Barcode Cover</span>
                        <span x-show="busy" x-cloak>⏳ Menyuntikkan ISBN & mengekspor PDF Final...</span>
                    </button>
                </form>
            </div>
            @if($project->clean_pdf_path)
                <div class="mt-4 pt-4 border-t border-ivory-100 flex gap-2 text-xs">
                    <a href="{{ route('asset.project', [$project, 'clean_pdf', 'download' => 1]) }}" class="flex-1 text-center py-2 rounded-lg bg-ivory-100 font-bold text-navy-900 hover:bg-ivory-200">PDF Cetak ↓</a>
                    <a href="{{ route('asset.project', [$project, 'clean_docx', 'download' => 1]) }}" class="flex-1 text-center py-2 rounded-lg bg-ivory-100 font-bold text-navy-900 hover:bg-ivory-200">Word Master ↓</a>
                    @if($project->fullwrap_cover_path)
                        <a href="{{ route('asset.project', [$project, 'fullwrap', 'download' => 1]) }}" class="flex-1 text-center py-2 rounded-lg bg-ivory-100 font-bold text-navy-900 hover:bg-ivory-200">Full Wrap ↓</a>
                    @endif
                </div>
            @endif
        </div>

        <!-- Rilis ke Katalog Publik -->
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm flex flex-col justify-between">
            <div>
                <h2 class="font-display text-lg font-bold text-navy-900 mb-1">🛒 Rilis ke Katalog Website</h2>
                <p class="text-xs text-slate-600 mb-4">Publikasikan buku ini langsung ke etalase Katalog Resmi Faqih Publishing lengkap dengan cover pilihan penulis & tombol pemesanan WA.</p>
                <form action="{{ route('admin.project.publish', $project) }}" method="POST" class="space-y-3">
                    @csrf
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Harga Jual (Rp)</label>
                        <input type="number" name="price" value="89000" min="15000" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-xs">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Kategori Etalase</label>
                        <input type="text" name="category" value="{{ $project->genre === 'academic' ? 'Hukum & Akademik' : 'Novel & Inspirasi' }}" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-xs">
                    </div>
                    <button type="submit" class="w-full py-3 rounded-xl bg-navy-900 hover:bg-gold-500 text-white font-bold text-xs transition">
                        🚀 Terbitkan ke Katalog Publik
                    </button>
                </form>
            </div>
        </div>
    </div>

    <!-- Baris 2: Tab Laporan Audit Perpusnas, Metadata Copy-Paste, QC & Proofreading -->
    <div class="bg-white rounded-3xl p-7 border border-ivory-200 shadow-sm">
        <div class="flex flex-wrap gap-2 border-b border-ivory-200 pb-4 mb-5">
            <button @click="tab = 'perpusnas'" :class="tab === 'perpusnas' ? 'bg-navy-900 text-white' : 'bg-ivory-100 text-navy-900'" class="px-4 py-2 rounded-xl text-xs font-bold">Form Metadata Perpusnas</button>
            <button @click="tab = 'audit'" :class="tab === 'audit' ? 'bg-navy-900 text-white' : 'bg-ivory-100 text-navy-900'" class="px-4 py-2 rounded-xl text-xs font-bold">Audit 12 Syarat Perpusnas</button>
            <button @click="tab = 'qc'" :class="tab === 'qc' ? 'bg-navy-900 text-white' : 'bg-ivory-100 text-navy-900'" class="px-4 py-2 rounded-xl text-xs font-bold">Laporan QC AI</button>
            <button @click="tab = 'proofread'" :class="tab === 'proofread' ? 'bg-navy-900 text-white' : 'bg-ivory-100 text-navy-900'" class="px-4 py-2 rounded-xl text-xs font-bold">Laporan Proofreading EYD V</button>
            <button @click="tab = 'log'" :class="tab === 'log' ? 'bg-navy-900 text-white' : 'bg-ivory-100 text-navy-900'" class="px-4 py-2 rounded-xl text-xs font-bold">Log AI Agent</button>
        </div>

        <pre x-show="tab === 'perpusnas'" class="text-xs bg-ivory-50 p-5 rounded-2xl border border-ivory-200 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed text-navy-900">{{ $perpusnasMetadata ?: 'Belum tersedia.' }}</pre>
        <pre x-show="tab === 'audit'" x-cloak class="text-xs bg-ivory-50 p-5 rounded-2xl border border-ivory-200 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed text-navy-900">{{ $perpusnasAudit ?: 'Belum tersedia.' }}</pre>
        <pre x-show="tab === 'qc'" x-cloak class="text-xs bg-ivory-50 p-5 rounded-2xl border border-ivory-200 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed text-navy-900">{{ $qcReport ?: 'Belum tersedia.' }}</pre>
        <pre x-show="tab === 'proofread'" x-cloak class="text-xs bg-ivory-50 p-5 rounded-2xl border border-ivory-200 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed text-navy-900 max-h-[500px] overflow-y-auto">{{ $proofreadingReport ?: 'Belum tersedia.' }}</pre>
        <pre x-show="tab === 'log'" x-cloak class="text-xs bg-navy-950 text-emerald-300 p-5 rounded-2xl overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed">{{ $project->ai_last_log ?: 'Belum ada log eksekusi langsung dari web.' }}</pre>
    </div>
</section>
@endsection
