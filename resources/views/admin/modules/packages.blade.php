<div class="space-y-6">
    <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-xs">
        <div class="mb-5">
            <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Khusus Super Admin CMS</span>
            <h2 class="font-display text-2xl font-bold text-navy-900">Kelola Paket Penerbitan, Tarif & Aturan Revisi Sampul</h2>
            <p class="text-xs text-slate-500 mt-1">Atur harga paket, daftar benefit, serta kontrol ketat paket mana yang mengaktifkan tombol "Ajukan Permintaan Revisi Sampul" di Portal Penulis.</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
            @foreach($packages as $pkg)
                <form method="POST" action="{{ route('admin.packages.update', $pkg) }}" class="p-5 rounded-2xl bg-ivory-50 border border-ivory-200 space-y-3 text-xs flex flex-col justify-between">
                    @csrf
                    <div class="space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="px-2.5 py-0.5 rounded-full bg-navy-900 text-gold-400 font-bold text-[10px]">{{ $pkg->slug }}</span>
                            <label class="flex items-center gap-1.5 font-bold text-navy-900 cursor-pointer">
                                <input type="checkbox" name="popular" value="1" @checked($pkg->popular)> Populer
                            </label>
                        </div>
                        <div>
                            <label class="block font-bold text-navy-900 mb-1">Nama Paket</label>
                            <input type="text" name="name" value="{{ $pkg->name }}" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white font-bold">
                        </div>
                        <div>
                            <label class="block font-bold text-navy-900 mb-1">Tagline</label>
                            <input type="text" name="tagline" value="{{ $pkg->tagline }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block font-bold text-navy-900 mb-1">Harga Jual (Rp)</label>
                                <input type="number" name="price" value="{{ $pkg->price }}" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white font-bold">
                            </div>
                            <div>
                                <label class="block font-bold text-navy-900 mb-1">Harga Coret (Rp)</label>
                                <input type="number" name="original_price" value="{{ $pkg->original_price }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                            </div>
                            <div>
                                <label class="block font-bold text-navy-900 mb-1">Gratis Cetak (Eks)</label>
                                <input type="number" name="included_copies" value="{{ $pkg->included_copies }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                            </div>
                            <div>
                                <label class="block font-bold text-navy-900 mb-1">Estimasi Waktu</label>
                                <input type="text" name="turnaround_time" value="{{ $pkg->turnaround_time }}" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                            </div>
                        </div>

                        <div class="p-3 rounded-xl bg-white border border-ivory-200 space-y-2">
                            <label class="flex items-center gap-2 font-bold text-navy-900 cursor-pointer">
                                <input type="checkbox" name="allows_cover_revision" value="1" @checked($pkg->allows_cover_revision) class="w-4 h-4">
                                Aktifkan Permintaan Revisi Sampul
                            </label>
                            <div>
                                <label class="block font-bold text-slate-600 mb-1">Kuota Maksimal Revisi Sampul</label>
                                <input type="number" name="max_cover_revisions" min="0" max="99" value="{{ $pkg->max_cover_revisions }}" required class="w-full px-3 py-1.5 rounded-lg border border-ivory-200">
                            </div>
                        </div>

                        <div>
                            <label class="block font-bold text-navy-900 mb-1">Daftar Fasilitas (1 baris = 1 poin)</label>
                            <textarea name="features_text" rows="5" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">{{ implode("\n", $pkg->features ?? []) }}</textarea>
                        </div>
                    </div>

                    <div class="flex gap-2">
                        <button class="flex-1 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Simpan Paket</button>
                        <button type="button" onclick="if(confirm('Hapus paket {{ addslashes($pkg->name) }}?')) document.getElementById('del-pkg-{{ $pkg->id }}').submit();" class="px-3.5 py-2.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Hapus</button>
                    </div>
                </form>
                <form id="del-pkg-{{ $pkg->id }}" method="POST" action="{{ route('admin.packages.delete', $pkg) }}" class="hidden">@csrf @method('DELETE')</form>
            @endforeach
        </div>
    </div>

    <!-- Tambah Paket Baru -->
    <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs">
        <h3 class="font-display text-xl font-bold text-navy-900 mb-4">+ Tambah Paket Penerbitan Baru</h3>
        <form method="POST" action="{{ route('admin.packages.store') }}" class="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
            @csrf
            <div class="md:col-span-4"><label class="block font-bold mb-1">Nama Paket *</label><input type="text" name="name" required placeholder="Paket Book Chapter Institusi" class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-4"><label class="block font-bold mb-1">Tagline *</label><input type="text" name="tagline" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Harga (Rp) *</label><input type="number" name="price" value="2250000" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Gratis Eks *</label><input type="number" name="included_copies" value="10" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-3"><label class="block font-bold mb-1">Durasi *</label><input type="text" name="turnaround_time" value="14 Hari Kerja" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-4"><label class="block font-bold mb-1">Skema Royalti *</label><input type="text" name="royalty_percentage" value="100% Mandiri / 85% Marketplace" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-3 flex items-center gap-2 pt-4"><input type="checkbox" name="allows_cover_revision" value="1" checked> <span class="font-bold">Izinkan Revisi Sampul</span></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Kuota Revisi *</label><input type="number" name="max_cover_revisions" value="3" required class="w-full px-3 py-2 rounded-xl border border-ivory-200"></div>
            <div class="md:col-span-12"><label class="block font-bold mb-1">Daftar Benefit (per baris) *</label><textarea name="features_text" rows="2" required class="w-full px-3 py-2 rounded-xl border border-ivory-200" placeholder="ISBN Resmi Perpusnas RI&#10;3 Konsep Desain Sampul"></textarea></div>
            <div class="md:col-span-12"><button class="px-6 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold">Tambahkan Paket</button></div>
        </form>
    </div>
</div>
