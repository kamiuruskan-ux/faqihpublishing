<div class="space-y-6">
    <!-- Header CMS Visual Editor -->
    <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <div class="flex items-center gap-2 mb-2">
                <span class="px-3 py-1 rounded-full bg-faqih-500/15 text-faqih-700 text-[11px] font-extrabold uppercase tracking-wider">Editor Konten Interaktif</span>
                <span class="text-xs font-semibold text-emerald-600 flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> Live Sync Active</span>
            </div>
            <h2 class="font-display text-3xl font-bold text-navy-900">Visual Content & Menu Reorder Editor</h2>
            <p class="text-xs text-slate-500 mt-1">Ubah slogan beranda, susun urutan & visibilitas menu topbar, atur keunggulan layanan, rekening resmi, dan halaman Tentang Kami secara langsung.</p>
        </div>
        <div class="flex items-center gap-2.5">
            <form method="POST" action="{{ route('admin.cms.reset') }}" onsubmit="return confirm('Kembalikan seluruh teks CMS ke pengaturan bawaan standar Faqih Publishing?')">
                @csrf
                <button class="px-4 py-2.5 rounded-xl border border-ivory-200 bg-white hover:bg-ivory-100 text-slate-700 text-xs font-bold transition">↺ Reset</button>
            </form>
            <button type="submit" form="cms-main-form" class="px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold text-xs shadow-md transition">
                💾 Simpan Perubahan Website
            </button>
        </div>
    </div>

    <form id="cms-main-form" method="POST" action="{{ route('admin.cms.update') }}" class="space-y-6">
        @csrf
        <input type="hidden" name="nav_menu_json" id="cms-nav-json" value='@json($cms["navMenuItems"] ?? [])'>
        <input type="hidden" name="features_json" id="cms-features-json" value='@json($cms["featuresList"] ?? [])'>
        <input type="hidden" name="testimonials_json" id="cms-testimonials-json" value='@json($cms["testimonials"] ?? [])'>

        <!-- 1. Live Slogans & Teks Landing Page -->
        <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-xs space-y-4">
            <div class="flex items-center gap-3 pb-3 border-b border-ivory-100">
                <span class="w-9 h-9 rounded-xl bg-gold-500/15 text-gold-600 font-display font-bold text-lg flex items-center justify-center">T</span>
                <div>
                    <h3 class="font-bold text-navy-900">1. Live Slogans & Teks Landing Page</h3>
                    <p class="text-xs text-slate-500">Atur identitas brand, headline banner utama, dan teks ajakan bertindak (CTA).</p>
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                    <label class="block text-xs font-bold text-navy-900 mb-1">Nama Brand Penerbit</label>
                    <input type="text" name="brandName" value="{{ $cms['brandName'] ?? '' }}" class="w-full px-4 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50/40">
                </div>
                <div>
                    <label class="block text-xs font-bold text-navy-900 mb-1">Nama Badan Hukum Resmi (PT / CV)</label>
                    <input type="text" name="companyLegalName" value="{{ $cms['companyLegalName'] ?? '' }}" class="w-full px-4 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50/40 font-semibold">
                </div>
                <div class="md:col-span-2">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Tagline / Slogan Utama Website</label>
                    <input type="text" name="tagline" value="{{ $cms['tagline'] ?? '' }}" class="w-full px-4 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50/40">
                </div>
                <div class="md:col-span-2">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Judul Headline Hero (Banner Utama)</label>
                    <input type="text" name="heroHeadline" value="{{ $cms['heroHeadline'] ?? '' }}" class="w-full px-4 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50/40 font-bold">
                </div>
                <div class="md:col-span-2">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Sub-Headline Paragraf Hero</label>
                    <textarea name="heroSubheadline" rows="2" class="w-full px-4 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50/40">{{ $cms['heroSubheadline'] ?? '' }}</textarea>
                </div>
                <div>
                    <label class="block text-xs font-bold text-navy-900 mb-1">Judul Bagian CTA Bawah</label>
                    <input type="text" name="ctaHeadline" value="{{ $cms['ctaHeadline'] ?? '' }}" class="w-full px-4 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50/40">
                </div>
                <div>
                    <label class="block text-xs font-bold text-navy-900 mb-1">Sub-Judul CTA Bawah</label>
                    <input type="text" name="ctaSubheadline" value="{{ $cms['ctaSubheadline'] ?? '' }}" class="w-full px-4 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50/40">
                </div>
            </div>
        </div>

        <!-- 2. Visibilitas Seksi & Statistik + SLA Default -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4">
                <h3 class="font-bold text-navy-900 border-b border-ivory-100 pb-3">2. Kontrol Visibilitas Seksi & Statistik Beranda</h3>
                <div class="space-y-3 text-xs">
                    <label class="flex items-center justify-between p-3 rounded-xl bg-ivory-50 border border-ivory-200 cursor-pointer">
                        <span class="font-bold text-navy-900">Tampilkan Bar Statistik Penerbitan</span>
                        <input type="checkbox" name="showStats" value="1" @checked(!empty($cms['showStats'])) class="w-4 h-4">
                    </label>
                    <label class="flex items-center justify-between p-3 rounded-xl bg-ivory-50 border border-ivory-200 cursor-pointer">
                        <span class="font-bold text-navy-900">Tampilkan Bagian Keunggulan & Standar ISBN</span>
                        <input type="checkbox" name="showIsbnVsQrcbn" value="1" @checked(!empty($cms['showIsbnVsQrcbn'])) class="w-4 h-4">
                    </label>
                    <label class="flex items-center justify-between p-3 rounded-xl bg-ivory-50 border border-ivory-200 cursor-pointer">
                        <span class="font-bold text-navy-900">Tampilkan Bagian Paket Penerbitan di Beranda</span>
                        <input type="checkbox" name="showPackagesSection" value="1" @checked(!empty($cms['showPackagesSection'])) class="w-4 h-4">
                    </label>
                </div>
                <div class="grid grid-cols-2 gap-3 text-xs pt-2">
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Angka Buku Terbit</label>
                        <input type="text" name="statBooksPublished" value="{{ $cms['statBooksPublished'] ?? '150+' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Angka Penulis Terdaftar</label>
                        <input type="text" name="statAuthorsRegistered" value="{{ $cms['statAuthorsRegistered'] ?? '320+' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Status ISBN</label>
                        <input type="text" name="statIsbnIssued" value="{{ $cms['statIsbnIssued'] ?? '100% Resmi' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Rating Kepuasan Penulis</label>
                        <input type="text" name="statAuthorRating" value="{{ $cms['statAuthorRating'] ?? '4.9 / 5.0' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                </div>
            </div>

            <!-- 3. Menu Reorder & Visibilitas Topbar -->
            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4">
                <h3 class="font-bold text-navy-900 border-b border-ivory-100 pb-3">3. Susunan Menu Navigasi Topbar (Reorder & Toggle)</h3>
                <p class="text-xs text-slate-500">Ubah urutan menu header dengan tombol panah ▲/▼ atau nonaktifkan menu yang tidak ingin tampil.</p>
                <div id="cms-nav-list" class="space-y-2"></div>
            </div>
        </div>

        <!-- 4. Kontak, Footer & Rekening Bank Resmi -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-3 text-xs">
                <h3 class="font-bold text-sm text-navy-900 border-b border-ivory-100 pb-3">4. Kontak Resmi Redaksi & Pengaturan Footer</h3>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Telepon / WA Tampilan</label>
                        <input type="text" name="phone" value="{{ $cms['phone'] ?? '' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">Nomor WA (628xxx)</label>
                        <input type="text" name="whatsappNumber" value="{{ $cms['whatsappNumber'] ?? '' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200 font-mono">
                    </div>
                    <div class="col-span-2">
                        <label class="block font-bold text-navy-900 mb-1">Email Redaksi</label>
                        <input type="email" name="email" value="{{ $cms['email'] ?? '' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div class="col-span-2">
                        <label class="block font-bold text-navy-900 mb-1">Alamat Kantor Redaksi</label>
                        <textarea name="address" rows="2" class="w-full px-3 py-2 rounded-xl border border-ivory-200">{{ $cms['address'] ?? '' }}</textarea>
                    </div>
                    <div class="col-span-2">
                        <label class="block font-bold text-navy-900 mb-1">Deskripsi Footer</label>
                        <textarea name="footerDescription" rows="2" class="w-full px-3 py-2 rounded-xl border border-ivory-200">{{ $cms['footerDescription'] ?? '' }}</textarea>
                    </div>
                    <div class="col-span-2">
                        <label class="block font-bold text-navy-900 mb-1">Teks Hak Cipta Footer</label>
                        <input type="text" name="footerCopyright" value="{{ $cms['footerCopyright'] ?? '' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4 text-xs">
                <h3 class="font-bold text-sm text-navy-900 border-b border-ivory-100 pb-3">5. Rekening Bank Resmi &amp; Default SLA</h3>
                <div class="space-y-2.5">
                    @foreach(($cms['officialBankAccounts'] ?? []) as $bank)
                        <div class="grid grid-cols-3 gap-2">
                            <input type="text" name="bank_name[]" value="{{ $bank['bankName'] }}" placeholder="Nama Bank" class="px-3 py-2 rounded-xl border border-ivory-200 font-bold">
                            <input type="text" name="bank_number[]" value="{{ $bank['accountNumber'] }}" placeholder="No. Rekening" class="px-3 py-2 rounded-xl border border-ivory-200 font-mono">
                            <input type="text" name="bank_holder[]" value="{{ $bank['accountHolder'] }}" placeholder="Atas Nama" class="px-3 py-2 rounded-xl border border-ivory-200">
                        </div>
                    @endforeach
                </div>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-ivory-100">
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">SLA Cover (Hr)</label>
                        <input type="number" name="slaCoverDays" value="{{ $cms['slaCoverDays'] ?? 3 }}" class="w-full px-2.5 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">SLA Layout (Hr)</label>
                        <input type="number" name="slaLayoutDays" value="{{ $cms['slaLayoutDays'] ?? 5 }}" class="w-full px-2.5 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">SLA ISBN (Hr)</label>
                        <input type="number" name="slaIsbnDays" value="{{ $cms['slaIsbnDays'] ?? 10 }}" class="w-full px-2.5 py-2 rounded-xl border border-ivory-200">
                    </div>
                    <div>
                        <label class="block font-bold text-navy-900 mb-1">SLA Cetak (Hr)</label>
                        <input type="number" name="slaCetakDays" value="{{ $cms['slaCetakDays'] ?? 7 }}" class="w-full px-2.5 py-2 rounded-xl border border-ivory-200">
                    </div>
                </div>
                <p class="text-[11px] text-slate-500">Catatan: Harga cetak khusus penulis diatur secara spesifik di halaman produksi masing-masing naskah (karena ketebalan &amp; spesifikasi tiap buku berbeda).</p>
            </div>
        </div>

        <!-- 6. Konten Halaman Tentang Kami -->
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4 text-xs">
            <h3 class="font-bold text-sm text-navy-900 border-b border-ivory-100 pb-3">6. Edit Konten Halaman Tentang Kami (Company Profile)</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Judul Halaman Tentang Kami</label>
                    <input type="text" name="aboutTitle" value="{{ $cms['aboutTitle'] ?? '' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Judul Visi Penerbitan</label>
                    <input type="text" name="aboutVisionTitle" value="{{ $cms['aboutVisionTitle'] ?? '' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Deskripsi Perusahaan</label>
                    <textarea name="aboutDescription" rows="3" class="w-full px-3 py-2 rounded-xl border border-ivory-200">{{ $cms['aboutDescription'] ?? '' }}</textarea>
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Isi Visi Penerbitan</label>
                    <textarea name="aboutVisionDesc" rows="3" class="w-full px-3 py-2 rounded-xl border border-ivory-200">{{ $cms['aboutVisionDesc'] ?? '' }}</textarea>
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Legalitas ISBN Perpusnas</label>
                    <input type="text" name="aboutLegalIsbnId" value="{{ $cms['aboutLegalIsbnId'] ?? '' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Legalitas Badan Usaha (NIB / CV)</label>
                    <input type="text" name="aboutLegalNib" value="{{ $cms['aboutLegalNib'] ?? '' }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200">
                </div>
            </div>
            <div class="pt-2">
                <button type="submit" class="px-6 py-3 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold text-xs transition shadow">
                    Simpan Seluruh Perubahan CMS Website
                </button>
            </div>
        </div>

        <!-- 7. Edit Testimoni "Kata Para Penulis" di Beranda -->
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4 text-xs">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-ivory-100 pb-3">
                <div>
                    <h3 class="font-bold text-sm text-navy-900">7. Kata Para Penulis (Testimoni Beranda)</h3>
                    <p class="text-slate-500 mt-0.5">Ubah, tambah, atau hapus testimoni penulis yang tampil di halaman depan website.</p>
                </div>
                <button type="button" onclick="window._cmsAddTesti()" class="px-4 py-2 rounded-xl bg-gold-500/20 hover:bg-gold-500 hover:text-navy-950 text-gold-600 font-bold transition">+ Tambah Testimoni</button>
            </div>
            <div id="cms-testimonials-list" class="space-y-3"></div>
            <div class="pt-2">
                <button type="submit" class="px-6 py-3 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold text-xs transition shadow">
                    Simpan Perubahan Testimoni &amp; CMS
                </button>
            </div>
        </div>
    </form>

    <!-- 8. Upload Template Resmi Surat Pernyataan Keaslian Karya -->
    <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4 text-xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ivory-100 pb-3">
            <div>
                <h3 class="font-bold text-sm text-navy-900">8. Template Surat Pernyataan Keaslian Karya (Perpusnas RI)</h3>
                <p class="text-slate-500 mt-0.5">Unggah file template resmi (.docx / .pdf) agar seluruh penulis dapat langsung mengunduhnya dari Portal Penulis.</p>
            </div>
            <a href="{{ route('template.statement.download') }}" class="px-4 py-2 rounded-xl border border-ivory-200 bg-ivory-50 hover:bg-ivory-100 text-navy-900 font-bold whitespace-nowrap">
                ⬇ Unduh Template Aktif {{ !empty($cms['templateStatementName']) ? '(' . $cms['templateStatementName'] . ')' : '(Bawaan)' }}
            </a>
        </div>
        <form method="POST" action="{{ route('admin.template.statement.upload') }}" enctype="multipart/form-data" class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            @csrf
            <div class="flex-1">
                <label class="block font-bold text-navy-900 mb-1">Upload File Template Baru (.docx / .pdf)</label>
                <input type="file" name="template_file" required accept=".docx,.doc,.pdf" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50">
            </div>
            <button class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Unggah Template Resmi</button>
        </form>
    </div>

    <!-- 9. Koneksi Media Sosial Resmi (Instagram Business & Facebook Page via Meta Graph API) -->
    @php
        $metaCreds = \App\Services\SocialPublisherService::credentials();
        $metaConnected = \App\Services\SocialPublisherService::isConfigured();
    @endphp
    <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4 text-xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ivory-100 pb-3">
            <div>
                <h3 class="font-bold text-sm text-navy-900">9. Koneksi Media Sosial Resmi (Instagram Business &amp; Facebook Page)</h3>
                <p class="text-slate-500 mt-0.5">Hubungkan Meta Graph API agar Tim Redaksi dapat mempublikasikan &amp; menjadwalkan posting sampul buku langsung ke Instagram &amp; Facebook Page.</p>
            </div>
            <span class="px-3 py-1 rounded-full font-bold {{ $metaConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">
                {{ $metaConnected ? '✓ Terhubung' : 'Belum Dikonfigurasi' }}
            </span>
        </div>
        <form method="POST" action="{{ route('admin.meta.update') }}" class="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            @csrf
            <div>
                <label class="block font-bold text-navy-900 mb-1">Facebook Page ID</label>
                <input type="text" name="metaPageId" value="{{ $metaCreds['page_id'] }}" placeholder="Contoh: 102938475612345" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50 font-mono">
            </div>
            <div>
                <label class="block font-bold text-navy-900 mb-1">Instagram Business Account ID</label>
                <input type="text" name="metaIgBusinessId" value="{{ $metaCreds['ig_business_id'] }}" placeholder="Contoh: 17841405793187218" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50 font-mono">
            </div>
            <div>
                <label class="block font-bold text-navy-900 mb-1">Meta Page Access Token {{ $metaCreds['access_token'] !== '' ? '(Tersimpan — kosongkan jika tidak diubah)' : '' }}</label>
                <input type="password" name="metaAccessToken" placeholder="EAA..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50 font-mono">
            </div>
            <div class="md:col-span-3 flex items-center justify-between pt-1">
                <p class="text-[11px] text-slate-400">Token diambil dari Meta for Developers (Graph API Explorer) dengan izin <code>pages_manage_posts</code> &amp; <code>instagram_content_publish</code>.</p>
                <button class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Simpan Koneksi Meta</button>
            </div>
        </form>
    </div>
