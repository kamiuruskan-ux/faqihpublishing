@php
    $cms = $cms ?? \App\Services\CmsConfigService::all();
    $invoiceType = $invoiceType ?? 'all';
    $isDownload = $isDownload ?? false;
    $isEmbedded = $isEmbedded ?? false;

    $fee = (int) ($project->publishing_fee_amount ?: ($project->package?->price ?? 1200000));
    $activePrintOrder = $printOrder ?? $project->printOrders->first();
    $printCopies = $activePrintOrder ? (int) $activePrintOrder->copies : (int) $project->author_print_order_copies;
    $printUnitPrice = $activePrintOrder ? (int) $activePrintOrder->unit_price : (int) ($project->author_print_price_per_copy ?: ($cms['defaultAuthorPrintPrice'] ?? 25000));
    $printTotal = $activePrintOrder ? (int) $activePrintOrder->total_amount : (int) $project->author_print_order_total;
    $printStatus = $activePrintOrder ? $activePrintOrder->status : $project->author_print_order_status;

    $showPackage = in_array($invoiceType, ['all', 'package'], true);
    $showPrint = in_array($invoiceType, ['all', 'print'], true) && $printCopies > 0;

    $grandTotal = ($showPackage ? $fee : 0) + ($showPrint ? $printTotal : 0);

    if ($invoiceType === 'print') {
        $isPaid = in_array($printStatus, ['Paid', 'Printing', 'Shipped'], true);
        $statusText = $isPaid ? 'LUNAS' : $printStatus;
        $invCode = $activePrintOrder ? $activePrintOrder->order_number : ($project->displayProjectNumber() . '-CETAK');
        $invSubtitle = 'Invoice Order Cetak Eksemplar Penulis';
    } elseif ($invoiceType === 'package') {
        $isPaid = $project->publishing_fee_status === 'Verified';
        $statusText = $isPaid ? 'LUNAS' : $project->publishing_fee_status;
        $invCode = 'INV-' . $project->displayProjectNumber();
        $invSubtitle = 'Invoice Paket Penerbitan Buku';
    } else {
        $isPaid = $project->publishing_fee_status === 'Verified' && (!$showPrint || in_array($printStatus, ['Paid', 'Printing', 'Shipped'], true));
        $statusText = $isPaid ? 'LUNAS' : $project->publishing_fee_status;
        $invCode = 'INV-' . $project->displayProjectNumber();
        $invSubtitle = 'Invoice Resmi Penerbitan';
    }

    $downloadUrl = route('portal.invoice', array_filter([
        'slug' => $project->slug,
        'type' => $invoiceType,
        'order' => $activePrintOrder?->id,
        'download' => 1,
    ]));
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $invSubtitle }} — {{ $project->title }}</title>
    <style>
        * { box-sizing: border-box; }
        body { margin: 0; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; background: #f1f5f9; color: #1e293b; padding: {{ $isEmbedded ? '20px 14px' : '32px 16px' }}; line-height: 1.5; }
        .wrap { max-width: 780px; margin: 0 auto; }
        .toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 16px; background: #0f172a; color: #fff; padding: 12px 18px; border-radius: 14px; }
        .toolbar a, .toolbar button { text-decoration: none; font-size: 12px; font-weight: 700; padding: 8px 14px; border-radius: 10px; border: 0; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
        .btn-back { background: rgba(255,255,255,0.12); color: #fff; }
        .btn-print { background: #eab308; color: #0f172a; }
        .btn-download { background: #059669; color: #fff; }
        .card { background: #fff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 36px; box-shadow: 0 10px 25px rgba(15,23,42,0.06); }
        .header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 20px; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; }
        .brand { display: flex; align-items: center; gap: 14px; }
        .brand img { height: 52px; width: auto; }
        .brand h1 { margin: 0; font-size: 18px; color: #0f172a; letter-spacing: 0.02em; }
        .muted { color: #64748b; font-size: 12px; margin: 2px 0 0; }
        .inv-meta { text-align: right; }
        .tag { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.12em; color: #d97706; }
        .inv-no { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 17px; font-weight: 800; color: #0f172a; margin-top: 4px; }
        .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; padding: 20px 0; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
        .label { font-size: 11px; text-transform: uppercase; font-weight: 700; color: #94a3b8; margin-bottom: 4px; }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; }
        .badge-paid { background: #d1fae5; color: #065f46; }
        .badge-pending { background: #fef3c7; color: #92400e; }
        table { width: 100%; border-collapse: collapse; margin: 22px 0; font-size: 13px; }
        th { text-align: left; font-size: 11px; text-transform: uppercase; color: #64748b; border-bottom: 1px solid #cbd5e1; padding: 10px 6px; }
        td { padding: 13px 6px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
        .num { text-align: right; white-space: nowrap; }
        .total-row td { border-top: 2px solid #0f172a; border-bottom: 0; padding-top: 16px; }
        .grand { font-size: 20px; font-weight: 800; color: #0f172a; }
        .bank-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; font-size: 12px; color: #475569; margin-top: 10px; }
        .footer-note { margin-top: 18px; font-size: 11px; color: #94a3b8; text-align: center; }
        @media (max-width: 600px) { .grid2 { grid-template-columns: 1fr; } .inv-meta { text-align: left; } .card { padding: 22px; } }
        @media print { body { background: #fff; padding: 0; } .no-print { display: none !important; } .card { border: 0; box-shadow: none; padding: 10px; } }
    </style>
</head>
<body>
    <div class="wrap">
        @if(!$isEmbedded && !$isDownload)
            <div class="toolbar no-print">
                <a href="{{ route('portal.project', $project->slug) }}" class="btn-back">← Kembali ke Ruang Proyek</a>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" onclick="window.print()" class="btn-print">🖨️ Cetak Invoice</button>
                    <a href="{{ $downloadUrl }}" class="btn-download">⬇ Download Invoice</a>
                </div>
            </div>
        @endif

        <div class="card">
            <div class="header">
                <div class="brand">
                    @if(!$isDownload)
                        <img src="{{ asset('logo.png') }}" alt="{{ $cms['brandName'] ?? 'Faqih Publishing' }}">
                    @endif
                    <div>
                        <h1>{{ strtoupper($cms['companyLegalName'] ?? 'CV. FAQIH KARYA PUBLISHING') }}</h1>
                        <p class="muted">{{ $cms['address'] ?? 'Kota Palu, Sulawesi Tengah' }}</p>
                        <p class="muted">WhatsApp: {{ $cms['phone'] ?? '+62 851-5531-7760' }} • {{ $cms['email'] ?? 'faqihpublishing@gmail.com' }}</p>
                    </div>
                </div>
                <div class="inv-meta">
                    <div class="tag">{{ $invSubtitle }}</div>
                    <div class="inv-no">{{ $invCode }}</div>
                    <div class="muted">Tanggal: {{ ($activePrintOrder && $invoiceType === 'print' ? $activePrintOrder->created_at : $project->created_at)->format('d F Y') }}</div>
                </div>
            </div>

            <div class="grid2">
                <div>
                    <div class="label">Ditagihkan Kepada</div>
                    <div style="font-weight:700;color:#0f172a;">{{ $project->author_name }}</div>
                    <div class="muted">{{ $project->author_email }}</div>
                    <div class="muted">{{ $project->author_phone }}</div>
                    @if($project->author_address)
                        <div class="muted">{{ $project->author_address }}</div>
                    @endif
                </div>
                <div style="text-align:right;">
                    <div class="label">Informasi Naskah</div>
                    <div style="font-weight:700;color:#0f172a;">{{ $project->title }}</div>
                    <div class="muted">{{ $project->package?->name ?? 'Paket Penerbitan' }} • {{ $project->book_size === 'unesco' ? 'UNESCO 15,5×23 cm' : 'A5 14,8×21 cm' }}</div>
                    <div style="margin-top:8px;">
                        <span class="badge {{ $isPaid ? 'badge-paid' : 'badge-pending' }}">
                            Status: {{ $statusText }}
                        </span>
                    </div>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Deskripsi Layanan</th>
                        <th class="num">Qty</th>
                        <th class="num">Harga Satuan</th>
                        <th class="num">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    @if($showPackage)
                        <tr>
                            <td>
                                <div style="font-weight:700;color:#0f172a;">{{ $project->package?->name ?? 'Paket Penerbitan Buku Ber-ISBN' }}</div>
                                <div class="muted">Penyuntingan, tata letak isi, desain sampul, legalitas {{ $project->publishing_type }} Perpusnas RI.</div>
                            </td>
                            <td class="num">1 Paket</td>
                            <td class="num">Rp {{ number_format($fee, 0, ',', '.') }}</td>
                            <td class="num" style="font-weight:700;">Rp {{ number_format($fee, 0, ',', '.') }}</td>
                        </tr>
                    @endif
                    @if($showPrint)
                        <tr>
                            <td>
                                <div style="font-weight:700;color:#0f172a;">Order Cetak Tambahan Penulis {{ $activePrintOrder ? '(' . $activePrintOrder->order_number . ')' : '' }}</div>
                                <div class="muted">Harga khusus penulis Rp {{ number_format($printUnitPrice, 0, ',', '.') }} / eksemplar</div>
                            </td>
                            <td class="num">{{ $printCopies }} eks</td>
                            <td class="num">Rp {{ number_format($printUnitPrice, 0, ',', '.') }}</td>
                            <td class="num" style="font-weight:700;">Rp {{ number_format($printTotal, 0, ',', '.') }}</td>
                        </tr>
                    @endif
                </tbody>
                <tfoot>
                    <tr class="total-row">
                        <td colspan="3" class="num" style="font-weight:700;text-transform:uppercase;font-size:12px;color:#475569;">Total Tagihan</td>
                        <td class="num grand">Rp {{ number_format($grandTotal, 0, ',', '.') }}</td>
                    </tr>
                </tfoot>
            </table>

            <div class="bank-box">
                <strong>Rekening Resmi Pembayaran:</strong><br>
                @foreach(($cms['officialBankAccounts'] ?? []) as $bank)
                    {{ $bank['bankName'] }}: <strong>{{ $bank['accountNumber'] }}</strong> (a.n. {{ $bank['accountHolder'] }})@if(!$loop->last) • @endif
                @endforeach
            </div>

            <div class="footer-note">
                Dokumen ini diterbitkan secara resmi oleh {{ $cms['companyLegalName'] ?? 'CV. Faqih Karya Publishing' }} dan sah tanpa tanda tangan basah.
            </div>
        </div>
    </div>
</body>
</html>
