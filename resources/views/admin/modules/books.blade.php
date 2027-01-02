@php
    $booksPayload = $books->map(fn ($b) => [
        'id' => $b->id,
        'update_url' => route('admin.books.update', $b),
        'title' => $b->title,
        'author_name' => $b->author_name,
        'category' => $b->category,
        'publishing_type' => $b->publishing_type ?: 'ISBN',
        'isbn' => $b->isbn,
        'book_size' => $b->book_size,
        'paper_type' => $b->paper_type ?: 'Bookpaper Premium 55gr',
        'cover_type' => $b->cover_type ?: 'Softcover Doff',
        'page_count' => $b->page_count,
        'publish_year' => $b->publish_year ?: (int) date('Y'),
        'price' => $b->price,
        'discount_price' => $b->discount_price,
        'stock_count' => $b->stock_count ?? 25,
        'is_best_seller' => (bool) $b->is_best_seller,
        'direct_buy_available' => (bool) ($b->direct_buy_available ?? true),
        'synopsis' => $b->synopsis,
        'whatsapp_buy_url' => $b->whatsapp_buy_url ?? '',
        'shopee_url' => $b->shopee_url ?? '',
        'tokopedia_url' => $b->tokopedia_url ?? '',
        'google_play_url' => $b->google_play_url ?? '',
        'cover_image' => $b->cover_image,
    ])->values();
@endphp

<div class="space-y-6">
    <!-- Daftar Buku Katalog (Rapi + Tombol Tambah & Edit Lengkap) -->
    <div class="bg-white rounded-3xl border border-ivory-200 shadow-xs overflow-hidden">
        <div class="p-6 border-b border-ivory-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
                <h2 class="font-display text-2xl font-bold text-navy-900">Data Buku Terbit ({{ $books->count() }})</h2>
                <p class="text-xs text-slate-500 mt-0.5">Kelola katalog publik, sampul/mockup 3D, harga, stok, serta saluran jual (Website, WhatsApp, Shopee, Tokopedia, Google Play).</p>
            </div>
            <div class="flex flex-wrap items-center gap-2.5">
                <a href="{{ route('catalog') }}" target="_blank" class="px-4 py-2.5 rounded-xl border border-ivory-200 bg-white hover:bg-ivory-100 text-navy-900 text-xs font-bold transition">Buka Katalog Publik ↗</a>
                <button type="button" onclick="openAddBookModal()" class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-extrabold shadow-xs transition">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
                    Tambah Buku Baru
                </button>
            </div>
        </div>

        <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
                <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                    <tr>
                        <th class="px-6 py-3.5">Buku &amp; Penulis</th>
                        <th class="px-4 py-3.5">Kategori &amp; Legalitas</th>
                        <th class="px-4 py-3.5">Harga &amp; Stok</th>
                        <th class="px-4 py-3.5">Saluran Jual Aktif</th>
                        <th class="px-6 py-3.5 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @forelse($books as $b)
                        <tr class="hover:bg-ivory-50/60">
                            <td class="px-6 py-4">
                                <div class="flex items-center gap-3.5">
                                    <img src="{{ $b->cover_image }}" alt="{{ $b->title }}" class="w-16 h-12 object-cover rounded-xl border border-ivory-200 shrink-0">
                                    <div>
                                        <div class="flex items-center gap-1.5 flex-wrap">
                                            <a href="{{ route('book.detail', $b->slug) }}" target="_blank" class="font-bold text-navy-900 hover:text-gold-600 text-sm">{{ $b->title }}</a>
                                            @if($b->is_best_seller)
                                                <span class="px-2 py-0.5 rounded-full bg-gold-500/20 text-gold-600 text-[10px] font-extrabold">Best Seller</span>
                                            @endif
                                        </div>
                                        <div class="text-slate-500 mt-0.5">{{ $b->author_name }} • {{ $b->book_size }} ({{ $b->page_count }} hlm)</div>
                                    </div>
                                </div>
                            </td>
                            <td class="px-4 py-4">
                                <span class="px-2.5 py-0.5 rounded-full bg-ivory-100 text-navy-900 font-bold">{{ $b->category }}</span>
                                <div class="mt-1 flex items-center gap-1.5 flex-wrap">
                                    <span class="px-2 py-0.5 rounded bg-navy-900/10 text-navy-900 text-[10px] font-extrabold">{{ $b->publishing_type ?: 'ISBN' }}</span>
                                    <span class="font-mono text-slate-500">{{ $b->isbn }}</span>
                                </div>
                            </td>
                            <td class="px-4 py-4">
                                <div class="font-bold text-navy-900">Rp {{ number_format($b->discount_price ?? $b->price, 0, ',', '.') }}</div>
                                @if($b->discount_price)
                                    <div class="text-[11px] line-through text-slate-400">Rp {{ number_format($b->price, 0, ',', '.') }}</div>
                                @endif
                                <div class="text-[11px] text-slate-500 mt-0.5">Stok: {{ $b->stock_count ?? 25 }} eks</div>
                            </td>
                            <td class="px-4 py-4">
                                <div class="flex flex-wrap gap-1">
                                    @if($b->direct_buy_available ?? true)
                                        <span class="px-2 py-0.5 rounded-md bg-navy-900/10 text-navy-900 text-[10px] font-bold">Website</span>
                                    @endif
                                    @if($b->whatsapp_buy_url)
                                        <span class="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">WhatsApp</span>
                                    @endif
                                    @if($b->shopee_url)
                                        <span class="px-2 py-0.5 rounded-md bg-orange-50 text-orange-700 text-[10px] font-bold">Shopee</span>
                                    @endif
                                    @if($b->tokopedia_url)
                                        <span class="px-2 py-0.5 rounded-md bg-green-50 text-green-700 text-[10px] font-bold">Tokopedia</span>
                                    @endif
                                    @if($b->google_play_url)
                                        <span class="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 text-[10px] font-bold">Google Play</span>
                                    @endif
                                </div>
                            </td>
                            <td class="px-6 py-4 text-right whitespace-nowrap space-x-1.5">
                                <button type="button" onclick="openEditBookModal({{ $b->id }})" class="px-3.5 py-1.5 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-bold transition">Edit</button>
                                <form method="POST" action="{{ route('admin.books.delete', $b) }}" onsubmit="return confirm('Hapus buku ini dari katalog publik?')" class="inline">
                                    @csrf @method('DELETE')
                                    <button class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Hapus</button>
                                </form>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="5" class="py-12 text-center text-slate-400">Belum ada buku di katalog.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</div>

