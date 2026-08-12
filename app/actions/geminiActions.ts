"use server";

import { GoogleGenAI } from '@google/genai';
import { cookies } from 'next/headers';
import { createWriteStream } from 'fs';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import os from 'os';
import { pipeline } from 'stream/promises';
import { Readable } from 'stream';

export const getAi = async (requestedModel?: string) => {
  const cookieStore = await cookies();
  const cookieKey = cookieStore.get('gemini_api_key')?.value;

  // Be more permissive with validation, just check if it's a non-empty string
  const isValid = (k: any) => typeof k === 'string' && k.trim().length > 0;

  // Try all possible environment variables
  // process.env.API_KEY is injected by AI Studio when a paid key is selected
  // process.env.NEXT_PUBLIC_GEMINI_API_KEY is the standard name for the free tier
  const envPaidKey = process.env.API_KEY;
  const envFreeKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || (process.env as any).GEMINI_API_KEY;

  console.log("Checking API keys:", {
    hasCookie: isValid(cookieKey),
    hasEnvPaid: isValid(envPaidKey),
    hasEnvFree: isValid(envFreeKey)
  });

  let apiKey = '';
  let isPaid = false;

  if (isValid(cookieKey)) {
    apiKey = cookieKey!;
    // Default to free tier for user-provided keys to be safe
    isPaid = false;
  } else if (isValid(envPaidKey)) {
    apiKey = envPaidKey!;
    isPaid = true;
  } else if (isValid(envFreeKey)) {
    apiKey = envFreeKey!;
    isPaid = false;
  }

  if (!apiKey) {
    throw new Error('API key not valid');
  }

  const ai = new GoogleGenAI({ apiKey });

  // gemini-3.1-flash-image-preview is only for paid keys or specific whitelisted keys
  // gemini-2.5-flash-image is the standard model for all users
  let imageModel = requestedModel;
  if (!imageModel) {
    imageModel = isPaid ? 'gemini-3.1-flash-image-preview' : 'gemini-2.5-flash-image';
  }

  // Check if model supports advanced config (imageSize)
  // Currently 3.0 Pro and 3.1 Flash support it. 2.5 Flash does not.
  const modelSupportsConfig = imageModel.includes('gemini-3');

  return { ai, imageModel, isPaid, modelSupportsConfig };
};

export async function uploadFileToGemini(file: File, ai: GoogleGenAI) {
  const tempFilePath = join(os.tmpdir(), `${randomUUID()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`);

  // Stream the file to disk to avoid loading it entirely into memory
  // @ts-ignore - Web streams to Node streams
  await pipeline(Readable.fromWeb(file.stream()), createWriteStream(tempFilePath));

  try {
    const uploadResult = await ai.files.upload({
      file: tempFilePath,
      config: {
        mimeType: file.type,
      }
    });
    return uploadResult;
  } finally {
    // Clean up local temp file
    await unlink(tempFilePath).catch(console.error);
  }
}

export async function cleanupGeminiFiles(ai: GoogleGenAI, fileNames: (string | undefined)[]) {
  for (const name of fileNames) {
    if (name) {
      await ai.files.delete({ name }).catch(console.error);
    }
  }
}

