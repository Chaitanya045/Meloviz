'use client';

import type { ComponentProps, MouseEvent } from 'react';

type SectionLinkProps = Omit<ComponentProps<'a'>, 'href'> & {
  targetId: string;
};

export const SectionLink = ({ targetId, onClick, ...props }: SectionLinkProps) => {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      window.location.pathname !== '/' ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const target = document.getElementById(targetId);
    if (!target) {
      return;
    }

    event.preventDefault();
    target.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return <a href={`/#${targetId}`} onClick={handleClick} {...props} />;
};
