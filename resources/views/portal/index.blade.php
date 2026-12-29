@extends('layouts.app')
@section('title', 'Portal Penulis — Faqih Publishing')

@section('content')
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <p class="text-xs font-bold uppercase tracking-widest text-gold-600">Portal Penulis Resmi</p>
            <h1 class="font-display text-3xl sm:text-4xl font-bold text-navy-900">Naskah & Karya Anda</h1>
            <p class="text-sm text-slate-600 mt-1">Pantau progres penerbitan, pilih desain sampul, unggah bukti pembayaran, dan komunikasi langsung dengan Tim Redaksi.</p>
        </div>
        <div class="flex items-center gap-3">
            @if(auth()->user()->isAdmin())
                <a href="{{ route('admin.dashboard') }}" class="px-5 py-3 rounded-2xl border border-navy-900 text-navy-900 font-bold text-sm hover:bg-navy-900 hover:text-white transition">Buka Panel Redaksi</a>
            @endif
            <a href="{{ route('kirim-naskah') }}" class="px-6 py-3 rounded-2xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm shadow-md transition">+ Kirim Naskah Baru</a>
        </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        @forelse($projects as $proj)
            <div class="bg-white rounded-3xl p-6 border border-ivory-200 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-3">
                        <span class="px-3 py-1 rounded-full text-xs font-bold bg-faqih-500/15 text-faqih-700">{{ $proj->statusLabel() }}</span>
                        <span class="text-xs font-semibold text-slate-400">
                            {{ $proj->package?->name ?? 'Paket Penerbitan' }} • {{ $proj->book_size === 'unesco' ? 'UNESCO 15,5×23' : 'A5 14,8×21' }}
                        </span>
                    </div>
                    <h2 class="font-display text-2xl font-bold text-navy-900">{{ $proj->title }}</h2>
                    <p class="text-xs text-slate-500 mt-1">Penulis: {{ $proj->author_name }} • {{ $proj->publishing_type }} {{ $proj->isbn_code ?: '(Menunggu Proses)' }}</p>

                    <div class="mt-4">
                        <div class="flex justify-between text-xs font-bold text-slate-500 mb-1.5">
                            <span>Progres Penerbitan</span>
                            <span>{{ $proj->progressPercent() }}%</span>
                        </div>
                        <div class="h-2.5 bg-ivory-100 rounded-full overflow-hidden">
                            <div class="h-full bg-gradient-to-r from-navy-900 to-gold-500 rounded-full" style="width: {{ $proj->progressPercent() }}%"></div>
                        </div>
                    </div>

                    <div class="mt-4 flex flex-wrap gap-2 text-[11px]">
                        <span class="px-2.5 py-1 rounded-lg bg-ivory-100 text-slate-700 font-semibold">
                            Pembayaran Paket: {{ $proj->publishing_fee_status }}
                        </span>
                        @if($proj->unreadMessagesForAuthor() > 0)
                            <span class="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 font-bold">
                                {{ $proj->unreadMessagesForAuthor() }} Pesan Baru dari Redaksi
                            </span>
                        @endif
                        @if($proj->package?->allows_cover_revision)
                            <span class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold">
                                Kuota Revisi Sampul: {{ $proj->remainingCoverRevisions() }} tersisa
                            </span>
                        @else
                            <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 font-semibold">
                                Paket Standar (Tanpa Revisi Sampul)
                            </span>
                        @endif
                    </div>
                </div>

                <div class="mt-6 pt-4 border-t border-ivory-100 flex items-center justify-between">
                    <span class="text-xs text-slate-500">{{ $proj->proposals->count() }} opsi sampul tersedia</span>
                    <div class="flex items-center gap-2">
                        <button type="button" onclick="openInvoicePreview('{{ route('portal.invoice', $proj->slug) }}', 'Invoice {{ addslashes($proj->displayProjectNumber()) }}')" class="px-3.5 py-2.5 rounded-xl border border-ivory-200 text-slate-700 hover:bg-ivory-100 text-xs font-bold transition">👁 Preview Invoice</button>
                        <a href="{{ route('portal.project', $proj->slug) }}" class="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition">
                            Buka Ruang Proyek →
                        </a>
                    </div>
                </div>
            </div>
        @empty
            <div class="md:col-span-2 bg-white rounded-3xl p-12 text-center border border-ivory-200">
                <p class="font-display text-2xl font-bold text-navy-900">Belum ada naskah terdaftar</p>
                <p class="text-sm text-slate-500 mt-2">Unggah naskah perdana Anda dan tim redaksi kami akan mendampingi hingga terbit ber-ISBN resmi.</p>
                <a href="{{ route('kirim-naskah') }}" class="inline-block mt-6 px-6 py-3 rounded-2xl bg-navy-900 text-white text-sm font-bold">Kirim Naskah Pertama</a>
            </div>
        @endforelse
    </div>

    @if(($manualInvoices ?? collect())->count() > 0)
    <!-- Invoice Resmi dari Redaksi -->
    <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-xs">
        <div class="mb-5">
            <p class="text-xs font-bold uppercase tracking-widest text-gold-600">Dokumen Tagihan Resmi</p>
            <h2 class="font-display text-2xl font-bold text-navy-900">Invoice Resmi dari Redaksi</h2>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
                <thead>
                    <tr class="border-b border-ivory-200 text-xs uppercase text-slate-500">
                        <th class="py-3 pr-4">No. Invoice</th>
                        <th class="py-3 pr-4">Tanggal</th>
                        <th class="py-3 pr-4">Keterangan</th>
                        <th class="py-3 pr-4">Total</th>
                        <th class="py-3 pr-4">Status</th>
                        <th class="py-3 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @foreach($manualInvoices as $inv)
                        @php $invPaid = \App\Services\FinanceLedgerService::isInvoicePaid($inv->payment_status); @endphp
                        <tr>
                            <td class="py-3 pr-4 font-mono font-bold text-navy-900 text-xs">{{ $inv->invoice_number }}</td>
                            <td class="py-3 pr-4 text-xs text-slate-600">{{ $inv->invoice_date }}</td>
                            <td class="py-3 pr-4 text-xs font-semibold text-navy-900">{{ $inv->book_title ?: ($inv->items[0]['description'] ?? $inv->payment_type) }}</td>
                            <td class="py-3 pr-4 font-bold text-navy-900 text-xs">Rp {{ number_format($inv->total_amount, 0, ',', '.') }}</td>
                            <td class="py-3 pr-4">
                                <span class="px-2.5 py-1 rounded-full text-xs font-bold {{ $invPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">
                                    {{ $invPaid ? 'Lunas' : $inv->payment_status }}
                                </span>
                            </td>
                            <td class="py-3 text-right">
                                <button type="button" onclick="openInvoicePreview('{{ route('portal.manual-invoice', $inv) }}', 'Invoice {{ addslashes($inv->invoice_number) }}')" class="px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-gold-500 hover:text-navy-950 text-white text-xs font-bold transition">👁 Preview</button>
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>
    @endif

    <!-- Laporan Royalti Penulis -->
    @php
        $royaltyPaidSum = $royalties->filter(fn ($r) => \App\Services\FinanceLedgerService::isRoyaltyPaid($r->payout_status))->sum('author_royalty_amount');
        $royaltyPendingSum = $royalties->reject(fn ($r) => \App\Services\FinanceLedgerService::isRoyaltyPaid($r->payout_status))->sum('author_royalty_amount');
    @endphp
    <div class="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-200 shadow-xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
                <p class="text-xs font-bold uppercase tracking-widest text-gold-600">Transparansi Penjualan</p>
                <h2 class="font-display text-2xl font-bold text-navy-900">Laporan Royalti Penulis</h2>
            </div>
            <div class="flex gap-4 text-right">
                <div class="px-4 py-2 rounded-2xl bg-ivory-50 border border-ivory-200">
                    <span class="block text-[11px] text-slate-500 font-semibold">Total Royalti Diterima</span>
                    <span class="font-display text-lg font-bold text-emerald-700">Rp {{ number_format($royaltyPaidSum, 0, ',', '.') }}</span>
                </div>
                <div class="px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200">
                    <span class="block text-[11px] text-amber-700 font-semibold">Menunggu Pencairan</span>
                    <span class="font-display text-lg font-bold text-amber-800">Rp {{ number_format($royaltyPendingSum, 0, ',', '.') }}</span>
                </div>
            </div>
        </div>

        <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
                <thead>
                    <tr class="border-b border-ivory-200 text-xs uppercase text-slate-500">
                        <th class="py-3 pr-4">Judul Buku</th>
                        <th class="py-3 pr-4">Kanal</th>
                        <th class="py-3 pr-4">Terjual</th>
                        <th class="py-3 pr-4">Omzet</th>
                        <th class="py-3 pr-4">Hak Royalti</th>
                        <th class="py-3">Status</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-ivory-100">
                    @forelse($royalties as $r)
                        @php $isRoyPaid = \App\Services\FinanceLedgerService::isRoyaltyPaid($r->payout_status); @endphp
                        <tr>
                            <td class="py-3 pr-4 font-bold text-navy-900">{{ $r->book_title }}</td>
                            <td class="py-3 pr-4 text-slate-600">{{ $r->channel }}</td>
                            <td class="py-3 pr-4 font-semibold">{{ $r->copies_sold }} eks</td>
                            <td class="py-3 pr-4">Rp {{ number_format($r->gross_revenue, 0, ',', '.') }}</td>
                            <td class="py-3 pr-4 font-bold text-emerald-700">Rp {{ number_format($r->author_royalty_amount, 0, ',', '.') }}</td>
                            <td class="py-3">
                                <span class="px-2.5 py-1 rounded-full text-xs font-bold {{ $isRoyPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800' }}">
                                    {{ $isRoyPaid ? 'Lunas' : 'Menunggu Transfer' }}
                                </span>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="py-8 text-center text-slate-400 text-sm">Belum ada catatan penjualan royalti untuk akun Anda.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</section>

@include('partials.invoice-preview-modal')
@endsection
