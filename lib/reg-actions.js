'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import * as db from './db.js';

const hits = globalThis.__mmiRegHits || (globalThis.__mmiRegHits = new Map());

export async function submitRegistration(formData) {
  const b = Object.fromEntries(formData.entries());
  if (b.website) redirect('/thank-you?type=registration');
  const h = await headers();
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 3600000);
  if (list.length >= 8) redirect('/thank-you?error=limit');
  list.push(now); hits.set(ip, list);
  const s = (k, n = 120) => String(b[k] || '').trim().slice(0, n);
  const name = s('name');
  const mobile = s('mobile', 20).replace(/[^\d+ ]/g, '').trim();
  if (!name || mobile.replace(/\D/g, '').length < 10) redirect('/thank-you?error=invalid');
  const message = [`Student: ${s('student')}`, `State: ${s('state')}`, `Location: ${s('location')}`].join(' | ');
  await db.q('INSERT INTO enquiries(type,name,mobile,email,course,level,timing,mode,message,page) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)', [
    'registration', name, mobile, s('email', 160), s('module'), s('student', 60), s('schedule', 60), s('mode', 20), message, '/registration',
  ]);
  redirect('/thank-you?type=registration&from=%2Fregistration');
}
