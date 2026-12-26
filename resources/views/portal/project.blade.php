@extends('layouts.app')
@section('title', $project->title . ' — Portal Penulis')

@section('content')
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8" x-data="{ viewMode: 'front', showRevise: false, selectedBase: '{{ $project->proposals->first() ? $project->proposals->first()->version . '/' . $project->proposals->first()->option_id : 'v1/option-1' }}', busy: false }">
    <!-- Header Proyek -->
    <div class="bg-navy-900 text-white rounded-3xl p-7 sm:p-9 shadow-xl">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <div class="flex flex-wrap items-center gap-2 mb-2">
                    <a href="{{ route('portal.index') }}" class="text-xs text-slate-300 hover:text-white">← Portal</a>
                    <span class="text-slate-500">•</span>
                    <span class="text-xs font-mono text-gold-400">{{ $project->project_number }}</span>
                    <span class="px-3 py-0.5 rounded-full text-xs font-bold bg-gold-500 text-white">{{ $project->statusLabel() }}</span>
                </div>
                <h1 class="font-display text-3xl sm:text-4xl font-bold">{{ $project->title }}</h1>
                <p class="text-sm text-slate-300 mt-1">Penulis: <strong>{{ $project->author_name }}</strong> • Format: {{ strtoupper($project->book_size) }} • {{ $project->publishing_type }} {{ $project->isbn_code ?: '(Menunggu Terbit)' }}</p>
            </div>
            <div class="bg-white/10 rounded-2xl p-4 text-right min-w-[190px]">
                <p class="text-xs text-slate-300">Progres Produksi</p>
                <p class="font-display text-3xl font-bold text-gold-400">{{ $project->progressPercent() }}%</p>
                @if($project->kolasi)
                    <p class="text-[11px] text-faqih-400 mt-0.5">{{ $project->kolasi }}</p>
                @endif
            </div>
        </div>
    </div>

    <!-- TAHAP 1: PILIH & REVISI 3 BAHASA DESAIN COVER -->
    <div class="bg-white rounded-3xl p-7 border border-ivory-200 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
                <h2 class="font-display text-2xl font-bold text-navy-900">1. Pilihan & Revisi Desain Cover</h2>
                <p class="text-sm text-slate-600">Pilih cover favorit Anda untuk langsung memicu <strong>Auto-Layout AI</strong>, atau ajukan revisi sesuai keinginan Anda.</p>
            </div>
            <div class="flex items-center gap-2">
                <button @click="viewMode = 'front'" :class="viewMode === 'front' ? 'bg-navy-900 text-white' : 'bg-ivory-100 text-navy-900'" class="px-4 py-2 rounded-xl text-xs font-bold transition">Cover Depan (300 DPI)</button>
                <button @click="viewMode = 'mockup'" :class="viewMode === 'mockup' ? 'bg-navy-900 text-white' : 'bg-ivory-100 text-navy-900'" class="px-4 py-2 rounded-xl text-xs font-bold transition">Mockup 3D</button>
                <button @click="showRevise = !showRevise" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition">✏️ Minta Revisi Cover</button>
            </div>
        </div>

        <!-- Form Revisi Cover Interaktif -->
        <div x-show="showRevise" x-cloak class="mb-8 bg-amber-50/70 border border-amber-200 rounded-2xl p-6">
            <h3 class="font-bold text-navy-900 mb-3">Ajukan Revisi Cover ke AI Agent 0 (Membuat Versi Baru)</h3>
            <form action="{{ route('portal.cover.revise', $project) }}" method="POST" class="grid grid-cols-1 md:grid-cols-2 gap-4" @submit="busy = true">
                @csrf
                <div>
                    <label class="block text-xs font-bold text-navy-900 mb-1">Dasar Opsi yang Direvisi</label>
                    <select name="base_choice" x-model="selectedBase" class="w-full px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-sm">
                        @foreach($project->proposals as $prop)
                            <option value="{{ $prop->version }}/{{ $prop->option_id }}">{{ strtoupper($prop->version) }} / {{ $prop->design_language }} — {{ $prop->name }}</option>
                        @endforeach
                    </select>
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold text-navy-900 mb-1">Warna Judul (Opsional)</label>
                        <select name="title_color" class="w-full px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-sm">
                            <option value="auto">Otomatis Match</option>
                            <option value="#FFF6E4">Krem Gading Terang</option>
                            <option value="#F3CE8A">Emas Hangat</option>
                            <option value="#16213E">Biru Dongker</option>
                            <option value="#5C2E14">Cokelat Klasik</option>
                            <option value="#982226">Merah Marun</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-navy-900 mb-1">Skala Ukuran Judul</label>
                        <select name="title_scale" class="w-full px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-sm">
                            <option value="1.0">Normal (100%)</option>
                            <option value="1.12">Lebih Besar (+12%)</option>
                            <option value="1.2">Megah (+20%)</option>
                            <option value="0.9">Lebih Ringkas (-10%)</option>
                        </select>
                    </div>
                </div>
                <div class="md:col-span-2">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Catatan Revisi Penulis *</label>
                    <textarea name="notes" rows="2" required placeholder="Contoh: Perbesar judul sedikit dan gunakan warna emas hangat agar lebih elegan..." class="w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-white text-sm"></textarea>
                </div>
                <div class="md:col-span-2 flex justify-end">
                    <button type="submit" :disabled="busy" class="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold transition disabled:opacity-60">
                        <span x-show="!busy">✨ Proses Revisi Cover Sekarang</span>
                        <span x-show="busy" x-cloak>⏳ AI sedang merender versi revisi...</span>
                    </button>
                </div>
            </form>
        </div>

        <!-- Galeri Cover per Versi -->
        @foreach($proposalsByVersion as $ver => $items)
            <div class="mb-8 last:mb-0">
                <div class="flex items-center gap-3 mb-4">
                    <span class="px-3 py-1 rounded-lg bg-navy-900 text-white text-xs font-bold uppercase">Versi {{ $ver }}</span>
                    @if($items->first()?->revision_notes)
                        <span class="text-xs text-amber-800 bg-amber-100 px-3 py-1 rounded-lg">Catatan Revisi: "{{ $items->first()->revision_notes }}"</span>
                    @endif
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    @foreach($items as $prop)
                        <div class="rounded-2xl border {{ $prop->is_approved ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-50/30' : 'border-ivory-200 bg-ivory-50/40' }} overflow-hidden flex flex-col justify-between">
                            <div>
                                <div class="aspect-[3/4] bg-ivory-100 relative overflow-hidden">
                                    <img x-show="viewMode === 'front'" src="{{ route('asset.cover', [$prop->id, 'front']) }}" alt="{{ $prop->name }}" class="w-full h-full object-contain bg-ivory-100">
                                    <img x-show="viewMode === 'mockup'" x-cloak src="{{ route('asset.cover', [$prop->id, 'mockup']) }}" alt="Mockup {{ $prop->name }}" class="w-full h-full object-contain bg-ivory-100">
                                    <span class="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-navy-900/90 text-gold-400">{{ $prop->design_language }}</span>
                                    @if($prop->is_approved)
                                        <span class="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-emerald-600 text-white">✓ TERPILIH</span>
                                    @endif
                                </div>
                                <div class="p-4">
                                    <h4 class="font-bold text-sm text-navy-900">{{ $prop->name }}</h4>
                                    <p class="text-xs text-slate-600 mt-1 leading-relaxed">{{ $prop->mood }}</p>
                                </div>
                            </div>

                            <div class="p-4 pt-0 space-y-2">
                                <form action="{{ route('portal.cover.approve', [$project, $prop]) }}" method="POST" @submit="busy = true" onsubmit="return confirm('Konfirmasi cover ini? Sistem AI akan langsung memulai Proofreading, Auto-Layout Word/PDF, Cover Full Wrap, dan Paket Perpusnas (±1 menit).');">
                                    @csrf
                                    <button type="submit" :disabled="busy" class="w-full py-2.5 rounded-xl font-bold text-xs transition {{ $prop->is_approved ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-navy-900 hover:bg-gold-500 text-white' }} disabled:opacity-60">
                                        <span x-show="!busy">{{ $prop->is_approved ? '🔄 Jalankan Ulang Layout dengan Cover Ini' : '✅ Setujui Cover Ini & Mulai Layout AI' }}</span>
                                        <span x-show="busy" x-cloak>⏳ AI sedang mengolah naskah (±1 menit)...</span>
                                    </button>
                                </form>
                                <button type="button" @click="selectedBase = '{{ $prop->version }}/{{ $prop->option_id }}'; showRevise = true" class="w-full py-2 rounded-xl border border-ivory-200 text-xs font-semibold text-slate-700 hover:bg-white transition">
                                    Revisi dari Opsi Ini
                                </button>
                            </div>
                        </div>
                    @endforeach
                </div>
            </div>
        @endforeach
    </div>

    <!-- TAHAP 2: PREVIEW NASKAH WATERMARK, COVER FULL WRAP & ACC PENULIS -->
    @if($project->preview_pdf_path || $project->fullwrap_cover_path)
        <div class="bg-white rounded-3xl p-7 border border-ivory-200 shadow-sm space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 class="font-display text-2xl font-bold text-navy-900">2. Preview Naskah Siap Cetak & Cover Full Wrap</h2>
                    <p class="text-sm text-slate-600">Periksa draf layout ber-watermark dan cover cetak full wrap Anda. Jika sudah sesuai, klik <strong>ACC Naskah</strong> agar redaksi segera mengajukan ISBN ke Perpusnas RI.</p>
                </div>
                @if(!$project->author_approved_manuscript_at)
                    <form action="{{ route('portal.manuscript.approve', $project) }}" method="POST">
                        @csrf
                        <button class="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition">
                            ✅ Saya Setujui (ACC) Naskah & Cover
                        </button>
                    </form>
                @else
                    <span class="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
                        ✓ Di-ACC Penulis pada {{ $project->author_approved_manuscript_at->format('d M Y H:i') }}
                    </span>
                @endif
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                @if($project->preview_pdf_path)
                    <div class="rounded-2xl border border-ivory-200 p-5 bg-ivory-50/50">
                        <div class="flex items-center justify-between mb-3">
                            <h3 class="font-bold text-sm text-navy-900">📄 PDF Preview Naskah (Watermark Resmi)</h3>
                            <a href="{{ route('asset.project', [$project, 'preview_pdf']) }}" target="_blank" class="text-xs font-bold text-faqih-600 hover:underline">Buka Fullscreen / Unduh ↗</a>
                        </div>
                        <iframe src="{{ route('asset.project', [$project, 'preview_pdf']) }}" class="w-full h-[460px] rounded-xl border border-ivory-200 bg-white"></iframe>
                    </div>
                @endif

                @if($project->fullwrap_cover_path)
                    <div class="rounded-2xl border border-ivory-200 p-5 bg-ivory-50/50 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between mb-3">
                                <h3 class="font-bold text-sm text-navy-900">🎨 Cover Cetak Full Wrap (Punggung {{ $project->spine_mm }})</h3>
                                <a href="{{ route('asset.project', [$project, 'fullwrap']) }}" target="_blank" class="text-xs font-bold text-faqih-600 hover:underline">Lihat Penuh ↗</a>
                            </div>
                            <img src="{{ route('asset.project', [$project, 'fullwrap']) }}" alt="Cover Full Wrap" class="w-full rounded-xl shadow-md border border-ivory-200">
                        </div>
                        <div class="mt-4 grid grid-cols-2 gap-3 text-xs">
                            <div class="bg-white p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">Status QC AI</span><strong class="text-navy-900">{{ $project->qc_verdict ?: 'Lulus' }}</strong></div>
                            <div class="bg-white p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">Kelayakan Perpusnas</span><strong class="text-emerald-700">{{ $project->perpusnas_verdict ?: 'Siap Diajukan' }}</strong></div>
                        </div>
                    </div>
                @endif
            </div>
        </div>
    @endif

    <!-- Riwayat Aktivitas -->
    <div class="bg-white rounded-3xl p-7 border border-ivory-200 shadow-sm">
        <h3 class="font-display text-xl font-bold text-navy-900 mb-4">Riwayat Aktivitas AI Agent & Redaksi</h3>
        <div class="space-y-3">
            @foreach($project->logs as $log)
                <div class="flex items-start gap-3 text-sm bg-ivory-50 p-3.5 rounded-xl border border-ivory-200/70">
                    <span class="px-2.5 py-1 rounded-lg bg-navy-900 text-gold-400 text-[11px] font-bold shrink-0">{{ $log->actor }}</span>
                    <div class="flex-1">
                        <p class="text-navy-900 font-medium">{{ $log->message }}</p>
                        <p class="text-[11px] text-slate-400 mt-0.5">{{ $log->created_at->format('d M Y H:i') }}</p>
                    </div>
                </div>
            @endforeach
        </div>
    </div>
</section>
@endsection
