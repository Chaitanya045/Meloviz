'use client';

import { useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const presets = [
  {
    name: 'VHS Grunge',
    code: 'VHS-01',
    caption: 'Tracking noise, burned captions, late-night cable energy.',
    preview: (
      <div className="relative flex h-full items-center justify-center overflow-hidden bg-groove-orange text-surface">
        <span className="absolute top-5 left-5 font-mono text-xs font-bold">PLAY ▶ 00:13:08</span>
        <span className="-rotate-3 font-heading text-5xl leading-none text-newsprint drop-shadow-[5px_5px_0_var(--retro-surface)]">NO SIGNAL</span>
        <span className="absolute right-5 bottom-5 font-mono text-[10px] font-bold uppercase">lyrics locked</span>
      </div>
    ),
  },
  {
    name: 'Disco Fever',
    code: 'DSC-77',
    caption: 'Mirror-ball sparkle and big dance-floor typography.',
    preview: (
      <div className="relative h-full overflow-hidden bg-mustard text-surface">
        <span className="absolute -top-8 -left-8 size-36 rounded-full border-[18px] border-groove-orange" />
        <span className="absolute right-4 -bottom-14 size-48 rounded-full border-[20px] border-paper" />
        <span className="absolute top-1/2 left-1/2 -translate-1/2 -rotate-6 text-center font-heading text-5xl leading-[0.85]">Stay<br />Awhile</span>
      </div>
    ),
  },
  {
    name: 'Midnight TV',
    code: 'CRT-09',
    caption: 'Broadcast-safe type with cathode-ray glow and scan lines.',
    preview: (
      <div className="relative flex h-full items-center justify-center overflow-hidden bg-sepia text-newsprint">
        <span className="absolute inset-5 rounded-[38%/12%] border-[3px] border-newsprint/80" />
        <span className="font-heading text-5xl leading-none drop-shadow-[4px_4px_0_var(--retro-orange)]">ON AIR</span>
        <span className="absolute right-7 bottom-6 rounded-full bg-groove-orange px-3 py-1 font-mono text-[9px] font-bold">CH. 04</span>
      </div>
    ),
  },
  {
    name: 'Sunset Melt',
    code: 'SUN-72',
    caption: 'Warm gradients, soft warping, and a slow analog drift.',
    preview: (
      <div className="relative h-full overflow-hidden bg-paper text-surface">
        <span className="absolute inset-x-0 top-0 h-1/2 rounded-b-[50%] bg-groove-orange" />
        <span className="absolute inset-x-0 bottom-0 h-[58%] rounded-t-[50%] bg-mustard" />
        <span className="absolute top-1/2 left-1/2 -translate-1/2 whitespace-nowrap font-heading text-5xl leading-none">Soft Focus</span>
      </div>
    ),
  },
] as const;

export const StyleGallery = () => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollGallery = (direction: -1 | 1) => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    trackRef.current?.scrollBy({ left: direction * 430, behavior });
  };

  return (
    <section id="styles" className="scroll-mt-20 overflow-hidden bg-surface py-20 text-newsprint">
      <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
        <div className="scroll-reveal flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
          <div>
            <p className="retro-kicker text-mustard">Pick a transmission</p>
            <h2 className="mt-3 font-heading text-[clamp(2.75rem,6vw,4.75rem)] leading-none">Style on tap.</h2>
            <p className="mt-5 max-w-xl text-lg leading-7 text-newsprint/70">A starting stack of broadcast, tape, and dance-floor treatments. More knobs can come later.</p>
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              size="icon-lg"
              variant="outline"
              aria-label="Previous styles"
              className="retro-button border-newsprint bg-surface text-newsprint shadow-[5px_5px_0_var(--retro-newsprint)] hover:bg-mustard hover:text-surface"
              onClick={() => scrollGallery(-1)}
            >
              <ArrowLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon-lg"
              variant="outline"
              aria-label="Next styles"
              className="retro-button border-newsprint bg-surface text-newsprint shadow-[5px_5px_0_var(--retro-newsprint)] hover:bg-mustard hover:text-surface"
              onClick={() => scrollGallery(1)}
            >
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="scroll-reveal preset-track mt-12 flex snap-x snap-mandatory gap-7 overflow-x-auto px-[max(1.25rem,calc((100vw-1200px)/2+2rem))] pt-2 pb-10"
        aria-label="Lyric video style presets"
      >
        {presets.map((preset) => (
          <article
            key={preset.code}
            tabIndex={0}
            className="preset-card retro-focus w-[min(82vw,400px)] shrink-0 snap-start rounded-xl border-[3px] border-newsprint bg-newsprint text-surface shadow-[8px_8px_0_var(--retro-newsprint)]"
          >
            <div className="preset-preview relative aspect-[4/3] overflow-hidden border-b-[3px] border-surface">{preset.preview}</div>
            <div className="flex items-start justify-between gap-4 p-5">
              <div>
                <h3 className="font-heading text-2xl leading-none">{preset.name}</h3>
                <p className="mt-3 text-sm leading-6 text-sepia">{preset.caption}</p>
              </div>
              <Badge className="shrink-0 border-2 border-surface bg-groove-orange font-mono text-[10px] text-newsprint">{preset.code}</Badge>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
