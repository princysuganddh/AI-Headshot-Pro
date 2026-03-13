import { z } from 'zod';
import { 
  STYLES, 
  ATTIRE_OPTIONS, 
  COLOR_OPTIONS, 
  BACKGROUND_OPTIONS, 
  EYEWEAR_OPTIONS, 
  HAIRSTYLE_OPTIONS, 
  POSE_OPTIONS, 
  LIGHTING_PRESETS,
  CAMERA_PRESETS,
  TEXTURE_OPTIONS
} from '@/lib/constants';
import { CustomizationState } from '@/types/customization';

export const PromptConfigSchema = z.object({
  selectedStyle: z.string(),
  customStyleText: z.string().optional(),
  selectedAttire: z.string(),
  customAttireText: z.string().optional(),
  selectedColor: z.string(),
  customColorText: z.string().optional(),
  selectedBackground: z.string(),
  customBackgroundText: z.string().optional(),
  selectedRatio: z.string(),
  selectedEyewear: z.string(),
  customEyewearText: z.string().optional(),
  selectedHairstyle: z.string(),
  customHairstyleText: z.string().optional(),
  selectedPose: z.string(),
  customPoseText: z.string().optional(),
  selectedLighting: z.string(),
  customLightingText: z.string().optional(),
  lightingDirection: z.enum(['left', 'right', 'center']),
  appearanceHints: z.string().optional(),
  expressionIntensity: z.number().min(0).max(100),
  skinSmoothing: z.number().min(0).max(100),
  teethWhitening: z.number().min(0).max(100),
  eyeBrightening: z.number().min(0).max(100),
  backgroundBlur: z.number().min(0).max(100),
  lightingWarmth: z.number().min(-50).max(50),
  filmGrain: z.number().min(0).max(100),
  realismLevel: z.number().min(0).max(100),
  selectedCamera: z.string(),
  selectedTexture: z.string(),
  referenceImage: z.any().nullable().optional(), // ImageState
  wardrobeImage: z.any().nullable().optional() // ImageState
});

export type PromptConfig = z.infer<typeof PromptConfigSchema>;

export function extractPromptConfig(state: CustomizationState): PromptConfig {
  const config = {
    selectedStyle: state.selectedStyle,
    customStyleText: state.customStyleText,
    selectedAttire: state.selectedAttire,
    customAttireText: state.customAttireText,
    selectedColor: state.selectedColor,
    customColorText: state.customColorText,
    selectedBackground: state.selectedBackground,
    customBackgroundText: state.customBackgroundText,
    selectedRatio: state.selectedRatio,
    selectedEyewear: state.selectedEyewear,
    customEyewearText: state.customEyewearText,
    selectedHairstyle: state.selectedHairstyle,
    customHairstyleText: state.customHairstyleText,
    selectedPose: state.selectedPose,
    customPoseText: state.customPoseText,
    selectedLighting: state.selectedLighting,
    customLightingText: state.customLightingText,
    lightingDirection: state.lightingDirection,
    appearanceHints: state.appearanceHints,
    backgroundBlur: state.backgroundBlur,
    lightingWarmth: state.lightingWarmth,
    expressionIntensity: state.expressionIntensity,
    skinSmoothing: state.skinSmoothing,
    teethWhitening: state.teethWhitening,
    eyeBrightening: state.eyeBrightening,
    filmGrain: state.filmGrain,
    realismLevel: state.realismLevel,
    selectedCamera: state.selectedCamera,
    selectedTexture: state.selectedTexture,
    referenceImage: state.referenceImage,
    wardrobeImage: state.wardrobeImage
  };
  
  // Validate against schema
  return PromptConfigSchema.parse(config);
}

