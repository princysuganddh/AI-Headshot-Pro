import fs from 'fs/promises';
import path from 'path';
import os from 'os';

const QUEUE_FILE = path.join(os.tmpdir(), 'headshot_jobs.json');

export interface Job {
  id: string;
  status: 'pending' | 'processing' | 'success' | 'error';
  prompt: string;
  sourceUri: string;
  sourceName?: string;
  sourceMimeType: string;
  referenceUri?: string;
  referenceName?: string;
  referenceMimeType?: string;
  wardrobeUri?: string;
  wardrobeName?: string;
  wardrobeMimeType?: string;
  aspectRatio: string;
  resultBase64?: string;
  resultMimeType?: string;
  error?: string;
  createdAt: number;
  retryCount: number;
  originalImageBase64?: string; // Storing a small thumbnail or the original for UI display if needed, but better to avoid large base64.
  // We'll store a small thumbnail for UI
  thumbnailBase64?: string;
}

export async function getJobs(): Promise<Job[]> {
  try {
    const data = await fs.readFile(QUEUE_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export async function saveJobs(jobs: Job[]) {
  await fs.writeFile(QUEUE_FILE, JSON.stringify(jobs));
}

export async function addJob(job: Job) {
  const jobs = await getJobs();
  jobs.push(job);
  await saveJobs(jobs);
}

export async function updateJob(id: string, updates: Partial<Job>) {
  const jobs = await getJobs();
  const index = jobs.findIndex(j => j.id === id);
  if (index !== -1) {
    jobs[index] = { ...jobs[index], ...updates };
    await saveJobs(jobs);
  }
}

export async function getJob(id: string): Promise<Job | undefined> {
  const jobs = await getJobs();
  return jobs.find(j => j.id === id);
}

export async function deleteJob(id: string) {
  const jobs = await getJobs();
  const filtered = jobs.filter(j => j.id !== id);
  await saveJobs(filtered);
}

export async function clearJobs() {
  await saveJobs([]);
}
