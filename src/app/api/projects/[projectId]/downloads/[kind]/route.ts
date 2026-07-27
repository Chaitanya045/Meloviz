import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { Readable } from 'node:stream';

import { notFound } from 'next/navigation';

import { getFinalOutputPath, getPreviewOutputPath, readProject } from '@/lib/server/projects';

export const dynamic = 'force-dynamic';


export async function GET(_request: Request, context: RouteContext<'/api/projects/[projectId]/downloads/[kind]'>) {
  const { projectId, kind } = await context.params;
  if (kind !== 'preview' && kind !== 'final') {
    notFound();
  }

  const project = await readProject(projectId);
  if (!project) {
    notFound();
  }

  const filePath = kind === 'preview' ? getPreviewOutputPath(projectId) : getFinalOutputPath(projectId);
  let fileStat;
  try {
    fileStat = await stat(filePath);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      notFound();
    }

    throw error;
  }

  const titleSlug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'meloviz';
  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream<Uint8Array>;

  return new Response(stream, {
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(fileStat.size),
      'Content-Disposition': `attachment; filename="${titleSlug}-${kind}.mp4"`,
    },
  });
}