export async function generateHeadshotAction(formData: FormData) {
  const prompt = formData.get('prompt') as string;
  const sourceImage = formData.get('sourceImage') as File;
  const referenceImage = formData.get('referenceImage') as File | null;
  const wardrobeImage = formData.get('wardrobeImage') as File | null;
  const aspectRatio = formData.get('aspectRatio') as string || '1:1';
  const imageSize = formData.get('imageSize') as string || '1K';
  const selectedModel = formData.get('selectedModel') as string | undefined;

  const uploadedFiles: (string | undefined)[] = [];

  try {
    let { ai, imageModel, isPaid, modelSupportsConfig } = await getAi(selectedModel);

    const sourceUpload = await uploadFileToGemini(sourceImage, ai);
    uploadedFiles.push(sourceUpload.name);

    const parts: any[] = [
      {
        fileData: {
          fileUri: sourceUpload.uri,
          mimeType: sourceUpload.mimeType,
        },
      },
    ];

    if (referenceImage) {
      const refUpload = await uploadFileToGemini(referenceImage, ai);
      uploadedFiles.push(refUpload.name);
      parts.push({
        fileData: {
          fileUri: refUpload.uri,
          mimeType: refUpload.mimeType,
        },
      });
    }

    if (wardrobeImage) {
      const wardUpload = await uploadFileToGemini(wardrobeImage, ai);
      uploadedFiles.push(wardUpload.name);
      parts.push({
        fileData: {
          fileUri: wardUpload.uri,
          mimeType: wardUpload.mimeType,
        },
      });
    }

    parts.push({ text: prompt });

    const callApi = async (useModel: string, useSupportsConfig: boolean) => {
      const config: any = {
        imageConfig: {
          aspectRatio: aspectRatio,
        }
      };

      if (useSupportsConfig) {
        config.imageConfig.imageSize = imageSize;
      }

      return await ai.models.generateContent({
        model: useModel,
        contents: { parts },
        config
      });
    };

    let response;
    try {
      response = await callApi(imageModel, modelSupportsConfig);
    } catch (error: any) {
      // If 429 and we used 3.1, fallback to 2.5
      const msg = error.message || '';
      const status = error.status || error.code || 0;
      if ((msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') || status === 429) && modelSupportsConfig) {
        console.log("Quota exceeded for 3.1 model, falling back to 2.5 flash...");
        response = await callApi('gemini-2.5-flash-image', false);
      } else {
        throw error;
      }
    }

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
        return {
          base64: part.inlineData.data,
          mimeType: part.inlineData.mimeType
        };
      }
    }

    throw new Error('No image was generated. Please try again.');
  } catch (error: any) {
    const msg = error.message || '';
    const status = error.status || error.code || 0;
    if (msg.includes('API key not valid') || msg.includes('API_KEY_INVALID') || msg.includes('Requested entity was not found')) {
      return { error: 'API_KEY_INVALID' };
    }
    // Handle quota errors (RESOURCE_EXHAUSTED / 429)
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') || status === 429) {
      return { error: 'QUOTA_EXHAUSTED' };
    }
    throw error;
  } finally {
    const { ai } = await getAi().catch(() => ({ ai: null }));
    if (ai) await cleanupGeminiFiles(ai, uploadedFiles);
  }
}

export async function editHeadshotAction(formData: FormData) {
  let prompt = formData.get('prompt') as string;
  const sourceImage = formData.get('sourceImage') as File;
  const maskDataUrl = formData.get('maskDataUrl') as string | null;
  const imageSize = formData.get('imageSize') as string || '1K';
  const selectedModel = formData.get('selectedModel') as string | undefined;

  const uploadedFiles: (string | undefined)[] = [];

  try {
    let { ai, imageModel, isPaid, modelSupportsConfig } = await getAi(selectedModel);

    const sourceUpload = await uploadFileToGemini(sourceImage, ai);
    uploadedFiles.push(sourceUpload.name);

    const parts: any[] = [
      {
        fileData: {
          fileUri: sourceUpload.uri,
          mimeType: sourceUpload.mimeType,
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
        // Prepend instruction to use the mask
        prompt = `Edit the area defined by the provided mask: ${prompt}`;
      }
    }

    parts.push({ text: prompt });

    const callApi = async (useModel: string, useSupportsConfig: boolean) => {
      const config: any = {
        imageConfig: {}
      };

      if (useSupportsConfig) {
        config.imageConfig.imageSize = imageSize;
      }

      return await ai.models.generateContent({
        model: useModel,
        contents: { parts },
        config
      });
    };

    let response;
    try {
      response = await callApi(imageModel, modelSupportsConfig);
    } catch (error: any) {
      const msg = error.message || '';
      const status = error.status || error.code || 0;
      if ((msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') || status === 429) && modelSupportsConfig) {
        console.log("Quota exceeded for 3.1 model during edit, falling back to 2.5 flash...");
        response = await callApi('gemini-2.5-flash-image', false);
      } else {
        throw error;
      }
    }

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
        return {
          base64: part.inlineData.data,
          mimeType: part.inlineData.mimeType
        };
      }
    }

    throw new Error('No image was generated during editing. Please try again.');
  } catch (error: any) {
    const msg = error.message || '';
    const status = error.status || error.code || 0;
    if (msg.includes('API key not valid') || msg.includes('API_KEY_INVALID') || msg.includes('Requested entity was not found')) {
      return { error: 'API_KEY_INVALID' };
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') || status === 429) {
      return { error: 'QUOTA_EXHAUSTED' };
    }
    throw error;
  } finally {
    const { ai } = await getAi().catch(() => ({ ai: null }));
    if (ai) await cleanupGeminiFiles(ai, uploadedFiles);
  }
}

