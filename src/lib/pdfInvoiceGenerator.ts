import jsPDF from 'jspdf';
import { toPng, toJpeg } from 'html-to-image';
import { InvoiceData, SiteCMSConfig } from '../types';

/**
 * Converts an image URL to a clean Base64 Data URL safely.
 * Returns null if blocked by CORS.
 */
async function toDataURLSafely(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('data:')) return url;

  try {
    const response = await fetch(url, { mode: 'cors' });
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png'));
          } else {
            resolve(null);
          }
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }
}

/**
 * Downloads a high-resolution, pixel-perfect PDF invoice matching the preview layout 100%.
 * Captures the exact DOM structure (with custom fonts, badges, QRIS, and vector icons)
 * onto a single clean A4 PDF document.
 */
export async function downloadInvoiceElementAsPdf(
  element: HTMLElement | null,
  invoiceData: InvoiceData,
  _companyName: string = 'CV Faqih Karya Publishing',
  _siteCMS?: SiteCMSConfig
): Promise<boolean> {
  const targetElement = element || document.getElementById('printable-invoice-sheet');
  if (!targetElement) {
    console.error('Invoice printable sheet element not found in DOM');
    return false;
  }

  // Pre-load all image sources into base64 to avoid canvas tainting/CORS issues
  const imgElements = Array.from(targetElement.querySelectorAll('img'));
  const originalSources: { img: HTMLImageElement; originalSrc: string }[] = [];

  for (const img of imgElements) {
    if (img.src && !img.src.startsWith('data:')) {
      originalSources.push({ img, originalSrc: img.src });
      try {
        const base64 = await toDataURLSafely(img.src);
        if (base64) {
          img.src = base64;
        }
      } catch {
        // Continue
      }
    }
  }

  try {
    if (document.fonts) {
      await document.fonts.ready;
    }

    // Capture using html-to-image
    let dataUrl: string;
    try {
      dataUrl = await toPng(targetElement, {
        quality: 0.98,
        pixelRatio: 2.5,
        backgroundColor: '#ffffff',
        filter: (node: HTMLElement) => {
          if (!node || !node.classList) return true;
          if (
            node.classList.contains('no-print-pdf') ||
            node.classList.contains('copy-btn') ||
            node.classList.contains('no-print')
          ) {
            return false;
          }
          return true;
        },
      });
    } catch (pngErr) {
      console.warn('toPng failed, trying toJpeg fallback...', pngErr);
      dataUrl = await toJpeg(targetElement, {
        quality: 0.96,
        pixelRatio: 2.5,
        backgroundColor: '#ffffff',
        filter: (node: HTMLElement) => {
          if (!node || !node.classList) return true;
          if (
            node.classList.contains('no-print-pdf') ||
            node.classList.contains('copy-btn') ||
            node.classList.contains('no-print')
          ) {
            return false;
          }
          return true;
        },
      });
    }

    // Load dimensions of captured image to scale precisely onto A4 sheet
    const capturedImg = new Image();
    capturedImg.src = dataUrl;
    await new Promise<void>((resolve, reject) => {
      capturedImg.onload = () => resolve();
      capturedImg.onerror = () => reject(new Error('Gagal memuat visual invoice'));
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 8;
    const usableWidth = pageWidth - margin * 2; // 194 mm
    const usableHeight = pageHeight - margin * 2; // 281 mm

    let imgWidth = usableWidth;
    let imgHeight = (capturedImg.height * imgWidth) / capturedImg.width;

    let xPos = margin;
    let yPos = margin;

    // Constrain within 1 single A4 page
    if (imgHeight > usableHeight) {
      const scale = usableHeight / imgHeight;
      imgHeight = usableHeight;
      imgWidth = imgWidth * scale;
      xPos = (pageWidth - imgWidth) / 2;
    }

    pdf.addImage(dataUrl, 'PNG', xPos, yPos, imgWidth, imgHeight, undefined, 'FAST');

    const safeNumber = (invoiceData.invoiceNumber || 'INV').replace(/[\/\\?%*:|"<>]/g, '-');
    const safeName = (invoiceData.customerName || 'Pelanggan').replace(/\s+/g, '_').replace(/[\/\\?%*:|"<>]/g, '');
    const filename = `Invoice_${safeNumber}_${safeName}.pdf`;

    pdf.save(filename);
    return true;
  } catch (err) {
    console.error('PDF Generation Error:', err);
    return false;
  } finally {
    // Restore original image sources
    for (const item of originalSources) {
      item.img.src = item.originalSrc;
    }
  }
}
