@extends('layouts.app')
@section('title', $project->title . ' — Portal Penulis')

@section('content')
@php
    $timelineSteps = [
        ['key' => 'NASKAH_MASUK', 'label' => '1. Naskah Masuk', 'pct' => 15],
        ['key' => 'PROSES_COVER', 'label' => '2. Desain Sampul', 'pct' => 28],
        ['key' => 'MENUNGGU_PILIHAN_PENULIS', 'label' => '3. Pilihan Cover', 'pct' => 40],
        ['key' => 'COVER_DISETUJUI_PENULIS', 'label' => '4. Cover Disetujui', 'pct' => 55],
        ['key' => 'PROSES_LAYOUT', 'label' => '5. Tata Letak & EYD', 'pct' => 65],
        ['key' => 'MENUNGGU_APPROVAL_NASKAH', 'label' => '6. ACC Dummy PDF', 'pct' => 78],
        ['key' => 'SIAP_PENGAJUAN_ISBN', 'label' => '7. Pengajuan ISBN', 'pct' => 88],
        ['key' => 'SIAP_CETAK', 'label' => '8. Siap Cetak', 'pct' => 95],
        ['key' => 'TERBIT', 'label' => '9. Resmi Terbit', 'pct' => 100],
    ];
    $currentPct = $project->progressPercent();
@endphp

