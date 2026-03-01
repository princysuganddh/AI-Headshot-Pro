# Realism Upgrade Plan

## Objective
Enhance the prompt engineering logic to generate hyper-realistic, professional headshots by incorporating advanced photography terminology and structured prompting techniques.

## Strategy
We will upgrade `lib/services/promptService.ts` to include specific camera settings, lighting techniques, and texture details based on professional photography standards.

## 1. Camera Gear Specification
Explicitly define the "virtual camera" to force the model into a photorealistic mode.
- **Lens**: 85mm (standard for portraits) or 105mm (macro/detail).
- **Aperture**: f/1.8 to f/2.8 for realistic depth of field.
- **Sensor**: "Sony A7R IV" or "Phase One" for high dynamic range.

## 2. Lighting & Atmosphere
Move beyond generic "good lighting" to specific setups:
- **Setups**: "Butterfly lighting", "Rembrandt lighting", "Softbox with grid".
- **Quality**: "Soft fall-off", "Catchlights in eyes", "Subtle rim light".

## 3. Texture & Imperfections (The "Anti-AI" Layer)
To avoid the "plastic/airbrushed" look, we must explicitly request imperfections:
- "High frequency skin texture"
- "Visible pores"
- "Micro-contrast"
- "Natural skin scattering"

## 4. Negative Prompting (Embedded)
Since we are using a single prompt string, we will embed negative constraints at the end:
- "Avoid: plastic skin, 3D render, cartoon, illustration, airbrushed, over-smoothed, CGI, wax figure look."

## Implementation Steps
1.  **Update `lib/constants.ts`**: Add new `CAMERA_PRESETS` and `TEXTURE_OPTIONS`.
2.  **Refactor `constructHeadshotPrompt`**:
    *   Inject the camera gear specs based on the `realismLevel`.
    *   Add a dedicated "Texture/Realism" block.
    *   Append a standardized "Negative Prompt" section.
