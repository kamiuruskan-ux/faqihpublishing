import jsPDF from 'jspdf';
import { InvoiceData } from '../types';

/**
 * Formats a number to Indonesian Rupiah currency string (without 'Rp' prefix)
 */
function formatNumber(num: number): string {
  return (num || 0).toLocaleString('id-ID');
}

/**
 * Downloads a genuine, high-resolution vector PDF invoice directly to the user's computer.
 * This does not open any browser print dialog and creates a pristine, pixel-perfect A4 PDF.
 */
export async function downloadInvoiceElementAsPdf(
  _element: HTMLElement | null,
  invoiceData: InvoiceData,
  companyName: string = 'CV Faqih Karya Publishing'
): Promise<boolean> {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const isPaid = (invoiceData.paymentStatus || '').toUpperCase() !== 'PENDING';
    const margin = 14;
    const pageWidth = 210;
    const contentWidth = pageWidth - margin * 2; // 182mm
    let y = 16;

    // --- 1. HEADER SECTION ---
    // Brand Logo Icon Badge (Black rounded box with gold 'F')
    doc.setFillColor(15, 23, 42); // slate-900
    doc.roundedRect(margin, y, 12, 12, 2.5, 2.5, 'F');
    doc.setTextColor(245, 158, 11); // amber-500
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('F', margin + 3.2, y + 8.5);

    // Company Name & Tagline
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text(companyName.toUpperCase(), margin + 16, y + 5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(180, 83, 9); // amber-700
    doc.text('PENERBIT & PERCETAKAN BUKU NASIONAL', margin + 16, y + 9);

    // Address & Contact Info
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105); // slate-600
    doc.text(
      'Jl. Kebun Sari, Kompleks Kampung Peradaban, Ruko No.3, Petobo, Palu Selatan, Palu, Sulawesi Tengah',
      margin + 16,
      y + 13
    );
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text(
      'Email: faqihpublishing@gmail.com  •  WhatsApp: 085155317760  •  Website: faqihpublishing.com',
      margin + 16,
      y + 17
    );

    // Right Header: Status Pill Badge & Invoice Title
    const badgeWidth = 44;
    const badgeHeight = 7;
    const badgeX = pageWidth - margin - badgeWidth;

    if (isPaid) {
      doc.setFillColor(209, 250, 229); // emerald-100
      doc.setDrawColor(110, 231, 183); // emerald-300
      doc.roundedRect(badgeX, y, badgeWidth, badgeHeight, 3.5, 3.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(6, 95, 70); // emerald-800
      doc.text('✓ LUNAS / VERIFIED', badgeX + 6, y + 4.8);
    } else {
      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(252, 211, 77); // amber-300
      doc.roundedRect(badgeX, y, badgeWidth, badgeHeight, 3.5, 3.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(146, 64, 14); // amber-800
      doc.text('⏳ BELUM BAYAR / PENDING', badgeX + 3, y + 4.8);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text('INVOICE', pageWidth - margin, y + 16, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85); // slate-700
    doc.text(`No: ${invoiceData.invoiceNumber}`, pageWidth - margin, y + 21, { align: 'right' });

    y += 26;

    // Divider Line
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.setLineWidth(0.6);
    doc.line(margin, y, pageWidth - margin, y);

    y += 5;

    // --- 2. CUSTOMER & TRANSACTION DETAILS BOX ---
    const metaBoxHeight = 32;
    doc.setFillColor(248, 250, 252); // slate-50
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, y, contentWidth, metaBoxHeight, 3, 3, 'FD');

    // Left Column: Customer Details
    const col1X = margin + 5;
    let metaY = y + 6;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text('DITUJUKAN KEPADA / PEMBAYAR:', col1X, metaY);

    metaY += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text(invoiceData.customerName || 'Penulis / Pelanggan', col1X, metaY);

    metaY += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105); // slate-600
    if (invoiceData.customerPhone) {
      doc.text(`No. HP/WA: ${invoiceData.customerPhone}`, col1X, metaY);
      metaY += 4;
    }
    if (invoiceData.customerAddress) {
      const addressLines = doc.splitTextToSize(invoiceData.customerAddress, 85);
      doc.text(addressLines, col1X, metaY);
    } else if (invoiceData.customerEmail) {
      doc.text(`Email: ${invoiceData.customerEmail}`, col1X, metaY);
    }

    // Right Column: Transaction Details
    const col2X = margin + contentWidth - 5;
    let metaRightY = y + 6;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text('RINCIAN TRANSAKSI:', col2X, metaRightY, { align: 'right' });

    metaRightY += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105); // slate-600
    doc.text(`Tanggal Invoice: ${invoiceData.invoiceDate || '25 Agustus 2026'}`, col2X, metaRightY, { align: 'right' });

    metaRightY += 4.5;
    if (isPaid && invoiceData.verifiedDate) {
      doc.setTextColor(5, 150, 105); // emerald-600
      doc.setFont('helvetica', 'bold');
      doc.text(`Tanggal ACC Lunas: ${invoiceData.verifiedDate}`, col2X, metaRightY, { align: 'right' });
    } else {
      doc.setTextColor(217, 119, 6); // amber-600
      doc.setFont('helvetica', 'bold');
      doc.text('Status: Menunggu Pembayaran', col2X, metaRightY, { align: 'right' });
    }

    metaRightY += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85); // slate-700
    doc.text(`Metode Bayar: ${invoiceData.paymentMethod || 'Transfer Bank BCA'}`, col2X, metaRightY, { align: 'right' });

    if (invoiceData.bookTitle) {
      metaRightY += 4.5;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      const titleTruncated = invoiceData.bookTitle.length > 38 
        ? invoiceData.bookTitle.slice(0, 38) + '...' 
        : invoiceData.bookTitle;
      doc.text(`Naskah: "${titleTruncated}"`, col2X, metaRightY, { align: 'right' });
    }

    y += metaBoxHeight + 7;

    // --- 3. ITEMIZED TABLE ---
    const colW = {
      no: 12,
      desc: 86,
      qty: 16,
      price: 34,
      total: 34
    };

    // Table Header
    doc.setFillColor(241, 245, 249); // slate-100
    doc.setDrawColor(30, 41, 59); // slate-800
    doc.setLineWidth(0.4);
    doc.rect(margin, y, contentWidth, 8, 'F');
    doc.line(margin, y + 8, margin + contentWidth, y + 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42); // slate-900

    let curX = margin;
    doc.text('NO', curX + 4, y + 5.5);
    curX += colW.no;
    doc.text('DESKRIPSI LAYANAN / PRODUK', curX + 3, y + 5.5);
    curX += colW.desc;
    doc.text('QTY', curX + colW.qty / 2, y + 5.5, { align: 'center' });
    curX += colW.qty;
    doc.text('HARGA SATUAN (RP)', curX + colW.price - 3, y + 5.5, { align: 'right' });
    curX += colW.price;
    doc.text('SUBTOTAL (RP)', curX + colW.total - 3, y + 5.5, { align: 'right' });

    y += 8;

    // Table Body Rows
    const items = invoiceData.items && invoiceData.items.length > 0
      ? invoiceData.items
      : [{ description: 'Biaya Layanan Penerbitan Buku', quantity: 1, unitPrice: invoiceData.totalAmount, total: invoiceData.totalAmount }];

    items.forEach((item, idx) => {
      const rowHeight = 11;
      
      // Alternating row background
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentWidth, rowHeight, 'F');
      }

      // Bottom row line
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + rowHeight, margin + contentWidth, y + rowHeight);

      // No
      curX = margin;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(`${idx + 1}`, curX + 4, y + 6.5);

      // Description
      curX += colW.no;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(8);
      const descLines = doc.splitTextToSize(item.description, colW.desc - 4);
      doc.text(descLines[0] || item.description, curX + 3, y + 5);
      if (descLines[1]) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);
        doc.text(descLines[1], curX + 3, y + 8.5);
      } else if (invoiceData.bookTitle && idx === 0) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);
        doc.text(`Judul: ${invoiceData.bookTitle}`, curX + 3, y + 8.5);
      }

      // Qty
      curX += colW.desc;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(`${item.quantity}`, curX + colW.qty / 2, y + 6.5, { align: 'center' });

      // Unit Price
      curX += colW.qty;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      doc.text(formatNumber(item.unitPrice), curX + colW.price - 3, y + 6.5, { align: 'right' });

      // Total
      curX += colW.price;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(formatNumber(item.total || item.quantity * item.unitPrice), curX + colW.total - 3, y + 6.5, { align: 'right' });

      y += rowHeight;
    });

    // Table bottom border
    doc.setDrawColor(203, 213, 225); // slate-300
    doc.setLineWidth(0.5);
    doc.line(margin, y, margin + contentWidth, y);

    y += 6;

    // --- 4. TOTAL SUMMARY & NOTES ---
    const summaryBoxWidth = 72;
    const summaryBoxX = pageWidth - margin - summaryBoxWidth;

    // Left Notes
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    const disclaimer = isPaid
      ? `* Invoice ini diterbitkan secara sah oleh sistem portal otomatis ${companyName} setelah verifikasi bukti pembayaran lunas.`
      : `* Invoice ini merupakan lembar tagihan resmi ${companyName}. Silakan melakukan transfer pembayaran ke rekening resmi redaksi.`;
    const disclaimerLines = doc.splitTextToSize(disclaimer, 100);
    doc.text(disclaimerLines, margin, y + 5);

    if (invoiceData.notes) {
      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(252, 211, 77); // amber-300
      doc.roundedRect(margin, y + 15, 100, 16, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(146, 64, 14);
      doc.text('Catatan Redaksi:', margin + 3, y + 20);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      const noteLines = doc.splitTextToSize(invoiceData.notes, 94);
      doc.text(noteLines, margin + 3, y + 24);
    }

    // Right Summary Box
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.roundedRect(summaryBoxX, y, summaryBoxWidth, 30, 2.5, 2.5, 'FD');

    let sumY = y + 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('Subtotal:', summaryBoxX + 4, sumY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`Rp ${formatNumber(invoiceData.subtotal)}`, summaryBoxX + summaryBoxWidth - 4, sumY, { align: 'right' });

    if (invoiceData.discount && invoiceData.discount > 0) {
      sumY += 5;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(5, 150, 105);
      doc.text('Diskon Redaksi:', summaryBoxX + 4, sumY);
      doc.setFont('helvetica', 'bold');
      doc.text(`- Rp ${formatNumber(invoiceData.discount)}`, summaryBoxX + summaryBoxWidth - 4, sumY, { align: 'right' });
    }

    // Total Amount line
    sumY += 6;
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.5);
    doc.line(summaryBoxX + 4, sumY, summaryBoxX + summaryBoxWidth - 4, sumY);

    sumY += 7;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(isPaid ? 'TOTAL DIBAYAR:' : 'TOTAL TAGIHAN:', summaryBoxX + 4, sumY);

    doc.setFontSize(11);
    if (isPaid) {
      doc.setTextColor(5, 150, 105); // emerald-600
    } else {
      doc.setTextColor(217, 119, 6); // amber-600
    }
    doc.text(`Rp ${formatNumber(invoiceData.totalAmount)}`, summaryBoxX + summaryBoxWidth - 4, sumY, { align: 'right' });

    y += 36;

    // --- 5. FOOTER VERIFICATION & STAMP SECTION ---
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(margin, y, pageWidth - margin, y);

    y += 6;

    // Left: System Verification Pill
    if (isPaid) {
      doc.setFillColor(236, 253, 245); // emerald-50
      doc.setDrawColor(167, 243, 208); // emerald-200
      doc.roundedRect(margin, y, 78, 16, 3, 3, 'FD');

      // Shield circle icon
      doc.setFillColor(5, 150, 105);
      doc.circle(margin + 8, y + 8, 4.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text('✓', margin + 6.8, y + 9.5);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(6, 95, 70); // emerald-800
      doc.text('TERVERIFIKASI SISTEM KEUANGAN', margin + 16, y + 6.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(4, 120, 87);
      doc.text(companyName.toUpperCase(), margin + 16, y + 11);
    } else {
      doc.setFillColor(254, 243, 199); // amber-50
      doc.setDrawColor(252, 211, 77); // amber-200
      doc.roundedRect(margin, y, 78, 16, 3, 3, 'FD');

      doc.setFillColor(217, 119, 6);
      doc.circle(margin + 8, y + 8, 4.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text('!', margin + 7.5, y + 9.5);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(146, 64, 14);
      doc.text('MENUNGGU VERIFIKASI PEMBAYARAN', margin + 16, y + 6.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(180, 83, 9);
      doc.text(companyName.toUpperCase(), margin + 16, y + 11);
    }

    // Right: Signature & Editorial Stamp
    const sigX = pageWidth - margin;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text(companyName, sigX, y + 3, { align: 'right' });

    // Official Stamp Box
    const stampW = 42;
    const stampH = 7.5;
    const stampX = sigX - stampW;
    const stampY = y + 5;

    if (isPaid) {
      doc.setDrawColor(5, 150, 105);
      doc.setFillColor(255, 255, 255);
      doc.setLineWidth(0.6);
      doc.roundedRect(stampX, stampY, stampW, stampH, 1, 1, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(5, 150, 105);
      doc.text('★ LUNAS - PAID ★', stampX + stampW / 2, stampY + 5.2, { align: 'center' });
    } else {
      doc.setDrawColor(217, 119, 6);
      doc.setFillColor(255, 255, 255);
      doc.setLineWidth(0.6);
      doc.roundedRect(stampX, stampY, stampW, stampH, 1, 1, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(217, 119, 6);
      doc.text('★ BELUM BAYAR - PENDING ★', stampX + stampW / 2, stampY + 5.2, { align: 'center' });
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text('Tim Keuangan & Redaksi Utama', sigX, y + 16, { align: 'right' });

    // --- 6. SAVE & TRIGGER DOWNLOAD ---
    const safeNumber = (invoiceData.invoiceNumber || 'INV').replace(/[\/\\?%*:|"<>]/g, '-');
    const safeName = (invoiceData.customerName || 'Pelanggan').replace(/\s+/g, '_').replace(/[\/\\?%*:|"<>]/g, '');
    const finalFilename = `Invoice_${safeNumber}_${safeName}.pdf`;

    doc.save(finalFilename);
    return true;
  } catch (err) {
    console.error('Failed to generate PDF invoice:', err);
    return false;
  }
}
