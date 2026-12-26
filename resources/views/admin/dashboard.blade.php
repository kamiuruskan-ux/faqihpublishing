@extends('layouts.app')
@section('title', 'Panel Redaksi — Faqih Publishing')

@section('content')
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <p class="text-xs font-bold uppercase tracking-widest text-gold-600">Manajemen Penerbitan CV. Faqih Karya Publishing</p>
            <h1 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Panel Redaksi & Produksi</h1>
        </div>
        <div class="flex items-center gap-3">
            <a href="{{ route('portal.index') }}" class="px-4 py-2.5 rounded-xl border border-ivory-200 bg-white text-navy-900 text-xs font-bold hover:bg-ivory-100">Lihat Portal Penulis</a>
            <a href="{{ route('kirim-naskah') }}" class="px-5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800">+ Daftarkan Naskah Baru</a>
        </div>
    </div>

    <!-- KPI Ringkasan -->
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div class="bg-white rounded-2xl p-4 border border-ivory-200">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Proyek</div>
            <div class="font-display text-3xl font-bold text-navy-900 mt-1">{{ $stats['total_projects'] }}</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-ivory-200">
            <div class="text-[11px] font-bold uppercase text-amber-600">Tahap Sampul/Layout</div>
            <div class="font-display text-3xl font-bold text-amber-600 mt-1">{{ $stats['waiting_cover'] }}</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-ivory-200">
            <div class="text-[11px] font-bold uppercase text-faqih-700">Pengajuan ISBN</div>
            <div class="font-display text-3xl font-bold text-faqih-700 mt-1">{{ $stats['ready_isbn'] }}</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-ivory-200">
            <div class="text-[11px] font-bold uppercase text-emerald-700">Siap Cetak / Terbit</div>
            <div class="font-display text-3xl font-bold text-emerald-700 mt-1">{{ $stats['ready_print'] }}</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-ivory-200">
            <div class="text-[11px] font-bold uppercase text-slate-400">Katalog Buku</div>
            <div class="font-display text-3xl font-bold text-navy-900 mt-1">{{ $stats['books'] }}</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-ivory-200">
            <div class="text-[11px] font-bold uppercase text-rose-600">Royalti Pending</div>
            <div class="font-display text-xl font-bold text-rose-700 mt-2">Rp {{ number_format($stats['total_royalty_pending'], 0, ',', '.') }}</div>
        </div>
    </div>

    <!-- Navigasi 4 Tab Panel Redaksi -->
    <div class="flex flex-wrap gap-2 border-b border-ivory-200 pb-3">
        <button type="button" onclick="switchAdminTab('proyek', this)" class="admin-tab-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-navy-900 text-white transition" data-tab="proyek">1. Monitoring Naskah & Produksi</button>
        <button type="button" onclick="switchAdminTab('katalog', this)" class="admin-tab-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-white border border-ivory-200 text-slate-600 hover:bg-ivory-100 transition" data-tab="katalog">2. Manajemen Katalog Buku ({{ $books->count() }})</button>
        <button type="button" onclick="switchAdminTab('royalti', this)" class="admin-tab-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-white border border-ivory-200 text-slate-600 hover:bg-ivory-100 transition" data-tab="royalti">3. Keuangan & Royalti Penulis</button>
        <button type="button" onclick="switchAdminTab('pengaturan', this)" class="admin-tab-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-white border border-ivory-200 text-slate-600 hover:bg-ivory-100 transition" data-tab="pengaturan">4. Aturan Paket & Migrasi Firebase</button>
    </div>

    <!-- TAB 1: MONITORING NASKAH & PRODUKSI -->
    <div id="tab-proyek" class="admin-tab-panel bg-white rounded-3xl border border-ivory-200 shadow-sm overflow-hidden">
        <div class="p-6 border-b border-ivory-200 flex items-center justify-between">
            <div>
                <h2 class="font-display text-2xl font-bold text-navy-900">Antrean & Produksi Naskah</h2>
                <p class="text-xs text-slate-500 mt-0.5">Kelola desain sampul, revisi, tata letak isi, pracetak, berkas ISBN Perpusnas, dan verifikasi pembayaran.</p>
            </div>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
                <thead class="bg-ivory-50 text-xs uppercase text-slate-500 border-b border-ivory-200">
                    <tr>
                        <th class="px-6 py-3.5">Judul Naskah & Penulis</th>
                        <th class="px-4 py-3.5">Paket & Ukuran</th>
                        <th class="px-4 py-3.5">Status Produksi</th>
                        <th class="px-4 py-3.5">Pembayaran</th>
                        <th class="px-4 py-3.5">ISBN / QRCBN</th>
                        <th class="px-6 py-3.5 text-right">Aksi Redaksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @forelse($projects as $proj)
                        <tr class="hover:bg-ivory-50/60">
                            <td class="px-6 py-4">
                                <div class="font-bold text-navy-900">{{ $proj->title }}</div>
                                <div class="text-xs text-slate-500">{{ $proj->author_name }} • {{ $proj->author_email }}</div>
                                @if($proj->status === 'REVISI_COVER')
                                    <span class="inline-block mt-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">⚠ Ada Permintaan Revisi Sampul</span>
                                @endif
                            </td>
                            <td class="px-4 py-4 text-xs">
                                <div class="font-semibold text-navy-900">{{ $proj->package?->name ?? 'Reguler' }}</div>
                                <div class="text-slate-500">{{ $proj->book_size === 'unesco' ? 'UNESCO' : 'A5' }} • {{ $proj->proposals->count() }} opsi cover</div>
                            </td>
                            <td class="px-4 py-4">
                                <span class="px-3 py-1 rounded-full text-xs font-bold bg-faqih-500/15 text-faqih-700">{{ $proj->statusLabel() }}</span>
                            </td>
                            <td class="px-4 py-4 text-xs">
                                <span class="px-2.5 py-1 rounded-full font-bold {{ $proj->publishing_fee_status === 'Verified' ? 'bg-emerald-100 text-emerald-800' : ($proj->publishing_fee_status === 'PendingVerification' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600') }}">
                                    {{ $proj->publishing_fee_status }}
                                </span>
                            </td>
                            <td class="px-4 py-4 text-xs font-mono font-semibold text-slate-700">
                                {{ $proj->isbn_code ?: 'Belum terbit' }}
                            </td>
                            <td class="px-6 py-4 text-right whitespace-nowrap space-x-2">
                                <a href="{{ route('admin.project.show', $proj) }}" class="inline-block px-4 py-2 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition">Kelola Produksi →</a>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="6" class="px-6 py-12 text-center text-slate-400">Belum ada proyek naskah masuk.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    <!-- TAB 2: MANAJEMEN KATALOG BUKU -->
    <div id="tab-katalog" class="admin-tab-panel hidden space-y-6">
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
            <h2 class="font-display text-2xl font-bold text-navy-900 mb-4">Tambah Buku ke Katalog Publik</h2>
            <form method="POST" action="{{ route('admin.books.store') }}" enctype="multipart/form-data" class="grid grid-cols-1 md:grid-cols-12 gap-4">
                @csrf
                <div class="md:col-span-5">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Judul Buku *</label>
                    <input type="text" name="title" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-4">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Nama Penulis *</label>
                    <input type="text" name="author_name" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-3">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Kategori *</label>
                    <input type="text" name="category" required placeholder="Hukum / Fiksi / Pendidikan" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-3">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Nomor ISBN</label>
                    <input type="text" name="isbn" placeholder="978-623-..." class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-3">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Ukuran Buku *</label>
                    <input type="text" name="book_size" value="14,8 x 21 cm (A5)" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-2">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Halaman *</label>
                    <input type="number" name="page_count" value="160" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-2">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Harga Normal *</label>
                    <input type="number" name="price" value="85000" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-2">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Harga Promo</label>
                    <input type="number" name="discount_price" placeholder="75000" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-4">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Gambar Sampul / Mockup 3D</label>
                    <input type="file" name="cover_file" accept="image/*" class="w-full px-3 py-2 rounded-xl border border-ivory-200 text-xs bg-ivory-50">
                </div>
                <div class="md:col-span-4">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Link Shopee (Opsional)</label>
                    <input type="url" name="shopee_url" placeholder="https://shopee.co.id/..." class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-4">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Link Tokopedia (Opsional)</label>
                    <input type="url" name="tokopedia_url" placeholder="https://tokopedia.com/..." class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-12">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Sinopsis Buku *</label>
                    <textarea name="synopsis" rows="2" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm"></textarea>
                </div>
                <div class="md:col-span-12">
                    <button class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold">Simpan ke Katalog Publik</button>
                </div>
            </form>
        </div>

        <div class="bg-white rounded-3xl border border-ivory-200 shadow-sm overflow-hidden">
            <div class="p-6 border-b border-ivory-200">
                <h3 class="font-display text-xl font-bold text-navy-900">Daftar Buku Terpublikasi ({{ $books->count() }})</h3>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="bg-ivory-50 text-xs uppercase text-slate-500 border-b border-ivory-200">
                        <tr>
                            <th class="px-6 py-3">Buku</th>
                            <th class="px-4 py-3">Kategori</th>
                            <th class="px-4 py-3">ISBN</th>
                            <th class="px-4 py-3">Harga</th>
                            <th class="px-6 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-ivory-100">
                        @foreach($books as $b)
                            <tr>
                                <td class="px-6 py-3 flex items-center gap-3">
                                    <img src="{{ $b->cover_image }}" alt="{{ $b->title }}" class="w-16 h-12 object-cover rounded-lg border border-ivory-200">
                                    <div>
                                        <a href="{{ route('book.detail', $b->slug) }}" target="_blank" class="font-bold text-navy-900 hover:text-gold-600">{{ $b->title }}</a>
                                        <div class="text-xs text-slate-500">{{ $b->author_name }}</div>
                                    </div>
                                </td>
                                <td class="px-4 py-3 text-xs font-semibold">{{ $b->category }}</td>
                                <td class="px-4 py-3 text-xs font-mono">{{ $b->isbn }}</td>
                                <td class="px-4 py-3 text-xs font-bold">Rp {{ number_format($b->discount_price ?? $b->price, 0, ',', '.') }}</td>
                                <td class="px-6 py-3 text-right">
                                    <form method="POST" action="{{ route('admin.books.delete', $b) }}" onsubmit="return confirm('Hapus buku ini dari katalog publik?')" class="inline">
                                        @csrf @method('DELETE')
                                        <button class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold">Hapus</button>
                                    </form>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- TAB 3: KEUANGAN & ROYALTI PENULIS -->
    <div id="tab-royalti" class="admin-tab-panel hidden space-y-6">
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
            <h2 class="font-display text-2xl font-bold text-navy-900 mb-4">Catat Penjualan & Hitung Royalti Penulis</h2>
            <form method="POST" action="{{ route('admin.royalties.store') }}" class="grid grid-cols-1 md:grid-cols-12 gap-4">
                @csrf
                <div class="md:col-span-4">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Judul Buku *</label>
                    <input type="text" name="book_title" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-3">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Nama Penulis *</label>
                    <input type="text" name="author_name" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-3">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Email Akun Penulis</label>
                    <input type="email" name="author_email" placeholder="penulis@faqihpublishing.com" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-2">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Kanal *</label>
                    <select name="channel" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                        <option>Shopee</option>
                        <option>Tokopedia</option>
                        <option>Website</option>
                        <option>Direct</option>
                        <option>Gramedia</option>
                    </select>
                </div>
                <div class="md:col-span-2">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Terjual (Eks) *</label>
                    <input type="number" name="copies_sold" min="1" value="10" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-3">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Harga Jual / Eks *</label>
                    <input type="number" name="unit_price" min="1000" value="75000" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-2">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Royalti (%) *</label>
                    <input type="number" name="royalty_percent" min="1" max="100" value="15" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-5">
                    <label class="block text-xs font-bold text-navy-900 mb-1">Rekening Tujuan Penulis</label>
                    <input type="text" name="bank_account_details" placeholder="BRI 0112-... a.n. Nama Penulis" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 text-sm">
                </div>
                <div class="md:col-span-12">
                    <button class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold">Simpan Catatan Royalti</button>
                </div>
            </form>
        </div>

        <div class="bg-white rounded-3xl border border-ivory-200 shadow-sm overflow-hidden">
            <div class="p-6 border-b border-ivory-200 flex items-center justify-between">
                <h3 class="font-display text-xl font-bold text-navy-900">Riwayat Penjualan & Pencairan Royalti</h3>
                <span class="text-xs font-bold text-navy-900">Total Omzet Tercatat: Rp {{ number_format($stats['total_gross_revenue'], 0, ',', '.') }}</span>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="bg-ivory-50 text-xs uppercase text-slate-500 border-b border-ivory-200">
                        <tr>
                            <th class="px-6 py-3">Buku & Penulis</th>
                            <th class="px-4 py-3">Kanal</th>
                            <th class="px-4 py-3">Qty</th>
                            <th class="px-4 py-3">Omzet</th>
                            <th class="px-4 py-3">Royalti Penulis</th>
                            <th class="px-4 py-3">Status</th>
                            <th class="px-6 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-ivory-100">
                        @forelse($royalties as $r)
                            <tr>
                                <td class="px-6 py-3">
                                    <div class="font-bold text-navy-900">{{ $r->book_title }}</div>
                                    <div class="text-xs text-slate-500">{{ $r->author_name }} {{ $r->bank_account_details ? '• ' . $r->bank_account_details : '' }}</div>
                                </td>
                                <td class="px-4 py-3 text-xs">{{ $r->channel }}</td>
                                <td class="px-4 py-3 text-xs font-bold">{{ $r->copies_sold }} eks</td>
                                <td class="px-4 py-3 text-xs">Rp {{ number_format($r->gross_revenue, 0, ',', '.') }}</td>
                                <td class="px-4 py-3 text-xs font-bold text-emerald-700">Rp {{ number_format($r->author_royalty_amount, 0, ',', '.') }}</td>
                                <td class="px-4 py-3">
                                    <span class="px-2.5 py-1 rounded-full text-xs font-bold {{ $r->payout_status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">
                                        {{ $r->payout_status }}
                                    </span>
                                </td>
                                <td class="px-6 py-3 text-right">
                                    @if($r->payout_status !== 'Paid')
                                        <form method="POST" action="{{ route('admin.royalties.paid', $r) }}" class="inline">
                                            @csrf
                                            <button class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Tandai Lunas</button>
                                        </form>
                                    @else
                                        <span class="text-xs text-slate-400">{{ $r->payout_date }}</span>
                                    @endif
                                </td>
                            </tr>
                        @empty
                            <tr><td colspan="7" class="px-6 py-10 text-center text-slate-400">Belum ada data penjualan.</td></tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- TAB 4: PENGATURAN PAKET & MIGRASI FIREBASE -->
    <div id="tab-pengaturan" class="admin-tab-panel hidden space-y-6">
        <!-- Aturan Revisi Cover per Paket -->
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
            <h2 class="font-display text-2xl font-bold text-navy-900 mb-1">Pengaturan Paket & Hak Revisi Sampul</h2>
            <p class="text-xs text-slate-500 mb-5">Atur paket mana yang mengaktifkan tombol "Ajukan Permintaan Revisi Sampul" di Portal Penulis serta kuota maksimalnya.</p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                @foreach($packages as $pkg)
                    <form method="POST" action="{{ route('admin.packages.update', $pkg) }}" class="p-5 rounded-2xl bg-ivory-50 border border-ivory-200 space-y-4">
                        @csrf
                        <div>
                            <div class="font-display text-xl font-bold text-navy-900">{{ $pkg->name }}</div>
                            <div class="text-xs text-slate-500">{{ $pkg->subtitle }}</div>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-navy-900 mb-1">Harga Paket (Rp)</label>
                            <input type="number" name="price" value="{{ $pkg->price }}" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-sm font-bold">
                        </div>
                        <label class="flex items-center gap-2.5 text-xs font-bold text-navy-900 cursor-pointer">
                            <input type="checkbox" name="allows_cover_revision" value="1" @checked($pkg->allows_cover_revision) class="w-4 h-4 rounded">
                            Aktifkan Permintaan Revisi Sampul
                        </label>
                        <div>
                            <label class="block text-xs font-bold text-navy-900 mb-1">Maksimal Kuota Revisi Sampul</label>
                            <input type="number" name="max_cover_revisions" min="0" max="99" value="{{ $pkg->max_cover_revisions }}" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-sm">
                        </div>
                        <button class="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold">Simpan Aturan Paket</button>
                    </form>
                @endforeach
            </div>
        </div>

        <!-- Migrasi Data dari Firebase Website Lama -->
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-sm">
            <div class="mb-5">
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Sinkronisasi Database Lama</span>
                <h2 class="font-display text-2xl font-bold text-navy-900">Migrasi Utuh Data Firebase ke Laravel</h2>
                <p class="text-xs text-slate-600 mt-1">Pindahkan seluruh Katalog Buku, Proyek Naskah, Riwayat Chat Penulis, Log Status, Paket, Artikel, Royalti, dan Pengaturan CMS dari Firebase lama secara <strong>idempoten</strong> (aman dijalankan berulang tanpa duplikasi data).</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Mode 1: Upload JSON Backup -->
                <form method="POST" action="{{ route('admin.firebase.migrate') }}" enctype="multipart/form-data" class="p-6 rounded-2xl bg-ivory-50 border border-ivory-200 space-y-4">
                    @csrf
                    <input type="hidden" name="mode" value="file">
                    <div>
                        <span class="px-2.5 py-1 rounded-full bg-navy-900 text-white text-[10px] font-bold uppercase">Opsi 1 — Disarankan</span>
                        <h3 class="font-display text-lg font-bold text-navy-900 mt-2">Impor dari Berkas JSON Backup Firebase</h3>
                        <p class="text-xs text-slate-600 mt-1">Unggah file <code>server_storage.json</code> atau hasil ekspor JSON koleksi Firestore dari website lama Anda.</p>
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-navy-900 mb-1">Pilih File JSON (.json)</label>
                        <input type="file" name="backup_json" required accept=".json,.txt" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs">
                    </div>
                    <button class="w-full py-3 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-extrabold transition">Jalankan Migrasi dari JSON</button>
                </form>

                <!-- Mode 2: Live Firestore REST API -->
                <form method="POST" action="{{ route('admin.firebase.migrate') }}" class="p-6 rounded-2xl bg-ivory-50 border border-ivory-200 space-y-4">
                    @csrf
                    <input type="hidden" name="mode" value="live">
                    <div>
                        <span class="px-2.5 py-1 rounded-full bg-gold-500 text-navy-950 text-[10px] font-bold uppercase">Opsi 2 — Cloud Langsung</span>
                        <h3 class="font-display text-lg font-bold text-navy-900 mt-2">Tarik Langsung dari Cloud Firestore</h3>
                        <p class="text-xs text-slate-600 mt-1">Menghubungkan langsung ke Cloud Firestore proyek lama Faqih Publishing via REST API.</p>
                    </div>
                    <div class="grid grid-cols-1 gap-3">
                        <div>
                            <label class="block text-xs font-bold text-navy-900 mb-1">Firebase Project ID</label>
                            <input type="text" name="project_id" value="sigma-tempest-kg02f" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs font-mono">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-navy-900 mb-1">Firestore Database ID</label>
                            <input type="text" name="database_id" value="ai-studio-faqihpublishingp-eeb33e45-fd95-43ee-8091-ea6819ee80a8" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white text-xs font-mono">
                        </div>
                    </div>
                    <button class="w-full py-3 rounded-xl bg-faqih-600 hover:bg-faqih-700 text-white text-xs font-extrabold transition">Sinkronisasi Langsung dari Firestore</button>
                </form>
            </div>

            <div class="mt-4 p-4 rounded-xl bg-slate-900 text-slate-200 text-xs font-mono">
                Perintah Terminal CLI: php artisan faqih:migrate-firebase --file=path/ke/server_storage.json &nbsp;|&nbsp; atau &nbsp;|&nbsp; php artisan faqih:migrate-firebase --live
            </div>
        </div>
    </div>
</section>

<script>
function switchAdminTab(tabName, btn) {
    document.querySelectorAll('.admin-tab-panel').forEach(p => p.classList.add('hidden'));
    const target = document.getElementById('tab-' + tabName);
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('.admin-tab-btn').forEach(b => {
        b.classList.remove('bg-navy-900', 'text-white');
        b.classList.add('bg-white', 'border', 'border-ivory-200', 'text-slate-600');
    });
    if (btn) {
        btn.classList.remove('bg-white', 'border', 'border-ivory-200', 'text-slate-600');
        btn.classList.add('bg-navy-900', 'text-white');
    }
    history.replaceState(null, '', '#' + tabName);
}

window.addEventListener('DOMContentLoaded', () => {
    const hash = window.location.hash.replace('#', '');
    if (hash) {
        const btn = document.querySelector('.admin-tab-btn[data-tab="' + hash + '"]');
        if (btn) switchAdminTab(hash, btn);
    }
});
</script>
@endsection
