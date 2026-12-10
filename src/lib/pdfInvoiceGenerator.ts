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
 * Captures the printable invoice sheet inside a clean, unconstrained offscreen A4 sandbox
 * and returns a high-resolution PNG/JPEG Data URL.
 */
export async function captureInvoiceElementToDataUrl(
  element: HTMLElement | null
): Promise<string | null> {
  const targetElement = element || document.getElementById('printable-invoice-sheet');
  if (!targetElement) {
    console.error('Invoice printable sheet element not found in DOM');
    return null;
  }

  // 1. Create a dedicated off-screen sandbox container with fixed A4 width (794px)
  const sandbox = document.createElement('div');
  sandbox.style.position = 'fixed';
  sandbox.style.left = '-9999px';
  sandbox.style.top = '0';
  sandbox.style.width = '794px';
  sandbox.style.minWidth = '794px';
  sandbox.style.maxWidth = '794px';
  sandbox.style.background = '#ffffff';
  sandbox.style.zIndex = '-99999';
  sandbox.style.overflow = 'visible';

  // 2. Clone the printable invoice sheet
  const clonedSheet = targetElement.cloneNode(true) as HTMLElement;
  clonedSheet.style.width = '794px';
  clonedSheet.style.minWidth = '794px';
  clonedSheet.style.maxWidth = '794px';
  clonedSheet.style.height = 'auto';
  clonedSheet.style.minHeight = 'auto';
  clonedSheet.style.maxHeight = 'none';
  clonedSheet.style.overflow = 'visible';
  clonedSheet.style.padding = '22px 28px';
  clonedSheet.style.margin = '0';
  clonedSheet.style.boxSizing = 'border-box';
  clonedSheet.style.background = '#ffffff';
  clonedSheet.style.borderRadius = '0';
  clonedSheet.style.boxShadow = 'none';

  // Hide interactive buttons, copy buttons, or no-print helpers inside the clone
  const elementsToHide = clonedSheet.querySelectorAll('.no-print, .no-print-pdf, .copy-btn, button');
  elementsToHide.forEach((el) => {
    (el as HTMLElement).style.display = 'none';
  });

  sandbox.appendChild(clonedSheet);
  document.body.appendChild(sandbox);

  // 3. Pre-load all image sources into base64 inside the clone to avoid canvas tainting
  const imgElements = Array.from(clonedSheet.querySelectorAll('img'));
  for (const img of imgElements) {
    if (img.src && !img.src.startsWith('data:')) {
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

    const captureWidth = 794;
    const captureHeight = clonedSheet.scrollHeight || clonedSheet.offsetHeight || 1123;

    try {
      return await toPng(clonedSheet, {
        quality: 0.98,
        pixelRatio: 2.5,
        width: captureWidth,
        height: captureHeight,
        backgroundColor: '#ffffff',
        style: {
          overflow: 'visible',
          maxHeight: 'none',
          height: 'auto',
        },
      });
    } catch (pngErr) {
      console.warn('toPng fallback to toJpeg...', pngErr);
      return await toJpeg(clonedSheet, {
        quality: 0.96,
        pixelRatio: 2.5,
        width: captureWidth,
        height: captureHeight,
        backgroundColor: '#ffffff',
        style: {
          overflow: 'visible',
          maxHeight: 'none',
          height: 'auto',
        },
      });
    }
  } catch (err) {
    console.error('Invoice Capture Error:', err);
    return null;
  } finally {
    if (sandbox.parentNode) {
      sandbox.parentNode.removeChild(sandbox);
    }
  }
}

/**
 * Downloads a high-resolution PNG image of the invoice matching the preview layout 100%.
 */
export async function downloadInvoiceElementAsImage(
  element: HTMLElement | null,
  invoiceData: InvoiceData
): Promise<boolean> {
  try {
    const dataUrl = await captureInvoiceElementToDataUrl(element);
    if (!dataUrl) return false;

    const safeNumber = (invoiceData.invoiceNumber || 'INV').replace(/[\/\\?%*:|"<>]/g, '-');
    const safeName = (invoiceData.customerName || 'Pelanggan').replace(/\s+/g, '_').replace(/[\/\\?%*:|"<>]/g, '');
    const ext = dataUrl.startsWith('data:image/jpeg') ? 'jpg' : 'png';
    const filename = `Invoice_${safeNumber}_${safeName}.${ext}`;

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch (err) {
    console.error('Image Generation Error:', err);
    return false;
  }
}

/**
 * Downloads a high-resolution, pixel-perfect PDF invoice matching the preview layout 100%.
 * Creates a clean, unconstrained offscreen DOM sandbox to ensure ZERO scrollbars,
 * ZERO clipping, and complete capture of all headers, QRIS, bank cards, and verification stamps.
 */
export async function downloadInvoiceElementAsPdf(
  element: HTMLElement | null,
  invoiceData: InvoiceData,
  _companyName: string = 'CV Faqih Karya Publishing',
  _siteCMS?: SiteCMSConfig
): Promise<boolean> {
  try {
    const dataUrl = await captureInvoiceElementToDataUrl(element);
    if (!dataUrl) return false;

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
    const margin = 7; // 7mm margin
    const usableWidth = pageWidth - margin * 2; // 196mm
    const usableHeight = pageHeight - margin * 2; // 283mm

    let imgWidth = usableWidth;
    let imgHeight = (capturedImg.height * imgWidth) / capturedImg.width;

    let xPos = margin;
    let yPos = margin;

    if (imgHeight > usableHeight) {
      const scale = usableHeight / imgHeight;
      imgHeight = usableHeight;
      imgWidth = imgWidth * scale;
      xPos = (pageWidth - imgWidth) / 2;
      yPos = margin;
    } else {
      xPos = (pageWidth - imgWidth) / 2;
      yPos = margin;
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
  }
}
