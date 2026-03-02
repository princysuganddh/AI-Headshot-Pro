import { ImageState } from '@/lib/types';
import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision';

let faceDetector: FaceDetector | null = null;

const initializeFaceDetector = async () => {
  if (faceDetector) return faceDetector;
  
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
  );
  
  faceDetector = await FaceDetector.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
      delegate: "GPU"
    },
    runningMode: "IMAGE"
  });
  
  return faceDetector;
};

const loadImage = (url: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
};

export const validateFaceInImageClient = async (
  image: ImageState
): Promise<{ isValid: boolean; feedback: string }> => {
  try {
    const detector = await initializeFaceDetector();
    const imgElement = await loadImage(image.url);
    
    const detections = detector.detect(imgElement);
    
    if (detections.detections.length === 0) {
      return { isValid: false, feedback: "No face detected. Please upload a clear photo of a face." };
    }
    
    if (detections.detections.length > 1) {
      return { isValid: false, feedback: "Multiple faces detected. Please upload a photo with only one person." };
    }
    
    // Check bounding box size to ensure the face isn't too small
    const face = detections.detections[0];
    const boundingBox = face?.boundingBox;
    if (boundingBox) {
      const faceArea = boundingBox.width * boundingBox.height;
      const imageArea = imgElement.width * imgElement.height;
      const faceRatio = faceArea / imageArea;
      
      if (faceRatio < 0.05) { // Face takes up less than 5% of the image
        return { isValid: false, feedback: "Face is too small in the frame. Please crop closer or use a different photo." };
      }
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
