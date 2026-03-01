import { GoogleGenAI, Type } from '@google/genai';
import { ImageData, GeminiPart } from '@/lib/types';

export const generateHeadshotImage = async (
  apiKey: string,
  prompt: string,
  sourceImage: ImageData,
  referenceImage: ImageData | null,
  wardrobeImage: ImageData | null,
  aspectRatio: string = '1:1'
): Promise<ImageData> => {
  const ai = new GoogleGenAI({ apiKey });
  
  const parts: GeminiPart[] = [
    {
      inlineData: {
        data: sourceImage.data,
        mimeType: sourceImage.mimeType,
      },
    },
  ];

  if (referenceImage) {
    parts.push({
      inlineData: {
        data: referenceImage.data,
        mimeType: referenceImage.mimeType,
      },
    });
  }

  if (wardrobeImage) {
    parts.push({
      inlineData: {
        data: wardrobeImage.data,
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
      return {
        data: part.inlineData.data,
        mimeType: part.inlineData.mimeType,
      };
    }
  }

  throw new Error('No image was generated. Please try again.');
};

export const editHeadshotImage = async (
  apiKey: string,
  prompt: string,
  sourceImage: ImageData,
  maskDataUrl?: string
): Promise<ImageData> => {
  const ai = new GoogleGenAI({ apiKey });
  
  const parts: GeminiPart[] = [
    {
      inlineData: {
        data: sourceImage.data,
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
      return {
        data: part.inlineData.data,
        mimeType: part.inlineData.mimeType,
      };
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
  sourceImage: ImageData
): Promise<ImageData> => {
  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = "Remove the background from this image. Make the background pure white. Keep the subject sharp and detailed.";

  const result = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: sourceImage.mimeType,
            data: sourceImage.data
          }
        }
      ]
    }
  });

  for (const part of result.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
      return {
        data: part.inlineData.data,
        mimeType: part.inlineData.mimeType,
      };
    }
  }

  throw new Error('No image was generated during background removal.');
};
