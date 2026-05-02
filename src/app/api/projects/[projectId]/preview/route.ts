import { NextResponse } from 'next/server';

import { queueProjectRenderJob } from '@/lib/server/render-job';

export const dynamic = 'force-dynamic';

export async function POST(_request: Request, context: RouteContext<'/api/projects/[projectId]/preview'>) {
  try {
    const { projectId } = await context.params;
    const project = await queueProjectRenderJob(projectId, 'preview');
    return NextResponse.json({ ok: true, status: project?.jobs.preview.status ?? 'queued' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to queue preview render.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
