@php
    $isSuper = auth()->user()->isSuperAdmin();
    $projectsForInvoice = $projects->map(fn ($p) => [
        'id' => $p->id,
        'label' => $p->displayProjectNumber() . ' — ' . $p->title . ' (' . $p->author_name . ')',
        'author_name' => $p->author_name,
        'author_email' => $p->author_email,
        'author_phone' => $p->author_phone,
        'author_address' => $p->author_address ?: $p->author_print_order_address ?: '',
        'title' => $p->title,
        'package_name' => $p->package?->name ?? 'Paket Penerbitan Buku',
        'fee' => (int) ($p->publishing_fee_amount ?: ($p->package?->price ?? 1850000)),
        'print_copies' => (int) $p->author_print_order_copies,
        'print_price' => (int) ($p->author_print_price_per_copy ?: ($cms['defaultAuthorPrintPrice'] ?? 25000)),
    ])->values();
    $booksForSales = $books->map(fn ($b) => [
        'title' => $b->title,
        'author' => $b->author_name,
        'price' => (int) ($b->discount_price ?: $b->price),
    ])->values();
    $invoicesForEdit = $invoices->map(fn ($inv) => [
        'id' => $inv->id,
        'update_url' => route('admin.invoices.update', $inv),
        'invoice_number' => $inv->invoice_number,
        'invoice_date' => $inv->invoice_date,
        'customer_name' => $inv->customer_name,
        'customer_email' => $inv->customer_email ?? '',
        'customer_phone' => $inv->customer_phone ?? '',
        'customer_address' => $inv->customer_address ?? '',
        'book_title' => $inv->book_title ?? '',
        'payment_type' => $inv->payment_type ?: 'COMBINED',
        'payment_status' => in_array($inv->payment_status, ['LUNAS','VERIFIED'], true) ? 'LUNAS' : 'PENDING',
        'payment_method' => $inv->payment_method ?: 'Transfer Bank BCA',
        'items' => $inv->items ?? [['description' => 'Biaya Layanan', 'quantity' => 1, 'unit_price' => $inv->total_amount]],
        'discount' => (int) $inv->discount,
        'notes' => $inv->notes ?? '',
    ])->values();
    $royaltiesForEdit = $royalties->map(fn ($r) => [
        'id' => $r->id,
        'update_url' => route('admin.royalties.update', $r),
        'book_title' => $r->book_title,
        'author_name' => $r->author_name,
        'author_email' => $r->author_email ?? '',
        'channel' => $r->channel,
        'copies_sold' => $r->copies_sold,
        'unit_price' => $r->unit_price,
        'royalty_percent' => $r->gross_revenue > 0 ? round(($r->author_royalty_amount / $r->gross_revenue) * 100, 1) : 15,
        'payout_status' => $r->payout_status,
        'bank_account_details' => $r->bank_account_details ?? '',
    ])->values();
    $expensesForEdit = $expenses->map(fn ($e) => [
        'id' => $e->id,
        'update_url' => route('admin.expenses.update', $e),
        'expense_date' => $e->expense_date->format('Y-m-d'),
        'category' => $e->category,
        'description' => $e->description,
        'amount' => $e->amount,
        'reference_number' => $e->reference_number ?? '',
    ])->values();
    $defaultInvNo = 'INV-MANUAL/FKP/' . date('Y') . '/' . rand(1000, 9999);
@endphp

