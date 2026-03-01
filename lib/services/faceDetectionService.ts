import * as faceapi from 'face-api.js';
import { ImageData } from '@/lib/types';

// Use a reliable CDN for models to avoid manual file management
const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';

let modelsLoaded = false;

const loadModels = async () => {
  if (modelsLoaded) return;
  try {
    await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL);
    // await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL); // Optional: for more detailed checks
    modelsLoaded = true;
  } catch (error) {
    console.error('Failed to load face-api models:', error);
    throw new Error('Failed to initialize face detection models.');
  }
};

export const validateFaceInImageClient = async (
  image: ImageData
): Promise<{ isValid: boolean; feedback: string }> => {
  try {
    await loadModels();

    // Create an HTMLImageElement from the ImageData
    const img = new Image();
    img.src = `data:${image.mimeType};base64,${image.data}`;
    
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });

    // Detect faces
    const detections = await faceapi.detectAllFaces(img, new faceapi.SsdMobilenetv1Options());

    if (detections.length === 0) {
      return {
        isValid: false,
        feedback: "No face detected. Please upload a clear photo of a person."
      };
    }

    if (detections.length > 1) {
      return {
        isValid: false,
        feedback: "Multiple faces detected. Please upload a photo with a single subject."
      };
    }

    const face = detections[0];
    
    // Check confidence (SSD Mobilenet is quite robust, but let's be safe)
    if (face.score < 0.5) {
      return {
        isValid: false,
        feedback: "Face detection confidence is low. Please ensure the face is clearly visible and well-lit."
      };
    }

    // Check size (face should be reasonably large in the frame)
    const imageArea = img.width * img.height;
    const faceArea = face.box.width * face.box.height;
    const faceRatio = faceArea / imageArea;

    if (faceRatio < 0.01) { // < 1% of image area
      return {
        isValid: false,
        feedback: "The face is too small or far away. Please upload a closer shot."
      };
    }

    return { isValid: true, feedback: "Face detected successfully." };

  } catch (error) {
    console.error('Face validation error:', error);
    // Fallback to true if detection fails technically, to not block the user
    return { 
      isValid: true, 
      feedback: "Face validation skipped due to technical error." 
    };
  }
};
