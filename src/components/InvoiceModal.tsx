import React from 'react';
import { Printer, CheckCircle2, X, Building2, ShieldCheck, FileText, QrCode } from 'lucide-react';
import { SiteCMSConfig } from '../types';

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  verifiedDate?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  paymentMethod?: string;
  paymentStatus: 'LUNAS' | 'VERIFIED' | 'PENDING';
  items: InvoiceItem[];
  subtotal: number;
  discount?: number;
  discountNote?: string;
  totalAmount: number;
  paymentType: 'PUBLISHING_FEE' | 'AUTHOR_PRINT_ORDER' | 'STORE_ORDER';
  bookTitle?: string;
  projectNumber?: string | number;
  notes?: string;
}

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceData: InvoiceData | null;
  siteCMS?: SiteCMSConfig;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  invoiceData,
  siteCMS,
}) => {
  if (!isOpen || !invoiceData) return null;

  const handlePrint = () => {
    window.print();
  };

  const companyName = siteCMS?.companyLegalName || siteCMS?.brandName || 'CV Faqih Karya Publishing';
  const companyAddress = siteCMS?.address || siteCMS?.footerAddress || 'Jl. Penerbitan & Percetakan No. 88, Yogyakarta';
  const companyContact = `${siteCMS?.email || 'redaksi@faqihpublishing.com'} • WA: ${siteCMS?.whatsappNumber || siteCMS?.phone || '0812-3456-7890'}`;

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-0 print:rounded-none">
        
        {/* Top Control Bar (Hidden on Print) */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-white text-base">Invoice Resmi Pembayaran</h3>
              <p className="text-[11px] text-slate-400">Bukti transaksi sah yang telah diverifikasi oleh sistem keuangan redaksi</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition shadow-lg shadow-emerald-500/20"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Printable Sheet */}
        <div className="p-6 sm:p-10 overflow-y-auto bg-white text-slate-900 font-sans space-y-6 print:p-8 print:overflow-visible text-xs">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start border-b-2 border-slate-200 pb-6 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {siteCMS?.logoUrl ? (
                  <img src={siteCMS.logoUrl} alt="Logo" className="h-10 object-contain" />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-slate-950 text-amber-400 font-black flex items-center justify-center font-serif text-lg">
                    F
                  </div>
                )}
                <div>
                  <h1 className="font-serif font-black text-slate-950 text-lg leading-tight uppercase tracking-tight">
                    {companyName}
                  </h1>
                  <span className="text-[10px] font-bold text-amber-600 tracking-wider uppercase block">
                    Penerbit & Percetakan Buku Nasional
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 leading-tight pt-1 max-w-sm">
                {companyAddress}
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                {companyContact}
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 w-full sm:w-auto">
              <div className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-[11px] uppercase tracking-wider">
                ✓ LUNAS / VERIFIED
              </div>
              <h2 className="font-serif font-black text-2xl text-slate-950 tracking-tight pt-1">
                INVOICE
              </h2>
              <p className="font-mono font-bold text-slate-700 text-xs">
                No: {invoiceData.invoiceNumber}
              </p>
            </div>
          </div>

          {/* Meta & Customer Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
                Ditujukan Kepada / Pembayar:
              </span>
              <p className="font-bold text-slate-950 text-sm">{invoiceData.customerName}</p>
              {invoiceData.customerEmail && (
                <p className="text-slate-600">{invoiceData.customerEmail}</p>
              )}
              {invoiceData.customerPhone && (
                <p className="text-slate-600 font-mono">{invoiceData.customerPhone}</p>
              )}
              {invoiceData.customerAddress && (
                <p className="text-slate-600 leading-snug mt-1 text-[11px]">
                  {invoiceData.customerAddress}
                </p>
              )}
            </div>

            <div className="space-y-1 sm:text-right font-mono">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block font-sans">
                Rincian Transaksi:
              </span>
              <p className="text-slate-700">
                <span className="text-slate-400 font-sans">Tanggal Invoice:</span> {invoiceData.invoiceDate}
              </p>
              {invoiceData.verifiedDate && (
                <p className="text-emerald-700 font-semibold">
                  <span className="text-slate-400 font-sans">Tanggal ACC Lunas:</span> {invoiceData.verifiedDate}
                </p>
              )}
              {invoiceData.paymentMethod && (
                <p className="text-slate-700">
                  <span className="text-slate-400 font-sans">Metode Bayar:</span> <strong className="text-slate-900">{invoiceData.paymentMethod}</strong>
                </p>
              )}
              {invoiceData.bookTitle && (
                <p className="text-slate-800 font-sans font-semibold pt-1">
                  Naskah/Buku: "{invoiceData.bookTitle}"
                </p>
              )}
            </div>
          </div>

          {/* Itemized Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-800 bg-slate-100 text-slate-800 uppercase text-[10px] font-black tracking-wider">
                  <th className="py-2.5 px-3">No</th>
                  <th className="py-2.5 px-3">Deskripsi Layanan / Produk</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Harga Satuan (Rp)</th>
                  <th className="py-2.5 px-3 text-right">Subtotal (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {invoiceData.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-900">{item.description}</p>
                      {invoiceData.bookTitle && (
                        <p className="text-[11px] text-slate-500 font-serif italic">Judul: {invoiceData.bookTitle}</p>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-slate-800">{item.quantity}</td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      {item.unitPrice.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-950">
                      {item.total.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total Breakdown */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-2 border-t border-slate-200">
            <div className="space-y-2 max-w-xs">
              {invoiceData.notes && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 space-y-0.5">
                  <strong className="block font-bold">Catatan Tagihan Redaksi:</strong>
                  <p>{invoiceData.notes}</p>
                </div>
              )}
              <div className="text-[10px] text-slate-500 leading-tight">
                * Invoice ini diterbitkan secara sah oleh sistem portal otomatis {companyName} setelah verifikasi bukti pembayaran lunas.
              </div>
            </div>

            <div className="w-full sm:w-64 space-y-1 font-mono text-xs text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-bold">Rp {invoiceData.subtotal.toLocaleString('id-ID')}</span>
              </div>
              {invoiceData.discount && invoiceData.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Diskon Redaksi:</span>
                  <span>- Rp {invoiceData.discount.toLocaleString('id-ID')}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-slate-950 border-t-2 border-slate-800 pt-2 mt-1">
                <span>TOTAL BAYAR:</span>
                <span className="text-emerald-700">Rp {invoiceData.totalAmount.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>

          {/* Stamp & Verification Footer */}
          <div className="flex flex-col sm:flex-row justify-between items-end border-t border-slate-200 pt-6 gap-6">
            <div className="flex items-center gap-3 bg-emerald-50 p-3 rounded-2xl border border-emerald-200">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="font-bold text-emerald-950 block text-xs">TERVERIFIKASI SISTEM KEUANGAN</span>
                <span className="text-[10px] text-emerald-700 block font-mono">CV FAQIH KARYA PUBLISHING</span>
              </div>
            </div>

            <div className="text-center sm:text-right space-y-1">
              <p className="text-[11px] font-bold text-slate-800">{companyName}</p>
              <div className="h-12 flex items-center justify-center sm:justify-end">
                <div className="px-3 py-1 rounded border-2 border-emerald-600 text-emerald-700 font-black text-[10px] uppercase tracking-widest rotate-[-3deg] opacity-80">
                  ★ LUNAS - PAID ★
                </div>
              </div>
              <p className="text-[10px] text-slate-500 font-semibold">Tim Keuangan & Redaksi Utama</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
