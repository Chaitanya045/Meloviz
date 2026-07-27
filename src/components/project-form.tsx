'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { AlertCircle, ArrowRight, FileAudio, FileText, ImageIcon, LoaderCircle, LockKeyhole } from 'lucide-react';

import { createProjectAction, type CreateProjectActionState } from '@/app/actions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { BACKGROUND_OPTIONS, LYRICS_STYLE_OPTIONS } from '@/lib/constants';
import type { BackgroundMode } from '@/lib/types';

const initialActionState: CreateProjectActionState = {
  error: null,
  revision: 0,
  backgroundMode: 'upload-image',
};

const SubmitButton = () => {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" size="lg" className="h-11 w-full sm:w-auto" disabled={pending}>
      {pending ? (
        <>
          <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" />
          Creating project
        </>
      ) : (
        <>
          Create project
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </>
      )}
    </Button>
  );
};
const BackgroundFields = ({
  initialBackgroundMode,
  error,
}: {
  initialBackgroundMode: BackgroundMode;
  error: string | null;
}) => {
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>(initialBackgroundMode);

  return (
    <section className="space-y-6" aria-labelledby="background-heading">
      <div>
        <p id="background-heading" className="font-heading text-sm font-medium">
          Background
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Choose a still image or start with an animated preset.</p>
      </div>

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
            className="flex min-h-20 cursor-pointer items-start gap-3 rounded-lg border bg-background p-4 transition-colors hover:bg-muted/60 has-data-[state=checked]:border-primary"
          >
            <RadioGroupItem id={`background-${option.id}`} value={option.id} className="mt-0.5" />
            <span>
              <span className="block font-medium">{option.label}</span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">{option.description}</span>
            </span>
          </Label>
        ))}
      </RadioGroup>

      <div className="space-y-2">
        <Label htmlFor="backgroundFile" className="flex items-center gap-2">
          <ImageIcon className="size-4 text-muted-foreground" aria-hidden="true" />
          Background image
        </Label>
        <Input
          id="backgroundFile"
          name="backgroundFile"
          type="file"
          accept=".png,.jpg,.jpeg,.webp"
          disabled={backgroundMode !== 'upload-image'}
          required={backgroundMode === 'upload-image'}
          className="h-11 cursor-pointer file:mr-3"
        />
        <p className="text-xs text-muted-foreground">
          {backgroundMode === 'upload-image' ? 'PNG, JPG, or WebP. Up to 10 MB.' : 'Not needed for animated backgrounds.'}
        </p>
      </div>

      {error ? (
        <Alert variant="destructive" role="alert">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
    </section>
  );
};


export const ProjectForm = () => {
  const [state, formAction] = useActionState(createProjectAction, initialActionState);

  return (
    <form action={formAction}>
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-xl">New project</CardTitle>
          <CardDescription>Add the source files and choose a starting visual direction.</CardDescription>
        </CardHeader>

        <CardContent className="grid gap-8 lg:grid-cols-2 lg:gap-10">
          <section className="space-y-6" aria-labelledby="source-files-heading">
            <div>
              <p id="source-files-heading" className="font-heading text-sm font-medium">
                Source files
              </p>
              <p className="mt-1 text-sm text-muted-foreground">Start with a track. Lyrics improve timing accuracy.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Song title</Label>
              <Input id="title" name="title" maxLength={120} placeholder="I Know It&apos;s Love" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="audioFile" className="flex items-center gap-2">
                <FileAudio className="size-4 text-muted-foreground" aria-hidden="true" />
                Song audio
              </Label>
              <Input
                id="audioFile"
                name="audioFile"
                type="file"
                accept=".mp3,.wav,.m4a,.aac,.ogg,.flac"
                required
                className="h-11 cursor-pointer file:mr-3"
              />
              <p className="text-xs text-muted-foreground">MP3, WAV, M4A, AAC, OGG, or FLAC. Up to 75 MB.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lyricsFile" className="flex items-center gap-2">
                <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                Lyrics
                <span className="font-normal text-muted-foreground">Optional</span>
              </Label>
              <Input id="lyricsFile" name="lyricsFile" type="file" accept=".txt,text/plain" className="h-11 cursor-pointer file:mr-3" />
              <p className="text-xs text-muted-foreground">A plain text file helps preserve your intended wording and line breaks.</p>
            </div>

            <Separator />

            <fieldset className="space-y-3">
              <legend className="font-heading text-sm font-medium">Lyrics style</legend>
              <RadioGroup name="lyricsStyle" defaultValue="apple" className="grid gap-3 sm:grid-cols-3">
                {LYRICS_STYLE_OPTIONS.map((option) => (
                  <Label
                    key={option.id}
                    htmlFor={`lyrics-style-${option.id}`}
                    className="flex min-h-28 cursor-pointer items-start gap-3 rounded-lg border bg-background p-4 transition-colors hover:bg-muted/60 has-data-[state=checked]:border-primary"
                  >
                    <RadioGroupItem id={`lyrics-style-${option.id}`} value={option.id} className="mt-0.5" />
                    <span>
                      <span className="block font-medium">{option.label}</span>
                      <span className="mt-1 block text-xs leading-5 text-muted-foreground">{option.description}</span>
                    </span>
                  </Label>
                ))}
              </RadioGroup>
            </fieldset>
          </section>

          <BackgroundFields
            key={state.revision}
            initialBackgroundMode={state.backgroundMode}
            error={state.error}
          />
        </CardContent>

        <CardFooter className="flex-col items-stretch justify-between gap-4 border-t sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <LockKeyhole className="size-4" aria-hidden="true" />
            Files stay on this machine.
          </p>
          <SubmitButton />
        </CardFooter>
      </Card>
    </form>
  );
};
