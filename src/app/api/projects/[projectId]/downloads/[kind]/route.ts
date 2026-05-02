import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';

import { notFound } from 'next/navigation';

import { getFinalOutputPath, getPreviewOutputPath, readProject } from '@/lib/server/projects';

export const dynamic = 'force-dynamic';

const toWebStream = (filePath: string) => {
  const stream = createReadStream(filePath);
  return new ReadableStream({
    start(controller) {
      stream.on('data', (chunk) => controller.enqueue(chunk));
      stream.on('end', () => controller.close());
      stream.on('error', (error) => controller.error(error));
    },
    cancel() {
      stream.destroy();
    },
  });
};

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
  const fileStat = await stat(filePath);

  return new Response(toWebStream(filePath), {
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(fileStat.size),
      'Content-Disposition': `attachment; filename="${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${kind}.mp4"`,
    },
  });
}
