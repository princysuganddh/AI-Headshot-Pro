import { useState } from 'react';
import { BatchItem, ImageState } from '@/lib/types';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { constructHeadshotPrompt, PromptConfig, extractPromptConfig } from '@/lib/services/promptService';
import { generateHeadshotImage } from '@/lib/services/geminiService';
import { fileToImageState } from '@/lib/services/imageService';

export function useBatchProcessor() {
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
          originalImage: imageState,
          retryCount: 0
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

    const CONCURRENCY_LIMIT = 2; // Reduced for safety
    const MAX_RETRIES = 3;
    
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
      } catch (error: any) {
        console.error("Batch error:", error);
        
        const isRateLimit = error.message?.includes('429') || error.message?.includes('Too Many Requests');
        const currentRetry = item.retryCount || 0;

        if (isRateLimit && currentRetry < MAX_RETRIES) {
          const delay = Math.pow(2, currentRetry) * 2000; // Exponential backoff: 2s, 4s, 8s
          
          setBatchQueue(prev => prev.map(qItem => 
            qItem.id === item.id ? { ...qItem, status: 'pending', retryCount: currentRetry + 1, error: `Rate limited. Retrying in ${delay/1000}s...` } : qItem
          ));
          
          await new Promise(resolve => setTimeout(resolve, delay));
          // The item is now back in 'pending' status, so it will be picked up in the next loop iteration or batch call
        } else {
          setBatchQueue(prev => prev.map(qItem => 
            qItem.id === item.id ? { ...qItem, status: 'error', error: error instanceof Error ? error.message : "Failed" } : qItem
          ));
        }
      }
    };

    // Process loop until all items are success or error
    let hasPending = true;
    while (hasPending) {
      const pendingItems = batchQueue.filter(item => item.status === 'pending');
      if (pendingItems.length === 0) {
        hasPending = false;
        break;
      }

      // Process in chunks
      for (let i = 0; i < pendingItems.length; i += CONCURRENCY_LIMIT) {
        const chunk = pendingItems.slice(i, i + CONCURRENCY_LIMIT);
        await Promise.all(chunk.map(item => processItem(item)));
      }
      
      // Re-check pending (some might have been added back due to retries)
      const stillPending = batchQueue.filter(item => item.status === 'pending');
      if (stillPending.length === 0) {
        hasPending = false;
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

  return {
    batchQueue,
    isBatchProcessing,
    addToBatch,
    processBatch,
    removeFromBatch,
    clearBatch
  };
}
