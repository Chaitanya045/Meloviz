import type { Metadata } from 'next';
import { Bricolage_Grotesque, Shrikhand, Space_Mono } from 'next/font/google';

import './globals.css';

const retroHeading = Shrikhand({
  variable: '--font-retro-heading',
  weight: '400',
  subsets: ['latin'],
});

const retroBody = Bricolage_Grotesque({
  variable: '--font-retro-body',
  weight: ['500', '600', '700', '800'],
  subsets: ['latin'],
});

const retroMono = Space_Mono({
  variable: '--font-retro-mono',
  weight: ['400', '700'],
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Meloviz',
  description: 'Local-first lyric video creation with preview and final export.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${retroHeading.variable} ${retroBody.variable} ${retroMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
