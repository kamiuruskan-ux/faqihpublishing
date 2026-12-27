@php
    $articlesPayload = $articles->map(fn ($a) => [
        'id' => $a->id,
        'update_url' => route('admin.articles.update', $a),
        'title' => $a->title,
        'category' => $a->category,
        'author' => $a->author,
        'read_time' => $a->read_time,
        'excerpt' => $a->excerpt,
        'content' => $a->content,
    ])->values();
@endphp

<div class="space-y-6">
    <div class="bg-white rounded-3xl border border-ivory-200 shadow-xs overflow-hidden">
        <div class="p-6 border-b border-ivory-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
                <h2 class="font-display text-2xl font-bold text-navy-900">Artikel &amp; Blog Edukasi ({{ $articles->count() }})</h2>
                <p class="text-xs text-slate-500 mt-0.5">Kelola artikel edukasi penerbitan dan panduan ISBN yang tayang di halaman publik.</p>
            </div>
            <div class="flex items-center gap-2">
                <a href="{{ route('articles') }}" target="_blank" class="px-4 py-2 rounded-xl border border-ivory-200 bg-white text-navy-900 text-xs font-bold hover:bg-ivory-100">Lihat Blog ↗</a>
                <button type="button" onclick="openAddArticleModal()" class="px-4 py-2 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-extrabold transition">+ Tulis Artikel Baru</button>
            </div>
        </div>
        <div class="divide-y divide-ivory-100">
            @forelse($articles as $art)
                <div class="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-ivory-50/50">
                    <div>
                        <span class="text-[11px] font-bold uppercase text-gold-600">{{ $art->category }} • {{ $art->read_time }} • {{ $art->author }}</span>
                        <h4 class="font-bold text-navy-900 mt-0.5">{{ $art->title }}</h4>
                        <p class="text-xs text-slate-500 mt-0.5">{{ \Illuminate\Support\Str::limit($art->excerpt, 140) }}</p>
                    </div>
                    <div class="flex items-center gap-1.5 whitespace-nowrap">
                        <a href="{{ route('article.detail', $art->slug) }}" target="_blank" class="px-3 py-1.5 rounded-lg border border-ivory-200 text-xs font-bold text-navy-900 hover:bg-ivory-100">Baca ↗</a>
                        <button type="button" onclick="openEditArticleModal({{ $art->id }})" class="px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition">Edit</button>
                        <form method="POST" action="{{ route('admin.articles.delete', $art) }}" onsubmit="return confirm('Hapus artikel ini?')" class="inline">
                            @csrf @method('DELETE')
                            <button class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold">Hapus</button>
                        </form>
                    </div>
                </div>
            @empty
                <div class="py-10 text-center text-slate-400 text-xs">Belum ada artikel.</div>
            @endforelse
        </div>
    </div>
</div>

<!-- MODAL TAMBAH / EDIT ARTIKEL -->
<div id="modal-article-form" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-ivory-200 max-h-[90vh] overflow-y-auto modal-reveal">
        <div class="flex items-center justify-between mb-5">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Konten Edukasi</span>
                <h3 id="art-modal-title" class="font-display text-2xl font-bold text-navy-900">Tulis Artikel Baru</h3>
            </div>
            <button type="button" onclick="document.getElementById('modal-article-form').classList.add('hidden')" class="w-8 h-8 rounded-full hover:bg-ivory-100 text-slate-500 font-bold">✕</button>
        </div>
        <form id="art-crud-form" method="POST" action="{{ route('admin.articles.store') }}" class="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
            @csrf
            <div class="md:col-span-12"><label class="block font-bold mb-1">Judul Artikel *</label><input type="text" name="title" id="af-title" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-4"><label class="block font-bold mb-1">Kategori *</label><select name="category" id="af-cat" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white"><option>ISBN</option><option>Penerbitan</option><option>Menulis</option><option>Desain Sampul</option><option>Tips Penulis</option></select></div>
            <div class="md:col-span-5"><label class="block font-bold mb-1">Penulis *</label><input type="text" name="author" id="af-author" value="Tim Redaksi Faqih Publishing" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-3"><label class="block font-bold mb-1">Waktu Baca</label><input type="text" name="read_time" id="af-time" value="4 Menit Baca" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-12"><label class="block font-bold mb-1">Ringkasan (Excerpt) *</label><input type="text" name="excerpt" id="af-excerpt" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-12"><label class="block font-bold mb-1">Konten Artikel Lengkap *</label><textarea name="content" id="af-content" rows="7" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></textarea></div>
            <div class="md:col-span-12 flex justify-end gap-2 pt-2">
                <button type="button" onclick="document.getElementById('modal-article-form').classList.add('hidden')" class="px-5 py-2.5 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button type="submit" id="art-modal-submit" class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Publikasikan Artikel</button>
            </div>
        </form>
    </div>
</div>

<script>
const _adminArticles = @json($articlesPayload);
const _artStoreUrl = "{{ route('admin.articles.store') }}";

function openAddArticleModal() {
    const f = document.getElementById('art-crud-form');
    f.action = _artStoreUrl;
    f.reset();
    document.getElementById('art-modal-title').textContent = 'Tulis Artikel Baru';
    document.getElementById('art-modal-submit').textContent = 'Publikasikan Artikel';
    document.getElementById('af-author').value = 'Tim Redaksi Faqih Publishing';
    document.getElementById('af-time').value = '4 Menit Baca';
    document.getElementById('modal-article-form').classList.remove('hidden');
}

function openEditArticleModal(artId) {
    const a = _adminArticles.find(x => String(x.id) === String(artId));
    if (!a) return;
    const f = document.getElementById('art-crud-form');
    f.action = a.update_url;
    document.getElementById('art-modal-title').textContent = 'Edit Artikel';
    document.getElementById('art-modal-submit').textContent = 'Simpan Perubahan Artikel';
    document.getElementById('af-title').value = a.title || '';
    document.getElementById('af-cat').value = a.category || 'Penerbitan';
    document.getElementById('af-author').value = a.author || '';
    document.getElementById('af-time').value = a.read_time || '4 Menit Baca';
    document.getElementById('af-excerpt').value = a.excerpt || '';
    document.getElementById('af-content').value = a.content || '';
    document.getElementById('modal-article-form').classList.remove('hidden');
}
</script>
