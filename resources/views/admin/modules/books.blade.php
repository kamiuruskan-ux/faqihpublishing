<div class="space-y-6">
    <!-- Form Tambah Buku Baru -->
    <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-xs">
        <h2 class="font-display text-2xl font-bold text-navy-900 mb-4">+ Tambah Buku Baru ke Katalog Publik</h2>
        <form method="POST" action="{{ route('admin.books.store') }}" enctype="multipart/form-data" class="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
            @csrf
            <div class="md:col-span-4"><label class="block font-bold text-navy-900 mb-1">Judul Buku *</label><input type="text" name="title" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-4"><label class="block font-bold text-navy-900 mb-1">Nama Penulis *</label><input type="text" name="author_name" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><label class="block font-bold text-navy-900 mb-1">Kategori *</label><input type="text" name="category" required placeholder="Hukum / Fiksi" class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><label class="block font-bold text-navy-900 mb-1">ISBN</label><input type="text" name="isbn" placeholder="978-623-..." class="w-full px-3 py-2 rounded-xl border border-ivory-200 font-mono"></div>
            <div class="md:col-span-3"><label class="block font-bold text-navy-900 mb-1">Ukuran Buku *</label><input type="text" name="book_size" value="14,8 x 21 cm (A5)" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><label class="block font-bold text-navy-900 mb-1">Halaman *</label><input type="number" name="page_count" value="160" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><label class="block font-bold text-navy-900 mb-1">Harga Normal *</label><input type="number" name="price" value="85000" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><label class="block font-bold text-navy-900 mb-1">Harga Promo</label><input type="number" name="discount_price" placeholder="75000" class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-1"><label class="block font-bold text-navy-900 mb-1">Stok</label><input type="number" name="stock_count" value="25" class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2 flex items-center gap-2 pt-4"><input type="checkbox" name="is_best_seller" value="1"> <span class="font-bold">Best Seller</span></div>
            <div class="md:col-span-4"><label class="block font-bold text-navy-900 mb-1">Upload Sampul / Mockup 3D</label><input type="file" name="cover_file" accept="image/*" class="w-full px-3 py-1.5 rounded-xl border border-ivory-200 bg-ivory-50"></div>
            <div class="md:col-span-8"><label class="block font-bold text-navy-900 mb-1">Sinopsis Buku *</label><input type="text" name="synopsis" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-12"><button class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Simpan ke Katalog Publik</button></div>
        </form>
    </div>

    <!-- Daftar Buku Katalog dengan Quick Edit & Delete -->
    <div class="bg-white rounded-3xl border border-ivory-200 shadow-xs overflow-hidden">
        <div class="p-6 border-b border-ivory-200 flex items-center justify-between">
            <h3 class="font-display text-xl font-bold text-navy-900">Data Buku Terbit ({{ $books->count() }})</h3>
            <a href="{{ route('catalog') }}" target="_blank" class="text-xs font-bold text-faqih-700 hover:underline">Buka Katalog Publik ↗</a>
        </div>
        <div class="divide-y divide-ivory-100">
            @foreach($books as $b)
                <div class="p-4 sm:px-6 flex flex-col lg:flex-row lg:items-center gap-4">
                    <form method="POST" action="{{ route('admin.books.update', $b) }}" enctype="multipart/form-data" class="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center text-xs">
                        @csrf
                        <div class="sm:col-span-3 flex items-center gap-3">
                            <img src="{{ $b->cover_image }}" alt="{{ $b->title }}" class="w-16 h-12 object-cover rounded-xl border border-ivory-200">
                            <input type="text" name="title" value="{{ $b->title }}" class="w-full px-2.5 py-1.5 rounded-lg border border-ivory-200 font-bold text-navy-900">
                        </div>
                        <div class="sm:col-span-2"><input type="text" name="author_name" value="{{ $b->author_name }}" class="w-full px-2.5 py-1.5 rounded-lg border border-ivory-200"></div>
                        <div class="sm:col-span-2"><input type="text" name="category" value="{{ $b->category }}" class="w-full px-2.5 py-1.5 rounded-lg border border-ivory-200"></div>
                        <div class="sm:col-span-2"><input type="text" name="isbn" value="{{ $b->isbn }}" class="w-full px-2.5 py-1.5 rounded-lg border border-ivory-200 font-mono"></div>
                        <div class="sm:col-span-1"><input type="number" name="price" value="{{ $b->price }}" class="w-full px-2 py-1.5 rounded-lg border border-ivory-200 font-bold"></div>
                        <div class="sm:col-span-1"><label class="flex items-center gap-1"><input type="checkbox" name="is_best_seller" value="1" @checked($b->is_best_seller)> <span>Top</span></label></div>
                        <div class="sm:col-span-1"><button class="w-full py-1.5 rounded-lg bg-navy-900 text-white font-bold hover:bg-navy-800">Simpan</button></div>
                    </form>
                    <form method="POST" action="{{ route('admin.books.delete', $b) }}" onsubmit="return confirm('Hapus buku ini dari katalog publik?')">
                        @csrf @method('DELETE')
                        <button class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold">Hapus</button>
                    </form>
                </div>
            @endforeach
        </div>
    </div>
</div>
