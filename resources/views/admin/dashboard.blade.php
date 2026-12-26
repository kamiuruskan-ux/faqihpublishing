@extends('layouts.app')
@section('title', 'Panel Admin AI Production Center — Faqih Publishing')

@section('content')
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <p class="text-xs font-bold uppercase tracking-widest text-gold-600">CV. Faqih Karya Publishing</p>
            <h1 class="font-display text-3xl font-bold text-navy-900">Panel Admin & AI Production Center</h1>
            <p class="text-sm text-slate-600">Kelola seluruh naskah masuk, pantau pilihan cover penulis, unduh paket Perpusnas RI, dan suntik nomor ISBN + Barcode 1-klik.</p>
        </div>
        <a href="{{ route('kirim-naskah') }}" class="px-5 py-3 rounded-2xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold transition">+ Input Naskah Baru</a>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-ivory-200"><p class="text-xs text-slate-500">Total Proyek</p><p class="font-display text-3xl font-bold text-navy-900 mt-1">{{ $stats['total_projects'] }}</p></div>
        <div class="bg-white p-5 rounded-2xl border border-ivory-200"><p class="text-xs text-slate-500">Tahap Cover</p><p class="font-display text-3xl font-bold text-amber-600 mt-1">{{ $stats['waiting_cover'] }}</p></div>
        <div class="bg-white p-5 rounded-2xl border border-ivory-200"><p class="text-xs text-slate-500">Siap Ajukan ISBN</p><p class="font-display text-3xl font-bold text-faqih-600 mt-1">{{ $stats['ready_isbn'] }}</p></div>
        <div class="bg-white p-5 rounded-2xl border border-ivory-200"><p class="text-xs text-slate-500">Siap Cetak / Terbit</p><p class="font-display text-3xl font-bold text-emerald-600 mt-1">{{ $stats['ready_print'] }}</p></div>
        <div class="bg-white p-5 rounded-2xl border border-ivory-200"><p class="text-xs text-slate-500">Buku di Katalog</p><p class="font-display text-3xl font-bold text-gold-600 mt-1">{{ $stats['books'] }}</p></div>
    </div>

    <!-- Tabel Pipeline Naskah -->
    <div class="bg-white rounded-3xl border border-ivory-200 shadow-sm overflow-hidden">
        <div class="px-6 py-4 border-b border-ivory-200 flex items-center justify-between">
            <h2 class="font-display text-xl font-bold text-navy-900">Pipeline Naskah Terintegrasi AI Agent</h2>
            <span class="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">● Agent Engine Terhubung</span>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
                <thead class="bg-ivory-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th class="px-6 py-3.5">Proyek & Judul</th>
                        <th class="px-6 py-3.5">Penulis</th>
                        <th class="px-6 py-3.5">Mode / Ukuran</th>
                        <th class="px-6 py-3.5">Status Pipeline</th>
                        <th class="px-6 py-3.5">ISBN / Kolasi</th>
                        <th class="px-6 py-3.5 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @foreach($projects as $p)
                        <tr class="hover:bg-ivory-50/70 transition">
                            <td class="px-6 py-4">
                                <span class="text-[11px] font-mono text-slate-400 block">{{ $p->project_number }}</span>
                                <strong class="text-navy-900">{{ $p->title }}</strong>
                            </td>
                            <td class="px-6 py-4 text-slate-600">{{ $p->author_name }}</td>
                            <td class="px-6 py-4">
                                <span class="px-2.5 py-1 rounded-lg text-xs font-bold {{ $p->genre === 'academic' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-700' }}">
                                    {{ strtoupper($p->genre) }} • {{ strtoupper($p->book_size) }}
                                </span>
                            </td>
                            <td class="px-6 py-4">
                                <span class="px-3 py-1 rounded-full text-xs font-bold bg-navy-900 text-gold-400">{{ $p->statusLabel() }}</span>
                            </td>
                            <td class="px-6 py-4 text-xs text-slate-600">
                                <strong class="block text-navy-900">{{ $p->isbn_code ?: 'Belum terbit' }}</strong>
                                <span>{{ $p->kolasi ?: ($p->estimated_pages . ' hal. est.') }}</span>
                            </td>
                            <td class="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                <a href="{{ route('admin.project.show', $p) }}" class="inline-block px-4 py-2 rounded-xl bg-navy-900 hover:bg-gold-500 text-white text-xs font-bold transition">Kelola AI & ISBN →</a>
                                <a href="{{ route('portal.project', $p->slug) }}" class="inline-block px-3 py-2 rounded-xl border border-ivory-200 text-xs font-semibold text-slate-700 hover:bg-ivory-100">Tampilan Penulis</a>
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>
</section>
@endsection
