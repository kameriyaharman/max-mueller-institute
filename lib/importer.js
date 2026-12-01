// Pulls content from the old maxmuellerinstitute.com server into this site:
//  1) downloads every image still pointing at the old domain into the uploads folder
//  2) fetches full blog-post bodies that weren't captured in the seed
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import * as cheerio from 'cheerio';
import * as db from './db.js';
import { sanitize } from './util.js';

const OLD_RE = /https?:\/\/(?:www\.)?maxmuellerinstitute\.com\/[^\s"'<>)]+\.(?:png|jpe?g|gif|webp|svg)/gi;
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
const status = globalThis.__mmiImport || (globalThis.__mmiImport = { running: false, log: [], last: null });
const log = (m) => { status.log.push(`${new Date().toISOString().slice(11, 19)} ${m}`); if (status.log.length > 300) status.log.shift(); console.log('[import]', m); };

async function fetchWithTimeout(url, ms = 20000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (MMI site migration)' } });
  } finally { clearTimeout(t); }
}

const cache = new Map();
async function localize(url) {
  if (cache.has(url)) return cache.get(url);
  const ext = (url.match(/\.(png|jpe?g|gif|webp|svg)(?:$|\?)/i) || [, 'jpg'])[1].toLowerCase();
  const base = decodeURIComponent(url.split('/').pop().split('?')[0]).replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  const name = `${base}-${crypto.createHash('md5').update(url).digest('hex').slice(0, 6)}.${ext}`;
  const dir = path.join(UPLOAD_DIR, 'import');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, name);
  const pub = `/uploads/import/${name}`;
  if (!fs.existsSync(file)) {
    const res = await fetchWithTimeout(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(file, buf);
    await db.q('INSERT INTO media(url, filename, size) VALUES($1,$2,$3)', [pub, name, buf.length]);
  }
  cache.set(url, pub);
  return pub;
}

async function replaceInString(str) {
  if (!str || typeof str !== 'string') return str;
  const urls = [...new Set(str.match(OLD_RE) || [])];
  let out = str;
  for (const u of urls) {
    try { out = out.split(u).join(await localize(u)); } catch (e) { log(`image failed ${u}: ${e.message}`); }
  }
  return out;
}

async function replaceDeep(v) {
  if (typeof v === 'string') return replaceInString(v);
  if (Array.isArray(v)) { const r = []; for (const x of v) r.push(await replaceDeep(x)); return r; }
  if (v && typeof v === 'object') { const r = {}; for (const [k, x] of Object.entries(v)) r[k] = await replaceDeep(x); return r; }
  return v;
}

const COLS = {
  courses: ['image', 'body_html'], trainers: ['photo'], posts: ['image', 'body_html'], pages: ['image', 'og_image', 'body_html'],
};

async function importImages() {
  for (const s of await db.all('SELECT key, value FROM settings')) {
    if (!JSON.stringify(s.value).match(OLD_RE)) continue;
    await db.setSetting(s.key, await replaceDeep(s.value));
    log(`settings.${s.key} images localized`);
  }
  for (const [table, cols] of Object.entries(COLS)) {
    const rows = await db.all(`SELECT id, ${cols.join(',')} FROM ${table}`);
    for (const row of rows) {
      const upd = {};
      for (const c of cols) if (row[c] && OLD_RE.test(row[c])) { OLD_RE.lastIndex = 0; upd[c] = await replaceInString(row[c]); }
      OLD_RE.lastIndex = 0;
      const keys = Object.keys(upd);
      if (keys.length) await db.q(`UPDATE ${table} SET ${keys.map((k, i) => `${k}=$${i + 2}`).join(',')} WHERE id=$1`, [row.id, ...keys.map((k) => upd[k])]);
    }
  }
}

function extractArticle(html, title) {
  const $ = cheerio.load(html);
  $('script,style,noscript,form,nav,header,footer,iframe,.modal,.sidebar,aside').remove();
  const sels = ['.blog-details', '.blog-detail', '.blog-content', '.single-blog', '.post-content', '.entry-content', 'article', '.blog-single', '.details-content'];
  let el = null;
  for (const s of sels) { const c = $(s).first(); if (c.length && c.text().trim().length > 400) { el = c; break; } }
  if (!el) {
    // the element whose direct <p>/<h2>/<li> children carry the most text
    let best = null; let bestLen = 0;
    $('div, section').each((_, d) => {
      const len = $(d).children('p,h2,h3,h4,ul,ol').text().length;
      if (len > bestLen) { bestLen = len; best = d; }
    });
    if (best && bestLen > 400) el = $(best);
  }
  if (!el) return null;
  el.find('h1').remove();
  let out = sanitize(el.html());
  if (title) out = out.replace(new RegExp(`<h[1-3][^>]*>\\s*${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*</h[1-3]>`, 'i'), '');
  // drop "Recent posts"/share widgets left over
  out = out.replace(/<h[2-4][^>]*>\s*(Recent Posts?|Categories|Share|Tags)\s*<\/h[2-4]>[\s\S]*$/i, '');
  return out.trim().length > 300 ? out : null;
}

async function importPosts() {
  const rows = await db.all("SELECT id, title, old_url FROM posts WHERE (body_html IS NULL OR body_html='') AND old_url IS NOT NULL ORDER BY id");
  for (const p of rows) {
    try {
      const res = await fetchWithTimeout(p.old_url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      const body = extractArticle(html, p.title);
      if (!body) { log(`no article body found: ${p.old_url}`); continue; }
      const $ = cheerio.load(html);
      const metaDesc = $('meta[name="description"]').attr('content') || null;
      const metaTitle = $('title').text().trim() || null;
      const text = cheerio.load(body).text().replace(/\s+/g, ' ').trim();
      await db.q(`UPDATE posts SET body_html=$2, published=true, meta_title=COALESCE(NULLIF(meta_title,''),$3),
        meta_desc=COALESCE(NULLIF(meta_desc,''),$4), excerpt=COALESCE(NULLIF(excerpt,''),$5), updated_at=now() WHERE id=$1`,
      [p.id, body, metaTitle, metaDesc, text.slice(0, 220)]);
      log(`post imported: ${p.title.slice(0, 60)}`);
    } catch (e) { log(`post failed ${p.old_url}: ${e.message}`); }
  }
}

async function runImport() {
  if (status.running) return;
  status.running = true;
  log('Import started');
  try {
    await importPosts();
    await importImages();
    log('Import finished');
  } catch (e) { log(`Import error: ${e.message}`); }
  status.running = false;
  status.last = new Date();
}

export { runImport, status, UPLOAD_DIR };
