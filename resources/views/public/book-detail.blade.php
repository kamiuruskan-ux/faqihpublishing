@extends('layouts.app')
@section('title', $book->title . ' — ' . ($cms['brandName'] ?? 'Faqih Publishing'))
@section('meta_description', $book->title . ' oleh ' . $book->author_name . '. ' . \Illuminate\Support\Str::limit(strip_tags((string) $book->synopsis), 140))
@section('og_type', 'book')
@section('og_image', str_starts_with((string) $book->cover_image, 'http') ? $book->cover_image : url($book->cover_image))

@section('content')
@php
    $effectivePrice = $book->effectivePrice();
    $showStrikePrice = ($book->is_preorder && $book->preorder_price && $book->preorder_price < $book->price)
        || (!$book->is_preorder && $book->discount_price && $book->discount_price < $book->price);
    $bankAccounts = $cms['officialBankAccounts'] ?? [];
@endphp

<section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
    <div>
        <a href="{{ route('catalog') }}" class="text-sm font-semibold text-slate-500 hover:text-navy-900">← Kembali ke Katalog</a>
        <div class="mt-6 grid grid-cols-1 md:grid-cols-12 gap-10 bg-white rounded-3xl p-8 border border-ivory-200 shadow-sm">
            <div class="md:col-span-6">
                <img src="{{ $book->cover_image }}" alt="{{ $book->title }}" class="w-full rounded-2xl shadow-lg object-cover">
            </div>
            <div class="md:col-span-6 flex flex-col justify-between">
                <div>
                    <div class="flex items-center gap-2 flex-wrap mb-3">
                        <span class="inline-block px-3 py-1 rounded-full bg-gold-500/15 text-gold-600 text-xs font-bold">{{ $book->category }}</span>
                        @if($book->is_preorder)
                            <span class="inline-block px-3 py-1 rounded-full bg-amber-500 text-navy-950 text-xs font-extrabold uppercase tracking-wider">Open Pre-Order</span>
                        @endif
                        @if($book->is_best_seller)
                            <span class="inline-block px-3 py-1 rounded-full bg-navy-900 text-gold-400 text-xs font-bold">Best Seller</span>
                        @endif
                    </div>
                    <h1 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">{{ $book->title }}</h1>
                    <p class="text-slate-600 font-semibold mt-2">Penulis: {{ $book->author_name }}</p>

                    <div class="mt-5 flex flex-wrap items-baseline gap-3">
                        <span class="font-display text-3xl font-extrabold text-navy-900">Rp {{ number_format($effectivePrice, 0, ',', '.') }}</span>
                        @if($showStrikePrice)
                            <span class="text-sm line-through text-slate-400">Harga Normal: Rp {{ number_format($book->price, 0, ',', '.') }}</span>
                            <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                                Hemat Rp {{ number_format($book->price - $effectivePrice, 0, ',', '.') }}
                            </span>
                        @endif
                    </div>

                    @if($book->is_preorder)
                        <div class="mt-4 rounded-2xl border border-amber-300 bg-amber-50/80 p-4 text-xs space-y-1">
                            <div class="font-extrabold text-amber-900 uppercase tracking-wider">Informasi Pre-Order</div>
                            <p class="text-amber-900/90 leading-relaxed">
                                {{ $book->preorder_note ?: 'Buku ini sedang dalam masa Pre-Order eksklusif dengan harga khusus lebih hemat dari harga normal.' }}
                            </p>
                            @if($book->preorder_end_date)
                                <div class="text-[11px] font-bold text-amber-800 pt-0.5">Batas Pre-Order: {{ $book->preorder_end_date->format('d M Y') }}</div>
                            @endif
                        </div>
                    @endif

                    <div class="mt-6">
                        <h3 class="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2.5">Spesifikasi Buku</h3>
                        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                            <div class="bg-ivory-50 p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">{{ $book->publishing_type ?: 'ISBN' }}</span><strong class="text-navy-900">{{ $book->isbn }}</strong></div>
                            <div class="bg-ivory-50 p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">Ukuran</span><strong class="text-navy-900">{{ $book->book_size }}</strong></div>
                            <div class="bg-ivory-50 p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">Tebal</span><strong class="text-navy-900">{{ $book->page_count }} halaman</strong></div>
                            <div class="bg-ivory-50 p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">Jenis Kertas</span><strong class="text-navy-900">{{ $book->paper_type ?: 'Bookpaper Premium 55gr' }}</strong></div>
                            <div class="bg-ivory-50 p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">Jenis Sampul</span><strong class="text-navy-900">{{ $book->cover_type ?: 'Softcover Doff' }}</strong></div>
                            <div class="bg-ivory-50 p-3 rounded-xl border border-ivory-200"><span class="text-slate-400 block">Tahun Terbit</span><strong class="text-navy-900">{{ $book->publish_year }}</strong></div>
                        </div>
                    </div>

                    <div class="mt-6">
                        <h3 class="font-bold text-sm uppercase tracking-wider text-navy-900 mb-2">Sinopsis</h3>
                        <p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{{ $book->synopsis }}</p>
                    </div>
                </div>

                <!-- Pilihan Saluran Pembelian -->
                <div class="mt-8 space-y-3">
                    <div class="flex flex-wrap gap-2.5">
                        @if($book->direct_buy_available ?? true)
                            <button type="button" onclick="document.getElementById('modal-direct-order').classList.remove('hidden')" class="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold text-sm shadow-md transition">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                                {{ $book->is_preorder ? 'Pesan Pre-Order Sekarang' : 'Pesan Langsung dari Website' }}
                            </button>
                        @endif
                        <a href="{{ $book->whatsapp_buy_url ?: 'https://wa.me/' . ($cms['whatsappNumber'] ?? config('faqih.whatsapp')) }}" target="_blank" class="px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition">
                            WhatsApp Redaksi
                        </a>
                    </div>

                    @if($book->shopee_url || $book->tokopedia_url || $book->google_play_url)
                        <div class="flex flex-wrap gap-2 pt-1 text-xs">
                            @if($book->shopee_url)
                                <a href="{{ $book->shopee_url }}" target="_blank" class="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold transition">Beli di Shopee ↗</a>
                            @endif
                            @if($book->tokopedia_url)
                                <a href="{{ $book->tokopedia_url }}" target="_blank" class="px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold transition">Beli di Tokopedia ↗</a>
                            @endif
                            @if($book->google_play_url)
                                <a href="{{ $book->google_play_url }}" target="_blank" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold transition">Google Play Books ↗</a>
                            @endif
                        </div>
                    @endif
                </div>
            </div>
        </div>
    </div>