</div>

<script>
(() => {
    const navInput = document.getElementById('cms-nav-json');
    const navList = document.getElementById('cms-nav-list');
    if (navInput && navList) {
        let items = [];
        try { items = JSON.parse(navInput.value || '[]'); } catch { items = []; }

        function renderNav() {
            navInput.value = JSON.stringify(items);
            navList.innerHTML = items.map((item, idx) => `
                <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-ivory-50 border border-ivory-200 text-xs">
                    <div class="flex items-center gap-2 flex-1">
                        <input type="checkbox" ${item.enabled ? 'checked' : ''} onchange="window._cmsToggleNav(${idx}, this.checked)" class="w-4 h-4">
                        <input type="text" value="${(item.label || '').replace(/"/g, '&quot;')}" oninput="window._cmsLabelNav(${idx}, this.value)" class="px-2.5 py-1 rounded-lg border border-ivory-200 bg-white font-bold text-navy-900 flex-1">
                    </div>
                    <div class="flex gap-1">
                        <button type="button" onclick="window._cmsMoveNav(${idx}, -1)" class="px-2 py-1 rounded-lg bg-white border border-ivory-200 hover:bg-ivory-100 font-bold">▲</button>
                        <button type="button" onclick="window._cmsMoveNav(${idx}, 1)" class="px-2 py-1 rounded-lg bg-white border border-ivory-200 hover:bg-ivory-100 font-bold">▼</button>
                    </div>
                </div>
            `).join('');
        }
        window._cmsToggleNav = (i, checked) => { items[i].enabled = checked; renderNav(); };
        window._cmsLabelNav = (i, val) => { items[i].label = val; navInput.value = JSON.stringify(items); };
        window._cmsMoveNav = (i, delta) => {
            const j = i + delta;
            if (j < 0 || j >= items.length) return;
            [items[i], items[j]] = [items[j], items[i]];
            renderNav();
        };
        renderNav();
    }

    // Editor Testimoni "Kata Para Penulis"
    const tInput = document.getElementById('cms-testimonials-json');
    const tList = document.getElementById('cms-testimonials-list');
    if (tInput && tList) {
        let testis = [];
        try { testis = JSON.parse(tInput.value || '[]'); } catch { testis = []; }

        function renderTestis() {
            tInput.value = JSON.stringify(testis);
            tList.innerHTML = testis.map((t, idx) => `
                <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 space-y-2.5">
                    <div class="flex items-center justify-between">
                        <span class="font-bold text-navy-900">Testimoni #${idx + 1}</span>
                        <button type="button" onclick="window._cmsDelTesti(${idx})" class="text-rose-600 font-bold hover:underline">Hapus</button>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input type="text" value="${(t.name || '').replace(/"/g, '&quot;')}" oninput="window._cmsEditTesti(${idx}, 'name', this.value)" placeholder="Nama Penulis" class="px-3 py-2 rounded-xl border border-ivory-200 bg-white font-bold">
                        <input type="text" value="${(t.role || '').replace(/"/g, '&quot;')}" oninput="window._cmsEditTesti(${idx}, 'role', this.value)" placeholder="Profesi / Judul Buku" class="px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                    </div>
                    <textarea rows="2" oninput="window._cmsEditTesti(${idx}, 'quote', this.value)" placeholder="Kutipan testimoni penulis..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">${(t.quote || '').replace(/</g, '&lt;')}</textarea>
                </div>
            `).join('');
        }
        window._cmsEditTesti = (i, key, val) => { testis[i][key] = val; tInput.value = JSON.stringify(testis); };
        window._cmsAddTesti = () => { testis.push({ name: '', role: 'Penulis Faqih Publishing', quote: '', rating: 5 }); renderTestis(); };
        window._cmsDelTesti = (i) => { testis.splice(i, 1); renderTestis(); };
        renderTestis();
    }
})();
</script>
