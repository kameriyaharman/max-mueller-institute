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
    name: s('name', 120), dob: s('dob', 10), gender: s('gender', 30),
    mobile: s('mobile', 20), whatsapp: s('whatsapp', 20), email: s('email').toLowerCase(),
    house: s('house'), street: s('street', 200), city: s('city', 80), state: s('state', 80), pin: s('pin', 10), country: s('country', 80),
    same_address: b.same_address ? 'Yes' : 'No',
    course: pkg?.name || '', mode: s('mode', 60), batch_type: s('batch_type', 60), batch: s('batch', 200),
    previous: s('previous', 60), last_level: s('last_level', 30), prev_institute: s('prev_institute', 120),
    em_name: s('em_name', 120), em_relation: s('em_relation', 60), em_mobile: s('em_mobile', 20),
    pay_pref: s('pay_pref', 40), pay_method: s('pay_method', 40), txn_id: s('txn_id', 80),
  };
  d.permanent = d.same_address === 'Yes' ? 'Same as current address' : s('permanent', 400);
  if (d.previous !== 'Previously studied German') { d.last_level = ''; d.prev_institute = ''; }

  const req = [['name', 'Full name'], ['house', 'House / Flat number'], ['street', 'Street / Locality'], ['city', 'City'], ['state', 'State'], ['country', 'Country']];
  for (const [k, l] of req) if (!d[k]) return { error: `Please enter your ${l.toLowerCase()}.`, field: k };
  if (digits(d.mobile).length < 10) return { error: 'Please enter a valid mobile number.', field: 'mobile' };
  if (digits(d.whatsapp).length < 10) return { error: 'Please enter a valid WhatsApp number.', field: 'whatsapp' };
  if (!EMAIL.test(d.email)) return { error: 'Please enter a valid email address.', field: 'email' };
  if (d.country.toLowerCase() === 'india' ? !/^\d{6}$/.test(d.pin) : !d.pin) return { error: 'Please enter a valid PIN code.', field: 'pin' };
  if (!pkg) return { error: 'Please select a course / package.', field: 'course' };
  if (!MODES.includes(d.mode)) return { error: 'Please select a learning mode.', field: 'mode' };
  if (!BATCH_TYPES.includes(d.batch_type)) return { error: 'Please select a batch type.', field: 'batch_type' };
  if (d.em_mobile && digits(d.em_mobile).length < 10) return { error: 'Please enter a valid emergency contact number.', field: 'em_mobile' };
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

  redirect(`/registration/confirmation?t=${token}`);
}
