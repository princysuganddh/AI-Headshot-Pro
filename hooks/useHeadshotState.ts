import { useState } from 'react';
import { ImageState, HistoryItem } from '@/lib/types';

export function useHeadshotState() {
  const [originalImage, setOriginalImage] = useState<ImageState | null>(null);
  const [croppedImage, setCroppedImage] = useState<ImageState | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [isWebcamOpen, setIsWebcamOpen] = useState(false);
  
  const [generatedImage, setGeneratedImage] = useState<ImageState | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Crafting your professional look...');
  const [faceValidationWarning, setFaceValidationWarning] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  return {
    originalImage, setOriginalImage,
    croppedImage, setCroppedImage,
    isCropping, setIsCropping,
    isWebcamOpen, setIsWebcamOpen,
    generatedImage, setGeneratedImage,
    history, setHistory,
    activeHistoryId, setActiveHistoryId,
    isGenerating, setIsGenerating,
    loadingMessage, setLoadingMessage,
    faceValidationWarning, setFaceValidationWarning,
    isEditing, setIsEditing,
    isEnhancingPrompt, setIsEnhancingPrompt,
    editPrompt, setEditPrompt,
    error, setError
  };
}
