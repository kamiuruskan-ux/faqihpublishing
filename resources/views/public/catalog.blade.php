@extends('layouts.app')
@section('title', 'Katalog Buku — Faqih Publishing')

@section('content')
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
            <p class="text-xs font-bold uppercase tracking-widest text-gold-600">Etalase Resmi CV. Faqih Karya Publishing</p>
            <h1 class="font-display text-4xl font-bold text-navy-900 mt-1">Katalog Buku Terbitan</h1>
        </div>
        <form method="GET" class="flex flex-wrap gap-3">
            <input type="text" name="q" value="{{ request('q') }}" placeholder="Cari judul atau penulis..." class="px-4 py-2.5 rounded-xl border border-ivory-200 bg-white text-sm w-60 focus:outline-none focus:ring-2 focus:ring-gold-500">
            <select name="category" class="px-4 py-2.5 rounded-xl border border-ivory-200 bg-white text-sm">
                <option value="Semua">Semua Kategori</option>
                @foreach($categories as $cat)
                    <option value="{{ $cat }}" @selected(request('category') === $cat)>{{ $cat }}</option>
                @endforeach
            </select>
            <button class="px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold hover:bg-navy-800">Cari</button>
        </form>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
        @forelse($books as $book)
            <a href="{{ route('book.detail', $book->slug) }}" class="group bg-white rounded-3xl overflow-hidden border border-ivory-200 shadow-xs hover:shadow-xl transition flex flex-col">
                <div class="aspect-[4/3] bg-ivory-100 overflow-hidden relative">
                    <img src="{{ $book->cover_image }}" alt="{{ $book->title }}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold bg-navy-900/85 text-white">{{ $book->category }}</span>
                </div>
                <div class="p-5 flex-1 flex flex-col justify-between">
                    <div>
                        <h3 class="font-display font-bold text-lg text-navy-900 group-hover:text-gold-600 line-clamp-2">{{ $book->title }}</h3>
                        <p class="text-xs text-slate-500 mt-1">{{ $book->author_name }}</p>
                    </div>
                    <div class="mt-4 pt-3 border-t border-ivory-100 flex items-center justify-between">
                        <span class="font-extrabold text-navy-900">Rp {{ number_format($book->discount_price ?? $book->price, 0, ',', '.') }}</span>
                        <span class="text-xs font-semibold text-faqih-600">{{ $book->book_size }}</span>
                    </div>
                </div>
            </a>
        @empty
            <div class="col-span-4 text-center py-16 text-slate-500">Belum ada buku yang cocok dengan pencarian Anda.</div>
        @endforelse
    </div>
    @if($books->hasPages())
        <div class="mt-10">
            {{ $books->links() }}
        </div>
    @endif
</section>
@endsection
