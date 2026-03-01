import { ImageData } from '@/lib/types';

export interface CustomizationState {
  // Core Selection
  selectedStyle: string;
  customStyleText: string;
  selectedAttire: string;
  customAttireText: string;
  selectedColor: string;
  customColorText: string;
  selectedBackground: string;
  customBackgroundText: string;
  selectedRatio: string;
  selectedEyewear: string;
  customEyewearText: string;
  selectedHairstyle: string;
  customHairstyleText: string;
  selectedPose: string;
  customPoseText: string;
  selectedLighting: string;
  customLightingText: string;
  lightingDirection: 'left' | 'center' | 'right';
  
  // Advanced Settings
  appearanceHints: string;
  backgroundBlur: number;
  lightingWarmth: number;
  expressionIntensity: number;
  
  // AI Retouching
  skinSmoothing: number;
  teethWhitening: number;
  eyeBrightening: number;
  
  // Photographic Realism
  filmGrain: number;
  realismLevel: number;
  selectedCamera: string;
  selectedTexture: string;
  
  // Team Mode
  isTeamMode: boolean;
  teamStyleConfig: Partial<CustomizationState> | null;
  
  // References
  referenceImage: ImageData | null;
  wardrobeImage: ImageData | null;

  // Actions
  setField: <K extends keyof CustomizationState>(field: K, value: CustomizationState[K]) => void;
  lockTeamStyle: () => void;
  unlockTeamStyle: () => void;
  resetCustomization: () => void;
}