<div class="space-y-6">
    <!-- HEADER LAPORAN KEUANGAN & ACTION TOOLBAR (Sesuai Website Awal & Global Theme) -->
    <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-xs">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="space-y-2 max-w-xl">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider {{ $isSuper ? 'bg-gold-500/15 text-gold-600 border border-gold-500/30' : 'bg-navy-900/10 text-navy-900' }}">
                    {{ $isSuper ? 'Akses Super Admin — Laporan Laba Rugi & OpEx' : 'Akses Admin Redaksi — Invoice, Penjualan & Royalti' }}
                </span>
                <p class="text-xs font-semibold text-slate-400">{{ $cms['companyLegalName'] ?? 'CV. Faqih Karya Publishing' }}</p>
                <h2 class="font-display text-3xl sm:text-4xl font-bold text-navy-900 leading-tight">
                    Laporan Keuangan & Rekapitulasi Omzet Multi-Stream
                </h2>
                <p class="text-xs text-slate-500 leading-relaxed">
                    Sistem akuntansi terintegrasi otomatis: merekap secara real-time pembayaran Paket Terbit terverifikasi, Order Cetak Penulis, Invoice Manual, dan Penjualan Retail Buku.
                </p>
            </div>

            <div class="flex flex-wrap items-center gap-2.5 print:hidden">
                <a href="{{ route('admin.export.royalties.csv') }}" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-ivory-200 bg-white hover:bg-ivory-100 text-navy-900 text-xs font-bold transition">
                    <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                    Ekspor CSV
                </a>
                <button type="button" onclick="window.print()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-ivory-200 bg-white hover:bg-ivory-100 text-navy-900 text-xs font-bold transition">
                    <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
                    Cetak PDF
                </button>
                <button type="button" onclick="openManualInvoiceModal()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-faqih-600 hover:bg-faqih-700 text-white text-xs font-bold shadow-xs transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                    + Buat Invoice Manual
                </button>
                @if($isSuper)
                    <button type="button" onclick="document.getElementById('modal-input-expense').classList.remove('hidden')" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold shadow-xs transition">
                        <svg class="w-4 h-4 text-gold-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
                        + Input Pengeluaran
                    </button>
                @endif
                <button type="button" onclick="document.getElementById('modal-input-sales').classList.remove('hidden')" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
                    + Input Penjualan
                </button>
            </div>
        </div>
    </div>

    <!-- SUB-TAB BAR KEUANGAN (Bersih & Elegan — Tidak Menumpuk!) -->
    <div class="bg-white rounded-2xl p-2 border border-ivory-200 shadow-xs print:hidden">
        <div class="flex flex-wrap items-center gap-1">
            <button type="button" onclick="switchFinTab('summary', this)" data-fintab="summary" class="fin-tab-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-navy-900 text-white transition">
                <svg class="w-3.5 h-3.5 text-gold-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"/></svg>
                Ringkasan Eksekutif
            </button>
            @if($isSuper)
                <button type="button" onclick="switchFinTab('pnl', this)" data-fintab="pnl" class="fin-tab-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 transition">
                    <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                    Laba Rugi (P&amp;L)
                </button>
                <button type="button" onclick="switchFinTab('cashflow', this)" data-fintab="cashflow" class="fin-tab-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 transition">
                    <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
                    Arus Kas
                </button>
                <button type="button" onclick="switchFinTab('mutations', this)" data-fintab="mutations" class="fin-tab-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 transition">
                    <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    Mutasi Bulanan
                    <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-gold-500/20 text-gold-600">{{ count($finance['monthly_mutations'] ?? []) }} bln</span>
                </button>
            @endif
            <button type="button" onclick="switchFinTab('invoices', this)" data-fintab="invoices" class="fin-tab-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 transition">
                <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                Riwayat Invoice Manual
                <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-ivory-100 text-slate-600">{{ $invoices->count() }}</span>
            </button>
            @if($isSuper)
                <button type="button" onclick="switchFinTab('opex', this)" data-fintab="opex" class="fin-tab-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 transition">
                    <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"/></svg>
                    Pengeluaran (OpEx)
                    <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-ivory-100 text-slate-600">{{ $expenses->count() }}</span>
                </button>
            @endif
            <button type="button" onclick="switchFinTab('verified', this)" data-fintab="verified" class="fin-tab-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 transition">
                <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                Pembayaran Terverifikasi
                <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-700">{{ $finance['verified_payments']->count() }}</span>
            </button>
            <button type="button" onclick="switchFinTab('royalty-ledger', this)" data-fintab="royalty-ledger" class="fin-tab-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-ivory-100 transition">
                <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                Royalti Penulis
                <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-ivory-100 text-slate-600">{{ $royalties->count() }}</span>
            </button>
        </div>
    </div>

    <!-- SUB-TAB 1: RINGKASAN EKSEKUTIF (4 KPI + 3 MAJOR STREAMS) -->
    <div id="fintab-summary" class="fin-tab-panel space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white rounded-3xl p-5 border border-ivory-200 shadow-xs">
                <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
                    <span>Total Omzet Kotor Terverifikasi</span>
                    <span class="text-emerald-600 font-bold">Rp</span>
                </div>
                <div class="font-display text-3xl font-bold text-emerald-700 mt-2">Rp {{ number_format($finance['total_gross'], 0, ',', '.') }}</div>
                <p class="text-[11px] text-emerald-600 mt-1.5">3 Stream: Biaya Terbit + Book Sales + Cetak</p>
            </div>

            <div class="bg-white rounded-3xl p-5 border border-ivory-200 shadow-xs">
                <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
                    <span>Pendapatan Biaya Terbit (Paket)</span>
                    <span class="text-navy-700 font-bold">S1</span>
                </div>
                <div class="font-display text-3xl font-bold text-navy-900 mt-2">Rp {{ number_format($finance['stream_publishing'], 0, ',', '.') }}</div>
                <p class="text-[11px] text-slate-500 mt-1.5">Ter-input otomatis dari proyek naskah</p>
            </div>

            @if($isSuper)
                <div class="bg-white rounded-3xl p-5 border border-ivory-200 shadow-xs">
                    <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
                        <span>Laba Bersih Operasional (Net)</span>
                        <span class="text-faqih-700 font-bold">Net</span>
                    </div>
                    <div class="font-display text-3xl font-bold text-navy-900 mt-2">Rp {{ number_format($finance['net_profit'], 0, ',', '.') }}</div>
                    <p class="text-[11px] text-faqih-700 mt-1.5">Net Margin: {{ $finance['net_margin'] }}% (EBT)</p>
                </div>
            @else
                <div class="bg-white rounded-3xl p-5 border border-ivory-200 shadow-xs">
                    <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
                        <span>Total Transaksi Terverifikasi</span>
                        <span class="text-faqih-700 font-bold">OK</span>
                    </div>
                    <div class="font-display text-3xl font-bold text-navy-900 mt-2">{{ $finance['verified_payments']->count() }}</div>
                    <p class="text-[11px] text-slate-500 mt-1.5">{{ $invoices->count() }} invoice manual diterbitkan</p>
                </div>
            @endif

            <div class="bg-gold-500/10 rounded-3xl p-5 border border-gold-500/30 shadow-xs">
                <div class="flex items-center justify-between text-xs text-gold-600 font-bold">
                    <span>Pool Royalti Hak Penulis</span>
                    <span>%</span>
                </div>
                <div class="font-display text-3xl font-bold text-navy-900 mt-2">Rp {{ number_format($finance['royalty_pool'], 0, ',', '.') }}</div>
                <p class="text-[11px] text-slate-600 mt-1.5">
                    Lunas: Rp {{ number_format($finance['royalty_paid'], 0, ',', '.') }} • Pending: Rp {{ number_format($finance['royalty_pending'], 0, ',', '.') }}
                </p>
            </div>
        </div>

        <!-- Struktur Pendapatan Menurut Sumber (3 Major Streams) -->
        <div class="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-200 shadow-xs space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                    <h3 class="font-display text-2xl font-bold text-navy-900">Struktur Pendapatan Menurut Sumber (3 Major Streams)</h3>
                    <p class="text-xs text-slate-500 mt-0.5">Kontribusi dari Biaya Terbit Paket Penulis, Penjualan Buku Retail &amp; Marketplace, serta Order Cetak Ekstra Penulis.</p>
                </div>
                <span class="px-3 py-1 rounded-full bg-ivory-100 text-navy-900 text-[11px] font-bold">Terverifikasi Sistem</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                @php
                    $gTotal = max(1, $finance['total_gross']);
                    $pct1 = round(($finance['stream_publishing'] / $gTotal) * 100, 1);
                    $pct2 = round(($finance['stream_retail'] / $gTotal) * 100, 1);
                    $pct3 = round(($finance['stream_print'] / $gTotal) * 100, 1);
                @endphp
                <div class="p-5 rounded-2xl bg-ivory-50 border border-ivory-200 space-y-2">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-navy-700">Stream 1 · Biaya Terbit</span>
                    <h4 class="font-bold text-sm text-navy-900">Paket Penerbitan Buku</h4>
                    <div class="font-display text-2xl font-bold text-navy-900">Rp {{ number_format($finance['stream_publishing'], 0, ',', '.') }}</div>
                    <div class="h-2 bg-ivory-200 rounded-full overflow-hidden"><div class="h-full bg-navy-900" style="width: {{ $pct1 }}%"></div></div>
                    <p class="text-[11px] text-slate-500">Kontribusi {{ $pct1 }}% dari total omzet</p>
                </div>

                <div class="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200/70 space-y-2">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Stream 2 · Retail &amp; Marketplace</span>
                    <h4 class="font-bold text-sm text-navy-900">Penjualan Buku (Omnichannel)</h4>
                    <div class="font-display text-2xl font-bold text-emerald-800">Rp {{ number_format($finance['stream_retail'], 0, ',', '.') }}</div>
                    <div class="h-2 bg-emerald-100 rounded-full overflow-hidden"><div class="h-full bg-emerald-600" style="width: {{ $pct2 }}%"></div></div>
                    <p class="text-[11px] text-slate-500">Kontribusi {{ $pct2 }}% dari total omzet</p>
                </div>

                <div class="p-5 rounded-2xl bg-faqih-500/10 border border-faqih-500/25 space-y-2">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-faqih-700">Stream 3 · Order Cetak</span>
                    <h4 class="font-bold text-sm text-navy-900">Cetak Ekstra Penulis</h4>
                    <div class="font-display text-2xl font-bold text-navy-900">Rp {{ number_format($finance['stream_print'], 0, ',', '.') }}</div>
                    <div class="h-2 bg-sky-100 rounded-full overflow-hidden"><div class="h-full bg-faqih-600" style="width: {{ $pct3 }}%"></div></div>
                    <p class="text-[11px] text-slate-500">Kontribusi {{ $pct3 }}% dari total omzet</p>
                </div>
            </div>
        </div>
    </div>

    <!-- SUB-TAB 2: LABA RUGI (P&L) — KHUSUS SUPER ADMIN -->
    @if($isSuper)
    <div id="fintab-pnl" class="fin-tab-panel hidden bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-xs space-y-5">
        <div>
            <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Laporan Laba Rugi (Profit &amp; Loss)</span>
            <h3 class="font-display text-2xl font-bold text-navy-900">{{ $cms['companyLegalName'] ?? 'CV. Faqih Karya Publishing' }}</h3>
        </div>
        <div class="divide-y divide-ivory-100 text-sm">
            <div class="py-3 flex justify-between"><span class="text-slate-600">Pendapatan Stream 1 (Biaya Paket Penerbitan)</span><span class="font-bold text-navy-900">Rp {{ number_format($finance['stream_publishing'], 0, ',', '.') }}</span></div>
            <div class="py-3 flex justify-between"><span class="text-slate-600">Pendapatan Stream 2 (Penjualan Retail &amp; Marketplace)</span><span class="font-bold text-navy-900">Rp {{ number_format($finance['stream_retail'], 0, ',', '.') }}</span></div>
            <div class="py-3 flex justify-between"><span class="text-slate-600">Pendapatan Stream 3 (Order Cetak Ekstra Penulis)</span><span class="font-bold text-navy-900">Rp {{ number_format($finance['stream_print'], 0, ',', '.') }}</span></div>
            <div class="py-3.5 flex justify-between bg-ivory-50 px-4 rounded-xl font-bold text-navy-900"><span>Total Pendapatan Kotor (Gross Revenue)</span><span>Rp {{ number_format($finance['total_gross'], 0, ',', '.') }}</span></div>
            <div class="py-3 flex justify-between text-rose-700"><span>Dikurangi: Kewajiban Pool Royalti Penulis</span><span class="font-bold">- Rp {{ number_format($finance['royalty_pool'], 0, ',', '.') }}</span></div>
            <div class="py-3 flex justify-between text-rose-700"><span>Dikurangi: Beban Operasional (OpEx)</span><span class="font-bold">- Rp {{ number_format($finance['total_opex'], 0, ',', '.') }}</span></div>
            <div class="py-4 flex justify-between bg-navy-900 text-white px-5 rounded-2xl text-base font-extrabold">
                <span>Laba Bersih Operasional (Net Profit — Margin {{ $finance['net_margin'] }}%)</span>
                <span class="text-gold-400">Rp {{ number_format($finance['net_profit'], 0, ',', '.') }}</span>
            </div>
        </div>
    </div>

    <!-- SUB-TAB 3: ARUS KAS — KHUSUS SUPER ADMIN -->
    <div id="fintab-cashflow" class="fin-tab-panel hidden bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-xs space-y-5">
        <h3 class="font-display text-2xl font-bold text-navy-900">Laporan Arus Kas (Cash Flow Statement)</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div class="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span class="text-xs font-bold text-emerald-700 uppercase">Kas Masuk (Cash Inflow)</span>
                <div class="font-display text-3xl font-bold text-emerald-800 mt-2">Rp {{ number_format($finance['cash_inflow'], 0, ',', '.') }}</div>
                <p class="text-xs text-emerald-700/80 mt-1">Pembayaran terverifikasi + omzet retail</p>
            </div>
            <div class="p-5 rounded-2xl bg-rose-50 border border-rose-200">
                <span class="text-xs font-bold text-rose-700 uppercase">Kas Keluar (Cash Outflow)</span>
                <div class="font-display text-3xl font-bold text-rose-800 mt-2">Rp {{ number_format($finance['cash_outflow'], 0, ',', '.') }}</div>
                <p class="text-xs text-rose-700/80 mt-1">OpEx (Rp {{ number_format($finance['total_opex'], 0, ',', '.') }}) + Royalti Cair (Rp {{ number_format($finance['royalty_paid'], 0, ',', '.') }})</p>
            </div>
            <div class="p-5 rounded-2xl bg-navy-900 text-white">
                <span class="text-xs font-bold text-gold-400 uppercase">Posisi Kas Bersih (Net Cash)</span>
                <div class="font-display text-3xl font-bold text-white mt-2">Rp {{ number_format($finance['net_cash'], 0, ',', '.') }}</div>
                <p class="text-xs text-slate-300 mt-1">Saldo kas operasional aktif</p>
            </div>
        </div>
    </div>

    <!-- SUB-TAB 3B: MUTASI KEUANGAN PER BULAN (SALDO AWAL, TRANSAKSI DETAIL & SALDO AKHIR) -->
    @php
        $monthlyMutations = $finance['monthly_mutations'] ?? [];
        $defaultMonthKey = isset($monthlyMutations[$finance['default_month'] ?? ''])
            ? $finance['default_month']
            : array_key_first($monthlyMutations);
    @endphp
    <div id="fintab-mutations" class="fin-tab-panel hidden space-y-6">
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-xs space-y-6">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Rekening Koran Internal Penerbit</span>
                    <h3 class="font-display text-2xl sm:text-3xl font-bold text-navy-900 mt-0.5">Mutasi Keuangan Per Bulan</h3>
                    <p class="text-xs text-slate-500 mt-1">Pantau Saldo Awal Bulan, seluruh arus kas masuk &amp; keluar secara kronologis, hingga Saldo Akhir Bulan.</p>
                </div>
                <div class="flex flex-wrap items-center gap-2.5 print:hidden">
                    <select id="mutation-month-select" onchange="renderMonthlyMutation(this.value)" class="px-4 py-2.5 rounded-xl border border-ivory-200 bg-ivory-50 text-xs font-bold text-navy-900">
                        @foreach($monthlyMutations as $ym => $mData)
                            <option value="{{ $ym }}" @selected($ym === $defaultMonthKey)>{{ $mData['month_label'] }} ({{ $mData['tx_count'] }} transaksi)</option>
                        @endforeach
                    </select>
                    <a id="mutation-csv-link" href="{{ route('admin.export.mutations.csv', ['month' => $defaultMonthKey]) }}" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition">
                        ⬇ Ekspor CSV Bulan Ini
                    </a>
                </div>
            </div>

            <!-- 4 Kartu Saldo Bulanan -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div class="p-5 rounded-2xl bg-ivory-50 border border-ivory-200">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Saldo Awal Bulan</span>
                    <div id="mut-opening" class="font-display text-2xl font-bold text-navy-900 mt-1.5">Rp 0</div>
                    <p class="text-[11px] text-slate-500 mt-1">Akumulasi kas s.d. akhir bulan lalu</p>
                </div>
                <div class="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Total Pemasukan (+)</span>
                    <div id="mut-in" class="font-display text-2xl font-bold text-emerald-800 mt-1.5">Rp 0</div>
                    <p class="text-[11px] text-emerald-700/80 mt-1">Paket, Cetak, Invoice &amp; Retail</p>
                </div>
                <div class="p-5 rounded-2xl bg-rose-50 border border-rose-200">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-rose-700">Total Pengeluaran (−)</span>
                    <div id="mut-out" class="font-display text-2xl font-bold text-rose-800 mt-1.5">Rp 0</div>
                    <p class="text-[11px] text-rose-700/80 mt-1">OpEx &amp; Pencairan Royalti Lunas</p>
                </div>
                <div class="p-5 rounded-2xl bg-navy-900 text-white">
                    <div class="flex items-center justify-between">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-gold-400">Saldo Akhir Bulan</span>
                        <span id="mut-net-badge" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">+Rp 0</span>
                    </div>
                    <div id="mut-closing" class="font-display text-2xl font-bold text-white mt-1.5">Rp 0</div>
                    <p id="mut-period-label" class="text-[11px] text-slate-300 mt-1">Posisi kas akhir periode</p>
                </div>
            </div>

            <!-- Tabel Detail Transaksi Mutasi -->
            <div class="overflow-x-auto rounded-2xl border border-ivory-200">
                <table class="w-full text-xs text-left">
                    <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                        <tr>
                            <th class="px-4 py-3.5">Tanggal</th>
                            <th class="px-4 py-3.5">Referensi</th>
                            <th class="px-4 py-3.5">Sumber / Kategori</th>
                            <th class="px-4 py-3.5">Keterangan &amp; Pihak</th>
                            <th class="px-4 py-3.5 text-right">Masuk (+)</th>
                            <th class="px-4 py-3.5 text-right">Keluar (−)</th>
                            <th class="px-4 py-3.5 text-right">Saldo Berjalan</th>
                        </tr>
                    </thead>
                    <tbody id="mut-tbody" class="divide-y divide-ivory-100"></tbody>
                </table>
            </div>
        </div>
    </div>
    @endif

    <!-- SUB-TAB 4: RIWAYAT INVOICE MANUAL -->
    <div id="fintab-invoices" class="fin-tab-panel hidden bg-white rounded-3xl border border-ivory-200 shadow-xs overflow-hidden">
        <div class="p-6 border-b border-ivory-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
                <h3 class="font-display text-2xl font-bold text-navy-900">Riwayat Invoice Manual</h3>
                <p class="text-xs text-slate-500">Daftar seluruh invoice kustom yang diterbitkan oleh Admin Redaksi &amp; Super Admin.</p>
            </div>
            <button type="button" onclick="openManualInvoiceModal()" class="px-4 py-2 rounded-xl bg-faqih-600 hover:bg-faqih-700 text-white text-xs font-bold">+ Buat Invoice Manual</button>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
                <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                    <tr>
                        <th class="px-6 py-3.5">No. Invoice &amp; Tanggal</th>
                        <th class="px-4 py-3.5">Pelanggan / Penulis</th>
                        <th class="px-4 py-3.5">Item &amp; Kategori</th>
                        <th class="px-4 py-3.5">Total Tagihan</th>
                        <th class="px-4 py-3.5">Status</th>
                        <th class="px-6 py-3.5 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @forelse($invoices as $inv)
                        <tr class="hover:bg-ivory-50/50">
                            <td class="px-6 py-3.5"><div class="font-mono font-bold text-navy-900">{{ $inv->invoice_number }}</div><div class="text-slate-500">{{ $inv->invoice_date }}</div></td>
                            <td class="px-4 py-3.5"><div class="font-bold text-navy-900">{{ $inv->customer_name }}</div><div class="text-slate-500">{{ $inv->customer_phone ?: $inv->customer_email }}</div></td>
                            <td class="px-4 py-3.5"><div class="font-semibold">{{ $inv->book_title ?: ($inv->items[0]['description'] ?? '-') }}</div><div class="text-slate-400">{{ count($inv->items ?? []) }} item • {{ $inv->payment_method }}</div></td>
                            <td class="px-4 py-3.5 font-bold text-navy-900">Rp {{ number_format($inv->total_amount, 0, ',', '.') }}</td>
                            @php $invPaid = \App\Services\FinanceLedgerService::isInvoicePaid($inv->payment_status); @endphp
                            <td class="px-4 py-3.5"><span class="px-2.5 py-0.5 rounded-full font-bold {{ $invPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">{{ $inv->payment_status }}</span></td>
                            <td class="px-6 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                                @if(!$invPaid)
                                    <form method="POST" action="{{ route('admin.invoices.paid', $inv) }}" class="inline">
                                        @csrf <button class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Lunas</button>
                                    </form>
                                @endif
                                <button type="button" onclick="openEditInvoiceModal({{ $inv->id }})" class="px-3 py-1.5 rounded-lg bg-gold-500/20 hover:bg-gold-500 hover:text-navy-950 text-gold-600 font-bold transition">Edit</button>
                                <button type="button" onclick="openInvoicePreview('{{ route('admin.invoices.print', $inv) }}', 'Invoice {{ addslashes($inv->invoice_number) }}')" class="inline-block px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-bold transition">👁 Preview</button>
                                <form method="POST" action="{{ route('admin.invoices.delete', $inv) }}" onsubmit="return confirm('Hapus invoice ini?')" class="inline">
                                    @csrf @method('DELETE')
                                    <button class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold hover:bg-rose-100">Hapus</button>
                                </form>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada invoice manual.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    <!-- SUB-TAB 5: PENGELUARAN (OPEX) — KHUSUS SUPER ADMIN -->
    @if($isSuper)
    <div id="fintab-opex" class="fin-tab-panel hidden bg-white rounded-3xl border border-ivory-200 shadow-xs overflow-hidden">
        <div class="p-6 border-b border-ivory-200 flex items-center justify-between">
            <div>
                <h3 class="font-display text-2xl font-bold text-navy-900">Pengeluaran Operasional (OpEx)</h3>
                <p class="text-xs text-slate-500">Total Beban Operasional: <strong class="text-rose-700">Rp {{ number_format($finance['total_opex'], 0, ',', '.') }}</strong></p>
            </div>
            <button type="button" onclick="document.getElementById('modal-input-expense').classList.remove('hidden')" class="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold">+ Input Pengeluaran</button>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
                <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                    <tr><th class="px-6 py-3">Tanggal &amp; Ref</th><th class="px-4 py-3">Kategori</th><th class="px-4 py-3">Deskripsi</th><th class="px-4 py-3">Nominal</th><th class="px-6 py-3 text-right">Aksi</th></tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @forelse($expenses as $exp)
                        <tr>
                            <td class="px-6 py-3"><div class="font-bold text-navy-900">{{ $exp->expense_date->format('d M Y') }}</div><div class="font-mono text-slate-400">{{ $exp->reference_number }}</div></td>
                            <td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full bg-ivory-100 font-bold text-navy-900">{{ $exp->category }}</span></td>
                            <td class="px-4 py-3 text-slate-700">{{ $exp->description }}</td>
                            <td class="px-4 py-3 font-bold text-rose-700">Rp {{ number_format($exp->amount, 0, ',', '.') }}</td>
                            <td class="px-6 py-3 text-right space-x-1.5 whitespace-nowrap">
                                <button type="button" onclick="openEditExpenseModal({{ $exp->id }})" class="px-2.5 py-1 rounded-lg bg-gold-500/20 text-gold-600 hover:bg-gold-500 hover:text-navy-950 font-bold">Edit</button>
                                <form method="POST" action="{{ route('admin.expenses.delete', $exp) }}" onsubmit="return confirm('Hapus pengeluaran ini?')" class="inline">
                                    @csrf @method('DELETE')
                                    <button class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold">Hapus</button>
                                </form>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="5" class="py-10 text-center text-slate-400">Belum ada catatan pengeluaran operasional.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
    @endif

    <!-- SUB-TAB 6: PEMBAYARAN TERVERIFIKASI & ANTREAN VERIFIKASI -->
    <div id="fintab-verified" class="fin-tab-panel hidden space-y-6">
        <!-- Antrean Verifikasi Bukti Transfer Penulis -->
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4">
            <h3 class="font-display text-xl font-bold text-navy-900">Verifikasi Pembayaran Paket &amp; Order Cetak Proyek</h3>
            <div class="overflow-x-auto">
                <table class="w-full text-xs text-left">
                    <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                        <tr><th class="px-4 py-3">Proyek &amp; Penulis</th><th class="px-4 py-3">Biaya Paket</th><th class="px-4 py-3">Order Cetak</th><th class="px-4 py-3 text-right">Aksi</th></tr>
                    </thead>
                    <tbody class="divide-y divide-ivory-100">
                        @foreach($projects as $proj)
                            <tr>
                                <td class="px-4 py-3"><div class="font-bold text-navy-900">{{ $proj->title }}</div><div class="text-slate-500">{{ $proj->author_name }} • {{ $proj->displayProjectNumber() }}</div></td>
                                <td class="px-4 py-3">
                                    <div class="font-bold">Rp {{ number_format($proj->publishing_fee_amount ?: ($proj->package?->price ?? 0), 0, ',', '.') }}</div>
                                    <span class="px-2 py-0.5 rounded-full font-bold {{ $proj->publishing_fee_status === 'Verified' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">{{ $proj->publishing_fee_status }}</span>
                                    @if($proj->publishing_fee_receipt_path)
                                        <button type="button" onclick="openReceiptLightbox('{{ route('asset.project', [$proj, 'fee_receipt']) }}', 'Bukti Bayar Paket — {{ addslashes($proj->title) }}')" class="ml-1.5 px-2 py-0.5 rounded-md bg-faqih-500/15 text-faqih-700 font-bold hover:bg-faqih-500/25">Lihat Bukti</button>
                                    @else
                                        <span class="ml-1 text-[10px] text-slate-400">(Belum unggah bukti)</span>
                                    @endif
                                </td>
                                <td class="px-4 py-3">
                                    @if($proj->author_print_order_copies > 0)
                                        <div class="font-bold">{{ $proj->author_print_order_copies }} eks (Rp {{ number_format($proj->author_print_order_total, 0, ',', '.') }})</div>
                                        <span class="px-2 py-0.5 rounded-full bg-ivory-100 font-bold">{{ $proj->author_print_order_status }}</span>
                                        @if($proj->author_print_order_receipt_path)
                                            <button type="button" onclick="openReceiptLightbox('{{ route('asset.project', [$proj, 'print_receipt']) }}', 'Bukti Order Cetak — {{ addslashes($proj->title) }}')" class="ml-1.5 px-2 py-0.5 rounded-md bg-faqih-500/15 text-faqih-700 font-bold hover:bg-faqih-500/25">Lihat Bukti</button>
                                        @endif
                                    @else
                                        <span class="text-slate-400">—</span>
                                    @endif
                                </td>
                                <td class="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                                    @if($proj->publishing_fee_status !== 'Verified')
                                        <form method="POST" action="{{ route('admin.project.verify-payment', $proj) }}" class="inline">
                                            @csrf <input type="hidden" name="kind" value="fee">
                                            <button class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">Verifikasi Paket</button>
                                        </form>
                                        @if($proj->publishing_fee_receipt_path)
                                            <button type="button" onclick="openRejectPaymentModal('{{ route('admin.project.reject-payment', $proj) }}', 'fee', '{{ addslashes($proj->title) }}')" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Tolak</button>
                                        @endif
                                    @endif
                                    @if($proj->author_print_order_copies > 0 && !in_array($proj->author_print_order_status, ['Paid','Printing','Shipped'], true))
                                        <form method="POST" action="{{ route('admin.project.verify-payment', $proj) }}" class="inline">
                                            @csrf <input type="hidden" name="kind" value="print">
                                            <button class="px-3 py-1.5 rounded-lg bg-gold-500 text-navy-950 font-bold">Verifikasi Cetak</button>
                                        </form>
                                        @if($proj->author_print_order_receipt_path)
                                            <button type="button" onclick="openRejectPaymentModal('{{ route('admin.project.reject-payment', $proj) }}', 'print', '{{ addslashes($proj->title) }}')" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Tolak Cetak</button>
                                        @endif
                                    @endif
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Antrean Verifikasi Pesanan Buku Langsung Website -->
        @if(($bookOrders ?? collect())->count() > 0)
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4">
            <h3 class="font-display text-xl font-bold text-navy-900">Verifikasi Pesanan Buku Langsung dari Website ({{ $bookOrders->count() }})</h3>
            <div class="overflow-x-auto">
                <table class="w-full text-xs text-left">
                    <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                        <tr><th class="px-4 py-3">Invoice &amp; Pembeli</th><th class="px-4 py-3">Buku &amp; Total</th><th class="px-4 py-3">Bukti Bayar</th><th class="px-4 py-3 text-right">Aksi</th></tr>
                    </thead>
                    <tbody class="divide-y divide-ivory-100">
                        @foreach($bookOrders as $ord)
                            <tr>
                                <td class="px-4 py-3"><div class="font-mono font-bold text-navy-900">{{ $ord->invoice_number }}</div><div class="text-slate-500">{{ $ord->customer_name }} • {{ $ord->customer_phone }}</div></td>
                                <td class="px-4 py-3"><div class="font-bold">{{ $ord->book_title }} ({{ $ord->quantity }} eks)</div><div class="text-emerald-700 font-bold">Rp {{ number_format($ord->total_amount, 0, ',', '.') }} • {{ $ord->payment_status }}</div></td>
                                <td class="px-4 py-3">
                                    @if($ord->receipt_path)
                                        <button type="button" onclick="openReceiptLightbox('{{ route('admin.orders.receipt', $ord) }}', 'Bukti Bayar {{ $ord->invoice_number }}')" class="px-3 py-1 rounded-lg bg-faqih-500/15 text-faqih-700 font-bold hover:bg-faqih-500/25">Lihat Bukti Bayar</button>
                                    @else
                                        <span class="text-slate-400">Belum diunggah</span>
                                    @endif
                                </td>
                                <td class="px-4 py-3 text-right">
                                    @if($ord->payment_status !== 'Paid')
                                        <form method="POST" action="{{ route('admin.orders.verify', $ord) }}" class="inline">@csrf <button class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">Verifikasi Lunas</button></form>
                                    @else
                                        <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">Lunas</span>
                                    @endif
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
        @endif

        <!-- Ledger Semua Pembayaran Terverifikasi (Dengan Kolom Bukti Bayar!) -->
        <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs space-y-4">
            <h3 class="font-display text-xl font-bold text-navy-900">Buku Besar Pembayaran Terverifikasi ({{ $finance['verified_payments']->count() }})</h3>
            <div class="overflow-x-auto">
                <table class="w-full text-xs text-left">
                    <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                        <tr><th class="px-4 py-3">Tanggal &amp; Ref</th><th class="px-4 py-3">Sumber</th><th class="px-4 py-3">Klien &amp; Keterangan</th><th class="px-4 py-3">Nominal</th><th class="px-4 py-3">Bukti Bayar</th><th class="px-4 py-3 text-right">Invoice</th></tr>
                    </thead>
                    <tbody class="divide-y divide-ivory-100">
                        @forelse($finance['verified_payments'] as $vp)
                            <tr>
                                <td class="px-4 py-3"><div class="font-mono font-bold text-navy-900">{{ $vp['ref'] }}</div><div class="text-slate-400">{{ $vp['date'] }}</div></td>
                                <td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">{{ $vp['source'] }}</span></td>
                                <td class="px-4 py-3"><div class="font-bold">{{ $vp['customer'] }}</div><div class="text-slate-500">{{ $vp['title'] }}</div></td>
                                <td class="px-4 py-3 font-bold text-emerald-700">Rp {{ number_format($vp['amount'], 0, ',', '.') }}</td>
                                <td class="px-4 py-3">
                                    @if(!empty($vp['receipt_url']))
                                        <button type="button" onclick="openReceiptLightbox('{{ $vp['receipt_url'] }}', 'Bukti Bayar {{ addslashes($vp['ref']) }}')" class="px-2.5 py-1 rounded-lg bg-faqih-500/15 text-faqih-700 font-bold hover:bg-faqih-500/25">Lihat Bukti</button>
                                    @else
                                        <span class="text-slate-400 text-[11px]">Verifikasi Manual</span>
                                    @endif
                                </td>
                                <td class="px-4 py-3 text-right">
                                    @if(!empty($vp['invoice_url']))
                                        <button type="button" onclick="openInvoicePreview('{{ $vp['invoice_url'] }}', 'Invoice {{ addslashes($vp['ref']) }}')" class="px-3 py-1 rounded-lg bg-navy-900 hover:bg-navy-800 text-white font-bold transition">👁 Preview</button>
                                    @else
                                        <span class="text-slate-400">—</span>
                                    @endif
                                </td>
                            </tr>
                        @empty
                            <tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada transaksi terverifikasi.</td></tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- SUB-TAB 7: BUKU BESAR PENJUALAN & ROYALTI PENULIS -->
    <div id="fintab-royalty-ledger" class="fin-tab-panel hidden bg-white rounded-3xl border border-ivory-200 shadow-xs overflow-hidden">
        <div class="p-6 border-b border-ivory-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
                <h3 class="font-display text-2xl font-bold text-navy-900">Buku Besar Penjualan &amp; Royalti Penulis</h3>
                <p class="text-xs text-slate-500">Kelola pencatatan penjualan buku lintas kanal dan pencairan royalti kepada penulis.</p>
            </div>
            <button type="button" onclick="document.getElementById('modal-input-sales').classList.remove('hidden')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">+ Input Penjualan</button>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
                <thead class="bg-ivory-50 uppercase text-slate-500 border-b border-ivory-200">
                    <tr><th class="px-6 py-3.5">Buku &amp; Penulis</th><th class="px-4 py-3.5">Kanal</th><th class="px-4 py-3.5">Qty</th><th class="px-4 py-3.5">Omzet</th><th class="px-4 py-3.5">Royalti Penulis</th><th class="px-4 py-3.5">Status</th><th class="px-6 py-3.5 text-right">Aksi</th></tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @forelse($royalties as $r)
                        <tr class="hover:bg-ivory-50/50">
                            <td class="px-6 py-3.5"><div class="font-bold text-navy-900">{{ $r->book_title }}</div><div class="text-slate-500">{{ $r->author_name }} {{ $r->bank_account_details ? '• ' . $r->bank_account_details : '' }}</div></td>
                            <td class="px-4 py-3.5">{{ $r->channel }}</td>
                            <td class="px-4 py-3.5 font-bold">{{ $r->copies_sold }} eks</td>
                            <td class="px-4 py-3.5">Rp {{ number_format($r->gross_revenue, 0, ',', '.') }}</td>
                            <td class="px-4 py-3.5 font-bold text-emerald-700">Rp {{ number_format($r->author_royalty_amount, 0, ',', '.') }}</td>
                            @php $royPaid = \App\Services\FinanceLedgerService::isRoyaltyPaid($r->payout_status); @endphp
                            <td class="px-4 py-3.5"><span class="px-2.5 py-0.5 rounded-full font-bold {{ $royPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">{{ $r->payout_status }}</span></td>
                            <td class="px-6 py-3.5 text-right whitespace-nowrap space-x-1.5">
                                @if(!$royPaid)
                                    <form method="POST" action="{{ route('admin.royalties.paid', $r) }}" class="inline">
                                        @csrf <button class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Lunas</button>
                                    </form>
                                @endif
                                <button type="button" onclick="openEditRoyaltyModal({{ $r->id }})" class="px-2.5 py-1.5 rounded-lg bg-gold-500/20 text-gold-600 hover:bg-gold-500 hover:text-navy-950 font-bold">Edit</button>
                                <form method="POST" action="{{ route('admin.royalties.delete', $r) }}" onsubmit="return confirm('Hapus catatan royalti ini?')" class="inline">
                                    @csrf @method('DELETE')
                                    <button class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold">Hapus</button>
                                </form>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="7" class="py-10 text-center text-slate-400">Belum ada data penjualan buku.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</div>

