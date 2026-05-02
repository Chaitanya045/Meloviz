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

    const interval = window.setInterval(async () => {
      const response = await fetch(`/api/projects/${projectId}`, { cache: 'no-store' });
      if (!response.ok) {
        return;
      }

      const project = await response.json();
      const active = ['queued', 'running'].includes(project.jobs.preview.status) || ['queued', 'running'].includes(project.jobs.final.status);
      if (!active) {
        router.refresh();
      }
    }, 4000);

    return () => window.clearInterval(interval);
  }, [projectId, router, shouldPoll]);

  return null;
};
