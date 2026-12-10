import React, { useState } from 'react';
import { Printer, CheckCircle2, X, Building2, ShieldCheck, FileText, QrCode, MessageSquare, Mail, Send, Copy, ExternalLink, Download, Loader2, Sparkles, Image as ImageIcon } from 'lucide-react';
import { SiteCMSConfig, InvoiceData, InvoiceItem } from '../types';
import { sendInvoiceViaWhatsApp, generateEmailInvoiceData } from '../lib/invoiceNotificationService';
import { downloadInvoiceElementAsPdf, downloadInvoiceElementAsImage } from '../lib/pdfInvoiceGenerator';

export type { InvoiceData, InvoiceItem };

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
  const [copiedBankIdx, setCopiedBankIdx] = useState<number | null>(null);
  const [emailSentStatus, setEmailSentStatus] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  if (!isOpen || !invoiceData) return null;

  const isPaid = ['LUNAS', 'VERIFIED', 'PAID'].includes((invoiceData.paymentStatus || '').toUpperCase());

  const companyName = (siteCMS?.companyLegalName && siteCMS.companyLegalName.trim()) 
    || (siteCMS?.brandName && siteCMS.brandName.trim()) 
    || 'CV Faqih Karya Publishing';

  // Prioritaskan Pengaturan ke-4: "Kontak & Alamat Resmi Redaksi" (address, email, whatsappNumber)
  const companyAddress = (siteCMS?.address && siteCMS.address.trim())
    || (siteCMS?.footerAddress && siteCMS.footerAddress.trim())
    || 'Jl. Kebun Sari, Kompleks Kampung Peradaban, Ruko No.3, Petobo, Palu Selatan, Palu, Sulawesi Tengah';

  const companyEmail = (siteCMS?.email && siteCMS.email.trim())
    || (siteCMS?.footerEmail && siteCMS.footerEmail.trim())
    || 'faqihpublishing@gmail.com';

  const companyPhone = (siteCMS?.whatsappNumber && siteCMS.whatsappNumber.trim())
    || (siteCMS?.phone && siteCMS.phone.trim())
    || (siteCMS?.footerPhone && siteCMS.footerPhone.trim())
    || '085155317760';

  const companyContact = `${companyEmail} • WA: ${companyPhone}`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!invoiceData || isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      const element = document.getElementById('printable-invoice-sheet');
      await downloadInvoiceElementAsPdf(element, invoiceData, companyName, siteCMS);
    } catch (err) {
      console.error('Download PDF error:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadImage = async () => {
    if (!invoiceData || isGeneratingImage) return;
    setIsGeneratingImage(true);
    try {
      const element = document.getElementById('printable-invoice-sheet');
      await downloadInvoiceElementAsImage(element, invoiceData);
    } catch (err) {
      console.error('Download Image error:', err);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <>
      <style>{`
        @page {
          size: A4 portrait;
          margin: 0;
        }
        @media print {
          /* Enforce single-page viewport constraints */
          html, body {
            width: 210mm !important;
            height: 297mm !important;
            max-height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          
          /* Prevent background document elements from expanding the page count */
          #root, #root > div {
            height: 297mm !important;
            max-height: 297mm !important;
            overflow: hidden !important;
            position: static !important;
          }

          /* Hide other app components */
          body * {
            visibility: hidden;
          }

          #invoice-print-wrapper,
          #invoice-print-wrapper * {
            visibility: visible !important;
          }

          #invoice-print-wrapper {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 210mm !important;
            height: 297mm !important;
            max-height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            overflow: hidden !important;
            z-index: 999999 !important;
            display: block !important;
          }

          #invoice-modal-card {
            position: static !important;
            border: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            width: 210mm !important;
            max-width: 210mm !important;
            height: 297mm !important;
            max-height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            overflow: hidden !important;
          }

          #printable-invoice-sheet {
            position: relative !important;
            top: 0 !important;
            left: 0 !important;
            width: 210mm !important;
            max-width: 210mm !important;
            box-sizing: border-box !important;
            margin: 0 auto !important;
            padding: 8mm 12mm !important;
            box-shadow: none !important;
            border: none !important;
            background: #ffffff !important;
            color: #0f172a !important;
            overflow: hidden !important;
            page-break-after: avoid !important;
            page-break-before: avoid !important;
            page-break-inside: avoid !important;
            break-after: avoid !important;
            break-inside: avoid !important;
          }

          .no-print, .print-hide, .copy-btn, .no-print-pdf {
            display: none !important;
          }
        }
      `}</style>

      <div id="invoice-print-wrapper" className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:overflow-visible">
        <div id="invoice-modal-card" className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-0 print:rounded-none print:bg-white">
          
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
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow shadow-emerald-900/40"
                title="Kirimkan rincian invoice resmi langsung ke WhatsApp Penulis"
              >
                <MessageSquare className="w-4 h-4 text-emerald-200" />
                <span>Kirim WA</span>
              </button>

              <button
                type="button"
                onClick={() => setShowEmailModal(true)}
                className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow shadow-sky-900/40"
                title="Kirimkan invoice resmi via email ke Penulis"
              >
                <Mail className="w-4 h-4 text-sky-200" />
                <span>Kirim Email</span>
              </button>

              <button
                type="button"
                disabled={isGeneratingPdf}
                onClick={handleDownloadPdf}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition border border-slate-700 shadow-md"
                title="Unduh invoice langsung sebagai file PDF resmi (1 Halaman)"
              >
                {isGeneratingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                    <span>Mengunduh PDF...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 text-sky-400" />
                    <span>Unduh PDF</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isGeneratingImage}
                onClick={handleDownloadImage}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition border border-slate-700 shadow-md"
                title="Unduh invoice langsung sebagai gambar PNG resolusi tinggi"
              >
                {isGeneratingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                    <span>Menyimpan Gambar...</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-4 h-4 text-emerald-400" />
                    <span>Unduh Gambar</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition shadow-lg shadow-amber-500/20"
                title="Cetak langsung menggunakan printer atau simpan sebagai PDF"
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
          <div id="printable-invoice-sheet" className="p-5 sm:p-7 print:p-2 overflow-y-auto print:overflow-visible bg-white text-slate-900 font-sans space-y-3.5 print:space-y-3 text-xs">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row print:flex-row justify-between items-start border-b-2 border-slate-200 pb-3 gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {siteCMS?.logoUrl ? (
                  <img
                    src={siteCMS.logoUrl}
                    alt="Logo"
                    className="h-10 object-contain"
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                  />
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
              <p className="text-[11px] text-slate-600 leading-tight pt-0.5 max-w-sm">
                {companyAddress}
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                {companyContact}
              </p>
            </div>

            <div className="text-left sm:text-right print:text-right space-y-1 border-t sm:border-t-0 print:border-t-0 pt-2 sm:pt-0 print:pt-0 border-slate-100 w-full sm:w-auto print:w-auto">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4 bg-slate-50 print:bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200">
            <div className="space-y-0.5">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
                Ditujukan Kepada / Pembayar:
              </span>
              <p className="font-bold text-slate-950 text-sm">{invoiceData.customerName || 'Penulis / Pelanggan'}</p>
              {invoiceData.customerEmail && invoiceData.customerEmail !== '-' && (
                <p className="text-slate-600 text-xs">{invoiceData.customerEmail}</p>
              )}
              {invoiceData.customerPhone && invoiceData.customerPhone !== '-' && (
                <p className="text-slate-600 font-mono text-xs">{invoiceData.customerPhone}</p>
              )}
              {invoiceData.customerAddress && invoiceData.customerAddress !== '-' && (
                <p className="text-slate-600 leading-snug mt-0.5 text-[11px]">
                  {invoiceData.customerAddress}
                </p>
              )}
            </div>

            <div className="space-y-0.5 sm:text-right print:text-right font-mono">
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
              {invoiceData.bookTitle ? (
                <p className="text-slate-800 font-sans font-semibold pt-0.5">
                  Naskah/Buku: "{invoiceData.bookTitle}"
                </p>
              ) : (invoiceData.items && invoiceData.items.length > 1) ? (
                <p className="text-slate-800 font-sans font-semibold pt-0.5">
                  Layanan: Gabungan Penerbitan & Cetak ({invoiceData.items.length} Item)
                </p>
              ) : null}
            </div>
          </div>

          {/* Itemized Table */}
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-800 bg-slate-100 text-slate-800 uppercase text-[10px] font-black tracking-wider">
                  <th className="py-2 px-3">No</th>
                  <th className="py-2 px-3">Deskripsi Layanan / Produk / Judul Buku</th>
                  <th className="py-2 px-3 text-center">Qty</th>
                  <th className="py-2 px-3 text-right">Harga Satuan (Rp)</th>
                  <th className="py-2 px-3 text-right">Subtotal (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {invoiceData.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-3">
                      <p className="font-bold text-slate-900">{item.description}</p>
                      {invoiceData.bookTitle && invoiceData.items.length === 1 && !item.description.includes(invoiceData.bookTitle) && (
                        <p className="text-[11px] text-slate-500 font-serif italic">Judul: {invoiceData.bookTitle}</p>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-800">{item.quantity}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                      {item.unitPrice.toLocaleString('id-ID')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-950">
                      {item.total.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total Breakdown */}
          <div className="flex flex-col sm:flex-row print:flex-row justify-between items-start gap-4 pt-2 border-t border-slate-200">
            <div className="space-y-1.5 max-w-xs">
              {Boolean(invoiceData.notes && invoiceData.notes.trim()) && (
                <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 space-y-0.5">
                  <strong className="block font-bold">Catatan Tagihan Redaksi:</strong>
                  <p>{invoiceData.notes}</p>
                </div>
              )}
              <div className="text-[10px] text-slate-500 leading-tight">
                {isPaid
                  ? `* Invoice ini diterbitkan secara sah oleh sistem portal otomatis ${companyName} setelah verifikasi bukti pembayaran lunas.`
                  : `* Invoice ini merupakan lembar tagihan resmi ${companyName}. Silakan melakukan pembayaran transfer ke rekening resmi atau scan QRIS di bawah ini.`
                }
              </div>
            </div>

            <div className="w-full sm:w-72 print:w-72 space-y-1 font-mono text-xs text-slate-700 bg-slate-50 print:bg-slate-50/80 p-3.5 rounded-xl border border-slate-200 shrink-0">
              <div className="flex justify-between items-center">
                <span>Subtotal:</span>
                <span className="font-bold text-slate-900">Rp {invoiceData.subtotal.toLocaleString('id-ID')}</span>
              </div>
              {Boolean(invoiceData.discount && invoiceData.discount > 0) && (
                <div className="flex justify-between items-center text-emerald-700 font-semibold">
                  <span>Diskon Redaksi:</span>
                  <span>- Rp {invoiceData.discount!.toLocaleString('id-ID')}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-sm font-black text-slate-950 border-t-2 border-slate-800 pt-2 mt-1">
                <span className="whitespace-nowrap">{isPaid ? 'TOTAL DIBAYAR:' : 'TOTAL TAGIHAN:'}</span>
                <span className={`whitespace-nowrap ${isPaid ? "text-emerald-700" : "text-amber-700"}`}>
                  Rp {invoiceData.totalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>

          {/* KHUSUS BELUM BAYAR: REKENING BANK (50%) & QRIS DARI PENGATURAN (50%) */}
          {!isPaid && (
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
              <div className="flex items-center justify-between pb-1.5 border-b border-amber-200">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-amber-700" />
                  <span className="font-bold text-xs text-amber-950 uppercase tracking-wide">
                    Informasi Rekening Pembayaran Resmi & QRIS Redaksi
                  </span>
                </div>
                <span className="text-[10px] bg-amber-200 text-amber-900 font-bold px-2 py-0.5 rounded-full uppercase">
                  Tersinkron CMS
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-3 items-stretch">
                {/* Kolom 1 (50%): Daftar 4 Rekening Bank Bersusun Rapi (Tanpa Tombol Salin) */}
                <div className="flex flex-col justify-between gap-1.5 h-full">
                  {(
                    Array.isArray(siteCMS?.officialBankAccounts) && siteCMS.officialBankAccounts.length > 0
                      ? siteCMS.officialBankAccounts
                      : [
                          {
                            id: 'bsi',
                            bankName: 'Bank Syariah Indonesia (BSI)',
                            accountNumber: '7216019468',
                            accountHolder: siteCMS?.companyLegalName || 'CV Faqih Karya Publishing'
                          },
                          {
                            id: 'mandiri',
                            bankName: 'Bank Mandiri',
                            accountNumber: siteCMS?.bankMandiriNumber || '1510017684439',
                            accountHolder: siteCMS?.bankMandiriHolder || 'Habil'
                          },
                          {
                            id: 'bri',
                            bankName: 'Bank BRI',
                            accountNumber: siteCMS?.bankBriNumber || '7806 0100 0893 503',
                            accountHolder: siteCMS?.bankBriHolder || 'Habil'
                          },
                          {
                            id: 'bca_syariah',
                            bankName: 'Bank BCA Syariah',
                            accountNumber: siteCMS?.bankBcaNumber || '8880722734',
                            accountHolder: siteCMS?.bankBcaHolder || 'Habil'
                          }
                        ]
                  ).map((acc, idx) => (
                    <div
                      key={acc.id || idx}
                      className="py-1.5 px-3 rounded-xl bg-white border border-amber-200 shadow-2xs flex flex-col justify-center"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[9.5px] font-extrabold text-slate-800 uppercase tracking-tight">
                          {acc.bankName}
                        </span>
                        <span className="text-[8.5px] text-slate-500 truncate">
                          a.n {acc.accountHolder}
                        </span>
                      </div>
                      <p className="font-mono font-black text-amber-950 text-xs sm:text-[13px] tracking-wider mt-0.5">
                        {acc.accountNumber}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Kolom 2 (50%): Area QRIS Resmi Mengisi Setengah Kotak Penuh */}
                <div className="p-3 rounded-xl bg-white border border-amber-200 shadow-2xs flex flex-col items-center justify-center text-center gap-1.5 h-full">
                  <div className="flex items-center gap-1.5 text-amber-900 font-extrabold text-[10.5px] uppercase tracking-wide">
                    <QrCode className="w-4 h-4 text-amber-600" />
                    <span>Scan QRIS Resmi Redaksi</span>
                  </div>
                  
                  <div className="p-1.5 bg-white border border-slate-200 rounded-xl shadow-2xs inline-flex items-center justify-center">
                    <img
                      src={siteCMS?.qrisImageUrl || 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https%3A%2F%2Ffaqihpublishing.com%2Fqris-resmi'}
                      alt="QRIS Resmi Redaksi"
                      className="w-28 h-28 sm:w-32 sm:h-32 print:w-28 print:h-28 object-contain rounded-lg"
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-slate-900 leading-tight">
                      a.n. {siteCMS?.qrisAccountName || siteCMS?.companyLegalName || companyName}
                    </p>
                    <span className="text-[8.5px] text-slate-500 block leading-tight">
                      GoPay, OVO, Dana, ShopeePay, BCA, BSI, Mandiri, BRImo dll
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-[10px] text-amber-800 leading-snug">
                * Setelah menyelesaikan pembayaran, silakan unggah bukti transfer di dashboard naskah atau kirimkan via WhatsApp Admin ke <strong className="text-slate-900">{companyPhone}</strong> dengan menyertakan Nomor Invoice <strong className="text-slate-900 font-mono">{invoiceData.invoiceNumber}</strong>.
              </p>
            </div>
          )}

          {/* Stamp & Verification Footer */}
          <div className="flex flex-col sm:flex-row print:flex-row justify-between items-end border-t border-slate-200 pt-4 gap-4">
            {isPaid ? (
              <div className="flex items-center gap-3 bg-emerald-50 p-2.5 rounded-2xl border border-emerald-200">
                <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-emerald-950 block text-xs">TERVERIFIKASI SISTEM KEUANGAN</span>
                  <span className="text-[10px] text-emerald-700 block font-mono">{companyName.toUpperCase()}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 bg-amber-50 p-2.5 rounded-2xl border border-amber-200">
                <div className="w-9 h-9 rounded-full bg-amber-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-amber-950 block text-xs">MENUNGGU VERIFIKASI PEMBAYARAN</span>
                  <span className="text-[10px] text-amber-800 block font-mono">{companyName.toUpperCase()}</span>
                </div>
              </div>
            )}

            <div className="text-center sm:text-right print:text-right space-y-0.5">
              <p className="text-[11px] font-bold text-slate-800">{companyName}</p>
              <div className="h-10 flex items-center justify-center sm:justify-end print:justify-end">
                {isPaid ? (
                  <div className="px-3 py-1 rounded border-2 border-emerald-600 text-emerald-700 font-black text-[10px] uppercase tracking-widest rotate-[-2deg] opacity-90">
                    ★ LUNAS - PAID ★
                  </div>
                ) : (
                  <div className="px-3 py-1 rounded border-2 border-amber-600 text-amber-700 font-black text-[10px] uppercase tracking-widest rotate-[-2deg] opacity-90">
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
