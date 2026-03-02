import { GoogleGenAI } from '@google/genai';

async function main() {
  try {
    const apiKey = process.env.API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      console.log("No API key found.");
      return;
    }
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: 'Search the web for 2026 web development best practices. 1. Is Canvas toBlob still the best way for client-side image compression, or is WebCodecs / WASM preferred? 2. Is polling still acceptable for background job status in Next.js, or should we use Server-Sent Events (SSE) / WebSockets? Summarize the 2026 consensus.',
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    console.log(response.text);
  } catch (e) {
    console.error(e);
  }
}
main();
