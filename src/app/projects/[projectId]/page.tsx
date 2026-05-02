import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';

import { ExportActions } from '@/components/export-actions';
import { ProjectStatusPoll } from '@/components/project-status-poll';
import { readProject } from '@/lib/server/projects';

type ProjectPageProps = {
  params: Promise<{ projectId: string }>;
};

const StatusPill = ({ label }: { label: string }) => {
  return (
    <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-xs uppercase tracking-[0.18em] text-white/58">
      {label}
    </span>
  );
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
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,111,145,0.22),_transparent_36%),linear-gradient(180deg,_#16071d_0%,_#090b14_56%,_#05070c_100%)] px-6 py-10 text-white sm:px-10 lg:px-14">
      <ProjectStatusPoll projectId={project.id} shouldPoll={shouldPoll} />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-3">
            <Link href="/" className="text-sm text-white/58 transition hover:text-white">
              ← Back to projects
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-semibold tracking-tight text-white">{project.title}</h1>
              <StatusPill label={project.status} />
            </div>
            <p className="max-w-3xl text-sm leading-6 text-white/62">
              Audio: {project.assets.audioFileName ?? 'not uploaded'} · Lyrics source: {project.hasLyricsFile ? 'uploaded file' : 'transcribed from audio'} · Style: {project.lyricsStyle}
            </p>
          </div>

          <ExportActions projectId={project.id} hasPreview={hasPreview} />
        </div>

        <section className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
          <div className="space-y-6 rounded-[28px] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <div>
              <h2 className="text-xl font-semibold text-white">Project details</h2>
              <p className="mt-2 text-sm leading-6 text-white/58">
                Final export can be triggered any time, but preview remains available as a faster review pass before the full render.
              </p>
            </div>

            <dl className="grid gap-4 text-sm text-white/62">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <dt className="text-white/45">Background</dt>
                <dd className="mt-1 text-white">{project.background.mode}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <dt className="text-white/45">Preview job</dt>
                <dd className="mt-1 text-white">{project.jobs.preview.status}</dd>
                {project.jobs.preview.error ? <p className="mt-2 text-rose-300">{project.jobs.preview.error}</p> : null}
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <dt className="text-white/45">Final job</dt>
                <dd className="mt-1 text-white">{project.jobs.final.status}</dd>
                {project.jobs.final.error ? <p className="mt-2 text-rose-300">{project.jobs.final.error}</p> : null}
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <dt className="text-white/45">Created</dt>
                <dd className="mt-1 text-white">{new Date(project.createdAt).toLocaleString()}</dd>
              </div>
            </dl>
          </div>

          <div className="grid gap-6">
            <section className="rounded-[28px] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">Preview export</h2>
                  <p className="mt-2 text-sm leading-6 text-white/58">Fast review render before your final export.</p>
                </div>
                {hasPreview ? (
                  <a
                    href={`/api/projects/${project.id}/downloads/preview`}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-white/14 px-4 text-sm font-medium text-white transition hover:bg-white/8"
                  >
                    Download preview
                  </a>
                ) : null}
              </div>

              {hasPreview ? (
                <video controls className="aspect-video w-full rounded-[22px] border border-white/10 bg-black/40" src={project.preview.relativePath ?? undefined} />
              ) : (
                <div className="rounded-[22px] border border-dashed border-white/12 bg-black/20 p-8 text-sm leading-6 text-white/55">
                  No preview export yet. Click <span className="text-white">Export preview</span> to generate one.
                </div>
              )}
            </section>

            <section className="rounded-[28px] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">Final export</h2>
                  <p className="mt-2 text-sm leading-6 text-white/58">Full 1080p render for download.</p>
                </div>
                {hasFinal ? (
                  <a
                    href={`/api/projects/${project.id}/downloads/final`}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-white/14 px-4 text-sm font-medium text-white transition hover:bg-white/8"
                  >
                    Download final
                  </a>
                ) : null}
              </div>

              {hasFinal ? (
                <video controls className="aspect-video w-full rounded-[22px] border border-white/10 bg-black/40" src={project.final.relativePath ?? undefined} />
              ) : (
                <div className="rounded-[22px] border border-dashed border-white/12 bg-black/20 p-8 text-sm leading-6 text-white/55">
                  No final export yet. You can generate a preview first, or click final export directly and skip the preview after the prompt.
                </div>
              )}
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
