import type { MetadataRoute } from 'next';
import { SITE_ORIGIN } from '@/lib/seo';

/**
 * Admin and receipt pages are not disallowed here: crawlers must be able to fetch them to see
 * their noindex. Vercel preview deployments are blocked entirely.
 */
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === 'preview') return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${SITE_ORIGIN}/sitemap.xml` };
}
