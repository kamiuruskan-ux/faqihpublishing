import React, { useState } from 'react';
import { Printer, CheckCircle2, X, Building2, ShieldCheck, FileText, QrCode, MessageSquare, Mail, Send, Copy, ExternalLink } from 'lucide-react';
import { SiteCMSConfig } from '../types';
import { sendInvoiceViaWhatsApp, generateEmailInvoiceData } from '../lib/invoiceNotificationService';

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
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [copiedEmailText, setCopiedEmailText] = useState(false);
  const [emailSentStatus, setEmailSentStatus] = useState<string | null>(null);

  if (!isOpen || !invoiceData) return null;

  const isPaid = ['LUNAS', 'VERIFIED', 'PAID'].includes((invoiceData.paymentStatus || '').toUpperCase());

  const companyName = (siteCMS?.companyLegalName && siteCMS.companyLegalName.trim()) 
    || (siteCMS?.brandName && siteCMS.brandName.trim()) 
    || 'CV Faqih Karya Publishing';

  const companyAddress = (siteCMS?.footerAddress && siteCMS.footerAddress.trim()) 
    || (siteCMS?.address && siteCMS.address.trim()) 
    || 'Jl. Kebun Sari, Kompleks Kampung Peradaban, Ruko No.3, Petobo, Palu Selatan, Palu, Sulawesi Tengah';

  const companyEmail = (siteCMS?.footerEmail && siteCMS.footerEmail.trim()) 
    || (siteCMS?.email && siteCMS.email.trim()) 
    || 'faqihpublishing@gmail.com';

  const companyPhone = (siteCMS?.footerPhone && siteCMS.footerPhone.trim()) 
    || (siteCMS?.whatsappNumber && siteCMS.whatsappNumber.trim()) 
    || (siteCMS?.phone && siteCMS.phone.trim()) 
    || '085155317760';

  const companyContact = `${companyEmail} • WA: ${companyPhone}`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadInvoice = () => {
    if (!invoiceData) return;
    const statusBadgeHtml = isPaid 
      ? '<div class="status" style="background:#dcfce7; color:#166534; padding:4px 12px; border-radius:99px; font-weight:bold; font-size:12px;">✓ LUNAS / VERIFIED</div>'
      : '<div class="status" style="background:#fef3c7; color:#92400e; padding:4px 12px; border-radius:99px; font-weight:bold; font-size:12px;">⏳ BELUM BAYAR / PENDING</div>';

    const stampHtml = isPaid
      ? '<div class="stamp" style="border: 2px solid #16a34a; color:#166534; padding:6px 16px; font-weight:bold; transform:rotate(-3deg); display:inline-block; text-transform:uppercase;">LUNAS - PAID</div>'
      : '<div class="stamp" style="border: 2px solid #d97706; color:#b45309; padding:6px 16px; font-weight:bold; transform:rotate(-3deg); display:inline-block; text-transform:uppercase;">BELUM BAYAR - PENDING</div>';

    const totalLabelText = isPaid ? 'TOTAL DIBAYAR:' : 'TOTAL TAGIHAN:';
    const totalColorStyle = isPaid ? 'color:#15803d;' : 'color:#b45309;';
    const footerVerifyText = isPaid 
      ? '<span style="color:#16a34a; font-weight:bold;">★ TERVERIFIKASI SISTEM KEUANGAN REDAKSI ★</span>'
      : '<span style="color:#d97706; font-weight:bold;">★ MENUNGGU VERIFIKASI PEMBAYARAN ★</span>';

    const invoiceHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Invoice ${invoiceData.invoiceNumber} - ${companyName}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; color: #0f172a; max-width: 800px; margin: 0 auto; background: #fff; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 20px; }
          .title { font-size: 24px; font-weight: bold; color: #0284c7; }
          .company { font-size: 18px; font-weight: bold; text-transform: uppercase; }
          .meta-box { background: #f8fafc; padding: 15px; border-radius: 12px; border: 1px solid #e2e8f0; display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
          th { background: #f1f5f9; padding: 10px; text-align: left; border-bottom: 2px solid #334155; }
          td { padding: 10px; border-bottom: 1px solid #e2e8f0; }
          .total-box { text-align: right; font-size: 14px; background: #f8fafc; padding: 15px; border-radius: 12px; }
          .grand-total { font-size: 18px; font-weight: bold; }
          .footer { margin-top: 30px; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="company">${companyName}</div>
            <div style="font-size:12px; color:#64748b; margin-top:4px;">${companyAddress}</div>
            <div style="font-size:11px; color:#94a3b8; font-family:monospace;">${companyContact}</div>
          </div>
          <div style="text-align:right;">
            ${statusBadgeHtml}
            <div class="title" style="margin-top:6px;">INVOICE</div>
            <div style="font-weight:bold; font-size:13px; font-family:monospace;">No: ${invoiceData.invoiceNumber}</div>
          </div>
        </div>

        <div class="meta-box">
          <div>
            <strong>Ditujukan Kepada:</strong><br/>
            <span style="font-size:15px; font-weight:bold;">${invoiceData.customerName}</span><br/>
            ${invoiceData.customerEmail ? `${invoiceData.customerEmail}<br/>` : ''}
            ${invoiceData.customerPhone ? `${invoiceData.customerPhone}<br/>` : ''}
            ${invoiceData.customerAddress ? `${invoiceData.customerAddress}` : ''}
          </div>
          <div style="text-align:right; font-family:monospace;">
            <strong>Tanggal Invoice:</strong> ${invoiceData.invoiceDate}<br/>
            ${isPaid && invoiceData.verifiedDate ? `<span style="color:#15803d;"><strong>Tanggal ACC Lunas:</strong> ${invoiceData.verifiedDate}</span><br/>` : ''}
            ${!isPaid ? `<span style="color:#b45309;"><strong>Status:</strong> Menunggu Pembayaran</span><br/>` : ''}
            ${invoiceData.paymentMethod ? `<strong>Metode:</strong> ${invoiceData.paymentMethod}<br/>` : ''}
            ${invoiceData.bookTitle ? `<span style="font-family:sans-serif; font-weight:600;">Naskah: "${invoiceData.bookTitle}"</span>` : ''}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Deskripsi Layanan / Produk</th>
              <th style="text-align:center;">Qty</th>
              <th style="text-align:right;">Harga Satuan (Rp)</th>
              <th style="text-align:right;">Subtotal (Rp)</th>
            </tr>
          </thead>
          <tbody>
            ${invoiceData.items.map((item, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td><strong>${item.description}</strong></td>
                <td style="text-align:center;">${item.quantity}</td>
                <td style="text-align:right;">${item.unitPrice.toLocaleString('id-ID')}</td>
                <td style="text-align:right;"><strong>${item.total.toLocaleString('id-ID')}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="total-box">
          <div>Subtotal: <strong>Rp ${invoiceData.subtotal.toLocaleString('id-ID')}</strong></div>
          ${invoiceData.discount ? `<div style="color:#15803d;">Diskon: <strong>- Rp ${invoiceData.discount.toLocaleString('id-ID')}</strong></div>` : ''}
          <div class="grand-total" style="margin-top:8px; ${totalColorStyle}">${totalLabelText} Rp ${invoiceData.totalAmount.toLocaleString('id-ID')}</div>
        </div>

        <div class="footer">
          <div>
            <strong>${companyName.toUpperCase()}</strong><br/>
            ${footerVerifyText}
          </div>
          <div style="text-align:right;">
            ${stampHtml}
          </div>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([invoiceHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice_${invoiceData.invoiceNumber}_${invoiceData.customerName.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <style>{`
        @media print {
          /* Hide everything outside the invoice printable area */
          body > *:not(#invoice-print-wrapper) {
            display: none !important;
          }
          body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .no-print, .print-hide {
            display: none !important;
          }
          #invoice-print-wrapper {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            background: #ffffff !important;
            padding: 0 !important;
            box-shadow: none !important;
          }
          #printable-invoice-sheet {
            box-shadow: none !important;
            border: none !important;
            padding: 20px !important;
            width: 100% !important;
            max-width: 100% !important;
            color: #000000 !important;
          }
        }
      `}</style>

      <div id="invoice-print-wrapper" className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-0 print:rounded-none">
          
          {/* Top Control Bar (Hidden on Print) */}
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0 no-print">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-base">Invoice Resmi Pembayaran</h3>
                <p className="text-[11px] text-slate-400">Bukti transaksi sah yang telah diverifikasi oleh sistem keuangan redaksi</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => sendInvoiceViaWhatsApp(invoiceData, invoiceData.customerPhone, companyName)}
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow shadow-emerald-900/40"
                title="Kirimkan rincian invoice resmi langsung ke WhatsApp Penulis"
              >
                <MessageSquare className="w-4 h-4 text-emerald-200" />
                <span>Kirim WA</span>
              </button>

              <button
                type="button"
                onClick={() => setShowEmailModal(true)}
                className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow shadow-sky-900/40"
                title="Kirimkan invoice resmi via email ke Penulis"
              >
                <Mail className="w-4 h-4 text-sky-200" />
                <span>Kirim Email</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadInvoice}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold text-xs flex items-center gap-1.5 transition border border-slate-700"
                title="Unduh berkas invoice HTML/Dokumen"
              >
                <FileText className="w-4 h-4 text-sky-400" />
                <span className="hidden sm:inline">Unduh</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition shadow-lg shadow-amber-500/20"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak PDF</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Invoice Printable Sheet */}
          <div id="printable-invoice-sheet" className="p-6 sm:p-10 overflow-y-auto bg-white text-slate-900 font-sans space-y-6 text-xs">
          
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
              {isPaid ? (
                <div className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-[11px] uppercase tracking-wider">
                  ✓ LUNAS / VERIFIED
                </div>
              ) : (
                <div className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-[11px] uppercase tracking-wider">
                  ⏳ BELUM BAYAR / PENDING
                </div>
              )}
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
              {isPaid && invoiceData.verifiedDate && (
                <p className="text-emerald-700 font-semibold">
                  <span className="text-slate-400 font-sans">Tanggal ACC Lunas:</span> {invoiceData.verifiedDate}
                </p>
              )}
              {!isPaid && (
                <p className="text-amber-700 font-semibold font-sans">
                  <span className="text-slate-400">Status Pembayaran:</span> Menunggu Pembayaran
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
                {isPaid
                  ? `* Invoice ini diterbitkan secara sah oleh sistem portal otomatis ${companyName} setelah verifikasi bukti pembayaran lunas.`
                  : `* Invoice ini merupakan lembar tagihan resmi ${companyName}. Silakan melakukan pembayaran ke rekening resmi redaksi.`
                }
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
                <span>{isPaid ? 'TOTAL DIBAYAR:' : 'TOTAL TAGIHAN:'}</span>
                <span className={isPaid ? "text-emerald-700" : "text-amber-700"}>Rp {invoiceData.totalAmount.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>

          {/* Stamp & Verification Footer */}
          <div className="flex flex-col sm:flex-row justify-between items-end border-t border-slate-200 pt-6 gap-6">
            {isPaid ? (
              <div className="flex items-center gap-3 bg-emerald-50 p-3 rounded-2xl border border-emerald-200">
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-emerald-950 block text-xs">TERVERIFIKASI SISTEM KEUANGAN</span>
                  <span className="text-[10px] text-emerald-700 block font-mono">{companyName.toUpperCase()}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 bg-amber-50 p-3 rounded-2xl border border-amber-200">
                <div className="w-10 h-10 rounded-full bg-amber-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-amber-950 block text-xs">MENUNGGU VERIFIKASI PEMBAYARAN</span>
                  <span className="text-[10px] text-amber-800 block font-mono">{companyName.toUpperCase()}</span>
                </div>
              </div>
            )}

            <div className="text-center sm:text-right space-y-1">
              <p className="text-[11px] font-bold text-slate-800">{companyName}</p>
              <div className="h-12 flex items-center justify-center sm:justify-end">
                {isPaid ? (
                  <div className="px-3 py-1 rounded border-2 border-emerald-600 text-emerald-700 font-black text-[10px] uppercase tracking-widest rotate-[-3deg] opacity-80">
                    ★ LUNAS - PAID ★
                  </div>
                ) : (
                  <div className="px-3 py-1 rounded border-2 border-amber-600 text-amber-700 font-black text-[10px] uppercase tracking-widest rotate-[-3deg] opacity-80">
                    ★ BELUM BAYAR - PENDING ★
                  </div>
                )}
              </div>
              <p className="text-[10px] text-slate-500 font-semibold">Tim Keuangan & Redaksi Utama</p>
            </div>
          </div>

        </div>

      </div>

    </div>

      {/* EMAIL DISPATCH MODAL */}
      {showEmailModal && (
        <div className="fixed inset-0 z-[10001] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-base">
                <Mail className="w-5 h-5" />
                <span>Kirim Invoice via Email</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowEmailModal(false);
                  setEmailSentStatus(null);
                }}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(() => {
              const emailData = generateEmailInvoiceData(invoiceData, companyName);
              return (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div>
                      <span className="text-slate-400">Penerima Email:</span>{' '}
                      <strong className="text-white">{invoiceData.customerEmail || 'Belum diisi'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Subjek:</span>{' '}
                      <strong className="text-sky-300">{emailData.subject}</strong>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 text-[11px] font-semibold block">Pratinjau Teks Pesan Email:</label>
                    <textarea
                      readOnly
                      rows={8}
                      value={emailData.bodyText}
                      className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono text-[11px] leading-relaxed focus:outline-none"
                    />
                  </div>

                  {emailSentStatus && (
                    <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                      <span>{emailSentStatus}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(`Subjek: ${emailData.subject}\n\n${emailData.bodyText}`);
                        setCopiedEmailText(true);
                        setTimeout(() => setCopiedEmailText(false), 2000);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-1.5 transition"
                    >
                      <Copy className="w-4 h-4 text-slate-400" />
                      <span>{copiedEmailText ? 'Tersalin!' : 'Salin Teks Email'}</span>
                    </button>

                    <a
                      href={emailData.mailtoUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setEmailSentStatus(`Email client dibuka & notifikasi invoice dikirim ke ${invoiceData.customerEmail || 'penulis'}`)}
                      className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold flex items-center gap-1.5 transition shadow"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Buka Aplikasi Email</span>
                    </a>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </>
  );
};
