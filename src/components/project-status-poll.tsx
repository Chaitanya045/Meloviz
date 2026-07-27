'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

type ProjectStatusPollProps = {
  projectId: string;
  shouldPoll: boolean;
};

export const ProjectStatusPoll = ({ projectId, shouldPoll }: ProjectStatusPollProps) => {
  const router = useRouter();

  useEffect(() => {
    if (!shouldPoll) {
      return;
    }

    const controller = new AbortController();
    let timeout: number | null = null;

    const poll = async () => {
      try {
        const response = await fetch(`/api/projects/${projectId}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) {
          timeout = window.setTimeout(poll, 4000);
          return;
        }

        const project: unknown = await response.json();
        const jobs =
          project && typeof project === 'object' && 'jobs' in project && project.jobs && typeof project.jobs === 'object'
            ? project.jobs
            : null;
        const previewStatus =
          jobs && 'preview' in jobs && jobs.preview && typeof jobs.preview === 'object' && 'status' in jobs.preview
            ? jobs.preview.status
            : null;
        const finalStatus =
          jobs && 'final' in jobs && jobs.final && typeof jobs.final === 'object' && 'status' in jobs.final ? jobs.final.status : null;
        const active = previewStatus === 'queued' || previewStatus === 'running' || finalStatus === 'queued' || finalStatus === 'running';

        if (active) {
          timeout = window.setTimeout(poll, 4000);
        } else {
          router.refresh();
        }
      } catch {
        if (!controller.signal.aborted) {
          timeout = window.setTimeout(poll, 4000);
        }
      }
    };

    timeout = window.setTimeout(poll, 4000);

    return () => {
      controller.abort();
      if (timeout !== null) {
        window.clearTimeout(timeout);
      }
    };
  }, [projectId, router, shouldPoll]);

  return null;
};
