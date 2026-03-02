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

  let prompt = `Transform this casual selfie into a professional headshot. `;
  
  if (config.referenceImage) {
    prompt += `Use the second image provided as a STYLE REFERENCE. Adopt the lighting, color grading, background vibe, and overall aesthetic of the reference image, but keep the subject from the first image. `;
  }

  if (config.wardrobeImage) {
    prompt += `Use the third image provided as a WARDROBE REFERENCE. The subject in the headshot should be wearing the EXACT clothing shown in this image. Match the style, color, and texture of the clothing perfectly. `;
  }

  if (config.selectedStyle === 'custom' && config.customStyleText) {
    prompt += `Style: ${config.customStyleText}. `;
  } else {
    prompt += `Style: ${styleObj?.name} - ${styleObj?.description}. `;
  }
  
  if (config.selectedAttire === 'custom' && config.customAttireText) {
    prompt += `Attire: ${config.customAttireText}. `;
  } else if (config.selectedAttire !== 'default') {
    prompt += `Attire: ${attireObj?.name}. `;
  }
  
  if (config.selectedColor === 'custom' && config.customColorText) {
    prompt += `Color Palette: ${config.customColorText}. `;
  } else if (config.selectedColor !== 'default') {
    prompt += `Color Palette: ${colorObj?.name}. `;
  }
  
  if (config.selectedBackground === 'custom' && config.customBackgroundText) {
    prompt += `Background Environment: ${config.customBackgroundText}. `;
  } else if (config.selectedBackground !== 'default') {
    prompt += `Background Environment: ${backgroundObj?.name} - ${backgroundObj?.description}. `;
  }
  
  if (config.selectedEyewear === 'custom' && config.customEyewearText) {
    prompt += `Eyewear: ${config.customEyewearText}. `;
  } else if (config.selectedEyewear !== 'none') {
    prompt += `Eyewear: ${eyewearObj?.name}. `;
  }
  
  if (config.selectedHairstyle === 'custom' && config.customHairstyleText) {
    prompt += `Hairstyle: ${config.customHairstyleText}. `;
  } else if (config.selectedHairstyle !== 'original') {
    prompt += `Hairstyle: ${hairstyleObj?.name}. `;
  }
  
  if (config.selectedPose === 'custom' && config.customPoseText) {
    prompt += `Pose: ${config.customPoseText}. `;
  } else if (config.selectedPose !== 'original') {
    prompt += `Pose: ${poseObj?.name}. `;
  }

  // Lighting Studio Logic
  if (config.selectedLighting === 'custom' && config.customLightingText) {
    prompt += `Lighting Setup: ${config.customLightingText}. `;
  } else {
    prompt += `Lighting Setup: ${lightingObj?.name} (${lightingObj?.description}). `;
  }
  
  if (config.lightingDirection === 'left') {
    prompt += `The primary light source should be positioned to the LEFT of the subject, creating shadows on the right side. `;
  } else if (config.lightingDirection === 'right') {
    prompt += `The primary light source should be positioned to the RIGHT of the subject, creating shadows on the left side. `;
  } else {
    prompt += `The primary light source should be positioned directly in FRONT of the subject for even, balanced lighting. `;
  }

  if (config.appearanceHints && config.appearanceHints.trim()) {
    prompt += `Subject Appearance Hints (CRITICAL to maintain likeness): ${config.appearanceHints.trim()}. `;
  }

  // Background Blur Logic
  if (config.backgroundBlur < 20) {
    prompt += `Background should be sharp and in focus. `;
  } else if (config.backgroundBlur < 40) {
    prompt += `Background should have a slight depth of field. `;
  } else if (config.backgroundBlur < 60) {
    prompt += `Background should have moderate blur and bokeh. `;
  } else if (config.backgroundBlur < 80) {
    prompt += `Background should have strong blur and creamy bokeh. `;
  } else {
    prompt += `Background should have extreme blur, completely out of focus. `;
  }

  if (config.backgroundBlur > 0) {
    prompt += `Use optical depth of field, realistic bokeh, shot at f/${(100 - config.backgroundBlur) / 10 + 1.2}. `;
  }

  // Lighting Warmth Logic (-50 to 50)
  if (config.lightingWarmth < -20) {
    prompt += `Lighting should be cool, crisp, with slight bluish tones. `;
  } else if (config.lightingWarmth > 20) {
    prompt += `Lighting should be warm, golden hour, with amber tones. `;
  } else {
    prompt += `Lighting should be neutral and natural white. `;
  }

  // Expression Logic (0 to 100)
  if (config.expressionIntensity < 20) {
    prompt += `Expression should be very serious, editorial, and intense. `;
  } else if (config.expressionIntensity < 40) {
    prompt += `Expression should be neutral, professional, and calm. `;
  } else if (config.expressionIntensity < 60) {
    prompt += `Expression should have a subtle, approachable smile. `;
  } else if (config.expressionIntensity < 80) {
    prompt += `Expression should have a warm, friendly smile. `;
  } else {
    prompt += `Expression should have a big, joyful, radiant smile. `;
  }

  // Retouching Logic
  if (config.skinSmoothing > 20) {
    prompt += `Apply subtle skin retouching for a smooth, professional look while maintaining natural skin texture and pores. `;
  }
  if (config.teethWhitening > 20) {
    prompt += `Subtly brighten teeth for a clean, professional smile. `;
  }
  if (config.eyeBrightening > 20) {
    prompt += `Subtly enhance and brighten the eyes to make them look sharp and engaging. `;
  }
  
  if (config.filmGrain > 0) {
    prompt += `ISO ${config.filmGrain * 16}, visible film grain, analog noise, 35mm photography. `;
  }

  // Realism & Camera Logic (The "Nano Banana" Upgrade)
  const cameraObj = CAMERA_PRESETS.find(c => c.id === config.selectedCamera);
  const textureObj = TEXTURE_OPTIONS.find(t => t.id === config.selectedTexture);

  if (config.selectedCamera !== 'default' && cameraObj) {
    prompt += `PHOTOGRAPHY SPECS: Shot on ${cameraObj.name}. ${cameraObj.description}. `;
  }

  if (config.selectedTexture !== 'smooth' && textureObj) {
    prompt += `TEXTURE & DETAILS: ${textureObj.prompt}. `;
  }

  if (config.realismLevel > 60) {
    prompt += `Shot on Phase One XF IQ4 150MP. Aperture f/2.8 for natural focus falloff. ISO 100. `;
    prompt += `Ultra-high frequency skin texture, visible pores, micro-contrast, natural skin scattering (subsurface scattering), slight facial asymmetry. The skin must NOT look plastic or airbrushed. `;
    prompt += `LIGHTING QUALITY: Soft, diffused lighting with natural catchlights in the eyes. Avoid harsh highlights. `;
  } else if (config.realismLevel > 30) {
    prompt += `Shot on Sony A7R IV. High resolution, sharp focus on eyes. Natural skin texture. `;
  } else {
    prompt += `High quality professional headshot, 8k resolution, photorealistic. `;
  }

  // Final Instructions & Negative Constraints
  prompt += `CRITICAL INSTRUCTIONS: Maintain the facial features and identity of the subject exactly. Change clothing and background to match the description. `;
  prompt += `NEGATIVE PROMPT (Avoid these traits): Plastic skin, 3D render, CGI, cartoon, illustration, anime, airbrushed, over-smoothed, wax figure, blurry, distorted, extra fingers, bad anatomy, oversaturated, watermark, text, signature. `;

  return prompt;
}
