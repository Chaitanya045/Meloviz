import Link from 'next/link';
import { ArrowDown, Sparkles } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const RetroHero = () => {
  return (
    <section className="retro-hero mx-auto grid min-h-[calc(100vh-5rem)] w-full max-w-[1200px] items-center gap-14 px-5 py-16 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:py-20">
      <div className="relative z-10">
        <Badge className="mb-6 border-[3px] border-surface bg-secondary px-3 py-2 font-mono text-xs font-bold tracking-[0.12em] text-secondary-foreground uppercase">
          <Sparkles aria-hidden="true" />
          Make the groove visible
        </Badge>

        <h1 className="max-w-3xl font-heading text-[clamp(3.75rem,7vw,6.5rem)] leading-[0.9] tracking-[-0.02em] text-balance">
          Sound to Sight. <span className="text-groove-orange">In a Groove.</span>
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-8 text-sepia sm:text-xl">
          Drop your track. Get a hypnotic, vintage-styled lyric video out—without hiring an animator.
        </p>

        <div className="mt-9 flex flex-col gap-4 sm:flex-row">
          <Button
            asChild
            size="lg"
            className="spin-trigger retro-button h-16 bg-primary px-8 text-lg text-primary-foreground hover:bg-primary hover:text-primary-foreground"
          >
            <Link href="#upload">
              Make magic
              <ArrowDown data-icon="inline-end" aria-hidden="true" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="retro-button h-16 bg-paper px-8 text-lg hover:bg-secondary"
          >
            <Link href="#styles">Watch the styles</Link>
          </Button>
        </div>

        <div className="mt-10 flex flex-wrap gap-x-7 gap-y-2 text-sepia">
          <span className="retro-kicker">Local-first</span>
          <span className="retro-kicker">1080p master</span>
          <span className="retro-kicker">No animation skills</span>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[500px]" aria-hidden="true">
        <div className="retro-panel rotate-[1.5deg] bg-secondary p-5 sm:p-8">
          <div className="relative aspect-square rounded-xl border-[3px] border-surface bg-paper p-[8%] shadow-[inset_0_0_0_3px_var(--retro-sepia)]">
            <div className="vinyl-record relative aspect-square w-full rounded-full border-[3px] border-surface shadow-[6px_7px_0_rgb(43_38_38_/_28%)]">
              <div className="absolute inset-[35%] flex items-center justify-center rounded-full border-[3px] border-surface bg-mustard text-center">
                <div>
                  <span className="block font-heading text-[clamp(1rem,3vw,1.55rem)] leading-none">Meloviz</span>
                  <span className="mt-1 block font-mono text-[8px] font-bold tracking-wider uppercase">Side A</span>
                </div>
              </div>
              <span className="absolute inset-[48%] rounded-full border-2 border-surface bg-newsprint" />
            </div>

            <div className="absolute top-[10%] right-[7%] h-[62%] w-[9%] origin-top rotate-[14deg] rounded-full border-[3px] border-surface bg-sepia shadow-[3px_3px_0_var(--retro-surface)]">
              <span className="absolute -bottom-3 left-1/2 h-8 w-12 -translate-x-1/2 rounded-md border-[3px] border-surface bg-groove-orange" />
            </div>

            <div className="absolute right-[5%] bottom-[5%] flex items-center gap-2 rounded-md border-2 border-surface bg-surface px-3 py-2 text-newsprint">
              <span className="size-2 rounded-full bg-groove-orange" />
              <span className="font-mono text-[9px] font-bold tracking-widest">33⅓ RPM</span>
            </div>
          </div>
        </div>
        <div className="retro-kicker absolute -bottom-5 left-1/2 -translate-x-1/2 -rotate-2 whitespace-nowrap border-[3px] border-surface bg-newsprint px-4 py-2 shadow-[4px_4px_0_var(--retro-surface)]">
          Hover the button to spin
        </div>
      </div>
    </section>
  );
};
