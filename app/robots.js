import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/thank-you', '/api'] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
