@extends('layouts.app')
@section('title', (auth()->user()->isSuperAdmin() ? 'Super Admin CMS' : 'Panel Redaksi') . ' — ' . ($cms['brandName'] ?? 'Faqih Publishing'))

@section('content')
@php
    $isSuperAdmin = auth()->user()->isSuperAdmin();
    $defaultTab = $isSuperAdmin ? 'cms' : 'dashboard';
    $navModules = [
        [
            'id' => 'cms', 'label' => 'Edit CMS', 'superOnly' => true,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/>'
        ],
        [
            'id' => 'dashboard', 'label' => 'Ringkasan', 'superOnly' => false,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 12a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z"/>'
        ],
        [
            'id' => 'projects', 'label' => 'Progres Naskah', 'badge' => $stats['total_projects'], 'superOnly' => false,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>'
        ],
        [
            'id' => 'manuscripts-monitoring', 'label' => 'Pemantauan SLA', 'badge' => $stats['total_projects'], 'superOnly' => false,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>'
        ],
        [
            'id' => 'packages', 'label' => 'Paket & Tarif', 'superOnly' => true,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>'
        ],
        [
            'id' => 'isbn', 'label' => 'ISBN & Legalitas', 'badge' => $stats['ready_isbn'], 'superOnly' => false,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>'
        ],
        [
            'id' => 'marketplace', 'label' => 'Saluran Jual', 'superOnly' => false,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>'
        ],
        [
            'id' => 'books', 'label' => 'Katalog Buku', 'badge' => $stats['books'], 'superOnly' => false,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>'
        ],
        [
            'id' => 'royalties', 'label' => 'Keuangan', 'superOnly' => false,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>'
        ],
        [
            'id' => 'articles', 'label' => 'Artikel & Blog', 'badge' => $stats['articles'], 'superOnly' => false,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>'
        ],
        [
            'id' => 'editorial-calendar', 'label' => 'Kalender Konten', 'badge' => $stats['pending_editorial'] ?? 0, 'superOnly' => false,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>'
        ],
        [
            'id' => 'users', 'label' => 'Manajemen User', 'badge' => $users->count(), 'superOnly' => true,
            'svg' => '<path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>'
        ],
    ];
    $visibleModules = array_values(array_filter($navModules, fn ($m) => $isSuperAdmin || !$m['superOnly']));
@endphp

