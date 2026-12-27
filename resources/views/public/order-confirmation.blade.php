@extends('layouts.app')
@section('title', 'Invoice Pesanan ' . $order->invoice_number)

@section('content')
<section class="max-w-3xl mx-auto px-4 py-12">
    <div class="bg-white rounded-3xl p-8 sm:p-10 border border-ivory-200 shadow-lg space-y-6">
        <div class="flex flex-col sm:flex-row justify-between gap-4 border-b border-ivory-200 pb-6">
            <div>
                <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">Pesanan Tercatat Resmi</span>
                <h1 class="font-display text-3xl font-bold text-navy-900 mt-2">Invoice Pesanan Buku</h1>
                <p class="text-xs font-mono font-bold text-faqih-700 mt-1">{{ $order->invoice_number }}</p>
            </div>
            <div class="sm:text-right text-xs text-slate-500">
                <div class="font-bold text-navy-900">{{ $cms['companyLegalName'] ?? 'CV. Faqih Karya Publishing' }}</div>
                <div>Tanggal: {{ $order->created_at->format('d F Y, H:i') }}</div>
                <div>Status: <strong class="text-amber-700">{{ $order->payment_status }}</strong></div>
            </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-ivory-50 p-4 rounded-2xl border border-ivory-200">
            <div>
                <div class="font-bold text-slate-400 uppercase mb-1">Penerima &amp; Alamat</div>
                <div class="font-bold text-navy-900">{{ $order->customer_name }}</div>
                <div>{{ $order->customer_phone }} {{ $order->customer_email ? '• ' . $order->customer_email : '' }}</div>
                <div class="mt-1 text-slate-600">{{ $order->shipping_address }}, {{ $order->city }} {{ $order->postal_code }}</div>
            </div>
            <div class="sm:text-right">
                <div class="font-bold text-slate-400 uppercase mb-1">Ekspedisi &amp; Pembayaran</div>
                <div class="font-bold text-navy-900">{{ $order->courier }}</div>
                <div class="text-slate-600">{{ $order->payment_method }}</div>
            </div>
        </div>

        <table class="w-full text-sm">
            <thead>
                <tr class="border-b border-ivory-200 text-left text-xs uppercase text-slate-500">
                    <th class="py-2.5">Item</th>
                    <th class="py-2.5 text-right">Qty</th>
                    <th class="py-2.5 text-right">Subtotal</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-ivory-100">
                <tr>
                    <td class="py-3 font-bold text-navy-900">{{ $order->book_title }}</td>
                    <td class="py-3 text-right">{{ $order->quantity }} eks</td>
                    <td class="py-3 text-right font-semibold">Rp {{ number_format($order->subtotal, 0, ',', '.') }}</td>
                </tr>
                <tr>
                    <td class="py-3 text-slate-600">Ongkos Kirim ({{ $order->courier }})</td>
                    <td class="py-3 text-right">1</td>
                    <td class="py-3 text-right font-semibold">Rp {{ number_format($order->shipping_cost, 0, ',', '.') }}</td>
                </tr>
            </tbody>
            <tfoot>
                <tr class="border-t-2 border-navy-900">
                    <td colspan="2" class="py-3.5 text-right font-bold uppercase text-xs text-slate-600">Total Pembayaran</td>
                    <td class="py-3.5 text-right font-display text-2xl font-extrabold text-navy-900">Rp {{ number_format($order->total_amount, 0, ',', '.') }}</td>
                </tr>
            </tfoot>
        </table>

        <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 text-xs space-y-1">
            <div class="font-bold text-navy-900">Rekening Transfer Resmi (a.n. CV Faqih Karya Publishing):</div>
            @foreach(($cms['officialBankAccounts'] ?? []) as $bank)
                <div>{{ $bank['bankName'] }}: <strong class="font-mono">{{ $bank['accountNumber'] }}</strong></div>
            @endforeach
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
            <a href="{{ route('catalog') }}" class="text-xs font-bold text-slate-500 hover:text-navy-900">← Kembali ke Katalog</a>
            <div class="flex gap-2">
                <button type="button" onclick="window.print()" class="px-5 py-2.5 rounded-xl border border-ivory-200 bg-white text-navy-900 text-xs font-bold">Cetak Invoice</button>
                <a href="https://wa.me/{{ $cms['whatsappNumber'] ?? config('faqih.whatsapp') }}?text={{ urlencode('Halo Faqih Publishing, saya telah memesan buku ' . $order->book_title . ' dengan Invoice ' . $order->invoice_number . ' total Rp ' . number_format($order->total_amount, 0, ',', '.')) }}" target="_blank" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Konfirmasi via WhatsApp</a>
            </div>
        </div>
    </div>
</section>
@endsection
