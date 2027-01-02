@extends('layouts.app')
@section('title', 'Produksi: ' . $project->title . ' — Panel Redaksi')

@section('content')
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <!-- Header Proyek Redaksi -->
    <div class="bg-navy-900 text-white rounded-3xl p-7 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
            <a href="{{ route('admin.dashboard') }}" class="text-xs font-semibold text-slate-300 hover:text-gold-400">← Kembali ke Panel Redaksi</a>
            <h1 class="font-display text-3xl font-bold mt-2">{{ $project->title }}</h1>
            <p class="text-xs text-slate-300 mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <span>Penulis: <strong class="text-white">{{ $project->author_name }}</strong> ({{ $project->author_email }} • {{ $project->author_phone }})</span>
                <button type="button" onclick="openEditAuthorModal()" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-gold-500/20 hover:bg-gold-500 hover:text-navy-950 text-gold-400 text-[11px] font-bold transition">
                    ✏️ Edit Penulis &amp; Metadata
                </button>
                <span>• Paket: <strong class="text-gold-400">{{ $project->package?->name ?? 'Reguler' }}</strong></span>
                <span>• Ukuran: {{ $project->displayBookSize() }}</span>
            </p>
            <div class="mt-3 flex flex-wrap gap-2 text-xs">
                <span class="px-3 py-1 rounded-full bg-gold-500 text-navy-950 font-extrabold">{{ $project->statusLabel() }}</span>
                <span class="px-3 py-1 rounded-full bg-white/10 text-slate-200">{{ $project->publishing_type }}: {{ $project->isbn_code ?: 'Belum Terbit' }}</span>
                <span class="px-3 py-1 rounded-full bg-white/10 text-slate-200">Pembayaran: {{ $project->publishing_fee_status }}</span>
            </div>
        </div>
        <div class="flex flex-wrap gap-2.5 items-center">
            <button type="button" onclick="openInvoicePreview('{{ route('portal.invoice', $project->slug) }}', 'Invoice {{ addslashes($project->displayProjectNumber()) }}')" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold">👁 Preview Invoice</button>
            <a href="{{ route('portal.project', $project->slug) }}" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold">Pratinjau Tampilan Penulis</a>
            @if(!($hasReadyPdf ?? false) || $hasManuscript)
                <form method="POST" action="{{ route('admin.project.propose', $project) }}" onsubmit="return confirm('Buat 2 opsi desain sampul beserta Mockup 3D Katalog & Foto Studio sekarang?')">
                    @csrf
                    <button class="px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-extrabold transition shadow">
                        🎨 Buat 2 Opsi Desain Sampul
                    </button>
                </form>
                <form method="POST" action="{{ route('admin.project.layout', $project) }}" onsubmit="return confirm('Proses tata letak isi buku, penyuntingan EYD V, PDF ber-watermark, Cover Full Wrap, dan Berkas Perpusnas sekarang?')">
                    @csrf
                    <button class="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-navy-950 text-xs font-extrabold transition shadow">
                        📐 Proses Tata Letak & Pracetak
                    </button>
                </form>
            @else
                <span class="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
                    ✓ PDF Final Tersedia (Tidak Perlu Layout)
                </span>
                @if($project->approved_cover_front_path || $project->proposals->count() > 0)
                    <form method="POST" action="{{ route('admin.project.render-mockup', $project) }}">
                        @csrf
                        <button class="px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-extrabold transition shadow">
                            ✨ Buat Mockup 3D &amp; Foto Studio
                        </button>
                    </form>
                @endif
            @endif
        </div>
    </div>

    @if(!$hasManuscript && !($hasReadyPdf ?? false))
        <div class="rounded-2xl bg-amber-50 border border-amber-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="flex items-start gap-3">
                <span class="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"/></svg>
                </span>
                <div>
                    <div class="text-xs font-extrabold text-amber-900">Berkas Naskah (.docx) Belum Terlampir pada Proyek Ini</div>
                    <p class="text-[11px] text-amber-800 mt-0.5">Proyek hasil migrasi atau input cepat membutuhkan file naskah Word (.docx) agar Tim Desain & Pracetak dapat membuat sampul dan tata letak isi.</p>
                </div>
            </div>
            <form method="POST" action="{{ route('admin.project.upload-manuscript', $project) }}" enctype="multipart/form-data" class="flex items-center gap-2 shrink-0">
                @csrf
                <input type="file" name="manuscript" accept=".docx" required class="text-xs bg-white border border-amber-300 rounded-xl px-2.5 py-1.5 max-w-[220px]">
                <button class="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold whitespace-nowrap">Unggah .docx</button>
            </form>
        </div>
    @endif

    @if($latestJob && (in_array($latestJob->status, ['queued', 'processing', 'failed']) || ($latestJob->status === 'completed' && $latestJob->completed_at && $latestJob->completed_at->gt(now()->subMinutes(15)))))
        @php
            $jobLabel = match ($latestJob->job_type) {
                'propose_covers' => 'Perancangan 2 Konsep Desain Sampul & Mockup',
                'revise_cover' => 'Revisi Desain Sampul Versi Baru',
                'render_mockup' => 'Pembuatan Mockup 3D Katalog & Foto Studio',
                'process_layout' => 'Tata Letak Isi, EYD V & Berkas Perpusnas',
                'inject_isbn' => 'Pemasangan ISBN & Barcode Sampul',
                default => 'Produksi Studio Redaksi',
            };
        @endphp
        <div id="live-studio-banner" data-status="{{ $latestJob->status }}" data-job-id="{{ $latestJob->id }}"
             class="rounded-2xl p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 {{ $latestJob->status === 'processing' ? 'bg-emerald-50 border-emerald-200' : ($latestJob->status === 'queued' ? 'bg-amber-50 border-amber-200' : ($latestJob->status === 'failed' ? 'bg-rose-50 border-rose-200' : 'bg-ivory-50 border-ivory-200')) }}">
            <div class="flex items-center gap-3.5">
                <div id="live-studio-icon" class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 {{ $latestJob->status === 'processing' ? 'bg-emerald-600 text-white' : ($latestJob->status === 'queued' ? 'bg-amber-500 text-white' : ($latestJob->status === 'failed' ? 'bg-rose-600 text-white' : 'bg-navy-900 text-gold-400')) }}">
                    @if($latestJob->status === 'processing')
                        <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3"></circle><path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"></path></svg>
                    @elseif($latestJob->status === 'queued')
                        <span class="w-3 h-3 rounded-full bg-white animate-ping"></span>
                    @elseif($latestJob->status === 'failed')
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008ZM21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    @else
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
                    @endif
                </div>
                <div>
                    <div class="flex items-center gap-2 flex-wrap">
                        <span id="live-studio-badge" class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full {{ $latestJob->status === 'processing' ? 'bg-emerald-600 text-white' : ($latestJob->status === 'queued' ? 'bg-amber-500 text-white' : ($latestJob->status === 'failed' ? 'bg-rose-600 text-white' : 'bg-emerald-100 text-emerald-800')) }}">
                            {{ $latestJob->status === 'processing' ? 'Sedang Dikerjakan' : ($latestJob->status === 'queued' ? 'Dalam Antrean Studio' : ($latestJob->status === 'failed' ? 'Perlu Perhatian' : 'Selesai Diproses')) }}
                        </span>
                        <span class="text-xs font-extrabold text-navy-900">{{ $jobLabel }}</span>
                    </div>
                    <p id="live-studio-desc" class="text-xs text-slate-600 mt-1">
                        @if($latestJob->status === 'processing')
                            Tim Desain & Pracetak sedang memproses berkas sejak pukul {{ $latestJob->started_at?->format('H:i:s') ?? '-' }}. Halaman akan memuat ulang otomatis begitu hasil siap.
                        @elseif($latestJob->status === 'queued')
                            Masuk antrean pada pukul {{ $latestJob->created_at?->format('H:i:s') ?? '-' }}. Menunggu giliran pengerjaan Tim Desain & Pracetak (otomatis diperbarui setiap 5 detik).
                        @elseif($latestJob->status === 'failed')
                            {{ $latestJob->result_message ?: 'Terjadi kendala saat pemrosesan. Pastikan berkas naskah (.docx) tersedia dan coba kembali.' }}
                        @else
                            {{ $latestJob->result_message ?: 'Hasil produksi berhasil diperbarui.' }} (Selesai pukul {{ $latestJob->completed_at?->format('H:i:s') ?? '-' }})
                        @endif
                    </p>
                </div>
            </div>
            <div class="text-[11px] font-semibold text-slate-500 whitespace-nowrap" id="live-studio-pulse">
                @if(in_array($latestJob->status, ['queued', 'processing']))
                    Memantau progres langsung...
                @endif
            </div>
        </div>
    @endif

    <!-- GALERI SAMPUL & PANEL REVISI SAMPUL (KHUSUS ADMIN) -->
    <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm space-y-6">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Studio Desain Sampul</span>
                <h2 class="font-display text-2xl font-bold text-navy-900">Opsi Sampul, Mockup 3D Katalog & Foto Studio</h2>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                @if($project->approved_cover_front_path || $project->proposals->count() > 0)
                    <form method="POST" action="{{ route('admin.project.render-mockup', $project) }}" onsubmit="return confirm('Kirim cover final proyek ini ke Agent Studio untuk dibuatkan Mockup 3D Katalog & Foto Studio?')">
                        @csrf
                        <button class="px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition shadow-xs">
                            ✨ Render Mockup 3D &amp; Foto Studio (Agent)
                        </button>
                    </form>
                @endif
                @if($project->approved_cover_option)
                    <span class="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">✓ Pilihan Penulis: {{ strtoupper($project->approved_cover_version) }} / {{ $project->approved_cover_option }}</span>
                @endif
            </div>
        </div>

        @forelse($proposalsByVersion as $version => $items)
            <div>
                <div class="flex items-center gap-2 mb-3">
                    <span class="px-3 py-1 rounded-full bg-navy-900 text-white text-xs font-bold uppercase">Versi {{ $version }}</span>
                    @if($items->first()->revision_notes)
                        <span class="text-xs text-slate-500 italic">"{{ $items->first()->revision_notes }}"</span>
                    @endif
                </div>
                <div class="grid grid-cols-1 {{ $items->count() <= 2 ? 'md:grid-cols-2 max-w-5xl' : 'md:grid-cols-3' }} gap-6">
                    @foreach($items->sortBy('option_id') as $prop)
                        @php
                            $urlMockup = route('asset.cover', [$prop, 'mockup']);
                            $urlPhoto = route('asset.cover', [$prop, 'photo']);
                            $urlFront = route('asset.cover', [$prop, 'front']);
                        @endphp
                        <div class="rounded-2xl border-2 {{ $prop->is_approved ? 'border-emerald-500 bg-emerald-50/30' : 'border-ivory-200 bg-ivory-50/40' }} overflow-hidden flex flex-col justify-between">
                            <div>
                                <div class="p-2 bg-white border-b border-ivory-200 flex justify-center gap-1 text-[11px] font-bold">
                                    <button type="button" onclick="switchAdminCover({{ $prop->id }}, 'photo', '{{ $urlPhoto }}', this)" class="acover-tab-{{ $prop->id }} px-2.5 py-1 rounded-lg bg-navy-900 text-white">Foto Studio</button>
                                    <button type="button" onclick="switchAdminCover({{ $prop->id }}, 'mockup', '{{ $urlMockup }}', this)" class="acover-tab-{{ $prop->id }} px-2.5 py-1 rounded-lg bg-ivory-100 text-slate-600">Mockup 3D</button>
                                    <button type="button" onclick="switchAdminCover({{ $prop->id }}, 'front', '{{ $urlFront }}', this)" class="acover-tab-{{ $prop->id }} px-2.5 py-1 rounded-lg bg-ivory-100 text-slate-600">Desain Datar</button>
                                </div>
                                <div class="aspect-[3/4] bg-ivory-100 relative overflow-hidden flex items-center justify-center cursor-zoom-in group" onclick="openAdminCoverLightbox(document.getElementById('acover-img-{{ $prop->id }}').src, @js($prop->name))">
                                    <img id="acover-img-{{ $prop->id }}" src="{{ $urlPhoto }}" alt="{{ $prop->name }}" class="w-full h-full object-contain transition duration-300 group-hover:scale-[1.01]">
                                    <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-navy-900/85 text-gold-400 text-[10px] font-bold">{{ $prop->design_language ?: strtoupper($prop->option_id) }}</span>
                                    <span class="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-navy-900/75 text-white text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition">Perbesar</span>
                                    @if($prop->is_approved)
                                        <span class="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">✓ Dipilih Penulis</span>
                                    @endif
                                </div>
                                <div class="p-4">
                                    <h3 class="font-bold text-navy-900 text-sm">{{ $prop->name }}</h3>
                                    <p class="text-[11px] text-slate-500 mt-1">{{ $prop->mood }}</p>
                                </div>
                            </div>
                            <div class="p-4 pt-0 space-y-2">
                                <div class="flex items-center gap-2">
                                    <a id="acover-dl-{{ $prop->id }}" href="{{ $urlPhoto }}?download=1" class="flex-1 py-2 px-3 rounded-xl bg-ivory-100 hover:bg-gold-500/20 border border-ivory-200 text-navy-900 text-[11px] font-bold text-center transition">
                                        ⬇ Unduh Foto Studio
                                    </a>
                                    <a href="{{ $urlFront }}?download=1" title="Unduh Desain Datar" class="py-2 px-2.5 rounded-xl bg-white hover:bg-ivory-100 border border-ivory-200 text-slate-600 text-[11px] font-semibold transition">
                                        ⬇ Datar
                                    </a>
                                    <a href="{{ $urlMockup }}?download=1" title="Unduh Mockup 3D" class="py-2 px-2.5 rounded-xl bg-white hover:bg-ivory-100 border border-ivory-200 text-slate-600 text-[11px] font-semibold transition">
                                        ⬇ 3D
                                    </a>
                                </div>
                                @if(!($hasReadyPdf ?? false) || $hasManuscript)
                                    <form method="POST" action="{{ route('admin.project.layout', $project) }}" onsubmit="return confirm('Jalankan tata letak isi buku menggunakan sampul ini sebagai tema utama?')">
                                        @csrf
                                        <input type="hidden" name="proposal_id" value="{{ $prop->id }}">
                                        <button class="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-emerald-600 text-white text-xs font-bold transition">
                                            Gunakan & Proses Tata Letak
                                        </button>
                                    </form>
                                @endif
                            </div>
                        </div>
                    @endforeach
                </div>
            </div>
        @empty
            <div class="p-8 rounded-2xl bg-ivory-50 border border-dashed border-ivory-200 text-center text-sm text-slate-500">
                Belum ada opsi sampul. Klik tombol <strong>"Buat 2 Opsi Desain Sampul"</strong> di kanan atas untuk menghasilkan 2 konsep desain eksklusif beserta Foto Studio & Mockup 3D Katalog.
            </div>
        @endforelse

        <!-- Form Unggah Sampul Manual (Admin Only) -->
        <div class="p-6 rounded-2xl bg-slate-50 border border-ivory-200">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                    <h3 class="font-display text-xl font-bold text-navy-900">Unggah Sampul Manual (Desain Sendiri)</h3>
                    <p class="text-xs text-slate-500 mt-0.5">Punya desain sampul dari CorelDraw/Canva/Photoshop atau dikirim penulis? Unggah langsung di sini agar bisa dipilih & dipakai untuk tata letak.</p>
                </div>
            </div>
            <form method="POST" action="{{ route('admin.project.upload-manual-cover', $project) }}" enctype="multipart/form-data" class="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                @csrf
                <div class="md:col-span-3">
                    <label class="block font-bold text-navy-900 mb-1">Cover Depan (Wajib) *</label>
                    <input type="file" name="front_cover" accept=".png,.jpg,.jpeg,.webp" required class="w-full px-2.5 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                </div>
                <div class="md:col-span-3">
                    <label class="block font-bold text-navy-900 mb-1">Mockup 3D (Opsional)</label>
                    <input type="file" name="mockup_image" accept=".png,.jpg,.jpeg,.webp" class="w-full px-2.5 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                </div>
                <div class="md:col-span-3">
                    <label class="block font-bold text-navy-900 mb-1">Foto Studio (Opsional)</label>
                    <input type="file" name="photo_image" accept=".png,.jpg,.jpeg,.webp" class="w-full px-2.5 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                </div>
                <div class="md:col-span-3">
                    <label class="block font-bold text-navy-900 mb-1">Nama Konsep</label>
                    <input type="text" name="label" placeholder="Contoh: Sampul Final Penulis" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                </div>
                <div class="md:col-span-12">
                    <button class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-bold text-xs transition">
                        ⬆ Unggah Sampul Manual ke Galeri Proyek
                    </button>
                </div>
            </form>
        </div>

        <!-- Form Proses Revisi Sampul (Admin Only) -->
        @if($project->proposals->count() > 0)
            <div class="p-6 rounded-2xl bg-ivory-50 border border-ivory-200">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <h3 class="font-display text-xl font-bold text-navy-900">Proses Revisi Desain Sampul (Versi Baru)</h3>
                    @if($project->pending_revision_notes)
                        <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">Ada Catatan Revisi dari Penulis</span>
                    @endif
                </div>
                @if($project->pending_revision_notes)
                    <div class="mb-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                        <strong>Permintaan Penulis ({{ $project->pending_revision_base }}):</strong> "{{ $project->pending_revision_notes }}"
                    </div>
                @endif
                <form method="POST" action="{{ route('admin.project.revise-cover', $project) }}" class="grid grid-cols-1 md:grid-cols-12 gap-3">
                    @csrf
                    <div class="md:col-span-3">
                        <label class="block text-xs font-bold text-navy-900 mb-1">Basis Desain</label>
                        <select name="base_choice" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                            @foreach($project->proposals->take(6) as $p)
                                @php $val = $p->version . '/' . $p->option_id; @endphp
                                <option value="{{ $val }}" @selected($project->pending_revision_base === $val)>{{ strtoupper($p->version) }} — {{ $p->name }}</option>
                            @endforeach
                        </select>
                    </div>
                    <div class="md:col-span-5">
                        <label class="block text-xs font-bold text-navy-900 mb-1">Catatan Revisi *</label>
                        <input type="text" name="notes" required value="{{ $project->pending_revision_notes }}" placeholder="Catatan revisi desain sampul..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                    </div>
                    <div class="md:col-span-2">
                        <label class="block text-xs font-bold text-navy-900 mb-1">Font Judul</label>
                        <select name="title_font" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                            <option value="">Otomatis</option>
                            <option value="Playfair Display">Playfair Display</option>
                            <option value="Bodoni MT">Bodoni MT</option>
                            <option value="Felix Titling">Felix Titling</option>
                            <option value="Fairytales Script">Fairytales Script</option>
                            <option value="Georgia">Georgia</option>
                        </select>
                    </div>
                    <div class="md:col-span-2">
                        <label class="block text-xs font-bold text-navy-900 mb-1">Skala Judul</label>
                        <input type="number" step="0.05" min="0.7" max="1.5" name="title_scale" value="1.05" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                    </div>
                    <div class="md:col-span-3">
                        <label class="block text-xs font-bold text-navy-900 mb-1">Warna Judul (Hex Opsional)</label>
                        <input type="text" name="title_color" placeholder="#F3D9A4" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs font-mono">
                    </div>
                    <div class="md:col-span-3">
                        <label class="block text-xs font-bold text-navy-900 mb-1">Preset Tipografi</label>
                        <select name="preset" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                            <option value="">Ikuti Konsep</option>
                            <option value="grand-editorial">Grand Editorial</option>
                            <option value="luxury-script">Luxury Script</option>
                            <option value="academic-authority">Academic Authority</option>
                            <option value="bold-minimal">Bold Minimal</option>
                        </select>
                    </div>
                    <div class="md:col-span-6 flex items-end">
                        <button class="px-6 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold text-xs transition">
                            Render Versi Revisi Sampul Sekarang
                        </button>
                    </div>
                </form>
            </div>
        @endif
    </div>

    <!-- OPERASIONAL, ISBN 1-KLIK & RILIS KATALOG -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Form Operasional & Verifikasi Keuangan -->
        <div class="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-sm">
            <h2 class="font-display text-2xl font-bold text-navy-900 mb-4">Operasional, Keuangan & Distribusi</h2>
            <form method="POST" action="{{ route('admin.project.operational', $project) }}" class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                @csrf
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Status Proyek</label>
                    <select name="status" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        @foreach(['NASKAH_MASUK','PROSES_COVER','MENUNGGU_PILIHAN_PENULIS','REVISI_COVER','COVER_DISETUJUI_PENULIS','PROSES_LAYOUT','MENUNGGU_APPROVAL_NASKAH','SIAP_PENGAJUAN_ISBN','SIAP_CETAK','TERBIT'] as $st)
                            <option value="{{ $st }}" @selected($project->status === $st)>{{ $st }}</option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Target Deadline Tahap</label>
                    <input type="date" name="current_stage_deadline" value="{{ $project->current_stage_deadline?->format('Y-m-d') }}" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Editor Penanggung Jawab</label>
                    <input type="text" name="editor_assigned" value="{{ $project->editor_assigned }}" placeholder="Nama Editor" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Desainer Sampul</label>
                    <input type="text" name="designer_assigned" value="{{ $project->designer_assigned }}" placeholder="Nama Desainer" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">
                        Verifikasi Pembayaran Paket
                        @if($project->publishing_fee_receipt_path)
                            <a href="{{ route('asset.project', [$project, 'fee_receipt']) }}" target="_blank" class="text-faqih-700 underline ml-1">(Lihat Bukti ↗)</a>
                        @endif
                    </label>
                    <select name="publishing_fee_status" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        @foreach(['Unpaid','PendingVerification','Verified'] as $fs)
                            <option value="{{ $fs }}" @selected($project->publishing_fee_status === $fs)>{{ $fs }}</option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">
                        Status Order Cetak ({{ $project->author_print_order_copies }} eks)
                        @if($project->author_print_order_receipt_path)
                            <a href="{{ route('asset.project', [$project, 'print_receipt']) }}" target="_blank" class="text-faqih-700 underline ml-1">(Bukti ↗)</a>
                        @endif
                    </label>
                    <select name="author_print_order_status" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        @foreach(['None','PendingPayment','PendingVerification','Paid','Printing','Shipped'] as $ps)
                            <option value="{{ $ps }}" @selected($project->author_print_order_status === $ps)>{{ $ps }}</option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Harga Cetak Khusus Penulis / Eks (Rp)</label>
                    <input type="number" name="author_print_price_per_copy" min="5000" value="{{ $project->author_print_price_per_copy }}" placeholder="Contoh: 28000 (diatur sesuai tebal buku)" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 font-bold text-navy-900">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Vendor Percetakan</label>
                    <input type="text" name="vendor_name" value="{{ $project->vendor_name }}" placeholder="Percetakan Mitra" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">No. Resi Pengiriman</label>
                    <input type="text" name="tracking_resi" value="{{ $project->tracking_resi }}" placeholder="JNE / J&T / Pos" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Link Shopee</label>
                    <input type="url" name="shopee_link" value="{{ $project->shopee_link }}" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Link Tokopedia</label>
                    <input type="url" name="tokopedia_link" value="{{ $project->tokopedia_link }}" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200">
                </div>
                <div class="sm:col-span-2">
                    <label class="block font-bold text-navy-900 mb-1">Sinopsis / Catatan Proyek</label>
                    <textarea name="notes" rows="2" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200">{{ $project->notes }}</textarea>
                </div>
                <div class="sm:col-span-2">
                    <button class="px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold">Simpan Perubahan Operasional</button>
                </div>
            </form>
        </div>

        <!-- Kolom Kanan: ISBN 1-Klik & Rilis Katalog -->
        <div class="lg:col-span-5 space-y-6">
            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm">
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Legalitas Perpusnas RI</span>
                <h3 class="font-display text-xl font-bold text-navy-900 mt-1">Pemasangan ISBN / QRCBN 1-Klik</h3>
                <p class="text-xs text-slate-600 mt-1 mb-4">Otomatis memperbarui Halaman Hak Cipta (DOCX & PDF Bersih) dan menghasilkan barcode EAN-13 di Sampul Belakang Full Wrap.</p>
                <form method="POST" action="{{ route('admin.project.inject-isbn', $project) }}" class="space-y-3">
                    @csrf
                    <div class="grid grid-cols-3 gap-2">
                        <select name="type" class="px-3 py-2.5 rounded-xl border border-ivory-200 text-xs font-bold">
                            <option value="ISBN" @selected($project->publishing_type === 'ISBN')>ISBN</option>
                            <option value="QRCBN" @selected($project->publishing_type === 'QRCBN')>QRCBN</option>
                            <option value="ISBN & QRCBN" @selected($project->publishing_type === 'ISBN & QRCBN')>ISBN &amp; QRCBN</option>
                        </select>
                        <input type="text" name="code" required value="{{ $project->isbn_code }}" placeholder="978-623-8912-45-2" class="col-span-2 px-3 py-2.5 rounded-xl border border-ivory-200 text-xs font-mono">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-navy-900 mb-1">Blurb / Sinopsis Sampul Belakang (Full-Wrap)</label>
                        <textarea name="back_blurb" rows="4" placeholder="Tulis blurb atau sinopsis menarik yang akan dicetak di sampul belakang buku (otomatis tersimpan ke proyek & katalog)..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 text-xs leading-relaxed">{{ $project->synopsis }}</textarea>
                    </div>
                    <label class="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer">
                        <input type="checkbox" name="skip_rebuild" value="1" @checked(($hasReadyPdf ?? false) && !$hasManuscript) class="rounded border-ivory-300 text-emerald-600">
                        <span>Simpan kode saja tanpa rebuild layout Word (cocok untuk buku PDF siap terbit)</span>
                    </label>
                    <button class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition">
                        {{ (($hasReadyPdf ?? false) && !$hasManuscript) ? 'Simpan Kode ISBN / QRCBN & Blurb' : 'Pasang Kode ke Naskah & Barcode Sampul' }}
                    </button>
                </form>

                <!-- Render Ulang Khusus Sampul Belakang Full-Wrap dengan Blurb/Sinopsis -->
                <form method="POST" action="{{ route('admin.project.fullwrap', $project) }}" class="mt-4 pt-4 border-t border-ivory-200 space-y-2.5">
                    @csrf
                    <div class="text-[11px] font-bold uppercase tracking-wider text-gold-600">Sampul Belakang Full-Wrap</div>
                    <input type="hidden" name="isbn_code" value="{{ $project->isbn_code }}">
                    <textarea name="back_blurb" rows="3" required placeholder="Masukkan teks blurb / sinopsis untuk dicetak di sampul belakang..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50/60 text-xs leading-relaxed">{{ $project->synopsis }}</textarea>
                    <button class="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition">
                        Simpan Blurb &amp; Render Sampul Belakang Full-Wrap
                    </button>
                </form>
            </div>

            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm">
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Publikasi Etalase</span>
                <h3 class="font-display text-xl font-bold text-navy-900 mt-1">Rilis ke Katalog Buku Publik</h3>
                <p class="text-xs text-slate-600 mt-1 mb-4">Otomatis menggunakan <strong>Mockup 3D Katalog</strong> dari sampul terpilih agar seragam dengan etalase Faqih Publishing.</p>
                @php $pubBook = $project->book; @endphp
                <form method="POST" action="{{ route('admin.project.publish', $project) }}" class="grid grid-cols-2 gap-3 text-xs">
                    @csrf
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Harga Normal (Rp) *</label>
                        <input type="number" name="price" value="{{ $pubBook?->price ?? 85000 }}" min="10000" required class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Harga Promo / PO (Opsional)</label>
                        <input type="number" name="discount_price" value="{{ $pubBook?->discount_price }}" min="10000" placeholder="Otomatis -Rp10rb" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Kategori *</label>
                        <input type="text" name="category" value="{{ $pubBook?->category ?? ($project->genre === 'academic' ? 'Akademik & Hukum' : 'Fiksi & Sastra') }}" required class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Tebal (Halaman)</label>
                        <input type="number" name="page_count" min="1" value="{{ $pubBook?->page_count ?? ($project->actual_pages ?: $project->estimated_pages) }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div class="col-span-2">
                        <label class="block font-bold text-navy-900 mb-1">Ukuran Buku</label>
                        <input type="text" name="book_size" value="{{ $pubBook?->book_size ?? $project->displayBookSize() }}" placeholder="Contoh: 15×15 cm atau A5 (14,8 × 21 cm)" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Jenis Kertas</label>
                        <input type="text" name="paper_type" list="pub-paper-presets" value="{{ $pubBook?->paper_type ?? 'Bookpaper Premium 55gr' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                        <datalist id="pub-paper-presets">
                            <option value="Bookpaper Premium 55gr"></option>
                            <option value="Bookpaper 70gr"></option>
                            <option value="HVS 70gr"></option>
                            <option value="HVS 80gr"></option>
                            <option value="Art Paper 120gr Full Color"></option>
                            <option value="Art Paper 150gr Full Color"></option>
                            <option value="Ivory 260gr (Boardbook)"></option>
                        </datalist>
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Jenis Sampul</label>
                        <input type="text" name="cover_type" list="pub-cover-presets" value="{{ $pubBook?->cover_type ?? 'Softcover Doff' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                        <datalist id="pub-cover-presets">
                            <option value="Softcover Doff"></option>
                            <option value="Softcover Glossy"></option>
                            <option value="Hardcover Doff"></option>
                            <option value="Hardcover Glossy"></option>
                            <option value="Boardbook Hardcover"></option>
                        </datalist>
                    </div>
                    <div class="col-span-2">
                        <label class="block font-bold text-navy-900 mb-1">Sinopsis Katalog (Opsional)</label>
                        <textarea name="synopsis" rows="2" placeholder="Sinopsis singkat yang tampil di halaman buku..." class="w-full px-3 py-2 rounded-xl border border-ivory-200">{{ $pubBook?->synopsis ?: $project->notes }}</textarea>
                    </div>
                    <div class="col-span-2">
                        <button class="w-full py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-extrabold transition">
                            🚀 {{ $pubBook ? 'Perbarui Spesifikasi & Katalog Online' : 'Rilis Buku ke Katalog Online' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- PAKET BERKAS PRACETAK & PERPUSNAS RI -->
    <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Berkas Master & Legalitas</span>
                <h2 class="font-display text-2xl font-bold text-navy-900">Paket Berkas Cetak & Pengajuan ISBN Perpusnas RI</h2>
            </div>
            @if($project->google_drive_folder_url)
                <a href="{{ $project->google_drive_folder_url }}" target="_blank" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>
                    Buka Folder Google Drive ↗
                </a>
            @endif
        </div>

        <div class="flex flex-wrap gap-2.5 text-xs">
            @if($project->clean_pdf_path)
                <a href="{{ route('asset.project', [$project, 'clean_pdf']) }}?download=1" class="px-4 py-2.5 rounded-xl bg-navy-900 text-white font-bold">⬇ Master PDF Siap Cetak</a>
            @endif
            @if($project->clean_docx_path)
                <a href="{{ route('asset.project', [$project, 'clean_docx']) }}?download=1" class="px-4 py-2.5 rounded-xl bg-navy-800 text-white font-bold">⬇ Master DOCX Layout</a>
            @endif
            @if($project->fullwrap_cover_path)
                <a href="{{ route('asset.project', [$project, 'fullwrap']) }}?download=1" class="px-4 py-2.5 rounded-xl bg-gold-500 text-navy-950 font-bold">⬇ Cover Full Wrap 300 DPI</a>
            @endif
            @if($project->perpusnas_prelim_pdf)
                <a href="{{ route('asset.project', [$project, 'perpusnas_prelim']) }}?download=1" class="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold">⬇ 01. Preliminaries Perpusnas (PDF)</a>
            @endif
            @if($project->perpusnas_dummy_pdf)
                <a href="{{ route('asset.project', [$project, 'perpusnas_dummy']) }}?download=1" class="px-4 py-2.5 rounded-xl bg-emerald-700 text-white font-bold">⬇ 02. Dummy Lengkap Perpusnas (PDF)</a>
            @endif
            @if($project->perpusnas_surat_docx)
                <a href="{{ route('asset.project', [$project, 'perpusnas_surat']) }}?download=1" class="px-4 py-2.5 rounded-xl bg-faqih-600 text-white font-bold">⬇ 04. Surat Pernyataan Keaslian (DOCX)</a>
            @endif
            @if($project->statement_file_path)
                <a href="{{ route('asset.project', [$project, 'statement']) }}" target="_blank" class="px-4 py-2.5 rounded-xl bg-amber-500 text-navy-950 font-bold">📄 Surat Bermaterai Penulis ({{ $project->statement_file_name ?: 'Unduh' }}) ↗</a>
            @endif
            @if(!$project->clean_pdf_path && !$project->perpusnas_prelim_pdf)
                <span class="text-slate-400">Belum ada berkas pracetak. Klik "Proses Tata Letak & Pracetak" setelah sampul dipilih.</span>
            @endif
        </div>

        @if($perpusnasAudit || $perpusnasMetadata || $qcReport || $proofreadingReport)
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
                @if($perpusnasMetadata)
                    <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200">
                        <div class="text-xs font-bold text-navy-900 mb-2">📋 Metadata Siap Copy-Paste Portal isbn.perpusnas.go.id</div>
                        <pre class="text-[11px] text-slate-700 whitespace-pre-wrap max-h-64 overflow-y-auto font-mono">{{ $perpusnasMetadata }}</pre>
                    </div>
                @endif
                @if($perpusnasAudit)
                    <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200">
                        <div class="text-xs font-bold text-navy-900 mb-2">✅ Audit 12 Syarat Kelayakan ISBN Perpusnas RI</div>
                        <pre class="text-[11px] text-slate-700 whitespace-pre-wrap max-h-64 overflow-y-auto font-mono">{{ $perpusnasAudit }}</pre>
                    </div>
                @endif
                @if($qcReport)
                    <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200">
                        <div class="text-xs font-bold text-navy-900 mb-2">🔍 Laporan Pemeriksaan Mutu (QC) Pracetak</div>
                        <pre class="text-[11px] text-slate-700 whitespace-pre-wrap max-h-56 overflow-y-auto font-mono">{{ $qcReport }}</pre>
                    </div>
                @endif
                @if($proofreadingReport)
                    <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200">
                        <div class="text-xs font-bold text-navy-900 mb-2">✍️ Laporan Penyuntingan EYD V</div>
                        <pre class="text-[11px] text-slate-700 whitespace-pre-wrap max-h-56 overflow-y-auto font-mono">{{ $proofreadingReport }}</pre>
                    </div>
                @endif
            </div>
        @endif
    </div>

    <!-- KIT PROMOSI, KONTEN MEDSOS & DESKRIPSI MARKETPLACE -->
    @php $pk = $project->promo_kit; @endphp
    <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm space-y-5">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Divisi Promosi &amp; Publikasi</span>
                <h2 class="font-display text-2xl font-bold text-navy-900">Kit Promosi, Konten Medsos &amp; Deskripsi Marketplace</h2>
                <p class="text-xs text-slate-500 mt-1">Siapkan caption Instagram, skrip Reels/TikTok, 6 slide Carousel, broadcast WhatsApp, deskripsi Shopee/Tokopedia, dan draf artikel blog dalam 1 klik.</p>
            </div>
            <form method="POST" action="{{ route('admin.project.promo-kit', $project) }}" class="w-full lg:w-auto flex flex-wrap items-center gap-2 shrink-0">
                @csrf
                <input type="number" name="price" min="10000" value="{{ $pk['price'] ?? 85000 }}" class="w-28 px-3 py-2 rounded-xl border border-ivory-200 text-xs font-bold" placeholder="Harga Normal" title="Harga Normal (Rp)">
                <label class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-xs font-bold text-amber-900 cursor-pointer">
                    <input type="checkbox" name="is_preorder" value="1" onchange="document.getElementById('promo-po-fields').classList.toggle('hidden', !this.checked)" class="rounded border-amber-400">
                    Pre-Order
                </label>
                <div id="promo-po-fields" class="hidden flex flex-wrap items-center gap-2">
                    <input type="number" name="preorder_price" min="10000" class="w-28 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50/40 text-xs font-bold" placeholder="Harga PO (Rp)" title="Harga Khusus Pre-Order">
                    <input type="text" name="preorder_note" class="w-52 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50/40 text-xs" placeholder="Keterangan PO (periode/bonus)" title="Keterangan Pre-Order">
                </div>
                <button class="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-extrabold transition shadow-xs">
                    {{ $pk ? 'Perbarui Kit Promosi' : 'Siapkan Kit Promosi' }}
                </button>
            </form>
        </div>

        @php
            $pendingPromoJob = \App\Models\ProductionJob::where('project_id', $project->id)
                ->whereIn('job_type', ['generate_promo_kit', 'revise_promo_slide'])
                ->whereIn('status', ['queued', 'processing'])
                ->latest('id')
                ->first();
            $carouselMedia = array_values(array_filter((array) ($pk['carousel_media_urls'] ?? [])));
        @endphp

        @if($pendingPromoJob)
            <div class="rounded-2xl border border-gold-400/60 bg-gold-500/10 px-4 py-3 flex items-center gap-3 text-xs text-navy-900">
                <span class="w-2.5 h-2.5 rounded-full bg-gold-500 animate-pulse shrink-0"></span>
                <div>
                    @if($pendingPromoJob->job_type === 'revise_promo_slide')
                        <strong class="font-bold">Revisi Slide {{ ($pendingPromoJob->payload['slide_number'] ?? 1) }} Carousel Dalam Antrean Agent:</strong>
                        "{{ $pendingPromoJob->payload['notes'] ?? 'Memperbarui tampilan slide terpilih' }}". Hanya Slide {{ ($pendingPromoJob->payload['slide_number'] ?? 1) }} yang akan diganti.
                    @else
                        <strong class="font-bold">Sedang Disusun Tim Promosi &amp; Redaksi:</strong>
                        Membaca isi naskah buku untuk menyusun caption kontekstual, skrip Reels, deskripsi marketplace, artikel blog, serta <strong>desain visual Carousel 6 Slide</strong>.
                    @endif
                </div>
            </div>
        @endif

        @if($pk)
            <div class="flex flex-wrap gap-1.5 border-b border-ivory-200 pb-3 text-xs font-bold">
                <button type="button" onclick="switchPromoTab('ig', this)" class="promo-tab-btn px-3 py-1.5 rounded-lg bg-navy-900 text-white">Instagram Feed</button>
                <button type="button" onclick="switchPromoTab('reels', this)" class="promo-tab-btn px-3 py-1.5 rounded-lg bg-ivory-100 text-slate-600">Skrip Reels / TikTok</button>
                <button type="button" onclick="switchPromoTab('carousel', this)" class="promo-tab-btn px-3 py-1.5 rounded-lg bg-ivory-100 text-slate-600">Carousel 6 Slide</button>
                <button type="button" onclick="switchPromoTab('wa', this)" class="promo-tab-btn px-3 py-1.5 rounded-lg bg-ivory-100 text-slate-600">Broadcast WA</button>
                <button type="button" onclick="switchPromoTab('market', this)" class="promo-tab-btn px-3 py-1.5 rounded-lg bg-ivory-100 text-slate-600">Deskripsi Shopee / Tokopedia</button>
                <button type="button" onclick="switchPromoTab('blog', this)" class="promo-tab-btn px-3 py-1.5 rounded-lg bg-ivory-100 text-slate-600">Draf Artikel Blog</button>
            </div>

            @foreach([
                'ig' => ['field' => 'ig_caption', 'label' => 'Caption Instagram Feed + Hashtag', 'text' => $pk['ig_caption'] ?? ''],
                'reels' => ['field' => 'reels_script', 'label' => 'Skrip Video Pendek (TikTok / Instagram Reels)', 'text' => $pk['reels_script'] ?? ''],
                'carousel' => ['field' => 'carousel_slides', 'label' => 'Konsep 6 Slide Carousel Instagram', 'text' => $pk['carousel_slides'] ?? ''],
                'wa' => ['field' => 'wa_broadcast', 'label' => 'Pesan Broadcast WhatsApp', 'text' => $pk['wa_broadcast'] ?? ''],
                'market' => ['field' => 'marketplace_desc', 'label' => 'Deskripsi Produk SEO (Shopee / Tokopedia / Google Play)', 'text' => $pk['marketplace_desc'] ?? ''],
            ] as $pKey => $pCfg)
                <div id="promotab-{{ $pKey }}" class="promo-tab-panel {{ $pKey !== 'ig' ? 'hidden' : '' }} space-y-3">
                    @if($pKey === 'carousel' && count($carouselMedia) > 0)
                        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                            @foreach($carouselMedia as $sIdx => $sUrl)
                                <div class="rounded-2xl overflow-hidden border border-ivory-200 bg-ivory-50 flex flex-col justify-between shadow-xs">
                                    <a href="{{ $sUrl }}" target="_blank" class="group block aspect-[4/5] relative overflow-hidden hover:ring-2 hover:ring-gold-500 transition">
                                        <img src="{{ $sUrl }}" alt="Slide {{ $sIdx + 1 }}" class="w-full h-full object-cover">
                                        <span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-navy-900/85 text-white text-[10px] font-bold">Slide {{ $sIdx + 1 }}</span>
                                    </a>
                                    <div class="p-1.5 bg-white border-t border-ivory-200 flex items-center gap-1">
                                        <a href="{{ route('admin.project.promo-kit.download-slide', [$project, $sIdx]) }}" title="Unduh Slide {{ $sIdx + 1 }}" class="flex-1 py-1 px-1.5 rounded-lg bg-ivory-100 hover:bg-gold-500/20 text-navy-900 text-[10px] font-bold text-center transition">⬇ Unduh</a>
                                        <button type="button" onclick="openReviseSlideModal({{ $sIdx }}, {{ json_encode($sUrl) }}, '{{ route('admin.project.promo-kit.revise-slide', [$project, $sIdx]) }}')" title="Edit/Revisi khusus Slide {{ $sIdx + 1 }} oleh Agent atau ganti gambar" class="flex-1 py-1 px-1.5 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-[10px] font-bold text-center transition">✏️ Edit</button>
                                    </div>
                                </div>
                            @endforeach
                        </div>
                    @endif

                    <form method="POST" action="{{ route('admin.project.promo-kit.update', $project) }}" class="space-y-2.5">
                        @csrf
                        <input type="hidden" name="field" value="{{ $pCfg['field'] }}">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <span class="text-xs font-bold text-navy-900">{{ $pCfg['label'] }}</span>
                            <div class="flex flex-wrap items-center gap-1.5">
                                <button type="button" onclick="copyPromoBox('promo-text-{{ $pKey }}', this)" class="px-3 py-1.5 rounded-lg bg-gold-500/20 hover:bg-gold-500 hover:text-navy-950 text-gold-700 text-xs font-bold transition">Salin Teks</button>
                                <button type="button" onclick="downloadPromoText('promo-text-{{ $pKey }}', '{{ \Illuminate\Support\Str::limit($project->slug, 40, '') }}_{{ $pKey }}.txt')" class="px-3 py-1.5 rounded-lg bg-ivory-100 hover:bg-ivory-200 border border-ivory-200 text-navy-900 text-xs font-bold transition">⬇ Unduh (.txt)</button>
                                <button type="submit" class="px-3.5 py-1.5 rounded-lg bg-navy-900 hover:bg-emerald-600 text-white text-xs font-bold transition">💾 Simpan Teks</button>
                            </div>
                        </div>
                        <textarea id="promo-text-{{ $pKey }}" name="content" rows="9" class="w-full p-4 rounded-2xl bg-white border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none text-xs text-slate-800 leading-relaxed font-sans">{{ $pCfg['text'] }}</textarea>
                    </form>
                </div>
            @endforeach

            <div id="promotab-blog" class="promo-tab-panel hidden space-y-3">
                <form method="POST" action="{{ route('admin.project.promo-kit.update', $project) }}" class="space-y-3">
                    @csrf
                    <input type="hidden" name="field" value="blog_article">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="text-xs font-bold text-navy-900">Draf Artikel Blog &amp; Ulasan Buku</span>
                        <div class="flex flex-wrap items-center gap-1.5">
                            <button type="button" onclick="copyPromoBox('promo-text-blog', this)" class="px-3 py-1.5 rounded-lg bg-gold-500/20 hover:bg-gold-500 hover:text-navy-950 text-gold-700 text-xs font-bold transition">Salin Teks</button>
                            <button type="button" onclick="downloadPromoText('promo-text-blog', '{{ \Illuminate\Support\Str::limit($project->slug, 40, '') }}_artikel_blog.txt')" class="px-3 py-1.5 rounded-lg bg-ivory-100 hover:bg-ivory-200 border border-ivory-200 text-navy-900 text-xs font-bold transition">⬇ Unduh (.txt)</button>
                            <button type="submit" class="px-3.5 py-1.5 rounded-lg bg-navy-900 hover:bg-emerald-600 text-white text-xs font-bold transition">💾 Simpan Draf</button>
                        </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div>
                            <label class="block font-bold text-slate-600 mb-1">Judul Artikel</label>
                            <input type="text" name="blog_title" value="{{ $pk['blog_article']['title'] ?? '' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white font-semibold text-navy-900">
                        </div>
                        <div>
                            <label class="block font-bold text-slate-600 mb-1">Ringkasan (Excerpt)</label>
                            <input type="text" name="blog_excerpt" value="{{ $pk['blog_article']['excerpt'] ?? '' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-slate-700">
                        </div>
                    </div>
                    <textarea id="promo-text-blog" name="content" rows="9" class="w-full p-4 rounded-2xl bg-white border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none text-xs text-slate-800 leading-relaxed font-sans">{{ $pk['blog_article']['content'] ?? '' }}</textarea>
                </form>
                <div class="flex justify-end">
                    <form method="POST" action="{{ route('admin.project.promo-article', $project) }}" onsubmit="return confirm('Terbitkan artikel ulasan buku ini langsung ke halaman Artikel & Edukasi website?')">
                        @csrf
                        <button class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap">Terbitkan ke Blog Website →</button>
                    </form>
                </div>
            </div>

            <!-- PUBLIKASI OTOMATIS KE INSTAGRAM & FACEBOOK PAGE -->
            <div class="pt-5 border-t border-ivory-200 space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <span class="text-[11px] font-bold uppercase tracking-wider text-gold-600">Publikasi Langsung Media Sosial</span>
                        <h3 class="font-display text-xl font-bold text-navy-900">Posting &amp; Jadwalkan ke Instagram &amp; Facebook Page</h3>
                    </div>
                    <span class="px-3 py-1 rounded-full text-[11px] font-bold {{ ($metaConfigured ?? false) ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">
                        {{ ($metaConfigured ?? false) ? '✓ Koneksi Meta Aktif' : 'Atur Koneksi Meta di Super Admin → Edit CMS' }}
                    </span>
                </div>

                <form method="POST" action="{{ route('admin.project.social-post', $project) }}" class="p-4 sm:p-5 rounded-2xl bg-ivory-50 border border-ivory-200 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                    @csrf
                    <div class="md:col-span-4">
                        <label class="block font-bold text-navy-900 mb-1">Target Platform</label>
                        <select name="platform" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white font-semibold">
                            <option value="both">Instagram &amp; Facebook Page</option>
                            <option value="instagram">Instagram Business Saja</option>
                            <option value="facebook">Facebook Page Saja</option>
                        </select>
                    </div>
                    <div class="md:col-span-4">
                        <label class="block font-bold text-navy-900 mb-1">Visual yang Diposting</label>
                        <select name="image_kind" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white font-semibold">
                            @if(count($carouselMedia) >= 2)
                                <option value="carousel">Carousel {{ count($carouselMedia) }} Slide Kontekstual (IG Carousel &amp; FB Multi-Foto)</option>
                            @endif
                            <option value="photo">Foto Studio Sampul (Direkomendasikan)</option>
                            <option value="mockup">Mockup 3D Katalog</option>
                            <option value="front">Desain Datar Sampul</option>
                        </select>
                    </div>
                    <div class="md:col-span-4">
                        <label class="block font-bold text-navy-900 mb-1">Jadwalkan (Kosongkan = Posting Sekarang)</label>
                        <input type="datetime-local" name="scheduled_at" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                    </div>
                    <div class="md:col-span-12">
                        <label class="block font-bold text-navy-900 mb-1">Caption Publikasi (Bisa Diedit Sebelum Tayang)</label>
                        <textarea name="caption" rows="4" required class="w-full p-3 rounded-xl border border-ivory-200 bg-white leading-relaxed">{{ $pk['ig_caption'] ?? '' }}</textarea>
                    </div>
                    <div class="md:col-span-12 flex justify-end">
                        <button class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-emerald-600 text-white font-extrabold transition shadow-xs">
                            Publikasikan / Jadwalkan ke Media Sosial
                        </button>
                    </div>
                </form>

                @if($project->socialPosts->count() > 0)
                    <div class="overflow-x-auto rounded-2xl border border-ivory-200">
                        <table class="w-full text-xs text-left">
                            <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                                <tr>
                                    <th class="px-4 py-2.5">Platform</th>
                                    <th class="px-4 py-2.5">Status &amp; Waktu</th>
                                    <th class="px-4 py-2.5">Cuplikan Caption / Catatan</th>
                                    <th class="px-4 py-2.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-ivory-100">
                                @foreach($project->socialPosts as $sp)
                                    <tr>
                                        <td class="px-4 py-2.5 font-bold uppercase text-navy-900">{{ $sp->platform }}</td>
                                        <td class="px-4 py-2.5 whitespace-nowrap">
                                            <span class="px-2.5 py-0.5 rounded-full font-bold {{ $sp->status === 'published' ? 'bg-emerald-100 text-emerald-800' : ($sp->status === 'scheduled' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800') }}">{{ strtoupper($sp->status) }}</span>
                                            <div class="text-[11px] text-slate-400 mt-0.5">{{ ($sp->published_at ?: $sp->scheduled_at ?: $sp->created_at)?->format('d M Y H:i') }}</div>
                                        </td>
                                        <td class="px-4 py-2.5">
                                            <div class="text-slate-700 line-clamp-2">{{ \Illuminate\Support\Str::limit($sp->caption, 110) }}</div>
                                            @if($sp->error_message)
                                                <div class="text-[11px] text-rose-600 mt-0.5">{{ $sp->error_message }}</div>
                                            @endif
                                        </td>
                                        <td class="px-4 py-2.5 text-right">
                                            <form method="POST" action="{{ route('admin.social-post.delete', $sp) }}" onsubmit="return confirm('Hapus catatan publikasi ini?')" class="inline">
                                                @csrf @method('DELETE')
                                                <button class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold hover:bg-rose-100">Hapus</button>
                                            </form>
                                        </td>
                                    </tr>
                                @endforeach
                            </tbody>
                        </table>
                    </div>
                @endif
            </div>
        @else
            <div class="p-6 rounded-2xl bg-ivory-50 border border-dashed border-ivory-200 text-center text-xs text-slate-500">
                Belum ada Kit Promosi. Klik <strong>"Siapkan Kit Promosi"</strong> di kanan atas untuk langsung menyusun seluruh materi promosi buku ini.
            </div>
        @endif
    </div>

    <!-- CHAT PENULIS & LOG AKTIVITAS -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm">
            <h3 class="font-display text-xl font-bold text-navy-900 mb-4">Chat Langsung dengan Penulis</h3>
            <div class="space-y-3 max-h-72 overflow-y-auto mb-4 pr-1">
                @forelse($project->messages as $msg)
                    <div class="p-3 rounded-2xl text-xs {{ $msg->sender_role === 'admin' ? 'bg-navy-900 text-white ml-6' : 'bg-ivory-100 text-navy-900 mr-6' }}">
                        <div class="flex justify-between text-[10px] opacity-75 font-bold mb-1">
                            <span>{{ $msg->sender_name }}</span>
                            <span>{{ $msg->created_at->format('d M H:i') }}</span>
                        </div>
                        <p class="whitespace-pre-line">{{ $msg->message }}</p>
                    </div>
                @empty
                    <p class="text-xs text-slate-400 text-center py-6">Belum ada pesan dengan penulis.</p>
                @endforelse
            </div>
            <form method="POST" action="{{ route('portal.message.store', $project) }}" class="flex gap-2">
                @csrf
                <input type="text" name="message" required placeholder="Balas pesan penulis..." class="flex-1 px-4 py-2.5 rounded-xl border border-ivory-200 text-xs">
                <button class="px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold">Kirim</button>
            </form>
        </div>

        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm">
            <h3 class="font-display text-xl font-bold text-navy-900 mb-4">Riwayat Aktivitas Proyek</h3>
            <div class="space-y-3 max-h-80 overflow-y-auto">
                @foreach($project->logs as $log)
                    <div class="flex items-start gap-3 text-xs border-b border-ivory-100 pb-2.5 last:border-0">
                        <span class="px-2 py-0.5 rounded bg-ivory-100 text-navy-900 font-bold text-[10px] whitespace-nowrap">{{ $log->created_at->format('d M H:i') }}</span>
                        <div>
                            <strong class="text-navy-900">{{ $log->actor }}</strong>
                            <span class="text-slate-400">({{ $log->action }})</span>
                            <p class="text-slate-600 mt-0.5">{{ $log->message }}</p>
                        </div>
                    </div>
                @endforeach
            </div>
        </div>
    </div>
</section>

<!-- Modal Edit Metadata & Identitas Penulis -->
@php
    $curSizeRaw = strtolower(trim((string) $project->book_size));
    $isCustomProjSize = !in_array($curSizeRaw, ['a5', 'unesco', ''], true);
@endphp
<div id="modal-edit-author" class="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-xs hidden items-center justify-center p-4" onclick="closeEditAuthorModal()">
    <div class="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-ivory-200 space-y-5 max-h-[92vh] overflow-y-auto" onclick="event.stopPropagation()">
        <div class="flex items-start justify-between gap-3">
            <div>
                <span class="text-[11px] font-bold uppercase tracking-wider text-gold-600">Metadata &amp; Identitas Proyek</span>
                <h3 class="font-display text-2xl font-bold text-navy-900 mt-0.5">Edit Penulis, Judul &amp; Spesifikasi</h3>
                <p class="text-xs text-slate-500 mt-1">Perubahan ini akan otomatis disinkronkan ke proyek, katalog buku (jika sudah terbit), serta catatan royalti.</p>
            </div>
            <button type="button" onclick="closeEditAuthorModal()" class="px-2.5 py-1 rounded-lg bg-ivory-100 hover:bg-ivory-200 text-slate-600 text-xs font-bold">✕</button>
        </div>

        <form method="POST" action="{{ route('admin.project.update-metadata', $project) }}" class="space-y-4 text-xs">
            @csrf
            <div>
                <label class="block font-bold text-navy-900 mb-1">Judul Buku *</label>
                <input type="text" name="title" required maxlength="200" value="{{ old('title', $project->title) }}" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none text-sm font-semibold text-navy-900">
            </div>
            <div>
                <label class="block font-bold text-navy-900 mb-1">Nama Penulis (sesuai Sampul) *</label>
                <input type="text" name="author_name" required maxlength="200" value="{{ old('author_name', $project->author_name) }}" placeholder="Contoh: Dr. Siti Rahmawati, M.Pd." class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none text-sm font-semibold text-navy-900">
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Email Penulis</label>
                    <input type="email" name="author_email" maxlength="160" value="{{ old('author_email', $project->author_email) }}" placeholder="penulis@email.com" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">No. WhatsApp Penulis</label>
                    <input type="text" name="author_phone" maxlength="40" value="{{ old('author_phone', $project->author_phone) }}" placeholder="08xxxxxxxxxx" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none">
                </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Ukuran Buku</label>
                    <select name="book_size" id="edit-meta-size" onchange="const w=document.getElementById('edit-meta-custom-size'); if(w){const c=this.value==='custom'; w.classList.toggle('hidden',!c); w.querySelector('input').required=c;}" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        <option value="a5" @selected(!$isCustomProjSize && $curSizeRaw !== 'unesco')>A5 (14,8 × 21 cm)</option>
                        <option value="unesco" @selected($curSizeRaw === 'unesco')>UNESCO (15,5 × 23 cm)</option>
                        <option value="custom" @selected($isCustomProjSize)>Ukuran Custom</option>
                    </select>
                    <div id="edit-meta-custom-size" class="{{ $isCustomProjSize ? '' : 'hidden' }} mt-2">
                        <input type="text" name="custom_book_size" maxlength="60" value="{{ $isCustomProjSize ? $project->book_size : '' }}" placeholder="Contoh: 14 × 20 cm" class="w-full px-3 py-2 rounded-xl border border-gold-400 bg-ivory-50 text-xs">
                    </div>
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Legalitas</label>
                    <select name="publishing_type" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        <option value="ISBN" @selected($project->publishing_type === 'ISBN')>ISBN</option>
                        <option value="QRCBN" @selected($project->publishing_type === 'QRCBN')>QRCBN</option>
                        <option value="ISBN & QRCBN" @selected($project->publishing_type === 'ISBN & QRCBN')>ISBN &amp; QRCBN</option>
                    </select>
                </div>
            </div>
            @if(isset($packages) && $packages->count() > 0)
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Paket Penerbitan</label>
                    <select name="package_id" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        @foreach($packages as $pkgOpt)
                            <option value="{{ $pkgOpt->id }}" @selected($project->package_id === $pkgOpt->id)>{{ $pkgOpt->name }} (Rp {{ number_format($pkgOpt->price, 0, ',', '.') }})</option>
                        @endforeach
                    </select>
                </div>
            @endif
            <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                <strong>Catatan Produksi:</strong> Jika desain sampul atau berkas tata letak sudah sempat dibuat dengan data lama, silakan proses ulang sampul / tata letak agar nama penulis dan judul terbaru tercetak di sampul serta halaman hak cipta.
            </div>
            <div class="flex items-center justify-end gap-2 pt-2">
                <button type="button" onclick="closeEditAuthorModal()" class="px-4 py-2.5 rounded-xl bg-ivory-100 hover:bg-ivory-200 text-slate-700 font-bold">Batal</button>
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition shadow-xs">Simpan Perubahan</button>
            </div>
        </form>
    </div>
</div>

<!-- Modal Revisi / Ganti 1 Slide Carousel Tertentu -->
<div id="modal-revise-carousel-slide" class="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs hidden items-center justify-center p-4" onclick="closeReviseSlideModal()">
    <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-ivory-200 space-y-4 max-h-[92vh] overflow-y-auto" onclick="event.stopPropagation()">
        <div class="flex items-start justify-between gap-3">
            <div>
                <span class="text-[11px] font-bold uppercase tracking-wider text-gold-600">Edit Khusus 1 Slide Carousel</span>
                <h3 id="revise-slide-title" class="font-display text-2xl font-bold text-navy-900 mt-0.5">Revisi Slide 1</h3>
                <p class="text-xs text-slate-500 mt-1">Hanya gambar slide ini yang akan diganti — slide lainnya tetap utuh.</p>
            </div>
            <button type="button" onclick="closeReviseSlideModal()" class="px-2.5 py-1 rounded-lg bg-ivory-100 hover:bg-ivory-200 text-slate-600 text-xs font-bold">✕</button>
        </div>

        <div class="flex justify-center">
            <img id="revise-slide-preview" src="" alt="Preview Slide" class="max-h-52 rounded-2xl border border-ivory-200 object-contain bg-ivory-50">
        </div>

        <form id="revise-slide-form" method="POST" action="" enctype="multipart/form-data" class="space-y-4 text-xs">
            @csrf
            <div>
                <label class="block font-bold text-navy-900 mb-1">Instruksi Edit untuk Agent Studio</label>
                <textarea name="notes" id="revise-slide-notes" rows="3" placeholder="Contoh: Perbaiki typo pada kalimat kedua, perbesar judul, atau ganti latar jadi lebih hangat..." class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 focus:ring-2 focus:ring-gold-500 focus:outline-none"></textarea>
                <span class="text-[10px] text-slate-500">Agent akan merevisi dan mengganti HANYA slide ini sesuai catatan Anda.</span>
            </div>
            <div class="p-3.5 rounded-2xl bg-ivory-50 border border-ivory-200">
                <label class="block font-bold text-navy-900 mb-1">Atau Ganti Langsung dengan Gambar Sendiri (Opsional)</label>
                <input type="file" name="replacement_image" accept=".png,.jpg,.jpeg,.webp" class="w-full text-xs">
                <span class="text-[10px] text-slate-500">Jika file gambar diunggah, slide ini langsung diganti seketika tanpa menunggu antrean Agent.</span>
            </div>
            <div class="flex items-center justify-end gap-2 pt-1">
                <button type="button" onclick="closeReviseSlideModal()" class="px-4 py-2.5 rounded-xl bg-ivory-100 hover:bg-ivory-200 text-slate-700 font-bold">Batal</button>
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition shadow-xs">Kirim Revisi / Ganti Slide</button>
            </div>
        </form>
    </div>
</div>

@include('partials.invoice-preview-modal')

<script>
function openEditAuthorModal() {
    const m = document.getElementById('modal-edit-author');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
}
function closeEditAuthorModal() {
    const m = document.getElementById('modal-edit-author');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}
function switchAdminCover(proposalId, kind, url, btn) {
    const img = document.getElementById('acover-img-' + proposalId);
    if (img) {
        img.src = url;
        img.className = 'w-full h-full object-contain transition duration-300 group-hover:scale-[1.01]';
    }
    const dl = document.getElementById('acover-dl-' + proposalId);
    if (dl) {
        const labels = { photo: '⬇ Unduh Foto Studio', mockup: '⬇ Unduh Mockup 3D', front: '⬇ Unduh Desain Datar' };
        dl.href = url + (url.includes('?') ? '&' : '?') + 'download=1';
        dl.textContent = labels[kind] || '⬇ Unduh Gambar';
    }
    document.querySelectorAll('.acover-tab-' + proposalId).forEach(el => {
        el.classList.remove('bg-navy-900', 'text-white');
        el.classList.add('bg-ivory-100', 'text-slate-600');
    });
    btn.classList.remove('bg-ivory-100', 'text-slate-600');
    btn.classList.add('bg-navy-900', 'text-white');
}
function openAdminCoverLightbox(url, title) {
    let lb = document.getElementById('modal-acover-lightbox');
    if (!lb) {
        lb = document.createElement('div');
        lb.id = 'modal-acover-lightbox';
        lb.className = 'fixed inset-0 z-50 bg-navy-950/85 backdrop-blur-sm hidden items-center justify-center p-4';
        lb.innerHTML = '<div class="relative max-w-4xl w-full flex flex-col items-center" onclick="event.stopPropagation()"><div class="w-full flex items-center justify-between text-white mb-3"><span id="lb-acover-title" class="text-sm font-bold"></span><div class="flex items-center gap-2"><a id="lb-acover-dl" href="#" class="px-3 py-1 rounded-lg bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-extrabold">⬇ Unduh</a><button type="button" onclick="closeAdminCoverLightbox()" class="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold">Tutup ✕</button></div></div><img id="lb-acover-img" src="" class="max-h-[85vh] w-auto rounded-2xl shadow-2xl object-contain bg-ivory-100"></div>';
        lb.addEventListener('click', closeAdminCoverLightbox);
        document.body.appendChild(lb);
    }
    document.getElementById('lb-acover-img').src = url;
    document.getElementById('lb-acover-title').textContent = title || 'Pratinjau Sampul';
    const lbDl = document.getElementById('lb-acover-dl');
    if (lbDl) lbDl.href = url + (url.includes('?') ? '&' : '?') + 'download=1';
    lb.classList.remove('hidden'); lb.classList.add('flex');
}
function closeAdminCoverLightbox() {
    const lb = document.getElementById('modal-acover-lightbox');
    if (lb) { lb.classList.add('hidden'); lb.classList.remove('flex'); }
}
function switchPromoTab(key, btn) {
    document.querySelectorAll('.promo-tab-panel').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById('promotab-' + key);
    if (target) target.classList.remove('hidden');
    document.querySelectorAll('.promo-tab-btn').forEach(b => {
        b.classList.remove('bg-navy-900', 'text-white');
        b.classList.add('bg-ivory-100', 'text-slate-600');
    });
    if (btn) {
        btn.classList.remove('bg-ivory-100', 'text-slate-600');
        btn.classList.add('bg-navy-900', 'text-white');
    }
}
function copyPromoBox(id, btn) {
    const el = document.getElementById(id);
    if (!el) return;
    navigator.clipboard.writeText(el.value).then(() => {
        const old = btn.textContent;
        btn.textContent = '✓ Tersalin!';
        setTimeout(() => btn.textContent = old, 1800);
    });
}
function downloadPromoText(id, filename) {
    const el = document.getElementById(id);
    if (!el) return;
    const blob = new Blob([el.value || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'kit_promosi.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function openReviseSlideModal(idx, imgUrl, actionUrl) {
    const m = document.getElementById('modal-revise-carousel-slide');
    if (!m) return;
    document.getElementById('revise-slide-title').textContent = 'Revisi / Ganti Slide ' + (idx + 1);
    document.getElementById('revise-slide-preview').src = imgUrl;
    document.getElementById('revise-slide-form').action = actionUrl;
    document.getElementById('revise-slide-notes').value = '';
    m.classList.remove('hidden');
    m.classList.add('flex');
}
function closeReviseSlideModal() {
    const m = document.getElementById('modal-revise-carousel-slide');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
}

(function initLiveStudioMonitor() {
    const banner = document.getElementById('live-studio-banner');
    if (!banner) return;
    let currentStatus = banner.dataset.status;
    if (currentStatus !== 'queued' && currentStatus !== 'processing') return;

    const statusUrl = @json(route('admin.project.production-status', $project));
    const timer = setInterval(async () => {
        try {
            const resp = await fetch(statusUrl, { headers: { Accept: 'application/json' } });
            if (!resp.ok) return;
            const data = await resp.json();
            if (!data.has_job) return;

            if (data.status === 'completed' || data.status === 'failed') {
                clearInterval(timer);
                window.location.reload();
                return;
            }
            if (data.status !== currentStatus) {
                currentStatus = data.status;
                window.location.reload();
            } else {
                const pulse = document.getElementById('live-studio-pulse');
                if (pulse) {
                    const now = new Date().toLocaleTimeString('id-ID', { hour12: false });
                    pulse.textContent = (data.status === 'processing' ? 'Sedang dikerjakan' : 'Menunggu antrean') + ' • dicek ' + now;
                }
            }
        } catch (e) {}
    }, 5000);
})();
</script>
@endsection
