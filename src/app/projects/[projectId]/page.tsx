import Link from 'next/link';
import { ArrowLeft, CalendarDays, Captions, Download, FileAudio, ImageIcon, MonitorPlay, Radio, Type, Video } from 'lucide-react';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';

import { AppHeader } from '@/components/app-header';
import { ExportActions } from '@/components/export-actions';
import { ProjectStatusPoll } from '@/components/project-status-poll';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader } from '@/components/ui/card';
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
    <div className="min-h-screen overflow-x-clip bg-newsprint">
      <AppHeader />
      <ProjectStatusPoll projectId={project.id} shouldPoll={shouldPoll} />

      <main className="mx-auto w-full max-w-[1200px] px-5 py-10 lg:px-8 lg:py-14">
        <Button asChild variant="ghost" className="retro-focus -ml-3 h-11 font-mono text-xs font-bold tracking-wider uppercase hover:bg-secondary">
          <Link href="/">
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Back to the archive
          </Link>
        </Button>

        <header className="retro-panel mt-7 grid gap-7 bg-secondary p-6 shadow-[10px_10px_0_var(--retro-surface)] lg:grid-cols-[1fr_auto] lg:items-end lg:p-8">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge className="border-[3px] border-surface bg-surface px-3 py-2 font-mono text-[10px] text-newsprint capitalize">
                {project.status}
              </Badge>
              <Badge className="border-[3px] border-surface bg-newsprint px-3 py-2 font-mono text-[10px] text-surface capitalize">
                {project.lyricsStyle} lyrics
              </Badge>
            </div>
            <p className="retro-kicker text-groove-orange">Master tape · {project.id.slice(-8).toUpperCase()}</p>
            <h1 className="mt-3 max-w-3xl font-heading text-[clamp(2.75rem,6vw,5rem)] leading-[0.92] text-balance">{project.title}</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-sepia">
              Review the signal, cut a preview, and download the finished master.
            </p>
          </div>

          <ExportActions projectId={project.id} hasPreview={hasPreview} />
        </header>

        <section className="mt-12 grid items-start gap-8 lg:grid-cols-[330px_1fr]">
          <aside className="space-y-8">
            <Card className="retro-panel gap-0 bg-paper py-0 shadow-none">
              <CardHeader className="border-b-[3px] border-surface bg-groove-orange px-5 py-4 text-newsprint">
                <p className="retro-kicker">Tape sleeve</p>
                <p className="font-heading text-3xl leading-none">Project notes</p>
              </CardHeader>
              <CardContent className="p-5">
                <dl className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <FileAudio className="mt-0.5 size-4 text-groove-orange" aria-hidden="true" />
                    <div className="min-w-0">
                      <dt className="retro-kicker text-[9px] text-sepia">Audio</dt>
                      <dd className="mt-1 truncate font-extrabold">{project.assets.audioFileName ?? 'Not uploaded'}</dd>
                    </div>
                  </div>
                  <Separator className="bg-surface" />
                  <div className="flex items-start gap-3">
                    <Captions className="mt-0.5 size-4 text-groove-orange" aria-hidden="true" />
                    <div>
                      <dt className="retro-kicker text-[9px] text-sepia">Lyrics source</dt>
                      <dd className="mt-1 font-extrabold">{project.hasLyricsFile ? 'Uploaded sheet' : 'Audio transcription'}</dd>
                    </div>
                  </div>
                  <Separator className="bg-surface" />
                  <div className="flex items-start gap-3">
                    <Type className="mt-0.5 size-4 text-groove-orange" aria-hidden="true" />
                    <div>
                      <dt className="retro-kicker text-[9px] text-sepia">Treatment</dt>
                      <dd className="mt-1 font-extrabold capitalize">{project.lyricsStyle}</dd>
                    </div>
                  </div>
                  <Separator className="bg-surface" />
                  <div className="flex items-start gap-3">
                    <ImageIcon className="mt-0.5 size-4 text-groove-orange" aria-hidden="true" />
                    <div>
                      <dt className="retro-kicker text-[9px] text-sepia">Background</dt>
                      <dd className="mt-1 font-extrabold capitalize">{project.background.mode.replaceAll('-', ' ')}</dd>
                    </div>
                  </div>
                  <Separator className="bg-surface" />
                  <div className="flex items-start gap-3">
                    <CalendarDays className="mt-0.5 size-4 text-groove-orange" aria-hidden="true" />
                    <div>
                      <dt className="retro-kicker text-[9px] text-sepia">Recorded</dt>
                      <dd className="mt-1 font-extrabold">{new Date(project.createdAt).toLocaleString()}</dd>
                    </div>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card className="retro-panel gap-0 bg-surface py-0 text-newsprint shadow-[8px_8px_0_var(--retro-mustard)]">
              <CardHeader className="border-b-[3px] border-newsprint px-5 py-4">
                <p className="retro-kicker text-mustard">Signal monitor</p>
                <p className="font-heading text-3xl leading-none">Render status</p>
              </CardHeader>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm font-bold">
                    <Radio className="size-4 text-mustard" aria-hidden="true" />
                    Preview
                  </span>
                  <Badge
                    variant={project.jobs.preview.status === 'failed' ? 'destructive' : 'outline'}
                    className="border-newsprint font-mono text-[10px] text-newsprint capitalize"
                  >
                    {project.jobs.preview.status}
                  </Badge>
                </div>
                <Separator className="bg-newsprint/40" />
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm font-bold">
                    <Radio className="size-4 text-mustard" aria-hidden="true" />
                    Master
                  </span>
                  <Badge
                    variant={project.jobs.final.status === 'failed' ? 'destructive' : 'outline'}
                    className="border-newsprint font-mono text-[10px] text-newsprint capitalize"
                  >
                    {project.jobs.final.status}
                  </Badge>
                </div>

                {project.jobs.preview.error ? (
                  <Alert variant="destructive" className="border-[3px] border-newsprint bg-paper text-destructive">
                    <AlertTitle>Preview failed</AlertTitle>
                    <AlertDescription>{project.jobs.preview.error}</AlertDescription>
                  </Alert>
                ) : null}

                {project.jobs.final.error ? (
                  <Alert variant="destructive" className="border-[3px] border-newsprint bg-paper text-destructive">
                    <AlertTitle>Master failed</AlertTitle>
                    <AlertDescription>{project.jobs.final.error}</AlertDescription>
                  </Alert>
                ) : null}
              </CardContent>
            </Card>
          </aside>

          <div className="space-y-8">
            <Card className="retro-panel gap-0 bg-surface py-0 text-newsprint shadow-none">
              <CardHeader className="border-b-[3px] border-newsprint bg-groove-orange px-5 py-5 sm:px-6">
                <div>
                  <p className="retro-kicker">Deck A · 30 second cut</p>
                  <p className="mt-2 font-heading text-3xl leading-none">Preview monitor</p>
                </div>
                {hasPreview ? (
                  <CardAction>
                    <Button asChild className="retro-button h-11 bg-paper text-surface hover:bg-secondary">
                      <a href={`/api/projects/${project.id}/downloads/preview`}>
                        <Download data-icon="inline-start" aria-hidden="true" />
                        Download preview
                      </a>
                    </Button>
                  </CardAction>
                ) : null}
              </CardHeader>
              <CardContent className="p-5 sm:p-6">
                {hasPreview ? (
                  <video
                    controls
                    className="aspect-video w-full rounded-[32px/12px] border-[3px] border-newsprint bg-black"
                    src={project.preview.relativePath ?? undefined}
                  />
                ) : (
                  <div className="flex min-h-80 flex-col items-center justify-center rounded-[44px/14px] border-[3px] border-newsprint bg-black/60 px-6 text-center shadow-inner">
                    <span className="flex size-16 items-center justify-center rounded-xl border-[3px] border-newsprint bg-mustard text-surface shadow-[5px_5px_0_var(--retro-orange)]">
                      <MonitorPlay className="size-7" aria-hidden="true" />
                    </span>
                    <p className="mt-6 font-heading text-3xl leading-none">No preview on the reel.</p>
                    <p className="mt-3 max-w-md text-sm leading-6 text-newsprint/65">
                      Cut a preview to check the first 30 seconds of timing, style, and background.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="retro-panel gap-0 bg-surface py-0 text-newsprint shadow-[9px_9px_0_var(--retro-mustard)]">
              <CardHeader className="border-b-[3px] border-newsprint bg-mustard px-5 py-5 text-surface sm:px-6">
                <div>
                  <p className="retro-kicker">Deck B · 1080p complete</p>
                  <p className="mt-2 font-heading text-3xl leading-none">Master monitor</p>
                </div>
                {hasFinal ? (
                  <CardAction>
                    <Button asChild className="retro-button h-12 bg-primary text-primary-foreground hover:bg-paper hover:text-surface">
                      <a href={`/api/projects/${project.id}/downloads/final`}>
                        <Download data-icon="inline-start" aria-hidden="true" />
                        Download master
                      </a>
                    </Button>
                  </CardAction>
                ) : null}
              </CardHeader>
              <CardContent className="p-5 sm:p-6">
                {hasFinal ? (
                  <video
                    controls
                    className="aspect-video w-full rounded-[32px/12px] border-[3px] border-newsprint bg-black"
                    src={project.final.relativePath ?? undefined}
                  />
                ) : (
                  <div className="flex min-h-64 flex-col items-center justify-center rounded-[44px/14px] border-[3px] border-newsprint bg-black/60 px-6 text-center shadow-inner">
                    <span className="flex size-16 items-center justify-center rounded-xl border-[3px] border-newsprint bg-groove-orange shadow-[5px_5px_0_var(--retro-mustard)]">
                      <Video className="size-7" aria-hidden="true" />
                    </span>
                    <p className="mt-6 font-heading text-3xl leading-none">The master reel is empty.</p>
                    <p className="mt-3 max-w-md text-sm leading-6 text-newsprint/65">
                      Review a preview first, or cut the full master directly from the controls above.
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
