import JsonLd from '@/components/seo/JsonLd';
import { siteGraph } from '@/lib/seo';
import Header from '@/components/layout/Header';
import TopBar from '@/components/layout/TopBar';
import { getSearchIndex } from '@/lib/search';
import { getBroadcast } from '@/lib/live/server';
import Footer from '@/components/layout/Footer';
import { getPublicContent } from '@/lib/cms/public';
import { SiteContentProvider } from '@/lib/cms/SiteContent';
import SmoothScroll from '@/components/layout/SmoothScroll';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { slots, media } = await getPublicContent();
  return (
    <SiteContentProvider value={{ slots, media }}>
      <a href="#main-content" className="btn btn-gold sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]">
        Skip to main content
      </a>
      <JsonLd data={siteGraph()} />
      <SmoothScroll />
      <TopBar />
      <Header searchIndex={await getSearchIndex()} isLive={(await getBroadcast()).confirmedLive} />
      <main id="main-content">{children}</main>
      <Footer />
    </SiteContentProvider>
  );
}
