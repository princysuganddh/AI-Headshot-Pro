import { create } from 'zustand';
import { CustomizationState } from '@/types/customization';
import { 
  STYLES, 
  ATTIRE_OPTIONS, 
  COLOR_OPTIONS, 
  BACKGROUND_OPTIONS, 
  ASPECT_RATIOS, 
  EYEWEAR_OPTIONS, 
  HAIRSTYLE_OPTIONS, 
  POSE_OPTIONS, 
  LIGHTING_PRESETS,
  MODEL_OPTIONS
} from '@/lib/constants';

const initialState = {
  selectedModel: MODEL_OPTIONS[0].id,
  selectedStyle: STYLES[0].id,
  customStyleText: '',
  selectedAttire: ATTIRE_OPTIONS[0].id,
  customAttireText: '',
  selectedColor: COLOR_OPTIONS[0].id,
  customColorText: '',
  selectedBackground: BACKGROUND_OPTIONS[0].id,
  customBackgroundText: '',
  selectedRatio: ASPECT_RATIOS[0].id,
  selectedEyewear: EYEWEAR_OPTIONS[0].id,
  customEyewearText: '',
  selectedHairstyle: HAIRSTYLE_OPTIONS[0].id,
  customHairstyleText: '',
  selectedPose: POSE_OPTIONS[0].id,
  customPoseText: '',
  selectedLighting: LIGHTING_PRESETS[0].id,
  customLightingText: '',
  lightingDirection: 'center' as const,
  
  appearanceHints: '',
  backgroundBlur: 50,
  lightingWarmth: 0,
  expressionIntensity: 50,
  
  skinSmoothing: 0,
  teethWhitening: 0,
  eyeBrightening: 0,
  
  filmGrain: 0,
  realismLevel: 0,
  selectedCamera: 'default',
  selectedTexture: 'smooth',
  
  isTeamMode: false,
  teamStyleConfig: null,
  
  referenceImage: null,
  wardrobeImage: null,
};

export const useCustomizationStore = create<CustomizationState>((set, get) => ({
  ...initialState,

  setField: (field, value) => set({ [field]: value }),

  lockTeamStyle: () => {
    const state = get();
    const config = {
      selectedStyle: state.selectedStyle,
      selectedAttire: state.selectedAttire,
      selectedColor: state.selectedColor,
      selectedBackground: state.selectedBackground,
      selectedRatio: state.selectedRatio,
      selectedEyewear: state.selectedEyewear,
      selectedHairstyle: state.selectedHairstyle,
      selectedPose: state.selectedPose,
      selectedLighting: state.selectedLighting,
      lightingDirection: state.lightingDirection,
      backgroundBlur: state.backgroundBlur,
      lightingWarmth: state.lightingWarmth,
      skinSmoothing: state.skinSmoothing,
      teethWhitening: state.teethWhitening,
      eyeBrightening: state.eyeBrightening,
      filmGrain: state.filmGrain,
      realismLevel: state.realismLevel,
      selectedCamera: state.selectedCamera,
      selectedTexture: state.selectedTexture,
      referenceImage: state.referenceImage
    };
    set({ teamStyleConfig: config, isTeamMode: true });
  },

  unlockTeamStyle: () => {
    set({ isTeamMode: false });
  },

  resetCustomization: () => {
    set({
      ...initialState,
      isTeamMode: get().isTeamMode,
      teamStyleConfig: get().teamStyleConfig
    });
  }
}));
