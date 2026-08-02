import { Card, CardContent } from '@/components/ui/card';

const steps = [
  {
    number: '01',
    title: 'Drop the tape',
    description: 'Load your track and optional lyric sheet. MP3, WAV, M4A, AAC, OGG, and FLAC are welcome.',
    illustration: (
      <div className="relative mx-auto h-28 w-44 rounded-lg border-[3px] border-surface bg-groove-orange p-4 shadow-[5px_5px_0_var(--retro-surface)] transition-transform duration-300 group-hover:-rotate-2" aria-hidden="true">
        <div className="flex h-full items-center justify-between rounded-md border-[3px] border-surface bg-paper px-5">
          <span className="tape-reel size-12 rounded-full border-[3px] border-surface bg-newsprint" />
          <span className="h-1 w-7 bg-surface" />
          <span className="tape-reel size-12 rounded-full border-[3px] border-surface bg-newsprint" />
        </div>
        <div className="absolute bottom-2 left-1/2 h-3 w-20 -translate-x-1/2 border-x-[10px] border-b-[10px] border-x-transparent border-b-surface" />
      </div>
    ),
  },
  {
    number: '02',
    title: 'Tune the look',
    description: 'Pick a lyric treatment, dial in a still or animated background, and give the record a title.',
    illustration: (
      <div className="relative mx-auto flex h-32 w-40 items-center justify-center" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 border-y-[3px] border-surface bg-sepia" />
        <div className="relative size-28 rounded-full border-[3px] border-surface bg-[conic-gradient(var(--retro-orange)_0_22%,var(--retro-mustard)_22%_47%,var(--retro-sepia)_47%_71%,var(--retro-paper)_71%_100%)] shadow-[6px_6px_0_var(--retro-surface)] transition-transform duration-300 group-hover:rotate-12">
          <div className="absolute inset-[18%] rounded-full border-[3px] border-surface bg-surface">
            <span className="absolute top-2 left-1/2 h-9 w-1.5 -translate-x-1/2 rounded-full bg-newsprint" />
          </div>
        </div>
      </div>
    ),
  },
  {
    number: '03',
    title: 'Play the master',
    description: 'Review a quick preview, then render and download the complete 1080p lyric video.',
    illustration: (
      <div className="relative mx-auto h-32 w-44 rounded-xl border-[3px] border-surface bg-surface p-3 shadow-[6px_6px_0_var(--retro-orange)] transition-transform duration-300 group-hover:rotate-1" aria-hidden="true">
        <div className="relative h-24 overflow-hidden rounded-[45%/12%] border-[3px] border-newsprint bg-mustard">
          <span className="absolute top-5 left-5 font-heading text-2xl leading-none text-surface">La la</span>
          <span className="absolute right-4 bottom-4 font-mono text-[9px] font-bold uppercase">On air</span>
          <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-surface/40" />
        </div>
        <span className="absolute -bottom-4 left-7 h-4 w-3 bg-surface" />
        <span className="absolute right-7 -bottom-4 h-4 w-3 bg-surface" />
      </div>
    ),
  },
] as const;

export const ManualSection = () => {
  return (
    <section id="manual" className="scroll-mt-20 border-y-[3px] border-surface bg-groove-orange px-5 py-20 lg:px-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="scroll-reveal mx-auto max-w-2xl text-center">
          <p className="retro-kicker">Three moves. One master.</p>
          <h2 className="mt-3 font-heading text-[clamp(2.75rem,6vw,4.75rem)] leading-none">The Manual.</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-7">No keyframes, timelines, or editing suites. The workflow feels more like pressing play.</p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <Card key={step.number} className="scroll-reveal scroll-reveal-card group retro-panel retro-card-lift gap-0 bg-newsprint py-0 shadow-none">
              <CardContent className="flex h-full flex-col p-6">
                <span className="flex size-12 items-center justify-center rounded-full border-[3px] border-surface bg-secondary font-mono text-sm font-bold">
                  {step.number}
                </span>
                <div className="flex min-h-48 items-center justify-center py-7">{step.illustration}</div>
                <h3 className="font-heading text-3xl leading-none">{step.title}</h3>
                <p className="mt-4 text-base leading-7 text-sepia group-hover:text-surface">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
