"use server";

import { randomUUID } from 'crypto';
import { addJob, getJobs, getJob, deleteJob, clearJobs, Job } from '@/lib/services/queueService';
import { getAi, uploadFileToGemini, cleanupGeminiFiles } from '@/app/actions/geminiActions';
import { startQueueWorker } from '@/lib/services/queueWorker';

export async function addBatchJobsAction(formData: FormData) {
  const prompt = formData.get('prompt') as string;
  const aspectRatio = formData.get('aspectRatio') as string || '1:1';
  
  // These are shared across the batch
  const referenceImage = formData.get('referenceImage') as File | null;
  const wardrobeImage = formData.get('wardrobeImage') as File | null;
  
  const { ai } = await getAi();
  
  let referenceUri, referenceName, referenceMimeType;
  if (referenceImage) {
    const refUpload = await uploadFileToGemini(referenceImage, ai);
    referenceUri = refUpload.uri;
    referenceName = refUpload.name;
    referenceMimeType = refUpload.mimeType;
  }
  
  let wardrobeUri, wardrobeName, wardrobeMimeType;
  if (wardrobeImage) {
    const wardUpload = await uploadFileToGemini(wardrobeImage, ai);
    wardrobeUri = wardUpload.uri;
    wardrobeName = wardUpload.name;
    wardrobeMimeType = wardUpload.mimeType;
  }

  // Find all source images (they are appended as sourceImage_0, sourceImage_1, etc.)
  let i = 0;
  const addedJobIds: string[] = [];
  
  while (formData.has(`sourceImage_${i}`)) {
    const sourceImage = formData.get(`sourceImage_${i}`) as File;
    const thumbnailBase64 = formData.get(`thumbnail_${i}`) as string;
    
    const sourceUpload = await uploadFileToGemini(sourceImage, ai);
    
    const job: Job = {
      id: randomUUID(),
      status: 'pending',
      prompt,
      sourceUri: sourceUpload.uri || '',
      sourceName: sourceUpload.name,
      sourceMimeType: sourceUpload.mimeType || 'image/jpeg',
      referenceUri,
      referenceName,
      referenceMimeType,
      wardrobeUri,
      wardrobeName,
      wardrobeMimeType,
      aspectRatio,
      createdAt: Date.now(),
      retryCount: 0,
      thumbnailBase64
    };
    
    await addJob(job);
    addedJobIds.push(job.id);
    i++;
  }
  
  // Start the background worker (fire and forget)
  startQueueWorker().catch(console.error);
  
  return addedJobIds;
}

export async function getBatchJobsStatusAction() {
  const jobs = await getJobs();
  // Strip out heavy base64 payloads to save massive bandwidth during polling
  return jobs.map(job => ({
    id: job.id,
    status: job.status,
    error: job.error,
    retryCount: job.retryCount,
    hasResult: !!job.resultBase64
  }));
}

export async function getJobResultAction(id: string) {
  const job = await getJob(id);
  if (!job) return null;
  return {
    resultBase64: job.resultBase64,
    resultMimeType: job.resultMimeType
  };
}

export async function deleteJobAction(id: string) {
  try {
    const job = await getJob(id);
    if (job && job.sourceName) {
      const { ai } = await getAi();
      await cleanupGeminiFiles(ai, [job.sourceName]);
    }
  } catch (e) {
    console.error("Failed to cleanup file for deleted job", e);
  }
  await deleteJob(id);
}

export async function clearJobsAction() {
  try {
    const jobs = await getJobs();
    const filesToDelete = new Set<string>();
    
    jobs.forEach(job => {
      if (job.sourceName) filesToDelete.add(job.sourceName);
      if (job.referenceName) filesToDelete.add(job.referenceName);
      if (job.wardrobeName) filesToDelete.add(job.wardrobeName);
    });
    
    if (filesToDelete.size > 0) {
      const { ai } = await getAi();
      await cleanupGeminiFiles(ai, Array.from(filesToDelete));
    }
  } catch (e) {
    console.error("Failed to cleanup files for cleared jobs", e);
  }
  await clearJobs();
}

