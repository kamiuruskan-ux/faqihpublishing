export interface UploadResultWithRetention {
  url: string;
  fileName: string;
  uploadedAt: string;
  expiresAt: string;
  retentionDays: number;
}

export async function uploadFileWithRetention(
  file: File,
  category: string = 'statements'
): Promise<UploadResultWithRetention> {
  const uploadedAt = new Date().toISOString();
  // 3 months (90 days) retention
  const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();

  // First convert file to DataURL / base64
  const dataUrl = await readFileAsDataUrl(file);

  try {
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: file.name,
        fileData: dataUrl,
        category
      })
    });

    if (res.ok) {
      const data = await res.json();
      return {
        url: data.url || dataUrl,
        fileName: data.fileName || file.name,
        uploadedAt: data.uploadedAt || uploadedAt,
        expiresAt: data.expiresAt || expiresAt,
        retentionDays: data.retentionDays || 90
      };
    }
  } catch (e) {
    console.warn('Storage retention upload warning, falling back to dataUrl:', e);
  }

  return {
    url: dataUrl,
    fileName: file.name,
    uploadedAt,
    expiresAt,
    retentionDays: 90
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    // Non-image files (PDF, DOCX, ZIP, etc.) skip canvas processing
    if (!file.type || !file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => resolve((e.target?.result as string) || '');
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        const maxDim = 1400;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve((e.target?.result as string) || '');
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.90;
        let compressedDataUrl = canvas.toDataURL('image/jpeg', quality);

        while (compressedDataUrl.length > 750000 && quality > 0.55) {
          quality -= 0.08;
          compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        if (compressedDataUrl.length > 750000) {
          const scale = 0.75;
          const w2 = Math.round(width * scale);
          const h2 = Math.round(height * scale);
          const canvas2 = document.createElement('canvas');
          canvas2.width = w2;
          canvas2.height = h2;
          const ctx2 = canvas2.getContext('2d');
          if (ctx2) {
            ctx2.fillStyle = '#FFFFFF';
            ctx2.fillRect(0, 0, w2, h2);
            ctx2.imageSmoothingEnabled = true;
            ctx2.imageSmoothingQuality = 'high';
            ctx2.drawImage(canvas, 0, 0, w2, h2);
            compressedDataUrl = canvas2.toDataURL('image/jpeg', 0.82);
          }
        }

        resolve(compressedDataUrl);
      };

      img.onerror = () => {
        if (typeof e.target?.result === 'string') {
          resolve(e.target.result);
        } else {
          reject(new Error('Failed to read file'));
        }
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

export async function uploadToStorage(file: File, path: string): Promise<string> {
  const category = path.split('/')[0] || 'uploads';
  const result = await uploadFileWithRetention(file, category);
  return result.url;
}
