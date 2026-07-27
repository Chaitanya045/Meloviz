'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { AlertCircle, Clapperboard, Film, LoaderCircle } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

type ExportActionsProps = {
  projectId: string;
  hasPreview: boolean;
};

export const ExportActions = ({ projectId, hasPreview }: ExportActionsProps) => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingKind, setPendingKind] = useState<'preview' | 'final' | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const post = (kind: 'preview' | 'final') => {
    startTransition(async () => {
      setError(null);
      setPendingKind(kind);

      try {
        const response = await fetch(`/api/projects/${projectId}/${kind}`, {
          method: 'POST',
        });

        if (!response.ok) {
          const payload: unknown = await response.json().catch(() => null);
          const message =
            payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
              ? payload.error
              : `Failed to start ${kind} export.`;
          setError(message);
          return;
        }

        router.refresh();
      } catch {
        setError(`Could not reach the server to start the ${kind} export.`);
      } finally {
        setPendingKind(null);
      }
    });
  };

  const onFinal = () => {
    if (hasPreview) {
      post('final');
      return;
    }

    setShowPrompt(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="button" className="h-11" disabled={pending} onClick={() => post('preview')}>
          {pendingKind === 'preview' ? (
            <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" />
          ) : (
            <Clapperboard data-icon="inline-start" aria-hidden="true" />
          )}
          {pendingKind === 'preview' ? 'Starting preview' : 'Export preview'}
        </Button>
        <Button type="button" variant="outline" className="h-11" disabled={pending} onClick={onFinal}>
          {pendingKind === 'final' ? (
            <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" />
          ) : (
            <Film data-icon="inline-start" aria-hidden="true" />
          )}
          {pendingKind === 'final' ? 'Starting final' : 'Export final'}
        </Button>
      </div>

      {error ? (
        <Alert variant="destructive" role="alert">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <AlertDialog open={showPrompt} onOpenChange={setShowPrompt}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Create a preview first?</AlertDialogTitle>
            <AlertDialogDescription>
              A preview is faster to render and lets you check lyric timing, background, and style before committing to the full export.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => {
                setShowPrompt(false);
                post('preview');
              }}
            >
              Export preview
            </Button>
            <AlertDialogAction
              disabled={pending}
              onClick={() => {
                setShowPrompt(false);
                post('final');
              }}
            >
              Continue to final
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
