# Production Scaling & Architecture Overhaul Plan

This document outlines the comprehensive plan to address the architectural flaws, memory leaks, and security vulnerabilities identified in the application. The goal is to transition from a "flashy demo" to a truly enterprise-grade, production-ready system.

---

## 🛑 Core Engineering Rules (STRICTLY ENFORCED)

Before implementing any phase of this plan, the following rules must be strictly adhered to:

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

### 3. Secure by Default
- **No secrets in LocalStorage:** API keys and sensitive user data must never be stored in `localStorage` or `sessionStorage` where they are vulnerable to XSS.
- **HttpOnly Cookies:** Use secure, HttpOnly cookies for session and key management.

### 4. Serverless-Ready Architecture
- **No In-Memory Queues:** Do not rely on Node.js memory or React state for long-running tasks or batch processing.
- **Stateless Servers:** Assume the server can be killed at any millisecond.

---

## 🚀 Execution Phases

### Phase 1: Security & Client Memory Optimization
**Goal:** Secure the API key and stop the canvas from eating gigabytes of RAM.

1. **API Key Security (Fixing LocalStorage XSS Risk)**
   - **Action:** Refactor `useApiKey.ts` and the Header component.
   - **Implementation:** Instead of saving the Gemini API key to `localStorage`, send it to a Next.js API route that sets a secure, `HttpOnly`, `SameSite=Strict` cookie. The Server Actions will then read the key directly from the cookie, completely hiding it from the client-side JavaScript execution context.

2. **Inpainting RAM Eater (Fixing Canvas History)**
   - **Action:** Refactor `useInpaintCanvas.ts`.
   - **Implementation:** Stop storing raw `ImageData` arrays in React state. Instead, maintain a maximum history stack size (e.g., 10 steps) and store the history states as compressed `Blob` objects or lightweight coordinate diffs.

### Phase 2: Edge Compute & Bandwidth Optimization
**Goal:** Stop using expensive LLMs for basic math and reduce server payload sizes.

1. **The Face Validation Farce (Fixing Server-Side AI Face Detection)**
   - **Action:** Replace the Gemini 3 Flash face validation Server Action.
   - **Implementation:** Integrate a lightweight, client-side WebAssembly (WASM) model like `@mediapipe/tasks-vision` for face detection. This will instantly detect faces, bounding boxes, and lighting quality directly in the browser for free, with zero network latency, before any upload occurs.

### Phase 3: Server Memory & Upload Streaming
**Goal:** Prevent Node.js Out-Of-Memory (OOM) crashes during large file uploads.

1. **The Server-Side Memory Bomb (Fixing `fileToBase64`)**
   - **Action:** Refactor `geminiActions.ts`.
   - **Implementation:** Stop loading entire files into Node Buffers and Base64 strings in memory. For large images, utilize the **Gemini File API** (`ai.files.upload`). Stream the incoming `FormData` directly to a temporary file or cloud storage (like AWS S3/Vercel Blob), and pass the URI to Gemini, keeping the Vercel function's memory footprint near zero.

### Phase 4: True Asynchronous Batch Processing
**Goal:** Make "Team Mode" resilient to page refreshes and network drops.

1. **"Team Mode" Client-Side Lie (Fixing `useBatchProcessor.ts`)**
   - **Action:** Replace the React-state `while` loop queue.
   - **Implementation:** Implement a real background job queue. 
     - Store batch jobs in a database (e.g., Vercel Postgres or Redis).
     - Use a background job processor (like Upstash QStash, Inngest, or Trigger.dev) to handle the Gemini API calls asynchronously.
     - The client will poll a status endpoint or listen via WebSockets/Server-Sent Events (SSE) to update the UI, allowing the user to safely close the tab and return later to download their generated headshots.

### Phase 5: AI Guardrails & Post-Processing
**Goal:** Ensure enterprise-grade output reliability.

1. **Prompt Engineering & Output Validation**
   - **Action:** Enhance `promptService.ts` and generation logic.
   - **Implementation:** Implement strict schema validation for prompts. Add programmatic post-generation checks (e.g., using the client-side MediaPipe face detector on the *output* image to ensure exactly one face was generated and no structural anomalies exist) before presenting the result to the user.

---

## 📝 Next Steps
To begin the overhaul, we will start with **Phase 1: Security & Client Memory Optimization**, focusing immediately on migrating the API key out of `localStorage` and into an `HttpOnly` cookie.
