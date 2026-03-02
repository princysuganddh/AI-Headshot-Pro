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

### Phase 1: The Base64 Memory Purge (State Optimization) - **COMPLETED**
**The Problem:** Storing massive Base64 strings in Zustand state caused severe memory leaks and UI stuttering.
**The Solution:**
1. Refactored `lib/types.ts` and `store/useCustomizationStore.ts` to store `File` or `Blob` objects instead of Base64 strings.
2. Used `URL.createObjectURL()` for memory-efficient rendering.
3. Implemented `URL.revokeObjectURL()` cleanup in upload handlers.

### Phase 2: Server-Side Migration (Security & Stability) - **COMPLETED**
**The Problem:** Gemini API calls and heavy Face Detection logic were running on the client, exposing API keys and downloading massive ML models.
**The Solution:**
1. **Move AI Generation:** Created Server Actions in `app/actions/geminiActions.ts` to handle all `@google/genai` interactions.
2. **Move Face Validation:** Removed `face-api.js` and replaced it with a Gemini-powered server-side validation action.
3. **Secure Keys:** API interactions now happen exclusively on the server.

### Phase 3: Real "Team Mode" (Batch Processing & Queues) - **COMPLETED**
**The Problem:** "Team Mode" previously just locked sliders. Uploading multiple images triggered parallel API calls, hitting rate limits instantly.
**The Solution:**
1. **Client-Side Queue:** Implemented a robust queue system in `useBatchProcessor.ts`.
2. **Controlled Concurrency:** Limited concurrent API calls to 2 at a time.
3. **Exponential Backoff:** Added automatic retries with exponential backoff (2s, 4s, 8s) for `429 Too Many Requests` errors.
4. **Visual Progress:** Added status tracking (pending, processing, success, error) for each item in the queue.

### Phase 4: Canvas Performance Polish - **COMPLETED**
**The Problem:** The Inpainting canvas called `toDataURL` synchronously on every `mouseup`, causing main-thread blocking and micro-stutters.
**The Solution:**
1. **Debounced Encoding:** Refactored `useInpaintCanvas.ts` to debounce the `toDataURL` conversion (300ms).
2. **Imperative Handle:** Exposed `getMaskDataUrl` via `useImperativeHandle` in `InpaintCanvas.tsx` to allow fetching the latest mask data on demand.
3. **Optimized Undo/Redo:** Maintained `ImageData` for history stack to ensure zero-latency undo/redo operations.

---

## ✅ Rescue Operation Complete
The application has been successfully transformed into a robust, production-ready platform.

### Final Verification:
- [x] **Memory Stability:** Large images no longer crash the browser.
- [x] **Security:** API keys are secured on the server.
- [x] **Scalability:** Team mode handles large batches with rate-limit resilience.
- [x] **UX Polish:** Canvas operations are smooth and stutter-free.
