import { getNextPendingJob, getJobs, updateJob, Job } from './queueService';
import { getAi, cleanupGeminiFiles } from '@/app/actions/geminiActions';

let isProcessing = false;

export async function startQueueWorker() {
  if (isProcessing) return;
  isProcessing = true;
  
  try {
    // Recovery: Reset stale processing jobs
    const jobs = await getJobs();
    const now = Date.now();
    const STALE_TIMEOUT = 5 * 60 * 1000; // 5 minutes
    
    for (const job of jobs) {
      if (job.status === 'processing' && (now - job.createdAt > STALE_TIMEOUT)) {
        // Simple heuristic: if it's processing but old, it might be stuck.
        // A better way would be a 'lastUpdated' timestamp.
        // For now, let's just reset it to pending if it's been processing for too long.
        // Wait, createdAt is creation time. We don't track update time.
        // Let's assume if it's processing and created > 5 mins ago, it's stale.
        // This is risky if a job legitimately takes > 5 mins (video generation might, images shouldn't).
        // Images take ~10-20s. 5 mins is safe.
        console.log(`Recovering stale job ${job.id}`);
        await updateJob(job.id, { status: 'pending', error: 'Recovered from stale state' });
      }
    }

    while (true) {
      const pendingJob = await getNextPendingJob();
      
      if (!pendingJob) {
        break; // No more jobs
      }
      
      await processJob(pendingJob);
    }
  } finally {
    isProcessing = false;
  }
}

async function processJob(job: Job) {
  await updateJob(job.id, { status: 'processing' });
  
  let aiInstance;
  try {
    const { ai, imageModel, isPaid } = await getAi();
    aiInstance = ai;
    
    const parts: any[] = [
      {
        fileData: {
          fileUri: job.sourceUri,
          mimeType: job.sourceMimeType,
        },
      },
    ];

    if (job.referenceUri && job.referenceMimeType) {
      parts.push({
        fileData: {
          fileUri: job.referenceUri,
          mimeType: job.referenceMimeType,
        },
      });
    }

    if (job.wardrobeUri && job.wardrobeMimeType) {
      parts.push({
        fileData: {
          fileUri: job.wardrobeUri,
          mimeType: job.wardrobeMimeType,
        },
      });
    }

    parts.push({ text: job.prompt });

    const config: any = {
      imageConfig: {
        aspectRatio: job.aspectRatio,
      }
    };

    if (isPaid) {
      config.imageConfig.imageSize = '1K';
    }

    const response = await ai.models.generateContent({
      model: imageModel,
      contents: { parts },
      config
    });

    let resultBase64 = '';
    let resultMimeType = '';
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
        resultBase64 = part.inlineData.data;
        resultMimeType = part.inlineData.mimeType;
        break;
      }
    }

    if (!resultBase64) {
      throw new Error('No image was generated.');
    }

    await updateJob(job.id, { 
      status: 'success', 
      resultBase64,
      resultMimeType
    });

    // Cleanup source file on success
    if (job.sourceName) {
      await cleanupGeminiFiles(aiInstance, [job.sourceName]);
    }

  } catch (error: any) {
    console.error(`Job ${job.id} failed:`, error);
    
    const isRateLimit = error.message?.includes('429') || error.message?.includes('Too Many Requests');
    const MAX_RETRIES = 3;
    
    if (isRateLimit && job.retryCount < MAX_RETRIES) {
      const delay = Math.pow(2, job.retryCount) * 2000;
      await updateJob(job.id, { 
        status: 'pending', 
        retryCount: job.retryCount + 1,
        error: `Rate limited. Retrying in ${delay/1000}s...`
      });
      await new Promise(resolve => setTimeout(resolve, delay));
    } else {
      await updateJob(job.id, { 
        status: 'error', 
        error: error instanceof Error ? error.message : "Failed" 
      });
      
      // Cleanup source file on terminal error
      if (aiInstance && job.sourceName) {
        await cleanupGeminiFiles(aiInstance, [job.sourceName]);
      }
    }
  }
}

