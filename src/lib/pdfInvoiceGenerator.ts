import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { InvoiceData, SiteCMSConfig } from '../types';

/**
 * Downloads a high-resolution, pixel-perfect PDF invoice that matches the on-screen preview 100%.
 */
export async function downloadInvoiceElementAsPdf(
  element: HTMLElement | null,
  invoiceData: InvoiceData,
  companyName: string = 'CV Faqih Karya Publishing',
  siteCMS?: SiteCMSConfig
): Promise<boolean> {
  try {
    const targetElement = element || document.getElementById('printable-invoice-sheet');
    if (!targetElement) {
      console.error('Invoice printable sheet element not found in DOM');
      return false;
    }

    // Wait for web fonts and images to settle
    try {
      if (document.fonts) {
        await document.fonts.ready;
      }
    } catch {
      // Ignore font ready errors
    }

    // Capture the element using html2canvas
    const canvas = await html2canvas(targetElement, {
      scale: 2.5, // 2.5x high DPI for crisp print quality text and vector borders
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      onclone: (clonedDoc) => {
        const clonedSheet = clonedDoc.getElementById('printable-invoice-sheet');
        if (clonedSheet) {
          clonedSheet.style.width = '794px'; // Standard A4 at 96 DPI
          clonedSheet.style.maxWidth = '794px';
          clonedSheet.style.margin = '0 auto';
          clonedSheet.style.background = '#ffffff';
          clonedSheet.style.padding = '24px 28px';
          clonedSheet.style.boxShadow = 'none';
          clonedSheet.style.borderRadius = '0px';
        }
        // Hide copy buttons in PDF
        const actionButtons = clonedDoc.querySelectorAll('.no-print-pdf, .copy-btn, button');
        actionButtons.forEach((btn) => {
          if (btn.classList.contains('copy-btn') || btn.classList.contains('no-print-pdf') || btn.closest('.no-print')) {
            (btn as HTMLElement).style.display = 'none';
          }
        });
      }
    });

    // Create A4 PDF in portrait mode
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = 210; // A4 width (mm)
    const pageHeight = 297; // A4 height (mm)
    const margin = 8; // 8mm margin
    const usableWidth = pageWidth - margin * 2; // 194mm
    const usableHeight = pageHeight - margin * 2; // 281mm

    // Calculate dimensions maintaining aspect ratio
    const imgWidth = usableWidth;
    let imgHeight = (canvas.height * imgWidth) / canvas.width;

    // If height exceeds 1 single page, slightly scale down so it fits onto 1 page
    if (imgHeight > usableHeight) {
      imgHeight = usableHeight;
    }

    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    const xPos = margin;
    const yPos = margin;

    pdf.addImage(imgData, 'JPEG', xPos, yPos, imgWidth, imgHeight, undefined, 'FAST');

    const safeNumber = (invoiceData.invoiceNumber || 'INV').replace(/[\/\\?%*:|"<>]/g, '-');
    const safeName = (invoiceData.customerName || 'Pelanggan').replace(/\s+/g, '_').replace(/[\/\\?%*:|"<>]/g, '');
    const filename = `Invoice_${safeNumber}_${safeName}.pdf`;

    pdf.save(filename);
    return true;
  } catch (err) {
    console.error('Failed to generate PDF with html2canvas:', err);
    return false;
  }
}
