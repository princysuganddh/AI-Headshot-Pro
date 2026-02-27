# AI-Driven Image Customization Plan

## Overview
The goal is to provide users with "full customization" of their generated headshot by **instructing the AI**, rather than using manual photo-editing tools. The user should feel like they have an expert AI retoucher at their fingertips.

## Architectural Decision: Same Page vs. New Page
**Recommendation: Use the Original Page (Enhance `ResultPanel`)**
We should keep the user on the same page. Moving to a new page breaks the flow and makes it harder to reference the original image. Instead, we will enhance the existing `ResultPanel` to act as an immersive "AI Edit Studio". 

We already have the foundation (the prompt bar and the "Select Area" inpaint tool). We just need to expand this into a more powerful, feature-rich AI command center.

---

## Step-by-Step Implementation Plan

### Phase 1: The AI Command Center (UI Upgrade)
**Objective:** Make the AI instruction interface more prominent and intuitive.
1. **Floating Command Palette:** Upgrade the bottom prompt bar into a more prominent, floating "AI Command Palette" that sits over or right below the image.
2. **Edit Modes:** Clearly separate the types of AI commands:
   - **Global Edit:** "Make it look like cinematic lighting", "Turn it into a watercolor painting".
   - **Local Edit (Inpaint):** (Already implemented) "Select area -> Change tie to red".
3. **Suggested AI Actions:** Add a scrolling list of smart, context-aware suggestions above the prompt box (e.g., "👔 Change Outfit", "🌄 Replace Background", "✨ Enhance Lighting", "😊 Adjust Expression").

### Phase 2: Advanced AI Selection & Targeting
**Objective:** Make it easier for the user to tell the AI *what* to change without manually brushing every time.
1. **Smart Prompts:** When a user clicks a suggestion like "Replace Background", automatically prefix their prompt with strict instructions so the AI knows to *only* touch the background.
2. **Refine the Inpaint UX:** Ensure the brush tool is super smooth. Add a "Show/Hide Mask" toggle so they can see exactly what they are asking the AI to change.

### Phase 3: Iterative History & Branching
**Objective:** Let users experiment fearlessly.
1. **Visual History Strip:** Add a small visual timeline or gallery of their edits (thumbnails) so they can easily jump back to a previous version if the AI takes the image in the wrong direction.
2. **Before/After Toggle:** Ensure the user can always hold a button to see the original generated image vs. their current AI-edited version.

### Phase 4: High-End AI Upscaling & Finishing
**Objective:** Final polish.
1. **Upscale Button:** Add a dedicated "Upscale to 4K" button that uses the AI to enhance details, fix weird artifacts, and make the image production-ready.

---
**Conclusion:** By keeping it on the same page and focusing entirely on *prompt-driven* and *mask-driven* AI edits, we keep the app lightweight, magical, and perfectly aligned with the "tell the AI what to do" vision.
