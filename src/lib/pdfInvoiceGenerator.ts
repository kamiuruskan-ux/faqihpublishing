import jsPDF from 'jspdf';
import { InvoiceData, SiteCMSConfig } from '../types';

/**
 * Formats a number to Indonesian Rupiah currency string (without 'Rp' prefix)
 */
function formatNumber(num: number): string {
  return (num || 0).toLocaleString('id-ID');
}

/**
 * Helper to safely load an image URL into a base64 DataURL with natural dimensions
 */
async function getBase64ImageFromUrl(
  url: string
): Promise<{ dataUrl: string; width: number; height: number; format: 'PNG' | 'JPEG' } | null> {
  if (!url || typeof url !== 'string' || !url.trim()) return null;
  return new Promise((resolve) => {
    // If already a base64 data URL
    if (url.startsWith('data:image/')) {
      const isPng = url.startsWith('data:image/png');
      const img = new Image();
      img.onload = () => {
        resolve({
          dataUrl: url,
          width: img.naturalWidth || 100,
          height: img.naturalHeight || 100,
          format: isPng ? 'PNG' : 'JPEG'
        });
      };
      img.onerror = () => resolve(null);
      img.src = url;
      return;
    }

    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 120;
        canvas.height = img.naturalHeight || img.height || 120;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0);
        const isPng = url.toLowerCase().includes('.png') || url.startsWith('blob:');
        const dataUrl = canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg');
        resolve({
          dataUrl,
          width: canvas.width,
          height: canvas.height,
          format: isPng ? 'PNG' : 'JPEG'
        });
      } catch (err) {
        console.warn('Could not convert image to base64 for PDF:', err);
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/**
 * Draws a sharp vector checkmark (✓) at the given center coordinates
 */
function drawVectorCheckmark(
  doc: jsPDF,
  cx: number,
  cy: number,
  size: number,
  color: [number, number, number] = [255, 255, 255]
) {
  doc.setDrawColor(color[0], color[1], color[2]);
  doc.setLineWidth(size * 0.22);
  const x1 = cx - size * 0.45;
  const y1 = cy + size * 0.05;
  const x2 = cx - size * 0.1;
  const y2 = cy + size * 0.4;
  const x3 = cx + size * 0.5;
  const y3 = cy - size * 0.35;
  doc.line(x1, y1, x2, y2);
  doc.line(x2, y2, x3, y3);
}

/**
 * Draws a sharp vector clock/hourglass symbol for pending state
 */
function drawVectorClock(
  doc: jsPDF,
  cx: number,
  cy: number,
  r: number,
  color: [number, number, number] = [255, 255, 255]
) {
  doc.setDrawColor(color[0], color[1], color[2]);
  doc.setLineWidth(r * 0.22);
  doc.line(cx, cy, cx, cy - r * 0.55);
  doc.line(cx, cy, cx + r * 0.45, cy);
}

/**
 * Downloads a genuine, high-resolution vector PDF invoice directly to the user's computer.
 */
export async function downloadInvoiceElementAsPdf(
  _element: HTMLElement | null,
  invoiceData: InvoiceData,
  companyName: string = 'CV Faqih Karya Publishing',
  siteCMS?: SiteCMSConfig
): Promise<boolean> {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const isPaid = ['LUNAS', 'VERIFIED', 'PAID'].includes((invoiceData.paymentStatus || '').toUpperCase());
    const margin = 14;
    const pageWidth = 210;
    const contentWidth = pageWidth - margin * 2; // 182mm
    let y = 13;

    // Use CMS data if available or fallback
    const resolvedCompanyName = (siteCMS?.companyLegalName && siteCMS.companyLegalName.trim())
      || (siteCMS?.brandName && siteCMS.brandName.trim())
      || companyName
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

    // Preload Logo and QRIS if available
    let loadedLogo = siteCMS?.logoUrl ? await getBase64ImageFromUrl(siteCMS.logoUrl) : null;
    let loadedQris = (!isPaid && siteCMS?.qrisImageUrl) ? await getBase64ImageFromUrl(siteCMS.qrisImageUrl) : null;

    // --- 1. HEADER SECTION ---
    let headerTextLeftX = margin + 17;
    const logoMaxH = 14;
    const logoMaxW = 34;

    if (loadedLogo) {
      const aspect = loadedLogo.width / loadedLogo.height;
      let renderW = logoMaxH * aspect;
      let renderH = logoMaxH;
      if (renderW > logoMaxW) {
        renderW = logoMaxW;
        renderH = logoMaxW / aspect;
      }
      const logoY = y + (logoMaxH - renderH) / 2;
      try {
        doc.addImage(loadedLogo.dataUrl, loadedLogo.format, margin, logoY, renderW, renderH);
        headerTextLeftX = margin + renderW + 4;
      } catch (err) {
        console.warn('Fallback drawing logo badge:', err);
        doc.setFillColor(15, 23, 42);
        doc.roundedRect(margin, y, 13, 13, 2.5, 2.5, 'F');
        doc.setTextColor(245, 158, 11);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.text('F', margin + 3.5, y + 9);
      }
    } else {
      // Fallback Brand Badge
      doc.setFillColor(15, 23, 42); // slate-900
      doc.roundedRect(margin, y, 13, 13, 2.5, 2.5, 'F');
      doc.setTextColor(245, 158, 11); // amber-500
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text('F', margin + 3.5, y + 9);
    }

    // Company Name & Tagline
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text(resolvedCompanyName.toUpperCase(), headerTextLeftX, y + 4);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(180, 83, 9); // amber-700
    doc.text('PENERBIT & PERCETAKAN BUKU NASIONAL', headerTextLeftX, y + 8);

    // Address & Contact Info
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(71, 85, 105); // slate-600
    const addressLines = doc.splitTextToSize(companyAddress, 92);
    doc.text(addressLines[0] || companyAddress, headerTextLeftX, y + 12);

    doc.setTextColor(100, 116, 139); // slate-500
    doc.text(
      `Email: ${companyEmail}  •  WhatsApp: ${companyPhone}`,
      headerTextLeftX,
      y + 15.5
    );

    // Right Header: Status Pill Badge & Invoice Title
    const badgeWidth = 48;
    const badgeHeight = 7.5;
    const badgeX = pageWidth - margin - badgeWidth;

    if (isPaid) {
      doc.setFillColor(209, 250, 229); // emerald-100
      doc.setDrawColor(16, 185, 129); // emerald-500
      doc.setLineWidth(0.4);
      doc.roundedRect(badgeX, y, badgeWidth, badgeHeight, 3.75, 3.75, 'FD');

      // Vector Green Circle + White Checkmark
      doc.setFillColor(16, 185, 129);
      doc.circle(badgeX + 5, y + 3.75, 2.5, 'F');
      drawVectorCheckmark(doc, badgeX + 5, y + 3.75, 2.8, [255, 255, 255]);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(6, 95, 70); // emerald-900
      doc.text('LUNAS / VERIFIED', badgeX + 9.5, y + 5.1);
    } else {
      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(245, 158, 11); // amber-500
      doc.setLineWidth(0.4);
      doc.roundedRect(badgeX, y, badgeWidth, badgeHeight, 3.75, 3.75, 'FD');

      // Vector Amber Circle + White Clock
      doc.setFillColor(217, 119, 6);
      doc.circle(badgeX + 5, y + 3.75, 2.5, 'F');
      drawVectorClock(doc, badgeX + 5, y + 3.75, 2.2, [255, 255, 255]);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(146, 64, 14); // amber-900
      doc.text('BELUM BAYAR / PENDING', badgeX + 9, y + 5.1);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16.5);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text('INVOICE', pageWidth - margin, y + 16, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85); // slate-700
    doc.text(`No: ${invoiceData.invoiceNumber}`, pageWidth - margin, y + 20.5, { align: 'right' });

    y += 24;

    // Divider Line
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);

    y += 4;

    // --- 2. CUSTOMER & TRANSACTION DETAILS BOX ---
    const metaBoxHeight = 31;
    doc.setFillColor(248, 250, 252); // slate-50
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, y, contentWidth, metaBoxHeight, 2.5, 2.5, 'FD');

    // Left Column: Customer Details
    const col1X = margin + 5;
    let metaY = y + 5.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text('DITUJUKAN KEPADA / PEMBAYAR:', col1X, metaY);

    metaY += 4.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text(invoiceData.customerName || 'Penulis / Pelanggan', col1X, metaY);

    metaY += 4.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105); // slate-600
    if (invoiceData.customerPhone) {
      doc.text(`No. HP/WA: ${invoiceData.customerPhone}`, col1X, metaY);
      metaY += 3.8;
    }
    if (invoiceData.customerAddress) {
      const addressLineSplit = doc.splitTextToSize(invoiceData.customerAddress, 85);
      doc.text(addressLineSplit[0] || invoiceData.customerAddress, col1X, metaY);
    } else if (invoiceData.customerEmail) {
      doc.text(`Email: ${invoiceData.customerEmail}`, col1X, metaY);
    }

    // Right Column: Transaction Details
    const col2X = margin + contentWidth - 5;
    let metaRightY = y + 5.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text('RINCIAN TRANSAKSI:', col2X, metaRightY, { align: 'right' });

    metaRightY += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105); // slate-600
    doc.text(`Tanggal Invoice: ${invoiceData.invoiceDate || '25 Agustus 2026'}`, col2X, metaRightY, { align: 'right' });

    metaRightY += 4;
    if (isPaid && invoiceData.verifiedDate) {
      doc.setTextColor(5, 150, 105); // emerald-600
      doc.setFont('helvetica', 'bold');
      doc.text(`Tanggal ACC Lunas: ${invoiceData.verifiedDate}`, col2X, metaRightY, { align: 'right' });
    } else {
      doc.setTextColor(217, 119, 6); // amber-600
      doc.setFont('helvetica', 'bold');
      doc.text('Status: Menunggu Pembayaran', col2X, metaRightY, { align: 'right' });
    }

    metaRightY += 4;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85); // slate-700
    doc.text(`Metode Bayar: ${invoiceData.paymentMethod || 'Transfer Bank / QRIS'}`, col2X, metaRightY, { align: 'right' });

    metaRightY += 4;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    // If invoice items have different items or multiple items
    const itemCount = invoiceData.items?.length || 1;
    if (invoiceData.bookTitle) {
      const titleTruncated = invoiceData.bookTitle.length > 36
        ? invoiceData.bookTitle.slice(0, 36) + '...'
        : invoiceData.bookTitle;
      doc.text(`Naskah: "${titleTruncated}"`, col2X, metaRightY, { align: 'right' });
    } else if (itemCount > 1) {
      doc.text(`Layanan: Gabungan (${itemCount} Item)`, col2X, metaRightY, { align: 'right' });
    } else {
      doc.text('Layanan: Penerbitan & Percetakan', col2X, metaRightY, { align: 'right' });
    }

    y += metaBoxHeight + 5;

    // --- 3. ITEMIZED TABLE ---
    const colW = {
      no: 12,
      desc: 88,
      qty: 16,
      price: 33,
      total: 33
    };

    // Table Header
    doc.setFillColor(241, 245, 249); // slate-100
    doc.setDrawColor(30, 41, 59); // slate-800
    doc.setLineWidth(0.4);
    doc.rect(margin, y, contentWidth, 7.5, 'F');
    doc.line(margin, y + 7.5, margin + contentWidth, y + 7.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(15, 23, 42); // slate-900

    let curX = margin;
    doc.text('NO', curX + 3.5, y + 5.2);
    curX += colW.no;
    doc.text('DESKRIPSI LAYANAN / PRODUK / JUDUL BUKU', curX + 3, y + 5.2);
    curX += colW.desc;
    doc.text('QTY', curX + colW.qty / 2, y + 5.2, { align: 'center' });
    curX += colW.qty;
    doc.text('HARGA SATUAN (RP)', curX + colW.price - 3, y + 5.2, { align: 'right' });
    curX += colW.price;
    doc.text('SUBTOTAL (RP)', curX + colW.total - 3, y + 5.2, { align: 'right' });

    y += 7.5;

    // Table Body Rows
    const items = invoiceData.items && invoiceData.items.length > 0
      ? invoiceData.items
      : [{ description: 'Biaya Layanan Penerbitan Buku', quantity: 1, unitPrice: invoiceData.totalAmount, total: invoiceData.totalAmount }];

    items.forEach((item, idx) => {
      // Split description text to fit in desc column
      const descLines = doc.splitTextToSize(item.description, colW.desc - 6);
      const isMultiLine = descLines.length > 1;
      const rowHeight = isMultiLine ? 11 : 9.5;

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
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`${idx + 1}`, curX + 3.5, y + 5.8);

      // Description
      curX += colW.no;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(7.8);
      doc.text(descLines[0] || item.description, curX + 3, y + 4.8);
      if (descLines[1]) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.8);
        doc.setTextColor(100, 116, 139);
        doc.text(descLines[1], curX + 3, y + 8.6);
      }

      // Qty
      curX += colW.desc;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(30, 41, 59);
      doc.text(`${item.quantity}`, curX + colW.qty / 2, y + 5.8, { align: 'center' });

      // Unit Price
      curX += colW.qty;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(51, 65, 85);
      doc.text(formatNumber(item.unitPrice), curX + colW.price - 3, y + 5.8, { align: 'right' });

      // Total
      curX += colW.price;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(formatNumber(item.total || item.quantity * item.unitPrice), curX + colW.total - 3, y + 5.8, { align: 'right' });

      y += rowHeight;
    });

    // Table bottom border
    doc.setDrawColor(203, 213, 225); // slate-300
    doc.setLineWidth(0.4);
    doc.line(margin, y, margin + contentWidth, y);

    y += 4;

    // --- 4. TOTAL SUMMARY & NOTES ---
    const summaryBoxWidth = 74;
    const summaryBoxX = pageWidth - margin - summaryBoxWidth;

    // Left Notes
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    const disclaimer = isPaid
      ? `* Invoice ini diterbitkan secara sah oleh sistem portal otomatis ${resolvedCompanyName} setelah verifikasi bukti pembayaran lunas.`
      : `* Invoice ini merupakan lembar tagihan resmi ${resolvedCompanyName}. Silakan melakukan transfer pembayaran ke rekening resmi redaksi di bawah ini.`;
    const disclaimerLines = doc.splitTextToSize(disclaimer, 96);
    doc.text(disclaimerLines, margin, y + 4.5);

    if (invoiceData.notes) {
      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(252, 211, 77); // amber-300
      doc.roundedRect(margin, y + 12, 96, 14, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);
      doc.setTextColor(146, 64, 14);
      doc.text('Catatan Redaksi:', margin + 3, y + 16.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      const noteLines = doc.splitTextToSize(invoiceData.notes, 90);
      doc.text(noteLines[0] || invoiceData.notes, margin + 3, y + 20.5);
    }

    // Right Summary Box
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.roundedRect(summaryBoxX, y, summaryBoxWidth, 27, 2.5, 2.5, 'FD');

    let sumY = y + 5.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(71, 85, 105);
    doc.text('Subtotal:', summaryBoxX + 4, sumY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`Rp ${formatNumber(invoiceData.subtotal)}`, summaryBoxX + summaryBoxWidth - 4, sumY, { align: 'right' });

    if (invoiceData.discount && invoiceData.discount > 0) {
      sumY += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(5, 150, 105);
      doc.text('Diskon Redaksi:', summaryBoxX + 4, sumY);
      doc.setFont('helvetica', 'bold');
      doc.text(`- Rp ${formatNumber(invoiceData.discount)}`, summaryBoxX + summaryBoxWidth - 4, sumY, { align: 'right' });
    }

    // Total Amount line
    sumY += 5;
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.4);
    doc.line(summaryBoxX + 4, sumY, summaryBoxX + summaryBoxWidth - 4, sumY);

    sumY += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(isPaid ? 'TOTAL DIBAYAR:' : 'TOTAL TAGIHAN:', summaryBoxX + 4, sumY);

    doc.setFontSize(10.5);
    if (isPaid) {
      doc.setTextColor(5, 150, 105); // emerald-600
    } else {
      doc.setTextColor(217, 119, 6); // amber-600
    }
    doc.text(`Rp ${formatNumber(invoiceData.totalAmount)}`, summaryBoxX + summaryBoxWidth - 4, sumY, { align: 'right' });

    y += 29;

    // --- 5. KHUSUS BELUM BAYAR: REKENING RESMI & QRIS SECTION ---
    if (!isPaid) {
      // Build official bank list from CMS or fallbacks
      const bankAccounts = Array.isArray(siteCMS?.officialBankAccounts) && siteCMS.officialBankAccounts.length > 0
        ? siteCMS.officialBankAccounts
        : [
            {
              bankName: 'Bank BCA',
              accountNumber: siteCMS?.bankBcaNumber || '783-091-8899',
              accountHolder: siteCMS?.bankBcaHolder || resolvedCompanyName
            },
            {
              bankName: 'Bank Mandiri',
              accountNumber: siteCMS?.bankMandiriNumber || '137-00-1928-0012',
              accountHolder: siteCMS?.bankMandiriHolder || resolvedCompanyName
            },
            {
              bankName: 'Bank BRI',
              accountNumber: siteCMS?.bankBriNumber || '0112-01-002891-50-3',
              accountHolder: siteCMS?.bankBriHolder || resolvedCompanyName
            }
          ];

      const paymentBoxH = loadedQris ? 36 : 30;
      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(245, 158, 11); // amber-500
      doc.setLineWidth(0.4);
      doc.roundedRect(margin, y, contentWidth, paymentBoxH, 2.5, 2.5, 'FD');

      // Payment Box Header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(146, 64, 14); // amber-900
      doc.text('INFORMASI REKENING PEMBAYARAN RESMI & QRIS REDAKSI', margin + 5, y + 5);

      const bankColW = loadedQris ? 116 : contentWidth - 10;
      let bankItemY = y + 8.5;

      // Render Bank accounts grid / rows (take up to 3)
      bankAccounts.slice(0, 3).forEach((acc, bIdx) => {
        const itemBoxW = loadedQris ? bankColW : (contentWidth - 16) / 3;
        const itemBoxX = loadedQris ? margin + 5 : margin + 5 + bIdx * (itemBoxW + 3);
        const curBoxY = loadedQris ? bankItemY : y + 7.5;

        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(252, 211, 77);
        doc.roundedRect(itemBoxX, curBoxY, itemBoxW, loadedQris ? 6.5 : 14, 1.5, 1.5, 'FD');

        if (loadedQris) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7);
          doc.setTextColor(15, 23, 42);
          doc.text(`${acc.bankName}:`, itemBoxX + 3, curBoxY + 4.4);

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.5);
          doc.setTextColor(180, 83, 9);
          doc.text(`${acc.accountNumber}`, itemBoxX + 32, curBoxY + 4.4);

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6.5);
          doc.setTextColor(71, 85, 105);
          const holderShort = acc.accountHolder.length > 22 ? acc.accountHolder.slice(0, 22) + '...' : acc.accountHolder;
          doc.text(`a.n ${holderShort}`, itemBoxX + 66, curBoxY + 4.4);

          bankItemY += 7.2;
        } else {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7);
          doc.setTextColor(15, 23, 42);
          doc.text(acc.bankName, itemBoxX + 3, curBoxY + 4);

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.setTextColor(180, 83, 9);
          doc.text(acc.accountNumber, itemBoxX + 3, curBoxY + 8);

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6.2);
          doc.setTextColor(71, 85, 105);
          const holderShort = acc.accountHolder.length > 20 ? acc.accountHolder.slice(0, 20) + '...' : acc.accountHolder;
          doc.text(`a.n ${holderShort}`, itemBoxX + 3, curBoxY + 11.5);
        }
      });

      // Render QRIS Box if available
      if (loadedQris) {
        const qrisBoxX = margin + bankColW + 6;
        const qrisBoxW = contentWidth - bankColW - 11;
        const qrisBoxH = paymentBoxH - 5;

        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(252, 211, 77);
        doc.roundedRect(qrisBoxX, y + 2.5, qrisBoxW, qrisBoxH, 2, 2, 'FD');

        // QRIS Image
        const qrisImgSize = 20;
        const qrisImgX = qrisBoxX + (qrisBoxW - qrisImgSize) / 2;
        try {
          doc.addImage(loadedQris.dataUrl, loadedQris.format, qrisImgX, y + 4.5, qrisImgSize, qrisImgSize);
        } catch (err) {
          console.warn('QRIS render failed:', err);
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.2);
        doc.setTextColor(146, 64, 14);
        doc.text('SCAN QRIS RESMI', qrisBoxX + qrisBoxW / 2, y + 26.5, { align: 'center' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(5.5);
        doc.setTextColor(71, 85, 105);
        const qrisAcc = siteCMS?.qrisAccountName || resolvedCompanyName;
        doc.text(qrisAcc.length > 20 ? qrisAcc.slice(0, 20) + '...' : qrisAcc, qrisBoxX + qrisBoxW / 2, y + 29.5, { align: 'center' });
      }

      // Bottom Instruction in payment box
      const instructY = y + paymentBoxH - 3;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.2);
      doc.setTextColor(146, 64, 14);
      doc.text(
        `* Konfirmasi bukti transfer/bayar via WhatsApp Redaksi: ${companyPhone} (Sertakan No. Invoice: ${invoiceData.invoiceNumber})`,
        margin + 5,
        instructY
      );

      y += paymentBoxH + 4;
    }

    // --- 6. FOOTER VERIFICATION & STAMP SECTION ---
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(margin, y, pageWidth - margin, y);

    y += 4.5;

    // Left: System Verification Pill
    if (isPaid) {
      doc.setFillColor(236, 253, 245); // emerald-50
      doc.setDrawColor(167, 243, 208); // emerald-200
      doc.setLineWidth(0.4);
      doc.roundedRect(margin, y, 78, 14, 2.5, 2.5, 'FD');

      // Shield circle icon + Vector checkmark
      doc.setFillColor(5, 150, 105);
      doc.circle(margin + 7.5, y + 7, 4, 'F');
      drawVectorCheckmark(doc, margin + 7.5, y + 7, 4.5, [255, 255, 255]);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(6, 95, 70); // emerald-900
      doc.text('TERVERIFIKASI SISTEM KEUANGAN', margin + 15, y + 5.8);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(4, 120, 87);
      doc.text(resolvedCompanyName.toUpperCase(), margin + 15, y + 10);
    } else {
      doc.setFillColor(254, 243, 199); // amber-50
      doc.setDrawColor(252, 211, 77); // amber-200
      doc.setLineWidth(0.4);
      doc.roundedRect(margin, y, 78, 14, 2.5, 2.5, 'FD');

      // Warning circle icon + Vector clock
      doc.setFillColor(217, 119, 6);
      doc.circle(margin + 7.5, y + 7, 4, 'F');
      drawVectorClock(doc, margin + 7.5, y + 7, 3.5, [255, 255, 255]);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(146, 64, 14);
      doc.text('MENUNGGU VERIFIKASI PEMBAYARAN', margin + 15, y + 5.8);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(180, 83, 9);
      doc.text(resolvedCompanyName.toUpperCase(), margin + 15, y + 10);
    }

    // Right: Signature & Clean Redaksi Stamp
    const sigX = pageWidth - margin;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(30, 41, 59);
    doc.text(resolvedCompanyName, sigX, y + 2.5, { align: 'right' });

    // Official Stamp Box (Clean Crisp Bordered Seal without polygon distortions)
    const stampW = 50;
    const stampH = 7.5;
    const stampX = sigX - stampW;
    const stampY = y + 4.5;

    if (isPaid) {
      doc.setDrawColor(5, 150, 105);
      doc.setFillColor(255, 255, 255);
      doc.setLineWidth(0.5);
      doc.roundedRect(stampX, stampY, stampW, stampH, 1.2, 1.2, 'FD');

      // Inner subtle border
      doc.setDrawColor(167, 243, 208);
      doc.setLineWidth(0.25);
      doc.roundedRect(stampX + 0.6, stampY + 0.6, stampW - 1.2, stampH - 1.2, 0.8, 0.8, 'D');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(5, 150, 105);
      doc.text('★ LUNAS - VERIFIED ★', stampX + stampW / 2, stampY + 5.1, { align: 'center' });
    } else {
      doc.setDrawColor(217, 119, 6);
      doc.setFillColor(255, 255, 255);
      doc.setLineWidth(0.5);
      doc.roundedRect(stampX, stampY, stampW, stampH, 1.2, 1.2, 'FD');

      // Inner subtle border
      doc.setDrawColor(252, 211, 77);
      doc.setLineWidth(0.25);
      doc.roundedRect(stampX + 0.6, stampY + 0.6, stampW - 1.2, stampH - 1.2, 0.8, 0.8, 'D');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);
      doc.setTextColor(217, 119, 6);
      doc.text('★ BELUM BAYAR - PENDING ★', stampX + stampW / 2, stampY + 5.1, { align: 'center' });
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Tim Keuangan & Redaksi Utama', sigX, y + 15, { align: 'right' });

    // --- 7. SAVE & TRIGGER DOWNLOAD ---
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