<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
    @if(session('new_author_credentials'))
        @php
            $nc = session('new_author_credentials');
            $credCopy = "Kredensial Portal Penulis Faqih Publishing\nJudul: {$nc['title']}\nNo. Proyek: {$nc['project_number']}\nEmail Login: {$nc['email']}\n" . ($nc['password'] ? "Kata Sandi: {$nc['password']}\n" : "Kata Sandi: (Gunakan kata sandi akun Anda sebelumnya)\n") . "Link Login: {$nc['login_url']}";
        @endphp
        <div class="bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 text-white rounded-3xl p-6 sm:p-7 border-2 border-gold-500/50 shadow-2xl space-y-4 reveal-up">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <span class="px-3 py-1 rounded-full bg-gold-500 text-navy-950 text-[11px] font-extrabold uppercase tracking-wider">Simpan Kredensial Login Anda</span>
                    <h2 class="font-display text-2xl sm:text-3xl font-bold mt-2">Akses Portal Penulis Anda Telah Aktif!</h2>
                    <p class="text-xs text-slate-300 mt-1">Gunakan Email atau Nomor Proyek beserta Kata Sandi di bawah ini untuk memantau progres buku Anda kapan saja.</p>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button type="button" onclick="navigator.clipboard?.writeText(`{{ $credCopy }}`).then(() => { this.textContent = '✓ Kredensial Tersalin!'; })" class="px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-extrabold transition">Salin Kredensial</button>
                    <a href="https://wa.me/?text={{ urlencode($credCopy) }}" target="_blank" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition">Simpan ke WhatsApp ↗</a>
                </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs bg-white/10 p-4 rounded-2xl border border-white/15">
                <div><span class="text-slate-400 block">Nomor Proyek</span><strong class="font-mono text-sm text-gold-400">{{ $nc['project_number'] }}</strong></div>
                <div><span class="text-slate-400 block">Email Login</span><strong class="font-mono text-sm">{{ $nc['email'] }}</strong></div>
                <div><span class="text-slate-400 block">Kata Sandi</span><strong class="font-mono text-sm text-emerald-300">{{ $nc['password'] ?: 'Sandi akun Anda sebelumnya' }}</strong></div>
                <div><span class="text-slate-400 block">Link Portal</span><strong class="font-mono text-xs break-all">{{ $nc['login_url'] }}</strong></div>
            </div>
        </div>
    @endif

    <!-- Header Proyek Penulis -->
    <div class="bg-navy-900 text-white rounded-3xl p-7 sm:p-8 shadow-xl">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
                <div class="flex items-center gap-2 flex-wrap">
                    <a href="{{ route('portal.index') }}" class="text-xs font-semibold text-slate-300 hover:text-gold-400">← Daftar Naskah</a>
                    <span class="px-2.5 py-0.5 rounded bg-gold-500/20 text-gold-300 font-mono text-xs font-bold">{{ $project->displayProjectNumber() }}</span>
                </div>
                <h1 class="font-display text-3xl sm:text-4xl font-bold mt-2">{{ $project->title }}</h1>
                <p class="text-sm text-slate-300 mt-1">
                    Penulis: <strong class="text-white">{{ $project->author_name }}</strong>
                    • Paket: <strong class="text-gold-400">{{ $project->package?->name ?? 'Penerbitan Resmi' }}</strong>
                    • Ukuran: {{ $project->book_size === 'unesco' ? 'UNESCO 15,5 × 23 cm' : 'A5 14,8 × 21 cm' }}
                    • {{ $project->publishing_type }}: <strong class="text-gold-400">{{ $project->isbn_code ?: 'Dalam Proses' }}</strong>
                </p>
                <div class="mt-3 flex flex-wrap gap-2 text-xs">
                    @if($project->editor_assigned)<span class="px-3 py-1 rounded-full bg-white/10 text-slate-200">Editor: {{ $project->editor_assigned }}</span>@endif
                    @if($project->designer_assigned)<span class="px-3 py-1 rounded-full bg-white/10 text-slate-200">Desainer: {{ $project->designer_assigned }}</span>@endif
                    @if($project->current_stage_deadline)<span class="px-3 py-1 rounded-full bg-gold-500/20 text-gold-300">Target Tahap: {{ $project->current_stage_deadline->format('d M Y') }}</span>@endif
                    @if($project->tracking_resi)<span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300">Resi: {{ $project->tracking_resi }}</span>@endif
                </div>
            </div>
            <div class="flex flex-col items-start lg:items-end gap-2">
                <span class="px-4 py-1.5 rounded-full bg-gold-500 text-navy-950 font-extrabold text-xs uppercase tracking-wider">{{ $project->statusLabel() }}</span>
                <div class="flex flex-wrap gap-2 mt-1">
                    <button type="button" onclick="openInvoicePreview('{{ route('portal.invoice', $project->slug) }}', 'Invoice {{ addslashes($project->displayProjectNumber()) }}')" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition">👁 Preview Invoice</button>
                    @if(auth()->user()->isAdmin())
                        <a href="{{ route('admin.project.show', $project) }}" class="px-4 py-2 rounded-xl bg-faqih-500 text-navy-950 text-xs font-extrabold">Buka Panel Redaksi →</a>
                    @endif
                </div>
            </div>
        </div>
        <div class="mt-6">
            <div class="flex justify-between text-xs text-slate-300 mb-1.5">
                <span>Progres Penerbitan Naskah</span>
                <span class="font-bold text-gold-400">{{ $currentPct }}%</span>
            </div>
            <div class="h-2.5 bg-white/10 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-faqih-500 to-gold-400 rounded-full" style="width: {{ $currentPct }}%"></div>
            </div>
        </div>
    </div>

    <!-- NAVIGASI PORTAL PENULIS ELEGAN (Tanpa Angka & Tanpa Emoji) -->
    <div class="bg-white rounded-2xl p-2 border border-ivory-200/90 shadow-xs">
        <nav class="flex flex-wrap items-center gap-1" aria-label="Navigasi Portal Penulis">
            <button type="button" onclick="switchPortalTab('approval', this)" data-ptab="approval" class="ptab-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-navy-900 text-white shadow-xs transition">
                <svg class="w-4 h-4 text-gold-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                Sampul &amp; ACC Draf
            </button>
            <button type="button" onclick="switchPortalTab('progress', this)" data-ptab="progress" class="ptab-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 hover:text-navy-900 transition">
                <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
                Progres &amp; Timeline
            </button>
            <button type="button" onclick="switchPortalTab('billing', this)" data-ptab="billing" class="ptab-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 hover:text-navy-900 transition">
                <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
                Tagihan &amp; Royalti
            </button>
            <button type="button" onclick="switchPortalTab('chat', this)" data-ptab="chat" class="ptab-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 hover:text-navy-900 transition">
                <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
                Chat Redaksi
                <span class="ptab-badge px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-ivory-100 text-slate-500">{{ $project->messages->count() }}</span>
            </button>
            <button type="button" onclick="switchPortalTab('history', this)" data-ptab="history" class="ptab-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 hover:text-navy-900 transition">
                <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                Riwayat Aktivitas
                <span class="ptab-badge px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-ivory-100 text-slate-500">{{ $project->logs->count() }}</span>
            </button>
            <button type="button" onclick="switchPortalTab('profile', this)" data-ptab="profile" class="ptab-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 hover:text-navy-900 transition">
                <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                Profil Penulis
            </button>
        </nav>
    </div>

    <!-- TAB 1: SAMPUL, REVISI, ACC DRAF & SURAT PERNYATAAN -->
    <div id="ptab-approval" class="ptab-panel space-y-6">
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Pilihan Sampul Buku</span>
                    <h2 class="font-display text-2xl sm:text-3xl font-bold text-navy-900">Opsi Desain Sampul & Mockup Profesional</h2>
                    <p class="text-sm text-slate-600 mt-1">Bandingkan konsep desain sampul eksklusif yang disiapkan Tim Desain Redaksi. Klik tab di atas gambar untuk melihat <strong>Foto Studio</strong>, <strong>Mockup 3D</strong>, atau <strong>Desain Datar</strong>.</p>
                </div>
                @if($project->approved_cover_option)
                    <div class="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                        ✓ Sampul Terpilih: {{ strtoupper($project->approved_cover_version) }} / {{ $project->approved_cover_option }}
                    </div>
                @endif
            </div>

            @forelse($proposalsByVersion as $version => $items)
                <div class="mb-8 last:mb-0">
                    <div class="flex items-center gap-3 mb-4">
                        <span class="px-3 py-1 rounded-full bg-navy-900 text-white text-xs font-bold uppercase">Versi {{ $version }}</span>
                        @if($items->first()->revision_notes)
                            <span class="text-xs text-slate-500 italic">Catatan Revisi: "{{ $items->first()->revision_notes }}"</span>
                        @endif
                    </div>

                    <div class="grid grid-cols-1 {{ $items->count() <= 2 ? 'md:grid-cols-2 max-w-5xl' : 'md:grid-cols-3' }} gap-6">
                        @foreach($items->sortBy('option_id') as $prop)
                            @php
                                $urlMockup = route('asset.cover', [$prop, 'mockup']);
                                $urlPhoto = route('asset.cover', [$prop, 'photo']);
                                $urlFront = route('asset.cover', [$prop, 'front']);
                            @endphp
                            <div class="rounded-3xl border-2 {{ $prop->is_approved ? 'border-emerald-500 bg-emerald-50/30' : 'border-ivory-200 bg-ivory-50/40' }} overflow-hidden flex flex-col justify-between shadow-xs">
                                <div>
                                    <div class="p-2.5 bg-white border-b border-ivory-200 flex items-center justify-center gap-1.5 text-[11px] font-bold">
                                        <button type="button" onclick="switchCoverView({{ $prop->id }}, 'photo', '{{ $urlPhoto }}', this)" class="cover-tab-{{ $prop->id }} px-2.5 py-1.5 rounded-lg bg-navy-900 text-white transition">Foto Studio</button>
                                        <button type="button" onclick="switchCoverView({{ $prop->id }}, 'mockup', '{{ $urlMockup }}', this)" class="cover-tab-{{ $prop->id }} px-2.5 py-1.5 rounded-lg bg-ivory-100 text-slate-600 hover:bg-ivory-200 transition">Mockup 3D</button>
                                        <button type="button" onclick="switchCoverView({{ $prop->id }}, 'front', '{{ $urlFront }}', this)" class="cover-tab-{{ $prop->id }} px-2.5 py-1.5 rounded-lg bg-ivory-100 text-slate-600 hover:bg-ivory-200 transition">Desain Datar</button>
                                    </div>
                                    <div class="bg-ivory-100 relative overflow-hidden aspect-[3/4] flex items-center justify-center cursor-zoom-in group" onclick="openCoverLightbox(document.getElementById('cover-img-{{ $prop->id }}').src, @js($prop->name))">
                                        <img id="cover-img-{{ $prop->id }}" src="{{ $urlPhoto }}" alt="{{ $prop->name }}" class="w-full h-full object-contain transition duration-300 group-hover:scale-[1.01]">
                                        <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-navy-900/85 text-gold-400 text-[11px] font-extrabold">{{ $prop->design_language ?: strtoupper($prop->option_id) }}</span>
                                        <span class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-navy-900/75 text-white text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition">Klik untuk perbesar</span>
                                        @if($prop->is_approved)
                                            <span class="absolute top-3 right-3 px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold shadow">✓ Pilihan Anda</span>
                                        @endif
                                    </div>
                                    <div class="p-5">
                                        <h3 class="font-display text-xl font-bold text-navy-900">{{ $prop->name }}</h3>
                                        <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">{{ $prop->mood }}</p>
                                        <div class="mt-3 flex flex-wrap gap-2 text-[11px]">
                                            <a href="{{ $urlPhoto }}?download=1" class="px-2.5 py-1 rounded-lg bg-ivory-100 hover:bg-gold-500/20 text-navy-900 font-bold transition">⬇ Foto Studio</a>
                                            <a href="{{ $urlMockup }}?download=1" class="px-2.5 py-1 rounded-lg bg-ivory-100 hover:bg-gold-500/20 text-navy-900 font-bold transition">⬇ Mockup 3D</a>
                                            <a href="{{ $urlFront }}?download=1" class="px-2.5 py-1 rounded-lg bg-ivory-100 hover:bg-gold-500/20 text-navy-900 font-bold transition">⬇ Desain Datar</a>
                                        </div>
                                    </div>
                                </div>
                                <div class="p-5 pt-0">
                                    <form method="POST" action="{{ route('portal.cover.approve', [$project, $prop]) }}" onsubmit="return confirm('Konfirmasi memilih desain sampul ini? Tim Redaksi akan menggunakan pilihan ini sebagai tema tata letak buku Anda.')">
                                        @csrf
                                        <button class="w-full py-3 rounded-xl font-bold text-xs transition {{ $prop->is_approved ? 'bg-emerald-600 text-white' : 'bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white' }}">
                                            {{ $prop->is_approved ? '✓ Sampul Telah Dipilih' : 'Pilih & Setujui Sampul Ini' }}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        @endforeach
                    </div>
                </div>
            @empty
                <div class="p-10 rounded-2xl bg-ivory-50 text-center border border-dashed border-ivory-200">
                    <p class="font-bold text-navy-900">Tim Desain Redaksi sedang menyiapkan konsep sampul untuk naskah Anda.</p>
                </div>
            @endforelse

            <!-- Permintaan Revisi Cover — HANYA AKTIF UNTUK PAKET KHUSUS -->
            @if($project->proposals->count() > 0)
                @if($project->canRequestCoverRevision())
                    <div class="mt-8 p-6 rounded-2xl bg-ivory-50 border border-ivory-200">
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                            <div>
                                <h3 class="font-display text-xl font-bold text-navy-900">Ajukan Permintaan Revisi Sampul</h3>
                                <p class="text-xs text-slate-600 mt-0.5">Fasilitas khusus <strong>{{ $project->package?->name }}</strong>. Sampaikan catatan perbaikan untuk diproses Tim Desain Redaksi.</p>
                            </div>
                            <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold whitespace-nowrap">
                                Sisa Kuota Revisi: {{ $project->remainingCoverRevisions() }}x
                            </span>
                        </div>
                        <form method="POST" action="{{ route('portal.cover.revise', $project) }}" class="grid grid-cols-1 md:grid-cols-12 gap-4">
                            @csrf
                            <div class="md:col-span-4">
                                <label class="block text-xs font-bold text-navy-900 mb-1">Basis Desain</label>
                                <select name="base_choice" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white text-xs">
                                    @foreach($project->proposals->take(6) as $p)
                                        <option value="{{ $p->version }}/{{ $p->option_id }}">{{ strtoupper($p->version) }} — {{ $p->name }}</option>
                                    @endforeach
                                </select>
                            </div>
                            <div class="md:col-span-8">
                                <label class="block text-xs font-bold text-navy-900 mb-1">Catatan Revisi</label>
                                <input type="text" name="notes" required placeholder="Contoh: Perbesar judul, ganti nuansa warna emas hangat..." class="w-full px-4 py-2.5 rounded-xl border border-ivory-200 bg-white text-sm">
                            </div>
                            <div class="md:col-span-12">
                                <button class="px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold text-xs transition shadow-sm">
                                    Kirim Permintaan Revisi ke Tim Desain
                                </button>
                            </div>
                        </form>
                    </div>
                @else
                    <div class="mt-8 p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h3 class="font-bold text-sm text-navy-900">🔒 Permintaan Revisi Sampul Tidak Aktif pada Paket Ini</h3>
                            <p class="text-xs text-slate-600 mt-1">Fasilitas permintaan revisi sampul tersedia khusus pada <strong>Paket Reguler</strong> dan <strong>Paket Premium</strong> (atau kuota revisi Anda telah terpakai).</p>
                        </div>
                        <a href="https://wa.me/{{ $cms['whatsappNumber'] ?? config('faqih.whatsapp') }}" target="_blank" class="px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold whitespace-nowrap">Konsultasi Upgrade Paket</a>
                    </div>
                @endif
            @endif
        </div>

        <!-- Pratinjau Dummy PDF & Cover Cetak + ACC -->
        @if($project->preview_pdf_path || $project->fullwrap_cover_path)
            <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Pratinjau Pracetak</span>
                        <h2 class="font-display text-2xl font-bold text-navy-900">Dummy Naskah Ber-Watermark & Cover Full Wrap</h2>
                    </div>
                    @if(!$project->author_approved_manuscript_at)
                        <form method="POST" action="{{ route('portal.manuscript.approve', $project) }}" onsubmit="return confirm('Setujui (ACC) draf layout & cover ini untuk lanjut pengajuan ISBN Perpusnas?')">
                            @csrf
                            <button class="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg">✓ ACC Draf Naskah & Lanjut ISBN</button>
                        </form>
                    @else
                        <span class="px-4 py-2 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">✓ Di-ACC pada {{ $project->author_approved_manuscript_at->format('d M Y H:i') }}</span>
                    @endif
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    @if($project->preview_pdf_path)
                        <div class="lg:col-span-8">
                            <iframe src="{{ route('asset.project', [$project, 'preview_pdf']) }}" class="w-full h-[500px] rounded-2xl border border-ivory-200"></iframe>
                        </div>
                    @endif
                    @if($project->fullwrap_cover_path)
                        <div class="lg:col-span-4 space-y-3">
                            <img src="{{ route('asset.project', [$project, 'fullwrap']) }}" alt="Cover Full Wrap" class="w-full rounded-2xl border border-ivory-200 shadow-sm">
                            <a href="{{ route('asset.project', [$project, 'preview_pdf']) }}?download=1" class="block text-center py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold">⬇ Unduh PDF Pratinjau</a>
                        </div>
                    @endif
                </div>
            </div>
        @endif

        <!-- Unggah Revisi Naskah (.docx) oleh Penulis -->
        <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-sm">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Pembaruan Naskah</span>
                <h3 class="font-display text-xl font-bold text-navy-900">Unggah Revisi Naskah (.docx)</h3>
                <p class="text-xs text-slate-600 mt-1">Jika ada perbaikan isi naskah dari Anda atau arahan Editor, unggah berkas Word (.docx) terbaru di sini agar langsung diterima Tim Redaksi.</p>
            </div>
            <form method="POST" action="{{ route('portal.manuscript.upload', $project) }}" enctype="multipart/form-data" class="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                @csrf
                <div class="sm:col-span-5"><input type="file" name="manuscript" required accept=".docx" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50 text-xs"></div>
                <div class="sm:col-span-5"><input type="text" name="revision_note" placeholder="Catatan singkat perbaikan (opsional)..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 text-xs"></div>
                <div class="sm:col-span-2"><button class="w-full px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition">Unggah</button></div>
            </form>
        </div>

        <!-- Upload Surat Pernyataan Keaslian Karya Bermaterai (Syarat Perpusnas) -->
        <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-sm">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Syarat Wajib Perpusnas RI</span>
                    <h3 class="font-display text-xl font-bold text-navy-900">Surat Pernyataan Keaslian Karya (Bermaterai Rp10.000)</h3>
                    <p class="text-xs text-slate-600 mt-1">Unduh template resmi di sebelah kanan, tandatangani di atas materai Rp10.000, lalu unggah hasil scan/fotonya di bawah ini.</p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <a href="{{ route('template.statement.download') }}" class="px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-extrabold whitespace-nowrap shadow-xs transition">⬇ Unduh Template Surat</a>
                    @if($project->statement_file_path)
                        <a href="{{ route('asset.project', [$project, 'statement']) }}" target="_blank" class="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold whitespace-nowrap">✓ Terunggah ({{ $project->statement_file_name }}) ↗</a>
                    @endif
                </div>
            </div>
            <form method="POST" action="{{ route('portal.statement.upload', $project) }}" enctype="multipart/form-data" class="mt-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                @csrf
                <div class="flex-1"><input type="file" name="statement" required accept=".pdf,.jpg,.jpeg,.png,.docx" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50 text-xs"></div>
                <button class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold">Unggah Surat Pernyataan</button>
            </form>
        </div>
    </div>

    <!-- TAB 2: PROGRES & 9 TAHAP TIMELINE -->
    <div id="ptab-progress" class="ptab-panel hidden bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm space-y-6">
        <div>
            <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Pelacakan Transparan</span>
            <h2 class="font-display text-2xl font-bold text-navy-900">9 Tahap Alur Penerbitan Naskah Anda</h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            @foreach($timelineSteps as $step)
                @php $done = $currentPct >= $step['pct']; @endphp
                <div class="p-4 rounded-2xl border {{ $done ? 'border-emerald-300 bg-emerald-50/60' : 'border-ivory-200 bg-ivory-50/40' }}">
                    <div class="flex items-center justify-between">
                        <span class="font-bold text-xs {{ $done ? 'text-emerald-900' : 'text-slate-600' }}">{{ $step['label'] }}</span>
                        <span class="text-xs font-extrabold {{ $done ? 'text-emerald-600' : 'text-slate-400' }}">{{ $done ? '✓' : '○' }}</span>
                    </div>
                </div>
            @endforeach
        </div>
    </div>

    <!-- TAB 3: TAGIHAN PAKET, ORDER CETAK & ROYALTI -->
    <div id="ptab-billing" class="ptab-panel hidden space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Pembayaran Paket -->
            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm space-y-4">
                <div class="flex items-center justify-between">
                    <h3 class="font-display text-2xl font-bold text-navy-900">Pembayaran Paket</h3>
                    <span class="px-3 py-1 rounded-full text-xs font-bold {{ $project->publishing_fee_status === 'Verified' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">{{ $project->publishing_fee_status }}</span>
                </div>
                @if($project->publishing_fee_rejection_reason)
                    <div class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                        <strong>Bukti Transfer Sebelumnya Ditolak:</strong> {{ $project->publishing_fee_rejection_reason }}. Silakan unggah ulang bukti transfer yang sesuai.
                    </div>
                @endif
                <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 flex items-center justify-between">
                    <div>
                        <div class="text-xs text-slate-500">{{ $project->package?->name }}</div>
                        <div class="font-display text-2xl font-extrabold text-navy-900">Rp {{ number_format($project->publishing_fee_amount ?: ($project->package?->price ?? 1850000), 0, ',', '.') }}</div>
                    </div>
                    <button type="button" onclick="openInvoicePreview('{{ route('portal.invoice', [$project->slug, 'type' => 'package']) }}', 'Invoice Paket — {{ addslashes($project->displayProjectNumber()) }}')" class="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition">👁 Preview Invoice</button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    @foreach($bankAccounts as $bank)
                        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                            <div class="font-bold text-navy-900">{{ $bank['bankName'] }}</div>
                            <div class="font-mono font-extrabold text-faqih-700">{{ $bank['accountNumber'] }}</div>
                            <div class="text-[11px] text-slate-500">a.n. {{ $bank['accountHolder'] }}</div>
                        </div>
                    @endforeach
                </div>
                <form method="POST" action="{{ route('portal.fee.upload', $project) }}" enctype="multipart/form-data" class="flex gap-2 items-end">
                    @csrf
                    <div class="flex-1"><label class="block text-xs font-bold mb-1">Unggah Bukti Transfer</label><input type="file" name="receipt" required accept=".jpg,.jpeg,.png,.pdf" class="w-full px-3 py-2 rounded-xl border border-ivory-200 text-xs"></div>
                    <button class="px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold">Kirim</button>
                </form>
            </div>

            <!-- Order Cetak Tambahan Penulis -->
            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm space-y-4">
                <div class="flex items-center justify-between">
                    <h3 class="font-display text-2xl font-bold text-navy-900">Order Cetak Eksemplar</h3>
                    <span class="px-3 py-1 rounded-full text-xs font-bold bg-ivory-100 text-navy-900">{{ $project->author_print_order_status }}</span>
                </div>
                @if($project->author_print_order_rejection_reason)
                    <div class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                        <strong>Bukti Order Cetak Ditolak:</strong> {{ $project->author_print_order_rejection_reason }}
                    </div>
                @endif
                @if($project->printOrders->count() > 0)
                    <div class="space-y-2">
                        @foreach($project->printOrders as $po)
                            <div class="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs flex items-center justify-between gap-2">
                                <div>
                                    <span class="font-mono font-bold text-navy-900">{{ $po->order_number }}</span>
                                    <span class="text-slate-600">• {{ $po->copies }} eks (Rp {{ number_format($po->total_amount, 0, ',', '.') }})</span>
                                    <span class="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold {{ $po->isPaid() ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">{{ $po->status }}</span>
                                </div>
                                <button type="button" onclick="openInvoicePreview('{{ route('portal.invoice', [$project->slug, 'type' => 'print', 'order' => $po->id]) }}', 'Invoice {{ addslashes($po->order_number) }}')" class="font-bold text-emerald-800 hover:underline whitespace-nowrap">👁 Preview</button>
                            </div>
                        @endforeach
                    </div>
                @elseif($project->author_print_order_copies > 0)
                    <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between">
                        <span>Pesanan: <strong>{{ $project->author_print_order_copies }} eks</strong> (Rp {{ number_format($project->author_print_order_total, 0, ',', '.') }})</span>
                        <button type="button" onclick="openInvoicePreview('{{ route('portal.invoice', [$project->slug, 'type' => 'print']) }}', 'Invoice Cetak — {{ addslashes($project->displayProjectNumber()) }}')" class="font-bold underline text-emerald-800">👁 Preview Invoice</button>
                    </div>
                @endif
                @if($project->author_print_price_per_copy && $project->author_print_price_per_copy > 0)
                    <form method="POST" action="{{ route('portal.print.order', $project) }}" enctype="multipart/form-data" class="space-y-3 text-xs">
                        @csrf
                        <div class="p-3 rounded-xl bg-ivory-50 border border-ivory-200 flex justify-between items-center">
                            <span class="text-slate-600">Harga Khusus Penulis (ditetapkan Redaksi):</span>
                            <strong class="text-navy-900 text-sm">Rp {{ number_format($project->author_print_price_per_copy, 0, ',', '.') }} / eks</strong>
                        </div>
                        <div class="grid grid-cols-2 gap-3">
                            <div><label class="block font-bold mb-1">Jumlah Eksemplar</label><input type="number" name="copies" min="1" value="{{ max(10, $project->author_print_order_copies) }}" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
                            <div><label class="block font-bold mb-1">Bukti Transfer (Opsional)</label><input type="file" name="receipt" accept=".jpg,.jpeg,.png,.pdf" class="w-full px-3 py-1.5 rounded-xl border border-ivory-200 bg-ivory-50"></div>
                        </div>
                        <div><label class="block font-bold mb-1">Alamat Pengiriman Buku Cetak</label><textarea name="shipping_address" rows="2" placeholder="Alamat lengkap + kode pos" class="w-full px-3 py-2 rounded-xl border border-ivory-200">{{ $project->author_print_order_address ?: auth()->user()->address }}</textarea></div>
                        <button class="w-full py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold">Kirim Pesanan Cetak Penulis</button>
                    </form>
                @else
                    <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 text-xs text-slate-600 space-y-2">
                        <p class="font-bold text-navy-900">Harga cetak khusus untuk buku ini belum ditetapkan.</p>
                        <p>Karena biaya cetak menyesuaikan jumlah halaman dan spesifikasi kertas masing-masing buku, Tim Redaksi akan menetapkan harga khusus penulis Anda terlebih dahulu setelah draf selesai dihitung.</p>
                    </div>
                @endif
            </div>
        </div>

        @if(($projectInvoices ?? collect())->count() > 0)
        <!-- Invoice Manual dari Redaksi untuk Proyek Ini -->
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm">
            <h3 class="font-display text-2xl font-bold text-navy-900 mb-4">Invoice Resmi dari Redaksi</h3>
            <div class="overflow-x-auto">
                <table class="w-full text-xs text-left">
                    <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                        <tr><th class="px-4 py-3">No. Invoice</th><th class="px-4 py-3">Tanggal</th><th class="px-4 py-3">Total</th><th class="px-4 py-3">Status</th><th class="px-4 py-3 text-right">Aksi</th></tr>
                    </thead>
                    <tbody class="divide-y divide-ivory-100">
                        @foreach($projectInvoices as $inv)
                            @php $invPaid = \App\Services\FinanceLedgerService::isInvoicePaid($inv->payment_status); @endphp
                            <tr>
                                <td class="px-4 py-3 font-mono font-bold text-navy-900">{{ $inv->invoice_number }}</td>
                                <td class="px-4 py-3">{{ $inv->invoice_date }}</td>
                                <td class="px-4 py-3 font-bold text-navy-900">Rp {{ number_format($inv->total_amount, 0, ',', '.') }}</td>
                                <td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full font-bold {{ $invPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">{{ $invPaid ? 'Lunas' : $inv->payment_status }}</span></td>
                                <td class="px-4 py-3 text-right"><button type="button" onclick="openInvoicePreview('{{ route('portal.manual-invoice', $inv) }}', 'Invoice {{ addslashes($inv->invoice_number) }}')" class="px-3 py-1 rounded-lg bg-navy-900 text-white font-bold">👁 Preview</button></td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
        @endif

        <!-- Royalti Buku Ini -->
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-sm">
            <h3 class="font-display text-2xl font-bold text-navy-900 mb-4">Laporan Penjualan & Royalti Anda</h3>
            <div class="overflow-x-auto">
                <table class="w-full text-xs text-left">
                    <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                        <tr><th class="px-4 py-3">Judul Buku</th><th class="px-4 py-3">Kanal</th><th class="px-4 py-3">Qty</th><th class="px-4 py-3">Hak Royalti</th><th class="px-4 py-3">Status</th></tr>
                    </thead>
                    <tbody class="divide-y divide-ivory-100">
                        @forelse($authorRoyalties as $r)
                            @php $isRoyPaid = \App\Services\FinanceLedgerService::isRoyaltyPaid($r->payout_status); @endphp
                            <tr>
                                <td class="px-4 py-3 font-bold text-navy-900">{{ $r->book_title }}</td>
                                <td class="px-4 py-3">{{ $r->channel }}</td>
                                <td class="px-4 py-3 font-bold">{{ $r->copies_sold }} eks</td>
                                <td class="px-4 py-3 font-bold text-emerald-700">Rp {{ number_format($r->author_royalty_amount, 0, ',', '.') }}</td>
                                <td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full font-bold {{ $isRoyPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">{{ $isRoyPaid ? 'Lunas' : 'Menunggu Transfer' }}</span></td>
                            </tr>
                        @empty
                            <tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada catatan penjualan royalti.</td></tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- TAB 4: CHAT REDAKSI -->
    <div id="ptab-chat" class="ptab-panel hidden bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
        <h3 class="font-display text-2xl font-bold text-navy-900 mb-4">Pesan Langsung dengan Tim Redaksi</h3>
        <div class="space-y-3 max-h-96 overflow-y-auto pr-1 mb-5">
            @forelse($project->messages as $msg)
                <div class="p-4 rounded-2xl text-xs {{ $msg->sender_role === 'admin' ? 'bg-navy-900 text-white mr-8' : 'bg-ivory-100 text-navy-900 ml-8' }}">
                    <div class="flex justify-between text-[10px] opacity-75 font-bold mb-1">
                        <span>{{ $msg->sender_name }} ({{ $msg->sender_role === 'admin' ? 'Tim Redaksi' : 'Penulis' }})</span>
                        <span>{{ $msg->created_at->format('d M Y H:i') }}</span>
                    </div>
                    <p class="leading-relaxed whitespace-pre-line">{{ $msg->message }}</p>
                </div>
            @empty
                <p class="text-xs text-slate-400 text-center py-8">Belum ada percakapan. Silakan kirim pesan Anda kepada Tim Redaksi.</p>
            @endforelse
        </div>
        <form method="POST" action="{{ route('portal.message.store', $project) }}" class="flex gap-2">
            @csrf
            <input type="text" name="message" required placeholder="Tulis pesan atau pertanyaan untuk Tim Redaksi..." class="flex-1 px-4 py-3 rounded-xl border border-ivory-200 text-sm">
            <button class="px-6 py-3 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-extrabold transition">Kirim Pesan</button>
        </form>
    </div>

    <!-- TAB 5: RIWAYAT AKTIVITAS -->
    <div id="ptab-history" class="ptab-panel hidden bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
        <h3 class="font-display text-2xl font-bold text-navy-900 mb-4">Riwayat Progres Redaksi</h3>
        <div class="space-y-3">
            @foreach($project->logs as $log)
                <div class="flex items-start gap-3 text-xs border-b border-ivory-100 pb-3 last:border-0">
                    <span class="px-2.5 py-1 rounded-lg bg-ivory-100 text-navy-900 font-bold whitespace-nowrap">{{ $log->created_at->format('d M Y H:i') }}</span>
                    <div>
                        <strong class="text-navy-900">{{ $log->actor }}</strong>
                        <p class="text-slate-600 mt-0.5">{{ $log->message }}</p>
                    </div>
                </div>
            @endforeach
        </div>
    </div>

    <!-- TAB 6: PROFIL & AKUN PENULIS -->
    <div id="ptab-profile" class="ptab-panel hidden bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
        <h3 class="font-display text-2xl font-bold text-navy-900 mb-4">Profil & Pengaturan Akun Penulis</h3>
        <form method="POST" action="{{ route('portal.profile.update') }}" class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs max-w-3xl">
            @csrf
            <div><label class="block font-bold text-navy-900 mb-1">Nama Lengkap Penulis</label><input type="text" name="name" value="{{ auth()->user()->name }}" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold text-navy-900 mb-1">Nomor WhatsApp</label><input type="text" name="phone" value="{{ auth()->user()->phone }}" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><label class="block font-bold text-navy-900 mb-1">Alamat Pengiriman Buku Cetak</label><textarea name="address" rows="2" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200">{{ auth()->user()->address }}</textarea></div>
            <div class="md:col-span-2"><label class="block font-bold text-navy-900 mb-1">Rekening Penerima Royalti (Bank / No. Rekening / Atas Nama)</label><input type="text" name="bank_account_details" value="{{ auth()->user()->bank_account_details }}" placeholder="Contoh: BCA 1234567890 a.n. Nama Penulis" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold text-navy-900 mb-1">Kata Sandi Baru (Opsional)</label><input type="password" name="new_password" placeholder="Minimal 6 karakter" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold text-navy-900 mb-1">Konfirmasi Kata Sandi Baru</label><input type="password" name="new_password_confirmation" placeholder="Ulangi kata sandi baru" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><button class="px-6 py-3 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Simpan Profil Penulis</button></div>
        </form>
    </div>
</section>

@include('partials.invoice-preview-modal')

<script>
function switchPortalTab(tabName, btn) {
    document.querySelectorAll('.ptab-panel').forEach(p => { p.classList.add('hidden'); p.classList.remove('tab-enter'); });
    const target = document.getElementById('ptab-' + tabName);
    if (target) {
        target.classList.remove('hidden');
        void target.offsetWidth;
        target.classList.add('tab-enter');
    }
    document.querySelectorAll('.ptab-btn').forEach(b => {
        b.classList.remove('bg-navy-900', 'text-white', 'shadow-xs');
        b.classList.add('text-slate-600', 'hover:bg-ivory-100', 'hover:text-navy-900');
        const svg = b.querySelector('svg');
        if (svg) { svg.classList.remove('text-gold-400'); svg.classList.add('text-slate-400'); }
        const badge = b.querySelector('.ptab-badge');
        if (badge) { badge.classList.remove('bg-gold-500/20', 'text-gold-400'); badge.classList.add('bg-ivory-100', 'text-slate-500'); }
    });
    const active = btn || document.querySelector('.ptab-btn[data-ptab="' + tabName + '"]');
    if (active) {
        active.classList.remove('text-slate-600', 'hover:bg-ivory-100', 'hover:text-navy-900');
        active.classList.add('bg-navy-900', 'text-white', 'shadow-xs');
        const svg = active.querySelector('svg');
        if (svg) { svg.classList.remove('text-slate-400'); svg.classList.add('text-gold-400'); }
        const badge = active.querySelector('.ptab-badge');
        if (badge) { badge.classList.remove('bg-ivory-100', 'text-slate-500'); badge.classList.add('bg-gold-500/20', 'text-gold-400'); }
    }
    history.replaceState(null, '', '#' + tabName);
}

function switchCoverView(proposalId, kind, url, btn) {
    const img = document.getElementById('cover-img-' + proposalId);
    if (img) {
        img.src = url;
        img.className = 'w-full h-full object-contain transition duration-300 group-hover:scale-[1.01]';
    }
    document.querySelectorAll('.cover-tab-' + proposalId).forEach(el => {
        el.classList.remove('bg-navy-900', 'text-white');
        el.classList.add('bg-ivory-100', 'text-slate-600');
    });
    btn.classList.remove('bg-ivory-100', 'text-slate-600');
    btn.classList.add('bg-navy-900', 'text-white');
}
function openCoverLightbox(url, title) {
    let lb = document.getElementById('modal-cover-lightbox');
    if (!lb) {
        lb = document.createElement('div');
        lb.id = 'modal-cover-lightbox';
        lb.className = 'fixed inset-0 z-50 bg-navy-950/85 backdrop-blur-sm hidden items-center justify-center p-4';
        lb.innerHTML = '<div class="relative max-w-4xl w-full flex flex-col items-center" onclick="event.stopPropagation()"><div class="w-full flex items-center justify-between text-white mb-3"><span id="lb-cover-title" class="text-sm font-bold"></span><button type="button" onclick="closeCoverLightbox()" class="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold">Tutup ✕</button></div><img id="lb-cover-img" src="" class="max-h-[85vh] w-auto rounded-2xl shadow-2xl object-contain bg-ivory-100"></div>';
        lb.addEventListener('click', closeCoverLightbox);
        document.body.appendChild(lb);
    }
    document.getElementById('lb-cover-img').src = url;
    document.getElementById('lb-cover-title').textContent = title || 'Pratinjau Sampul';
    lb.classList.remove('hidden'); lb.classList.add('flex');
}
function closeCoverLightbox() {
    const lb = document.getElementById('modal-cover-lightbox');
    if (lb) { lb.classList.add('hidden'); lb.classList.remove('flex'); }
}

window.addEventListener('DOMContentLoaded', () => {
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById('ptab-' + hash)) {
        switchPortalTab(hash);
    }
});
</script>
@endsection
