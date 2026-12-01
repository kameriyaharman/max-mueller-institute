import { cache } from 'react';
import { getGeneral } from './data.js';
import { one } from './db.js';
import { stripTags } from './util.js';

export const siteUrl = () => (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
const abs = (u) => (!u ? undefined : u.startsWith('http') ? u : siteUrl() + u);

// Per-URL SEO extras (meta keywords + custom schema) edited in Admin → Pages / Courses / Blog posts
export const pageExtras = cache(async (path = '/') => {
  const parts = String(path).split('?')[0].split('/').filter(Boolean);
  const slug = parts.length ? parts[parts.length - 1] : 'home';
  try {
    if (parts[0] === 'blog' && parts.length === 2) return await one('SELECT meta_keywords, schema_json FROM posts WHERE slug=$1', [slug]);
    let row = null;
    try { row = await one('SELECT slug, core, meta_keywords, schema_json FROM pages WHERE route=$1 OR slug=$1 ORDER BY (route=$1) DESC LIMIT 1', [slug]); }
    catch { row = await one('SELECT slug, core, meta_keywords, schema_json FROM pages WHERE slug=$1', [slug]); }
    return row || await one('SELECT slug, false AS core, meta_keywords, schema_json FROM courses WHERE slug=$1', [slug]);
  } catch {
    return null;
  }
});

const kwList = (s) => String(s || '').split(/[,\n]/).map((k) => k.trim()).filter(Boolean);

// Build Next.js metadata for a page
export async function meta({ title, description, path = '/', image, type = 'website', noindex = false, keywords }) {
  const [g, extra] = await Promise.all([getGeneral(), pageExtras(path)]);
  const img = abs(image || g.default_og_image);
  const desc = description ? stripTags(description).slice(0, 300) : g.footer_about;
  const t = title || g.site_name;
  const kw = kwList(keywords || extra?.meta_keywords || g.meta_keywords);
  // a core page whose URL was changed in Admin → canonical points to its current URL
  const canon = extra?.core && extra.slug && extra.slug !== 'home' && /^\/[^/]+$/.test(path) ? '/' + extra.slug : path;
  return {
    title: { absolute: t },
    description: desc,
    keywords: kw.length ? kw : undefined,
    alternates: { canonical: siteUrl() + canon },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      title: t, description: desc, url: siteUrl() + canon, siteName: g.site_name,
      type, locale: 'en_IN', images: img ? [{ url: img }] : undefined,
    },
    twitter: { card: 'summary_large_image', title: t, description: desc, images: img ? [img] : undefined },
  };
}

// Admin-entered JSON-LD → safe script content (accepts pasted <script> wrappers; invalid JSON is skipped)
export function cleanJsonLd(text) {
  const s = String(text || '').replace(/<\/?script[^>]*>/gi, '').trim();
  if (!s) return null;
  try { return JSON.stringify(JSON.parse(s)).replace(/</g, '\\u003c'); } catch { return null; }
}

export function orgSchema(g) {
  const base = siteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': ['EducationalOrganization', 'LocalBusiness'],
    '@id': `${base}/#organization`,
    name: g.site_name, url: base + '/', logo: abs(g.logo), image: abs(g.default_og_image),
    telephone: g.phone1, email: g.email,
    address: { '@type': 'PostalAddress', streetAddress: 'G-4, First Floor, Hauz Khas', addressLocality: 'New Delhi', postalCode: '110016', addressRegion: 'Delhi', addressCountry: 'IN' },
    sameAs: [g.facebook, g.instagram, g.youtube, g.linkedin, g.twitter].filter(Boolean),
  };
}

export const breadcrumbSchema = (crumbs) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', url: '/' }, ...crumbs].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: siteUrl() + c.url })),
});

export function faqSchema(faqs) {
  const list = (faqs || []).filter((f) => f.q && f.a);
  if (!list.length) return null;
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: list.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: stripTags(f.a) } })),
  };
}

export const absUrl = abs;
