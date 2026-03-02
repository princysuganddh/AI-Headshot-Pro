"use server";

import { randomUUID } from 'crypto';
import { addJob, getJobs, deleteJob, clearJobs, Job } from '@/lib/services/queueService';
import { getAi, uploadFileToGemini } from '@/app/actions/geminiActions';
import { startQueueWorker } from '@/lib/services/queueWorker';

export async function addBatchJobsAction(formData: FormData) {
  const prompt = formData.get('prompt') as string;
  const aspectRatio = formData.get('aspectRatio') as string || '1:1';
  
  // These are shared across the batch
  const referenceImage = formData.get('referenceImage') as File | null;
  const wardrobeImage = formData.get('wardrobeImage') as File | null;
  
  const ai = await getAi();
  
  let referenceUri, referenceMimeType;
  if (referenceImage) {
    const refUpload = await uploadFileToGemini(referenceImage, ai);
    referenceUri = refUpload.uri;
    referenceMimeType = refUpload.mimeType;
  }
  
  let wardrobeUri, wardrobeMimeType;
  if (wardrobeImage) {
    const wardUpload = await uploadFileToGemini(wardrobeImage, ai);
    wardrobeUri = wardUpload.uri;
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
      sourceMimeType: sourceUpload.mimeType || 'image/jpeg',
      referenceUri,
      referenceMimeType,
      wardrobeUri,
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

export async function getBatchJobsAction() {
  return await getJobs();
}

export async function deleteJobAction(id: string) {
  await deleteJob(id);
}

export async function clearJobsAction() {
  await clearJobs();
}
