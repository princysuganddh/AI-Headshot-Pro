"use server";

import { GoogleGenAI } from '@google/genai';

const getAi = () => new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

async function fileToBase64(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return buffer.toString('base64');
}

export async function generateHeadshotAction(formData: FormData) {
  const prompt = formData.get('prompt') as string;
  const sourceImage = formData.get('sourceImage') as File;
  const referenceImage = formData.get('referenceImage') as File | null;
  const wardrobeImage = formData.get('wardrobeImage') as File | null;
  const aspectRatio = formData.get('aspectRatio') as string || '1:1';

  const ai = getAi();
  
  const sourceBase64 = await fileToBase64(sourceImage);
  const parts: any[] = [
    {
      inlineData: {
        data: sourceBase64,
        mimeType: sourceImage.type,
      },
    },
  ];

  if (referenceImage) {
    const refBase64 = await fileToBase64(referenceImage);
    parts.push({
      inlineData: {
        data: refBase64,
        mimeType: referenceImage.type,
      },
    });
  }

  if (wardrobeImage) {
    const wardBase64 = await fileToBase64(wardrobeImage);
    parts.push({
      inlineData: {
        data: wardBase64,
        mimeType: wardrobeImage.type,
      },
    });
  }

  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio,
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
      return {
        base64: part.inlineData.data,
        mimeType: part.inlineData.mimeType
      };
    }
  }

  throw new Error('No image was generated. Please try again.');
}

export async function editHeadshotAction(formData: FormData) {
  const prompt = formData.get('prompt') as string;
  const sourceImage = formData.get('sourceImage') as File;
  const maskDataUrl = formData.get('maskDataUrl') as string | null;

  const ai = getAi();
  
  const sourceBase64 = await fileToBase64(sourceImage);
  const parts: any[] = [
    {
      inlineData: {
        data: sourceBase64,
        mimeType: sourceImage.type,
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
    contents: { parts },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
      return {
        base64: part.inlineData.data,
        mimeType: part.inlineData.mimeType
      };
    }
  }

  throw new Error('No image was generated during editing. Please try again.');
}

export async function enhancePromptAction(currentPrompt: string) {
  const ai = getAi();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are an expert photographer and AI prompt engineer. Rewrite the following image editing instruction to be more descriptive, detailed, and optimized for photorealistic results. Focus on lighting, texture, and realism. Output ONLY the enhanced prompt text, no explanations. Input: "${currentPrompt}"`,
  });
  
  return response.text ? response.text.trim() : currentPrompt;
}

export async function removeBackgroundAction(formData: FormData) {
  const sourceImage = formData.get('sourceImage') as File;
  const ai = getAi();
  
  const prompt = "Remove the background from this image. Make the background pure white. Keep the subject sharp and detailed.";
  const sourceBase64 = await fileToBase64(sourceImage);

  const result = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: sourceImage.type,
            data: sourceBase64
          }
        }
      ]
    }
  });

  for (const part of result.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
      return {
        base64: part.inlineData.data,
        mimeType: part.inlineData.mimeType
      };
    }
  }

  throw new Error('No image was generated during background removal.');
}

export async function validateFaceAction(formData: FormData) {
  const sourceImage = formData.get('sourceImage') as File;
  const ai = getAi();
  
  const sourceBase64 = await fileToBase64(sourceImage);

  const prompt = `Analyze this image and determine if it contains exactly one clear human face suitable for a professional headshot.
  Rules:
  1. If there are NO faces, isValid is false.
  2. If there are MULTIPLE faces, isValid is false.
  3. If the face is too small, blurry, or heavily obscured, isValid is false.
  4. Otherwise, isValid is true.
  
  Respond ONLY with a valid JSON object in this exact format:
  {
    "isValid": boolean,
    "feedback": "A short, helpful message explaining why it's invalid, or 'Face detected successfully.' if valid."
  }`;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: sourceImage.type,
              data: sourceBase64
            }
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = result.text || "{}";
    const parsed = JSON.parse(text);
    return {
      isValid: !!parsed.isValid,
      feedback: parsed.feedback || (parsed.isValid ? "Face detected successfully." : "Invalid face detected.")
    };
  } catch (error) {
    console.error("Face validation error:", error);
    // Fallback to true if detection fails technically, to not block the user
    return { 
      isValid: true, 
      feedback: "Face validation skipped due to technical error." 
    };
  }
}
