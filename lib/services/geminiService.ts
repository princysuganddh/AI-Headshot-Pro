import { ImageState } from '@/lib/types';
import { base64ToImageState } from '@/lib/services/imageService';
import {
  generateHeadshotAction,
  editHeadshotAction,
  enhancePromptAction,
  removeBackgroundAction
} from '@/app/actions/geminiActions';

export const generateHeadshotImage = async (
  prompt: string,
  sourceImage: ImageState,
  referenceImage: ImageState | null,
  wardrobeImage: ImageState | null,
  aspectRatio: string = '1:1',
  imageSize: string = '1K',
  selectedModel?: string
): Promise<ImageState> => {
  const formData = new FormData();
  formData.append('prompt', prompt);
  formData.append('sourceImage', sourceImage.file);
  if (referenceImage) formData.append('referenceImage', referenceImage.file);
  if (wardrobeImage) formData.append('wardrobeImage', wardrobeImage.file);
  formData.append('aspectRatio', aspectRatio);
  formData.append('imageSize', imageSize);
  if (selectedModel) formData.append('selectedModel', selectedModel);

  const result = await generateHeadshotAction(formData);

  if ('error' in result) {
    if (result.error === 'API_KEY_INVALID') throw new Error('API key not valid');
    if (result.error === 'QUOTA_EXHAUSTED') throw new Error('QUOTA_EXHAUSTED');
    if (result.error === 'MODEL_NOT_FOUND') throw new Error('MODEL_NOT_FOUND');
  }

  // @ts-ignore
  return base64ToImageState(result.base64, result.mimeType, `generated-${Date.now()}.png`);
};

export const editHeadshotImage = async (
  prompt: string,
  sourceImage: ImageState,
  maskDataUrl?: string,
  imageSize: string = '1K',
  selectedModel?: string
): Promise<ImageState> => {
  const formData = new FormData();
  formData.append('prompt', prompt);
  formData.append('sourceImage', sourceImage.file);
  if (maskDataUrl) formData.append('maskDataUrl', maskDataUrl);
  formData.append('imageSize', imageSize);
  if (selectedModel) formData.append('selectedModel', selectedModel);

  const result = await editHeadshotAction(formData);

  if ('error' in result) {
    if (result.error === 'API_KEY_INVALID') throw new Error('API key not valid');
    if (result.error === 'QUOTA_EXHAUSTED') throw new Error('QUOTA_EXHAUSTED');
    if (result.error === 'MODEL_NOT_FOUND') throw new Error('MODEL_NOT_FOUND');
  }

  // @ts-ignore
  return base64ToImageState(result.base64, result.mimeType, `edited-${Date.now()}.png`);
};

export const enhancePromptText = async (
  currentPrompt: string
): Promise<string> => {
  const result = await enhancePromptAction(currentPrompt);

  if (typeof result === 'object' && result !== null && 'error' in result) {
    if (result.error === 'API_KEY_INVALID') throw new Error('API key not valid');
    if (result.error === 'QUOTA_EXHAUSTED') throw new Error('QUOTA_EXHAUSTED');
    if (result.error === 'MODEL_NOT_FOUND') throw new Error('MODEL_NOT_FOUND');
  }

  return result as string;
};

export const removeBackgroundImage = async (
  sourceImage: ImageState,
  selectedModel?: string
): Promise<ImageState> => {
  const formData = new FormData();
  formData.append('sourceImage', sourceImage.file);
  if (selectedModel) formData.append('selectedModel', selectedModel);

  const result = await removeBackgroundAction(formData);

  if ('error' in result) {
    if (result.error === 'API_KEY_INVALID') throw new Error('API key not valid');
    if (result.error === 'QUOTA_EXHAUSTED') throw new Error('QUOTA_EXHAUSTED');
    if (result.error === 'MODEL_NOT_FOUND') throw new Error('MODEL_NOT_FOUND');
  }

  // @ts-ignore
  return base64ToImageState(result.base64, result.mimeType, `nobg-${Date.now()}.png`);
};
