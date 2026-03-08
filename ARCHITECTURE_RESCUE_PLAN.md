# Architecture Rescue & Scaling Plan

This document outlines the step-by-step plan to transform the AI Headshot Studio from a fragile, memory-heavy prototype into a robust, production-ready enterprise application.

## 🛑 Core Engineering Rules (STRICTLY ENFORCED)

Before writing a single line of code, the following rules must be acknowledged and adhered to:

### 1. The 500-Line Limit
- **No file may exceed 500 lines.** 
- If a file approaches this limit, it MUST be refactored immediately.
- **How to fix:** Extract sub-components, move logic to custom hooks, or extract business logic into pure `.ts` service files.

### 2. Single Responsibility Principle (SRP)
- **Each file does ONE thing well.**
- **UI Components** (`.tsx`): Only handle rendering and user interactions.
- **Hooks** (`use*.ts`): Only handle React state and lifecycle.
- **Services** (`*Service.ts`): Only handle pure business logic, data formatting, or API fetching.
- **Server Actions/Routes**: Only act as a bridge. Validate input, call a service, return a response. Do NOT mix UI rendering and complex API logic.

### 3. Strict Typing & Validation
- **Zero `any` Types**: TypeScript must be strictly enforced.
- **Zod for Everything**: Use Zod to validate all incoming data (form submissions, API payloads, Server Action inputs, Environment Variables).

### 4. "Thin" Server Actions
- Server Actions are difficult to unit test. They should act only as a bridge.
- **DO:** Use Server Actions to validate input with Zod, call a service function, and return a standardized success/error response.
- **DON'T:** Write 200 lines of database queries and third-party API calls directly inside the Server Action. Extract that into a `services/` file.

---

## 🚀 Execution Phases

### Phase 1: The Base64 Memory Purge (State Optimization)
**The Problem:** Storing massive Base64 strings in Zustand state causes severe memory leaks and UI stuttering.
**The Solution:**
1. Refactor `types/customization.ts` and `store/useCustomizationStore.ts` to store `File` or `Blob` objects instead of Base64 strings.
2. Use `URL.createObjectURL()` to generate temporary, memory-efficient URLs for rendering `<Image src={...} />`.
3. Ensure proper cleanup (`URL.revokeObjectURL()`) when images are removed or replaced to prevent memory leaks.

### Phase 2: Server-Side Migration (Security & Stability)
**The Problem:** Gemini API calls and heavy Face Detection logic are running on the client, exposing API keys and downloading massive ML models to the user's browser.
**The Solution:**
1. **Move AI Generation:** Create a Next.js API Route (`app/api/generate/route.ts`) or Server Action to handle all `@google/genai` interactions. The client should only send the prompt and the image file (via `FormData`).
2. **Move Face Validation:** Remove `face-api.js` from the client bundle. Move face validation to the server-side API route before sending the image to Gemini, or replace it with a lighter server-side alternative.
3. **Secure Keys:** Ensure `NEXT_PUBLIC_GEMINI_API_KEY` is replaced with a server-only `GEMINI_API_KEY`.

### Phase 3: Real "Team Mode" (Batch Processing & Queues)
**The Problem:** "Team Mode" currently just locks sliders. Uploading multiple images will trigger parallel API calls, hitting rate limits instantly.
**The Solution:**
1. Implement a robust client-side queue system for Team Mode.
2. When a batch of images is uploaded, process them sequentially (or with controlled concurrency, e.g., 2 at a time).
3. Implement automatic retries and exponential backoff for `429 Too Many Requests` errors from the Gemini API.
4. Add a visual progress queue to the UI so the user sees which images are pending, processing, or completed.

### Phase 4: Canvas Performance Polish
**The Problem:** The Inpainting canvas calls `toDataURL` synchronously on every `mouseup`, causing main-thread blocking and micro-stutters.
**The Solution:**
1. Refactor `useInpaintCanvas.ts` to debounce the `toDataURL` conversion.
2. Store the mask history as raw `ImageData` arrays rather than encoding to PNG strings for the undo/redo stack. Only encode to PNG when explicitly submitting the edit to the API.

---

## 📝 Next Steps
To begin the rescue operation, we will start with **Phase 1: The Base64 Memory Purge**. This is the most critical step for application stability.
