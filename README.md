# AI Professional Headshot Generator

A next-generation AI-powered application for creating professional headshots from casual photos. This tool leverages Google's Gemini 2.5 and 3.1 models to transform selfies into high-quality, studio-grade portraits with advanced editing capabilities.

## Key Features

### 📸 Smart Generation
- **Face Analysis:** Automatically validates face visibility and framing before generation.
- **Style Presets:** Choose from curated styles like "Corporate Executive," "Tech Founder," "Creative Studio," and more.
- **Customization:** Fine-tune attire, background, lighting, and expression with granular controls.

### 🎨 AI Command Center
- **Smart Prompts:** Context-aware suggestions for quick edits (e.g., "Change outfit," "Office Background").
- **Magic Eraser (Inpainting):** Precisely target areas to edit or remove using a brush tool.
- **Auto-Fill:** Automatically generates context-aware content for erased areas if no prompt is provided.

### ⏱️ Iterative Workflow
- **Visual History:** Track every edit in a session with a visual history strip.
- **Time Travel:** Instantly jump back to any previous state in your edit history.
- **Comparison Tools:**
  - **Slider View:** Drag to compare original vs. generated.
  - **Side-by-Side:** View images next to each other.
  - **Hold to Compare:** Press and hold to instantly peek at the original generation.

### ⚡ High-End Finishing
- **4K Upscaling:** Enhance your final image to ultra-high resolution using the `gemini-3.1-flash-image-preview` model.
- **Social Export:** Optimized export options for LinkedIn, Instagram, and Twitter/X.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS v4 + Motion (framer-motion)
- **AI Models:**
  - `gemini-2.5-flash-image` (Generation & Editing)
  - `gemini-3.1-flash-image-preview` (High-Quality Upscaling)
  - `gemini-3-flash-preview` (Prompt Enhancement & Logic)
- **State Management:** React Hooks
- **Icons:** Lucide React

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
3.  **Generate:** Click "Generate Headshot" to create your initial result.
4.  **Refine:**
    - Use the **Magic Eraser** to fix specific details.
    - Use **Smart Prompts** for quick style changes.
    - Use the **History Strip** to undo/redo changes.
5.  **Finalize:** Click the **Upscale** button (Zap icon) to enhance resolution, then **Export** to download.

## License

MIT
