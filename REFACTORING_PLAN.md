# Headshot AI Refactoring Plan

## 🚨 The Problems

The current codebase suffers from several architectural issues that make it difficult to maintain, scale, and test:

1.  **The "God Hook" (`useHeadshotGenerator.ts`)**: At over 1,100 lines, this hook handles state management, API calls, prompt engineering, history tracking, batch processing, and error handling. It violates the Single Responsibility Principle (SRP).
2.  **Prop Drilling Hell (`CustomizationPanel.tsx`)**: Passing 30+ individual state variables and setters down the component tree is inefficient and causes unnecessary re-renders.
3.  **String Concatenation for Prompt Engineering**: Building complex prompts via string concatenation inside the main hook is messy and hard to test.
4.  **Inefficient Face Validation**: Using a massive LLM (`gemini-2.5-flash`) for basic face detection is slow and costly.
5.  **Sequential Batch Processing**: Processing multiple images one by one in a `for` loop is slow and blocks the UI.

## 📐 Refactoring Rules

To ensure a clean, maintainable, and scalable architecture, we must adhere to the following strict rules during implementation:

1.  **The 500-Line Limit (Strict Enforcement)**: No file may exceed 500 lines. If a file approaches this limit, it must be refactored into smaller, focused modules.
2.  **Single Responsibility Principle (SRP)**: Each file must do ONE thing well.
    *   **UI Components**: Render UI and handle user interactions.
    *   **Custom Hooks**: Manage client-side state and side effects.
    *   **Services/Utils**: Handle business logic, data formatting, and API calls.
3.  **Strict Typing & Validation**: Use TypeScript strictly. Define clear interfaces for state objects and API payloads.
4.  **State Consolidation**: Group related state variables into cohesive objects (e.g., `CustomizationState`) to eliminate prop drilling.

## 🗺️ Implementation Plan

### Phase 1: State Consolidation & Context API

**Goal**: Eliminate prop drilling by grouping the 30+ individual state variables into a single `CustomizationState` object and using React Context or a state management library (like Zustand) to manage it.

1.  **Create `types/customization.ts`**: Define the `CustomizationState` interface.
2.  **Create `store/useCustomizationStore.ts`**: Implement a Zustand store (or React Context) to manage the customization state, including the "Team Consistency" logic.
3.  **Refactor `CustomizationPanel.tsx`**: Update the component to consume the state from the store instead of receiving 30+ props.
4.  **Refactor `page.tsx`**: Remove the massive state declarations and pass the store to the necessary components.

### Phase 2: Extracting Business Logic (The "God Hook" Teardown)

**Goal**: Break down `useHeadshotGenerator.ts` into smaller, focused services and utilities.

1.  **Create `services/promptBuilder.ts`**: Extract the prompt generation logic. This file will take the `CustomizationState` and return the final prompt string.
2.  **Create `services/geminiApi.ts`**: Extract the API call logic. This file will handle the communication with the Gemini API, including error handling and retries.
3.  **Create `hooks/useBatchProcessor.ts`**: Extract the batch processing logic. Implement concurrent processing (e.g., using `Promise.all` with a concurrency limit) instead of a sequential `for` loop.
4.  **Create `hooks/useHistory.ts`**: Extract the history tracking logic (saving/loading generated images).
5.  **Refactor `useHeadshotGenerator.ts`**: The remaining hook should only orchestrate the flow between the UI and the new services/hooks.

### Phase 3: Optimizing Face Validation

**Goal**: Replace the heavy LLM call for face validation with a lightweight, client-side solution.

1.  **Integrate `face-api.js` (or similar)**: Add a lightweight, client-side face detection library.
2.  **Create `utils/faceDetection.ts`**: Implement a utility function that uses the library to check for a single, clear human face in the uploaded image.
3.  **Update `useHeadshotGenerator.ts`**: Replace the Gemini API call with the new client-side face detection utility.

### Phase 4: Improving Batch Processing

**Goal**: Make batch processing faster and non-blocking.

1.  **Update `hooks/useBatchProcessor.ts`**: Implement a concurrency limit (e.g., process 3 images at a time) using a library like `p-limit` or a custom implementation.
2.  **Update UI**: Ensure the UI reflects the concurrent processing state (e.g., showing multiple progress bars simultaneously).

## 🚀 Execution Strategy

We will execute this plan sequentially, phase by phase. After each phase, we will run `compile_applet` and `lint_applet` to ensure the application remains functional and error-free.
