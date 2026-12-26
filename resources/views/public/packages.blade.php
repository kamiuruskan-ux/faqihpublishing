@extends('layouts.app')
@section('title', 'Paket Penerbitan — Faqih Publishing')

@section('content')
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div class="text-center max-w-2xl mx-auto mb-14">
        <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">CV. Faqih Karya Publishing</p>
        <h1 class="font-display text-4xl font-bold text-navy-900">Paket & Biaya Penerbitan Buku</h1>
        <p class="text-slate-600 mt-3">Seluruh paket terhubung langsung dengan Portal Penulis untuk pemantauan progres naskah secara transparan.</p>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        @foreach($packages as $pkg)
            <div class="rounded-3xl p-8 flex flex-col justify-between {{ $pkg->popular ? 'bg-navy-900 text-white shadow-2xl ring-4 ring-gold-500/30' : 'bg-white border border-ivory-200 text-navy-900' }}">
                <div>
                    @if($pkg->popular)
                        <span class="inline-block px-3 py-1 rounded-full bg-gold-500 text-white text-xs font-bold mb-4">★ BEST VALUE</span>
                    @endif
                    <h2 class="font-display text-2xl font-bold">{{ $pkg->name }}</h2>
                    <p class="text-xs mt-2 {{ $pkg->popular ? 'text-slate-300' : 'text-slate-500' }}">{{ $pkg->tagline }}</p>
                    <p class="font-display text-3xl font-extrabold mt-5 {{ $pkg->popular ? 'text-gold-400' : 'text-navy-900' }}">Rp {{ number_format($pkg->price, 0, ',', '.') }}</p>
                    <p class="text-xs mt-1 font-semibold {{ $pkg->popular ? 'text-faqih-400' : 'text-faqih-600' }}">{{ $pkg->royalty_percentage }}</p>
                    <div class="mt-3">
                        @if($pkg->allows_cover_revision)
                            <span class="inline-block px-3 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/15 text-emerald-500">
                                ✓ Termasuk Fasilitas Revisi Sampul ({{ $pkg->max_cover_revisions >= 50 ? 'Prioritas Tanpa Batas' : 'Hingga ' . $pkg->max_cover_revisions . 'x' }})
                            </span>
                        @else
                            <span class="inline-block px-3 py-1 rounded-lg text-[11px] font-semibold bg-slate-200/70 text-slate-600">
                                Desain Sampul Standar (Tanpa Revisi)
                            </span>
                        @endif
                    </div>
                    <ul class="mt-6 space-y-2.5 text-sm">
                        @foreach($pkg->features as $feat)
                            <li class="flex items-start gap-2"><span class="text-gold-500 font-bold">✓</span><span>{{ $feat }}</span></li>
                        @endforeach
                    </ul>
                </div>
                <a href="{{ route('kirim-naskah', ['package' => $pkg->id]) }}" class="mt-8 block text-center py-3.5 rounded-2xl font-bold text-sm {{ $pkg->popular ? 'bg-gold-500 hover:bg-gold-600 text-white' : 'bg-navy-900 hover:bg-navy-800 text-white' }}">
                    Kirim Naskah dengan Paket Ini →
                </a>
            </div>
        @endforeach
    </div>
</section>
@endsection
