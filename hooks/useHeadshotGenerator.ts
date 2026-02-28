import { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { STYLES, ATTIRE_OPTIONS, COLOR_OPTIONS, ASPECT_RATIOS, BACKGROUND_OPTIONS, EYEWEAR_OPTIONS, HAIRSTYLE_OPTIONS, POSE_OPTIONS, LIGHTING_PRESETS } from '@/lib/constants';
import { ImageData, HistoryItem, BatchItem } from '@/lib/types';

export function useHeadshotGenerator() {
  const getApiKey = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('gemini_api_key');
      if (stored) return stored;
    }
    return process.env.NEXT_PUBLIC_GEMINI_API_KEY as string;
  };

  const [originalImage, setOriginalImage] = useState<ImageData | null>(null);
  const [croppedImage, setCroppedImage] = useState<ImageData | null>(null);
  const [referenceImage, setReferenceImage] = useState<ImageData | null>(null);
  const [wardrobeImage, setWardrobeImage] = useState<ImageData | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [isWebcamOpen, setIsWebcamOpen] = useState(false);
  
  const [selectedStyle, setSelectedStyle] = useState<string>(STYLES[0].id);
  const [customStyleText, setCustomStyleText] = useState('');
  
  const [selectedAttire, setSelectedAttire] = useState(ATTIRE_OPTIONS[0].id);
  const [customAttireText, setCustomAttireText] = useState('');
  
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0].id);
  const [customColorText, setCustomColorText] = useState('');
  
  const [selectedBackground, setSelectedBackground] = useState(BACKGROUND_OPTIONS[0].id);
  const [customBackgroundText, setCustomBackgroundText] = useState('');
  
  const [selectedRatio, setSelectedRatio] = useState(ASPECT_RATIOS[0].id);
  
  const [selectedEyewear, setSelectedEyewear] = useState(EYEWEAR_OPTIONS[0].id);
  const [customEyewearText, setCustomEyewearText] = useState('');
  
  const [selectedHairstyle, setSelectedHairstyle] = useState(HAIRSTYLE_OPTIONS[0].id);
  const [customHairstyleText, setCustomHairstyleText] = useState('');
  
  const [selectedPose, setSelectedPose] = useState(POSE_OPTIONS[0].id);
  const [customPoseText, setCustomPoseText] = useState('');
  
  const [selectedLighting, setSelectedLighting] = useState(LIGHTING_PRESETS[0].id);
  const [customLightingText, setCustomLightingText] = useState('');
  const [lightingDirection, setLightingDirection] = useState<'left' | 'center' | 'right'>('center');
  const [appearanceHints, setAppearanceHints] = useState('');
  const [backgroundBlur, setBackgroundBlur] = useState(50);
  const [lightingWarmth, setLightingWarmth] = useState(0);
  const [expressionIntensity, setExpressionIntensity] = useState(50);
  const [skinSmoothing, setSkinSmoothing] = useState(0);
  const [teethWhitening, setTeethWhitening] = useState(0);
  const [eyeBrightening, setEyeBrightening] = useState(0);
  const [filmGrain, setFilmGrain] = useState(0);
  const [realismLevel, setRealismLevel] = useState(0);
  
  // Team Mode States
  const [isTeamMode, setIsTeamMode] = useState(false);
  const [teamStyleConfig, setTeamStyleConfig] = useState<any>(null);
  
  // Batch Mode States
  const [batchQueue, setBatchQueue] = useState<BatchItem[]>([]);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);

  const lockTeamStyle = () => {
    const config = {
      selectedStyle,
      selectedAttire,
      selectedColor,
      selectedBackground,
      selectedRatio,
      selectedEyewear,
      selectedHairstyle,
      selectedPose,
      selectedLighting,
      lightingDirection,
      backgroundBlur,
      lightingWarmth,
      skinSmoothing,
      teethWhitening,
      eyeBrightening,
      filmGrain,
      realismLevel,
      referenceImage
    };
    setTeamStyleConfig(config);
    setIsTeamMode(true);
  };

  const unlockTeamStyle = () => {
    setIsTeamMode(false);
  };

  const resetCustomization = () => {
    setSelectedAttire(ATTIRE_OPTIONS[0].id);
    setSelectedColor(COLOR_OPTIONS[0].id);
    setSelectedBackground(BACKGROUND_OPTIONS[0].id);
    setSelectedRatio(ASPECT_RATIOS[0].id);
    setSelectedEyewear(EYEWEAR_OPTIONS[0].id);
    setSelectedHairstyle(HAIRSTYLE_OPTIONS[0].id);
    setSelectedPose(POSE_OPTIONS[0].id);
    setSelectedLighting(LIGHTING_PRESETS[0].id);
    setLightingDirection('center');
    setAppearanceHints('');
    setBackgroundBlur(50);
    setLightingWarmth(0);
    setExpressionIntensity(50);
    setSkinSmoothing(0);
    setTeethWhitening(0);
    setEyeBrightening(0);
    setFilmGrain(0);
    setRealismLevel(0);
    setReferenceImage(null);
    setWardrobeImage(null);
  };

  const handleWardrobeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      setWardrobeImage({
        data: base64,
        mimeType: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  // Helper to process a single image with specific config (extracted for batch use)
  const generateSingleImage = async (
    imgData: ImageData, 
    config: typeof teamStyleConfig | null,
    currentSettings: any // Fallback if no team config
  ): Promise<ImageData> => {
    // Determine settings to use (Team Config takes precedence)
    const settings = config || currentSettings;
    
    // Construct prompt based on settings
    const promptParts = [
      "Professional AI Headshot Generator.",
      `Style: ${STYLES.find(s => s.id === settings.selectedStyle)?.name} - ${STYLES.find(s => s.id === settings.selectedStyle)?.description || ''}`,
      `Attire: ${settings.customAttireText || ATTIRE_OPTIONS.find(a => a.id === settings.selectedAttire)?.name}`,
      `Color Palette: ${settings.customColorText || COLOR_OPTIONS.find(c => c.id === settings.selectedColor)?.name}`,
      `Background: ${settings.customBackgroundText || BACKGROUND_OPTIONS.find(b => b.id === settings.selectedBackground)?.name} - ${BACKGROUND_OPTIONS.find(b => b.id === settings.selectedBackground)?.description || ''}`,
      `Pose: ${settings.customPoseText || POSE_OPTIONS.find(p => p.id === settings.selectedPose)?.name}`,
      `Lighting: ${settings.customLightingText || LIGHTING_PRESETS.find(l => l.id === settings.selectedLighting)?.name} - ${LIGHTING_PRESETS.find(l => l.id === settings.selectedLighting)?.description || ''}`,
      `Lighting Direction: ${settings.lightingDirection}`,
      settings.selectedEyewear !== 'none' ? `Eyewear: ${settings.customEyewearText || EYEWEAR_OPTIONS.find(e => e.id === settings.selectedEyewear)?.name}` : '',
      settings.selectedHairstyle !== 'original' ? `Hairstyle: ${settings.customHairstyleText || HAIRSTYLE_OPTIONS.find(h => h.id === settings.selectedHairstyle)?.name}` : '',
      settings.appearanceHints ? `Appearance Hints: ${settings.appearanceHints}` : '',
      `Expression Intensity: ${settings.expressionIntensity}%`,
      `Skin Smoothing: ${settings.skinSmoothing}%`,
      `Teeth Whitening: ${settings.teethWhitening}%`,
      `Eye Brightening: ${settings.eyeBrightening}%`,
      `Background Blur: ${settings.backgroundBlur > 0 ? `optical depth of field, realistic bokeh, shot at f/${(100 - settings.backgroundBlur) / 10 + 1.2}` : 'sharp background'}`,
      `Lighting Warmth: ${settings.lightingWarmth}`,
      settings.filmGrain > 0 ? `ISO ${settings.filmGrain * 16}, visible film grain, analog noise, 35mm photography` : '',
      settings.realismLevel > 50 ? `Shot on Sony A7R IV, 85mm lens, raw photo, unedited, documentary photography, visible skin texture, microscopic pores, natural skin blemishes, slight facial asymmetry` : '',
      settings.realismLevel > 50 ? `CRITICAL: Do NOT airbrush the skin. Avoid plastic, CGI, rendered, or overly smooth aesthetics. The image must look like an unedited raw photograph.` : 'Ensure high quality, photorealistic, 8k resolution, sharp focus, professional lighting.'
    ].filter(Boolean).join(". ");

    // Call API
    const genAI = new GoogleGenAI({ apiKey: getApiKey() });
    
    const result = await genAI.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          { text: promptParts },
          {
            inlineData: {
              mimeType: imgData.mimeType,
              data: imgData.data
            }
          }
        ]
      }
    });

    const response = result; // In new SDK, result IS the response (or close to it)
    if (!response) throw new Error("No response from AI");

    // Extract image
    let generatedBase64 = null;
    let mimeType = "image/png";

    if (response.candidates && response.candidates.length > 0) {
      const parts = response.candidates[0]?.content?.parts;
      if (parts) {
        for (const part of parts) {
          if (part.inlineData) {
            generatedBase64 = part.inlineData.data;
            mimeType = part.inlineData.mimeType || "image/png";
            break;
          }
        }
      }
    }

    if (!generatedBase64) throw new Error("No image generated");

    return {
      data: generatedBase64,
      mimeType: mimeType
    };
  };

  const addToBatch = async (files: FileList) => {
    const newItems: BatchItem[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const id = Math.random().toString(36).substring(7);
      
      // Convert to base64 immediately for preview
      const reader = new FileReader();
      const promise = new Promise<ImageData>((resolve) => {
        reader.onload = (e) => {
          const base64 = (e.target?.result as string).split(',')[1];
          const mimeType = file.type;
          resolve({ data: base64, mimeType });
        };
      });
      reader.readAsDataURL(file);
      const imageData = await promise;

      newItems.push({
        id,
        file,
        status: 'pending',
        originalImage: imageData
      });
    }

    setBatchQueue(prev => [...prev, ...newItems]);
  };

  const processBatch = async () => {
    if (isBatchProcessing || batchQueue.length === 0) return;
    setIsBatchProcessing(true);

    const queue = [...batchQueue];
    
    // Process sequentially to avoid rate limits
    for (let i = 0; i < queue.length; i++) {
      if (queue[i].status !== 'pending') continue;

      // Update status to processing
      setBatchQueue(prev => prev.map(item => 
        item.id === queue[i].id ? { ...item, status: 'processing' } : item
      ));

      try {
        if (!queue[i].originalImage) throw new Error("No image data");

        // Use team config if available, otherwise current settings
        const configToUse = teamStyleConfig || {
          selectedStyle, selectedAttire, customAttireText, selectedColor, customColorText,
          selectedBackground, customBackgroundText, selectedRatio, selectedEyewear, customEyewearText,
          selectedHairstyle, customHairstyleText, selectedPose, customPoseText, selectedLighting,
          customLightingText, lightingDirection, appearanceHints, backgroundBlur, lightingWarmth,
          expressionIntensity, skinSmoothing, teethWhitening, eyeBrightening, filmGrain, realismLevel
        };

        const result = await generateSingleImage(queue[i].originalImage!, teamStyleConfig, configToUse);

        setBatchQueue(prev => prev.map(item => 
          item.id === queue[i].id ? { ...item, status: 'success', generatedImage: result } : item
        ));
      } catch (error: any) {
        console.error("Batch error:", error);
        setBatchQueue(prev => prev.map(item => 
          item.id === queue[i].id ? { ...item, status: 'error', error: error.message || "Failed" } : item
        ));
      }
    }

    setIsBatchProcessing(false);
  };

  const removeFromBatch = (id: string) => {
    setBatchQueue(prev => prev.filter(item => item.id !== id));
  };

  const clearBatch = () => {
    setBatchQueue([]);
  };

  const [generatedImage, setGeneratedImage] = useState<ImageData | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Crafting your professional look...');
  const [faceValidationWarning, setFaceValidationWarning] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const enhancePrompt = async () => {
    if (!editPrompt.trim()) return;
    
    setIsEnhancingPrompt(true);
    try {
      const ai = new GoogleGenAI({ apiKey: getApiKey() });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are an expert photographer and AI prompt engineer. Rewrite the following image editing instruction to be more descriptive, detailed, and optimized for photorealistic results. Focus on lighting, texture, and realism. Output ONLY the enhanced prompt text, no explanations. Input: "${editPrompt}"`,
      });
      
      if (response.text) {
        setEditPrompt(response.text.trim());
      }
    } catch (error) {
      console.error("Failed to enhance prompt", error);
    } finally {
      setIsEnhancingPrompt(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement> | { target: { files: FileList } }) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Batch Mode Handling
    if (isTeamMode && (files.length > 1 || batchQueue.length > 0)) {
      addToBatch(files);
      return;
    }

    const file = files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const match = base64String.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (match) {
        setOriginalImage({ mimeType: match[1], data: match[2] });
        setCroppedImage(null);
        setIsCropping(true);
        setGeneratedImage(null);
        setActiveHistoryId(null);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleWebcamCapture = (imageSrc: string) => {
    const match = imageSrc.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (match) {
      setOriginalImage({ mimeType: match[1], data: match[2] });
      setCroppedImage(null);
      setIsCropping(true);
      setGeneratedImage(null);
      setActiveHistoryId(null);
      setError(null);
    }
  };

  const handleCropComplete = (croppedDataUrl: string) => {
    const match = croppedDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (match) {
      setCroppedImage({ mimeType: match[1], data: match[2] });
      setIsCropping(false);
    }
  };

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement> | { target: { files: FileList } }) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const match = base64String.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (match) {
        setReferenceImage({ mimeType: match[1], data: match[2] });
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const generateHeadshot = async (skipValidation = false) => {
    const imageToUse = croppedImage || originalImage;
    if (!imageToUse) return;
    
    setIsGenerating(true);
    setError(null);
    setFaceValidationWarning(null);

    try {
      const ai = new GoogleGenAI({ apiKey: getApiKey() });
      
      // 1. Validate Face
      if (!skipValidation) {
        setLoadingMessage('Analyzing face framing...');
        const validationResponse = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: {
            parts: [
              {
                inlineData: {
                  data: imageToUse.data,
                  mimeType: imageToUse.mimeType,
                },
              },
              {
                text: 'Analyze this image for a professional portrait. Does it contain at least one clear, reasonably well-framed human face? Return a JSON object with "isValid" (boolean) and "feedback" (string). If there are no faces, or the faces are heavily obscured or severely cut off, set isValid to false and provide a short, helpful feedback message to the user (e.g., "No face detected", "Faces are too close to the edge"). If it is good (even if there are multiple faces), set isValid to true and feedback to "Looks good".',
              },
            ],
          },
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                isValid: { type: Type.BOOLEAN },
                feedback: { type: Type.STRING },
              },
              required: ['isValid', 'feedback'],
            },
          },
        });

        const validation = JSON.parse(validationResponse.text || '{}');
        if (validation.isValid === false) {
          setFaceValidationWarning(validation.feedback);
          setIsGenerating(false);
          return;
        }
      }

      setLoadingMessage('Crafting your professional look...');

      const config = isTeamMode && teamStyleConfig ? teamStyleConfig : {
        selectedStyle,
        customStyleText,
        selectedAttire,
        customAttireText,
        selectedColor,
        customColorText,
        selectedBackground,
        customBackgroundText,
        selectedRatio,
        selectedEyewear,
        customEyewearText,
        selectedHairstyle,
        customHairstyleText,
        selectedPose,
        customPoseText,
        selectedLighting,
        customLightingText,
        lightingDirection,
        backgroundBlur,
        lightingWarmth,
        expressionIntensity,
        skinSmoothing,
        teethWhitening,
        eyeBrightening,
        filmGrain,
        realismLevel,
        referenceImage,
        wardrobeImage
      };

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

      if (appearanceHints.trim()) {
        prompt += `Subject Appearance Hints (CRITICAL to maintain likeness): ${appearanceHints.trim()}. `;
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

      if (config.realismLevel > 50) {
        prompt += `Shot on Sony A7R IV, 85mm lens, raw photo, unedited, documentary photography, visible skin texture, microscopic pores, natural skin blemishes, slight facial asymmetry. CRITICAL: Do NOT airbrush the skin. Avoid plastic, CGI, rendered, or overly smooth aesthetics. The image must look like an unedited raw photograph. `;
      } else {
        prompt += `High quality, professional lighting, photorealistic, 8k resolution. `;
      }

      prompt += `Maintain the facial features and identities of all people in the photo exactly, but change their clothing to match the professional style and change the background. Ensure natural skin tones and avoid artificial smoothing or over-retouching.`;

      const parts: any[] = [
        {
          inlineData: {
            data: imageToUse.data,
            mimeType: imageToUse.mimeType,
          },
        },
      ];

      if (config.referenceImage) {
        parts.push({
          inlineData: {
            data: config.referenceImage.data,
            mimeType: config.referenceImage.mimeType,
          },
        });
      }

      if (config.wardrobeImage) {
        parts.push({
          inlineData: {
            data: config.wardrobeImage.data,
            mimeType: config.wardrobeImage.mimeType,
          },
        });
      }

      parts.push({ text: prompt });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts,
        },
        config: {
          imageConfig: {
            aspectRatio: selectedRatio,
          }
        }
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
          const newGeneratedImage = {
            data: part.inlineData.data,
            mimeType: part.inlineData.mimeType,
          };
          setGeneratedImage(newGeneratedImage);
          
          // Add to history
          const newHistoryItem: HistoryItem = {
            id: Date.now().toString(),
            originalImage: imageToUse,
            generatedImage: newGeneratedImage,
            styleId: selectedStyle,
            timestamp: Date.now(),
            editStack: [newGeneratedImage],
            editIndex: 0,
          };
          setHistory(prev => [newHistoryItem, ...prev]);
          setActiveHistoryId(newHistoryItem.id);
          
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        throw new Error('No image was generated. Please try again.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to generate headshot. Please try a different image or prompt.');
    } finally {
      setIsGenerating(false);
    }
  };

  const editHeadshot = async (promptOverride?: string, maskDataUrl?: string) => {
    const promptToUse = promptOverride || editPrompt;
    if (!generatedImage || !promptToUse.trim()) return;

    setIsEditing(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: getApiKey() });
      
      const parts: any[] = [
        {
          inlineData: {
            data: generatedImage.data,
            mimeType: generatedImage.mimeType,
          },
        },
      ];

      if (maskDataUrl) {
        const maskMatch = maskDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
        if (maskMatch) {
          parts.push({
            inlineData: {
              data: maskMatch[2],
              mimeType: maskMatch[1],
            },
          });
          parts.push({
            text: `I have provided two images. The first is the original image. The second is a mask where the white areas indicate the exact region to edit. Edit the original image ONLY in the white areas of the mask according to this prompt: ${promptToUse}. Do not change anything outside the masked area.`,
          });
        } else {
          parts.push({ text: promptToUse });
        }
      } else {
        parts.push({ text: promptToUse });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts,
        },
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
          const newGeneratedImage = {
            data: part.inlineData.data,
            mimeType: part.inlineData.mimeType,
          };
          setGeneratedImage(newGeneratedImage);
          
          // Update history item if active
          if (activeHistoryId) {
            setHistory(prev => prev.map(item => {
              if (item.id === activeHistoryId) {
                const newStack = item.editStack.slice(0, item.editIndex + 1);
                newStack.push(newGeneratedImage);
                return {
                  ...item,
                  generatedImage: newGeneratedImage,
                  editStack: newStack,
                  editIndex: newStack.length - 1,
                };
              }
              return item;
            }));
          }
          
          foundImage = true;
          setEditPrompt('');
          break;
        }
      }

      if (!foundImage) {
        throw new Error('No image was generated during editing. Please try again.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to edit headshot. Please try a different prompt.');
    } finally {
      setIsEditing(false);
    }
  };

  const upscaleHeadshot = async (resolution: '2K' | '4K') => {
    if (!generatedImage) return;

    setIsGenerating(true);
    setError(null);
    setLoadingMessage(`Upscaling to ${resolution}...`);

    try {
      // @ts-ignore - window.aistudio is injected in the AI Studio preview environment
      if (typeof window !== 'undefined' && window.aistudio) {
        // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          // @ts-ignore
          await window.aistudio.openSelectKey();
        }
      }

      const ai = new GoogleGenAI({ apiKey: getApiKey() });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [
            {
              inlineData: {
                data: generatedImage.data,
                mimeType: generatedImage.mimeType,
              },
            },
            {
              text: `Upscale this image to ${resolution} resolution, enhancing details and maintaining the exact likeness and style.`,
            },
          ],
        },
        config: {
          imageConfig: {
            imageSize: resolution,
          }
        }
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
          const newGeneratedImage = {
            data: part.inlineData.data,
            mimeType: part.inlineData.mimeType,
          };
          setGeneratedImage(newGeneratedImage);
          
          if (activeHistoryId) {
            setHistory(prev => prev.map(item => {
              if (item.id === activeHistoryId) {
                const newStack = item.editStack.slice(0, item.editIndex + 1);
                newStack.push(newGeneratedImage);
                return {
                  ...item,
                  generatedImage: newGeneratedImage,
                  editStack: newStack,
                  editIndex: newStack.length - 1,
                };
              }
              return item;
            }));
          }
          
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        throw new Error('No image was generated during upscaling. Please try again.');
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('Requested entity was not found')) {
         // @ts-ignore
         if (typeof window !== 'undefined' && window.aistudio) {
           // @ts-ignore
           await window.aistudio.openSelectKey();
         }
         setError('API Key error. Please select a valid paid API key (or enter your own via the top right button) and try again.');
      } else {
         setError(err.message || 'Failed to upscale headshot.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = `data:${generatedImage.mimeType};base64,${generatedImage.data}`;
    link.download = `headshot-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const loadHistoryItem = (id: string) => {
    const item = history.find(h => h.id === id);
    if (item) {
      setOriginalImage(item.originalImage);
      setCroppedImage(null);
      setGeneratedImage(item.generatedImage);
      setSelectedStyle(item.styleId);
      setActiveHistoryId(item.id);
    }
  };

  const activeItem = history.find(h => h.id === activeHistoryId);
  const canUndo = activeItem ? activeItem.editIndex > 0 : false;
  const canRedo = activeItem ? activeItem.editIndex < activeItem.editStack.length - 1 : false;

  const undoEdit = () => {
    if (!canUndo || !activeHistoryId) return;
    setHistory(prev => prev.map(item => {
      if (item.id === activeHistoryId) {
        const newIndex = item.editIndex - 1;
        const prevImage = item.editStack[newIndex];
        setGeneratedImage(prevImage);
        return { ...item, generatedImage: prevImage, editIndex: newIndex };
      }
      return item;
    }));
  };

  const redoEdit = () => {
    if (!canRedo || !activeHistoryId) return;
    setHistory(prev => prev.map(item => {
      if (item.id === activeHistoryId) {
        const newIndex = item.editIndex + 1;
        const nextImage = item.editStack[newIndex];
        setGeneratedImage(nextImage);
        return { ...item, generatedImage: nextImage, editIndex: newIndex };
      }
      return item;
    }));
  };

  const jumpToHistoryState = (index: number) => {
    if (!activeHistoryId) return;
    setHistory(prev => prev.map(item => {
      if (item.id === activeHistoryId) {
        if (index >= 0 && index < item.editStack.length) {
          const targetImage = item.editStack[index];
          setGeneratedImage(targetImage);
          return { ...item, generatedImage: targetImage, editIndex: index };
        }
      }
      return item;
    }));
  };

  const removeBackground = async () => {
    if (!generatedImage && !originalImage) return;
    const sourceImage = generatedImage || originalImage;
    if (!sourceImage) return;

    setIsGenerating(true);
    setLoadingMessage('Removing background...');
    setError(null);

    try {
      const genAI = new GoogleGenAI({ apiKey: getApiKey() });
      
      const prompt = "Remove the background from this image. Make the background pure white. Keep the subject sharp and detailed.";

      const result = await genAI.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: sourceImage.mimeType,
                data: sourceImage.data
              }
            }
          ]
        }
      });

      const response = result;
      
      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
          const newGeneratedImage = {
            data: part.inlineData.data,
            mimeType: part.inlineData.mimeType,
          };
          setGeneratedImage(newGeneratedImage);
          
          if (activeHistoryId) {
            setHistory(prev => prev.map(item => {
              if (item.id === activeHistoryId) {
                const newStack = item.editStack.slice(0, item.editIndex + 1);
                newStack.push(newGeneratedImage);
                return {
                  ...item,
                  generatedImage: newGeneratedImage,
                  editStack: newStack,
                  editIndex: newStack.length - 1,
                };
              }
              return item;
            }));
          }
          
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        throw new Error('Failed to remove background.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to remove background.');
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    originalImage,
    croppedImage,
    referenceImage,
    setReferenceImage,
    isCropping,
    setIsCropping,
    isWebcamOpen,
    setIsWebcamOpen,
    selectedStyle,
    setSelectedStyle,
    customStyleText,
    setCustomStyleText,
    selectedAttire,
    setSelectedAttire,
    customAttireText,
    setCustomAttireText,
    selectedColor,
    setSelectedColor,
    customColorText,
    setCustomColorText,
    selectedBackground,
    setSelectedBackground,
    customBackgroundText,
    setCustomBackgroundText,
    selectedRatio,
    setSelectedRatio,
    selectedEyewear,
    setSelectedEyewear,
    customEyewearText,
    setCustomEyewearText,
    selectedHairstyle,
    setSelectedHairstyle,
    customHairstyleText,
    setCustomHairstyleText,
    selectedPose,
    setSelectedPose,
    customPoseText,
    setCustomPoseText,
    selectedLighting,
    setSelectedLighting,
    customLightingText,
    setCustomLightingText,
    lightingDirection,
    setLightingDirection,
    appearanceHints,
    setAppearanceHints,
    backgroundBlur,
    setBackgroundBlur,
    lightingWarmth,
    setLightingWarmth,
    expressionIntensity,
    setExpressionIntensity,
    skinSmoothing,
    setSkinSmoothing,
    teethWhitening,
    setTeethWhitening,
    eyeBrightening,
    setEyeBrightening,
    filmGrain,
    setFilmGrain,
    realismLevel,
    setRealismLevel,
    isTeamMode,
    setIsTeamMode,
    teamStyleConfig,
    lockTeamStyle,
    unlockTeamStyle,
    resetCustomization,
    generatedImage,
    history,
    activeHistoryId,
    isGenerating,
    loadingMessage,
    faceValidationWarning,
    setFaceValidationWarning,
    isEditing,
    isEnhancingPrompt,
    enhancePrompt,
    editPrompt,
    setEditPrompt,
    error,
    handleFileUpload,
    handleWebcamCapture,
    handleReferenceUpload,
    handleWardrobeUpload,
    handleCropComplete,
    wardrobeImage,
    setWardrobeImage,
    generateHeadshot,
    editHeadshot,
    upscaleHeadshot,
    handleDownload,
    loadHistoryItem,
    undoEdit,
    redoEdit,
    canUndo,
    canRedo,
    activeHistoryItem: history.find(h => h.id === activeHistoryId),
    jumpToHistoryState,
    batchQueue,
    isBatchProcessing,
    addToBatch,
    processBatch,
    removeFromBatch,
    clearBatch,
    removeBackground
  };
}
