/** Central SEO configuration: canonical origin, per-page metadata and JSON-LD helpers. */
import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

/**
 * Canonical origin. SITE_URL wins; on Vercel the production domain (custom domain if one is
 * attached) is used automatically; the last value is the project's current production address.
 */
export const SITE_ORIGIN = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'https://oke-osun-diocesan-application-tawny.vercel.app'
).replace(/\/$/, '');

export const absolute = (path: string) => (path.startsWith('http') ? path : SITE_ORIGIN + (path === '/' ? '' : path));

export const NAME = 'Diocese of Oke-Osun';
export const FULL_NAME = 'Anglican Diocese of Oke-Osun';

/**
 * The data files mark these as unverified samples. While false, their pages are noindex,
 * left out of the sitemap and carry no structured data. Set to true once the diocese
 * has replaced or confirmed the entries in data/.
 */
export const CONFIRMED = { news: false, sermons: false, clergy: false };

export const PAGES = {
  '/': { title: `${FULL_NAME} | Official website`, description: 'The Anglican Diocese of Oke-Osun, Church of Nigeria, based in Gbongan, Osun State: the Bishop, archdeaconries, events, live services and giving.' },
  '/about': { title: 'About the Diocese', description: 'The story, vision and mission of the Anglican Diocese of Oke-Osun in Osun State, Nigeria.' },
  '/about/bishop': { title: 'The Bishop of Oke-Osun', description: 'Meet the Rt. Rev. Oluwagbemiro Ayodele Fabuluje, Diocesan Bishop of the Anglican Diocese of Oke-Osun: welcome, biography and priorities.' },
  '/archdeaconries': { title: 'Archdeaconries in Oke-Osun Diocese', description: 'Find the Anglican archdeaconries of Oke-Osun Diocese, with each archdeacon and headquarters church.' },
  '/clergy': { title: 'Clergy directory', description: 'Clergy serving in the parishes and archdeaconries of the Anglican Diocese of Oke-Osun.' },
  '/institutions': { title: 'Diocesan institutions', description: 'Schools, health services and other institutions of the Anglican Diocese of Oke-Osun.' },
  '/dioceses': { title: 'Other Anglican dioceses', description: 'Links to other dioceses of the Church of Nigeria (Anglican Communion).' },
  '/ministries': { title: 'Ministries', description: 'Ministries of the Anglican Diocese of Oke-Osun for children, young people and adults: worship, discipleship and service.' },
  '/groups': { title: 'Church groups and fellowships', description: 'Fellowships and organisations in the Anglican Diocese of Oke-Osun, including the youth fellowship and women’s groups.' },
  '/groups/ayf': { title: 'Anglican Youth Fellowship (AYF)', description: 'The youth fellowship of the Diocese of Oke-Osun, uniting young Anglicans in worship and service.' },
  '/groups/womens-organization': { title: 'Women’s Organization', description: 'Women’s ministries of the Diocese of Oke-Osun: Women’s Guild, Mothers’ Union, Clergy Wives and more.' },
  '/groups/womens-organization/womens-guild': { title: 'Women’s Guild', description: 'The Women’s Guild of the Diocese of Oke-Osun: fellowship and service for adult women.' },
  '/groups/womens-organization/mothers-union': { title: 'Mothers’ Union', description: 'The Mothers’ Union in the Diocese of Oke-Osun, supporting marriage, family life and Christian parenting.' },
  '/groups/womens-organization/clergy-wives': { title: 'Clergy Wives', description: 'Fellowship and support for the wives of clergy in the Diocese of Oke-Osun.' },
  '/groups/womens-organization/girls-and-ladies-guild': { title: 'Girls and Ladies Guild', description: 'Discipleship for girls and young women in the Diocese of Oke-Osun.' },
  '/groups/womens-organization/boys-samuel-mission': { title: 'Boys and Samuel Mission', description: 'Christian formation for boys in the Diocese of Oke-Osun.' },
  '/news': { title: 'Diocesan news', description: 'News and announcements from the Anglican Diocese of Oke-Osun.' },
  '/events': { title: 'Events and programmes', description: 'Anglican events, conferences and programmes from the Diocese of Oke-Osun calendar and the Bishop’s itinerary.' },
  '/gallery': { title: 'Photo gallery', description: 'Pictures of worship, the Cathedral and the life of the Anglican Diocese of Oke-Osun.' },
  '/sermons': { title: 'Sermons', description: 'Sermons and Bible teaching from the Anglican Diocese of Oke-Osun.' },
  '/live': { title: 'Live services and streaming', description: 'Watch live services and broadcasts from the Anglican Diocese of Oke-Osun.' },
  '/prayer': { title: 'Prayer requests', description: 'Send a prayer request to the prayer team of the Anglican Diocese of Oke-Osun.' },
  '/resources': { title: 'Resources', description: 'Documents from the Diocese of Oke-Osun and how to request a copy from the Secretariat.' },
  '/contact': { title: 'Contact us', description: 'Address, telephone and email of the Anglican Diocese of Oke-Osun, Bishopscourt, Gbongan, Osun State.' },
  '/support': { title: 'Give to the Diocese', description: 'Give tithes, offerings and support for mission, building, education and welfare in the Diocese of Oke-Osun.' },
} as const;

