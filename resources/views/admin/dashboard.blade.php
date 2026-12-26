@extends('layouts.app')
@section('title', (auth()->user()->isSuperAdmin() ? 'Super Admin CMS' : 'Panel Redaksi') . ' — ' . ($cms['brandName'] ?? 'Faqih Publishing'))

@section('content')
@php
    $isSuperAdmin = auth()->user()->isSuperAdmin();
    $defaultTab = $isSuperAdmin ? 'cms' : 'dashboard';
    $navModules = [
        ['id' => 'cms', 'num' => '1', 'label' => '1. Edit CMS', 'desc' => 'Slogan, Menu & Footer', 'icon' => '🎛️', 'superOnly' => true],
        ['id' => 'dashboard', 'num' => '2', 'label' => '2. Ringkasan', 'desc' => 'Statistik & Overview', 'icon' => '📊', 'superOnly' => false],
        ['id' => 'projects', 'num' => '3', 'label' => '3. Progres Naskah', 'desc' => 'Alur Terbit & Pracetak', 'icon' => '📑', 'badge' => $stats['total_projects'], 'superOnly' => false],
        ['id' => 'manuscripts-monitoring', 'num' => '4', 'label' => '4. Pemantauan SLA', 'desc' => 'SLA, History & Chat', 'icon' => '⏱️', 'badge' => $stats['total_projects'], 'superOnly' => false],
        ['id' => 'packages', 'num' => '5', 'label' => '5. Paket & Tarif', 'desc' => 'Atur Benefit & Revisi', 'icon' => '🏷️', 'superOnly' => true],
        ['id' => 'isbn', 'num' => '6', 'label' => '6. ISBN & Legalitas', 'desc' => 'Berkas Perpusnas RI', 'icon' => '🏛️', 'badge' => $stats['ready_isbn'], 'superOnly' => false],
        ['id' => 'marketplace', 'num' => '7', 'label' => '7. Saluran Jual', 'desc' => 'WA, Shopee, Google', 'icon' => '🛒', 'superOnly' => false],
        ['id' => 'books', 'num' => '8', 'label' => '8. Katalog Buku', 'desc' => 'Data Buku Terbit', 'icon' => '📚', 'badge' => $stats['books'], 'superOnly' => false],
        ['id' => 'royalties', 'num' => '9', 'label' => '9. Keuangan', 'desc' => 'Sales, Invoice & Royalti', 'icon' => '💰', 'superOnly' => false],
        ['id' => 'articles', 'num' => '10', 'label' => '10. Artikel & Blog', 'desc' => 'Kelola Artikel Edukasi', 'icon' => '✍️', 'badge' => $stats['articles'], 'superOnly' => false],
        ['id' => 'settings', 'num' => '11', 'label' => '11. Database & Migrasi', 'desc' => 'Firebase, Backup & Akun', 'icon' => '🗄️', 'superOnly' => true],
    ];
    $visibleModules = array_values(array_filter($navModules, fn ($m) => $isSuperAdmin || !$m['superOnly']));
@endphp

