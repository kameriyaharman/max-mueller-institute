// Student registration: packages, field labels, acknowledgement PDF and emails.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

import { inr } from './reg-shared.js';
import { payLink } from './util.js';
export * from './reg-shared.js';

// Ordered sections for the summary, acknowledgement and admin view
export const SECTIONS = [
  ['Personal information', [['name', 'Full name'], ['dob', 'Date of birth'], ['gender', 'Gender'], ['mobile', 'Mobile number'], ['whatsapp', 'WhatsApp number'], ['email', 'Email address']]],
  ['Address', [['house', 'House / Flat number'], ['street', 'Street / Locality'], ['city', 'City'], ['state', 'State'], ['pin', 'PIN code'], ['country', 'Country'], ['permanent', 'Permanent address']]],
  ['Course selection', [['course', 'Course / Package'], ['fee', 'Course fee'], ['mode', 'Learning mode'], ['batch_type', 'Batch type'], ['batch', 'Preferred batch']]],
  ['Previous German learning', [['previous', 'Previous knowledge'], ['last_level', 'Last completed level'], ['prev_institute', 'Previous institute']]],
  ['Emergency contact', [['em_name', 'Contact person'], ['em_relation', 'Relationship'], ['em_mobile', 'Mobile number']]],
  ['Fee & payment', [['pay_pref', 'Payment preference'], ['pay_method', 'Payment method'], ['txn_id', 'Transaction ID / reference']]],
];
export const display = (d, k) => (k === 'fee' ? inr(d.fee) : d[k] || '');

// ---------- Acknowledgement PDF (standard fonts → "Rs." instead of the ₹ sign) ----------
const ascii = (s) => String(s ?? '').replace(/₹/g, 'Rs. ').replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7E]/g, '');

