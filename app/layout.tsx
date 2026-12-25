import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/mulish';
import './globals.css';

const description =
  'The official website of the Diocese of Oke-Osun, Church of Nigeria (Anglican Communion): news, events, sermons, programmes and giving.';

export const metadata: Metadata = {
  title: { default: 'Diocese of Oke-Osun', template: '%s | Diocese of Oke-Osun' },
  description,
  metadataBase: new URL('https://okeosundiocese.org'),
  openGraph: { title: 'Diocese of Oke-Osun', description, siteName: 'Diocese of Oke-Osun', type: 'website' },
};

export const viewport: Viewport = { themeColor: '#1c0a0d' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