export function constructHeadshotPrompt(config: PromptConfig): string {
  const styleObj = STYLES.find(s => s.id === config.selectedStyle);
  const attireObj = ATTIRE_OPTIONS.find(a => a.id === config.selectedAttire);
  const colorObj = COLOR_OPTIONS.find(c => c.id === config.selectedColor);
  const backgroundObj = BACKGROUND_OPTIONS.find(b => b.id === config.selectedBackground);
  const eyewearObj = EYEWEAR_OPTIONS.find(e => e.id === config.selectedEyewear);
  const hairstyleObj = HAIRSTYLE_OPTIONS.find(h => h.id === config.selectedHairstyle);
  const poseObj = POSE_OPTIONS.find(p => p.id === config.selectedPose);
  const lightingObj = LIGHTING_PRESETS.find(l => l.id === config.selectedLighting);

  let promptParts: string[] = [];

  // --- 1. Core Instruction ---
  promptParts.push("Generate a hyper-realistic, professional headshot of the subject provided in the source image.");
  promptParts.push("Maintain the subject's facial features, identity, and ethnicity with absolute precision.");

  // --- 2. Reference Images ---
  if (config.referenceImage) {
    promptParts.push("STYLE REFERENCE: Adopt the lighting, color grading, composition, and overall vibe of the second image provided. Do NOT copy the face from the reference.");
  }
  if (config.wardrobeImage) {
    promptParts.push("WARDROBE REFERENCE: The subject must be wearing the EXACT clothing shown in the third image provided. Match the fabric, texture, color, and fit perfectly.");
  }

  // --- 3. Style & Aesthetic ---
  if (config.selectedStyle === 'custom' && config.customStyleText) {
    promptParts.push(`STYLE: ${config.customStyleText}.`);
  } else {
    promptParts.push(`STYLE: ${styleObj?.name} - ${styleObj?.description}.`);
  }

  // --- 4. Subject Details ---
  let subjectDetails = "SUBJECT DETAILS: ";
  if (config.selectedAttire === 'custom' && config.customAttireText) {
    subjectDetails += `Attire: ${config.customAttireText}. `;
  } else if (config.selectedAttire !== 'default') {
    subjectDetails += `Attire: ${attireObj?.name}. `;
  }

  if (config.selectedColor === 'custom' && config.customColorText) {
    subjectDetails += `Color Palette: ${config.customColorText}. `;
  } else if (config.selectedColor !== 'default') {
    subjectDetails += `Color Palette: ${colorObj?.name}. `;
  }

  if (config.selectedEyewear === 'custom' && config.customEyewearText) {
    subjectDetails += `Eyewear: ${config.customEyewearText}. `;
  } else if (config.selectedEyewear !== 'none') {
    subjectDetails += `Eyewear: ${eyewearObj?.name}. `;
  }

  if (config.selectedHairstyle === 'custom' && config.customHairstyleText) {
    subjectDetails += `Hairstyle: ${config.customHairstyleText}. `;
  } else if (config.selectedHairstyle !== 'original') {
    subjectDetails += `Hairstyle: ${hairstyleObj?.name}. `;
  }

  if (config.appearanceHints && config.appearanceHints.trim()) {
    subjectDetails += `Additional Hints: ${config.appearanceHints.trim()}. `;
  }
  promptParts.push(subjectDetails);

  // --- 5. Pose & Expression ---
  let poseExpression = "POSE & EXPRESSION: ";
  if (config.selectedPose === 'custom' && config.customPoseText) {
    poseExpression += `Pose: ${config.customPoseText}. `;
  } else if (config.selectedPose !== 'original') {
    poseExpression += `Pose: ${poseObj?.name}. `;
  }

  // Expression Logic
  if (config.expressionIntensity < 20) {
    poseExpression += `Expression: Very serious, intense, editorial gaze. `;
  } else if (config.expressionIntensity < 40) {
    poseExpression += `Expression: Neutral, calm, professional confidence. `;
  } else if (config.expressionIntensity < 60) {
    poseExpression += `Expression: Subtle, approachable, soft smile (Duchenne smile). `;
  } else if (config.expressionIntensity < 80) {
    poseExpression += `Expression: Warm, friendly, engaging smile showing teeth. `;
  } else {
    poseExpression += `Expression: Big, joyful, radiant, enthusiastic smile. `;
  }
  promptParts.push(poseExpression);

  // --- 6. Environment & Background ---
  let environment = "ENVIRONMENT: ";
  if (config.selectedBackground === 'custom' && config.customBackgroundText) {
    environment += `${config.customBackgroundText}. `;
  } else if (config.selectedBackground !== 'default') {
    environment += `${backgroundObj?.name} - ${backgroundObj?.description}. `;
  }
  
  // Background Blur
  if (config.backgroundBlur < 20) {
    environment += `Background focus: Sharp and detailed. `;
  } else if (config.backgroundBlur < 40) {
    environment += `Background focus: Slight depth of field separation. `;
  } else if (config.backgroundBlur < 60) {
    environment += `Background focus: Moderate blur (f/2.8). `;
  } else if (config.backgroundBlur < 80) {
    environment += `Background focus: Strong bokeh (f/1.8). `;
  } else {
    environment += `Background focus: Creamy, abstract bokeh (f/1.2). `;
  }
  promptParts.push(environment);

  // --- 7. Lighting ---
  let lighting = "LIGHTING: ";
  if (config.selectedLighting === 'custom' && config.customLightingText) {
    lighting += `${config.customLightingText}. `;
  } else {
    lighting += `${lightingObj?.name} (${lightingObj?.description}). `;
  }

  if (config.lightingDirection === 'left') {
    lighting += `Direction: Key light from the LEFT, creating modeling shadows on the right. `;
  } else if (config.lightingDirection === 'right') {
    lighting += `Direction: Key light from the RIGHT, creating modeling shadows on the left. `;
  } else {
    lighting += `Direction: Frontal butterfly lighting, even and flattering. `;
  }

  // Lighting Warmth
  if (config.lightingWarmth < -20) {
    lighting += `Temperature: Cool, crisp, 5600K-6500K. `;
  } else if (config.lightingWarmth > 20) {
    lighting += `Temperature: Warm, golden, 3200K-4000K. `;
  } else {
    lighting += `Temperature: Neutral daylight, 5000K. `;
  }
  promptParts.push(lighting);

  // --- 8. Technical Specs (Realism) ---
  let techSpecs = "TECHNICAL SPECS: ";
  const cameraObj = CAMERA_PRESETS.find(c => c.id === config.selectedCamera);
  const textureObj = TEXTURE_OPTIONS.find(t => t.id === config.selectedTexture);

  if (config.selectedCamera !== 'default' && cameraObj) {
    techSpecs += `Camera: ${cameraObj.name}. ${cameraObj.description}. `;
  }

  if (config.selectedTexture !== 'smooth' && textureObj) {
    techSpecs += `Texture: ${textureObj.prompt}. `;
  }

  if (config.realismLevel > 60) {
    techSpecs += `Quality: 8k resolution, raw photo, hyper-realistic, highly detailed skin texture (pores, micro-details), natural subsurface scattering. NO airbrushing. `;
  } else if (config.realismLevel > 30) {
    techSpecs += `Quality: High resolution, professional photography, natural skin finish. `;
  } else {
    techSpecs += `Quality: Professional headshot, polished look. `;
  }

  if (config.filmGrain > 0) {
    techSpecs += `Effect: ISO ${config.filmGrain * 16}, visible film grain, analog aesthetic. `;
  }
  promptParts.push(techSpecs);

  // --- 9. Retouching Instructions ---
  let retouching = "RETOUCHING: ";
  if (config.skinSmoothing > 20) retouching += "Subtle skin smoothing (retain texture). ";
  if (config.teethWhitening > 20) retouching += "Natural teeth whitening. ";
  if (config.eyeBrightening > 20) retouching += "Eye brightening and sharpening. ";
  if (retouching !== "RETOUCHING: ") promptParts.push(retouching);

  // --- 10. Negative Prompt ---
  promptParts.push("NEGATIVE PROMPT: cartoon, illustration, anime, 3d render, plastic skin, wax figure, distorted face, bad anatomy, extra fingers, missing limbs, blur, noise, watermark, text, signature, oversaturated, low quality, pixelated, ugly, deformed.");

  return promptParts.join("\n\n");
}
