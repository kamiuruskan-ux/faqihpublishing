<?php

namespace App\Services;

use App\Models\AuthorPrintOrder;
use App\Models\BookOrder;
use App\Models\FinancialExpense;
use App\Models\ManualInvoice;
use App\Models\ManuscriptProject;
use App\Models\RoyaltyRecord;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class FinanceLedgerService
{
    public static function isRoyaltyPaid(?string $status): bool
    {
        $norm = strtolower(trim((string) $status));
        return in_array($norm, ['paid', 'lunas', 'lunas ditransfer', 'settled', 'completed'], true);
    }

    public static function isInvoicePaid(?string $status): bool
    {
        $norm = strtolower(trim((string) $status));
        return in_array($norm, ['lunas', 'verified', 'paid', 'settled'], true);
    }

    public static function parseDate(?string $raw, ?Carbon $fallback = null): Carbon
    {
        $raw = trim((string) $raw);
        if ($raw !== '') {
            $idMonths = [
                'januari' => 'January', 'februari' => 'February', 'maret' => 'March',
                'april' => 'April', 'mei' => 'May', 'juni' => 'June',
                'juli' => 'July', 'agustus' => 'August', 'september' => 'September',
                'oktober' => 'October', 'november' => 'November', 'desember' => 'December',
                'agu' => 'Aug', 'okt' => 'Oct', 'nop' => 'Nov', 'des' => 'Dec',
            ];
            $translated = preg_replace_callback('/\b(' . implode('|', array_keys($idMonths)) . ')\b/i', function ($m) use ($idMonths) {
                return $idMonths[strtolower($m[1])] ?? $m[1];
            }, $raw);
            try {
                return Carbon::parse($translated)->startOfDay();
            } catch (\Throwable) {
                // fall through to fallback
            }
        }
        return ($fallback ? $fallback->copy() : now())->startOfDay();
    }

    public static function indonesianMonthLabel(string $ym): string
    {
        $months = [
            '01' => 'Januari', '02' => 'Februari', '03' => 'Maret', '04' => 'April',
            '05' => 'Mei', '06' => 'Juni', '07' => 'Juli', '08' => 'Agustus',
            '09' => 'September', '10' => 'Oktober', '11' => 'November', '12' => 'Desember',
        ];
        [$y, $m] = explode('-', $ym);
        return ($months[$m] ?? $m) . ' ' . $y;
    }

    /**
     * Audit & rekapitulasi keuangan multi-stream + mutasi kas bulanan (Saldo Awal -> Detail Transaksi -> Saldo Akhir).
     * Dilengkapi deduplikasi otomatis antara ManualInvoice <-> ManuscriptProject dan BookOrder <-> RoyaltyRecord.
     */
    public static function build(
        Collection $projects,
        Collection $royalties,
        Collection $invoices,
        Collection $bookOrders,
        Collection $expenses,
        ?Collection $printOrders = null
    ): array {
        $printOrders = $printOrders ?? collect();
        $paidInvoices = $invoices->filter(fn (ManualInvoice $i) => self::isInvoicePaid($i->payment_status));
        $ordersByInv = $bookOrders->keyBy('invoice_number');

        // Proyek yang sudah ditagihkan & dilunasi via ManualInvoice tidak dihitung ganda dari kolom proyek
        $invoicedFeeProjectIds = $paidInvoices
            ->filter(fn (ManualInvoice $i) => $i->project_id && in_array(strtoupper(trim((string) $i->payment_type)), ['PUBLISHING_FEE', 'COMBINED'], true))
            ->pluck('project_id')
            ->unique()
            ->all();

        $invoicedPrintProjectIds = $paidInvoices
            ->filter(fn (ManualInvoice $i) => $i->project_id && in_array(strtoupper(trim((string) $i->payment_type)), ['AUTHOR_PRINT_ORDER', 'COMBINED'], true))
            ->pluck('project_id')
            ->unique()
            ->all();

        // Proyek yang sudah menggunakan tabel author_print_orders tidak dihitung lagi dari kolom legacy proyek
        $modernPrintProjectIds = $printOrders->pluck('project_id')->unique()->all();

        // 1. Multi-Stream Pendapatan (0 data terlewat, 0 double-counting)
        $verifiedFeeProjects = $projects
            ->where('publishing_fee_status', 'Verified')
            ->reject(fn (ManuscriptProject $p) => in_array($p->id, $invoicedFeeProjectIds, true));

        $streamPublishing = (int) $verifiedFeeProjects
            ->sum(fn (ManuscriptProject $p) => (int) ($p->publishing_fee_amount ?: ($p->package?->price ?? 0)));

        // Penjualan retail dari RoyaltyRecord yang TIDAK berasal dari BookOrder (karena BookOrder sudah dihitung di STORE_ORDER invoice)
        $standaloneRoyalties = $royalties->filter(fn (RoyaltyRecord $r) => !$r->book_order_id);
        $streamRetail = (int) $standaloneRoyalties->sum('gross_revenue');

        // Order cetak modern (AuthorPrintOrder) + legacy (kolom proyek)
        $paidPrintOrders = $printOrders
            ->filter(fn (AuthorPrintOrder $po) => $po->isPaid() && !in_array($po->project_id, $invoicedPrintProjectIds, true));

        $legacyPrintProjects = $projects
            ->whereIn('author_print_order_status', ['Paid', 'Printing', 'Shipped'])
            ->reject(fn (ManuscriptProject $p) => in_array($p->id, $modernPrintProjectIds, true) || in_array($p->id, $invoicedPrintProjectIds, true));

        $streamPrint = (int) $paidPrintOrders->sum('total_amount')
            + (int) $legacyPrintProjects->sum(fn (ManuscriptProject $p) => (int) $p->author_print_order_total);

        foreach ($paidInvoices as $inv) {
            $type = strtoupper(trim((string) $inv->payment_type));
            if ($type === 'STORE_ORDER') {
                $streamRetail += (int) $inv->total_amount;
            } elseif ($type === 'AUTHOR_PRINT_ORDER') {
                $streamPrint += (int) $inv->total_amount;
            } else {
                // PUBLISHING_FEE, COMBINED, CUSTOM_SERVICE, atau tipe legacy Firebase -> masuk Stream 1
                $streamPublishing += (int) $inv->total_amount;
            }
        }

        $totalGrossAll = $streamPublishing + $streamRetail + $streamPrint;

        // 2. Royalti Penulis (mencakup status "Paid" maupun status migrasi "Lunas Ditransfer", termasuk dari BookOrder)
        $royaltyPaid = (int) $royalties->filter(fn (RoyaltyRecord $r) => self::isRoyaltyPaid($r->payout_status))->sum('author_royalty_amount');
        $royaltyPending = (int) $royalties->filter(fn (RoyaltyRecord $r) => !self::isRoyaltyPaid($r->payout_status))->sum('author_royalty_amount');
        $royaltyPool = $royaltyPaid + $royaltyPending;

        $totalOpex = (int) $expenses->sum('amount');
        $netOperatingProfit = $totalGrossAll - $royaltyPool - $totalOpex;
        $netMargin = $totalGrossAll > 0 ? round(($netOperatingProfit / $totalGrossAll) * 100, 1) : 0.0;

        // 3. Buku Besar Pembayaran Terverifikasi + Transaksi Kas Kronologis (untuk Mutasi Bulanan)
        $verifiedPayments = collect();
        $ledgerEvents = [];

        foreach ($verifiedFeeProjects as $p) {
            $amt = (int) ($p->publishing_fee_amount ?: ($p->package?->price ?? 0));
            $dt = ($p->publishing_fee_verified_at ?: $p->updated_at ?: $p->created_at ?: now())->copy()->startOfDay();
            $receiptUrl = $p->publishing_fee_receipt_path ? route('asset.project', [$p, 'fee_receipt']) : null;
            $invoiceUrl = route('portal.invoice', [$p->slug, 'type' => 'package']);

            $verifiedPayments->push([
                'date' => $dt->format('d M Y'),
                'ref' => $p->displayProjectNumber(),
                'source' => 'Biaya Terbit Paket',
                'customer' => $p->author_name,
                'title' => $p->title,
                'amount' => $amt,
                'receipt_url' => $receiptUrl,
                'invoice_url' => $invoiceUrl,
            ]);

            if ($amt > 0) {
                $ledgerEvents[] = [
                    'date_obj' => $dt,
                    'date' => $dt->format('Y-m-d'),
                    'date_display' => $dt->format('d M Y'),
                    'ref' => $p->displayProjectNumber(),
                    'source' => 'Biaya Terbit Paket',
                    'party' => $p->author_name,
                    'description' => 'Pembayaran paket penerbitan: ' . $p->title,
                    'cash_in' => $amt,
                    'cash_out' => 0,
                    'receipt_url' => $receiptUrl,
                    'invoice_url' => $invoiceUrl,
                ];
            }
        }

        // Order cetak modern (AuthorPrintOrder)
        foreach ($paidPrintOrders as $po) {
            $p = $po->project ?? $projects->firstWhere('id', $po->project_id);
            $amt = (int) $po->total_amount;
            $dt = ($po->paid_at ?: $po->updated_at ?: $po->created_at ?: now())->copy()->startOfDay();
            $receiptUrl = ($p && $po->receipt_path) ? route('asset.project', [$p, 'print_receipt']) : null;
            $invoiceUrl = $p ? route('portal.invoice', [$p->slug, 'type' => 'print', 'order' => $po->id]) : null;
            $customer = $p?->author_name ?? 'Penulis';
            $title = ($p?->title ?? 'Order Cetak') . " ({$po->copies} eks)";

            $verifiedPayments->push([
                'date' => $dt->format('d M Y'),
                'ref' => $po->order_number,
                'source' => 'Order Cetak Penulis',
                'customer' => $customer,
                'title' => $title,
                'amount' => $amt,
                'receipt_url' => $receiptUrl,
                'invoice_url' => $invoiceUrl,
            ]);

            if ($amt > 0) {
                $ledgerEvents[] = [
                    'date_obj' => $dt,
                    'date' => $dt->format('Y-m-d'),
                    'date_display' => $dt->format('d M Y'),
                    'ref' => $po->order_number,
                    'source' => 'Order Cetak Penulis',
                    'party' => $customer,
                    'description' => "Order cetak {$po->copies} eks: " . ($p?->title ?? $po->order_number),
                    'cash_in' => $amt,
                    'cash_out' => 0,
                    'receipt_url' => $receiptUrl,
                    'invoice_url' => $invoiceUrl,
                ];
            }
        }

        // Order cetak legacy (proyek yang belum memakai tabel author_print_orders)
        foreach ($legacyPrintProjects as $p) {
            $amt = (int) $p->author_print_order_total;
            $dt = ($p->author_print_order_paid_at ?: $p->updated_at ?: $p->created_at ?: now())->copy()->startOfDay();
            $receiptUrl = $p->author_print_order_receipt_path ? route('asset.project', [$p, 'print_receipt']) : null;
            $invoiceUrl = route('portal.invoice', [$p->slug, 'type' => 'print']);

            $verifiedPayments->push([
                'date' => $dt->format('d M Y'),
                'ref' => $p->displayProjectNumber() . '-CETAK',
                'source' => 'Order Cetak Penulis',
                'customer' => $p->author_name,
                'title' => $p->title . " ({$p->author_print_order_copies} eks)",
                'amount' => $amt,
                'receipt_url' => $receiptUrl,
                'invoice_url' => $invoiceUrl,
            ]);

            if ($amt > 0) {
                $ledgerEvents[] = [
                    'date_obj' => $dt,
                    'date' => $dt->format('Y-m-d'),
                    'date_display' => $dt->format('d M Y'),
                    'ref' => $p->displayProjectNumber() . '-CETAK',
                    'source' => 'Order Cetak Penulis',
                    'party' => $p->author_name,
                    'description' => "Order cetak {$p->author_print_order_copies} eks: {$p->title}",
                    'cash_in' => $amt,
                    'cash_out' => 0,
                    'receipt_url' => $receiptUrl,
                    'invoice_url' => $invoiceUrl,
                ];
            }
        }

        foreach ($paidInvoices as $inv) {
            $linkedOrder = $ordersByInv->get($inv->invoice_number);
            $amt = (int) $inv->total_amount;
            $dt = $inv->paid_at ? $inv->paid_at->copy()->startOfDay() : self::parseDate($inv->invoice_date, $inv->created_at);
            $source = $linkedOrder ? 'Pesanan Website' : 'Invoice Manual';
            $receiptUrl = ($linkedOrder && $linkedOrder->receipt_path) ? route('admin.orders.receipt', $linkedOrder) : null;
            $invoiceUrl = route('admin.invoices.print', $inv);

            $verifiedPayments->push([
                'date' => $dt->format('d M Y'),
                'ref' => $inv->invoice_number,
                'source' => $source,
                'customer' => $inv->customer_name,
                'title' => $inv->book_title ?: ($inv->items[0]['description'] ?? $inv->payment_type),
                'amount' => $amt,
                'receipt_url' => $receiptUrl,
                'invoice_url' => $invoiceUrl,
            ]);

            if ($amt > 0) {
                $ledgerEvents[] = [
                    'date_obj' => $dt,
                    'date' => $dt->format('Y-m-d'),
                    'date_display' => $dt->format('d M Y'),
                    'ref' => $inv->invoice_number,
                    'source' => $source,
                    'party' => $inv->customer_name,
                    'description' => $inv->book_title ?: ($inv->items[0]['description'] ?? $inv->payment_type),
                    'cash_in' => $amt,
                    'cash_out' => 0,
                    'receipt_url' => $receiptUrl,
                    'invoice_url' => $invoiceUrl,
                ];
            }
        }

        foreach ($royalties as $r) {
            // Hanya catat cash_in retail jika bukan hasil turunan BookOrder (menghindari double-counting dengan STORE_ORDER invoice)
            if (!$r->book_order_id) {
                $saleDt = ($r->created_at ?: now())->copy()->startOfDay();
                $gross = (int) $r->gross_revenue;
                if ($gross > 0) {
                    $ledgerEvents[] = [
                        'date_obj' => $saleDt,
                        'date' => $saleDt->format('Y-m-d'),
                        'date_display' => $saleDt->format('d M Y'),
                        'ref' => 'SLS-' . str_pad((string) $r->id, 4, '0', STR_PAD_LEFT),
                        'source' => 'Penjualan Retail (' . ucfirst((string) $r->channel) . ')',
                        'party' => $r->author_name,
                        'description' => "Penjualan {$r->copies_sold} eks: {$r->book_title}",
                        'cash_in' => $gross,
                        'cash_out' => 0,
                        'receipt_url' => null,
                        'invoice_url' => null,
                    ];
                }
            }

            if (self::isRoyaltyPaid($r->payout_status) && (int) $r->author_royalty_amount > 0) {
                $payDt = self::parseDate($r->payout_date?->format('Y-m-d') ?? (string) $r->payout_date, $r->updated_at ?: $r->created_at);
                $ledgerEvents[] = [
                    'date_obj' => $payDt,
                    'date' => $payDt->format('Y-m-d'),
                    'date_display' => $payDt->format('d M Y'),
                    'ref' => 'ROY-' . str_pad((string) $r->id, 4, '0', STR_PAD_LEFT),
                    'source' => 'Pencairan Royalti',
                    'party' => $r->author_name,
                    'description' => "Transfer royalti penulis: {$r->book_title}",
                    'cash_in' => 0,
                    'cash_out' => (int) $r->author_royalty_amount,
                    'receipt_url' => null,
                    'invoice_url' => null,
                ];
            }
        }

        foreach ($expenses as $exp) {
            $dt = ($exp->expense_date ?: $exp->created_at ?: now())->copy()->startOfDay();
            $amt = (int) $exp->amount;
            if ($amt > 0) {
                $ledgerEvents[] = [
                    'date_obj' => $dt,
                    'date' => $dt->format('Y-m-d'),
                    'date_display' => $dt->format('d M Y'),
                    'ref' => $exp->reference_number ?: ('EXP-' . $exp->id),
                    'source' => 'OpEx · ' . $exp->category,
                    'party' => $exp->recorded_by ?: 'Operasional',
                    'description' => $exp->description,
                    'cash_in' => 0,
                    'cash_out' => $amt,
                    'receipt_url' => null,
                    'invoice_url' => null,
                ];
            }
        }

        // Urutkan seluruh transaksi secara kronologis (tanggal terlama -> terbaru, masuk sebelum keluar pada tanggal sama)
        usort($ledgerEvents, function ($a, $b) {
            $cmp = strcmp($a['date'], $b['date']);
            if ($cmp !== 0) return $cmp;
            if ($a['cash_in'] > 0 && $b['cash_in'] === 0) return -1;
            if ($a['cash_in'] === 0 && $b['cash_in'] > 0) return 1;
            return strcmp($a['ref'], $b['ref']);
        });

        // Kumpulkan semua bulan yang memiliki transaksi + bulan berjalan
        $monthKeys = collect($ledgerEvents)->map(fn ($e) => substr($e['date'], 0, 7))
            ->push(now()->format('Y-m'))
            ->unique()
            ->sort()
            ->values();

        $eventsByMonth = collect($ledgerEvents)->groupBy(fn ($e) => substr($e['date'], 0, 7));

        $runningBalance = 0;
        $monthlyMutations = [];
        foreach ($monthKeys as $ym) {
            $opening = $runningBalance;
            $monthIn = 0;
            $monthOut = 0;
            $entries = [];

            foreach (($eventsByMonth->get($ym) ?? collect()) as $ev) {
                $monthIn += $ev['cash_in'];
                $monthOut += $ev['cash_out'];
                $runningBalance += ($ev['cash_in'] - $ev['cash_out']);
                $ev['running_balance'] = $runningBalance;
                unset($ev['date_obj']);
                $entries[] = $ev;
            }

            $monthlyMutations[$ym] = [
                'month_key' => $ym,
                'month_label' => self::indonesianMonthLabel($ym),
                'opening_balance' => $opening,
                'total_in' => $monthIn,
                'total_out' => $monthOut,
                'net_change' => $monthIn - $monthOut,
                'closing_balance' => $runningBalance,
                'tx_count' => count($entries),
                'entries' => $entries,
            ];
        }

        // Urutkan dropdown bulan dari terbaru -> terlama
        $monthlyMutationsDesc = array_reverse($monthlyMutations, true);

        return [
            'stream_publishing' => $streamPublishing,
            'stream_retail' => $streamRetail,
            'stream_print' => $streamPrint,
            'total_gross' => $totalGrossAll,
            'royalty_pool' => $royaltyPool,
            'royalty_paid' => $royaltyPaid,
            'royalty_pending' => $royaltyPending,
            'total_opex' => $totalOpex,
            'net_profit' => $netOperatingProfit,
            'net_margin' => $netMargin,
            'verified_payments' => $verifiedPayments,
            'cash_inflow' => $totalGrossAll,
            'cash_outflow' => $royaltyPaid + $totalOpex,
            'net_cash' => $totalGrossAll - ($royaltyPaid + $totalOpex),
            'monthly_mutations' => $monthlyMutationsDesc,
            'default_month' => now()->format('Y-m'),
        ];
    }
}
