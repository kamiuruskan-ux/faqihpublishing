import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { InvoiceData } from '../types';

/**
 * Downloads a DOM element (the invoice printable sheet) as a genuine high-quality PDF.
 */
export async function downloadInvoiceElementAsPdf(
  element: HTMLElement,
  invoiceData: InvoiceData,
  companyName: string = 'CV Faqih Karya Publishing'
): Promise<boolean> {
  try {
    // Generate high resolution canvas from element
    const canvas = await html2canvas(element, {
      scale: 2.5,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 1024
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = 210; // A4 width in mm
    const pdfHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pdfHeight;

    while (heightLeft >= 10) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;
    }

    const safeNumber = (invoiceData.invoiceNumber || 'INV').replace(/[\/\\?%*:|"<>]/g, '-');
    const safeName = (invoiceData.customerName || 'Pelanggan').replace(/\s+/g, '_').replace(/[\/\\?%*:|"<>]/g, '');
    const finalFilename = `Invoice_${safeNumber}_${safeName}.pdf`;

    pdf.save(finalFilename);
    return true;
  } catch (err) {
    console.error('Failed to generate PDF invoice:', err);
    return false;
  }
}
