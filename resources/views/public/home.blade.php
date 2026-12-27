@extends('layouts.app')

@section('content')
@php
    $monthNamesId = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    $currentMonthLabel = $monthNamesId[(int) date('n') - 1] . ' ' . date('Y');

    $mapShowcase = fn ($col, $kind) => $col->map(fn ($b) => [
        'title' => $b->title,
        'author' => $b->author_name,
        'category' => $b->category,
        'cover' => $b->cover_image,
        'price' => (int) ($b->discount_price ?? $b->price),
        'original_price' => $b->discount_price ? (int) $b->price : null,
        'pages' => $b->page_count,
        'sold' => (int) ($b->real_sold_count ?? 0),
        'badge' => $kind === 'best'
            ? (($b->real_sold_count ?? 0) > 0 ? "Best Seller • Terjual {$b->real_sold_count} Eks" : 'Best Seller Pilihan Pembaca')
            : "Terbaru • {$currentMonthLabel}",
        'url' => route('book.detail', $b->slug),
    ])->values();

    $heroBestSellers = $mapShowcase($bestSellerBooks ?? $books, 'best');
    $heroLatestBooks = $mapShowcase($thisMonthBooks ?? $books, 'latest');
@endphp

<!-- 1. HERO SECTION + SHOWCASE BUKU BEST SELLER & TERBARU BULAN INI -->
<section class="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
    <div class="absolute inset-0 opacity-20" style="background-image: radial-gradient(#C99A45 1px, transparent 1px); background-size: 28px 28px;"></div>
    <div class="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gold-500/15 blur-3xl pointer-events-none"></div>
    <div class="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-faqih-500/10 blur-3xl pointer-events-none"></div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-7 space-y-6 reveal-up">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-gold-400/30 text-gold-400 text-xs font-bold tracking-wide uppercase">
                Penerbit Resmi • {{ $cms['companyLegalName'] ?? 'CV. Faqih Karya Publishing' }}
            </div>
            <h1 class="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
                {{ $cms['heroHeadline'] ?? 'Wujudkan Impian Menerbitkan dan Memeluk Buku Sendiri' }}
            </h1>
            <p class="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
                {{ $cms['heroSubheadline'] ?? 'CV. Faqih Karya Publishing mendampingi penulis, akademisi, dan praktisi merilis karya secara profesional.' }}
            </p>
            <div class="flex flex-wrap gap-3 text-xs text-slate-200">
                <span class="px-3 py-1.5 rounded-full bg-white/10 border border-white/10">✓ ISBN Resmi Perpusnas RI</span>
                <span class="px-3 py-1.5 rounded-full bg-white/10 border border-white/10">✓ 100% Hak Cipta Milik Penulis</span>
                <span class="px-3 py-1.5 rounded-full bg-white/10 border border-white/10">✓ Tanpa Minimal Cetak</span>
            </div>
            <div class="flex flex-wrap gap-4 pt-2">
                <a href="{{ route('kirim-naskah') }}" class="px-7 py-3.5 rounded-2xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-extrabold shadow-lg shadow-gold-500/25 hover:-translate-y-0.5 transition duration-200">
                    Kirim Naskah Sekarang →
                </a>
                <a href="{{ route('catalog') }}" class="px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold hover:-translate-y-0.5 transition duration-200">
                    Jelajahi Katalog Buku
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

        <!-- SHOWCASE TRANSISI: BUKU BEST SELLER (PENJUALAN REAL) & TERBARU BULAN INI -->
        <div class="lg:col-span-5 reveal-up reveal-delay-2">
            <div id="hero-book-showcase"
                onmouseenter="window._heroPaused = true"
                onmouseleave="window._heroPaused = false"
                class="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 relative overflow-hidden">

                <!-- Switcher Best Seller / Terbaru Bulan Ini -->
                <div class="flex items-center justify-between gap-2">
                    <div class="inline-flex p-1 rounded-xl bg-navy-950/60 border border-white/10 text-[11px] font-bold">
                        <button type="button" id="hs-mode-best" onclick="setHeroMode('best')" class="px-3 py-1.5 rounded-lg bg-gold-500 text-navy-950 transition">
                            Best Seller
                        </button>
                        <button type="button" id="hs-mode-latest" onclick="setHeroMode('latest')" class="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white transition">
                            Terbaru {{ $currentMonthLabel }}
                        </button>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <button type="button" onclick="stepHeroSlide(-1)" aria-label="Buku sebelumnya" class="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition">‹</button>
                        <button type="button" onclick="stepHeroSlide(1)" aria-label="Buku berikutnya" class="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition">›</button>
                    </div>
                </div>

                <!-- Konten Buku Aktif (Transisi Halus) -->
                <div id="hero-slide-body" class="hero-slide-enter space-y-4">
                    <a id="hs-link-img" href="{{ $heroBestSellers[0]['url'] ?? route('catalog') }}" class="block relative aspect-[4/3] rounded-2xl overflow-hidden bg-navy-950/50 border border-white/15 group shadow-lg">
                        <img id="hs-cover" src="{{ $heroBestSellers[0]['cover'] ?? '/covers/sujud-yang-menuntun.jpg' }}" alt="Buku Pilihan" class="w-full h-full object-cover group-hover:scale-105 transition duration-700">
                        <span id="hs-badge" class="absolute top-3 left-3 px-3 py-1 rounded-full bg-navy-950/85 backdrop-blur border border-gold-400/40 text-gold-400 text-[11px] font-extrabold">
                            {{ $heroBestSellers[0]['badge'] ?? 'Best Seller' }}
                        </span>
                        <span id="hs-cat" class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-white/90 text-navy-900 text-[10px] font-extrabold">
                            {{ $heroBestSellers[0]['category'] ?? 'Katalog Resmi' }}
                        </span>
                    </a>

                    <div class="space-y-1.5">
                        <h3 id="hs-title" class="font-display text-2xl font-bold text-white leading-snug line-clamp-2">
                            {{ $heroBestSellers[0]['title'] ?? 'Sujud yang Menuntun' }}
                        </h3>
                        <p id="hs-author" class="text-xs text-slate-300 font-medium">
                            {{ $heroBestSellers[0]['author'] ?? 'CV. Faqih Karya Publishing' }}
                        </p>
                    </div>

                    <div class="pt-3 border-t border-white/15 flex items-center justify-between gap-3">
                        <div>
                            <span id="hs-orig-price" class="text-[11px] line-through text-slate-400 block {{ empty($heroBestSellers[0]['original_price']) ? 'hidden' : '' }}">
                                {{ !empty($heroBestSellers[0]['original_price']) ? 'Rp ' . number_format($heroBestSellers[0]['original_price'], 0, ',', '.') : '' }}
                            </span>
                            <span id="hs-price" class="font-display text-2xl font-extrabold text-gold-400">
                                Rp {{ number_format($heroBestSellers[0]['price'] ?? 75000, 0, ',', '.') }}
                            </span>
                        </div>
                        <a id="hs-link-btn" href="{{ $heroBestSellers[0]['url'] ?? route('catalog') }}" class="px-4 py-2.5 rounded-xl bg-white text-navy-950 hover:bg-gold-500 font-extrabold text-xs transition shadow-md">
                            Lihat &amp; Pesan →
                        </a>
                    </div>
                </div>

                <!-- Indikator Dot & Progress Bar -->
                <div class="flex items-center justify-between pt-1">
                    <div id="hs-dots" class="flex items-center gap-1.5"></div>
                    <span class="text-[10px] text-slate-400 font-semibold">Transisi Otomatis • Penjualan Real</span>
                </div>
            </div>
        </div>
    </div>
