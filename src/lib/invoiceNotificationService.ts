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
  const isPaid = ['LUNAS', 'VERIFIED', 'PAID'].includes((invoiceData.paymentStatus || '').toUpperCase());

  const itemsList = invoiceData.items.map((item, idx) => 
    `   ${idx + 1}. *${item.description}* (${item.quantity}x) = Rp ${item.total.toLocaleString('id-ID')}`
  ).join('\n');

  const paymentTypeLabel = 
    invoiceData.paymentType === 'PUBLISHING_FEE' ? 'FEE PAKET PENERBITAN BUKU' :
    invoiceData.paymentType === 'AUTHOR_PRINT_ORDER' ? 'ORDER CETAK EKSKLUSIF PENULIS' : 'PEMBELIAN TOKO/PRODUK';

  const headline = isPaid 
    ? `*INVOICE RESMI LUNAS - ${companyName.toUpperCase()}* 🧾✨`
    : `*TAGIHAN INVOICE PENDING - ${companyName.toUpperCase()}* 🧾⏳`;

  const totalLabel = isPaid ? 'TOTAL LUNAS' : 'TOTAL TAGIHAN';
  const statusLine = isPaid 
    ? 'STATUS: *✓ LUNAS & TERVERIFIKASI SISTEM REDAKSI*' 
    : 'STATUS: *⏳ BELUM BAYAR / MENUNGGU TRANSFER*';

  return `${headline}

Yth. Kak *${invoiceData.customerName}*,
Berikut adalah rincian Invoice atas *${paymentTypeLabel}*:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📌 *No. Invoice:* ${invoiceData.invoiceNumber}
📅 *Tanggal Invoice:* ${invoiceData.invoiceDate}
${invoiceData.verifiedDate ? `✅ *Tanggal Verifikasi:* ${invoiceData.verifiedDate}\n` : ''}${invoiceData.bookTitle ? `📖 *Judul Buku:* "${invoiceData.bookTitle}"\n` : ''}👤 *Penulis/Pemesan:* ${invoiceData.customerName}
${invoiceData.customerPhone ? `📱 *No. HP/WA:* ${invoiceData.customerPhone}\n` : ''}${invoiceData.customerEmail ? `📧 *Email:* ${invoiceData.customerEmail}\n` : ''}
*RINCIAN TRANSAKSI:*
${itemsList}

💰 *Subtotal:* Rp ${invoiceData.subtotal.toLocaleString('id-ID')}
${invoiceData.discount ? `🏷️ *Diskon:* - Rp ${invoiceData.discount.toLocaleString('id-ID')}\n` : ''}💵 *${totalLabel}:* *Rp ${invoiceData.totalAmount.toLocaleString('id-ID')}*
${statusLine}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Invoice fisik/PDF dapat Anda unduh secara resmi melalui Portal Penulis ${companyName}.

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
  const isPaid = ['LUNAS', 'VERIFIED', 'PAID'].includes((invoiceData.paymentStatus || '').toUpperCase());

  const paymentTypeLabel = 
    invoiceData.paymentType === 'PUBLISHING_FEE' ? 'Pembayaran Paket Penerbitan' :
    invoiceData.paymentType === 'AUTHOR_PRINT_ORDER' ? 'Pembayaran Order Cetak Penulis' : 'Pembayaran Pesanan Buku';

  const subjectPrefix = isPaid ? '[INVOICE LUNAS]' : '[TAGIHAN INVOICE PENDING]';
  const subject = `${subjectPrefix} ${paymentTypeLabel} - ${invoiceData.invoiceNumber} - ${invoiceData.customerName}`;

  const itemsListText = invoiceData.items.map((item, idx) => 
    `${idx + 1}. ${item.description} - Qty: ${item.quantity} - Total: Rp ${item.total.toLocaleString('id-ID')}`
  ).join('\n');

  const totalLabel = isPaid ? 'TOTAL DIBAYAR    :' : 'TOTAL TAGIHAN    :';
  const totalSuffix = isPaid ? '(LUNAS)' : '(BELUM BAYAR / PENDING)';
  const statusLine = isPaid ? 'VERIFIED / LUNAS' : 'PENDING / MENUNGGU PEMBAYARAN';

  const bodyText = `Yth. ${invoiceData.customerName},

Berikut kami kirimkan rincian Invoice Resmi dari ${companyName}:

--------------------------------------------------
INFORMASI INVOICE
--------------------------------------------------
No. Invoice      : ${invoiceData.invoiceNumber}
Tanggal Invoice  : ${invoiceData.invoiceDate}
${isPaid ? `Tanggal ACC      : ${invoiceData.verifiedDate || invoiceData.invoiceDate}\n` : ''}Nama Pelanggan   : ${invoiceData.customerName}
Email            : ${invoiceData.customerEmail || '-'}
No. HP / WA      : ${invoiceData.customerPhone || '-'}
${invoiceData.bookTitle ? `Judul Buku       : "${invoiceData.bookTitle}"\n` : ''}
RINCIAN PEMBAYARAN:
${itemsListText}

Subtotal         : Rp ${invoiceData.subtotal.toLocaleString('id-ID')}
${invoiceData.discount ? `Diskon           : - Rp ${invoiceData.discount.toLocaleString('id-ID')}\n` : ''}--------------------------------------------------
${totalLabel} Rp ${invoiceData.totalAmount.toLocaleString('id-ID')} ${totalSuffix}
STATUS           : ${statusLine}
--------------------------------------------------

Anda juga dapat mengunduh salinan berkas Invoice PDF lengkap dan melihat perkembangan progres penerbitan buku Anda sewaktu-waktu melalui Portal Resmi Penulis.

Hormat Kami,
Tim Keuangan & Redaksi ${companyName}`;

  const mailtoUrl = `mailto:${encodeURIComponent(invoiceData.customerEmail || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

  return { subject, bodyText, mailtoUrl };
}
