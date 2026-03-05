import { ImageState, HistoryItem } from '@/lib/types';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { constructHeadshotPrompt, extractPromptConfig } from '@/lib/services/promptService';
import { validateFaceInImageClient } from '@/lib/services/faceDetectionService';
import {
  generateHeadshotImage,
  editHeadshotImage,
  enhancePromptText,
  removeBackgroundImage
} from '@/lib/services/geminiService';
import { downloadImage } from '@/lib/services/imageService';
import { useApiKey } from './useApiKey';
import { useUiStore } from '@/store/useUiStore';

interface HeadshotState {
  originalImage: ImageState | null;
  croppedImage: ImageState | null;
  generatedImage: ImageState | null;
  activeHistoryId: string | null;
  editPrompt: string;
  history: HistoryItem[];
}

interface HeadshotSetters {
  setGeneratedImage: (img: ImageState | null) => void;
  setHistory: (history: HistoryItem[] | ((prev: HistoryItem[]) => HistoryItem[])) => void;
  setActiveHistoryId: (id: string | null) => void;
  setIsGenerating: (is: boolean) => void;
  setLoadingMessage: (msg: string) => void;
  setError: (err: string | null) => void;
  setFaceValidationWarning: (msg: string | null) => void;
  setIsEditing: (is: boolean) => void;
  setEditPrompt: (prompt: string) => void;
  setIsEnhancingPrompt: (is: boolean) => void;
}