<!-- ======================================================================= -->
<!-- POPUP MODAL 1: BUAT INVOICE / TAGIHAN MANUAL (LENGKAP SEPERTI GAMBAR 3) -->
<!-- ======================================================================= -->
<div id="modal-manual-invoice" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-ivory-200 max-h-[92vh] overflow-y-auto">
        <div class="p-6 border-b border-ivory-100 flex items-center justify-between sticky top-0 bg-white rounded-t-3xl z-10">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-faqih-500/15 text-faqih-700 flex items-center justify-center">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                </div>
                <div>
                    <h3 id="inv-modal-heading" class="font-display text-xl font-bold text-navy-900">Buat Invoice / Tagihan Manual</h3>
                    <p class="text-xs text-slate-500">Terbitkan atau perbarui invoice resmi kustom untuk Penulis atau Pembeli Toko Buku</p>
                </div>
            </div>
            <button type="button" onclick="document.getElementById('modal-manual-invoice').classList.add('hidden')" class="w-8 h-8 rounded-full hover:bg-ivory-100 text-slate-500 font-bold">✕</button>
        </div>

        <form method="POST" action="{{ route('admin.invoices.store') }}" id="manual-invoice-form" class="p-6 space-y-4 text-xs">
            @csrf
            <input type="hidden" name="project_id" id="inv-project-id" value="">
            <input type="hidden" name="items_json" id="inv-items-json" value="[]">

            <!-- Impor Otomatis dari Naskah Penulis -->
            <div class="p-4 rounded-2xl bg-sky-50/80 border border-sky-200 space-y-2">
                <div class="flex items-center justify-between">
                    <span class="font-bold text-sky-900">Impor Data dari Naskah Penulis (Otomatis Isi)</span>
                    <span class="text-[11px] text-sky-700">Pilih proyek untuk mengisi form secara instan</span>
                </div>
                <select id="inv-import-project" onchange="importProjectToInvoice(this.value)" class="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-white text-navy-900">
                    <option value="">-- Pilih Naskah Terdaftar untuk Mengisi Data --</option>
                    @foreach($projectsForInvoice as $pi)
                        <option value="{{ $pi['id'] }}">{{ $pi['label'] }}</option>
                    @endforeach
                </select>
            </div>

            <!-- Nomor, Tanggal & Kategori -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Nomor Invoice *</label>
                    <input type="text" name="invoice_number" id="inv-number" value="{{ $defaultInvNo }}" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 font-mono">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Tanggal Invoice *</label>
                    <input type="date" name="invoice_date" id="inv-date" value="{{ date('Y-m-d') }}" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200">
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Kategori Tagihan *</label>
                    <select name="payment_type" id="inv-type" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        <option value="COMBINED">Gabungan: Biaya Terbit &amp; Cetak</option>
                        <option value="PUBLISHING_FEE">Biaya Paket Penerbitan</option>
                        <option value="AUTHOR_PRINT_ORDER">Order Cetak Eksemplar Penulis</option>
                        <option value="STORE_ORDER">Pembelian Toko Buku</option>
                        <option value="CUSTOM_SERVICE">Layanan Kustom / Konsultasi</option>
                    </select>
                </div>
            </div>

            <!-- Data Pelanggan -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label class="block font-bold text-navy-900 mb-1">Nama Pelanggan / Penulis *</label><input type="text" name="customer_name" id="inv-name" required placeholder="Contoh: Prof. Dr. Ahmad Hidayat" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold text-navy-900 mb-1">Email Pelanggan</label><input type="email" name="customer_email" id="inv-email" placeholder="ahmad@gmail.com" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold text-navy-900 mb-1">No. WhatsApp / HP</label><input type="text" name="customer_phone" id="inv-phone" placeholder="08123456789" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold text-navy-900 mb-1">Judul Utama / Keterangan (Opsional)</label><input type="text" name="book_title" id="inv-title" placeholder="Contoh: Kumpulan Naskah / Multi-Judul" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div class="sm:col-span-2"><label class="block font-bold text-navy-900 mb-1">Alamat Pengiriman / Domisili</label><input type="text" name="customer_address" id="inv-address" placeholder="Jl. Malioboro No. 45, Yogyakarta" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            </div>

            <!-- Status & Metode Pembayaran -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Status Pembayaran *</label>
                    <select name="payment_status" id="inv-status" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white font-semibold">
                        <option value="PENDING">Menunggu Pembayaran (Belum Bayar)</option>
                        <option value="LUNAS">Lunas (Terverifikasi)</option>
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-navy-900 mb-1">Metode Pembayaran Rekomendasi</label>
                    <select name="payment_method" id="inv-method" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        <option>Transfer Bank BCA</option>
                        <option>Transfer Bank Mandiri</option>
                        <option>Transfer Bank BRI</option>
                        <option>Transfer Bank Syariah Indonesia (BSI)</option>
                        <option>QRIS Resmi Redaksi</option>
                        <option>Tunai / Cash Kantor Redaksi</option>
                    </select>
                </div>
            </div>

            <!-- Rincian Item Tagihan Multi-Baris -->
            <div class="pt-2 border-t border-ivory-200 space-y-3">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <span class="font-bold text-navy-900">Rincian Item Tagihan *</span>
                        <p class="text-[11px] text-slate-500">Dapat memuat multi-judul naskah dan gabungan biaya terbit + cetak</p>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                        <button type="button" onclick="addInvoiceItem('Biaya Paket Penerbitan Buku', 1, 1850000)" class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold hover:bg-emerald-100">+ Paket Terbit</button>
                        <button type="button" onclick="addInvoiceItem('Order Cetak Eksemplar Penulis', 20, {{ (int) ($cms['defaultAuthorPrintPrice'] ?? 25000) }})" class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-bold hover:bg-amber-100">+ Cetak Buku</button>
                        <button type="button" onclick="addInvoiceItem('Ongkos Kirim Ekspedisi Buku', 1, 35000)" class="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 font-bold hover:bg-purple-100">+ Ongkir</button>
                        <button type="button" onclick="addInvoiceItem('', 1, 0)" class="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 font-bold hover:bg-sky-100">+ Baris Baru</button>
                    </div>
                </div>

                <div id="inv-items-container" class="space-y-2.5"></div>

                <!-- Ringkasan Total Real-Time -->
                <div class="p-4 rounded-2xl bg-ivory-50 border border-ivory-200 space-y-2">
                    <div class="flex justify-between text-slate-600"><span>Subtotal Rincian Item:</span><strong id="inv-subtotal-display">Rp 0</strong></div>
                    <div class="flex items-center justify-between gap-3">
                        <span class="text-slate-600">Potongan Diskon Khusus (Rp):</span>
                        <input type="number" name="discount" id="inv-discount" value="0" min="0" oninput="renderInvoiceTotals()" class="w-40 px-3 py-1.5 rounded-xl border border-ivory-200 bg-white text-right font-bold">
                    </div>
                    <div class="pt-2 border-t border-ivory-200 flex justify-between items-center text-sm font-extrabold text-navy-900">
                        <span>TOTAL TAGIHAN AKHIR:</span>
                        <span id="inv-grandtotal-display" class="text-lg text-navy-900">Rp 0</span>
                    </div>
                </div>

                <div>
                    <label class="block font-bold text-navy-900 mb-1">Catatan Tambahan Invoice (Opsional)</label>
                    <textarea name="notes" id="inv-notes" rows="2" placeholder="Contoh: Harap lampirkan bukti transfer melalui WhatsApp Redaksi." class="w-full px-3 py-2 rounded-xl border border-ivory-200"></textarea>
                </div>
            </div>

            <div class="flex justify-end gap-2 pt-3 border-t border-ivory-100">
                <button type="button" onclick="document.getElementById('modal-manual-invoice').classList.add('hidden')" class="px-5 py-2.5 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button type="submit" id="inv-modal-submit" class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold shadow transition">Terbitkan Invoice Resmi</button>
            </div>
        </form>
    </div>
