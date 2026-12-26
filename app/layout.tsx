import { NAME, PAGES, SITE_ORIGIN } from '@/lib/seo';
import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/mulish';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: PAGES['/'].title, template: `%s | ${NAME}` },
  description: PAGES['/'].description,
  applicationName: NAME,
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export const viewport: Viewport = { themeColor: '#1c0a0d' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
