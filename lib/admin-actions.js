'use server';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import * as db from './db.js';
import { resources, settingsForms } from './admin-config.js';
import { sanitize, slugify } from './util.js';
import { createSession, destroySession, requireAdmin, getSession } from './auth.js';
import { runImport, UPLOAD_DIR } from './importer.js';

const loginHits = globalThis.__mmiLogin || (globalThis.__mmiLogin = new Map());

export async function login(_prev, formData) {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  const now = Date.now();
  const hits = (loginHits.get(ip) || []).filter((t) => now - t < 900000);
  if (hits.length >= 10) return { error: 'Too many attempts. Try again in 15 minutes.' };
  const email = String(formData.get('email') || '').toLowerCase().trim();
  const u = await db.one('SELECT * FROM users WHERE email=$1', [email]);
  if (!u || !(await bcrypt.compare(String(formData.get('password') || ''), u.password_hash))) {
    hits.push(now); loginHits.set(ip, hits);
    return { error: 'Wrong email or password.' };
  }
  await createSession(u);
  redirect('/admin');
}

export async function logout() {
  await destroySession();
  redirect('/admin/login');
}

const JSON_TYPES = new Set(['lines', 'repeater', 'images']);

function parseFields(fields, fd) {
  const out = {};
  for (const f of fields) {
    const v = fd.get(f.name);
    switch (f.type) {
      case 'bool': out[f.name] = v === 'on' || v === 'true' || v === '1'; break;
      case 'number': out[f.name] = v === '' || v === null ? null : Number(v); break;
      case 'ref': out[f.name] = v ? Number(v) : null; break;
      case 'date': out[f.name] = v || null; break;
      case 'html': out[f.name] = sanitize(String(v || '')); break;
      case 'slug': out[f.name] = slugify(v || fd.get(f.from) || ''); break;
      case 'lines': out[f.name] = String(v || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean); break;
      case 'repeater': case 'images': {
        let arr = []; try { arr = JSON.parse(String(v || '[]')); } catch { arr = []; }
        out[f.name] = f.type === 'images' ? arr.filter(Boolean) : arr.filter((o) => Object.values(o || {}).some((x) => String(x).trim()));
        break;
      }
      default: out[f.name] = v === null ? null : String(v).trim();
    }
  }
  return out;
}

const refreshSite = () => { globalThis.__mmiMapAt = 0; revalidatePath('/', 'layout'); };

// Addresses the website itself uses — a page or course URL can't take these
const RESERVED = new Set(['admin', 'api', 'blog', 'uploads', '_next', 'sitemap-xml', 'robots-txt', 'home']);
const URL_PREFIX = { courses: '/', pages: '/', posts: '/blog/' };

async function slugTaken(table, id, slug) {
  if (table === 'posts') return null;
  if (RESERVED.has(slug)) return 'That URL is reserved by the website — choose another.';
  const p = await db.one(`SELECT id FROM pages WHERE (slug=$1 OR route=$1)${table === 'pages' && id ? ' AND id<>$2' : ''} LIMIT 1`, table === 'pages' && id ? [slug, id] : [slug]).catch(() => null);
  if (p) return 'That URL is already used by another page — choose another.';
  const c = await db.one(`SELECT id FROM courses WHERE slug=$1${table === 'courses' && id ? ' AND id<>$2' : ''} LIMIT 1`, table === 'courses' && id ? [slug, id] : [slug]);
  if (c) return 'That URL is already used by a course — choose another.';
  return null;
}

// After a URL change: old address → new address (301), and older redirects follow along
async function addUrlRedirect(table, row, newSlug) {
  const pre = URL_PREFIX[table];
  const to = pre + newSlug;
  await db.q('DELETE FROM redirects WHERE lower(from_path)=lower($1)', [to]);
  await db.q('UPDATE redirects SET to_path=$2 WHERE to_path=$1', [pre + row.slug, to]);
  // a core page's original address is redirected by the route map automatically
  if (!(row.core && row.route === row.slug)) {
    await db.q(`INSERT INTO redirects(from_path, to_path, code) VALUES($1,$2,301)
      ON CONFLICT (from_path) DO UPDATE SET to_path=EXCLUDED.to_path, code=301`, [pre + row.slug, to]);
  }
}

