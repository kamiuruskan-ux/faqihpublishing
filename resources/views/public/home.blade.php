@extends('layouts.app')

@section('content')
<!-- Hero Section (Live Sync dari CMS Super Admin) -->
<section class="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
    <div class="absolute inset-0 opacity-20" style="background-image: radial-gradient(#C99A45 1px, transparent 1px); background-size: 28px 28px;"></div>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-7 space-y-6">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-gold-400/30 text-gold-400 text-xs font-bold tracking-wide uppercase">
                Penerbit Resmi • {{ $cms['companyLegalName'] ?? 'CV. Faqih Karya Publishing' }}
            </div>
            <h1 class="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
                {{ $cms['heroHeadline'] ?? 'Wujudkan Impian Menerbitkan dan Memeluk Buku Sendiri' }}
            </h1>
            <p class="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
                {{ $cms['heroSubheadline'] ?? 'CV. Faqih Karya Publishing mendampingi penulis, akademisi, dan praktisi merilis karya secara profesional.' }}
            </p>
            <div class="flex flex-wrap gap-4 pt-2">
                <a href="{{ route('kirim-naskah') }}" class="px-7 py-3.5 rounded-2xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold shadow-lg shadow-gold-500/20 transition">
                    Kirim Naskah Sekarang →
                </a>
                <a href="{{ route('login') }}" class="px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition">
                    Masuk Portal Penulis
                </a>
            </div>
            @if(!empty($cms['showStats']))
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10">
                    <div><p class="font-display text-2xl font-bold text-gold-400">{{ $cms['statBooksPublished'] ?? ($stats['books'] . '+') }}</p><p class="text-xs text-slate-400">Judul Terbit</p></div>
                    <div><p class="font-display text-2xl font-bold text-gold-400">{{ $cms['statAuthorsRegistered'] ?? '320+' }}</p><p class="text-xs text-slate-400">Penulis Terdaftar</p></div>
                    <div><p class="font-display text-2xl font-bold text-gold-400">{{ $cms['statIsbnIssued'] ?? '100% Resmi' }}</p><p class="text-xs text-slate-400">Legalitas ISBN</p></div>
                    <div><p class="font-display text-2xl font-bold text-gold-400">{{ $cms['statAuthorRating'] ?? $stats['rating'] }}</p><p class="text-xs text-slate-400">Kepuasan Penulis</p></div>
                </div>
            @endif
        </div>

        <div class="lg:col-span-5">
            <div class="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 space-y-4 shadow-2xl">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-bold uppercase tracking-wider text-faqih-400">Alur Penerbitan Terpadu</span>
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300">Transparan & Real-Time</span>
                </div>
                <ol class="space-y-3 text-sm">
                    <li class="flex items-start gap-3 bg-white/5 p-3 rounded-xl">
                        <span class="w-7 h-7 rounded-lg bg-gold-500 text-navy-950 font-extrabold flex items-center justify-center shrink-0 text-xs">1</span>
                        <div><p class="font-bold text-white">Pengiriman Naskah & Pemilihan Paket</p><p class="text-xs text-slate-300">Unggah draf naskah (.docx) untuk buku fiksi, novel, buku ajar, maupun book chapter kolaborasi.</p></div>
                    </li>
                    <li class="flex items-start gap-3 bg-white/5 p-3 rounded-xl">
                        <span class="w-7 h-7 rounded-lg bg-gold-500 text-navy-950 font-extrabold flex items-center justify-center shrink-0 text-xs">2</span>
                        <div><p class="font-bold text-white">Kurasi Desain Sampul & Mockup Studio</p><p class="text-xs text-slate-300">Tim desain menyajikan konsep Abstrak, Berkarakter & Tipografi lengkap dengan Mockup 3D & Foto Studio.</p></div>
                    </li>
                    <li class="flex items-start gap-3 bg-white/5 p-3 rounded-xl">
                        <span class="w-7 h-7 rounded-lg bg-gold-500 text-navy-950 font-extrabold flex items-center justify-center shrink-0 text-xs">3</span>
                        <div><p class="font-bold text-white">Penyuntingan EYD V & Tata Letak Presisi</p><p class="text-xs text-slate-300">Tema isi buku diselaraskan dengan sampul terpilih, lengkap dengan Daftar Isi & pratinjau dummy PDF.</p></div>
                    </li>
                    <li class="flex items-start gap-3 bg-white/5 p-3 rounded-xl">
                        <span class="w-7 h-7 rounded-lg bg-gold-500 text-navy-950 font-extrabold flex items-center justify-center shrink-0 text-xs">4</span>
                        <div><p class="font-bold text-white">Legalitas ISBN Perpusnas & Distribusi</p><p class="text-xs text-slate-300">Pengurusan ISBN resmi + barcode EAN-13, cetak berkualitas, dan laporan royalti transparan.</p></div>
                    </li>
                </ol>
            </div>
        </div>
    </div>