</section>

<!-- POPUP MODAL PESAN LANGSUNG DARI WEBSITE -->
@if($book->direct_buy_available ?? true)
<div id="modal-direct-order" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-ivory-200 max-h-[92vh] overflow-y-auto">
        <div class="p-6 border-b border-ivory-100 flex items-center justify-between sticky top-0 bg-white rounded-t-3xl z-10">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Checkout Toko Buku Resmi</span>
                <h3 class="font-display text-2xl font-bold text-navy-900">Pesan Langsung: {{ $book->title }}</h3>
            </div>
            <button type="button" onclick="document.getElementById('modal-direct-order').classList.add('hidden')" class="w-8 h-8 rounded-full hover:bg-ivory-100 text-slate-500 font-bold">✕</button>
        </div>

        <form method="POST" action="{{ route('book.order.store', $book) }}" enctype="multipart/form-data" class="p-6 space-y-4 text-xs">
            @csrf
            <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                    <img src="{{ $book->cover_image }}" alt="{{ $book->title }}" class="w-14 h-11 object-cover rounded-lg border border-ivory-200">
                    <div>
                        <div class="font-bold text-navy-900 text-sm">{{ $book->title }}</div>
                        <div class="text-slate-500">Rp {{ number_format($effectivePrice, 0, ',', '.') }} / eksemplar</div>
                    </div>
                </div>
                <div class="w-24">
                    <label class="block text-[10px] font-bold text-slate-500 mb-1">Jumlah</label>
                    <input type="number" name="quantity" id="ord-qty" min="1" max="500" value="1" oninput="calcDirectOrder()" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white font-bold text-center">
                </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label class="block font-bold text-navy-900 mb-1">Nama Lengkap Pembeli *</label><input type="text" name="customer_name" required class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold text-navy-900 mb-1">Nomor WhatsApp *</label><input type="text" name="customer_phone" required placeholder="08..." class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold text-navy-900 mb-1">Email (Opsional)</label><input type="email" name="customer_email" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold text-navy-900 mb-1">Kota / Kabupaten *</label><input type="text" name="city" required placeholder="Contoh: Palu / Makassar / Jakarta" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></div>
                <div class="sm:col-span-2"><label class="block font-bold text-navy-900 mb-1">Alamat Pengiriman Lengkap *</label><textarea name="shipping_address" rows="2" required placeholder="Jalan, RT/RW, Kelurahan, Kecamatan" class="w-full px-3.5 py-2.5 rounded-xl border border-ivory-200"></textarea></div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Pilih Ekspedisi *</label>
                    <select name="courier" id="ord-courier" onchange="calcDirectOrder()" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        <option value="JNE Reguler" data-cost="22000">JNE Reguler (Rp 22.000)</option>
                        <option value="J&T Express" data-cost="20000">J&amp;T Express (Rp 20.000)</option>
                        <option value="SiCepat REG" data-cost="21000">SiCepat REG (Rp 21.000)</option>
                        <option value="Pos Kilat Khusus" data-cost="18000">Pos Kilat Khusus (Rp 18.000)</option>
                        <option value="Ambil di Kantor Redaksi Palu" data-cost="0">Ambil di Kantor Redaksi Palu (Gratis)</option>
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Metode Pembayaran *</label>
                    <select name="payment_method" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        @foreach($bankAccounts as $bank)
                            <option value="Transfer {{ $bank['bankName'] }}">{{ $bank['bankName'] }} ({{ $bank['accountNumber'] }})</option>
                        @endforeach
                        <option value="QRIS Resmi Redaksi">QRIS Resmi Redaksi</option>
                    </select>
                </div>
                <div class="sm:col-span-2">
                    <label class="block font-bold text-navy-900 mb-1">Upload Bukti Transfer (Opsional — bisa menyusul setelah invoice terbit)</label>
                    <input type="file" name="receipt" accept=".jpg,.jpeg,.png,.pdf" class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-ivory-50">
                </div>
            </div>

            <div class="p-4 rounded-2xl bg-navy-900 text-white space-y-1.5">
                <div class="flex justify-between text-slate-300"><span>Subtotal Buku</span><span id="ord-sub">Rp {{ number_format($effectivePrice, 0, ',', '.') }}</span></div>
                <div class="flex justify-between text-slate-300"><span>Ongkos Kirim</span><span id="ord-ship">Rp 22.000</span></div>
                <div class="flex justify-between pt-2 border-t border-white/15 font-extrabold text-sm"><span>Total Pembayaran</span><span id="ord-total" class="text-gold-400">Rp {{ number_format($effectivePrice + 22000, 0, ',', '.') }}</span></div>
            </div>

            <div class="flex justify-end gap-2 pt-2">
                <button type="button" onclick="document.getElementById('modal-direct-order').classList.add('hidden')" class="px-5 py-2.5 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button type="submit" class="px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-extrabold transition">Konfirmasi &amp; Buat Invoice Pesanan</button>
            </div>
        </form>
    </div>
</div>

<script>
function calcDirectOrder() {
    const unit = {{ $effectivePrice }};
    const qty = Math.max(1, parseInt(document.getElementById('ord-qty')?.value || '1', 10) || 1);
    const sel = document.getElementById('ord-courier');
    const ship = parseInt(sel?.options[sel.selectedIndex]?.dataset?.cost || '0', 10) || 0;
    const sub = unit * qty;
    document.getElementById('ord-sub').textContent = 'Rp ' + sub.toLocaleString('id-ID');
    document.getElementById('ord-ship').textContent = ship === 0 ? 'Gratis' : ('Rp ' + ship.toLocaleString('id-ID'));
    document.getElementById('ord-total').textContent = 'Rp ' + (sub + ship).toLocaleString('id-ID');
}
</script>
@endif
@endsection
