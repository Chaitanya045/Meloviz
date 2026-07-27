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
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          className="retro-button h-13 bg-primary px-5 text-primary-foreground hover:bg-secondary hover:text-secondary-foreground"
          disabled={pending}
          onClick={() => post('preview')}
        >
          {pendingKind === 'preview' ? (
            <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" />
          ) : (
            <Clapperboard data-icon="inline-start" aria-hidden="true" />
          )}
          {pendingKind === 'preview' ? 'Cutting preview' : 'Cut preview'}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="retro-button h-13 bg-paper px-5 text-surface hover:bg-secondary"
          disabled={pending}
          onClick={onFinal}
        >
          {pendingKind === 'final' ? (
            <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" />
          ) : (
            <Film data-icon="inline-start" aria-hidden="true" />
          )}
          {pendingKind === 'final' ? 'Cutting master' : 'Cut master'}
        </Button>
      </div>

      {error ? (
        <Alert variant="destructive" role="alert" className="border-[3px] border-surface bg-paper text-destructive">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <AlertDialog open={showPrompt} onOpenChange={setShowPrompt}>
        <AlertDialogContent className="retro-panel border-surface bg-paper shadow-[10px_10px_0_var(--retro-surface)]">
          <AlertDialogHeader>
            <p className="retro-kicker text-groove-orange">Deck warning</p>
            <AlertDialogTitle className="font-heading text-4xl leading-none">Cut a preview first?</AlertDialogTitle>
            <AlertDialogDescription className="text-base leading-7 text-sepia">
              A preview is faster to render and lets you check lyric timing, background, and style before committing to the full master.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel className="h-11 border-[3px] border-surface bg-paper font-bold uppercase" disabled={pending}>Cancel</AlertDialogCancel>
            <Button
              type="button"
              className="h-11 border-[3px] border-surface bg-paper font-bold uppercase hover:bg-secondary"
              disabled={pending}
              onClick={() => {
                setShowPrompt(false);
                post('preview');
              }}
            >
              Cut preview
            </Button>
            <AlertDialogAction
              className="h-11 border-[3px] border-surface bg-primary font-bold uppercase text-primary-foreground hover:bg-secondary hover:text-secondary-foreground"
              disabled={pending}
              onClick={() => {
                setShowPrompt(false);
                post('final');
              }}
            >
              Cut master anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
