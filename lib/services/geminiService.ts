import { GoogleGenAI, Type } from '@google/genai';
import { ImageState, GeminiPart } from '@/lib/types';
import { fileToBase64, base64ToImageState } from '@/lib/services/imageService';

export const generateHeadshotImage = async (
  apiKey: string,
  prompt: string,
  sourceImage: ImageState,
  referenceImage: ImageState | null,
  wardrobeImage: ImageState | null,
  aspectRatio: string = '1:1'
): Promise<ImageState> => {
  const ai = new GoogleGenAI({ apiKey });
  
  const sourceBase64 = await fileToBase64(sourceImage.file);
  const parts: GeminiPart[] = [
    {
      inlineData: {
        data: sourceBase64,
        mimeType: sourceImage.mimeType,
      },
    },
  ];

  if (referenceImage) {
    const refBase64 = await fileToBase64(referenceImage.file);
    parts.push({
      inlineData: {
        data: refBase64,
        mimeType: referenceImage.mimeType,
      },
    });
  }

  if (wardrobeImage) {
    const wardBase64 = await fileToBase64(wardrobeImage.file);
    parts.push({
      inlineData: {
        data: wardBase64,
        mimeType: wardrobeImage.mimeType,
      },
    });
  }

  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts,
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio,
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
      return base64ToImageState(part.inlineData.data, part.inlineData.mimeType, `generated-${Date.now()}.png`);
    }
  }

  throw new Error('No image was generated. Please try again.');
};

export const editHeadshotImage = async (
  apiKey: string,
  prompt: string,
  sourceImage: ImageState,
  maskDataUrl?: string
): Promise<ImageState> => {
  const ai = new GoogleGenAI({ apiKey });
  
  const sourceBase64 = await fileToBase64(sourceImage.file);
  const parts: GeminiPart[] = [
    {
      inlineData: {
        data: sourceBase64,
        mimeType: sourceImage.mimeType,
      },
    },
  ];

  if (maskDataUrl) {
    const maskMatch = maskDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (maskMatch) {
      parts.push({
        inlineData: {
          data: maskMatch[2],
          mimeType: maskMatch[1],
        },
      });
    }
  }

  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts,
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
      return base64ToImageState(part.inlineData.data, part.inlineData.mimeType, `edited-${Date.now()}.png`);
    }
  }

  throw new Error('No image was generated during editing. Please try again.');
};



export const enhancePromptText = async (
  apiKey: string,
  currentPrompt: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are an expert photographer and AI prompt engineer. Rewrite the following image editing instruction to be more descriptive, detailed, and optimized for photorealistic results. Focus on lighting, texture, and realism. Output ONLY the enhanced prompt text, no explanations. Input: "${currentPrompt}"`,
  });
  
  return response.text ? response.text.trim() : currentPrompt;
};

export const removeBackgroundImage = async (
  apiKey: string,
  sourceImage: ImageState
): Promise<ImageState> => {
  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = "Remove the background from this image. Make the background pure white. Keep the subject sharp and detailed.";
  const sourceBase64 = await fileToBase64(sourceImage.file);

  const result = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: sourceImage.mimeType,
            data: sourceBase64
          }
        }
      ]
    }
  });

  for (const part of result.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
      return base64ToImageState(part.inlineData.data, part.inlineData.mimeType, `nobg-${Date.now()}.png`);
    }
  }

  throw new Error('No image was generated during background removal.');
};