export async function saveResource(key, id, _prev, formData) {
  await requireAdmin();
  const R = resources[key];
  if (!R) return { error: 'Unknown section' };
  let fields = R.fields;
  const hasSlug = fields.some((f) => f.name === 'slug');
  const before = id && hasSlug ? await db.one(`SELECT * FROM ${R.table} WHERE id=$1`, [id]) : null;
  if (before && R.table === 'pages' && before.slug === 'home') fields = fields.filter((f) => f.name !== 'slug');
  const vals = parseFields(fields, formData);
  const missing = fields.filter((f) => f.required && (vals[f.name] === null || vals[f.name] === ''));
  if (missing.length) return { error: `Please fill: ${missing.map((m) => m.label).join(', ')}` };
  const slugChanged = 'slug' in vals && (!before || before.slug !== vals.slug);
  if (slugChanged && URL_PREFIX[R.table]) {
    const err = await slugTaken(R.table, id, vals.slug);
    if (err) return { error: err };
  }
  const cols = Object.keys(vals);
  const params = cols.map((c) => (JSON_TYPES.has(fields.find((f) => f.name === c).type) ? JSON.stringify(vals[c]) : vals[c]));
  const hasUpdated = ['courses', 'posts', 'pages'].includes(R.table);
  let newId = id;
  try {
    if (id) {
      await db.q(`UPDATE ${R.table} SET ${cols.map((c, i) => `${c}=$${i + 2}`).join(', ')}${hasUpdated ? ', updated_at=now()' : ''} WHERE id=$1`, [id, ...params]);
    } else {
      const row = await db.one(`INSERT INTO ${R.table}(${cols.join(',')}) VALUES(${cols.map((_, i) => `$${i + 1}`).join(',')}) RETURNING id`, params);
      newId = row.id;
    }
    if (before && slugChanged && URL_PREFIX[R.table]) await addUrlRedirect(R.table, before, vals.slug);
  } catch (e) {
    return { error: e.code === '23505' ? 'That URL slug / path is already used — choose another.' : e.message };
  }
  refreshSite();
  if (!id) redirect(`/admin/r/${key}/${newId}?saved=1`);
  return { ok: slugChanged && before ? `Saved — new URL ${URL_PREFIX[R.table]}${vals.slug} (old URL redirects here)` : 'Saved', at: Date.now() };
}

export async function deleteResource(key, id) {
  await requireAdmin();
  const R = resources[key];
  const row = await db.one(`SELECT * FROM ${R.table} WHERE id=$1`, [id]);
  if (row && !(R.noDelete && R.noDelete(row))) await db.q(`DELETE FROM ${R.table} WHERE id=$1`, [id]);
  refreshSite();
  redirect(`/admin/r/${key}`);
}

export async function saveSettings(key, _prev, formData) {
  await requireAdmin();
  const form = settingsForms[key];
  if (!form) return { error: 'Unknown settings' };
  const cur = await db.getSetting(key);
  await db.setSetting(key, { ...cur, ...parseFields(form.fields, formData) });
  refreshSite();
  return { ok: 'Saved', at: Date.now() };
}

export async function updateEnquiry(formData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (formData.get('delete')) await db.q('DELETE FROM enquiries WHERE id=$1', [id]);
  else await db.q('UPDATE enquiries SET status=$2, notes=$3 WHERE id=$1', [id, formData.get('status'), formData.get('notes') || null]);
  revalidatePath('/admin/enquiries'); revalidatePath('/admin');
}