</div>

<!-- ======================================================================= -->
<!-- POPUP MODAL 2: INPUT PENJUALAN & ROYALTI (ADMIN & SUPER ADMIN)          -->
<!-- ======================================================================= -->
<div id="modal-input-sales" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-ivory-200 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-5">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-emerald-600">Pencatatan Penjualan Buku</span>
                <h3 class="font-display text-2xl font-bold text-navy-900">Input Penjualan &amp; Royalti Penulis</h3>
            </div>
            <button type="button" onclick="document.getElementById('modal-input-sales').classList.add('hidden')" class="w-8 h-8 rounded-full hover:bg-ivory-100 font-bold text-slate-500">✕</button>
        </div>

        <form method="POST" action="{{ route('admin.royalties.store') }}" class="space-y-4 text-xs">
            @csrf
            <div class="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                <label class="block font-bold text-emerald-900 mb-1">Pilih Cepat dari Katalog Buku (Opsional)</label>
                <select onchange="fillSaleFromBook(this.value)" class="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white">
                    <option value="">-- Pilih Buku untuk Mengisi Otomatis --</option>
                    @foreach($booksForSales as $idx => $bs)
                        <option value="{{ $idx }}">{{ $bs['title'] }} — {{ $bs['author'] }} (Rp {{ number_format($bs['price'], 0, ',', '.') }})</option>
                    @endforeach
                </select>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="sm:col-span-2"><label class="block font-bold mb-1">Judul Buku *</label><input type="text" name="book_title" id="sale-title" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold mb-1">Nama Penulis *</label><input type="text" name="author_name" id="sale-author" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold mb-1">Email Akun Penulis</label><input type="email" name="author_email" placeholder="penulis@email.com" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div>
                    <label class="block font-bold mb-1">Kanal Penjualan *</label>
                    <select name="channel" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        <option>Shopee</option>
                        <option>Tokopedia</option>
                        <option>Website</option>
                        <option>WhatsApp Direct</option>
                        <option>Google Play Books</option>
                    </select>
                </div>
                <div><label class="block font-bold mb-1">Jumlah Terjual (Eks) *</label><input type="number" name="copies_sold" id="sale-qty" min="1" value="10" oninput="calcSalePreview()" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold mb-1">Harga Jual / Eks (Rp) *</label><input type="number" name="unit_price" id="sale-price" min="1000" value="75000" oninput="calcSalePreview()" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div><label class="block font-bold mb-1">Persentase Royalti (%) *</label><input type="number" name="royalty_percent" id="sale-pct" min="1" max="100" value="15" oninput="calcSalePreview()" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div class="sm:col-span-2"><label class="block font-bold mb-1">Rekening Tujuan Penulis</label><input type="text" name="bank_account_details" placeholder="BRI / BCA a.n. Nama Penulis" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            </div>

            <div class="p-3.5 rounded-2xl bg-ivory-50 border border-ivory-200 flex justify-between items-center">
                <div><span class="text-slate-500 block">Estimasi Omzet Kotor</span><strong id="sale-gross-preview" class="text-navy-900 text-sm">Rp 750.000</strong></div>
                <div class="text-right"><span class="text-slate-500 block">Hak Royalti Penulis</span><strong id="sale-royalty-preview" class="text-emerald-700 text-sm">Rp 112.500</strong></div>
            </div>

            <div class="flex justify-end gap-2 pt-2">
                <button type="button" onclick="document.getElementById('modal-input-sales').classList.add('hidden')" class="px-5 py-2.5 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button type="submit" class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold">Simpan Penjualan</button>
            </div>
        </form>
    </div>
