<div class="space-y-6">
    <!-- Ringkasan Keuangan -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-ivory-200">
            <span class="text-[11px] font-bold uppercase text-slate-400">Total Omzet Penjualan</span>
            <div class="font-display text-2xl font-bold text-navy-900 mt-1">Rp {{ number_format($stats['total_gross_revenue'], 0, ',', '.') }}</div>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-ivory-200">
            <span class="text-[11px] font-bold uppercase text-emerald-700">Laba Bersih Penerbit</span>
            <div class="font-display text-2xl font-bold text-emerald-700 mt-1">Rp {{ number_format($stats['total_net_profit'], 0, ',', '.') }}</div>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-ivory-200">
            <span class="text-[11px] font-bold uppercase text-amber-700">Royalti Menunggu Transfer</span>
            <div class="font-display text-2xl font-bold text-amber-700 mt-1">Rp {{ number_format($stats['total_royalty_pending'], 0, ',', '.') }}</div>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-ivory-200">
            <span class="text-[11px] font-bold uppercase text-faqih-700">Royalti Lunas Ditransfer</span>
            <div class="font-display text-2xl font-bold text-faqih-700 mt-1">Rp {{ number_format($stats['total_royalty_paid'], 0, ',', '.') }}</div>
        </div>
    </div>

    <!-- 1. Verifikasi Pembayaran Paket & Order Cetak Penulis -->
    <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4">
        <div class="flex items-center justify-between">
            <div>
                <h2 class="font-display text-2xl font-bold text-navy-900">1. Verifikasi Pembayaran Paket & Order Cetak</h2>
                <p class="text-xs text-slate-500">Periksa bukti transfer biaya paket penerbitan dan pesanan cetak eksemplar tambahan penulis.</p>
            </div>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
                <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                    <tr>
                        <th class="px-4 py-3">Proyek & Penulis</th>
                        <th class="px-4 py-3">Biaya Paket</th>
                        <th class="px-4 py-3">Order Cetak Penulis</th>
                        <th class="px-4 py-3 text-right">Aksi Verifikasi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @foreach($projects as $proj)
                        <tr>
                            <td class="px-4 py-3">
                                <div class="font-bold text-navy-900">{{ $proj->title }}</div>
                                <div class="text-slate-500">{{ $proj->author_name }} • {{ $proj->displayProjectNumber() }}</div>
                            </td>
                            <td class="px-4 py-3">
                                <div class="font-bold">Rp {{ number_format($proj->publishing_fee_amount ?: ($proj->package?->price ?? 0), 0, ',', '.') }}</div>
                                <span class="inline-block mt-1 px-2 py-0.5 rounded-full font-bold {{ $proj->publishing_fee_status === 'Verified' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">{{ $proj->publishing_fee_status }}</span>
                                @if($proj->publishing_fee_receipt_path)
                                    <a href="{{ route('asset.project', [$proj, 'fee_receipt']) }}" target="_blank" class="ml-1 text-faqih-700 underline font-bold">Bukti ↗</a>
                                @endif
                            </td>
                            <td class="px-4 py-3">
                                @if($proj->author_print_order_copies > 0)
                                    <div class="font-bold">{{ $proj->author_print_order_copies }} eks (Rp {{ number_format($proj->author_print_order_total, 0, ',', '.') }})</div>
                                    <span class="inline-block mt-1 px-2 py-0.5 rounded-full font-bold bg-ivory-100 text-navy-900">{{ $proj->author_print_order_status }}</span>
                                    @if($proj->author_print_order_receipt_path)
                                        <a href="{{ route('asset.project', [$proj, 'print_receipt']) }}" target="_blank" class="ml-1 text-faqih-700 underline font-bold">Bukti ↗</a>
                                    @endif
                                @else
                                    <span class="text-slate-400">Belum ada order cetak</span>
                                @endif
                            </td>
                            <td class="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                                @if($proj->publishing_fee_status !== 'Verified')
                                    <form method="POST" action="{{ route('admin.project.verify-payment', $proj) }}" class="inline">
                                        @csrf <input type="hidden" name="kind" value="fee">
                                        <button class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">✓ Verifikasi Paket</button>
                                    </form>
                                @endif
                                @if($proj->author_print_order_copies > 0 && !in_array($proj->author_print_order_status, ['Paid','Printing','Shipped'], true))
                                    <form method="POST" action="{{ route('admin.project.verify-payment', $proj) }}" class="inline">
                                        @csrf <input type="hidden" name="kind" value="print">
                                        <button class="px-3 py-1.5 rounded-lg bg-gold-500 text-navy-950 font-bold">✓ Verifikasi Cetak</button>
                                    </form>
                                @endif
                                <a href="{{ route('portal.invoice', $proj->slug) }}" target="_blank" class="inline-block px-3 py-1.5 rounded-lg border border-ivory-200 text-navy-900 font-bold hover:bg-ivory-100">Invoice</a>
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>

    <!-- 2. Catat Penjualan & Royalti Penulis -->
    <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
                <h2 class="font-display text-2xl font-bold text-navy-900">2. Buku Besar Penjualan & Royalti Penulis</h2>
                <p class="text-xs text-slate-500">Catat penjualan lintas kanal (Shopee, Tokopedia, Website, Direct) dan kelola pencairan royalti penulis.</p>
            </div>
            <a href="{{ route('admin.export.royalties.csv') }}" class="px-4 py-2 rounded-xl border border-ivory-200 bg-ivory-50 hover:bg-ivory-100 text-navy-900 text-xs font-bold">⬇ Unduh Spreadsheet CSV</a>
        </div>

        <form method="POST" action="{{ route('admin.royalties.store') }}" class="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs p-4 rounded-2xl bg-ivory-50 border border-ivory-200">
            @csrf
            <div class="md:col-span-3"><label class="block font-bold mb-1">Judul Buku *</label><input type="text" name="book_title" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-3"><label class="block font-bold mb-1">Nama Penulis *</label><input type="text" name="author_name" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Email Penulis</label><input type="email" name="author_email" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Kanal *</label><select name="channel" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"><option>Shopee</option><option>Tokopedia</option><option>Website</option><option>Direct</option><option>Google Play</option></select></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Terjual (Eks) *</label><input type="number" name="copies_sold" min="1" value="10" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-3"><label class="block font-bold mb-1">Harga Jual / Eks *</label><input type="number" name="unit_price" min="1000" value="75000" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Royalti (%) *</label><input type="number" name="royalty_percent" min="1" max="100" value="15" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-5"><label class="block font-bold mb-1">Rekening Tujuan Penulis</label><input type="text" name="bank_account_details" placeholder="BRI / BCA a.n. Penulis" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-2 flex items-end"><button class="w-full py-2 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">+ Catat Royalti</button></div>
        </form>

        <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
                <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                    <tr>
                        <th class="px-4 py-3">Buku & Penulis</th>
                        <th class="px-4 py-3">Kanal</th>
                        <th class="px-4 py-3">Qty</th>
                        <th class="px-4 py-3">Omzet</th>
                        <th class="px-4 py-3">Royalti Penulis</th>
                        <th class="px-4 py-3">Status</th>
                        <th class="px-4 py-3 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @forelse($royalties as $r)
                        <tr>
                            <td class="px-4 py-3"><div class="font-bold text-navy-900">{{ $r->book_title }}</div><div class="text-slate-500">{{ $r->author_name }} {{ $r->bank_account_details ? '• ' . $r->bank_account_details : '' }}</div></td>
                            <td class="px-4 py-3">{{ $r->channel }}</td>
                            <td class="px-4 py-3 font-bold">{{ $r->copies_sold }} eks</td>
                            <td class="px-4 py-3">Rp {{ number_format($r->gross_revenue, 0, ',', '.') }}</td>
                            <td class="px-4 py-3 font-bold text-emerald-700">Rp {{ number_format($r->author_royalty_amount, 0, ',', '.') }}</td>
                            <td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full font-bold {{ $r->payout_status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">{{ $r->payout_status }}</span></td>
                            <td class="px-4 py-3 text-right">
                                @if($r->payout_status !== 'Paid')
                                    <form method="POST" action="{{ route('admin.royalties.paid', $r) }}" class="inline">
                                        @csrf <button class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold">Tandai Lunas</button>
                                    </form>
                                @else
                                    <span class="text-slate-400">{{ $r->payout_date }}</span>
                                @endif
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="7" class="py-8 text-center text-slate-400">Belum ada data penjualan.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    <!-- 3. Pembuat Invoice Manual & Riwayat Invoice -->
    <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-5">
        <div>
            <h2 class="font-display text-2xl font-bold text-navy-900">3. Penerbitan Invoice Resmi & Riwayat Tagihan</h2>
            <p class="text-xs text-slate-500">Terbitkan invoice resmi CV. Faqih Karya Publishing untuk layanan penerbitan, cetak ulang, maupun konsultasi khusus.</p>
        </div>

        <form method="POST" action="{{ route('admin.invoices.store') }}" class="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs p-4 rounded-2xl bg-ivory-50 border border-ivory-200">
            @csrf
            <div class="md:col-span-3"><label class="block font-bold mb-1">Nama Klien / Penulis *</label><input type="text" name="customer_name" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-3"><label class="block font-bold mb-1">Email Klien</label><input type="email" name="customer_email" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">No. WA</label><input type="text" name="customer_phone" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Jenis Tagihan</label><select name="payment_type" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"><option value="PUBLISHING_FEE">Biaya Paket</option><option value="AUTHOR_PRINT_ORDER">Order Cetak</option><option value="STORE_ORDER">Pembelian Buku</option><option value="CUSTOM_SERVICE">Layanan Khusus</option></select></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Status</label><select name="payment_status" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"><option value="PENDING">PENDING</option><option value="LUNAS">LUNAS</option></select></div>
            <div class="md:col-span-5"><label class="block font-bold mb-1">Deskripsi Item Layanan *</label><input type="text" name="item_description" required placeholder="Contoh: Paket Reguler + Tambahan 20 Eks" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Qty *</label><input type="number" name="item_qty" value="1" min="1" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-2"><label class="block font-bold mb-1">Harga Satuan *</label><input type="number" name="item_price" value="1850000" min="1000" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-1"><label class="block font-bold mb-1">Diskon</label><input type="number" name="discount" value="0" min="0" class="w-full px-2 py-2 rounded-xl border border-ivory-200 bg-white"></div>
            <div class="md:col-span-2 flex items-end"><button class="w-full py-2 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold">+ Buat Invoice</button></div>
        </form>

        <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
                <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                    <tr>
                        <th class="px-4 py-3">No. Invoice & Tanggal</th>
                        <th class="px-4 py-3">Klien</th>
                        <th class="px-4 py-3">Total Tagihan</th>
                        <th class="px-4 py-3">Status</th>
                        <th class="px-4 py-3 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @forelse($invoices as $inv)
                        <tr>
                            <td class="px-4 py-3"><div class="font-mono font-bold text-navy-900">{{ $inv->invoice_number }}</div><div class="text-slate-500">{{ $inv->invoice_date }}</div></td>
                            <td class="px-4 py-3"><div class="font-bold">{{ $inv->customer_name }}</div><div class="text-slate-500">{{ $inv->book_title ?: $inv->payment_type }}</div></td>
                            <td class="px-4 py-3 font-bold text-navy-900">Rp {{ number_format($inv->total_amount, 0, ',', '.') }}</td>
                            <td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full font-bold {{ in_array($inv->payment_status, ['LUNAS','VERIFIED'], true) ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">{{ $inv->payment_status }}</span></td>
                            <td class="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                                @if(!in_array($inv->payment_status, ['LUNAS','VERIFIED'], true))
                                    <form method="POST" action="{{ route('admin.invoices.paid', $inv) }}" class="inline">
                                        @csrf <button class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold">✓ Lunas</button>
                                    </form>
                                @endif
                                <a href="{{ route('admin.invoices.print', $inv) }}" target="_blank" class="inline-block px-3 py-1 rounded-lg bg-navy-900 text-white font-bold">🖨 Cetak</a>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada invoice manual.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</div>