</section>

<!-- Paket Penerbitan -->
@if(!empty($cms['showPackagesSection']))
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
    <div class="text-center max-w-2xl mx-auto mb-14">
        <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Transparan & Tanpa Biaya Tersembunyi</p>
        <h2 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Paket Penerbitan {{ $cms['brandName'] ?? 'Faqih Publishing' }}</h2>
        <p class="text-slate-600 mt-3 text-sm sm:text-base">Pilih paket sesuai kebutuhan karya Anda — mulai dari paket ekonomis hingga layanan eksklusif dengan fasilitas revisi sampul.</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        @foreach($packages as $pkg)
            <div class="rounded-3xl p-8 flex flex-col justify-between transition {{ $pkg->popular ? 'bg-navy-900 text-white ring-4 ring-gold-500/30 shadow-2xl scale-[1.02]' : 'bg-white border border-ivory-200 text-navy-900 shadow-sm hover:shadow-md' }}">
                <div>
                    @if($pkg->popular)
                        <span class="inline-block px-3 py-1 rounded-full bg-gold-500 text-navy-950 text-xs font-extrabold mb-4">★ PALING POPULER</span>
                    @endif
                    <h3 class="font-display text-2xl font-bold">{{ $pkg->name }}</h3>
                    <p class="text-xs mt-2 {{ $pkg->popular ? 'text-slate-300' : 'text-slate-500' }}">{{ $pkg->tagline }}</p>

                    <div class="mt-6 pb-6 border-b {{ $pkg->popular ? 'border-white/10' : 'border-ivory-200' }}">
                        @if($pkg->original_price)
                            <span class="text-xs line-through text-slate-400">Rp {{ number_format($pkg->original_price, 0, ',', '.') }}</span>
                        @endif
                        <p class="font-display text-3xl font-extrabold {{ $pkg->popular ? 'text-gold-400' : 'text-navy-900' }}">
                            Rp {{ number_format($pkg->price, 0, ',', '.') }}
                        </p>
                        <p class="text-xs mt-1 {{ $pkg->popular ? 'text-faqih-400' : 'text-faqih-600' }} font-semibold">Termasuk {{ $pkg->included_copies }} eksemplar cetak • {{ $pkg->turnaround_time }}</p>
                    </div>

                    <ul class="mt-6 space-y-2.5 text-sm">
                        @foreach($pkg->features as $feat)
                            <li class="flex items-start gap-2.5">
                                <span class="text-gold-500 font-bold">✓</span>
                                <span class="{{ $pkg->popular ? 'text-slate-200' : 'text-slate-700' }}">{{ $feat }}</span>
                            </li>
                        @endforeach
                    </ul>
                </div>

                <a href="{{ route('kirim-naskah', ['package' => $pkg->id]) }}" class="mt-8 block text-center py-3.5 rounded-2xl font-bold text-sm transition {{ $pkg->popular ? 'bg-gold-500 hover:bg-gold-600 text-navy-950' : 'bg-navy-900 hover:bg-navy-800 text-white' }}">
                    Pilih {{ $pkg->name }}
                </a>
            </div>
        @endforeach
    </div>
