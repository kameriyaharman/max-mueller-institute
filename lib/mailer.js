// Outgoing email. Resend (API key from Admin → Email, or RESEND_API_KEY) is used first;
// SMTP (SMTP_HOST …) is the fallback. Settings live under the private 'email' key, which no public page reads.
import * as db from './db.js';

export async function mailConfig() {
  const s = (await db.getSetting('email')) || {};
  const key = String(s.resend_api_key || process.env.RESEND_API_KEY || '').trim();
  const fromEmail = String(s.from_email || process.env.MAIL_FROM_EMAIL || '').trim();
  const fromName = String(s.from_name || 'Max Mueller Institute').trim();
  const adminTo = String(s.admin_to || '').split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);
  return {
    enabled: s.enabled !== false,
    provider: key ? 'resend' : process.env.SMTP_HOST ? 'smtp' : null,
    key, fromEmail, fromName,
    from: fromEmail ? `${fromName} <${fromEmail}>` : 'Max Mueller Institute <onboarding@resend.dev>',
    replyTo: String(s.reply_to || '').trim() || undefined,
    adminTo,
    notifyEnquiries: s.notify_enquiries !== false,
    notifyRegistrations: s.notify_registrations !== false,
    studentConfirm: s.student_confirm !== false,
  };
}

const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export { esc };

async function logResult(ok, info, meta = {}) {
  try {
    const cur = (await db.getSetting('email_status')) || {};
    await db.setSetting('email_status', ok ? { ...cur, last_ok: new Date().toISOString(), last_ok_to: meta.to || info } : { ...cur, last_error: new Date().toISOString(), last_error_msg: String(info).slice(0, 300) });
    await db.q('INSERT INTO mail_log(kind,recipients,subject,provider,ok,error) VALUES($1,$2,$3,$4,$5,$6)',
      [meta.kind || null, String(meta.to || '').slice(0, 300), String(meta.subject || '').slice(0, 200), meta.provider || null, ok, ok ? null : String(info).slice(0, 500)]);
    await db.q('DELETE FROM mail_log WHERE id < (SELECT COALESCE(MAX(id),0) - 500 FROM mail_log)');
  } catch { /* logging is best-effort */ }
}

// Plain-language reason for common Resend / SMTP errors (shown in Admin → Email)
export function explainMailError(msg) {
  const m = String(msg || '').toLowerCase();
  if (/not verified|verify a domain|domain is not/.test(m)) return 'The From email’s domain is not verified in Resend. Resend → Domains → add maxmuellerinstitute.com, add the DNS records at the domain provider, click Verify.';
  if (/only send testing emails|your own email/.test(m)) return 'Resend is in testing mode: it only sends to the email you signed up to Resend with. Verify the domain maxmuellerinstitute.com in Resend to send to anyone.';
  if (/api key is invalid|invalid api key|unauthori|401|missing api key|restricted/.test(m)) return 'The Resend API key is wrong, deleted or has no sending permission. Create a new key (Full or Sending access) and paste it again.';
  if (/from.*(invalid|format)|invalid `from`|from field/.test(m)) return 'The From email is invalid. Use an address on the verified domain, e.g. noreply@maxmuellerinstitute.com (not a Gmail address).';
  if (/to.*(invalid|format)|invalid `to`/.test(m)) return 'A recipient email address is invalid. Check “Admin notification emails”.';
  if (/rate|too many|429/.test(m)) return 'Resend rate/daily limit reached. Wait a while or upgrade the Resend plan.';
  if (/fetch failed|timeout|abort|enotfound|econn/.test(m)) return 'The server could not reach Resend (network issue). Try again in a few minutes.';
  return '';
}

// attachments: [{ filename, content: Buffer|Uint8Array }]
export async function sendEmail({ to, subject, html, replyTo, attachments, kind }, cfgIn) {
  const cfg = cfgIn || await mailConfig();
  const list = (Array.isArray(to) ? to : [to]).filter(Boolean);
  const meta = { kind, to: list.join(', '), subject, provider: cfg.provider };
  if (!cfg.enabled || !cfg.provider || !list.length) {
    const reason = !cfg.provider ? 'Email not configured (no Resend API key)' : !cfg.enabled ? 'Email sending is switched off' : 'No recipient';
    await logResult(false, reason, meta);
    return { sent: false, reason };
  }
  try {
    if (cfg.provider === 'resend') {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST', signal: AbortSignal.timeout(10000),
        headers: { Authorization: `Bearer ${cfg.key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: cfg.from, to: list, subject, html, reply_to: replyTo || cfg.replyTo,
          attachments: attachments?.map((a) => ({ filename: a.filename, content: Buffer.from(a.content).toString('base64') })),
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(`${j.message || j.error || 'Resend error'} (HTTP ${r.status}${j.name ? `, ${j.name}` : ''})`);
      await logResult(true, list.join(', '), meta);
      return { sent: true, id: j.id };
    }
    const nodemailer = (await import('nodemailer')).default;
    const port = Number(process.env.SMTP_PORT || 587);
    const t = nodemailer.createTransport({
      host: process.env.SMTP_HOST, port, secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
    });
    await t.sendMail({ from: process.env.SMTP_FROM || cfg.from, to: list.join(', '), subject, html, replyTo: replyTo || cfg.replyTo, attachments: attachments?.map((a) => ({ filename: a.filename, content: Buffer.from(a.content) })) });
    await logResult(true, list.join(', '), meta);
    return { sent: true };
  } catch (e) {
    console.error('[mail]', e.message);
    await logResult(false, e.message, meta);
    return { sent: false, reason: e.message };
  }
}

export const mailWrap = (inner, g) => `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#1f2937;line-height:1.5">
<div style="background:#e8590c;color:#fff;padding:14px 20px;border-radius:8px 8px 0 0;font-weight:bold;font-size:16px">Max Mueller Institute</div>
<div style="border:1px solid #eee;border-top:0;padding:20px;border-radius:0 0 8px 8px">${inner}</div>
<p style="color:#64748b;font-size:12px;margin-top:16px">Max Mueller Institute · ${esc(g?.address || 'G-4, First Floor, Hauz Khas, New Delhi – 110016')} · ${esc(g?.phone1 || '')} · www.maxmuellerinstitute.com</p></div>`;

export const rowsTable = (rows) => `<table style="border-collapse:collapse;width:100%;font-size:14px">${rows.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:6px 10px;color:#64748b;width:160px;border-bottom:1px solid #eee;vertical-align:top">${esc(k)}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${esc(v)}</td></tr>`).join('')}</table>`;
