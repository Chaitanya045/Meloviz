import Link from 'next/link';
import { connection } from 'next/server';

import { listProjects } from '@/lib/server/projects';
import { ProjectForm } from '@/components/project-form';

export default async function Home() {
  await connection();
  const projects = await listProjects();

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,111,145,0.22),_transparent_36%),linear-gradient(180deg,_#16071d_0%,_#090b14_56%,_#05070c_100%)] px-6 py-10 text-white sm:px-10 lg:px-14">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10">
        <section className="flex flex-col gap-5 rounded-[32px] border border-white/10 bg-black/18 p-8 backdrop-blur-md lg:p-10">
          <div className="flex flex-col gap-4 lg:max-w-3xl">
            <p className="text-sm font-medium uppercase tracking-[0.28em] text-white/55">Meloviz</p>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Create lyric videos from your song, lyrics, background, and style in one local-first workflow.
            </h1>
            <p className="max-w-3xl text-base leading-7 text-white/65 sm:text-lg">
              Upload an audio file, optionally add your lyrics text for better accuracy, choose a still or animated background, pick a lyric style, then export a preview before the final render.
            </p>
          </div>
        </section>

        <ProjectForm />

        <section className="rounded-[28px] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white">Recent projects</h2>
              <p className="text-sm text-white/55">Your local projects stay on this machine unless you move them elsewhere.</p>
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/12 bg-black/20 p-6 text-sm text-white/55">
              No projects yet. Create one above to generate your first preview export.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="rounded-[24px] border border-white/10 bg-black/20 p-5 transition hover:border-white/20 hover:bg-black/28"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="line-clamp-1 text-lg font-semibold text-white">{project.title}</h3>
                      <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-xs uppercase tracking-[0.18em] text-white/55">
                        {project.status}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm text-white/55">
                      <p>Style: {project.lyricsStyle}</p>
                      <p>Lyrics source: {project.hasLyricsFile ? 'uploaded' : 'transcribed'}</p>
                      <p>Created: {new Date(project.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
