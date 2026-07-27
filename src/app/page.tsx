import Link from 'next/link';
import { ArrowUpRight, Clapperboard, Clock3, FileText, FolderPlus, ShieldCheck, Type, WandSparkles } from 'lucide-react';
import { connection } from 'next/server';

import { AppHeader } from '@/components/app-header';
import { ProjectForm } from '@/components/project-form';
import { Badge } from '@/components/ui/badge';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { listProjects } from '@/lib/server/projects';

export default async function Home() {
  await connection();
  const projects = await listProjects();

  return (
    <div className="min-h-screen bg-muted/30">
      <AppHeader />

      <main className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
        <section className="grid items-end gap-8 lg:grid-cols-[1fr_360px]">
          <div className="max-w-3xl">
            <Badge variant="outline" className="mb-5">
              <WandSparkles aria-hidden="true" />
              Local-first lyric video studio
            </Badge>
            <h1 className="font-heading text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
              Turn a track into a lyric video.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Add your audio, choose a visual direction, then review a quick preview before rendering the final video.
            </p>
          </div>

          <Card size="sm">
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Clapperboard className="mt-0.5 size-4 text-muted-foreground" aria-hidden="true" />
                <div>
                  <p className="font-medium">Preview before export</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">Check timing and style before the full render.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 size-4 text-muted-foreground" aria-hidden="true" />
                <div>
                  <p className="font-medium">Private by default</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">Project files remain in your local workspace.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <ProjectForm />

        <section className="space-y-5" aria-labelledby="recent-projects-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="recent-projects-heading" className="font-heading text-2xl font-semibold tracking-tight">
                Recent projects
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">Continue where you left off.</p>
            </div>
            <Badge variant="secondary">{projects.length}</Badge>
          </div>

          {projects.length === 0 ? (
            <Card className="border-dashed bg-background/70">
              <CardContent className="flex flex-col items-center py-12 text-center">
                <span className="flex size-11 items-center justify-center rounded-lg bg-muted">
                  <FolderPlus className="size-5 text-muted-foreground" aria-hidden="true" />
                </span>
                <p className="mt-4 font-medium">No projects yet</p>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">Complete the form above to create your first lyric video project.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Card size="sm" className="h-full transition-colors hover:bg-muted/50">
                    <CardHeader>
                      <CardTitle className="line-clamp-1">{project.title}</CardTitle>
                      <CardDescription className="capitalize">{project.background.mode.replaceAll('-', ' ')}</CardDescription>
                      <CardAction>
                        <Badge variant="outline" className="capitalize">
                          {project.status}
                        </Badge>
                      </CardAction>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Type className="size-3.5" aria-hidden="true" />
                        <span className="capitalize">{project.lyricsStyle}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <FileText className="size-3.5" aria-hidden="true" />
                        <span>{project.hasLyricsFile ? 'Uploaded lyrics' : 'Audio transcription'}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 pt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-2">
                          <Clock3 className="size-3.5" aria-hidden="true" />
                          {new Date(project.createdAt).toLocaleDateString()}
                        </span>
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
