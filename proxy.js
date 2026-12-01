import { NextResponse } from 'next/server';

// URL map (renamed pages + redirects) from /api/route-map, cached for 20 s
async function getMap() {
  const g = globalThis;
  if (g.__mmiMap && Date.now() - (g.__mmiMapAt || 0) < 20000) return g.__mmiMap;
  try {
    const r = await fetch(`http://127.0.0.1:${process.env.PORT || 3000}/api/route-map`, { cache: 'no-store', signal: AbortSignal.timeout(1500) });
    if (r.ok) { g.__mmiMap = await r.json(); g.__mmiMapAt = Date.now(); }
  } catch { /* keep last map */ }
  return g.__mmiMap || { alias: {}, redirect: {} };
}

export async function proxy(req) {
  const path = req.nextUrl.pathname;
  const key = (path.replace(/\/+$/, '') || '/').toLowerCase();
  const m = await getMap();
  const r = m.redirect?.[key];
  if (r && r[0] && r[0].toLowerCase() !== key) {
    if (/^https?:\/\//.test(r[0])) return NextResponse.redirect(r[0], r[1]);
    const u = req.nextUrl.clone();
    u.pathname = r[0];
    u.search = '';
    return NextResponse.redirect(u, r[1]);
  }
  const h = new Headers(req.headers);
  h.set('x-mmi-path', path);
  const a = m.alias?.[key];
  if (a) {
    const u = req.nextUrl.clone();
    u.pathname = a;
    return NextResponse.rewrite(u, { request: { headers: h } });
  }
  return NextResponse.next({ request: { headers: h } });
}

export const config = { matcher: ['/((?!_next/|uploads/|admin|api/|favicon|robots.txt|sitemap.xml).*)'] };
