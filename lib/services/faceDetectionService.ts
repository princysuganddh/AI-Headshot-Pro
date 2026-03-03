import { ImageState } from '@/lib/types';
import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision';

let faceDetector: FaceDetector | null = null;

const runWithSuppressedLogging = async <T>(fn: () => Promise<T> | T): Promise<T> => {
  const originalConsoleInfo = console.info;
  const originalConsoleLog = console.log;
  const originalConsoleWarn = console.warn;
  const originalConsoleError = console.error;
  const originalConsoleDebug = console.debug;

  const shouldSuppress = (...args: any[]) => {
    const logString = args.map(arg => String(arg)).join(' ');
    return (
      logString.includes('TensorFlow Lite XNNPACK delegate') || 
      logString.includes('Created TensorFlow Lite XNNPACK delegate') ||
      logString.includes('OpenGL error checking is disabled') ||
      logString.includes('Feedback manager requires a model') ||
      logString.includes('Graph successfully started running') ||
      logString.includes('gl_context') ||
      logString.includes('GL version')
    );
  };

  const wrap = (original: any) => (...args: any[]) => {
    if (shouldSuppress(...args)) return;
    original(...args);
  };

  console.info = wrap(originalConsoleInfo);
  console.log = wrap(originalConsoleLog);
  console.warn = wrap(originalConsoleWarn);
  console.error = wrap(originalConsoleError);
  console.debug = wrap(originalConsoleDebug);

  try {
    return await fn();
  } finally {
    console.info = originalConsoleInfo;
    console.log = originalConsoleLog;
    console.warn = originalConsoleWarn;
    console.error = originalConsoleError;
    console.debug = originalConsoleDebug;
  }
};

const initializeFaceDetector = async () => {
  if (faceDetector) return faceDetector;
  
  return await runWithSuppressedLogging(async () => {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );
    
    faceDetector = await FaceDetector.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
        delegate: "CPU"
      },
      runningMode: "IMAGE"
    });
    return faceDetector;
  });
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
    
    // Wrap the detection call as well, as it might trigger runtime logs
    const detections = await runWithSuppressedLogging(() => detector.detect(imgElement));
    
    if (detections.detections.length === 0) {
      return { isValid: false, feedback: "No face detected. Please upload a clear photo of a face." };
    }
    
    // Check bounding box size to ensure at least one face isn't too small
    let hasLargeEnoughFace = false;
    for (const face of detections.detections) {
      const boundingBox = face?.boundingBox;
      if (boundingBox) {
        const faceArea = boundingBox.width * boundingBox.height;
        const imageArea = imgElement.width * imgElement.height;
        const faceRatio = faceArea / imageArea;
        
        if (faceRatio >= 0.05) { // Face takes up at least 5% of the image
          hasLargeEnoughFace = true;
          break;
        }
      }
    }

    if (!hasLargeEnoughFace) {
      return { isValid: false, feedback: "Faces are too small in the frame. Please crop closer or use a different photo." };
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
