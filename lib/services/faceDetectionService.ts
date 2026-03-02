import { ImageState } from '@/lib/types';
import { validateFaceAction } from '@/app/actions/geminiActions';

export const validateFaceInImageClient = async (
  image: ImageState
): Promise<{ isValid: boolean; feedback: string }> => {
  try {
    const formData = new FormData();
    formData.append('sourceImage', image.file);
    return await validateFaceAction(formData);
  } catch (error) {
    console.error('Face validation error:', error);
    // Fallback to true if detection fails technically, to not block the user
    return { 
      isValid: true, 
      feedback: "Face validation skipped due to technical error." 
    };
  }
};
