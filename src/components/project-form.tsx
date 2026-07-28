'use client';

import { useActionState, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { useFormStatus } from 'react-dom';
import { AlertCircle, ArrowRight, FileText, ImageIcon, LockKeyhole, Upload } from 'lucide-react';

import { createProjectAction, type CreateProjectActionState } from '@/app/actions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { BACKGROUND_OPTIONS, LYRICS_STYLE_OPTIONS } from '@/lib/constants';
import type { BackgroundMode } from '@/lib/types';

const initialActionState: CreateProjectActionState = {
  error: null,
  revision: 0,
  backgroundMode: 'aceternity',
};

const SubmitButton = () => {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      size="lg"
      className="retro-button h-14 w-full bg-primary px-7 text-base text-primary-foreground hover:bg-secondary hover:text-secondary-foreground sm:w-auto"
      disabled={pending}
    >
      {pending ? 'Cutting the tape' : 'Make my video'}
      <ArrowRight data-icon="inline-end" aria-hidden="true" />
    </Button>
  );
};

const CassetteDropzone = () => {
  const { pending } = useFormStatus();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFileName(event.target.files?.[0]?.name ?? null);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);

    const file = event.dataTransfer.files[0];
    if (!file || !inputRef.current) {
      return;
    }

    const transfer = new DataTransfer();
    transfer.items.add(file);
    inputRef.current.files = transfer.files;
    setFileName(file.name);
  };

  return (
    <div className={pending ? 'cassette-processing' : undefined}>
      <Label
        htmlFor="audioFile"
        data-dragging={dragging}
        className="cassette-dropzone retro-focus flex min-h-80 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl bg-paper px-6 py-10 text-center text-surface"
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <Input
          ref={inputRef}
          id="audioFile"
          name="audioFile"
          type="file"
          accept=".mp3,.wav,.m4a,.aac,.ogg,.flac"
          required
          className="sr-only"
          onChange={handleFileChange}
        />

        {pending ? (
          <div className="w-full max-w-md" aria-live="polite">
            <p className="retro-kicker text-groove-orange">Recording in progress</p>
            <div className="mt-6 rounded-xl border-[3px] border-surface bg-groove-orange p-5 shadow-[6px_6px_0_var(--retro-surface)]">
              <div className="flex items-center justify-between rounded-lg border-[3px] border-surface bg-paper px-8 py-6">
                <span className="tape-reel size-20 rounded-full border-[3px] border-surface bg-newsprint" />
                <span className="h-1 w-20 bg-surface" />
                <span className="tape-reel size-20 rounded-full border-[3px] border-surface bg-newsprint" />
              </div>
            </div>
            <div className="processing-meter mt-7 h-7 overflow-hidden border-[3px] border-surface bg-newsprint p-1">
              <span className="block h-full w-1/3 bg-groove-orange" />
            </div>
            <p className="mt-4 font-heading text-3xl leading-none">Building your project…</p>
          </div>
        ) : (
          <>
            <div className="relative rounded-xl border-[3px] border-surface bg-groove-orange p-4 shadow-[6px_6px_0_var(--retro-surface)]">
              <div className="flex items-center gap-5 rounded-lg border-[3px] border-surface bg-paper px-7 py-5">
                <span className="tape-reel size-14 rounded-full border-[3px] border-surface bg-newsprint" />
                <Upload className="size-8" aria-hidden="true" />
                <span className="tape-reel size-14 rounded-full border-[3px] border-surface bg-newsprint" />
              </div>
            </div>
            <p className="mt-8 font-heading text-3xl leading-none sm:text-4xl">{fileName ?? 'Drop tape here or browse'}</p>
            <p className="retro-kicker mt-4 text-sepia">MP3, WAV, M4A, AAC, OGG, FLAC · Up to 75 MB</p>
          </>
        )}
      </Label>
    </div>
  );
};

const BackgroundFields = ({ initialBackgroundMode }: { initialBackgroundMode: BackgroundMode }) => {
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>(initialBackgroundMode);

  return (
    <fieldset className="space-y-4">
      <legend className="retro-kicker text-newsprint">B · Background signal</legend>
      <RadioGroup
        name="backgroundMode"
        value={backgroundMode}
        className="grid gap-3"
        onValueChange={(value) => {
          if (value === 'upload-image' || value === 'aceternity' || value === 'random-animated') {
            setBackgroundMode(value);
          }
        }}
      >
        {BACKGROUND_OPTIONS.map((option) => (
          <Label
            key={option.id}
            htmlFor={`background-${option.id}`}
            className="retro-radio-option flex min-h-20 cursor-pointer items-start gap-4 rounded-xl border-[3px] border-surface bg-paper p-4 text-surface hover:bg-secondary has-data-[state=checked]:bg-secondary"
          >
            <RadioGroupItem id={`background-${option.id}`} value={option.id} className="retro-radio-control mt-0.5 size-7 rounded-md border-[3px] border-surface bg-newsprint text-surface data-[state=checked]:bg-mustard data-[state=checked]:text-surface" />
            <span>
              <span className="block font-extrabold">{option.label}</span>
              <span className="mt-1 block text-xs leading-5 text-sepia">{option.description}</span>
            </span>
          </Label>
        ))}
      </RadioGroup>

      <div className="space-y-2">
        <Label htmlFor="backgroundFile" className="flex items-center gap-2 font-bold text-newsprint">
          <ImageIcon className="size-4" aria-hidden="true" />
          Background image
        </Label>
        <Input
          id="backgroundFile"
          name="backgroundFile"
          type="file"
          accept=".png,.jpg,.jpeg,.webp"
          disabled={backgroundMode !== 'upload-image'}
          required={backgroundMode === 'upload-image'}
          className="h-12 cursor-pointer border-[3px] border-newsprint bg-paper text-surface file:mr-3 disabled:border-sepia"
        />
        <p className="font-mono text-[11px] text-newsprint/60">
          {backgroundMode === 'upload-image' ? 'PNG, JPG, or WebP · Up to 10 MB' : 'Deck supplies an animated signal'}
        </p>
      </div>
    </fieldset>
  );
};

