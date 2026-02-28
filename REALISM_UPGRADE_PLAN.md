# Realism & Authenticity Upgrade Plan

## Objective
To introduce new features and controls that combat the "AI-generated" aesthetic (plastic skin, perfect symmetry, glowing eyes) by adding photographic realism, film grain, and raw textures. **All existing features will remain intact**; these new options will be added as optional enhancements for the user.

## Phase 1: New Authentic Style Presets
We will expand the existing `STYLES` array in `lib/constants.ts` to include styles that mimic real-world photography rather than studio renders.

**New Styles to Add:**
1. **Candid Smartphone:** "Mimics a modern smartphone portrait mode, natural and approachable."
2. **35mm Vintage Film:** "Analog photography aesthetic, Kodak Portra colors, natural halation."
3. **Raw Documentary:** "Unedited, photojournalistic style, natural window light, highly realistic."

## Phase 2: New UI Controls (Customization Panel)
We will add a new section to the `CustomizationPanel.tsx` called **"Photographic Realism"** (or integrate into the existing "AI Retouching" section).

**New State Variables in `useHeadshotGenerator.ts`:**
1. `filmGrain` (Slider: 0 to 100) - Controls the amount of analog noise/grain.
2. `realismLevel` (Slider: 0 to 100) - Controls how "raw" or "unedited" the photo looks. Higher values will explicitly instruct the AI to avoid airbrushing and include natural skin textures.

**UI Additions:**
* Add a **Film Grain** slider.
* Add a **Raw / Unedited Look** slider (or toggle).

## Phase 3: Prompt Engineering Enhancements
We will update the prompt generation logic in `useHeadshotGenerator.ts` to translate these new UI controls into specific, highly-effective photographic keywords.

**Logic Updates:**
* **If `filmGrain` > 0:** Inject keywords like `"ISO 800, visible film grain, analog noise, 35mm photography"`.
* **If `realismLevel` > 50:** Inject keywords like `"Shot on Sony A7R IV, 85mm lens, raw photo, unedited, documentary photography, visible skin texture, microscopic pores, natural skin blemishes, slight facial asymmetry"`.
* **Negative Instructions:** Add explicit instructions when realism is high: `"CRITICAL: Do NOT airbrush the skin. Avoid plastic, CGI, rendered, or overly smooth aesthetics."`
* **Bokeh Realism:** Update the `backgroundBlur` logic to use optical terms like `"optical depth of field, realistic bokeh, shot at f/2.8"` instead of just "blurry".

## Implementation Steps
1. **Update `lib/constants.ts`**: Append the new authentic styles to the `STYLES` array.
2. **Update `hooks/useHeadshotGenerator.ts`**: 
   * Add state for `filmGrain` and `realismLevel`.
   * Include them in the `resetCustomization` and `teamStyleConfig` logic.
   * Update the `generateHeadshot` prompt builder to inject the new photographic keywords based on the slider values.
3. **Update `components/CustomizationPanel.tsx`**: 
   * Add the new sliders to the UI, likely under a new "Photographic Realism" accordion section.
4. **Update `app/page.tsx`**: Pass the new state variables and setters to the `CustomizationPanel`.

---
*This plan ensures we strictly add to the user's toolbelt without removing the ability to generate clean, corporate, studio-perfect headshots if they still want them.*
