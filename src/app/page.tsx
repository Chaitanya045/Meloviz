import Link from 'next/link';
import { ArrowUpRight, Captions, Clock3, Disc3, FolderOpen, SlidersHorizontal } from 'lucide-react';
import { connection } from 'next/server';

import { AppHeader } from '@/components/app-header';
import { ManualSection } from '@/components/manual-section';
import { ProjectForm } from '@/components/project-form';
import { RetroHero } from '@/components/retro-hero';
import { StyleGallery } from '@/components/style-gallery';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { listProjects } from '@/lib/server/projects';

export default async function Home() {
  await connection();
  const projects = await listProjects();

  return (
    <div className="min-h-screen overflow-x-clip bg-newsprint">
      <AppHeader />
      <main>
        <RetroHero />
        <ManualSection />
        <StyleGallery />

        <section id="upload" className="scroll-mt-20 px-5 py-24 lg:px-8">
          <div className="mx-auto max-w-[1200px]">
            <div className="scroll-reveal mx-auto mb-12 max-w-3xl text-center">
              <p className="retro-kicker text-groove-orange">The upload portal</p>
              <h2 className="mt-3 font-heading text-[clamp(3rem,6vw,5rem)] leading-[0.95]">Feed the machine.</h2>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-sepia">
                Drop in a track, tune the output, and send it to the local rendering deck.
              </p>
            </div>
            <div className="scroll-reveal">
              <ProjectForm />
            </div>
          </div>
        </section>

        <section className="border-t-[3px] border-surface bg-mustard px-5 py-20 lg:px-8" aria-labelledby="archive-heading">
          <div className="mx-auto max-w-[1200px]">
            <div className="scroll-reveal flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="retro-kicker">Saved locally</p>
                <h2 id="archive-heading" className="mt-3 font-heading text-[clamp(2.75rem,6vw,4.5rem)] leading-none">
                  From the archive.
                </h2>
                <p className="mt-4 text-lg">Your recent masters, demos, and works in progress.</p>
              </div>
              <Badge className="w-fit border-[3px] border-surface bg-newsprint px-4 py-3 font-mono text-xs text-surface">
                {projects.length.toString().padStart(2, '0')} TAPES
              </Badge>
            </div>

            {projects.length === 0 ? (
              <Card className="scroll-reveal retro-panel mt-10 gap-0 bg-newsprint py-0 shadow-none">
                <CardContent className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
                  <span className="flex size-16 items-center justify-center rounded-xl border-[3px] border-surface bg-groove-orange shadow-[5px_5px_0_var(--retro-surface)]">
                    <FolderOpen className="size-7" aria-hidden="true" />
                  </span>
                  <p className="mt-6 font-heading text-3xl leading-none">The shelf is empty.</p>
                  <p className="mt-3 max-w-md text-base leading-7 text-sepia">Load a source tape above and the first project will land here.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="scroll-reveal mt-10 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
                {projects.map((project, index) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="retro-focus group rounded-xl"
                  >
                    <Card className="retro-panel retro-card-lift h-full gap-0 bg-newsprint py-0 shadow-none">
                      <CardHeader className="border-b-[3px] border-surface bg-groove-orange px-5 py-4">
                        <div className="flex items-center justify-between gap-4">
                          <span className="retro-kicker">Tape {(index + 1).toString().padStart(2, '0')}</span>
                          <Badge className="border-2 border-surface bg-surface font-mono text-[10px] text-newsprint capitalize">
                            {project.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-5">
                        <div className="flex items-start gap-4">
                          <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-[3px] border-surface bg-secondary">
                            <Disc3 className="size-6" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="line-clamp-2 font-heading text-2xl leading-none">{project.title}</h3>
                            <p className="mt-2 font-mono text-[10px] font-bold tracking-widest text-sepia uppercase">
                              {project.background.mode.replaceAll('-', ' ')}
                            </p>
                          </div>
                        </div>

                        <div className="mt-7 grid grid-cols-2 gap-3 border-t-[3px] border-surface pt-5 text-xs">
                          <span className="flex items-center gap-2">
                            <SlidersHorizontal className="size-4" aria-hidden="true" />
                            <span className="capitalize">{project.lyricsStyle}</span>
                          </span>
                          <span className="flex items-center gap-2">
                            <Captions className="size-4" aria-hidden="true" />
                            {project.hasLyricsFile ? 'Lyric sheet' : 'Transcribed'}
                          </span>
                          <span className="col-span-2 flex items-center justify-between gap-2 text-sepia">
                            <span className="flex items-center gap-2">
                              <Clock3 className="size-4" aria-hidden="true" />
                              {new Date(project.createdAt).toLocaleDateString()}
                            </span>
                            <ArrowUpRight className="size-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t-[3px] border-newsprint bg-surface px-5 py-8 text-newsprint lg:px-8">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-heading text-2xl">Meloviz</p>
          <p className="retro-kicker text-newsprint/60">Sound in · Vision out · Locally rendered</p>
        </div>
      </footer>
    </div>
  );
}