export async function enhancePromptAction(currentPrompt: string) {
  try {
    const { ai } = await getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an expert photographer and AI prompt engineer. Rewrite the following image editing instruction to be more descriptive, detailed, and optimized for photorealistic results. Focus on lighting, texture, and realism. Output ONLY the enhanced prompt text, no explanations. Input: "${currentPrompt}"`,
    });

    return response.text ? response.text.trim() : currentPrompt;
  } catch (error: any) {
    const msg = error.message || '';
    const status = error.status || error.code || 0;
    if (msg.includes('API key not valid') || msg.includes('API_KEY_INVALID') || msg.includes('Requested entity was not found')) {
      return { error: 'API_KEY_INVALID' };
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') || status === 429) {
      return { error: 'QUOTA_EXHAUSTED' };
    }
    throw error;
  }
}

export async function removeBackgroundAction(formData: FormData) {
  const sourceImage = formData.get('sourceImage') as File;
  const selectedModel = formData.get('selectedModel') as string | undefined;
  const uploadedFiles: (string | undefined)[] = [];

  try {
    const { ai, imageModel, isPaid, modelSupportsConfig } = await getAi(selectedModel);
    const prompt = "Remove the background from this image. Make the background pure white. Keep the subject sharp and detailed.";
    const sourceUpload = await uploadFileToGemini(sourceImage, ai);
    uploadedFiles.push(sourceUpload.name);

    const callApi = async (useModel: string, useSupportsConfig: boolean) => {
      const config: any = {
        imageConfig: {}
      };

      if (useSupportsConfig) {
        config.imageConfig.imageSize = '1K';
      }

      return await ai.models.generateContent({
        model: useModel,
        contents: {
          parts: [
            { text: prompt },
            {
              fileData: {
                fileUri: sourceUpload.uri,
                mimeType: sourceUpload.mimeType
              }
            }
          ]
        },
        config
      });
    };

    let result;
    try {
      result = await callApi(imageModel, modelSupportsConfig);
    } catch (error: any) {
      const msg = error.message || '';
      const status = error.status || error.code || 0;
      if ((msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') || status === 429) && modelSupportsConfig) {
        console.log("Quota exceeded for 3.1 model during bg removal, falling back to 2.5 flash...");
        result = await callApi('gemini-2.5-flash-image', false);
      } else {
        throw error;
      }
    }

    for (const part of result.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
        return {
          base64: part.inlineData.data,
          mimeType: part.inlineData.mimeType
        };
      }
    }

    throw new Error('No image was generated during background removal.');
  } catch (error: any) {
    const msg = error.message || '';
    const status = error.status || error.code || 0;
    if (msg.includes('API key not valid') || msg.includes('API_KEY_INVALID') || msg.includes('Requested entity was not found')) {
      return { error: 'API_KEY_INVALID' };
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') || status === 429) {
      return { error: 'QUOTA_EXHAUSTED' };
    }
    throw error;
  } finally {
    const { ai } = await getAi().catch(() => ({ ai: null }));
    if (ai) await cleanupGeminiFiles(ai, uploadedFiles);
  }
}

