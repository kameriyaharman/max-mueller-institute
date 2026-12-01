import * as db from '@/lib/db';
import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const base = siteUrl();
  const [pages, courses, posts] = await Promise.all([
    db.all('SELECT slug, core, updated_at FROM pages WHERE published AND slug <> \'thank-you\''),
    db.all('SELECT slug, updated_at FROM courses WHERE published'),
    db.all('SELECT slug, updated_at, published_at FROM posts WHERE published'),
  ]);
  return [
    ...pages.map((p) => ({ url: p.slug === 'home' ? `${base}/` : `${base}/${p.slug}`, lastModified: p.updated_at, priority: p.slug === 'home' ? 1 : p.core ? 0.8 : 0.6 })),
    ...courses.map((c) => ({ url: `${base}/${c.slug}`, lastModified: c.updated_at, priority: 0.9 })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updated_at || p.published_at, priority: 0.5 })),
  ];
}
