import { NextRequest, NextResponse } from 'next/server';
import { getJobs } from '@/lib/services/queueService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      // Send initial connection message
      controller.enqueue(encoder.encode('event: connected\ndata: true\n\n'));

      let previousJobsStr = '';
      
      // Loop to check for updates
      // In a real production app, this would subscribe to Redis/PubSub.
      // For this file-based MVP, we poll the file system efficiently.
      const interval = setInterval(async () => {
        try {
          const jobs = await getJobs();
          
          // Create a lightweight status payload
          const statusPayload = jobs.map(job => ({
            id: job.id,
            status: job.status,
            error: job.error,
            retryCount: job.retryCount,
            hasResult: !!job.resultBase64
          }));
          
          const currentJobsStr = JSON.stringify(statusPayload);
          
          // Only send data if something changed
          if (currentJobsStr !== previousJobsStr) {
            controller.enqueue(encoder.encode(`data: ${currentJobsStr}\n\n`));
            previousJobsStr = currentJobsStr;
          }
        } catch (error) {
          console.error('SSE Error:', error);
          // Don't close stream on error, just retry next tick
        }
      }, 3000); // Check every 3 seconds

      // Cleanup when client disconnects
      req.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    }
  });

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    },
  });
}