</section>

<!-- 2. MENGAPA MEMILIH FAQIH PUBLISHING (Live CMS Features) -->
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div class="text-center max-w-2xl mx-auto mb-12 reveal-up">
        <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Keunggulan Layanan</p>
        <h2 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Mengapa Penulis Memilih {{ $cms['brandName'] ?? 'Faqih Publishing' }}?</h2>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        @foreach(($cms['featuresList'] ?? []) as $idx => $feat)
            @if(!isset($feat['enabled']) || $feat['enabled'])
                <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs luxury-card reveal-up reveal-delay-{{ ($idx % 4) + 1 }}">
                    <div class="w-10 h-10 rounded-xl bg-navy-900 text-gold-400 font-display font-bold text-lg flex items-center justify-center mb-4">0{{ $idx + 1 }}</div>
                    <h3 class="font-display text-xl font-bold text-navy-900">{{ $feat['title'] }}</h3>
                    <p class="text-xs text-slate-600 mt-2 leading-relaxed">{{ $feat['description'] }}</p>
                </div>
            @endif
        @endforeach
    </div>
</section>

<!-- 3. KATALOG BUKU PILIHAN -->
<section class="bg-ivory-100/70 py-20 border-y border-ivory-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4 reveal-up">
            <div>
                <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Karya Penulis Kami</p>
                <h2 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Katalog Buku Terbitan Terbaru</h2>
            </div>
            <a href="{{ route('catalog') }}" class="text-sm font-bold text-navy-900 hover:text-gold-600 transition">Lihat Semua Katalog →</a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            @foreach($books as $bIdx => $book)
                <a href="{{ route('book.detail', $book->slug) }}" class="group bg-white rounded-3xl overflow-hidden border border-ivory-200 shadow-xs luxury-card reveal-up reveal-delay-{{ ($bIdx % 4) + 1 }} flex flex-col">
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
                            <span class="text-xs font-semibold text-faqih-600">Pesan Sekarang →</span>
                        </div>
                    </div>
                </a>
            @endforeach
        </div>
    </div>
