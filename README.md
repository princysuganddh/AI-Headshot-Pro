# AI Professional Headshot Generator

A next-generation AI-powered application for creating professional headshots from casual photos. This tool leverages Google's Gemini 2.5 and 3.1 models to transform selfies into high-quality, studio-grade portraits with advanced editing capabilities.

## Key Features

### 📸 Smart Generation
- **Face Analysis:** Automatically validates face visibility and framing before generation using client-side AI.
- **Style Presets:** Choose from curated styles like "Corporate Executive," "Tech Founder," "Creative Studio," and more.
- **Customization:** Fine-tune attire, background, lighting, and expression with granular controls.
- **Reference Images:** Support for style and wardrobe reference images to ensure consistency.
- **Model Selection:** Choose between `Gemini 2.5 Flash` (Free) and `Gemini 3.1 Flash/Pro` (Paid) for varying quality and speed.
- **Intelligent Fallback:** Automatically switches to reliable models if quotas are exceeded or keys are restricted.

### 🎨 AI Command Center
- **Smart Prompts:** AI-driven optimization of user prompts for better results.
- **Magic Eraser (Inpainting):** Precisely target areas to edit or remove using a brush tool.
- **Background Removal:** Automatically remove and replace backgrounds with pure white for a clean, professional look.
- **Auto-Fill:** Automatically generates context-aware content for erased areas if no prompt is provided.

### ⏱️ Iterative Workflow
- **Visual History:** Track every edit in a session with a visual history strip.
- **Time Travel:** Instantly jump back to any previous state in your edit history.
- **Comparison Tools:**
  - **Slider View:** Drag to compare original vs. generated.
  - **Side-by-Side:** View images next to each other.
  - **Hold to Compare:** Press and hold to instantly peek at the original generation.

### ⚡ High-End Finishing & Export
- **4K Upscaling:** Enhance your final image to ultra-high resolution with improved detail and sharpness.
- **Social Export:** Optimized export options for LinkedIn, Instagram, and Twitter/X.
- **Batch Processing:** Process multiple images simultaneously for team or bulk requirements.
- **Webcam Capture:** Take photos directly within the app for instant generation.
- **Multi-language Support:** Fully localized interface in **English** and **Arabic**.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS v4 + Motion (framer-motion)
- **AI Models:**
  - `gemini-2.5-flash-image` (Standard Generation & Editing)
  - `gemini-3.1-flash-image-preview` (High-Quality Generation & Upscaling)
  - `gemini-3-flash-preview` (Prompt Enhancement & Logic)
- **State Management:** React Hooks + Zustand
- **Icons:** Lucide React
- **Localization:** Custom Language Context (English/Arabic)

## Getting Started

1.  **Clone the repository**
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Set up Environment Variables:**
    - Create a `.env.local` file based on `.env.example`.
    - Add your `NEXT_PUBLIC_GEMINI_API_KEY`.
4.  **Run the development server:**
    ```bash
    npm run dev
    ```
5.  **Open [http://localhost:3000](http://localhost:3000)** in your browser.

## Usage Guide

1.  **Upload:** Start by uploading a clear selfie or using the webcam.
2.  **Customize:** Select a style, attire, and background. Use the "Advanced" tab for lighting and expression tweaks.
3.  **Model Selection:** Choose your preferred Gemini model in the "Output Settings".
4.  **Generate:** Click "Generate Headshot" to create your initial result.
5.  **Refine:**
    - Use the **Magic Eraser** to fix specific details.
    - Use **Background Removal** for a clean studio look.
    - Use the **History Strip** to undo/redo changes.
6.  **Finalize:** Click the **Upscale** button (Zap icon) to enhance resolution, then **Export** to download.

## License

MIT
