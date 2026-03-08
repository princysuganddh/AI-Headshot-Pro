import { ImageState } from '@/lib/types';

export const fileToImageState = async (file: File | Blob): Promise<ImageState> => {
  return {
    url: URL.createObjectURL(file),
    file,
    mimeType: file.type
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
