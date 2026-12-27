@extends('layouts.app')

@section('content')
<!-- 1. HERO SECTION (Live Sync dari CMS Super Admin) -->
<section class="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
    <div class="absolute inset-0 opacity-20" style="background-image: radial-gradient(#C99A45 1px, transparent 1px); background-size: 28px 28px;"></div>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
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
            <div class="flex flex-wrap gap-3 text-xs text-slate-200">
                <span class="px-3 py-1.5 rounded-full bg-white/10 border border-white/10">✓ ISBN Resmi Perpusnas RI</span>
                <span class="px-3 py-1.5 rounded-full bg-white/10 border border-white/10">✓ 100% Hak Cipta Milik Penulis</span>
                <span class="px-3 py-1.5 rounded-full bg-white/10 border border-white/10">✓ Tanpa Minimal Cetak</span>
            </div>
            <div class="flex flex-wrap gap-4 pt-2">
                <a href="{{ route('kirim-naskah') }}" class="px-7 py-3.5 rounded-2xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold shadow-lg shadow-gold-500/20 transition">
                    Kirim Naskah Sekarang →
                </a>
                <a href="{{ route('catalog') }}" class="px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition">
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

        <div class="lg:col-span-5">
            <div class="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 space-y-4 shadow-2xl">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-bold uppercase tracking-wider text-faqih-400">Alur Penerbitan Terpadu</span>
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300">Transparan &amp; Real-Time</span>
                </div>
                <ol class="space-y-3 text-sm">
                    <li class="flex items-start gap-3 bg-white/5 p-3 rounded-xl">
                        <span class="w-7 h-7 rounded-lg bg-gold-500 text-navy-950 font-extrabold flex items-center justify-center shrink-0 text-xs">1</span>
                        <div><p class="font-bold text-white">Pengiriman Naskah &amp; Pemilihan Paket</p><p class="text-xs text-slate-300">Unggah draf (.docx) untuk novel, memoar, buku ajar, referensi, maupun book chapter kolaborasi.</p></div>
                    </li>
                    <li class="flex items-start gap-3 bg-white/5 p-3 rounded-xl">
                        <span class="w-7 h-7 rounded-lg bg-gold-500 text-navy-950 font-extrabold flex items-center justify-center shrink-0 text-xs">2</span>
                        <div><p class="font-bold text-white">Kurasi Desain Sampul &amp; Mockup Studio</p><p class="text-xs text-slate-300">Tim desain menyajikan 3 konsep (Abstrak, Berkarakter, Tipografi) beserta Mockup 3D &amp; Foto Studio.</p></div>
                    </li>
                    <li class="flex items-start gap-3 bg-white/5 p-3 rounded-xl">
                        <span class="w-7 h-7 rounded-lg bg-gold-500 text-navy-950 font-extrabold flex items-center justify-center shrink-0 text-xs">3</span>
                        <div><p class="font-bold text-white">Penyuntingan EYD V &amp; Tata Letak Presisi</p><p class="text-xs text-slate-300">Layout selaras tema sampul (A5 / UNESCO), Daftar Isi otomatis, dan pratinjau dummy PDF di Portal Penulis.</p></div>
                    </li>
                    <li class="flex items-start gap-3 bg-white/5 p-3 rounded-xl">
                        <span class="w-7 h-7 rounded-lg bg-gold-500 text-navy-950 font-extrabold flex items-center justify-center shrink-0 text-xs">4</span>
                        <div><p class="font-bold text-white">Legalitas ISBN Perpusnas &amp; Distribusi</p><p class="text-xs text-slate-300">Pengurusan ISBN resmi + barcode EAN-13, cetak berkualitas, distribusi omnichannel, dan laporan royalti.</p></div>
                    </li>
                </ol>
            </div>
        </div>
    </div>
</section>

<!-- 2. MENGAPA MEMILIH FAQIH PUBLISHING (Live CMS Features) -->
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div class="text-center max-w-2xl mx-auto mb-12">
        <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Keunggulan Layanan</p>
        <h2 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Mengapa Penulis Memilih {{ $cms['brandName'] ?? 'Faqih Publishing' }}?</h2>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        @foreach(($cms['featuresList'] ?? []) as $idx => $feat)
            @if(!isset($feat['enabled']) || $feat['enabled'])
                <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs hover:shadow-md transition">
                    <div class="w-10 h-10 rounded-xl bg-navy-900 text-gold-400 font-display font-bold text-lg flex items-center justify-center mb-4">0{{ $idx + 1 }}</div>
                    <h3 class="font-display text-xl font-bold text-navy-900">{{ $feat['title'] }}</h3>
                    <p class="text-xs text-slate-600 mt-2 leading-relaxed">{{ $feat['description'] }}</p>
                </div>
            @endif
        @endforeach
    </div>
</section>