export async function acknowledgementPdf(r, g) {
  const d = { ...r.data, fee: r.fee };
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Registration ${r.reg_no}`); pdf.setAuthor('Max Mueller Institute');
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const orange = rgb(0.91, 0.35, 0.05); const dark = rgb(0.06, 0.09, 0.16); const grey = rgb(0.4, 0.45, 0.52);
  let page = pdf.addPage([595, 842]); let y = 790;
  const M = 48; const W = 595 - M * 2;
  const wrap = (text, f, size, width) => {
    const words = ascii(text).split(/\s+/); const lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (f.widthOfTextAtSize(t, size) > width && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur); return lines.length ? lines : [''];
  };
  const need = (h) => { if (y - h < 70) { page = pdf.addPage([595, 842]); y = 790; } };
  const text = (t, x, yy, f = font, size = 10, color = dark) => page.drawText(ascii(t), { x, y: yy, font: f, size, color });

  page.drawRectangle({ x: 0, y: 812, width: 595, height: 30, color: orange });
  text('MAX MUELLER INSTITUTE', M, 822, bold, 12, rgb(1, 1, 1));
  text('Registration Acknowledgement', M, y, bold, 18); y -= 26;
  page.drawRectangle({ x: M, y: y - 44, width: W, height: 50, color: rgb(1, 0.95, 0.91) });
  text('Registration number', M + 12, y - 12, font, 9, grey); text(r.reg_no, M + 12, y - 32, bold, 18, orange);
  const when = new Date(r.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  text('Submitted on', M + 300, y - 12, font, 9, grey); text(when, M + 300, y - 30, bold, 11);
  y -= 68;

  for (const [title, fields] of SECTIONS) {
    const rows = fields.filter(([k]) => display(d, k));
    if (!rows.length) continue;
    need(40);
    text(title.toUpperCase(), M, y, bold, 10, orange); y -= 6;
    page.drawLine({ start: { x: M, y }, end: { x: M + W, y }, thickness: 0.6, color: rgb(0.88, 0.9, 0.92) }); y -= 15;
    for (const [k, label] of rows) {
      const lines = wrap(display(d, k), font, 10, W - 170);
      need(lines.length * 13 + 4);
      text(label, M, y, font, 9.5, grey);
      lines.forEach((l, i) => text(l, M + 170, y - i * 13, k === 'course' || k === 'fee' ? bold : font, 10));
      y -= lines.length * 13 + 5;
    }
    y -= 8;
  }
  need(110);
  const notes = [
    'Fee includes course books and GST. Exam fees are not included.',
    'Registration is subject to verification and admission confirmation by the institute.',
    'Batch timing and start date are confirmed by the institute based on availability.',
    'Payment is marked as received only after verification by the institute.',
    `Pay online: ${payLink(g)} (mention your registration number ${r.reg_no}).`,
  ];
  text('PLEASE NOTE', M, y, bold, 10, orange); y -= 15;
  for (const n of notes) { for (const l of wrap('- ' + n, font, 9.5, W)) { text(l, M, y, font, 9.5); y -= 12.5; } }
  y -= 10;
  const addr = g?.address || 'G-4, First Floor, Hauz Khas, New Delhi - 110016, India';
  const phones = [g?.phone1 || '+91-9899984123', g?.phone2 || '+91-9873924123'].filter(Boolean).join(' / ');
  for (const l of [`Max Mueller Institute, ${addr}`, `Phone: ${phones}   Email: ${g?.email || 'info@maxmuellerinstitute.com'}   www.maxmuellerinstitute.com`]) {
    for (const w of wrap(l, font, 8.5, W)) { need(12); text(w, M, y, font, 8.5, grey); y -= 11; }
  }
  return pdf.save();
}

// ---------- Emails (sent only when SMTP_HOST is configured) ----------
export function mailConfigured() { return Boolean(process.env.SMTP_HOST); }

function summaryHtml(r) {
  const d = { ...r.data, fee: r.fee };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return SECTIONS.map(([title, fields]) => {
    const rows = fields.filter(([k]) => display(d, k));
    if (!rows.length) return '';
    return `<h3 style="color:#e8590c;font-size:14px;margin:18px 0 6px">${title}</h3><table style="border-collapse:collapse;width:100%;font-size:13px">${rows.map(([k, l]) => `<tr><td style="padding:4px 8px;color:#64748b;width:180px;border-bottom:1px solid #eee">${l}</td><td style="padding:4px 8px;border-bottom:1px solid #eee">${esc(display(d, k))}</td></tr>`).join('')}</table>`;
  }).join('');
}

export async function sendRegistrationEmails(r, g, pdfBytes) {
  if (!mailConfigured()) return { sent: false, reason: 'SMTP not configured' };
  const nodemailer = (await import('nodemailer')).default;
  const port = Number(process.env.SMTP_PORT || 587);
  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
  });
  const from = process.env.SMTP_FROM || `Max Mueller Institute <${process.env.SMTP_USER || g?.email || 'info@maxmuellerinstitute.com'}>`;
  const admissions = g?.admissions_email || g?.email || 'info@maxmuellerinstitute.com';
  const attachments = [{ filename: `${r.reg_no}-acknowledgement.pdf`, content: Buffer.from(pdfBytes), contentType: 'application/pdf' }];
  const wrap = (inner) => `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#1f2937">${inner}<p style="color:#64748b;font-size:12px;margin-top:24px">Max Mueller Institute · ${g?.address || 'G-4, First Floor, Hauz Khas, New Delhi – 110016'} · ${g?.phone1 || ''}</p></div>`;
  const out = [];
  if (r.email) {
    out.push(t.sendMail({
      from, to: r.email, replyTo: admissions, subject: `Registration received – ${r.reg_no} | Max Mueller Institute`, attachments,
      html: wrap(`<h2 style="margin:0 0 8px">Thank you for registering, ${r.name.split(' ')[0]}!</h2>
        <p>Your registration number is <b style="color:#e8590c;font-size:18px">${r.reg_no}</b>.</p>
        <p>Our admissions team will verify your details and contact you to confirm your batch and admission. Your registration is subject to verification and admission confirmation. Payments are marked as received only after verification.</p>
        ${summaryHtml(r)}<p style="margin:22px 0"><a href="${payLink(g)}" style="background:#e8590c;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Pay Course Fee Online</a></p><p style="font-size:13px;color:#64748b">Secure payment via Razorpay. Please mention your registration number ${r.reg_no} in the payment notes.</p><p>Your acknowledgement PDF is attached.</p>`),
    }));
  }
  out.push(t.sendMail({
    from, to: admissions, replyTo: r.email || undefined, subject: `New registration ${r.reg_no} – ${r.name} (${r.course})`, attachments,
    html: wrap(`<h2 style="margin:0 0 8px">New student registration</h2><p><b>${r.reg_no}</b> · ${r.name} · ${r.mobile}</p>${summaryHtml(r)}`),
  }));
  const res = await Promise.allSettled(out);
  const failed = res.filter((x) => x.status === 'rejected');
  if (failed.length) console.error('[registration mail]', failed.map((f) => f.reason?.message).join('; '));
  return { sent: failed.length === 0 };
}