<!-- POPUP MODAL TAMBAH / EDIT BUKU LENGKAP + SALURAN JUAL -->
<div id="modal-book-form" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-ivory-200 max-h-[92vh] overflow-y-auto">
        <div class="p-6 border-b border-ivory-100 flex items-center justify-between sticky top-0 bg-white rounded-t-3xl z-10">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Katalog Publik &amp; Saluran Jual</span>
                <h3 id="book-modal-title" class="font-display text-2xl font-bold text-navy-900">Tambah Buku Baru</h3>
            </div>
            <button type="button" onclick="document.getElementById('modal-book-form').classList.add('hidden')" class="w-8 h-8 rounded-full hover:bg-ivory-100 text-slate-500 font-bold">✕</button>
        </div>

        <form id="book-crud-form" method="POST" action="{{ route('admin.books.store') }}" enctype="multipart/form-data" class="p-6 space-y-4 text-xs">
            @csrf
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="sm:col-span-2"><label class="block font-bold text-navy-900 mb-1">Judul Buku *</label><input type="text" name="title" id="bf-title" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold text-navy-900 mb-1">Nama Penulis *</label><input type="text" name="author_name" id="bf-author" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold text-navy-900 mb-1">Kategori *</label><input type="text" name="category" id="bf-category" required placeholder="Hukum / Fiksi / Pendidikan" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Legalitas (ISBN / QRCBN) *</label>
                    <select name="publishing_type" id="bf-pub-type" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        <option value="ISBN">ISBN</option>
                        <option value="QRCBN">QRCBN</option>
                        <option value="ISBN & QRCBN">ISBN &amp; QRCBN</option>
                    </select>
                </div>
                <div><label class="block font-bold text-navy-900 mb-1">Nomor ISBN / QRCBN</label><input type="text" name="isbn" id="bf-isbn" placeholder="978-623-... / QRCBN-..." class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 font-mono"></div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Ukuran Buku *</label>
                    <select name="book_size" id="bf-size-select" onchange="toggleCustomBookSize('bf-size-select', 'bf-custom-size-wrap')" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        <option value="14,8 x 21 cm (A5)">A5 (14,8 × 21 cm)</option>
                        <option value="15,5 x 23 cm (UNESCO)">UNESCO (15,5 × 23 cm)</option>
                        <option value="custom">Ukuran Custom (Tentukan Sendiri)</option>
                    </select>
                    <div id="bf-custom-size-wrap" class="hidden mt-2">
                        <input type="text" name="custom_book_size" id="bf-custom-size" maxlength="60" placeholder="Contoh: 14 × 20 cm (B6) atau 17,6 × 25 cm (B5)" class="w-full px-3.5 py-2 rounded-xl border border-gold-400 bg-ivory-50 text-xs">
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-2">
                    <div><label class="block font-bold text-navy-900 mb-1">Halaman *</label><input type="number" name="page_count" id="bf-pages" value="160" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                    <div><label class="block font-bold text-navy-900 mb-1">Tahun Terbit</label><input type="number" name="publish_year" id="bf-year" value="{{ date('Y') }}" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Jenis Kertas *</label>
                    <input type="text" name="paper_type" id="bf-paper-type" list="book-paper-presets" value="Bookpaper Premium 55gr" required placeholder="Contoh: Art Paper 150gr Full Color" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                    <datalist id="book-paper-presets">
                        <option value="Bookpaper Premium 55gr"></option>
                        <option value="Bookpaper 70gr"></option>
                        <option value="HVS 70gr"></option>
                        <option value="HVS 80gr"></option>
                        <option value="Art Paper 120gr Full Color"></option>
                        <option value="Art Paper 150gr Full Color"></option>
                        <option value="Ivory 260gr (Boardbook)"></option>
                    </datalist>
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Jenis Sampul *</label>
                    <input type="text" name="cover_type" id="bf-cover-type" list="book-cover-presets" value="Softcover Doff" required placeholder="Contoh: Hardcover Glossy" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200 bg-white">
                    <datalist id="book-cover-presets">
                        <option value="Softcover Doff"></option>
                        <option value="Softcover Glossy"></option>
                        <option value="Hardcover Doff"></option>
                        <option value="Hardcover Glossy"></option>
                        <option value="Boardbook Hardcover"></option>
                    </datalist>
                </div>
                <div class="grid grid-cols-3 gap-2">
                    <div><label class="block font-bold text-navy-900 mb-1">Harga Normal *</label><input type="number" name="price" id="bf-price" value="85000" required class="w-full px-2.5 py-2.5 rounded-xl border border-ivory-200"></div>
                    <div><label class="block font-bold text-navy-900 mb-1">Harga Promo</label><input type="number" name="discount_price" id="bf-discount" placeholder="75000" class="w-full px-2.5 py-2.5 rounded-xl border border-ivory-200"></div>
                    <div><label class="block font-bold text-navy-900 mb-1">Stok</label><input type="number" name="stock_count" id="bf-stock" value="25" class="w-full px-2.5 py-2.5 rounded-xl border border-ivory-200"></div>
                </div>
                <div class="sm:col-span-2">
                    <label class="block font-bold text-navy-900 mb-1">Upload Sampul / Mockup 3D (Biarkan kosong jika tidak ingin mengganti saat edit)</label>
                    <input type="file" name="cover_file" accept="image/*" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50">
                </div>
                <div class="sm:col-span-2">
                    <label class="block font-bold text-navy-900 mb-1">Sinopsis Buku *</label>
                    <textarea name="synopsis" id="bf-synopsis" rows="3" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></textarea>
                </div>
            </div>

            <!-- Saluran Jual Langsung saat Tambah / Edit Buku -->
            <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 space-y-3">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span class="font-bold text-navy-900 text-xs uppercase tracking-wider">Pengaturan Saluran Penjualan</span>
                    <div class="flex items-center gap-4">
                        <label class="inline-flex items-center gap-1.5 font-bold text-navy-900 cursor-pointer">
                            <input type="checkbox" name="direct_buy_available" id="bf-direct" value="1" checked class="w-4 h-4">
                            Aktifkan Pesan Langsung dari Website
                        </label>
                        <label class="inline-flex items-center gap-1.5 font-bold text-gold-600 cursor-pointer">
                            <input type="checkbox" name="is_best_seller" id="bf-best" value="1" class="w-4 h-4">
                            Best Seller
                        </label>
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div><label class="block font-bold text-slate-600 mb-1">Link Shopee (Opsional)</label><input type="url" name="shopee_url" id="bf-shopee" placeholder="https://shopee.co.id/..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
                    <div><label class="block font-bold text-slate-600 mb-1">Link Tokopedia (Opsional)</label><input type="url" name="tokopedia_url" id="bf-tokopedia" placeholder="https://tokopedia.com/..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
                    <div><label class="block font-bold text-slate-600 mb-1">Link Google Play Books (Opsional)</label><input type="url" name="google_play_url" id="bf-gplay" placeholder="https://play.google.com/store/books/..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
                    <div><label class="block font-bold text-slate-600 mb-1">Link WhatsApp Direct (Otomatis jika kosong)</label><input type="url" name="whatsapp_buy_url" id="bf-wa" placeholder="https://wa.me/628..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
                </div>
            </div>

            <div class="flex justify-end gap-2 pt-2 border-t border-ivory-100">
                <button type="button" onclick="document.getElementById('modal-book-form').classList.add('hidden')" class="px-5 py-2.5 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button type="submit" id="book-modal-submit" class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Simpan ke Katalog Publik</button>
            </div>
        </form>
    </div>
