'use client';

import { useActionState, useRef, useState, type DragEvent } from 'react';
import { useFormStatus } from 'react-dom';
import { AlertCircle, ArrowRight, Check, FileAudio, FileText, ImageIcon, LockKeyhole, RefreshCw, Upload, X } from 'lucide-react';

import { createProjectAction, type CreateProjectActionState } from '@/app/actions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { BACKGROUND_OPTIONS, LYRICS_STYLE_OPTIONS } from '@/lib/constants';
import type { BackgroundMode, LyricsStyleId } from '@/lib/types';

const initialActionState: CreateProjectActionState = {
  error: null,
  revision: 0,
  backgroundMode: 'aceternity',
};
type SelectedAudio = {
  name: string;
  size: number;
};

const formatFileSize = (bytes: number) => {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};


const SubmitButton = ({ compact = false }: { compact?: boolean }) => {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      size="lg"
      className={
        compact
          ? 'retro-button h-12 shrink-0 bg-primary px-4 text-sm text-primary-foreground hover:bg-secondary hover:text-secondary-foreground'
          : 'retro-button h-14 w-full bg-primary px-7 text-base text-primary-foreground hover:bg-secondary hover:text-secondary-foreground sm:w-auto'
      }
      disabled={pending}
    >
      {pending ? 'Cutting tape' : compact ? 'Make video' : 'Make my video'}
      <ArrowRight data-icon="inline-end" aria-hidden="true" />
    </Button>
  );
};

const CassetteDropzone = ({ onFileChange }: { onFileChange: (file: SelectedAudio | null) => void }) => {
  const { pending } = useFormStatus();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<SelectedAudio | null>(null);

  const selectFile = (nextFile: File | null) => {
    const selected = nextFile ? { name: nextFile.name, size: nextFile.size } : null;
    setFile(selected);
    onFileChange(selected);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);

    const droppedFile = event.dataTransfer.files[0];
    if (!droppedFile || !inputRef.current) {
      return;
    }

    const transfer = new DataTransfer();
    transfer.items.add(droppedFile);
    inputRef.current.files = transfer.files;
    selectFile(droppedFile);
  };

  const removeFile = () => {
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    selectFile(null);
  };

  return (
    <div
      data-dragging={dragging}
      className={`cassette-dropzone relative min-h-64 overflow-hidden rounded-xl bg-paper text-surface ${pending ? 'cassette-processing' : ''}`}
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
        onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
      />

      {pending ? (
        <div className="flex min-h-64 flex-col justify-center p-6 text-center" aria-live="polite">
          <p className="retro-kicker text-groove-orange">Recording in progress</p>
          <div className="mx-auto mt-5 w-full max-w-xs rounded-xl border-[3px] border-surface bg-groove-orange p-4 shadow-[5px_5px_0_var(--retro-surface)]">
            <div className="flex items-center justify-between rounded-lg border-[3px] border-surface bg-paper px-6 py-5">
              <span className="tape-reel size-14 rounded-full border-[3px] border-surface bg-newsprint" />
              <span className="h-1 w-14 bg-surface" />
              <span className="tape-reel size-14 rounded-full border-[3px] border-surface bg-newsprint" />
            </div>
          </div>
          <div className="processing-meter mx-auto mt-5 h-6 w-full max-w-xs overflow-hidden border-[3px] border-surface bg-newsprint p-1">
            <span className="block h-full w-1/3 bg-groove-orange" />
          </div>
          <p className="mt-4 font-heading text-2xl leading-none">Building your project…</p>
        </div>
      ) : file ? (
        <div className="file-ready flex min-h-64 flex-col justify-between p-6 sm:p-7" aria-live="polite">
          <div className="flex items-start justify-between gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-[3px] border-surface bg-mustard shadow-[3px_3px_0_var(--retro-surface)]">
              <Check className="size-6" strokeWidth={3} aria-hidden="true" />
            </span>
            <span className="retro-kicker rounded-full border-2 border-surface bg-newsprint px-3 py-2 text-[9px] text-surface">Source locked</span>
          </div>

          <div className="my-6">
            <FileAudio className="size-7 text-groove-orange" aria-hidden="true" />
            <p className="mt-3 break-all font-heading text-2xl leading-tight">{file.name}</p>
            <p className="retro-kicker mt-2 text-sepia">{formatFileSize(file.size)} · Ready to tune</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" size="sm" className="h-11 border-[3px] border-surface bg-paper" onClick={() => inputRef.current?.click()}>
              <RefreshCw aria-hidden="true" />
              Change
            </Button>
            <Button type="button" variant="ghost" size="sm" className="h-11 px-3 hover:bg-secondary" onClick={removeFile}>
              <X aria-hidden="true" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <Label htmlFor="audioFile" className="retro-focus flex min-h-64 cursor-pointer flex-col items-center justify-center px-6 py-8 text-center">
          <div className="relative rounded-xl border-[3px] border-surface bg-groove-orange p-3 shadow-[5px_5px_0_var(--retro-surface)]">
            <div className="flex items-center gap-3 rounded-lg border-[3px] border-surface bg-paper px-5 py-4">
              <span className="tape-reel size-10 rounded-full border-[3px] border-surface bg-newsprint" />
              <Upload className="size-6" aria-hidden="true" />
              <span className="tape-reel size-10 rounded-full border-[3px] border-surface bg-newsprint" />
            </div>
          </div>
          <p className="mt-6 font-heading text-2xl leading-none sm:text-3xl">Drop audio or browse</p>
          <p className="retro-kicker mt-3 text-[9px] text-sepia">MP3, WAV, M4A, AAC, OGG, FLAC · 75 MB max</p>
        </Label>
      )}
    </div>
  );
};