</div>

<!-- ======================================================================= -->
<!-- POPUP MODAL 3: INPUT PENGELUARAN OPEX (KHUSUS SUPER ADMIN)              -->
<!-- ======================================================================= -->
@if($isSuper)
<div id="modal-input-expense" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-ivory-200">
        <div class="flex items-center justify-between mb-5">
            <div>
                <span class="text-xs font-bold uppercase tracking-widest text-gold-600">Khusus Super Admin</span>
                <h3 class="font-display text-2xl font-bold text-navy-900">Input Pengeluaran Operasional (OpEx)</h3>
            </div>
            <button type="button" onclick="document.getElementById('modal-input-expense').classList.add('hidden')" class="w-8 h-8 rounded-full hover:bg-ivory-100 font-bold text-slate-500">✕</button>
        </div>
        <form method="POST" action="{{ route('admin.expenses.store') }}" class="space-y-3 text-xs">
            @csrf
            <div class="grid grid-cols-2 gap-3">
                <div><label class="block font-bold mb-1">Tanggal *</label><input type="date" name="expense_date" value="{{ date('Y-m-d') }}" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
                <div>
                    <label class="block font-bold mb-1">Kategori *</label>
                    <select name="category" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white">
                        <option>Percetakan &amp; Kertas</option>
                        <option>Honor Editor &amp; Desainer</option>
                        <option>Marketing &amp; Iklan</option>
                        <option>Operasional &amp; Server</option>
                        <option>Pengiriman &amp; Kemasan</option>
                    </select>
                </div>
            </div>
            <div><label class="block font-bold mb-1">Deskripsi Pengeluaran *</label><input type="text" name="description" required placeholder="Contoh: Biaya cetak 30 eks &amp; laminasi doff" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div class="grid grid-cols-2 gap-3">
                <div><label class="block font-bold mb-1">Nominal (Rp) *</label><input type="number" name="amount" min="1000" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 font-bold"></div>
                <div><label class="block font-bold mb-1">No. Referensi / Kwitansi</label><input type="text" name="reference_number" placeholder="INV/EXP/2026/..." class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 font-mono"></div>
            </div>
            <div class="flex justify-end gap-2 pt-3">
                <button type="button" onclick="document.getElementById('modal-input-expense').classList.add('hidden')" class="px-5 py-2.5 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button type="submit" class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold transition">Simpan Pengeluaran</button>
            </div>
        </form>
    </div>