<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
    <!-- Header Portal Admin -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <div class="flex items-center gap-2">
                <span class="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider {{ $isSuperAdmin ? 'bg-gold-500 text-navy-950' : 'bg-navy-900 text-gold-400' }}">
                    {{ $isSuperAdmin ? '🛡️ Super Admin CMS' : '📋 Admin Redaksi' }}
                </span>
                <span class="text-xs text-slate-500">{{ auth()->user()->email }}</span>
            </div>
            <h1 class="font-display text-3xl sm:text-4xl font-bold text-navy-900 mt-1">Panel Manajemen Redaksi & Penerbitan</h1>
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
            <a href="{{ route('portal.index') }}" class="px-4 py-2.5 rounded-xl border border-ivory-200 bg-white text-navy-900 text-xs font-bold hover:bg-ivory-100 transition">Pratinjau Portal Penulis</a>
            <button type="button" onclick="document.getElementById('modal-input-naskah').classList.remove('hidden')" class="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-extrabold shadow-sm transition">
                + Input Naskah Baru
            </button>
        </div>
    </div>

    <!-- NAVIGATION PORTAL ADMIN FAQIH PUBLISHING (Card Strip bergaya konsisten Global Theme) -->
    <div class="bg-white rounded-3xl p-5 border border-ivory-200 shadow-xs space-y-3">
        <div class="flex items-center justify-between text-[11px]">
            <span class="font-extrabold uppercase tracking-widest text-gold-600">🎛️ Navigation Portal Admin {{ $cms['brandName'] ?? 'Faqih Publishing' }}</span>
            <span class="text-slate-400 font-semibold">Pilih Menu Modul Pengelolaan ({{ count($visibleModules) }} Modul Aktif):</span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11 gap-2">
            @foreach($visibleModules as $mod)
                @php $active = $mod['id'] === $defaultTab; @endphp
                <button type="button"
                    onclick="switchAdminTab('{{ $mod['id'] }}', this)"
                    data-tab="{{ $mod['id'] }}"
                    class="admin-tab-btn text-left p-3 rounded-2xl border-2 transition relative flex flex-col justify-between min-h-[96px] {{ $active ? 'border-gold-500 bg-gold-500/10 shadow-xs' : 'border-ivory-200 bg-ivory-50/50 hover:border-navy-900/30 hover:bg-white' }}">
                    <div class="flex items-start justify-between gap-1">
                        <span class="text-base">{{ $mod['icon'] }}</span>
                        @if(isset($mod['badge']) && $mod['badge'] > 0)
                            <span class="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-navy-900 text-gold-400">{{ $mod['badge'] }}</span>
                        @endif
                    </div>
                    <div class="mt-2">
                        <div class="text-[11px] font-extrabold text-navy-900 leading-tight">{{ $mod['label'] }}</div>
                        <div class="text-[10px] text-slate-500 leading-tight mt-0.5 line-clamp-1">{{ $mod['desc'] }}</div>
                    </div>
                </button>
            @endforeach
        </div>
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

    @if($isSuperAdmin)
        <div id="tab-settings" class="admin-tab-panel hidden">
            @include('admin.modules.settings')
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
                <select name="book_size" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                    <option value="a5">A5 (14,8 × 21 cm)</option>
                    <option value="unesco">UNESCO (15,5 × 23 cm)</option>
                </select>
            </div>
            <div><label class="block font-bold text-navy-900 mb-1">Legalitas</label>
                <select name="publishing_type" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                    <option value="ISBN">ISBN Resmi Perpusnas RI</option>
                    <option value="QRCBN">QRCBN</option>
                </select>
            </div>
            <div><label class="block font-bold text-navy-900 mb-1">Berkas Naskah (.docx Opsional)</label><input type="file" name="manuscript" accept=".docx" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50"></div>
            <div class="sm:col-span-2"><label class="block font-bold text-navy-900 mb-1">Catatan Redaksi</label><textarea name="notes" rows="2" class="w-full px-3.5 py-2 rounded-xl border border-ivory-200"></textarea></div>
            <div class="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onclick="document.getElementById('modal-input-naskah').classList.add('hidden')" class="px-5 py-2.5 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Simpan & Buka Produksi</button>
            </div>
        </form>
    </div>
</div>

<script>
function switchAdminTab(tabName, btn) {
    const target = document.getElementById('tab-' + tabName);
    if (!target) return;
    document.querySelectorAll('.admin-tab-panel').forEach(p => p.classList.add('hidden'));
    target.classList.remove('hidden');

    document.querySelectorAll('.admin-tab-btn').forEach(b => {
        b.classList.remove('border-gold-500', 'bg-gold-500/10', 'shadow-xs');
        b.classList.add('border-ivory-200', 'bg-ivory-50/50');
    });
    const activeBtn = btn || document.querySelector('.admin-tab-btn[data-tab="' + tabName + '"]');
    if (activeBtn) {
        activeBtn.classList.remove('border-ivory-200', 'bg-ivory-50/50');
        activeBtn.classList.add('border-gold-500', 'bg-gold-500/10', 'shadow-xs');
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
