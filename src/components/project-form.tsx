'use client';

import { useMemo, useState } from 'react';
import { useFormStatus } from 'react-dom';

import { BACKGROUND_OPTIONS, LYRICS_STYLE_OPTIONS } from '@/lib/constants';
import { createProjectAction } from '@/app/actions';

const SubmitButton = () => {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? 'Creating project...' : 'Create project'}
    </button>
  );
};

export const ProjectForm = () => {
  const [backgroundMode, setBackgroundMode] = useState<'upload-image' | 'aceternity' | 'random-animated'>('upload-image');
  const animatedPreset = useMemo(() => (backgroundMode === 'aceternity' ? 'aceternity' : ''), [backgroundMode]);

  return (
    <form action={createProjectAction} className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="space-y-6 rounded-[28px] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-white/90" htmlFor="title">
            Song title
          </label>
          <input
            id="title"
            name="title"
            placeholder="I Know It's Love"
            className="w-full rounded-2xl border border-white/12 bg-black/20 px-4 py-3 text-white outline-none ring-0 placeholder:text-white/35"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-white/90" htmlFor="audioFile">
            Song audio file
          </label>
          <input
            id="audioFile"
            name="audioFile"
            type="file"
            accept="audio/*"
            required
            className="w-full rounded-2xl border border-dashed border-white/16 bg-black/20 px-4 py-3 text-sm text-white file:mr-4 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-sm file:font-medium file:text-black"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-white/90" htmlFor="lyricsFile">
            Lyrics file (optional)
          </label>
          <input
            id="lyricsFile"
            name="lyricsFile"
            type="file"
            accept=".txt,text/plain"
            className="w-full rounded-2xl border border-dashed border-white/16 bg-black/20 px-4 py-3 text-sm text-white file:mr-4 file:rounded-full file:border-0 file:bg-white/92 file:px-4 file:py-2 file:text-sm file:font-medium file:text-black"
          />
          <p className="text-sm leading-6 text-white/55">
            Optional, but recommended for more accurate lyric timing and better line grouping.
          </p>
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-white/90">Lyrics style</label>
          <div className="grid gap-3 md:grid-cols-3">
            {LYRICS_STYLE_OPTIONS.map((option) => (
              <label key={option.id} className="flex cursor-pointer flex-col gap-2 rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-white/78">
                <input type="radio" name="lyricsStyle" value={option.id} defaultChecked={option.id === 'apple'} className="accent-white" />
                <span className="font-medium text-white">{option.label}</span>
                <span className="text-white/50">{option.description}</span>
              </label>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-6 rounded-[28px] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-white/90">Background</label>
          <div className="grid gap-3">
            {BACKGROUND_OPTIONS.map((option) => (
              <label key={option.id} className="flex cursor-pointer flex-col gap-2 rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-white/78">
                <input
                  type="radio"
                  name="backgroundMode"
                  value={option.id}
                  defaultChecked={option.id === 'upload-image'}
                  className="accent-white"
                  onChange={() => setBackgroundMode(option.id)}
                />
                <span className="font-medium text-white">{option.label}</span>
                <span className="text-white/50">{option.description}</span>
              </label>
            ))}
          </div>
        </div>

        <input type="hidden" name="animatedPreset" value={animatedPreset} />

        <div className="space-y-2">
          <label className="block text-sm font-medium text-white/90" htmlFor="backgroundFile">
            Background image
          </label>
          <input
            id="backgroundFile"
            name="backgroundFile"
            type="file"
            accept="image/*"
            disabled={backgroundMode !== 'upload-image'}
            className="w-full rounded-2xl border border-dashed border-white/16 bg-black/20 px-4 py-3 text-sm text-white file:mr-4 file:rounded-full file:border-0 file:bg-white/92 file:px-4 file:py-2 file:text-sm file:font-medium file:text-black disabled:cursor-not-allowed disabled:opacity-50"
          />
          <p className="text-sm leading-6 text-white/55">
            Required only if you choose your own still background image. Animated background modes ignore this file.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm leading-6 text-white/60">
          Preview export is always available first. Final export can be triggered directly, but the project page will still suggest creating a preview before you commit to the final render.
        </div>

        <SubmitButton />
      </section>
    </form>
  );
};
