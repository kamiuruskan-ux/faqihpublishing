@extends('layouts.app')
@section('title', $book->title . ' — Faqih Publishing')

@section('content')
<section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <a href="{{ route('catalog') }}" class="text-sm font-semibold text-slate-500 hover:text-navy-900">← Kembali ke Katalog</a>
    <div class="mt-6 grid grid-cols-1 md:grid-cols-12 gap-10 bg-white rounded-3xl p-8 border border-ivory-200 shadow-sm">
        <div class="md:col-span-6">
            <img src="{{ $book->cover_image }}" alt="{{ $book->title }}" class="w-full rounded-2xl shadow-lg object-cover">
        </div>
        <div class="md:col-span-6 flex flex-col justify-between">
            <div>
                <span class="inline-block px-3 py-1 rounded-full bg-gold-500/15 text-gold-600 text-xs font-bold mb-3">{{ $book->category }}</span>
                <h1 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">{{ $book->title }}</h1>
                <p class="text-slate-600 font-semibold mt-2">Penulis: {{ $book->author_name }}</p>

                <div class="mt-5 flex items-baseline gap-3">
                    <span class="font-display text-3xl font-extrabold text-navy-900">Rp {{ number_format($book->discount_price ?? $book->price, 0, ',', '.') }}</span>
                    @if($book->discount_price)
                        <span class="text-sm line-through text-slate-400">Rp {{ number_format($book->price, 0, ',', '.') }}</span>
                    @endif
                </div>

                <div class="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div class="bg-ivory-50 p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">ISBN</span><strong class="text-navy-900">{{ $book->isbn }}</strong></div>
                    <div class="bg-ivory-50 p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">Ukuran</span><strong class="text-navy-900">{{ $book->book_size }}</strong></div>
                    <div class="bg-ivory-50 p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">Tebal</span><strong class="text-navy-900">{{ $book->page_count }} halaman</strong></div>
                </div>

                <div class="mt-6">
                    <h3 class="font-bold text-sm uppercase tracking-wider text-navy-900 mb-2">Sinopsis</h3>
                    <p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{{ $book->synopsis }}</p>
                </div>
            </div>

            <div class="mt-8 flex flex-wrap gap-3">
                <a href="{{ $book->whatsapp_buy_url ?: 'https://wa.me/' . config('faqih.whatsapp') }}" target="_blank" class="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition">
                    💬 Pesan via WhatsApp Redaksi
                </a>
                @if($book->shopee_url)
                    <a href="{{ $book->shopee_url }}" target="_blank" class="px-5 py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition">
                        Shopee Resmi
                    </a>
                @endif
                @if($book->tokopedia_url)
                    <a href="{{ $book->tokopedia_url }}" target="_blank" class="px-5 py-3.5 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm transition">
                        Tokopedia Resmi
                    </a>
                @endif
                <a href="{{ route('kirim-naskah') }}" class="px-6 py-3.5 rounded-2xl border border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white font-bold text-sm transition">
                    Terbitkan Buku Anda
                </a>
            </div>
        </div>
    </div>
</section>
@endsection
