export async function uploadToStorage(file: File, _path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // Non-image files (PDF, DOCX, ZIP, etc.) skip canvas processing
    if (!file.type || !file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string || '');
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

        // High resolution limit (1400px max dimension) for crisp rendering on Retina & high-DPI screens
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
          resolve(e.target?.result as string || '');
          return;
        }

        // Fill solid white background so transparent PNGs don't turn black on JPEG export
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);

        // Enable high-quality smoothing algorithms
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        ctx.drawImage(img, 0, 0, width, height);

        // Adaptive compression starting at high quality (0.90) while keeping payload safely under Firestore 1MB limit (< 750KB)
        let quality = 0.90;
        let compressedDataUrl = canvas.toDataURL('image/jpeg', quality);

        while (compressedDataUrl.length > 750000 && quality > 0.55) {
          quality -= 0.08;
          compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        // Fallback scaling if image is extremely dense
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
