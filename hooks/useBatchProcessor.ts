import { useState } from 'react';
import { BatchItem, ImageState } from '@/lib/types';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { constructHeadshotPrompt, PromptConfig, extractPromptConfig } from '@/lib/services/promptService';
import { generateHeadshotImage } from '@/lib/services/geminiService';
import { fileToImageState } from '@/lib/services/imageService';

export function useBatchProcessor(getApiKey: () => string) {
  const store = useCustomizationStore();
  const [batchQueue, setBatchQueue] = useState<BatchItem[]>([]);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);

  const generateSingleImage = async (
    imgData: ImageState, 
    config: Partial<PromptConfig> | null,
    currentSettings: PromptConfig
  ): Promise<ImageState> => {
    const settings = config ? { ...currentSettings, ...config } as PromptConfig : currentSettings;
    const prompt = constructHeadshotPrompt(settings);

    return await generateHeadshotImage(
      getApiKey(),
      prompt,
      imgData,
      settings.referenceImage,
      settings.wardrobeImage,
      settings.selectedRatio
    );
  };

  const addToBatch = async (files: FileList) => {
    const newItems: BatchItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const id = Math.random().toString(36).substring(7);
      try {
        const imageState = await fileToImageState(file);
        newItems.push({
          id,
          file,
          status: 'pending',
          originalImage: imageState
        });
      } catch (error) {
        console.error("Failed to process file for batch:", file.name, error);
      }
    }
    setBatchQueue(prev => [...prev, ...newItems]);
  };

  const processBatch = async () => {
    if (isBatchProcessing || batchQueue.length === 0) return;
    setIsBatchProcessing(true);

    const CONCURRENCY_LIMIT = 3;
    const pendingItems = batchQueue.filter(item => item.status === 'pending');
    
    // Helper to process a single item
    const processItem = async (item: BatchItem) => {
      setBatchQueue(prev => prev.map(qItem => 
        qItem.id === item.id ? { ...qItem, status: 'processing' } : qItem
      ));

      try {
        if (!item.originalImage) throw new Error("No image data");

        const mergedState = store.teamStyleConfig ? { ...store, ...store.teamStyleConfig } : store;
        const configToUse = extractPromptConfig(mergedState);

        const result = await generateSingleImage(item.originalImage!, store.teamStyleConfig, configToUse);

        setBatchQueue(prev => prev.map(qItem => 
          qItem.id === item.id ? { ...qItem, status: 'success', generatedImage: result } : qItem
        ));
      } catch (error) {
        console.error("Batch error:", error);
        setBatchQueue(prev => prev.map(qItem => 
          qItem.id === item.id ? { ...qItem, status: 'error', error: error instanceof Error ? error.message : "Failed" } : qItem
        ));
      }
    };

    // Process in chunks
    for (let i = 0; i < pendingItems.length; i += CONCURRENCY_LIMIT) {
      const chunk = pendingItems.slice(i, i + CONCURRENCY_LIMIT);
      await Promise.all(chunk.map(item => processItem(item)));
    }

    setIsBatchProcessing(false);
  };

  const removeFromBatch = (id: string) => {
    setBatchQueue(prev => prev.filter(item => item.id !== id));
  };

  const clearBatch = () => {
    setBatchQueue([]);
  };

  return {
    batchQueue,
    isBatchProcessing,
    addToBatch,
    processBatch,
    removeFromBatch,
    clearBatch
  };
}
