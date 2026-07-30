import { InvoiceData } from '../components/InvoiceModal';

export function formatPhoneNumberForWA(phone: string): string {
  if (!phone) return '';
  let cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1);
  } else if (!cleaned.startsWith('62')) {
    cleaned = '62' + cleaned;
  }
  return cleaned;
}

export function generateWhatsAppInvoiceMessage(invoiceData: InvoiceData, companyName = 'CV Faqih Karya Publishing'): string {
  const itemsList = invoiceData.items.map((item, idx) => 
    `   ${idx + 1}. *${item.description}* (${item.quantity}x) = Rp ${item.total.toLocaleString('id-ID')}`
  ).join('\n');

  const paymentTypeLabel = 
    invoiceData.paymentType === 'PUBLISHING_FEE' ? 'FEE PAKET PENERBITAN BUKU' :
    invoiceData.paymentType === 'AUTHOR_PRINT_ORDER' ? 'ORDER CETAK EKSKLUSIF PENULIS' : 'PEMBELIAN TOKO/PRODUK';

  return `*INVOICE RESMI LUNAS - ${companyName.toUpperCase()}* 🧾✨

Yth. Kak *${invoiceData.customerName}*,
Berikut adalah rincian Invoice Resmi atas pembayaran *${paymentTypeLabel}* yang telah diverifikasi oleh tim keuangan redaksi:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📌 *No. Invoice:* ${invoiceData.invoiceNumber}
📅 *Tanggal Invoice:* ${invoiceData.invoiceDate}
${invoiceData.verifiedDate ? `✅ *Tanggal Verifikasi:* ${invoiceData.verifiedDate}\n` : ''}${invoiceData.bookTitle ? `📖 *Judul Buku:* "${invoiceData.bookTitle}"\n` : ''}👤 *Penulis/Pemesan:* ${invoiceData.customerName}
${invoiceData.customerPhone ? `📱 *No. HP/WA:* ${invoiceData.customerPhone}\n` : ''}${invoiceData.customerEmail ? `📧 *Email:* ${invoiceData.customerEmail}\n` : ''}
*RINCIAN TRANSAKSI:*
${itemsList}

💰 *Subtotal:* Rp ${invoiceData.subtotal.toLocaleString('id-ID')}
${invoiceData.discount ? `🏷️ *Diskon:* - Rp ${invoiceData.discount.toLocaleString('id-ID')}\n` : ''}💵 *TOTAL LUNAS:* *Rp ${invoiceData.totalAmount.toLocaleString('id-ID')}*
STATUS: *✓ LUNAS & TERVERIFIKASI SISTEM REDAKSI*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Invoice fisik/PDF dapat Anda unduh secara resmi melalui Portal Penulis CV Faqih Karya Publishing.

Terima kasih atas kepercayaan Anda bekerjasama dengan kami! 🙏

*Salam Redaksi & Keuangan,*
*${companyName}*`;
}

export function sendInvoiceViaWhatsApp(invoiceData: InvoiceData, overridePhone?: string, companyName = 'CV Faqih Karya Publishing'): void {
  const phone = overridePhone || invoiceData.customerPhone || '';
  const formattedPhone = formatPhoneNumberForWA(phone);
  const message = generateWhatsAppInvoiceMessage(invoiceData, companyName);
  const waUrl = formattedPhone 
    ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  
  window.open(waUrl, '_blank');
}

export function generateEmailInvoiceData(invoiceData: InvoiceData, companyName = 'CV Faqih Karya Publishing') {
  const paymentTypeLabel = 
    invoiceData.paymentType === 'PUBLISHING_FEE' ? 'Pembayaran Paket Penerbitan' :
    invoiceData.paymentType === 'AUTHOR_PRINT_ORDER' ? 'Pembayaran Order Cetak Penulis' : 'Pembayaran Pesanan Buku';

  const subject = `[INVOICE LUNAS] ${paymentTypeLabel} - ${invoiceData.invoiceNumber} - ${invoiceData.customerName}`;

  const itemsListText = invoiceData.items.map((item, idx) => 
    `${idx + 1}. ${item.description} - Qty: ${item.quantity} - Total: Rp ${item.total.toLocaleString('id-ID')}`
  ).join('\n');

  const bodyText = `Yth. ${invoiceData.customerName},

Terima kasih atas pembayaran Anda. Berikut kami kirimkan konfirmasi dan Rincian Invoice Lunas Resmi dari ${companyName}:

--------------------------------------------------
INFORMASI INVOICE
--------------------------------------------------
No. Invoice      : ${invoiceData.invoiceNumber}
Tanggal Invoice  : ${invoiceData.invoiceDate}
Tanggal ACC      : ${invoiceData.verifiedDate || invoiceData.invoiceDate}
Nama Pelanggan   : ${invoiceData.customerName}
Email            : ${invoiceData.customerEmail || '-'}
No. HP / WA      : ${invoiceData.customerPhone || '-'}
${invoiceData.bookTitle ? `Judul Buku       : "${invoiceData.bookTitle}"\n` : ''}
RINCIAN PEMBAYARAN:
${itemsListText}

Subtotal         : Rp ${invoiceData.subtotal.toLocaleString('id-ID')}
${invoiceData.discount ? `Diskon           : - Rp ${invoiceData.discount.toLocaleString('id-ID')}\n` : ''}--------------------------------------------------
TOTAL DIBAYAR    : Rp ${invoiceData.totalAmount.toLocaleString('id-ID')} (LUNAS)
STATUS           : VERIFIED / LUNAS
--------------------------------------------------

Anda juga dapat mengunduh salinan berkas Invoice PDF lengkap dan melihat perkembangan progres penerbitan buku Anda sewaktu-waktu melalui Portal Resmi Penulis.

Hormat Kami,
Tim Keuangan & Redaksi ${companyName}
Website: https://faqihpublishing.com`;

  const mailtoUrl = `mailto:${encodeURIComponent(invoiceData.customerEmail || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

  return { subject, bodyText, mailtoUrl };
}
