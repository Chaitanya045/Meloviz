import Link from 'next/link';
import { FolderOpen, Music2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const AppHeader = () => {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Music2 className="size-4" aria-hidden="true" />
          </span>
          <span className="font-heading text-base font-semibold tracking-tight">Meloviz</span>
          <Badge variant="secondary" className="hidden sm:inline-flex">
            Local workspace
          </Badge>
        </Link>

        <Button asChild variant="ghost" className="h-11">
          <Link href="/">
            <FolderOpen data-icon="inline-start" aria-hidden="true" />
            Projects
          </Link>
        </Button>
      </div>
    </header>
  );
};