</section>

<!-- 4. TESTIMONI PENULIS (Tersinkron Live dari Edit CMS) -->
@if(!empty($cms['testimonials']))
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
    <div class="text-center max-w-2xl mx-auto mb-12 reveal-up">
        <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Kepercayaan Penulis Indonesia</p>
        <h2 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Kata Para Penulis Kami</h2>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        @foreach(($cms['testimonials'] ?? []) as $tIdx => $t)
            <div class="bg-white rounded-3xl p-7 border border-ivory-200 shadow-xs luxury-card reveal-up reveal-delay-{{ ($tIdx % 3) + 1 }} flex flex-col justify-between space-y-4">
                <div>
                    <div class="text-gold-500 text-sm mb-3">{{ str_repeat('★', (int) ($t['rating'] ?? 5)) }}</div>
                    <p class="text-sm text-slate-600 leading-relaxed italic">"{{ $t['quote'] ?? '' }}"</p>
                </div>
                <div class="pt-4 border-t border-ivory-100">
                    <div class="font-bold text-navy-900 text-sm">{{ $t['name'] ?? '' }}</div>
                    <div class="text-xs text-slate-500">{{ $t['role'] ?? '' }}</div>
                </div>
            </div>
        @endforeach
    </div>
</section>
@endif

<!-- 7. ARTIKEL EDUKASI & FAQ -->
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-20">
    <div>
        <div class="flex items-end justify-between mb-10 reveal-up">
            <div>
                <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Wawasan Literasi</p>
                <h2 class="font-display text-3xl font-bold text-navy-900">Artikel &amp; Panduan Penerbitan</h2>
            </div>
            <a href="{{ route('articles') }}" class="text-sm font-bold text-navy-900 hover:text-gold-600">Semua Artikel →</a>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            @foreach($articles as $aIdx => $art)
                <a href="{{ route('article.detail', $art->slug) }}" class="bg-white rounded-3xl p-7 border border-ivory-200 luxury-card reveal-up reveal-delay-{{ ($aIdx % 2) + 1 }} block">
                    <span class="inline-block px-3 py-1 rounded-full bg-gold-500/10 text-gold-600 text-xs font-bold mb-3">{{ $art->category }} • {{ $art->read_time }}</span>
                    <h3 class="font-display text-xl font-bold text-navy-900 mb-2">{{ $art->title }}</h3>
                    <p class="text-sm text-slate-600 leading-relaxed">{{ $art->excerpt }}</p>
                </a>
            @endforeach
        </div>
    </div>

    <!-- FAQ Accordion -->
    <div class="max-w-4xl mx-auto reveal-up" x-data="{ openFaq: 0 }">
        <div class="text-center mb-10">
            <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Pusat Bantuan</p>
            <h2 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Pertanyaan yang Sering Diajukan (FAQ)</h2>
        </div>
        <div class="space-y-3">
            @foreach([
                ['q' => 'Apakah buku yang diterbitkan di Faqih Publishing terdaftar ISBN resmi?', 'a' => 'Ya. CV. Faqih Karya Publishing terdaftar resmi sebagai penerbit di Perpustakaan Nasional RI. Setiap naskah yang memenuhi syarat mendapatkan ISBN 13 digit beserta barcode EAN-13 dan blok KDT resmi.'],
                ['q' => 'Apakah hak cipta buku tetap menjadi milik penulis?', 'a' => '100% hak cipta karya tetap sepenuhnya milik penulis. Penerbit hanya memegang hak cetak dan distribusi sesuai perjanjian penerbitan yang transparan.'],
                ['q' => 'Berapa persentase royalti yang diterima penulis dari penjualan toko online?', 'a' => 'Penulis menerima hingga 100% keuntungan untuk penjualan mandiri (harga khusus penulis) dan 80%–90% royalti bersih dari penjualan di marketplace resmi Faqih Publishing sesuai paket.'],
                ['q' => 'Berapa lama proses pengerjaan dari kirim naskah hingga buku terbit?', 'a' => 'Rata-rata 10 hingga 21 hari kerja tergantung paket yang dipilih, kecepatan konfirmasi sampul & dummy naskah oleh penulis, serta antrean verifikasi ISBN Perpusnas RI.'],
                ['q' => 'Bagaimana jika saya tidak memiliki desain cover sendiri?', 'a' => 'Tim desain redaksi kami akan merancang konsep sampul eksklusif sesuai isi buku Anda (hingga 3 opsi konsep lengkap dengan Mockup 3D Katalog & Foto Studio pada Paket Reguler dan Premium).'],
                ['q' => 'Apakah ada minimal cetak di penerbit Faqih Publishing?', 'a' => 'Tidak ada minimal cetak yang memberatkan. Setiap paket sudah termasuk eksemplar cetak gratis (5–30 eks) dan penulis dapat memesan cetak ulang kapan saja dengan harga khusus penulis.'],
            ] as $i => $faq)
                <div class="bg-white rounded-2xl border border-ivory-200 overflow-hidden transition hover:border-gold-500/40">
                    <button type="button" @click="openFaq = openFaq === {{ $i }} ? -1 : {{ $i }}" class="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-navy-900 hover:bg-ivory-50 transition">
                        <span>{{ $faq['q'] }}</span>
                        <span class="text-gold-600 text-lg font-bold" x-text="openFaq === {{ $i }} ? '−' : '+'"></span>
                    </button>
                    <div x-show="openFaq === {{ $i }}" x-cloak class="px-6 pb-5 text-xs text-slate-600 leading-relaxed border-t border-ivory-100 pt-3">
                        {{ $faq['a'] }}
                    </div>
                </div>
            @endforeach
        </div>
    </div>

    <!-- CTA Banner Penutup -->
    <div class="bg-navy-900 text-white rounded-3xl p-10 sm:p-12 text-center space-y-4 shadow-xl reveal-up">
        <h2 class="font-display text-3xl sm:text-4xl font-bold">{{ $cms['ctaHeadline'] ?? 'Siap Menerbitkan Karya Terbaik Anda?' }}</h2>
        <p class="text-sm text-slate-300 max-w-2xl mx-auto">{{ $cms['ctaSubheadline'] ?? 'Konsultasikan naskah Anda bersama Tim Redaksi kami hari ini.' }}</p>
        <div class="pt-3 flex flex-wrap justify-center gap-3">
            <a href="{{ route('kirim-naskah') }}" class="px-7 py-3.5 rounded-2xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-extrabold text-sm transition">Kirim Naskah Online →</a>
            <a href="https://wa.me/{{ $cms['whatsappNumber'] ?? config('faqih.whatsapp') }}" target="_blank" class="px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition">Konsultasi WhatsApp</a>
        </div>
    </div>
