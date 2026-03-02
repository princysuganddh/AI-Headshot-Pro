import { getJobs, updateJob, Job } from './queueService';
import { getAi, cleanupGeminiFiles } from '@/app/actions/geminiActions';

let isProcessing = false;

export async function startQueueWorker() {
  if (isProcessing) return;
  isProcessing = true;
  
  try {
    while (true) {
      const jobs = await getJobs();
      const pendingJob = jobs.find(j => j.status === 'pending');
      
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
  
  let ai;
  try {
    ai = await getAi();
    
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

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: job.aspectRatio,
        }
      }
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
      await cleanupGeminiFiles(ai, [job.sourceName]);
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
      if (ai && job.sourceName) {
        await cleanupGeminiFiles(ai, [job.sourceName]);
      }
    }
  }
}