</div>
@endif

<!-- ======================================================================= -->
<!-- POPUP MODAL 4: EDIT ROYALTI PENULIS & LIGHTBOX BUKTI BAYAR              -->
<!-- ======================================================================= -->
<div id="modal-edit-royalty" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-ivory-200 max-h-[90vh] overflow-y-auto modal-reveal">
        <div class="flex items-center justify-between mb-5">
            <h3 class="font-display text-2xl font-bold text-navy-900">Edit Penjualan &amp; Royalti Penulis</h3>
            <button type="button" onclick="document.getElementById('modal-edit-royalty').classList.add('hidden')" class="w-8 h-8 rounded-full hover:bg-ivory-100 font-bold text-slate-500">✕</button>
        </div>
        <form id="edit-royalty-form" method="POST" class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            @csrf
            <div class="sm:col-span-2"><label class="block font-bold mb-1">Judul Buku *</label><input type="text" name="book_title" id="er-title" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold mb-1">Nama Penulis *</label><input type="text" name="author_name" id="er-author" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold mb-1">Email Penulis</label><input type="email" name="author_email" id="er-email" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold mb-1">Kanal *</label><input type="text" name="channel" id="er-channel" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold mb-1">Status Pencairan *</label><select name="payout_status" id="er-status" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200 bg-white"><option value="Pending">Pending</option><option value="Paid">Paid (Lunas)</option></select></div>
            <div><label class="block font-bold mb-1">Qty Terjual *</label><input type="number" name="copies_sold" id="er-qty" min="1" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold mb-1">Harga / Eks (Rp) *</label><input type="number" name="unit_price" id="er-price" min="1000" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold mb-1">Royalti (%) *</label><input type="number" step="0.1" name="royalty_percent" id="er-pct" min="1" max="100" required class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div><label class="block font-bold mb-1">Rekening Tujuan</label><input type="text" name="bank_account_details" id="er-bank" class="w-full px-3 py-2.5 rounded-xl border border-ivory-200"></div>
            <div class="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-ivory-100">
                <button type="button" onclick="document.getElementById('modal-edit-royalty').classList.add('hidden')" class="px-5 py-2.5 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button type="submit" class="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white font-extrabold">Simpan Perubahan</button>
            </div>
        </form>
    </div>
</div>