const BackgroundFields = ({
  backgroundMode,
  onBackgroundModeChange,
}: {
  backgroundMode: BackgroundMode;
  onBackgroundModeChange: (mode: BackgroundMode) => void;
}) => {
  return (
    <fieldset className="space-y-4">
      <legend className="retro-kicker">03 · Background</legend>
      <RadioGroup
        name="backgroundMode"
        value={backgroundMode}
        className="grid grid-cols-3 gap-2 sm:gap-3"
        onValueChange={(value) => {
          if (value === 'upload-image' || value === 'aceternity' || value === 'random-animated') {
            onBackgroundModeChange(value);
          }
        }}
      >
        {BACKGROUND_OPTIONS.map((option) => (
          <Label
            key={option.id}
            htmlFor={`background-${option.id}`}
            className="retro-radio-option flex min-h-24 cursor-pointer flex-col gap-2 rounded-xl border-[3px] border-surface bg-newsprint p-3 text-surface hover:bg-secondary has-data-[state=checked]:bg-secondary sm:min-h-28 sm:gap-3 sm:p-4"
          >
            <RadioGroupItem id={`background-${option.id}`} value={option.id} className="retro-radio-control size-6 rounded-md border-[3px] border-surface bg-paper text-surface data-[state=checked]:bg-mustard data-[state=checked]:text-surface sm:size-7" />
            <span>
              <span className="block text-xs font-extrabold leading-tight sm:text-base">{option.label}</span>
              <span className="mt-1 hidden text-[11px] leading-4 text-sepia sm:block">{option.description}</span>
            </span>
          </Label>
        ))}
      </RadioGroup>

      {backgroundMode === 'upload-image' ? (
        <div className="conditional-field rounded-xl border-[3px] border-surface bg-newsprint p-4">
          <Label htmlFor="backgroundFile" className="flex items-center gap-2 font-bold">
            <ImageIcon className="size-4" aria-hidden="true" />
            Background image
          </Label>
          <Input
            id="backgroundFile"
            name="backgroundFile"
            type="file"
            accept=".png,.jpg,.jpeg,.webp"
            required
            className="mt-3 h-12 cursor-pointer border-[3px] border-surface bg-paper text-surface file:mr-3"
          />
          <p className="mt-2 font-mono text-[11px] text-sepia">PNG, JPG, or WebP · Up to 10 MB</p>
        </div>
      ) : null}
    </fieldset>
  );
};

