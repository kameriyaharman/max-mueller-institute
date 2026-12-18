'use server';
import crypto from 'crypto';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import * as db from './db.js';
import { getGeneral } from './data.js';
import { packagesFrom, BATCH_TYPES, MODES, acknowledgementPdf, sendRegistrationEmails } from './registration.js';

const hits = globalThis.__mmiRegHits || (globalThis.__mmiRegHits = new Map());
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const digits = (v) => String(v || '').replace(/\D/g, '');

// Called from the registration form (client). Returns { error, field } on a problem,
// otherwise saves the record, issues MMI-YYYY-0001 and redirects to the confirmation page.
export async function submitRegistration(formData) {
  const b = Object.fromEntries(formData.entries());
  if (b.website) return { error: 'Something went wrong. Please try again.' }; // honeypot
  const h = await headers();
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 3600000);
  if (list.length >= 6) return { error: 'Too many registrations from this connection. Please call or WhatsApp us.' };

  const s = (k, n = 160) => String(b[k] ?? '').trim().slice(0, n);
  const g = await getGeneral();
  const pkg = packagesFrom(g).find((p) => p.name === s('course'));
  const d = {
    student_status: s('student_status', 60) || 'New student',
    name: s('name', 120), mobile: s('mobile', 20), whatsapp: s('whatsapp_final', 20) || s('whatsapp', 20) || s('mobile', 20),
    email: s('email').toLowerCase(), city: s('city', 80), state: s('state', 80),
    course: pkg?.name || '', mode: s('mode', 60), batch_type: s('batch_type', 60), batch: s('batch', 200),
    current_level: s('current_level', 40), pay_pref: s('pay_pref', 60) || 'Full Payment',
  };

  if (!d.name) return { error: 'Please enter your full name.', field: 'name' };
  if (digits(d.mobile).length < 10) return { error: 'Please enter a valid mobile number.', field: 'mobile' };
  if (digits(d.whatsapp).length < 10) return { error: 'Please enter a valid WhatsApp number.', field: 'whatsapp' };
  if (!EMAIL.test(d.email)) return { error: 'Please enter a valid email address.', field: 'email' };
  if (!d.city) return { error: 'Please enter your city.', field: 'city' };
  if (!pkg) return { error: 'Please select a course / package.', field: 'course' };
  if (!MODES.includes(d.mode)) return { error: 'Please select a learning mode.', field: 'mode' };
  if (!BATCH_TYPES.includes(d.batch_type)) return { error: 'Please select a schedule.', field: 'batch_type' };
  if (!(b.agree_info && b.agree_terms && b.agree_verify)) return { error: 'Please accept all three declarations to submit.', field: 'agree_info' };

  list.push(now); hits.set(ip, list);
  const year = Number(new Date().toLocaleString('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric' }));
  const token = crypto.randomBytes(18).toString('hex');
  const client = await db.pool.connect();
  let row;
  try {
    await client.query('BEGIN');
    // Row-locked counter per year → no duplicate numbers even with simultaneous submissions
    const { rows: [c] } = await client.query(
      'INSERT INTO reg_counters(year,n) VALUES($1,1) ON CONFLICT (year) DO UPDATE SET n=reg_counters.n+1 RETURNING n', [year]);
    const regNo = `MMI-${year}-${String(c.n).padStart(4, '0')}`;
    ({ rows: [row] } = await client.query(
      `INSERT INTO registrations(reg_no,token,name,mobile,whatsapp,email,course,fee,mode,batch_type,data)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [regNo, token, d.name, d.mobile, d.whatsapp, d.email, d.course, pkg.fee, d.mode, d.batch_type, JSON.stringify(d)]));
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('[registration]', e.message);
    return { error: 'We could not save your registration. Please try again or call us.' };
  } finally { client.release(); }

  try {
    const pdf = await acknowledgementPdf(row, g);
    await sendRegistrationEmails(row, g, pdf);
  } catch (e) { console.error('[registration mail]', e.message); }

  redirect(`/registration/confirmation?t=${token}&pay=1`);
}
