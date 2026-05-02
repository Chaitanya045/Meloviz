'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

type ExportActionsProps = {
  projectId: string;
  hasPreview: boolean;
};

const buttonClassName =
  'inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-55';

export const ExportActions = ({ projectId, hasPreview }: ExportActionsProps) => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const post = (kind: 'preview' | 'final') => {
    startTransition(async () => {
      setError(null);

      const response = await fetch(`/api/projects/${projectId}/${kind}`, {
        method: 'POST',
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error ?? `Failed to start ${kind} export.`);
        return;
      }

      router.refresh();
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
    <>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={pending}
          className={`${buttonClassName} bg-white text-black hover:bg-white/92`}
          onClick={() => post('preview')}
        >
          {pending ? 'Starting export...' : 'Export preview'}
        </button>
        <button
          type="button"
          disabled={pending}
          className={`${buttonClassName} border border-white/16 bg-transparent text-white hover:bg-white/8`}
          onClick={onFinal}
        >
          Export final
        </button>
      </div>

      {error ? <p className="text-sm text-rose-300">{error}</p> : null}

      {showPrompt ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-6 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-[28px] border border-white/10 bg-[#0f1118] p-6 text-white shadow-2xl">
            <div className="space-y-3">
              <h3 className="text-xl font-semibold">Preview recommended first</h3>
              <p className="text-sm leading-6 text-white/62">
                You can export the final video right away, but Meloviz recommends generating a preview first so you can review timing, background, and style before the full render.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className={`${buttonClassName} bg-white text-black hover:bg-white/92`}
                onClick={() => {
                  setShowPrompt(false);
                  post('preview');
                }}
              >
                Export preview
              </button>
              <button
                type="button"
                className={`${buttonClassName} border border-white/16 bg-transparent text-white hover:bg-white/8`}
                onClick={() => {
                  setShowPrompt(false);
                  post('final');
                }}
              >
                Continue to final
              </button>
              <button
                type="button"
                className={`${buttonClassName} bg-white/8 text-white hover:bg-white/12`}
                onClick={() => setShowPrompt(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};
