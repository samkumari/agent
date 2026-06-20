import { NextRequest } from 'next/server';
import { runResearchGraph } from '@/lib/agents/graph';
import { createSSEStream } from '@/lib/utils/export';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function POST(request: NextRequest) {
  const { companyName, skipConflictCheck = false } = await request.json();

  if (!companyName) {
    return new Response(JSON.stringify({ error: 'companyName is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { stream, emit, close } = createSSEStream();

  // Run the graph asynchronously, streaming progress
  (async () => {
    try {
      const onProgress = (step: string, message: string, status: 'running' | 'done' | 'error') => {
        emit('progress', { step, message, status });
      };

      const result = await runResearchGraph(
        companyName,
        Boolean(skipConflictCheck),
        onProgress
      );

      if (result.error) {
        emit('error', { message: result.error });
      } else if (result.conflictInfo?.hasConflicts && !skipConflictCheck) {
        // Pause for human-in-the-loop
        emit('conflict', result.conflictInfo);
      } else if (result.plan) {
        emit('plan', result.plan);
      }

      emit('done', null);
    } catch (err) {
      emit('error', { message: err instanceof Error ? err.message : 'Unknown error' });
      emit('done', null);
    } finally {
      close();
    }
  })();

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
