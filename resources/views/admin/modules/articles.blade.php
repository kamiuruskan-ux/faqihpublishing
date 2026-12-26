<div class="space-y-6">
    <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-xs">
        <h2 class="font-display text-2xl font-bold text-navy-900 mb-4">+ Terbitkan Artikel & Edukasi Baru</h2>
        <form method="POST" action="{{ route('admin.articles.store') }}" class="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
            @csrf
            <div class="md:col-span-6"><label class="block font-bold mb-1">Judul Artikel *</label><input type="text" name="title" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Kategori *</label><select name="category" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"><option>ISBN</option><option>Penerbitan</option><option>Menulis</option><option>Desain Sampul</option><option>Tips Penulis</option></select></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Penulis *</label><input type="text" name="author" value="Tim Redaksi Faqih Publishing" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Waktu Baca</label><input type="text" name="read_time" value="4 Menit Baca" class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-12"><label class="block font-bold mb-1">Ringkasan (Excerpt) *</label><input type="text" name="excerpt" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-12"><label class="block font-bold mb-1">Konten Artikel Lengkap *</label><textarea name="content" rows="4" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></textarea></div>
            <div class="md:col-span-12"><button class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Publikasikan Artikel</button></div>
        </form>
    </div>

    <div class="bg-white rounded-3xl border border-ivory-200 shadow-xs overflow-hidden">
        <div class="p-6 border-b border-ivory-200 flex items-center justify-between">
            <h3 class="font-display text-xl font-bold text-navy-900">Daftar Artikel & Blog ({{ $articles->count() }})</h3>
            <a href="{{ route('articles') }}" target="_blank" class="text-xs font-bold text-faqih-700 hover:underline">Lihat Halaman Artikel ↗</a>
        </div>
        <div class="divide-y divide-ivory-100">
            @foreach($articles as $art)
                <div class="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <span class="text-[11px] font-bold uppercase text-gold-600">{{ $art->category }} • {{ $art->read_time }}</span>
                        <h4 class="font-bold text-navy-900">{{ $art->title }}</h4>
                        <p class="text-xs text-slate-500 mt-0.5">{{ \Illuminate\Support\Str::limit($art->excerpt, 140) }}</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <a href="{{ route('article.detail', $art->slug) }}" target="_blank" class="px-3 py-1.5 rounded-lg border border-ivory-200 text-xs font-bold text-navy-900">Baca ↗</a>
                        <form method="POST" action="{{ route('admin.articles.delete', $art) }}" onsubmit="return confirm('Hapus artikel ini?')">
                            @csrf @method('DELETE')
                            <button class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold">Hapus</button>
                        </form>
                    </div>
                </div>
            @endforeach
        </div>
    </div>
</div>
