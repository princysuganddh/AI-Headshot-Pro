// Image Compression Worker
// This runs in a background thread to keep the UI smooth

self.onmessage = async (e) => {
  const { file, maxWidth = 1536, maxHeight = 1536, quality = 0.85 } = e.data;

  try {
    // Create an ImageBitmap from the file (this is async and off-main-thread safe)
    const bitmap = await createImageBitmap(file);
    
    let { width, height } = bitmap;

    // Calculate new dimensions
    if (width > maxWidth || height > maxHeight) {
      const ratio = Math.min(maxWidth / width, maxHeight / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    // Use OffscreenCanvas for rendering
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('OffscreenCanvas context failed');
    }

    // Draw the resized image
    ctx.drawImage(bitmap, 0, 0, width, height);

    // Convert to Blob
    const blob = await canvas.convertToBlob({
      type: 'image/jpeg',
      quality
    });

    // Send back the result
    self.postMessage({ success: true, blob });

    // Cleanup
    bitmap.close();
  } catch (error) {
    self.postMessage({ success: false, error: error.message });
  }
};