<!-- 3. PERBANDINGAN LEGALITAS: ISBN VS QRCBN -->
@if(!empty($cms['showIsbnVsQrcbn']))
<section class="bg-ivory-100/70 py-16 border-y border-ivory-200">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-10">
            <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Standar Legalitas Penerbitan</p>
            <h2 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Perbandingan Legalitas: ISBN vs QRCBN</h2>
            <p class="text-sm text-slate-600 mt-2">Pahami pilihan identitas buku resmi sesuai kebutuhan akademik maupun distribusi komersial Anda.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-navy-900 text-white rounded-3xl p-7 shadow-lg space-y-4">
                <div class="flex items-center justify-between">
                    <h3 class="font-display text-2xl font-bold text-gold-400">ISBN Resmi Perpusnas RI</h3>
                    <span class="px-3 py-1 rounded-full bg-gold-500 text-navy-950 text-[11px] font-extrabold">Rekomendasi Utama</span>
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">Nomor standar buku internasional 13 digit yang diterbitkan resmi oleh Perpustakaan Nasional Republik Indonesia.</p>
                <ul class="space-y-2 text-xs text-slate-200">
                    <li>✓ Diakui untuk angka kredit (KUM) dosen, guru, &amp; peneliti</li>
                    <li>✓ Terdaftar di katalog nasional Perpusnas RI &amp; barcode EAN-13</li>
                    <li>✓ Cocok untuk buku ajar, referensi, monograf, book chapter, dan novel komersial</li>
                    <li>✓ Estimasi terbit 7–14 hari kerja (syarat minimal 49 halaman)</li>
                </ul>
            </div>
            <div class="bg-white rounded-3xl p-7 border border-ivory-200 shadow-xs space-y-4">
                <div class="flex items-center justify-between">
                    <h3 class="font-display text-2xl font-bold text-navy-900">QRCBN (QR Code Book Number)</h3>
                    <span class="px-3 py-1 rounded-full bg-ivory-100 text-navy-900 text-[11px] font-bold">Alternatif Cepat</span>
                </div>
                <p class="text-xs text-slate-600 leading-relaxed">Kode identifikasi buku berbasis QR Code digital yang dapat dipindai langsung untuk verifikasi keaslian terbitan.</p>
                <ul class="space-y-2 text-xs text-slate-600">
                    <li>✓ Proses verifikasi cepat (1–3 hari kerja)</li>
                    <li>✓ Tidak terikat batasan ketat jumlah halaman minimal</li>
                    <li>✓ Cocok untuk buku komunitas, modul pelatihan, antologi singkat, &amp; memoar pribadi</li>
                    <li>✓ Dilengkapi halaman validasi online &amp; sertifikat penerbitan resmi</li>
                </ul>
            </div>
        </div>
    </div>
</section>
@endif

<!-- 4. PAKET PENERBITAN & SIMULASI BIAYA CETAK INTERAKTIF -->
@if(!empty($cms['showPackagesSection']))
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-14">
    <div>
        <div class="text-center max-w-2xl mx-auto mb-12">
            <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Transparan &amp; Tanpa Biaya Tersembunyi</p>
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
    </div>

    <!-- Simulasi Biaya Cetak Buku Interaktif -->
    <div class="bg-white rounded-3xl p-7 sm:p-9 border border-ivory-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-5 space-y-2">
            <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Kalkulator Transparan</span>
            <h3 class="font-display text-3xl font-bold text-navy-900">Simulasi Biaya Cetak &amp; Harga Jual Buku</h3>
            <p class="text-xs text-slate-600 leading-relaxed">Hitung estimasi biaya produksi cetak per eksemplar (Bookpaper 57 gsm, laminasi doff/glossy) dan rekomendasi harga jual toko online Anda.</p>
        </div>
        <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
                <label class="block font-bold text-navy-900 mb-1">Ukuran Kertas</label>
                <select id="sim-size" onchange="calcPrintSim()" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50">
                    <option value="125">A5 (14,8 × 21 cm)</option>
                    <option value="165">UNESCO (15,5 × 23 cm)</option>
                </select>
            </div>
            <div>
                <label class="block font-bold text-navy-900 mb-1">Estimasi Halaman</label>
                <input type="number" id="sim-pages" value="160" min="50" max="800" oninput="calcPrintSim()" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50 font-bold">
            </div>
            <div>
                <label class="block font-bold text-navy-900 mb-1">Jumlah Cetak (Eks)</label>
                <input type="number" id="sim-copies" value="25" min="5" max="2000" oninput="calcPrintSim()" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50 font-bold">
            </div>
            <div class="sm:col-span-3 p-4 rounded-2xl bg-navy-900 text-white grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div><span class="text-[11px] text-slate-400 block">Estimasi Biaya / Eks</span><strong id="sim-unit" class="font-display text-xl text-gold-400">Rp 28.000</strong></div>
                <div><span class="text-[11px] text-slate-400 block">Total Cetak</span><strong id="sim-total" class="font-display text-xl text-white">Rp 700.000</strong></div>
                <div><span class="text-[11px] text-slate-400 block">Rekomendasi Harga Jual</span><strong id="sim-retail" class="font-display text-xl text-emerald-400">Rp 75.000</strong></div>
            </div>
        </div>
    </div>
