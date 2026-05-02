import { NextResponse } from 'next/server';

import { queueProjectRenderJob } from '@/lib/server/render-job';

export const dynamic = 'force-dynamic';

export async function POST(_request: Request, context: RouteContext<'/api/projects/[projectId]/final'>) {
  try {
    const { projectId } = await context.params;
    const project = await queueProjectRenderJob(projectId, 'final');
    return NextResponse.json({ ok: true, status: project?.jobs.final.status ?? 'queued' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to queue final render.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
