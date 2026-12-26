<div class="space-y-6">
    <!-- 4 Kanal Distribusi -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-ivory-200">
            <span class="text-xs font-extrabold text-emerald-700">1. WhatsApp Direct</span>
            <p class="text-xs text-slate-500 mt-1">Pemesanan langsung ke Redaksi (100% Royalti Mandiri Penulis).</p>
            <div class="mt-2 font-mono text-xs font-bold text-navy-900">{{ $cms['phone'] ?? '+62 851-5531-7760' }}</div>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-ivory-200">
            <span class="text-xs font-extrabold text-orange-600">2. Shopee Official</span>
            <p class="text-xs text-slate-500 mt-1">Etalase toko resmi Faqih Publishing Store di Shopee Indonesia.</p>
            <div class="mt-2 text-xs font-bold text-navy-900">{{ $books->whereNotNull('shopee_url')->count() }} buku terhubung</div>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-ivory-200">
            <span class="text-xs font-extrabold text-sky-700">3. Google Play Books</span>
            <p class="text-xs text-slate-500 mt-1">Distribusi buku digital (e-ISBN) global di Google Play Books.</p>
            <div class="mt-2 text-xs font-bold text-navy-900">{{ $books->whereNotNull('google_play_url')->count() }} e-book terhubung</div>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-ivory-200">
            <span class="text-xs font-extrabold text-gold-600">4. Website & Tokopedia</span>
            <p class="text-xs text-slate-500 mt-1">Katalog resmi website & etalase Tokopedia Faqih Store.</p>
            <div class="mt-2 text-xs font-bold text-navy-900">{{ $books->count() }} buku tayang di katalog</div>
        </div>
    </div>

    <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4">
        <div>
            <h2 class="font-display text-2xl font-bold text-navy-900">Pengaturan Tautan Saluran Jual per Buku</h2>
            <p class="text-xs text-slate-500">Isi tautan Shopee, Tokopedia, Google Play Books, dan WhatsApp agar tombol beli muncul otomatis di halaman detail buku.</p>
        </div>

        <div class="space-y-3">
            @foreach($books as $b)
                <form method="POST" action="{{ route('admin.books.channels', $b) }}" class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 grid grid-cols-1 lg:grid-cols-12 gap-3 items-end text-xs">
                    @csrf
                    <div class="lg:col-span-3 flex items-center gap-3">
                        <img src="{{ $b->cover_image }}" alt="{{ $b->title }}" class="w-12 h-9 object-cover rounded-lg border border-ivory-200">
                        <div class="min-w-0">
                            <div class="font-bold text-navy-900 truncate">{{ $b->title }}</div>
                            <div class="text-[11px] text-slate-500 truncate">{{ $b->author_name }}</div>
                        </div>
                    </div>
                    <div class="lg:col-span-2">
                        <label class="block font-bold text-slate-600 mb-1">Shopee URL</label>
                        <input type="url" name="shopee_url" value="{{ $b->shopee_url }}" placeholder="https://shopee.co.id/..." class="w-full px-2.5 py-2 rounded-xl border border-ivory-200 bg-white">
                    </div>
                    <div class="lg:col-span-2">
                        <label class="block font-bold text-slate-600 mb-1">Tokopedia URL</label>
                        <input type="url" name="tokopedia_url" value="{{ $b->tokopedia_url }}" placeholder="https://tokopedia.com/..." class="w-full px-2.5 py-2 rounded-xl border border-ivory-200 bg-white">
                    </div>
                    <div class="lg:col-span-2">
                        <label class="block font-bold text-slate-600 mb-1">Google Play Books</label>
                        <input type="url" name="google_play_url" value="{{ $b->google_play_url }}" placeholder="https://play.google.com/..." class="w-full px-2.5 py-2 rounded-xl border border-ivory-200 bg-white">
                    </div>
                    <div class="lg:col-span-2">
                        <label class="block font-bold text-slate-600 mb-1">WhatsApp Order</label>
                        <input type="url" name="whatsapp_buy_url" value="{{ $b->whatsapp_buy_url }}" class="w-full px-2.5 py-2 rounded-xl border border-ivory-200 bg-white">
                    </div>
                    <div class="lg:col-span-1">
                        <button class="w-full py-2 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-bold transition">Simpan</button>
                    </div>
                </form>
            @endforeach
        </div>
    </div>
</div>