export function useHeadshotActions(
  state: HeadshotState,
  setters: HeadshotSetters
) {
  const store = useCustomizationStore();
  const { hasKey } = useApiKey();

  const enhancePrompt = async () => {
    if (!state.editPrompt.trim()) return;

    setters.setIsEnhancingPrompt(true);
    try {
      const enhanced = await enhancePromptText(state.editPrompt);
      setters.setEditPrompt(enhanced);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      if (errorMessage.includes('Requested entity was not found') || errorMessage.includes('API key not valid') || errorMessage.includes('API_KEY_INVALID')) {
        console.warn("API Key invalid or missing, prompting user to select key.");
        // @ts-ignore
        if (typeof window !== 'undefined' && window.aistudio) {
          // @ts-ignore
          await window.aistudio.openSelectKey();
        }
        setters.setError('API Key error. Please ensure you have a valid API key configured.');
      } else if (errorMessage === 'QUOTA_EXHAUSTED') {
        setters.setError('AI Quota exceeded. Please wait a moment or upgrade your Gemini plan at aistudio.google.com.');
      } else {
        console.error("Failed to enhance prompt", err);
        setters.setError(errorMessage || 'Failed to enhance prompt.');
      }
    } finally {
      setters.setIsEnhancingPrompt(false);
    }
  };

  const checkApiKey = async () => {
    const isValid = (k: any) => typeof k === 'string' && k.trim().length > 0;
    const hasFreeTier = isValid(process.env.NEXT_PUBLIC_GEMINI_API_KEY) || isValid((process.env as any).GEMINI_API_KEY);

    // @ts-ignore
    if (typeof window !== 'undefined' && window.aistudio) {
      // @ts-ignore
      const hasPaidKey = await window.aistudio.hasSelectedApiKey();
      if (!hasPaidKey && !hasFreeTier) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        return false;
      }
      return true;
    } else if (!hasKey) {
      useUiStore.getState().setIsApiKeyModalOpen(true);
      setters.setError('Please configure your API key in settings.');
      return false;
    }
    return true;
  };

  const generateHeadshot = async (bypassValidation = false) => {
    const imageToUse = state.croppedImage || state.originalImage;
    if (!imageToUse) return;

    if (!(await checkApiKey())) return;

    setters.setIsGenerating(true);
    setters.setError(null);
    setters.setFaceValidationWarning(null);

    try {
      if (!store.isTeamMode && !bypassValidation) {
        setters.setLoadingMessage('Analyzing image...');
        const validation = await validateFaceInImageClient(imageToUse);

        if (validation.isValid === false) {
          setters.setFaceValidationWarning(validation.feedback);
          setters.setIsGenerating(false);
          return;
        }
      }

      setters.setLoadingMessage('Crafting your professional look...');

      const mergedState = store.isTeamMode && store.teamStyleConfig ? { ...store, ...store.teamStyleConfig } : store;
      const config = extractPromptConfig(mergedState);
      const prompt = constructHeadshotPrompt(config);

      const newGeneratedImage = await generateHeadshotImage(
        prompt,
        imageToUse,
        config.referenceImage,
        config.wardrobeImage,
        store.selectedRatio,
        '1K',
        store.selectedModel
      );

      // Post-generation validation
      if (!store.isTeamMode && !bypassValidation) {
        setters.setLoadingMessage('Verifying quality...');
        const postValidation = await validateFaceInImageClient(newGeneratedImage);

        if (postValidation.isValid === false) {
          throw new Error(`Generated image failed quality check: ${postValidation.feedback}. Please try again or adjust your prompt.`);
        }
      }

      setters.setGeneratedImage(newGeneratedImage);

      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        originalImage: imageToUse,
        generatedImage: newGeneratedImage,
        styleId: store.selectedStyle,
        timestamp: Date.now(),
        editStack: [newGeneratedImage],
        editIndex: 0,
      };
      setters.setHistory(prev => [newHistoryItem, ...prev]);
      setters.setActiveHistoryId(newHistoryItem.id);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      if (errorMessage.includes('Requested entity was not found') || errorMessage.includes('API key not valid') || errorMessage.includes('API_KEY_INVALID')) {
        console.warn("API Key invalid or missing, prompting user to select key.");
        // @ts-ignore
        if (typeof window !== 'undefined' && window.aistudio) {
          // @ts-ignore
          await window.aistudio.openSelectKey();
        } else {
          useUiStore.getState().setIsApiKeyModalOpen(true);
        }
        setters.setError('API Key error. Please ensure you have a valid API key configured.');
      } else if (errorMessage === 'QUOTA_EXHAUSTED') {
        setters.setError('AI Quota exceeded. Please wait a moment or upgrade your Gemini plan at aistudio.google.com.');
      } else {
        console.error(err);
        setters.setError(errorMessage || 'Failed to generate headshot.');
      }
    } finally {
      setters.setIsGenerating(false);
    }
  };

  const editHeadshot = async (promptOverride?: string, maskDataUrl?: string) => {
    const promptToUse = promptOverride || state.editPrompt;
    if (!state.generatedImage || !promptToUse.trim()) return;

    if (!(await checkApiKey())) return;

    setters.setIsEditing(true);
    setters.setError(null);

    try {
      const newGeneratedImage = await editHeadshotImage(
        promptToUse,
        state.generatedImage,
        maskDataUrl,
        '1K',
        store.selectedModel
      );

      setters.setGeneratedImage(newGeneratedImage);

      if (state.activeHistoryId) {
        setters.setHistory(prev => prev.map(item => {
          if (item.id === state.activeHistoryId) {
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

      setters.setEditPrompt('');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      if (errorMessage.includes('Requested entity was not found') || errorMessage.includes('API key not valid') || errorMessage.includes('API_KEY_INVALID')) {
        console.warn("API Key invalid or missing, prompting user to select key.");
        // @ts-ignore
        if (typeof window !== 'undefined' && window.aistudio) {
          // @ts-ignore
          await window.aistudio.openSelectKey();
        } else {
          useUiStore.getState().setIsApiKeyModalOpen(true);
        }
        setters.setError('API Key error. Please ensure you have a valid API key configured.');
      } else if (errorMessage === 'QUOTA_EXHAUSTED') {
        setters.setError('AI Quota exceeded. Please wait a moment or upgrade your Gemini plan at aistudio.google.com.');
      } else {
        console.error(err);
        setters.setError(errorMessage || 'Failed to edit headshot.');
      }
    } finally {
      setters.setIsEditing(false);
    }
  };

  const upscaleHeadshot = async () => {
    if (!state.generatedImage) return;

    if (!(await checkApiKey())) return;

    setters.setIsGenerating(true);
    setters.setLoadingMessage('Upscaling image...');
    setters.setError(null);

    try {
      const prompt = "Upscale this image to 4k resolution. Enhance details, sharpen focus, and improve lighting while maintaining the exact composition and identity.";

      const newGeneratedImage = await editHeadshotImage(
        prompt,
        state.generatedImage,
        undefined, // maskDataUrl
        '4K', // imageSize
        store.selectedModel
      );

      setters.setGeneratedImage(newGeneratedImage);

      if (state.activeHistoryId) {
        setters.setHistory(prev => prev.map(item => {
          if (item.id === state.activeHistoryId) {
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
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      if (errorMessage.includes('Requested entity was not found') || errorMessage.includes('API key not valid') || errorMessage.includes('API_KEY_INVALID')) {
        console.warn("API Key invalid or missing, prompting user to select key.");
        // @ts-ignore
        if (typeof window !== 'undefined' && window.aistudio) {
          // @ts-ignore
          await window.aistudio.openSelectKey();
        } else {
          useUiStore.getState().setIsApiKeyModalOpen(true);
        }
        setters.setError('API Key error. Please ensure you have a valid API key configured.');
      } else if (errorMessage === 'QUOTA_EXHAUSTED') {
        setters.setError('AI Quota exceeded. Please wait a moment or upgrade your Gemini plan at aistudio.google.com.');
      } else {
        console.error(err);
        setters.setError(errorMessage || 'Failed to upscale headshot.');
      }
    } finally {
      setters.setIsGenerating(false);
    }
  };

  const removeBackground = async () => {
    const sourceImage = state.generatedImage || state.originalImage;
    if (!sourceImage) return;

    if (!(await checkApiKey())) return;

    setters.setIsGenerating(true);
    setters.setLoadingMessage('Removing background...');
    setters.setError(null);

    try {
      const newImage = await removeBackgroundImage(sourceImage, store.selectedModel);
      setters.setGeneratedImage(newImage);

      if (state.activeHistoryId) {
        setters.setHistory(prev => prev.map(item => {
          if (item.id === state.activeHistoryId) {
            const newStack = item.editStack.slice(0, item.editIndex + 1);
            newStack.push(newImage);
            return {
              ...item,
              generatedImage: newImage,
              editStack: newStack,
              editIndex: newStack.length - 1,
            };
          }
          return item;
        }));
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      if (errorMessage.includes('Requested entity was not found') || errorMessage.includes('API key not valid') || errorMessage.includes('API_KEY_INVALID')) {
        console.warn("API Key invalid or missing, prompting user to select key.");
        // @ts-ignore
        if (typeof window !== 'undefined' && window.aistudio) {
          // @ts-ignore
          await window.aistudio.openSelectKey();
        } else {
          useUiStore.getState().setIsApiKeyModalOpen(true);
        }
        setters.setError('API Key error. Please ensure you have a valid API key configured.');
      } else if (errorMessage === 'QUOTA_EXHAUSTED') {
        setters.setError('AI Quota exceeded. Please wait a moment or upgrade your Gemini plan at aistudio.google.com.');
      } else {
        console.error(err);
        setters.setError(errorMessage || 'Failed to remove background.');
      }
    } finally {
      setters.setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (state.generatedImage) {
      downloadImage(state.generatedImage);
    }
  };

  return {
    enhancePrompt,
    generateHeadshot,
    editHeadshot,
    upscaleHeadshot,
    removeBackground,
    handleDownload
  };
}
