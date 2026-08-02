import Link from 'next/link';
import { Disc3 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { SectionLink } from '@/components/section-link';

export const AppHeader = () => {
  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-surface bg-newsprint">
      <div className="mx-auto flex h-20 w-full max-w-[1200px] items-center justify-between gap-6 px-5 lg:px-8">
        <Link href="/" className="retro-focus flex min-h-11 items-center gap-3 rounded-xl">
          <span className="flex size-11 items-center justify-center rounded-full border-[3px] border-surface bg-surface text-mustard">
            <Disc3 className="size-6" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-heading text-xl leading-none">Meloviz</span>
            <span className="retro-kicker mt-1 hidden text-[10px] text-sepia sm:block">Audio visual works</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Landing page">
          <SectionLink className="retro-focus retro-kicker rounded-sm hover:text-groove-orange" targetId="manual">
            The manual
          </SectionLink>
          <SectionLink className="retro-focus retro-kicker rounded-sm hover:text-groove-orange" targetId="styles">
            Styles
          </SectionLink>
          <SectionLink className="retro-focus retro-kicker rounded-sm hover:text-groove-orange" targetId="upload">
            Upload
          </SectionLink>
        </nav>

        <Button asChild className="retro-button h-12 bg-primary px-5 text-primary-foreground hover:bg-secondary hover:text-secondary-foreground">
          <SectionLink targetId="upload">Spin it</SectionLink>
        </Button>
      </div>
    </header>
  );
};
