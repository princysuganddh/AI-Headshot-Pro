import { useState, useEffect, useCallback, useRef } from 'react';
import { BatchItem, ImageState } from '@/lib/types';
import { useCustomizationStore } from '@/store/useCustomizationStore';
import { constructHeadshotPrompt, extractPromptConfig } from '@/lib/services/promptService';
import { fileToImageState, base64ToImageState } from '@/lib/services/imageService';
import { addBatchJobsAction, getJobResultAction, deleteJobAction, clearJobsAction } from '@/app/actions/queueActions';
import { validateFaceInImageClient } from '@/lib/services/faceDetectionService';

export function useBatchProcessor() {
  const store = useCustomizationStore();
  const [batchQueue, setBatchQueue] = useState<BatchItem[]>([]);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  // SSE Connection for real-time updates
  useEffect(() => {
    if (isBatchProcessing && !eventSourceRef.current) {
      console.log("Opening SSE connection...");
      const es = new EventSource('/api/batch/events');
      eventSourceRef.current = es;

      es.onmessage = async (event) => {
        try {
          const serverJobs = JSON.parse(event.data);
          
          // We need to fetch results for newly successful jobs
          const jobsToFetch = serverJobs.filter((sj: any) => 
            sj.status === 'success' && 
            sj.hasResult && 
            !batchQueue.find(q => q.id === sj.id)?.generatedImage
          );
          
          const results = await Promise.all(
            jobsToFetch.map(async (sj: any) => {
              const res = await getJobResultAction(sj.id);
              return { id: sj.id, result: res };
            })
          );
          
          setBatchQueue(prevQueue => {
            const newQueue = [...prevQueue];
            let allDone = true;
            let queueChanged = false;
            
            for (let i = 0; i < newQueue.length; i++) {
              const item = newQueue[i];
              const serverJob = serverJobs.find((j: any) => j.id === item.id);
              if (!serverJob) continue;
              
              if (serverJob.status === 'pending' || serverJob.status === 'processing') {
                allDone = false;
              }
              
              let generatedImage = item.generatedImage;
              let status = serverJob.status;
              let error = serverJob.error;
              
              if (serverJob.status === 'success' && serverJob.hasResult && !generatedImage) {
                const fetchedResult = results.find(r => r.id === serverJob.id)?.result;
                if (fetchedResult && fetchedResult.resultBase64) {
                  generatedImage = base64ToImageState(fetchedResult.resultBase64, fetchedResult.resultMimeType || 'image/jpeg');
                }
              }
              
              if (
                item.status !== status || 
                item.error !== error || 
                item.retryCount !== serverJob.retryCount ||
                (!item.generatedImage && generatedImage)
              ) {
                queueChanged = true;
                newQueue[i] = {
                  ...item,
                  status: status as any,
                  error,
                  retryCount: serverJob.retryCount,
                  generatedImage
                };
              }
            }
            
            if (allDone && newQueue.length > 0) {
              setIsBatchProcessing(false);
              es.close();
              eventSourceRef.current = null;
            }
            
            return queueChanged ? newQueue : prevQueue;
          });
        } catch (error) {
          console.error("Failed to parse SSE message:", error);
        }
      };

      es.onerror = (err) => {
        console.error("SSE Error:", err);
        es.close();
        eventSourceRef.current = null;
      };
    }
    
    return () => {
      if (!isBatchProcessing && eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [isBatchProcessing, batchQueue]);

  // Separate effect for validating newly generated images in the batch
  useEffect(() => {
    batchQueue.forEach(async (item) => {
      if (item.status === 'success' && item.generatedImage && !item.error && !item.isValidated) {
        // Mark as validated to prevent infinite loop
        setBatchQueue(prev => prev.map(q => q.id === item.id ? { ...q, isValidated: true } : q));
        
        const validation = await validateFaceInImageClient(item.generatedImage);
        if (!validation.isValid) {
          setBatchQueue(prev => prev.map(q => 
            q.id === item.id ? { 
              ...q, 
              status: 'error', 
              error: `Quality check failed: ${validation.feedback}` 
            } : q
          ));
        }
      }
    });
  }, [batchQueue]);

  const addToBatch = async (files: FileList) => {
    const newItems: BatchItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const id = Math.random().toString(36).substring(7); // Temporary ID until server assigns one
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
    const pendingItems = batchQueue.filter(item => item.status === 'pending');
    if (isBatchProcessing || pendingItems.length === 0) return;
    
    setIsBatchProcessing(true);

    try {
      const formData = new FormData();
      
      const mergedState = store.teamStyleConfig ? { ...store, ...store.teamStyleConfig } : store;
      const configToUse = extractPromptConfig(mergedState);
      const prompt = constructHeadshotPrompt(configToUse);
      
      formData.append('prompt', prompt);
      formData.append('aspectRatio', configToUse.selectedRatio);
      
      if (configToUse.referenceImage?.file) {
        formData.append('referenceImage', configToUse.referenceImage.file);
      }
      if (configToUse.wardrobeImage?.file) {
        formData.append('wardrobeImage', configToUse.wardrobeImage.file);
      }

      pendingItems.forEach((item, index) => {
        formData.append(`sourceImage_${index}`, item.file);
        // We could append a small thumbnail here if needed
      });

      const serverJobIds = await addBatchJobsAction(formData);
      
      // Update local queue with real server IDs
      setBatchQueue(prev => {
        const newQueue = [...prev];
        let idIndex = 0;
        for (let i = 0; i < newQueue.length; i++) {
          if (newQueue[i].status === 'pending' && idIndex < serverJobIds.length) {
            newQueue[i].id = serverJobIds[idIndex];
            idIndex++;
          }
        }
        return newQueue;
      });
      
    } catch (error) {
      console.error("Failed to start batch process:", error);
      setIsBatchProcessing(false);
      // Mark all pending as error
      setBatchQueue(prev => prev.map(item => 
        item.status === 'pending' ? { ...item, status: 'error', error: 'Failed to start job on server' } : item
      ));
    }
  };

  const removeFromBatch = async (id: string) => {
    setBatchQueue(prev => prev.filter(item => item.id !== id));
    try {
      await deleteJobAction(id);
    } catch (e) {
      console.error("Failed to delete job on server", e);
    }
  };

  const clearBatch = async () => {
    setBatchQueue([]);
    try {
      await clearJobsAction();
    } catch (e) {
      console.error("Failed to clear jobs on server", e);
    }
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