export const ProjectForm = () => {
  const [state, formAction] = useActionState(createProjectAction, initialActionState);
  const [selectedAudio, setSelectedAudio] = useState<SelectedAudio | null>(null);
  const [lyricsStyle, setLyricsStyle] = useState<LyricsStyleId>('apple');
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>('aceternity');

  const lyricsStyleLabel = LYRICS_STYLE_OPTIONS.find((option) => option.id === lyricsStyle)?.label ?? 'Apple Music';
  const backgroundLabel = BACKGROUND_OPTIONS.find((option) => option.id === backgroundMode)?.label ?? 'Aceternity animated';

  return (
    <form action={formAction} className={selectedAudio ? 'pb-24 lg:pb-0' : undefined}>
      <Card className="retro-panel gap-0 overflow-hidden bg-paper py-0 text-surface shadow-[10px_10px_0_var(--retro-mustard)]">
        <CardHeader className="border-b-[3px] border-surface bg-surface px-6 py-4 text-newsprint sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full border-2 border-newsprint bg-mustard text-surface">
                <span className="size-2 rounded-full bg-surface" />
              </span>
              <div>
                <p className="retro-kicker">Meloviz studio workbench</p>
                <p className="mt-1 text-sm font-bold text-newsprint/70">Source → treatment → signal</p>
              </div>
            </div>
            <span className="flex items-center gap-2 rounded-full border-2 border-newsprint px-3 py-2 font-mono text-[10px] font-bold tracking-widest uppercase">
              <span className={`size-2 rounded-full ${selectedAudio ? 'bg-mustard' : 'bg-sepia'}`} />
              {selectedAudio ? 'Audio ready' : 'Awaiting source'}
            </span>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="grid lg:grid-cols-[minmax(0,0.38fr)_minmax(0,0.62fr)]">
            <aside className="border-b-[3px] border-surface bg-surface p-6 text-newsprint sm:p-8 lg:border-r-[3px] lg:border-b-0">
              <div className="lg:sticky lg:top-28">
                <p className="retro-kicker text-mustard">Source audio</p>
                <h3 className="mt-2 font-heading text-3xl leading-none">Load one track.</h3>
                <p className="mt-3 max-w-sm text-sm leading-6 text-newsprint/65">Start with the master audio. You can replace it without losing the visual settings.</p>

                <div className="mt-6">
                  <CassetteDropzone onFileChange={setSelectedAudio} />
                </div>

                <p className="mt-5 flex items-center gap-2 font-mono text-[11px] text-newsprint/65">
                  <LockKeyhole className="size-4 shrink-0" aria-hidden="true" />
                  Files stay on this machine
                </p>
              </div>
            </aside>

            <div className="space-y-8 p-6 sm:p-8 lg:p-10">
              <section className="space-y-4" aria-labelledby="track-data-heading">
                <p id="track-data-heading" className="retro-kicker">01 · Track details</p>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="font-bold">Song title</Label>
                    <Input
                      id="title"
                      name="title"
                      maxLength={120}
                      placeholder="I Know It&apos;s Love"
                      className="h-12 border-[3px] border-surface bg-newsprint text-surface placeholder:text-sepia"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lyricsFile" className="flex items-center gap-2 font-bold">
                      <FileText className="size-4" aria-hidden="true" />
                      Lyric sheet <span className="font-normal text-sepia">Optional</span>
                    </Label>
                    <Input
                      id="lyricsFile"
                      name="lyricsFile"
                      type="file"
                      accept=".txt,text/plain"
                      className="h-12 cursor-pointer border-[3px] border-surface bg-newsprint text-surface file:mr-3"
                    />
                    <p className="font-mono text-[10px] text-sepia">Plain text improves wording and line breaks</p>
                  </div>
                </div>
              </section>

              <Separator className="bg-surface/20" />

              <fieldset className="space-y-4">
                <legend className="retro-kicker">02 · Lyric treatment</legend>
                <RadioGroup
                  name="lyricsStyle"
                  value={lyricsStyle}
                  className="grid grid-cols-3 gap-2 sm:gap-3"
                  onValueChange={(value) => {
                    if (value === 'apple' || value === 'minimal' || value === 'karaoke') {
                      setLyricsStyle(value);
                    }
                  }}
                >
                  {LYRICS_STYLE_OPTIONS.map((option) => (
                    <Label
                      key={option.id}
                      htmlFor={`lyrics-style-${option.id}`}
                      className="retro-radio-option flex min-h-24 cursor-pointer flex-col gap-2 rounded-xl border-[3px] border-surface bg-newsprint p-3 text-surface hover:bg-secondary has-data-[state=checked]:bg-secondary sm:min-h-28 sm:gap-3 sm:p-4"
                    >
                      <RadioGroupItem id={`lyrics-style-${option.id}`} value={option.id} className="retro-radio-control size-6 rounded-md border-[3px] border-surface bg-paper text-surface data-[state=checked]:bg-mustard data-[state=checked]:text-surface sm:size-7" />
                      <span>
                        <span className="block text-xs font-extrabold leading-tight sm:text-base">{option.label}</span>
                        <span className="mt-1 hidden text-[11px] leading-4 text-sepia sm:block">{option.description}</span>
                      </span>
                    </Label>
                  ))}
                </RadioGroup>
              </fieldset>

              <Separator className="bg-surface/20" />

              <BackgroundFields backgroundMode={backgroundMode} onBackgroundModeChange={setBackgroundMode} />

              {state.error ? (
                <Alert variant="destructive" role="alert" className="border-[3px] border-surface bg-newsprint text-destructive">
                  <AlertCircle aria-hidden="true" />
                  <AlertDescription>{state.error}</AlertDescription>
                </Alert>
              ) : null}
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex-col items-stretch justify-between gap-5 border-t-[3px] border-surface bg-newsprint px-6 py-5 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="retro-kicker text-groove-orange">{selectedAudio ? 'Ready to render' : 'Add source audio to begin'}</p>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
              <span>{selectedAudio?.name ?? 'No audio selected'}</span>
              <span className="text-sepia">{lyricsStyleLabel}</span>
              <span className="text-sepia">{backgroundLabel}</span>
            </p>
          </div>
          <SubmitButton />
        </CardFooter>
      </Card>

      {selectedAudio ? (
        <div className="action-dock fixed right-3 bottom-3 left-3 z-50 flex items-center justify-between gap-3 rounded-xl border-[3px] border-surface bg-newsprint p-2 pl-4 shadow-[6px_6px_0_var(--retro-surface)] lg:hidden">
          <div className="min-w-0">
            <p className="retro-kicker text-[8px] text-groove-orange">Audio ready</p>
            <p className="truncate text-sm font-bold">{selectedAudio.name}</p>
          </div>
          <SubmitButton compact />
        </div>
      ) : null}
    </form>
  );
};
