import fs from 'fs/promises';
import path from 'path';
import os from 'os';

const QUEUE_DIR = path.join(os.tmpdir(), 'headshot_jobs');

// Ensure the queue directory exists
(async () => {
  try {
    await fs.mkdir(QUEUE_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create queue directory:', error);
  }
})();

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
  thumbnailBase64?: string;
}

async function ensureQueueDir() {
  try {
    await fs.access(QUEUE_DIR);
  } catch {
    await fs.mkdir(QUEUE_DIR, { recursive: true });
  }
}

export async function getJobs(): Promise<Job[]> {
  await ensureQueueDir();
  try {
    const files = await fs.readdir(QUEUE_DIR);
    const jobs: Job[] = [];
    
    // Read files in parallel
    await Promise.all(files.map(async (file) => {
      if (!file.endsWith('.json')) return;
      try {
        const filePath = path.join(QUEUE_DIR, file);
        const data = await fs.readFile(filePath, 'utf-8');
        jobs.push(JSON.parse(data));
      } catch (e) {
        console.warn(`Failed to read job file ${file}:`, e);
      }
    }));
    
    // Sort by creation time descending
    return jobs.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error('Failed to get jobs:', error);
    return [];
  }
}

export async function saveJob(job: Job) {
  await ensureQueueDir();
  const filePath = path.join(QUEUE_DIR, `${job.id}.json`);
  const tempPath = path.join(QUEUE_DIR, `${job.id}.tmp`);
  
  // Write to temp file first then rename for atomic write
  await fs.writeFile(tempPath, JSON.stringify(job, null, 2));
  await fs.rename(tempPath, filePath);
}

export async function addJob(job: Job) {
  await saveJob(job);
}

export async function updateJob(id: string, updates: Partial<Job>) {
  const job = await getJob(id);
  if (job) {
    const updatedJob = { ...job, ...updates };
    await saveJob(updatedJob);
  }
}

export async function getJob(id: string): Promise<Job | undefined> {
  await ensureQueueDir();
  const filePath = path.join(QUEUE_DIR, `${id}.json`);
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return undefined;
  }
}

export async function getNextPendingJob(): Promise<Job | undefined> {
  await ensureQueueDir();
  try {
    const files = await fs.readdir(QUEUE_DIR);
    const jobs: Job[] = [];
    
    await Promise.all(files.map(async (file) => {
      if (!file.endsWith('.json')) return;
      try {
        const filePath = path.join(QUEUE_DIR, file);
        const data = await fs.readFile(filePath, 'utf-8');
        const job = JSON.parse(data);
        if (job.status === 'pending') {
          jobs.push(job);
        }
      } catch (e) {
        // ignore
      }
    }));
    
    if (jobs.length === 0) return undefined;
    
    // Sort by creation time ascending (FIFO)
    jobs.sort((a, b) => a.createdAt - b.createdAt);
    return jobs[0];
  } catch (error) {
    return undefined;
  }
}

export async function deleteJob(id: string) {
  await ensureQueueDir();
  const filePath = path.join(QUEUE_DIR, `${id}.json`);
  try {
    await fs.unlink(filePath);
  } catch (error) {
    // Ignore if file doesn't exist
  }
}

export async function clearJobs() {
  await ensureQueueDir();
  try {
    const files = await fs.readdir(QUEUE_DIR);
    await Promise.all(files.map(file => fs.unlink(path.join(QUEUE_DIR, file))));
  } catch (error) {
    console.error('Failed to clear jobs:', error);
  }
}
