import { useCustomizationStore } from '@/store/useCustomizationStore';
import { fileToImageState, base64ToImageState } from '@/lib/services/imageService';
import { useHeadshotState } from './useHeadshotState';
import { useBatchProcessor } from './useBatchProcessor';
import { useHeadshotActions } from './useHeadshotActions';

export function useHeadshotGenerator() {
  const store = useCustomizationStore();
  const getApiKey = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('gemini_api_key');
      if (stored) return stored;
    }
    return process.env.NEXT_PUBLIC_GEMINI_API_KEY as string;
  };

  // 1. Core State
  const state = useHeadshotState();

  // 2. Batch Processor
  const batchProcessor = useBatchProcessor(getApiKey);

  // 3. Actions (API calls)
  const actions = useHeadshotActions(
    {
      originalImage: state.originalImage,
      croppedImage: state.croppedImage,
      generatedImage: state.generatedImage,
      activeHistoryId: state.activeHistoryId,
      editPrompt: state.editPrompt,
      history: state.history,
    },
    {
      setGeneratedImage: state.setGeneratedImage,
      setHistory: state.setHistory,
      setActiveHistoryId: state.setActiveHistoryId,
      setIsGenerating: state.setIsGenerating,
      setLoadingMessage: state.setLoadingMessage,
      setError: state.setError,
      setFaceValidationWarning: state.setFaceValidationWarning,
      setIsEditing: state.setIsEditing,
      setEditPrompt: state.setEditPrompt,
      setIsEnhancingPrompt: state.setIsEnhancingPrompt,
    },
    getApiKey
  );

  // 4. File & Webcam Handlers
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement> | { target: { files: FileList } }) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (store.isTeamMode && (files.length > 1 || batchProcessor.batchQueue.length > 0)) {
      batchProcessor.addToBatch(files);
      return;
    }

    const file = files[0];
    if (!file) return;

    try {
      const imageState = await fileToImageState(file);
      state.setOriginalImage(imageState);
      state.setCroppedImage(null);
      state.setIsCropping(true);
      state.setGeneratedImage(null);
      state.setActiveHistoryId(null);
      state.setError(null);
    } catch (err) {
      state.setError(err instanceof Error ? err.message : 'Failed to upload image');
    }
  };

  const handleWebcamCapture = (imageSrc: string) => {
    const match = imageSrc.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (match) {
      const imageState = base64ToImageState(match[2], match[1], `webcam-${Date.now()}.png`);
      state.setOriginalImage(imageState);
      state.setCroppedImage(null);
      state.setIsCropping(true);
      state.setGeneratedImage(null);
      state.setActiveHistoryId(null);
      state.setError(null);
      state.setIsWebcamOpen(false);
    }
  };

  const handleCropComplete = (croppedDataUrl: string) => {
    const match = croppedDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (match) {
      const imageState = base64ToImageState(match[2], match[1], `cropped-${Date.now()}.png`);
      state.setCroppedImage(imageState);
      state.setIsCropping(false);
    }
  };

  // 5. History Navigation Logic
  const loadHistoryItem = (id: string) => {
    const item = state.history.find(h => h.id === id);
    if (item) {
      state.setOriginalImage(item.originalImage);
      state.setCroppedImage(null);
      state.setGeneratedImage(item.generatedImage);
      store.setField('selectedStyle', item.styleId);
      state.setActiveHistoryId(item.id);
    }
  };

  const activeItem = state.history.find(h => h.id === state.activeHistoryId);
  const canUndo = activeItem ? activeItem.editIndex > 0 : false;
  const canRedo = activeItem ? activeItem.editIndex < activeItem.editStack.length - 1 : false;

  const undoEdit = () => {
    if (!canUndo || !state.activeHistoryId) return;
    state.setHistory(prev => prev.map(item => {
      if (item.id === state.activeHistoryId) {
        const newIndex = item.editIndex - 1;
        const prevImage = item.editStack[newIndex];
        state.setGeneratedImage(prevImage);
        return { ...item, generatedImage: prevImage, editIndex: newIndex };
      }
      return item;
    }));
  };

  const redoEdit = () => {
    if (!canRedo || !state.activeHistoryId) return;
    state.setHistory(prev => prev.map(item => {
      if (item.id === state.activeHistoryId) {
        const newIndex = item.editIndex + 1;
        const nextImage = item.editStack[newIndex];
        state.setGeneratedImage(nextImage);
        return { ...item, generatedImage: nextImage, editIndex: newIndex };
      }
      return item;
    }));
  };

  const jumpToHistoryState = (index: number) => {
    if (!state.activeHistoryId) return;
    state.setHistory(prev => prev.map(item => {
      if (item.id === state.activeHistoryId) {
        if (index >= 0 && index < item.editStack.length) {
          const targetImage = item.editStack[index];
          state.setGeneratedImage(targetImage);
          return { ...item, generatedImage: targetImage, editIndex: index };
        }
      }
      return item;
    }));
  };

  return {
    // State
    ...state,
    
    // Batch
    ...batchProcessor,

    // Actions
    ...actions,

    // Handlers
    handleFileUpload,
    handleWebcamCapture,
    handleCropComplete,
    
    // History
    loadHistoryItem,
    undoEdit,
    redoEdit,
    canUndo,
    canRedo,
    activeHistoryItem: activeItem,
    jumpToHistoryState,
  };
}
