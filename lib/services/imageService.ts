import { ImageData } from '@/lib/types';

export const fileToImageData = (file: File): Promise<ImageData> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File is not an image'));
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const match = base64String.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      
      if (match) {
        resolve({
          mimeType: match[1],
          data: match[2]
        });
      } else {
        reject(new Error('Failed to parse image data'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

export const downloadImage = (imageData: ImageData, filename: string = `headshot-${Date.now()}.png`) => {
  const link = document.createElement('a');
  link.href = `data:${imageData.mimeType};base64,${imageData.data}`;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