<div id="modal-receipt-lightbox" class="hidden fixed inset-0 z-50 bg-navy-950/85 backdrop-blur-xs flex items-center justify-center p-4" onclick="if(event.target===this)this.classList.add('hidden')">
    <div class="bg-white rounded-3xl max-w-2xl w-full p-5 shadow-2xl border border-ivory-200 max-h-[90vh] flex flex-col gap-3 modal-reveal">
        <div class="flex items-center justify-between">
            <h3 id="lb-title" class="font-display text-lg font-bold text-navy-900">Bukti Pembayaran</h3>
            <div class="flex items-center gap-2">
                <a id="lb-open-tab" href="#" target="_blank" class="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-bold">Buka Tab Baru ↗</a>
                <button type="button" onclick="document.getElementById('modal-receipt-lightbox').classList.add('hidden')" class="w-8 h-8 rounded-full hover:bg-ivory-100 font-bold text-slate-500">✕</button>
            </div>
        </div>
        <div class="flex-1 overflow-auto rounded-2xl bg-slate-100 flex items-center justify-center min-h-[340px]">
            <img id="lb-img" src="" alt="Bukti Transfer" class="max-w-full max-h-[70vh] object-contain rounded-xl">
        </div>
    </div>
</div>

<!-- MODAL TOLAK BUKTI TRANSFER -->
<div id="modal-reject-payment" class="hidden fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-ivory-200 space-y-4">
        <div class="flex items-center justify-between">
            <h3 id="reject-pay-title" class="font-display text-xl font-bold text-navy-900">Tolak Bukti Pembayaran</h3>
            <button type="button" onclick="document.getElementById('modal-reject-payment').classList.add('hidden')" class="w-8 h-8 rounded-full hover:bg-ivory-100 font-bold text-slate-500">✕</button>
        </div>
        <form id="reject-pay-form" method="POST" class="space-y-3 text-xs">
            @csrf
            <input type="hidden" name="kind" id="reject-pay-kind" value="fee">
            <div>
                <label class="block font-bold text-navy-900 mb-1">Alasan Penolakan (dikirim ke Penulis) *</label>
                <textarea name="reason" required rows="3" placeholder="Contoh: Nominal transfer belum sesuai atau foto bukti buram..." class="w-full px-3 py-2 rounded-xl border border-ivory-200"></textarea>
            </div>
            <div class="flex justify-end gap-2 pt-2">
                <button type="button" onclick="document.getElementById('modal-reject-payment').classList.add('hidden')" class="px-4 py-2 rounded-xl border border-ivory-200 font-bold text-slate-600">Batal</button>
                <button type="submit" class="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold">Tolak &amp; Kirim Pesan</button>
            </div>
        </form>
    </div>
</div>

@include('partials.invoice-preview-modal')

<script>
const _finProjects = @json($projectsForInvoice);
const _finBooks = @json($booksForSales);
const _finInvoices = @json($invoicesForEdit);
const _finRoyalties = @json($royaltiesForEdit);
const _finExpenses = @json($expensesForEdit);
const _invStoreUrl = "{{ route('admin.invoices.store') }}";
const _expStoreUrl = "{{ route('admin.expenses.store') }}";
let _invItems = [{ description: 'Biaya Paket Penerbitan Buku', quantity: 1, unit_price: 1850000 }];

function openRejectPaymentModal(actionUrl, kind, title) {
    document.getElementById('reject-pay-form').action = actionUrl;
    document.getElementById('reject-pay-kind').value = kind || 'fee';
    document.getElementById('reject-pay-title').textContent = 'Tolak Bukti — ' + (title || 'Proyek');
    document.getElementById('modal-reject-payment').classList.remove('hidden');
}

function openReceiptLightbox(url, title) {
    document.getElementById('lb-title').textContent = title || 'Bukti Pembayaran';
    document.getElementById('lb-open-tab').href = url;
    document.getElementById('lb-img').src = url;
    document.getElementById('modal-receipt-lightbox').classList.remove('hidden');
}

function openEditRoyaltyModal(id) {
    const r = _finRoyalties.find(x => String(x.id) === String(id));
    if (!r) return;
    document.getElementById('edit-royalty-form').action = r.update_url;
    document.getElementById('er-title').value = r.book_title || '';
    document.getElementById('er-author').value = r.author_name || '';
    document.getElementById('er-email').value = r.author_email || '';
    document.getElementById('er-channel').value = r.channel || '';
    document.getElementById('er-status').value = r.payout_status === 'Paid' ? 'Paid' : 'Pending';
    document.getElementById('er-qty').value = r.copies_sold || 1;
    document.getElementById('er-price').value = r.unit_price || 75000;
    document.getElementById('er-pct').value = r.royalty_percent || 15;
    document.getElementById('er-bank').value = r.bank_account_details || '';
    document.getElementById('modal-edit-royalty').classList.remove('hidden');
}

function openEditExpenseModal(id) {
    const e = _finExpenses.find(x => String(x.id) === String(id));
    const modal = document.getElementById('modal-input-expense');
    if (!e || !modal) return;
    const form = modal.querySelector('form');
    form.action = e.update_url;
    form.querySelector('[name="expense_date"]').value = e.expense_date || '';
    form.querySelector('[name="category"]').value = e.category || '';
    form.querySelector('[name="description"]').value = e.description || '';
    form.querySelector('[name="amount"]').value = e.amount || 0;
    form.querySelector('[name="reference_number"]').value = e.reference_number || '';
    modal.classList.remove('hidden');
}

function formatRp(n) {
    return 'Rp ' + (Number(n) || 0).toLocaleString('id-ID');
}

function switchFinTab(name, btn) {
    document.querySelectorAll('.fin-tab-panel').forEach(p => { p.classList.add('hidden'); p.classList.remove('tab-enter'); });
    const target = document.getElementById('fintab-' + name);
    if (target) {
        target.classList.remove('hidden');
        void target.offsetWidth;
        target.classList.add('tab-enter');
    }

    document.querySelectorAll('.fin-tab-btn').forEach(b => {
        b.classList.remove('bg-navy-900', 'text-white', 'font-bold');
        b.classList.add('text-slate-600', 'hover:bg-ivory-100', 'font-semibold');
        const svg = b.querySelector('svg');
        if (svg) { svg.classList.remove('text-gold-400'); svg.classList.add('text-slate-400'); }
    });
    if (btn) {
        btn.classList.remove('text-slate-600', 'hover:bg-ivory-100', 'font-semibold');
        btn.classList.add('bg-navy-900', 'text-white', 'font-bold');
        const svg = btn.querySelector('svg');
        if (svg) { svg.classList.remove('text-slate-400'); svg.classList.add('text-gold-400'); }
    }
}

function openManualInvoiceModal() {
    const form = document.getElementById('manual-invoice-form');
    form.action = _invStoreUrl;
    form.reset();
    document.getElementById('inv-project-id').value = '';
    document.getElementById('inv-modal-heading').textContent = 'Buat Invoice / Tagihan Manual';
    document.getElementById('inv-modal-submit').textContent = 'Terbitkan Invoice Resmi';
    document.getElementById('inv-number').value = 'INV-MANUAL/FKP/{{ date("Y") }}/' + Math.floor(1000 + Math.random() * 9000);
    document.getElementById('inv-date').value = '{{ date("Y-m-d") }}';
    document.getElementById('inv-discount').value = 0;
    _invItems = [{ description: 'Biaya Paket Penerbitan Buku', quantity: 1, unit_price: 1850000 }];
    document.getElementById('modal-manual-invoice').classList.remove('hidden');
    renderInvoiceItems();
}

function openEditInvoiceModal(invId) {
    const inv = _finInvoices.find(x => String(x.id) === String(invId));
    if (!inv) return;
    const form = document.getElementById('manual-invoice-form');
    form.action = inv.update_url;
    document.getElementById('inv-modal-heading').textContent = 'Edit Invoice: ' + inv.invoice_number;
    document.getElementById('inv-modal-submit').textContent = 'Simpan Perubahan Invoice';
    document.getElementById('inv-number').value = inv.invoice_number || '';
    const parsedDate = Date.parse(inv.invoice_date);
    if (!isNaN(parsedDate)) {
        document.getElementById('inv-date').value = new Date(parsedDate).toISOString().slice(0, 10);
    }
    document.getElementById('inv-type').value = inv.payment_type || 'COMBINED';
    document.getElementById('inv-name').value = inv.customer_name || '';
    document.getElementById('inv-email').value = inv.customer_email || '';
    document.getElementById('inv-phone').value = inv.customer_phone || '';
    document.getElementById('inv-title').value = inv.book_title || '';
    document.getElementById('inv-address').value = inv.customer_address || '';
    document.getElementById('inv-status').value = inv.payment_status || 'PENDING';
    const methodSel = document.getElementById('inv-method');
    if (methodSel && [...methodSel.options].some(o => o.value === inv.payment_method)) {
        methodSel.value = inv.payment_method;
    }
    document.getElementById('inv-discount').value = inv.discount || 0;
    document.getElementById('inv-notes').value = inv.notes || '';
    _invItems = (Array.isArray(inv.items) && inv.items.length > 0)
        ? inv.items.map(i => ({ description: i.description || '', quantity: Number(i.quantity) || 1, unit_price: Number(i.unit_price) || 0 }))
        : [{ description: 'Biaya Layanan', quantity: 1, unit_price: 0 }];
    document.getElementById('modal-manual-invoice').classList.remove('hidden');
    renderInvoiceItems();
}

