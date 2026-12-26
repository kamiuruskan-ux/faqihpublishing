<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice Penerbitan — {{ $project->title }}</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-100 text-slate-800 py-10 px-4">
    <div class="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8 sm:p-10 border border-slate-200">
        <div class="flex flex-col sm:flex-row justify-between gap-6 border-b border-slate-200 pb-6">
            <div class="flex items-center gap-4">
                <img src="/logo.png" alt="Faqih Publishing" class="h-14 w-auto">
                <div>
                    <h1 class="text-xl font-bold text-slate-900">CV. FAQIH KARYA PUBLISHING</h1>
                    <p class="text-xs text-slate-500">Anggota Resmi IKAPI • Kota Palu, Sulawesi Tengah</p>
                    <p class="text-xs text-slate-500">WhatsApp: +62 823-9311-5790 • redaksi@faqihpublishing.com</p>
                </div>
            </div>
            <div class="sm:text-right">
                <div class="text-xs font-bold uppercase tracking-widest text-amber-600">Invoice Resmi</div>
                <div class="text-lg font-mono font-bold text-slate-900 mt-1">INV-{{ strtoupper(substr($project->slug, 0, 8)) }}-{{ $project->id }}</div>
                <div class="text-xs text-slate-500">Tanggal: {{ $project->created_at->format('d F Y') }}</div>
            </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200 text-sm">
            <div>
                <div class="text-xs uppercase font-bold text-slate-400 mb-1">Ditagihkan Kepada</div>
                <div class="font-bold text-slate-900">{{ $project->author_name }}</div>
                <div class="text-slate-600 text-xs">{{ $project->author_email }}</div>
                <div class="text-slate-600 text-xs">{{ $project->author_phone }}</div>
            </div>
            <div class="sm:text-right">
                <div class="text-xs uppercase font-bold text-slate-400 mb-1">Informasi Naskah</div>
                <div class="font-bold text-slate-900">{{ $project->title }}</div>
                <div class="text-xs text-slate-600">{{ $project->package?->name ?? 'Paket Penerbitan' }} • {{ $project->book_size === 'unesco' ? 'UNESCO' : 'A5' }}</div>
                <div class="mt-2">
                    <span class="px-3 py-1 rounded-full text-xs font-bold {{ $project->publishing_fee_status === 'Verified' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">
                        Status: {{ $project->publishing_fee_status === 'Verified' ? 'LUNAS' : $project->publishing_fee_status }}
                    </span>
                </div>
            </div>
        </div>

        @php
            $fee = $project->publishing_fee_amount ?: ($project->package?->price ?? 1200000);
            $printTotal = (int) $project->author_print_order_total;
            $grandTotal = $fee + $printTotal;
        @endphp

        <table class="w-full text-sm my-6">
            <thead>
                <tr class="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                    <th class="py-3">Deskripsi Layanan</th>
                    <th class="py-3 text-right">Qty</th>
                    <th class="py-3 text-right">Subtotal</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
                <tr>
                    <td class="py-3.5">
                        <div class="font-bold text-slate-900">{{ $project->package?->name ?? 'Paket Penerbitan Buku Ber-ISBN' }}</div>
                        <div class="text-xs text-slate-500">Penyuntingan, tata letak isi, desain sampul, legalitas {{ $project->publishing_type }} Perpusnas RI.</div>
                    </td>
                    <td class="py-3.5 text-right">1 Paket</td>
                    <td class="py-3.5 text-right font-semibold">Rp {{ number_format($fee, 0, ',', '.') }}</td>
                </tr>
                @if($project->author_print_order_copies > 0)
                    <tr>
                        <td class="py-3.5">
                            <div class="font-bold text-slate-900">Order Cetak Tambahan Penulis</div>
                            <div class="text-xs text-slate-500">Harga penulis Rp {{ number_format($project->author_print_price_per_copy ?: 25000, 0, ',', '.') }} / eksemplar</div>
                        </td>
                        <td class="py-3.5 text-right">{{ $project->author_print_order_copies }} eks</td>
                        <td class="py-3.5 text-right font-semibold">Rp {{ number_format($printTotal, 0, ',', '.') }}</td>
                    </tr>
                @endif
            </tbody>
            <tfoot>
                <tr class="border-t-2 border-slate-900">
                    <td colspan="2" class="py-4 text-right font-bold uppercase text-xs text-slate-600">Total Tagihan</td>
                    <td class="py-4 text-right text-xl font-extrabold text-slate-900">Rp {{ number_format($grandTotal, 0, ',', '.') }}</td>
                </tr>
            </tfoot>
        </table>

        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 mb-6">
            <strong>Pembayaran Resmi Transfer Bank (a.n. CV Faqih Karya Publishing):</strong><br>
            BCA: 783-091-8899 • Mandiri: 137-00-1928-0012 • BRI: 0112-01-002891-50-3 • BSI: 718-2930-112
        </div>

        <div class="flex items-center justify-between print:hidden">
            <a href="{{ route('portal.project', $project->slug) }}" class="text-xs font-bold text-slate-500 hover:text-slate-900">← Kembali ke Ruang Proyek</a>
            <button onclick="window.print()" class="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">🖨️ Cetak / Simpan PDF</button>
        </div>
    </div>
</body>
</html>