export async function deleteMedia(formData) {
  await requireAdmin();
  const m = await db.one('DELETE FROM media WHERE id=$1 RETURNING *', [Number(formData.get('id'))]);
  if (m && m.url.startsWith('/uploads/')) {
    const root = path.resolve(UPLOAD_DIR);
    const file = path.resolve(root, m.url.slice(9));
    if (file.startsWith(root + path.sep)) { try { fs.unlinkSync(file); } catch { /* gone */ } }
  }
  revalidatePath('/admin/media');
}

export async function startImport() {
  await requireAdmin();
  runImport().then(refreshSite);
  redirect('/admin/import?started=1');
}

export async function updateAccount(_prev, formData) {
  const s = await requireAdmin();
  const u = await db.one('SELECT * FROM users WHERE id=$1', [s.id]);
  const current = String(formData.get('current') || '');
  const password = String(formData.get('password') || '');
  const password2 = String(formData.get('password2') || '');
  const email = String(formData.get('email') || '').toLowerCase().trim();
  if (!(await bcrypt.compare(current, u.password_hash))) return { error: 'Current password is wrong.' };
  if (password) {
    if (password.length < 8 || password !== password2) return { error: 'New password must be 8+ characters and match.' };
    await db.q('UPDATE users SET password_hash=$2 WHERE id=$1', [u.id, await bcrypt.hash(password, 10)]);
  }
  if (email && email !== u.email) { await db.q('UPDATE users SET email=$2 WHERE id=$1', [u.id, email]); await createSession({ id: u.id, email }); }
  return { ok: 'Account updated' };
}

export async function whoami() { return getSession(); }

export async function updateRegistration(formData) {
  await requireAdmin();
  const { REG_STATUS, ADMISSION_STATUS, PAYMENT_STATUS } = await import('./reg-shared.js');
  const id = Number(formData.get('id'));
  const pick = (k, list) => (list.includes(formData.get(k)) ? formData.get(k) : list[0]);
  const amt = Math.max(0, parseInt(formData.get('amount_received'), 10) || 0);
  await db.q(`UPDATE registrations SET reg_status=$2, admission_status=$3, payment_status=$4, amount_received=$5, notes=$6, updated_at=now() WHERE id=$1`,
    [id, pick('reg_status', REG_STATUS), pick('admission_status', ADMISSION_STATUS), pick('payment_status', PAYMENT_STATUS), amt, String(formData.get('notes') || '').slice(0, 2000) || null]);
  revalidatePath('/admin/registrations');
  redirect(`/admin/registrations/${id}?saved=1`);
}

export async function saveEmailSettings(formData) {
  await requireAdmin();
  const cur = (await db.getSetting('email')) || {};
  const str = (k, n = 300) => String(formData.get(k) || '').trim().slice(0, n);
  const newKey = str('resend_api_key', 200);
  const next = {
    ...cur,
    from_name: str('from_name', 80) || 'Max Mueller Institute', from_email: str('from_email', 160),
    admin_to: str('admin_to', 400), reply_to: str('reply_to', 160),
    enabled: formData.get('enabled') === 'on', notify_enquiries: formData.get('notify_enquiries') === 'on',
    notify_registrations: formData.get('notify_registrations') === 'on', student_confirm: formData.get('student_confirm') === 'on',
  };
  if (newKey) next.resend_api_key = newKey;
  if (formData.get('clear_key') === 'on') delete next.resend_api_key;
  await db.setSetting('email', next);
  redirect('/admin/email?saved=1');
}

export async function sendTestEmail(formData) {
  await requireAdmin();
  const { sendEmail, mailWrap } = await import('./mailer.js');
  const to = String(formData.get('to') || '').trim().slice(0, 160);
  const r = await sendEmail({ kind: 'Test email', to, subject: 'Test email – Max Mueller Institute website', html: mailWrap('<h2 style="margin:0 0 8px">It works!</h2><p>This is a test email from the Max Mueller Institute website admin. Enquiry and registration emails will be sent the same way.</p>') });
  redirect(r.sent ? `/admin/email?test=ok&to=${encodeURIComponent(to)}` : `/admin/email?test=fail&msg=${encodeURIComponent(String(r.reason || 'unknown').slice(0, 200))}`);
}
