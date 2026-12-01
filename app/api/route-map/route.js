import * as db from '@/lib/db';

export const dynamic = 'force-dynamic';

// URL map used by proxy.js: renamed core pages (new URL → page) and all redirects (incl. auto ones after a URL change)
export async function GET() {
  const [pages, reds, live] = await Promise.all([
    db.all("SELECT slug, route FROM pages WHERE core AND route IS NOT NULL AND route <> slug AND slug <> 'home'").catch(() => []),
    db.all('SELECT from_path, to_path, code FROM redirects').catch(() => []),
    db.all("SELECT slug FROM courses UNION SELECT slug FROM pages WHERE slug <> 'home'").catch(() => []),
  ]);
  const norm = (p) => (String(p || '').trim().toLowerCase().replace(/\/+$/, '') || '/');
  const alias = {};
  const redirect = {};
  for (const r of reds) redirect[norm(r.from_path)] = [r.to_path, Number(r.code) === 302 ? 302 : 301];
  for (const p of pages) { alias['/' + p.slug] = '/' + p.route; redirect['/' + p.route] = ['/' + p.slug, 301]; }
  for (const k of Object.keys(alias)) delete redirect[k];
  // a live page or course always wins over an old redirect with the same address
  for (const l of live) delete redirect['/' + String(l.slug).toLowerCase()];
  return Response.json({ alias, redirect });
}
