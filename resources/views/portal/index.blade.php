@extends('layouts.app')
@section('title', 'Portal Penulis — Faqih Publishing')

@section('content')
<section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
            <p class="text-xs font-bold uppercase tracking-widest text-gold-600">Portal Penulis Real-Time</p>
            <h1 class="font-display text-3xl font-bold text-navy-900">Halo, {{ auth()->user()->name }}</h1>
            <p class="text-sm text-slate-600">Pantau progres buku Anda, pilih atau revisi 3 desain cover, dan tinjau hasil layout PDF secara langsung.</p>
        </div>
        <a href="{{ route('kirim-naskah') }}" class="px-5 py-3 rounded-2xl bg-gold-500 hover:bg-gold-600 text-white text-sm font-bold shadow-sm transition">+ Unggah Naskah Baru</a>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        @forelse($projects as $p)
            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs hover:shadow-lg transition flex flex-col justify-between">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-3">
                        <span class="text-xs font-mono font-bold text-slate-500">{{ $p->project_number }}</span>
                        <span class="px-3 py-1 rounded-full text-xs font-bold bg-navy-900 text-gold-400">{{ $p->statusLabel() }}</span>
                    </div>
                    <h2 class="font-display text-2xl font-bold text-navy-900">{{ $p->title }}</h2>
                    <p class="text-xs text-slate-500 mt-1">{{ strtoupper($p->genre) }} • {{ strtoupper($p->book_size) }} • {{ $p->publishing_type }} {{ $p->isbn_code ? "({$p->isbn_code})" : '' }}</p>

                    <div class="mt-5">
                        <div class="flex justify-between text-xs font-bold text-slate-600 mb-1">
                            <span>Progres Produksi</span>
                            <span>{{ $p->progressPercent() }}%</span>
                        </div>
                        <div class="w-full h-2.5 bg-ivory-200 rounded-full overflow-hidden">
                            <div class="h-full bg-gradient-to-r from-gold-500 to-faqih-500 rounded-full" style="width: {{ $p->progressPercent() }}%"></div>
                        </div>
                    </div>

                    <p class="text-xs text-slate-600 mt-4 leading-relaxed">{{ $p->notes }}</p>
                </div>

                <div class="mt-6 pt-4 border-t border-ivory-100 flex items-center justify-between">
                    <span class="text-xs text-slate-500">{{ $p->proposals->count() }} versi cover tersedia</span>
                    <a href="{{ route('portal.project', $p->slug) }}" class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition">
                        Buka Workspace Buku →
                    </a>
                </div>
            </div>
        @empty
            <div class="md:col-span-2 bg-white rounded-3xl p-12 text-center border border-ivory-200">
                <p class="text-slate-600 mb-4">Anda belum memiliki proyek naskah aktif.</p>
                <a href="{{ route('kirim-naskah') }}" class="inline-block px-6 py-3 rounded-2xl bg-gold-500 text-white font-bold text-sm">Kirim Naskah Pertama Anda</a>
            </div>
        @endforelse
    </div>
</section>
@endsection
