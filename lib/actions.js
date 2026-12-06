'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import * as db from './db.js';
import { getGeneral } from './data.js';
import { mailConfig, sendEmail, mailWrap, rowsTable } from './mailer.js';

const hits = globalThis.__mmiHits || (globalThis.__mmiHits = new Map());

export async function submitEnquiry(formData) {
  const b = Object.fromEntries(formData.entries());
  if (b.website) redirect('/thank-you');
  const h = await headers();
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 3600000);
  if (list.length >= 8) redirect('/thank-you?error=limit');
  list.push(now); hits.set(ip, list);
  const name = String(b.name || '').trim().slice(0, 120);
  const mobile = String(b.mobile || '').replace(/[^\d+ ]/g, '').trim().slice(0, 20);
  if (!name || mobile.replace(/\D/g, '').length < 10) redirect('/thank-you?error=invalid');
  await db.q('INSERT INTO enquiries(type,name,mobile,email,course,level,timing,mode,message,page) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)', [
    String(b.type || 'demo').slice(0, 20), name, mobile, String(b.email || '').slice(0, 160), String(b.course || '').slice(0, 60),
    String(b.level || '').slice(0, 60), String(b.timing || '').slice(0, 60), String(b.mode || '').slice(0, 20),
    String(b.message || '').slice(0, 2000), String(b.page || '').slice(0, 300),
  ]);
  const t = String(b.type || 'demo').replace(/[^a-z]/gi, '').slice(0, 20);
  try {
    const cfg = await mailConfig();
    if (cfg.provider && cfg.notifyEnquiries) {
      const g = await getGeneral();
      const to = cfg.adminTo.length ? cfg.adminTo : [g.admissions_email || g.email || 'info@maxmuellerinstitute.com'];
      const label = { demo: 'Free demo booking', contact: 'Contact enquiry', enroll: 'Enroll Now enquiry' }[t] || 'Website enquiry';
      const email = String(b.email || '').trim();
      await sendEmail({
        kind: label,
        to, replyTo: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined,
        subject: `${label}: ${name}${b.course ? ` (${String(b.course).slice(0, 40)})` : ''}`,
        html: mailWrap(`<h2 style="margin:0 0 12px">${label}</h2>${rowsTable([['Name', name], ['Mobile', mobile], ['Email', email], ['Course', b.course], ['Level', b.level], ['Timing', b.timing], ['Mode', b.mode], ['Message', b.message], ['Page', b.page]])}<p><a href="https://www.maxmuellerinstitute.com/admin/enquiries">Open enquiries in admin</a></p>`, g),
      }, cfg);
    }
  } catch (e) { console.error('[enquiry mail]', e.message); }
  redirect(`/thank-you?type=${t}&from=${encodeURIComponent(String(b.page || '').slice(0, 100))}`);
}
