import { ImageState } from '@/lib/types';

export const compressImage = async (file: File | Blob, maxWidth = 1536, maxHeight = 1536, quality = 0.85): Promise<File> => {
  // Check if OffscreenCanvas is supported (modern browsers)
  if (typeof OffscreenCanvas === 'undefined') {
    // Fallback to main thread canvas if not supported
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas context failed'));
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          if (!blob) return reject(new Error('Blob creation failed'));
          const newFile = new File([blob], file instanceof File ? file.name : 'image.jpg', {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          resolve(newFile);
        }, 'image/jpeg', quality);
      };
      img.onerror = reject;
    });
  }

  // Use the Web Worker for off-main-thread compression
  return new Promise((resolve, reject) => {
    const worker = new Worker('/compression.worker.js');

    worker.onmessage = (e) => {
      const { success, blob, error } = e.data;
      if (success && blob) {
        const newFile = new File([blob], file instanceof File ? file.name : 'image.jpg', {
          type: 'image/jpeg',
          lastModified: Date.now(),
        });
        resolve(newFile);
      } else {
        reject(new Error(error || 'Worker compression failed'));
      }
      worker.terminate();
    };

    worker.onerror = (err) => {
      reject(err);
      worker.terminate();
    };

    worker.postMessage({ file, maxWidth, maxHeight, quality });
  });
};

export const fileToImageState = async (file: File | Blob): Promise<ImageState> => {
  // Compress the image before storing it in state to save massive bandwidth on upload
  const compressedFile = await compressImage(file);
  return {
    url: URL.createObjectURL(compressedFile),
    file: compressedFile,
    mimeType: compressedFile.type
  };
};

export const fileToBase64 = (file: File | Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const match = base64String.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (match) {
        resolve(match[2]);
      } else {
        reject(new Error('Failed to parse image data'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

export const base64ToImageState = (base64: string, mimeType: string, filename: string = 'image.png'): ImageState => {
  const byteCharacters = atob(base64);
  const byteArrays = [];
  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }
  const file = new File(byteArrays, filename, { type: mimeType });
  return {
    url: URL.createObjectURL(file),
    file,
    mimeType
  };
};

export const downloadImage = (imageState: ImageState, filename: string = `headshot-${Date.now()}.png`) => {
  const link = document.createElement('a');
  link.href = imageState.url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
