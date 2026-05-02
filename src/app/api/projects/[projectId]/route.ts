import { NextResponse } from 'next/server';

import { readProject } from '@/lib/server/projects';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, context: RouteContext<'/api/projects/[projectId]'>) {
  const { projectId } = await context.params;
  const project = await readProject(projectId);

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  return NextResponse.json(project);
}