</section>
@endif

<!-- Katalog Buku Pilihan -->
<section class="bg-ivory-100/70 py-20 border-y border-ivory-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
                <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Karya Penulis Kami</p>
                <h2 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Katalog Buku Terbitan Terbaru</h2>
            </div>
            <a href="{{ route('catalog') }}" class="text-sm font-bold text-navy-900 hover:text-gold-600 transition">Lihat Semua Katalog →</a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            @foreach($books as $book)
                <a href="{{ route('book.detail', $book->slug) }}" class="group bg-white rounded-3xl overflow-hidden border border-ivory-200 shadow-xs hover:shadow-xl transition flex flex-col">
                    <div class="aspect-[4/3] bg-ivory-100 overflow-hidden relative">
                        <img src="{{ $book->cover_image }}" alt="{{ $book->title }}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                        <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold bg-navy-900/85 text-white backdrop-blur">{{ $book->category }}</span>
                    </div>
                    <div class="p-5 flex-1 flex flex-col justify-between">
                        <div>
                            <h3 class="font-display font-bold text-lg text-navy-900 group-hover:text-gold-600 transition line-clamp-2">{{ $book->title }}</h3>
                            <p class="text-xs text-slate-500 mt-1 line-clamp-1">{{ $book->author_name }}</p>
                        </div>
                        <div class="mt-4 pt-3 border-t border-ivory-100 flex items-center justify-between">
                            <span class="font-extrabold text-navy-900">Rp {{ number_format($book->discount_price ?? $book->price, 0, ',', '.') }}</span>
                            <span class="text-xs font-semibold text-faqih-600">{{ $book->page_count }} hlm</span>
                        </div>
                    </div>
                </a>
            @endforeach
        </div>
    </div>
</section>

<!-- Artikel Edukasi & CTA -->
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-16">
    <div>
        <div class="flex items-end justify-between mb-10">
            <div>
                <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Wawasan Literasi</p>
                <h2 class="font-display text-3xl font-bold text-navy-900">Artikel & Panduan Penerbitan</h2>
            </div>
            <a href="{{ route('articles') }}" class="text-sm font-bold text-navy-900 hover:text-gold-600">Semua Artikel →</a>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            @foreach($articles as $art)
                <a href="{{ route('article.detail', $art->slug) }}" class="bg-white rounded-3xl p-7 border border-ivory-200 hover:shadow-lg transition block">
                    <span class="inline-block px-3 py-1 rounded-full bg-gold-500/10 text-gold-600 text-xs font-bold mb-3">{{ $art->category }} • {{ $art->read_time }}</span>
                    <h3 class="font-display text-xl font-bold text-navy-900 mb-2">{{ $art->title }}</h3>
                    <p class="text-sm text-slate-600 leading-relaxed">{{ $art->excerpt }}</p>
                </a>
            @endforeach
        </div>
    </div>

    <div class="bg-navy-900 text-white rounded-3xl p-10 sm:p-12 text-center space-y-4 shadow-xl">
        <h2 class="font-display text-3xl sm:text-4xl font-bold">{{ $cms['ctaHeadline'] ?? 'Siap Menerbitkan Karya Terbaik Anda?' }}</h2>
        <p class="text-sm text-slate-300 max-w-2xl mx-auto">{{ $cms['ctaSubheadline'] ?? 'Konsultasikan naskah Anda bersama Tim Redaksi kami hari ini.' }}</p>
        <div class="pt-3 flex flex-wrap justify-center gap-3">
            <a href="{{ route('kirim-naskah') }}" class="px-7 py-3.5 rounded-2xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold text-sm transition">Kirim Naskah Online →</a>
            <a href="https://wa.me/{{ $cms['whatsappNumber'] ?? config('faqih.whatsapp') }}" target="_blank" class="px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition">💬 Konsultasi WhatsApp</a>
        </div>
    </div>
</section>
@endsection