export type PagePath = keyof typeof PAGES;

const HIDDEN: Partial<Record<PagePath, boolean>> = { '/news': !CONFIRMED.news, '/sermons': !CONFIRMED.sermons, '/clergy': !CONFIRMED.clergy };

export const indexablePages = () => (Object.keys(PAGES) as PagePath[]).filter((p) => !HIDDEN[p]);

const OG_IMAGE = { url: '/images/og.png', width: 1200, height: 630, alt: `Crest of the ${FULL_NAME}` };

/** One complete metadata object: Next replaces (does not deep-merge) openGraph and twitter. */
export function buildMetadata({ title, description, path, image, type = 'website', noindex, absoluteTitle }: {
  title: string; description: string; path: string; image?: string; type?: 'website' | 'article'; noindex?: boolean; absoluteTitle?: boolean;
}): Metadata {
  const images = [image ? { url: image, alt: title } : OG_IMAGE];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: absolute(path) },
    openGraph: { title, description, url: absolute(path), siteName: NAME, locale: 'en_NG', type, images },
    twitter: { card: 'summary_large_image', title, description, images },
    ...(noindex && { robots: { index: false, follow: true } }),
  };
}

export const pageMetadata = (path: PagePath) =>
  buildMetadata({ ...PAGES[path], path, noindex: HIDDEN[path], absoluteTitle: path === '/' });

/** Trim to a search-snippet length on a word boundary. */
export const snippet = (text: string, max = 160) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`);

export const ORG_ID = `${SITE_ORIGIN}/#organization`;
export const SITE_ID = `${SITE_ORIGIN}/#website`;
export const BISHOP_ID = `${SITE_ORIGIN}/about/bishop#person`;

export const siteGraph = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization', '@id': ORG_ID, name: FULL_NAME, alternateName: [NAME, 'Oke-Osun Diocese'], url: SITE_ORIGIN,
      logo: { '@type': 'ImageObject', url: absolute('/images/crest.png'), width: 247, height: 293 },
      email: SITE.email, telephone: SITE.phone,
      address: { '@type': 'PostalAddress', streetAddress: 'Bishopscourt, Alape Area', postOfficeBoxNumber: '251', addressLocality: 'Gbongan', addressRegion: 'Osun State', addressCountry: 'NG' },
      parentOrganization: { '@type': 'Organization', name: 'Church of Nigeria (Anglican Communion)' },
    },
    { '@type': 'WebSite', '@id': SITE_ID, url: SITE_ORIGIN, name: NAME, alternateName: FULL_NAME, inLanguage: 'en', publisher: { '@id': ORG_ID } },
  ],
});