function importProjectToInvoice(projId) {
    const p = _finProjects.find(x => String(x.id) === String(projId));
    document.getElementById('inv-project-id').value = p ? p.id : '';
    if (!p) return;
    document.getElementById('inv-name').value = p.author_name || '';
    document.getElementById('inv-email').value = p.author_email || '';
    document.getElementById('inv-phone').value = p.author_phone || '';
    document.getElementById('inv-address').value = p.author_address || '';
    document.getElementById('inv-title').value = p.title || '';
    _invItems = [{ description: `${p.package_name} — ${p.title}`, quantity: 1, unit_price: p.fee }];
    if (p.print_copies > 0) {
        _invItems.push({ description: `Order Cetak Eksemplar Penulis (${p.title})`, quantity: p.print_copies, unit_price: p.print_price });
    }
    renderInvoiceItems();
}

function addInvoiceItem(desc, qty, price) {
    _invItems.push({ description: desc, quantity: qty, unit_price: price });
    renderInvoiceItems();
}

function removeInvoiceItem(idx) {
    if (_invItems.length <= 1) return;
    _invItems.splice(idx, 1);
    renderInvoiceItems();
}

function updateInvoiceItem(idx, field, val) {
    if (field === 'description') _invItems[idx].description = val;
    else _invItems[idx][field] = Math.max(0, parseInt(val, 10) || 0);
    renderInvoiceTotals();
}

function renderInvoiceItems() {
    const c = document.getElementById('inv-items-container');
    if (!c) return;
    c.innerHTML = _invItems.map((it, idx) => `
        <div class="p-3.5 rounded-2xl bg-ivory-50/70 border border-ivory-200 space-y-2">
            <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold text-faqih-700">Item #${idx + 1}</span>
                ${_invItems.length > 1 ? `<button type="button" onclick="removeInvoiceItem(${idx})" class="text-rose-600 font-bold text-[11px] hover:underline">Hapus</button>` : ''}
            </div>
            <div class="grid grid-cols-12 gap-2 items-end">
                <div class="col-span-12 sm:col-span-6">
                    <label class="block text-[10px] font-bold text-slate-500 mb-1">Deskripsi Layanan / Judul Buku</label>
                    <input type="text" value="${(it.description || '').replace(/"/g, '&quot;')}" oninput="updateInvoiceItem(${idx}, 'description', this.value)" required class="w-full px-3 py-2 rounded-xl border border-ivory-200 bg-white">
                </div>
                <div class="col-span-4 sm:col-span-2">
                    <label class="block text-[10px] font-bold text-slate-500 mb-1">Jumlah (Qty)</label>
                    <input type="number" min="1" value="${it.quantity}" oninput="updateInvoiceItem(${idx}, 'quantity', this.value)" class="w-full px-2.5 py-2 rounded-xl border border-ivory-200 bg-white">
                </div>
                <div class="col-span-5 sm:col-span-2">
                    <label class="block text-[10px] font-bold text-slate-500 mb-1">Harga Satuan (Rp)</label>
                    <input type="number" min="0" value="${it.unit_price}" oninput="updateInvoiceItem(${idx}, 'unit_price', this.value)" class="w-full px-2.5 py-2 rounded-xl border border-ivory-200 bg-white">
                </div>
                <div class="col-span-3 sm:col-span-2 text-right">
                    <label class="block text-[10px] font-bold text-slate-500 mb-1">Subtotal</label>
                    <div id="inv-row-sub-${idx}" class="font-bold text-emerald-700 py-2">${formatRp(it.quantity * it.unit_price)}</div>
                </div>
            </div>
        </div>
    `).join('');
    renderInvoiceTotals();
}

function renderInvoiceTotals() {
    let sub = 0;
    _invItems.forEach((it, idx) => {
        const line = (Number(it.quantity) || 0) * (Number(it.unit_price) || 0);
        sub += line;
        const el = document.getElementById('inv-row-sub-' + idx);
        if (el) el.textContent = formatRp(line);
    });
    const disc = Math.max(0, parseInt(document.getElementById('inv-discount')?.value || '0', 10) || 0);
    const grand = Math.max(0, sub - disc);
    document.getElementById('inv-subtotal-display').textContent = formatRp(sub);
    document.getElementById('inv-grandtotal-display').textContent = formatRp(grand);
    document.getElementById('inv-items-json').value = JSON.stringify(_invItems);
}

function fillSaleFromBook(idx) {
    if (idx === '' || !_finBooks[idx]) return;
    const b = _finBooks[idx];
    document.getElementById('sale-title').value = b.title;
    document.getElementById('sale-author').value = b.author;
    document.getElementById('sale-price').value = b.price;
    calcSalePreview();
}

function calcSalePreview() {
    const qty = parseInt(document.getElementById('sale-qty')?.value || '0', 10) || 0;
    const price = parseInt(document.getElementById('sale-price')?.value || '0', 10) || 0;
    const pct = parseFloat(document.getElementById('sale-pct')?.value || '0') || 0;
    const gross = qty * price;
    const royalty = Math.round(gross * (pct / 100));
    document.getElementById('sale-gross-preview').textContent = formatRp(gross);
    document.getElementById('sale-royalty-preview').textContent = formatRp(royalty);
}

const _monthlyMutations = @json($finance['monthly_mutations'] ?? []);
const _mutCsvBase = @json(route('admin.export.mutations.csv'));

function formatSignedRp(val) {
    const n = Number(val) || 0;
    return (n < 0 ? '-Rp ' : 'Rp ') + Math.abs(n).toLocaleString('id-ID');
}

function renderMonthlyMutation(monthKey) {
    const m = _monthlyMutations[monthKey];
    if (!m) return;
    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    set('mut-opening', formatSignedRp(m.opening_balance));
    set('mut-in', formatSignedRp(m.total_in));
    set('mut-out', formatSignedRp(m.total_out));
    set('mut-closing', formatSignedRp(m.closing_balance));
    set('mut-period-label', 'Periode ' + m.month_label + ' (' + m.tx_count + ' transaksi)');
    const netBadge = document.getElementById('mut-net-badge');
    if (netBadge) {
        const diff = Number(m.net_change) || 0;
        netBadge.textContent = (diff >= 0 ? '+' : '-') + 'Rp ' + Math.abs(diff).toLocaleString('id-ID');
        netBadge.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold ' + (diff >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/25 text-rose-200');
    }
    const csvLink = document.getElementById('mutation-csv-link');
    if (csvLink) csvLink.href = _mutCsvBase + '?month=' + encodeURIComponent(monthKey);

    const tbody = document.getElementById('mut-tbody');
    if (!tbody) return;
    let rowsHtml = `
        <tr class="bg-ivory-50/90 font-bold text-navy-900">
            <td class="px-4 py-3">${m.month_key}-01</td>
            <td class="px-4 py-3 font-mono text-slate-500">OPENING</td>
            <td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full bg-navy-900/10 text-navy-900">Saldo Awal Bulan</span></td>
            <td class="px-4 py-3">Saldo kas bawaan dari periode sebelumnya</td>
            <td class="px-4 py-3 text-right text-slate-400">—</td>
            <td class="px-4 py-3 text-right text-slate-400">—</td>
            <td class="px-4 py-3 text-right font-extrabold">${formatSignedRp(m.opening_balance)}</td>
        </tr>`;

    if (!m.entries || m.entries.length === 0) {
        rowsHtml += `<tr><td colspan="7" class="py-8 text-center text-slate-400">Belum ada transaksi kas pada bulan ${m.month_label}.</td></tr>`;
    } else {
        rowsHtml += m.entries.map(e => `
            <tr class="hover:bg-ivory-50/50">
                <td class="px-4 py-3 whitespace-nowrap font-semibold text-navy-900">${e.date_display}</td>
                <td class="px-4 py-3 font-mono text-[11px] font-bold text-navy-900 whitespace-nowrap">${e.ref}</td>
                <td class="px-4 py-3 whitespace-nowrap">
                    <span class="px-2.5 py-0.5 rounded-full font-bold ${e.cash_in > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}">${e.source}</span>
                </td>
                <td class="px-4 py-3">
                    <div class="font-bold text-navy-900">${e.party || '-'}</div>
                    <div class="text-slate-500">${e.description || '-'}</div>
                </td>
                <td class="px-4 py-3 text-right font-bold text-emerald-700 whitespace-nowrap">${e.cash_in > 0 ? '+Rp ' + Number(e.cash_in).toLocaleString('id-ID') : '—'}</td>
                <td class="px-4 py-3 text-right font-bold text-rose-700 whitespace-nowrap">${e.cash_out > 0 ? '-Rp ' + Number(e.cash_out).toLocaleString('id-ID') : '—'}</td>
                <td class="px-4 py-3 text-right font-bold text-navy-900 whitespace-nowrap">${formatSignedRp(e.running_balance)}</td>
            </tr>
        `).join('');
    }

    rowsHtml += `
        <tr class="bg-navy-900 text-white font-extrabold">
            <td colspan="4" class="px-4 py-3.5 uppercase tracking-wider text-[11px]">Saldo Akhir Bulan — ${m.month_label}</td>
            <td class="px-4 py-3.5 text-right text-emerald-300 whitespace-nowrap">+Rp ${Number(m.total_in).toLocaleString('id-ID')}</td>
            <td class="px-4 py-3.5 text-right text-rose-300 whitespace-nowrap">-Rp ${Number(m.total_out).toLocaleString('id-ID')}</td>
            <td class="px-4 py-3.5 text-right text-gold-400 whitespace-nowrap">${formatSignedRp(m.closing_balance)}</td>
        </tr>`;
    tbody.innerHTML = rowsHtml;
}

document.addEventListener('DOMContentLoaded', () => {
    const sel = document.getElementById('mutation-month-select');
    if (sel && sel.value) renderMonthlyMutation(sel.value);
});
</script>