<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
    <!-- Header Portal Admin -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 print:hidden">
        <div>
            <div class="flex items-center gap-2.5">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider {{ $isSuperAdmin ? 'bg-gold-500/15 text-gold-600 border border-gold-500/30' : 'bg-navy-900/10 text-navy-900 border border-navy-900/15' }}">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                    {{ $isSuperAdmin ? 'Super Admin CMS' : 'Admin Redaksi' }}
                </span>
                <span class="text-xs text-slate-400">{{ auth()->user()->email }}</span>
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold {{ ($studioBridgeOnline ?? false) ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200' }}" title="{{ ($studioBridgeLastSeen ?? null) ? 'Ping terakhir: ' . $studioBridgeLastSeen->diffForHumans() : 'Belum ada koneksi Studio Bridge' }}">
                    <span class="w-2 h-2 rounded-full {{ ($studioBridgeOnline ?? false) ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400' }}"></span>
                    Studio Bridge: {{ ($studioBridgeOnline ?? false) ? 'Online' : 'Offline' }}
                </span>
            </div>
            <h1 class="font-display text-3xl sm:text-4xl font-bold text-navy-900 mt-1.5">Panel Manajemen Redaksi</h1>
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
            <a href="{{ route('portal.index') }}" class="px-4 py-2.5 rounded-xl border border-ivory-200 bg-white text-navy-900 text-xs font-semibold hover:bg-ivory-100 transition">Pratinjau Portal Penulis</a>
            <button type="button" onclick="document.getElementById('modal-input-naskah').classList.remove('hidden')" class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold shadow-sm transition">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
                Input Naskah Baru
            </button>
        </div>
    </div>

    <!-- ELEGAN MINIMALIST NAVIGATION BAR (Tanpa Angka, Tanpa Emoji Norak) -->
    <div class="bg-white rounded-2xl p-2 border border-ivory-200/90 shadow-xs print:hidden">
        <nav class="flex flex-wrap items-center gap-1" aria-label="Navigasi Panel Redaksi">
            @foreach($visibleModules as $mod)
                @php $active = $mod['id'] === $defaultTab; @endphp
                <button type="button"
                    onclick="switchAdminTab('{{ $mod['id'] }}', this)"
                    data-tab="{{ $mod['id'] }}"
                    class="admin-tab-btn inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 {{ $active ? 'bg-navy-900 text-white shadow-xs' : 'text-slate-600 hover:text-navy-900 hover:bg-ivory-100/80' }}">
                    <svg class="w-4 h-4 shrink-0 {{ $active ? 'text-gold-400' : 'text-slate-400' }}" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                        {!! $mod['svg'] !!}
                    </svg>
                    <span>{{ $mod['label'] }}</span>
                    @if(isset($mod['badge']) && $mod['badge'] > 0)
                        <span class="tab-badge px-1.5 py-0.5 rounded-md text-[10px] font-bold {{ $active ? 'bg-gold-500/20 text-gold-400' : 'bg-ivory-100 text-slate-500' }}">{{ $mod['badge'] }}</span>
                    @endif
                </button>
            @endforeach
        </nav>
    </div>

    <!-- KONTEN MODUL AKTIF -->
    @if($isSuperAdmin)
        <div id="tab-cms" class="admin-tab-panel {{ $defaultTab !== 'cms' ? 'hidden' : '' }}">
            @include('admin.modules.cms')
        </div>
    @endif

    <div id="tab-dashboard" class="admin-tab-panel {{ $defaultTab !== 'dashboard' ? 'hidden' : '' }}">
        @include('admin.modules.overview')
    </div>

    <div id="tab-projects" class="admin-tab-panel hidden">
        @include('admin.modules.projects')
    </div>

    <div id="tab-manuscripts-monitoring" class="admin-tab-panel hidden">
        @include('admin.modules.sla')
    </div>

    @if($isSuperAdmin)
        <div id="tab-packages" class="admin-tab-panel hidden">
            @include('admin.modules.packages')
        </div>
    @endif

    <div id="tab-isbn" class="admin-tab-panel hidden">
        @include('admin.modules.isbn')
    </div>

    <div id="tab-marketplace" class="admin-tab-panel hidden">
        @include('admin.modules.marketplace')
    </div>

    <div id="tab-books" class="admin-tab-panel hidden">
        @include('admin.modules.books')
    </div>

    <div id="tab-royalties" class="admin-tab-panel hidden">
        @include('admin.modules.royalties')
    </div>

    <div id="tab-articles" class="admin-tab-panel hidden">
        @include('admin.modules.articles')
    </div>

    <div id="tab-editorial-calendar" class="admin-tab-panel hidden">
        @include('admin.modules.editorial_calendar')
    </div>

    @if($isSuperAdmin)
        <div id="tab-users" class="admin-tab-panel hidden">
            @include('admin.modules.users')
        </div>
    @endif
</section>

<!-- Modal Input Naskah Baru oleh Redaksi -->
<div id="modal-input-naskah" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-ivory-200 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-5">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Registrasi Naskah Internal</span>
                <h3 class="font-display text-2xl font-bold text-navy-900">Input Naskah Baru Redaksi</h3>
            </div>
            <button type="button" onclick="document.getElementById('modal-input-naskah').classList.add('hidden')" class="w-9 h-9 rounded-full bg-ivory-100 hover:bg-ivory-200 font-bold text-slate-600">✕</button>
        </div>
        <form method="POST" action="{{ route('admin.project.create') }}" enctype="multipart/form-data" class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            @csrf
            <div class="sm:col-span-2">
                <label class="block font-bold text-navy-900 mb-1.5">Jenis Proses Penerbitan *</label>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label class="flex items-start gap-2.5 p-3 rounded-2xl border border-ivory-200 bg-ivory-50/70 cursor-pointer hover:border-navy-900/40 transition">
                        <input type="radio" name="production_mode" value="full" checked onchange="toggleAdminProjectMode(this.value)" class="mt-0.5 text-navy-900">
                        <div>
                            <div class="font-bold text-navy-900">Naskah Mentah (Alur Penuh)</div>
                            <div class="text-[11px] text-slate-500 mt-0.5">Perlu desain cover, layout isi, pracetak, hingga ISBN/QRCBN.</div>
                        </div>
                    </label>
                    <label class="flex items-start gap-2.5 p-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 cursor-pointer hover:border-emerald-500 transition">
                        <input type="radio" name="production_mode" value="ready_to_publish" onchange="toggleAdminProjectMode(this.value)" class="mt-0.5 text-emerald-700">
                        <div>
                            <div class="font-bold text-emerald-900">Buku Sudah Jadi (Tinggal ISBN/QRCBN)</div>
                            <div class="text-[11px] text-emerald-800/80 mt-0.5">Cover &amp; layout sudah final. Langsung masuk tahap kode terbit + Mockup 3D/Studio dikerjakan Agent.</div>
                        </div>
                    </label>
                </div>
            </div>
            <div class="sm:col-span-2"><label class="block font-bold text-navy-900 mb-1">Judul Buku *</label><input type="text" name="title" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold text-navy-900 mb-1">Nama Penulis *</label><input type="text" name="author_name" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold text-navy-900 mb-1">Email Akun Penulis *</label><input type="email" name="author_email" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold text-navy-900 mb-1">Nomor WhatsApp *</label><input type="text" name="author_phone" required placeholder="08..." class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold text-navy-900 mb-1">Paket Penerbitan *</label>
                <select name="package_id" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                    @foreach($packages as $p)
                        <option value="{{ $p->id }}">{{ $p->name }} (Rp {{ number_format($p->price, 0, ',', '.') }})</option>
                    @endforeach
                </select>
            </div>
            <div><label class="block font-bold text-navy-900 mb-1">Jenis Naskah</label>
                <select name="genre" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                    <option value="auto">Deteksi Otomatis</option>
                    <option value="novel">Fiksi / Novel / Memoar</option>
                    <option value="academic">Buku Ajar / Referensi / Book Chapter</option>
                </select>
            </div>
            <div><label class="block font-bold text-navy-900 mb-1">Ukuran Kertas</label>
                <select name="book_size" id="admin-project-book-size" onchange="toggleCustomBookSize('admin-project-book-size', 'admin-project-custom-size-wrap')" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                    <option value="a5">A5 (14,8 × 21 cm)</option>
                    <option value="unesco">UNESCO (15,5 × 23 cm)</option>
                    <option value="custom">Ukuran Custom (Tentukan Sendiri)</option>
                </select>
                <div id="admin-project-custom-size-wrap" class="hidden mt-2">
                    <input type="text" name="custom_book_size" id="admin-project-custom-size-input" maxlength="60" placeholder="Contoh: 14 × 20 cm (B6) atau 17,6 × 25 cm (B5)" class="w-full px-3.5 py-2 rounded-xl border border-gold-400 bg-ivory-50 text-xs">
                </div>
            </div>
            <div><label class="block font-bold text-navy-900 mb-1">Legalitas</label>
                <select name="publishing_type" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                    <option value="ISBN">ISBN Resmi Perpusnas RI</option>
                    <option value="QRCBN">QRCBN</option>
                    <option value="ISBN & QRCBN">ISBN &amp; QRCBN</option>
                </select>
            </div>
            <div id="admin-raw-manuscript-wrap"><label class="block font-bold text-navy-900 mb-1">Berkas Naskah (.docx Opsional)</label><input type="file" name="manuscript" accept=".docx" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50"></div>

            <!-- Panel Khusus Buku Sudah Jadi (Cover & Layout Final — Tinggal Kode Terbit + Mockup Agent) -->
            <div id="admin-ready-book-panel" class="hidden sm:col-span-2 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                <div>
                    <div class="text-xs font-extrabold text-emerald-900">Berkas Buku Sudah Jadi (Cover &amp; Layout Final)</div>
                    <p class="text-[11px] text-emerald-800/80 mt-0.5">Langsung melewati tahap desain cover &amp; tata letak. Status otomatis masuk <strong>Siap Pengajuan ISBN/QRCBN</strong> (atau <strong>Siap Cetak</strong> jika kode sudah diisi), sementara Mockup 3D &amp; Foto Studio tetap dikerjakan oleh Agent Studio.</p>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Cover Depan Final (.png / .jpg) *</label>
                        <input type="file" name="ready_cover_file" id="admin-ready-cover-input" accept=".png,.jpg,.jpeg,.webp" class="w-full px-2.5 py-2 rounded-xl border border-emerald-300 bg-white text-xs">
                        <span class="text-[10px] text-slate-500">Dipakai Agent Studio untuk membuat Mockup 3D Katalog &amp; Foto Studio.</span>
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">PDF Isi Buku Final (.pdf)</label>
                        <input type="file" name="ready_layout_pdf" accept=".pdf" class="w-full px-2.5 py-2 rounded-xl border border-emerald-200 bg-white text-xs">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">DOCX Isi Final (.docx Opsional)</label>
                        <input type="file" name="ready_layout_docx" accept=".docx" class="w-full px-2.5 py-2 rounded-xl border border-emerald-200 bg-white text-xs">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Cover Full Wrap Cetak (Opsional)</label>
                        <input type="file" name="ready_fullwrap_file" accept=".png,.jpg,.jpeg,.webp,.pdf" class="w-full px-2.5 py-2 rounded-xl border border-emerald-200 bg-white text-xs">
                    </div>
                    <div class="sm:col-span-2">
                        <label class="block font-bold text-navy-900 mb-1">Kode ISBN / QRCBN (Opsional — kosongkan jika belum terbit)</label>
                        <input type="text" name="isbn_code" maxlength="60" placeholder="Contoh: 978-623-8912-45-2 atau QRCBN-62-..." class="w-full px-3.5 py-2 rounded-xl border border-emerald-200 bg-white font-mono text-xs">
                    </div>
                </div>
                <label class="flex items-center gap-2 cursor-pointer pt-1">
                    <input type="checkbox" name="queue_agent_mockup" value="1" checked class="rounded border-emerald-400 text-navy-900">
                    <span class="text-[11px] font-bold text-emerald-950">Otomatis antrekan pembuatan Mockup 3D Katalog &amp; Foto Studio ke Agent Studio</span>
                </label>
            </div>

            <div class="sm:col-span-2"><label class="block font-bold text-navy-900 mb-1">Catatan Redaksi</label><textarea name="notes" rows="2" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></textarea></div>
            <div class="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onclick="document.getElementById('modal-input-naskah').classList.add('hidden')" class="px-5 py-2.5 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Simpan & Buka Produksi</button>
            </div>
        </form>
    </div>
</div>

<script>
function toggleCustomBookSize(selectId, wrapId) {
    const sel = document.getElementById(selectId);
    const wrap = document.getElementById(wrapId);
    if (!sel || !wrap) return;
    const isCustom = sel.value === 'custom';
    wrap.classList.toggle('hidden', !isCustom);
    const input = wrap.querySelector('input[name="custom_book_size"]');
    if (input) {
        input.required = isCustom;
        if (isCustom) input.focus();
    }
}

function toggleAdminProjectMode(mode) {
    const isReady = mode === 'ready_to_publish';
    const rawWrap = document.getElementById('admin-raw-manuscript-wrap');
    const readyPanel = document.getElementById('admin-ready-book-panel');
    const readyCover = document.getElementById('admin-ready-cover-input');
    if (rawWrap) rawWrap.classList.toggle('hidden', isReady);
    if (readyPanel) readyPanel.classList.toggle('hidden', !isReady);
    if (readyCover) readyCover.required = isReady;
}

function switchAdminTab(tabName, btn) {
    const target = document.getElementById('tab-' + tabName);
    if (!target) return;
    document.querySelectorAll('.admin-tab-panel').forEach(p => { p.classList.add('hidden'); p.classList.remove('tab-enter'); });
    target.classList.remove('hidden');
    void target.offsetWidth;
    target.classList.add('tab-enter');

    document.querySelectorAll('.admin-tab-btn').forEach(b => {
        b.classList.remove('bg-navy-900', 'text-white', 'shadow-xs');
        b.classList.add('text-slate-600', 'hover:text-navy-900', 'hover:bg-ivory-100/80');
        const svg = b.querySelector('svg');
        if (svg) { svg.classList.remove('text-gold-400'); svg.classList.add('text-slate-400'); }
        const badge = b.querySelector('.tab-badge');
        if (badge) { badge.classList.remove('bg-gold-500/20', 'text-gold-400'); badge.classList.add('bg-ivory-100', 'text-slate-500'); }
    });

    const activeBtn = btn || document.querySelector('.admin-tab-btn[data-tab="' + tabName + '"]');
    if (activeBtn) {
        activeBtn.classList.remove('text-slate-600', 'hover:text-navy-900', 'hover:bg-ivory-100/80');
        activeBtn.classList.add('bg-navy-900', 'text-white', 'shadow-xs');
        const svg = activeBtn.querySelector('svg');
        if (svg) { svg.classList.remove('text-slate-400'); svg.classList.add('text-gold-400'); }
        const badge = activeBtn.querySelector('.tab-badge');
        if (badge) { badge.classList.remove('bg-ivory-100', 'text-slate-500'); badge.classList.add('bg-gold-500/20', 'text-gold-400'); }
    }
    history.replaceState(null, '', '#' + tabName);
}

window.addEventListener('DOMContentLoaded', () => {
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById('tab-' + hash)) {
        switchAdminTab(hash);
    }
});
</script>
@endsection