</section>

<script>
const _heroDatasets = {
    best: @json($heroBestSellers),
    latest: @json($heroLatestBooks),
};
let _heroMode = 'best';
let _heroIdx = 0;
window._heroPaused = false;

function renderHeroBook() {
    const list = _heroDatasets[_heroMode] || [];
    if (!list.length) return;
    _heroIdx = ((_heroIdx % list.length) + list.length) % list.length;
    const item = list[_heroIdx];

    const body = document.getElementById('hero-slide-body');
    if (body) {
        body.classList.remove('hero-slide-enter');
        void body.offsetWidth;
        body.classList.add('hero-slide-enter');
    }
    document.getElementById('hs-cover').src = item.cover;
    document.getElementById('hs-badge').textContent = item.badge;
    document.getElementById('hs-cat').textContent = item.category;
    document.getElementById('hs-title').textContent = item.title;
    document.getElementById('hs-author').textContent = item.author;
    document.getElementById('hs-price').textContent = 'Rp ' + Number(item.price).toLocaleString('id-ID');
    const origEl = document.getElementById('hs-orig-price');
    if (item.original_price) {
        origEl.textContent = 'Rp ' + Number(item.original_price).toLocaleString('id-ID');
        origEl.classList.remove('hidden');
    } else {
        origEl.classList.add('hidden');
    }
    document.getElementById('hs-link-img').href = item.url;
    document.getElementById('hs-link-btn').href = item.url;

    const dots = document.getElementById('hs-dots');
    if (dots) {
        dots.innerHTML = list.map((_, i) =>
            `<button type="button" onclick="_heroIdx=${i};renderHeroBook()" class="h-1.5 rounded-full transition-all duration-300 ${i === _heroIdx ? 'w-6 bg-gold-400' : 'w-1.5 bg-white/30 hover:bg-white/60'}"></button>`
        ).join('');
    }
}

function setHeroMode(mode) {
    _heroMode = mode;
    _heroIdx = 0;
    const bBest = document.getElementById('hs-mode-best');
    const bLatest = document.getElementById('hs-mode-latest');
    if (mode === 'best') {
        bBest.className = 'px-3 py-1.5 rounded-lg bg-gold-500 text-navy-950 transition';
        bLatest.className = 'px-3 py-1.5 rounded-lg text-slate-300 hover:text-white transition';
    } else {
        bLatest.className = 'px-3 py-1.5 rounded-lg bg-gold-500 text-navy-950 transition';
        bBest.className = 'px-3 py-1.5 rounded-lg text-slate-300 hover:text-white transition';
    }
    renderHeroBook();
}

function stepHeroSlide(delta) {
    _heroIdx += delta;
    renderHeroBook();
}

window.addEventListener('DOMContentLoaded', () => {
    renderHeroBook();
    setInterval(() => {
        if (!window._heroPaused) {
            stepHeroSlide(1);
        }
    }, 4500);
});
</script>
@endsection