export const ProjectForm = () => {
  const [state, formAction] = useActionState(createProjectAction, initialActionState);

  return (
    <form action={formAction}>
      <Card className="retro-panel gap-0 overflow-hidden bg-surface py-0 text-newsprint shadow-[10px_10px_0_var(--retro-mustard)]">
        <CardHeader className="border-b-[3px] border-newsprint bg-groove-orange px-6 py-5 text-newsprint sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="retro-kicker">Meloviz deck · Model MV-01</p>
              <p className="mt-2 font-heading text-3xl leading-none">Load the source tape</p>
            </div>
            <span className="flex items-center gap-2 rounded-full border-2 border-newsprint px-3 py-2 font-mono text-[10px] font-bold tracking-widest uppercase">
              <span className="size-2 rounded-full bg-mustard" />
              Ready
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-10 p-6 sm:p-8">
          <CassetteDropzone />

          <Separator className="bg-newsprint/30" />

          <div className="grid gap-9 lg:grid-cols-2">
            <section className="space-y-6" aria-labelledby="track-data-heading">
              <p id="track-data-heading" className="retro-kicker text-newsprint">
                A · Track data
              </p>

              <div className="space-y-2">
                <Label htmlFor="title" className="font-bold text-newsprint">Song title</Label>
                <Input
                  id="title"
                  name="title"
                  maxLength={120}
                  placeholder="I Know It&apos;s Love"
                  className="h-12 border-[3px] border-newsprint bg-paper text-surface placeholder:text-sepia"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lyricsFile" className="flex items-center gap-2 font-bold text-newsprint">
                  <FileText className="size-4" aria-hidden="true" />
                  Lyric sheet <span className="font-normal text-newsprint/60">Optional</span>
                </Label>
                <Input
                  id="lyricsFile"
                  name="lyricsFile"
                  type="file"
                  accept=".txt,text/plain"
                  className="h-12 cursor-pointer border-[3px] border-newsprint bg-paper text-surface file:mr-3"
                />
                <p className="font-mono text-[11px] text-newsprint/60">Plain text improves wording and line breaks</p>
              </div>

              <fieldset className="space-y-4">
                <legend className="retro-kicker text-newsprint">Lyric treatment</legend>
                <RadioGroup name="lyricsStyle" defaultValue="apple" className="grid gap-3 sm:grid-cols-3">
                  {LYRICS_STYLE_OPTIONS.map((option) => (
                    <Label
                      key={option.id}
                      htmlFor={`lyrics-style-${option.id}`}
                      className="retro-radio-option flex min-h-32 cursor-pointer flex-col gap-4 rounded-xl border-[3px] border-surface bg-paper p-4 text-surface hover:bg-secondary has-data-[state=checked]:bg-secondary"
                    >
                      <RadioGroupItem id={`lyrics-style-${option.id}`} value={option.id} className="retro-radio-control size-7 rounded-md border-[3px] border-surface bg-newsprint text-surface data-[state=checked]:bg-mustard data-[state=checked]:text-surface" />
                      <span>
                        <span className="block font-extrabold">{option.label}</span>
                        <span className="mt-1 block text-[11px] leading-4 text-sepia">{option.description}</span>
                      </span>
                    </Label>
                  ))}
                </RadioGroup>
              </fieldset>
            </section>

            <BackgroundFields key={state.revision} initialBackgroundMode={state.backgroundMode} />
          </div>

          {state.error ? (
            <Alert variant="destructive" role="alert" className="border-[3px] border-newsprint bg-paper text-destructive">
              <AlertCircle aria-hidden="true" />
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          ) : null}
        </CardContent>

        <CardFooter className="flex-col items-stretch justify-between gap-5 border-t-[3px] border-newsprint bg-black/25 px-6 py-6 sm:flex-row sm:items-center sm:px-8">
          <p className="flex items-center gap-2 font-mono text-xs text-newsprint/70">
            <LockKeyhole className="size-4" aria-hidden="true" />
            Files stay on this machine
          </p>
          <SubmitButton />
        </CardFooter>
      </Card>
    </form>
  );
};