</section>
@endif

<!-- 5. KATALOG BUKU PILIHAN -->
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
                            <span class="text-xs font-semibold text-faqih-600">Pesan Sekarang →</span>
                        </div>
                    </div>
                </a>
            @endforeach
        </div>
    </div>
</section>

<!-- 6. TESTIMONI PENULIS -->
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
    <div class="text-center max-w-2xl mx-auto mb-12">
        <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Kepercayaan Penulis Indonesia</p>
        <h2 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Kata Para Penulis Kami</h2>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        @foreach([
            ['name' => 'Dr. Hendra Wijaya, M.Ag.', 'role' => 'Dosen & Penulis Buku Ajar', 'quote' => 'Proses pengurusan ISBN resmi di Faqih Publishing sangat cepat dan transparan. Layouter-nya sangat memahami standar tata letak akademik. Sangat membantu pengumpulan KUM dosen!'],
            ['name' => 'Tasyah Lestari Amelia, M.Pd.', 'role' => 'Penulis Buku Sujud yang Menuntun', 'quote' => 'Sangat puas dengan kualitas cetakan bookpaper dan finishing sampulnya. Royalti 100% dari penjualan mandiri dicatat rapi dan ditransfer tepat waktu setiap bulan.'],
            ['name' => 'Tim Redaksi & Praktisi', 'role' => 'Penulis Buku Best Seller', 'quote' => 'Tim redaksi Faqih Publishing komunikatif sekali. Draf naskah dibimbing dari awal penyuntingan EYD V hingga tayang di etalase website, Shopee & Tokopedia.'],
        ] as $t)
            <div class="bg-white rounded-3xl p-7 border border-ivory-200 shadow-xs flex flex-col justify-between space-y-4">
                <div>
                    <div class="text-gold-500 text-sm mb-3">★★★★★</div>
                    <p class="text-sm text-slate-600 leading-relaxed italic">"{{ $t['quote'] }}"</p>
                </div>
                <div class="pt-4 border-t border-ivory-100">
                    <div class="font-bold text-navy-900 text-sm">{{ $t['name'] }}</div>
                    <div class="text-xs text-slate-500">{{ $t['role'] }}</div>
                </div>
            </div>
        @endforeach
    </div>
</section>

<!-- 7. ARTIKEL EDUKASI & FAQ -->
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-20">
    <div>
        <div class="flex items-end justify-between mb-10">
            <div>
                <p class="text-xs font-bold uppercase tracking-widest text-gold-600 mb-2">Wawasan Literasi</p>
                <h2 class="font-display text-3xl font-bold text-navy-900">Artikel &amp; Panduan Penerbitan</h2>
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

    <!-- FAQ Accordion -->
    <div class="max-w-4xl mx-auto" x-data="{ openFaq: 0 }">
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
                <div class="bg-white rounded-2xl border border-ivory-200 overflow-hidden">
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
    <div class="bg-navy-900 text-white rounded-3xl p-10 sm:p-12 text-center space-y-4 shadow-xl">
        <h2 class="font-display text-3xl sm:text-4xl font-bold">{{ $cms['ctaHeadline'] ?? 'Siap Menerbitkan Karya Terbaik Anda?' }}</h2>
        <p class="text-sm text-slate-300 max-w-2xl mx-auto">{{ $cms['ctaSubheadline'] ?? 'Konsultasikan naskah Anda bersama Tim Redaksi kami hari ini.' }}</p>
        <div class="pt-3 flex flex-wrap justify-center gap-3">
            <a href="{{ route('kirim-naskah') }}" class="px-7 py-3.5 rounded-2xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold text-sm transition">Kirim Naskah Online →</a>
            <a href="https://wa.me/{{ $cms['whatsappNumber'] ?? config('faqih.whatsapp') }}" target="_blank" class="px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition">Konsultasi WhatsApp</a>
        </div>
    </div>
</section>

<script>
function calcPrintSim() {
    const rate = parseInt(document.getElementById('sim-size')?.value || '125', 10);
    const pages = Math.max(50, parseInt(document.getElementById('sim-pages')?.value || '160', 10));
    const copies = Math.max(5, parseInt(document.getElementById('sim-copies')?.value || '25', 10));
    const unit = Math.round(((pages * rate) + 8000) / 500) * 500;
    const total = unit * copies;
    const retail = Math.round((unit * 2.65) / 1000) * 1000;
    document.getElementById('sim-unit').textContent = 'Rp ' + unit.toLocaleString('id-ID');
    document.getElementById('sim-total').textContent = 'Rp ' + total.toLocaleString('id-ID');
    document.getElementById('sim-retail').textContent = 'Rp ' + retail.toLocaleString('id-ID');
}
window.addEventListener('DOMContentLoaded', calcPrintSim);
</script>
@endsection
