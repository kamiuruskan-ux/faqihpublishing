<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice {{ $invoice->invoice_number }} — {{ $cms['companyLegalName'] ?? 'CV. Faqih Karya Publishing' }}</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-100 text-slate-800 py-10 px-4">
    <div class="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8 sm:p-10 border border-slate-200">
        <div class="flex flex-col sm:flex-row justify-between gap-6 border-b border-slate-200 pb-6">
            <div class="flex items-center gap-4">
                <img src="/logo.png" alt="Logo" class="h-14 w-auto">
                <div>
                    <h1 class="text-xl font-bold text-slate-900">{{ strtoupper($cms['companyLegalName'] ?? 'CV. FAQIH KARYA PUBLISHING') }}</h1>
                    <p class="text-xs text-slate-500">{{ $cms['address'] ?? 'Palu, Sulawesi Tengah' }}</p>
                    <p class="text-xs text-slate-500">WA: {{ $cms['phone'] ?? '+62 851-5531-7760' }} • {{ $cms['email'] ?? 'faqihpublishing@gmail.com' }}</p>
                </div>
            </div>
            <div class="sm:text-right">
                <div class="text-xs font-bold uppercase tracking-widest text-amber-600">Invoice Resmi</div>
                <div class="text-lg font-mono font-bold text-slate-900 mt-1">{{ $invoice->invoice_number }}</div>
                <div class="text-xs text-slate-500">Tanggal: {{ $invoice->invoice_date }}</div>
            </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200 text-sm">
            <div>
                <div class="text-xs uppercase font-bold text-slate-400 mb-1">Ditagihkan Kepada</div>
                <div class="font-bold text-slate-900">{{ $invoice->customer_name }}</div>
                <div class="text-slate-600 text-xs">{{ $invoice->customer_email }}</div>
                <div class="text-slate-600 text-xs">{{ $invoice->customer_phone }}</div>
            </div>
            <div class="sm:text-right">
                <div class="text-xs uppercase font-bold text-slate-400 mb-1">Status Pembayaran</div>
                <span class="px-3 py-1 rounded-full text-xs font-bold {{ in_array($invoice->payment_status, ['LUNAS','VERIFIED'], true) ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">
                    {{ $invoice->payment_status }}
                </span>
                @if($invoice->book_title)
                    <div class="text-xs text-slate-600 mt-2">Judul: <strong>{{ $invoice->book_title }}</strong></div>
                @endif
            </div>
        </div>

        <table class="w-full text-sm my-6">
            <thead>
                <tr class="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                    <th class="py-3">Deskripsi Layanan</th>
                    <th class="py-3 text-right">Qty</th>
                    <th class="py-3 text-right">Harga</th>
                    <th class="py-3 text-right">Subtotal</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
                @foreach(($invoice->items ?? []) as $item)
                    <tr>
                        <td class="py-3.5 font-semibold text-slate-900">{{ $item['description'] ?? '-' }}</td>
                        <td class="py-3.5 text-right">{{ $item['quantity'] ?? 1 }}</td>
                        <td class="py-3.5 text-right">Rp {{ number_format($item['unit_price'] ?? 0, 0, ',', '.') }}</td>
                        <td class="py-3.5 text-right font-bold">Rp {{ number_format($item['total'] ?? 0, 0, ',', '.') }}</td>
                    </tr>
                @endforeach
            </tbody>
            <tfoot>
                @if($invoice->discount > 0)
                    <tr class="border-t border-slate-200 text-xs">
                        <td colspan="3" class="py-2 text-right font-bold text-slate-500">Diskon</td>
                        <td class="py-2 text-right font-bold text-emerald-700">- Rp {{ number_format($invoice->discount, 0, ',', '.') }}</td>
                    </tr>
                @endif
                <tr class="border-t-2 border-slate-900">
                    <td colspan="3" class="py-4 text-right font-bold uppercase text-xs text-slate-600">Total Tagihan</td>
                    <td class="py-4 text-right text-xl font-extrabold text-slate-900">Rp {{ number_format($invoice->total_amount, 0, ',', '.') }}</td>
                </tr>
            </tfoot>
        </table>

        @if($invoice->notes)
            <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 mb-4">{{ $invoice->notes }}</div>
        @endif

        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 mb-6">
            <strong>Rekening Resmi Pembayaran:</strong><br>
            @foreach(($cms['officialBankAccounts'] ?? []) as $bank)
                {{ $bank['bankName'] }}: <strong>{{ $bank['accountNumber'] }}</strong> (a.n. {{ $bank['accountHolder'] }})@if(!$loop->last) • @endif
            @endforeach
        </div>

        <div class="flex items-center justify-between print:hidden">
            <a href="{{ route('admin.dashboard') }}#royalties" class="text-xs font-bold text-slate-500 hover:text-slate-900">← Kembali ke Panel Keuangan</a>
            <button onclick="window.print()" class="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">🖨️ Cetak / Simpan PDF</button>
        </div>
    </div>
</body>
</html>