</div>

<script>
const _adminBooks = @json($booksPayload);
const _bookStoreUrl = "{{ route('admin.books.store') }}";

function openAddBookModal() {
    const form = document.getElementById('book-crud-form');
    form.action = _bookStoreUrl;
    form.reset();
    document.getElementById('book-modal-title').textContent = 'Tambah Buku Baru ke Katalog';
    document.getElementById('book-modal-submit').textContent = 'Simpan ke Katalog Publik';
    document.getElementById('bf-pub-type').value = 'ISBN';
    document.getElementById('bf-size-select').value = '14,8 x 21 cm (A5)';
    document.getElementById('bf-custom-size').value = '';
    toggleCustomBookSize('bf-size-select', 'bf-custom-size-wrap');
    document.getElementById('bf-paper-type').value = 'Bookpaper Premium 55gr';
    document.getElementById('bf-cover-type').value = 'Softcover Doff';
    document.getElementById('bf-pages').value = 160;
    document.getElementById('bf-price').value = 85000;
    document.getElementById('bf-stock').value = 25;
    document.getElementById('bf-direct').checked = true;
    document.getElementById('bf-best').checked = false;
    document.getElementById('modal-book-form').classList.remove('hidden');
}

function openEditBookModal(bookId) {
    const b = _adminBooks.find(x => String(x.id) === String(bookId));
    if (!b) return;
    const form = document.getElementById('book-crud-form');
    form.action = b.update_url;
    document.getElementById('book-modal-title').textContent = 'Edit Buku: ' + b.title;
    document.getElementById('book-modal-submit').textContent = 'Simpan Perubahan Buku';
    document.getElementById('bf-title').value = b.title || '';
    document.getElementById('bf-author').value = b.author_name || '';
    document.getElementById('bf-category').value = b.category || '';
    document.getElementById('bf-pub-type').value = b.publishing_type || 'ISBN';
    document.getElementById('bf-isbn').value = b.isbn || '';
    const sizeSel = document.getElementById('bf-size-select');
    const customInput = document.getElementById('bf-custom-size');
    const rawSize = (b.book_size || '14,8 x 21 cm (A5)').trim();
    if (rawSize === '14,8 x 21 cm (A5)' || rawSize === '14,8 x 21 cm' || rawSize.toLowerCase() === 'a5') {
        sizeSel.value = '14,8 x 21 cm (A5)';
        customInput.value = '';
    } else if (rawSize === '15,5 x 23 cm (UNESCO)' || rawSize === '15,5 x 23 cm' || rawSize.toLowerCase() === 'unesco') {
        sizeSel.value = '15,5 x 23 cm (UNESCO)';
        customInput.value = '';
    } else {
        sizeSel.value = 'custom';
        customInput.value = rawSize;
    }
    toggleCustomBookSize('bf-size-select', 'bf-custom-size-wrap');
    document.getElementById('bf-paper-type').value = b.paper_type || 'Bookpaper Premium 55gr';
    document.getElementById('bf-cover-type').value = b.cover_type || 'Softcover Doff';
    document.getElementById('bf-pages').value = b.page_count || 160;
    document.getElementById('bf-year').value = b.publish_year || new Date().getFullYear();
    document.getElementById('bf-price').value = b.price || 85000;
    document.getElementById('bf-discount').value = b.discount_price || '';
    document.getElementById('bf-stock').value = b.stock_count ?? 25;
    document.getElementById('bf-synopsis').value = b.synopsis || '';
    document.getElementById('bf-direct').checked = !!b.direct_buy_available;
    document.getElementById('bf-best').checked = !!b.is_best_seller;
    document.getElementById('bf-shopee').value = b.shopee_url || '';
    document.getElementById('bf-tokopedia').value = b.tokopedia_url || '';
    document.getElementById('bf-gplay').value = b.google_play_url || '';
    document.getElementById('bf-wa').value = b.whatsapp_buy_url || '';
    document.getElementById('modal-book-form').classList.remove('hidden');
}
</script>
