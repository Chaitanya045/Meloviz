import Link from 'next/link';
import { ArrowLeft, CalendarDays, Captions, Download, FileAudio, ImageIcon, MonitorPlay, Type, Video } from 'lucide-react';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';

import { AppHeader } from '@/components/app-header';
import { ExportActions } from '@/components/export-actions';
import { ProjectStatusPoll } from '@/components/project-status-poll';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { readProject } from '@/lib/server/projects';

type ProjectPageProps = {
  params: Promise<{ projectId: string }>;
};

export default async function ProjectPage({ params }: ProjectPageProps) {
  await connection();
  const { projectId } = await params;
  const project = await readProject(projectId);

  if (!project) {
    notFound();
  }

  const hasPreview = Boolean(project.preview.relativePath);
  const hasFinal = Boolean(project.final.relativePath);
  const shouldPoll =
    ['queued', 'running'].includes(project.jobs.preview.status) ||
    ['queued', 'running'].includes(project.jobs.final.status);

  return (
    <div className="min-h-screen bg-muted/30">
      <AppHeader />
      <ProjectStatusPoll projectId={project.id} shouldPoll={shouldPoll} />

      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <Button asChild variant="ghost" className="-ml-2 h-11">
          <Link href="/">
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Back to projects
          </Link>
        </Button>

        <header className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant={project.status === 'failed' ? 'destructive' : 'secondary'} className="capitalize">
                {project.status}
              </Badge>
              <Badge variant="outline" className="capitalize">
                {project.lyricsStyle} lyrics
              </Badge>
            </div>
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{project.title}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              Review render status, preview the result, and download completed exports.
            </p>
          </div>

          <ExportActions projectId={project.id} hasPreview={hasPreview} />
        </header>

        <section className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Project details</CardTitle>
                <CardDescription>Source and visual configuration.</CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <FileAudio className="mt-0.5 size-4 text-muted-foreground" aria-hidden="true" />
                    <div className="min-w-0">
                      <dt className="text-xs text-muted-foreground">Audio</dt>
                      <dd className="mt-1 truncate font-medium">{project.assets.audioFileName ?? 'Not uploaded'}</dd>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <Captions className="mt-0.5 size-4 text-muted-foreground" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Lyrics source</dt>
                      <dd className="mt-1 font-medium">{project.hasLyricsFile ? 'Uploaded file' : 'Audio transcription'}</dd>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <Type className="mt-0.5 size-4 text-muted-foreground" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Lyrics style</dt>
                      <dd className="mt-1 font-medium capitalize">{project.lyricsStyle}</dd>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <ImageIcon className="mt-0.5 size-4 text-muted-foreground" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Background</dt>
                      <dd className="mt-1 font-medium capitalize">{project.background.mode.replaceAll('-', ' ')}</dd>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <CalendarDays className="mt-0.5 size-4 text-muted-foreground" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Created</dt>
                      <dd className="mt-1 font-medium">{new Date(project.createdAt).toLocaleString()}</dd>
                    </div>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Render status</CardTitle>
                <CardDescription>Jobs refresh automatically while running.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm">Preview</span>
                  <Badge variant={project.jobs.preview.status === 'failed' ? 'destructive' : 'outline'} className="capitalize">
                    {project.jobs.preview.status}
                  </Badge>
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm">Final</span>
                  <Badge variant={project.jobs.final.status === 'failed' ? 'destructive' : 'outline'} className="capitalize">
                    {project.jobs.final.status}
                  </Badge>
                </div>

                {project.jobs.preview.error ? (
                  <Alert variant="destructive">
                    <AlertTitle>Preview failed</AlertTitle>
                    <AlertDescription>{project.jobs.preview.error}</AlertDescription>
                  </Alert>
                ) : null}

                {project.jobs.final.error ? (
                  <Alert variant="destructive">
                    <AlertTitle>Final render failed</AlertTitle>
                    <AlertDescription>{project.jobs.final.error}</AlertDescription>
                  </Alert>
                ) : null}
              </CardContent>
            </Card>
          </aside>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Preview export</CardTitle>
                <CardDescription>A quick review pass for timing, style, and background.</CardDescription>
                {hasPreview ? (
                  <CardAction>
                    <Button asChild variant="outline">
                      <a href={`/api/projects/${project.id}/downloads/preview`}>
                        <Download data-icon="inline-start" aria-hidden="true" />
                        Download
                      </a>
                    </Button>
                  </CardAction>
                ) : null}
              </CardHeader>
              <CardContent>
                {hasPreview ? (
                  <video controls className="aspect-video w-full rounded-lg bg-black" src={project.preview.relativePath ?? undefined} />
                ) : (
                  <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed bg-muted/40 px-6 text-center">
                    <span className="flex size-11 items-center justify-center rounded-lg bg-background ring-1 ring-foreground/10">
                      <MonitorPlay className="size-5 text-muted-foreground" aria-hidden="true" />
                    </span>
                    <p className="mt-4 font-medium">No preview yet</p>
                    <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                      Export a preview to review the first 30 seconds before creating the final video.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Final export</CardTitle>
                <CardDescription>The complete 1080p lyric video.</CardDescription>
                {hasFinal ? (
                  <CardAction>
                    <Button asChild variant="outline">
                      <a href={`/api/projects/${project.id}/downloads/final`}>
                        <Download data-icon="inline-start" aria-hidden="true" />
                        Download
                      </a>
                    </Button>
                  </CardAction>
                ) : null}
              </CardHeader>
              <CardContent>
                {hasFinal ? (
                  <video controls className="aspect-video w-full rounded-lg bg-black" src={project.final.relativePath ?? undefined} />
                ) : (
                  <div className="flex min-h-52 flex-col items-center justify-center rounded-lg border border-dashed bg-muted/40 px-6 text-center">
                    <span className="flex size-11 items-center justify-center rounded-lg bg-background ring-1 ring-foreground/10">
                      <Video className="size-5 text-muted-foreground" aria-hidden="true" />
                    </span>
                    <p className="mt-4 font-medium">No final export yet</p>
                    <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                      Create a preview first, or continue directly to the final render.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
