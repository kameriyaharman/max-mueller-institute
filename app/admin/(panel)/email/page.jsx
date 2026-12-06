import { Mail, Send, CircleCheck, CircleAlert, ExternalLink } from 'lucide-react';
import * as db from '@/lib/db';
import { mailConfig, explainMailError } from '@/lib/mailer';
import { saveEmailSettings, sendTestEmail } from '@/lib/admin-actions';

const fmt = (d) => (d ? new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : '—');

export default async function EmailSettings({ searchParams }) {
  const sp = await searchParams;
  const s = (await db.getSetting('email')) || {};
  const st = (await db.getSetting('email_status')) || {};
  const cfg = await mailConfig();
  const log = await db.all('SELECT * FROM mail_log ORDER BY id DESC LIMIT 50').catch(() => []);
  const hint = explainMailError(st.last_error_msg);
  const key = String(s.resend_api_key || '');
  const masked = key ? `${key.slice(0, 3)}…${key.slice(-4)}` : '';
  const Chk = ({ name, label }) => <label className="check"><input type="checkbox" name={name} defaultChecked={s[name] !== false} /> {label}</label>;
  return (
    <>
      <div className="page-head"><h1><Mail size={22} /> Email (Resend)</h1></div>
      {sp?.saved && <p className="flash ok">Saved.</p>}
      {sp?.test === 'ok' && <p className="flash ok">Test email sent to {sp.to}. Check the inbox (and spam).</p>}
      {sp?.test === 'fail' && <p className="flash err">Test email failed: {sp.msg}{explainMailError(sp.msg) && <><br /><b>What to do:</b> {explainMailError(sp.msg)}</>}</p>}

      <div className="card">
        <h2>Status</h2>
        <p>{cfg.provider === 'resend' ? <><CircleCheck size={16} color="#16a34a" /> Sending through <b>Resend</b>{!s.resend_api_key && ' (key from the RESEND_API_KEY variable)'}.</> : cfg.provider === 'smtp' ? <><CircleCheck size={16} color="#16a34a" /> Sending through <b>SMTP</b> (server variables).</> : <><CircleAlert size={16} color="#d97706" /> Not configured — add a Resend API key below. Enquiries and registrations are still saved in admin.</>}</p>
        {hint && st.last_error > (st.last_ok || '') && <p className="flash err"><b>Why emails are failing:</b> {hint}</p>}
        <p className="muted small">Last sent: {fmt(st.last_ok)}{st.last_ok_to ? ` → ${st.last_ok_to}` : ''} · Last error: {fmt(st.last_error)}{st.last_error_msg ? ` — ${st.last_error_msg}` : ''}</p>
      </div>

      <div className="card">
        <h2>Settings</h2>
        <form action={saveEmailSettings} className="fgrid">
          <label className="full">Resend API key
            <input name="resend_api_key" type="password" autoComplete="off" placeholder={masked ? `Saved: ${masked} — leave empty to keep` : 're_xxxxxxxxxxxx'} />
            <small className="muted">From resend.com → API Keys (Sending access is enough). <a href="https://resend.com/api-keys" target="_blank" rel="noopener">Open Resend <ExternalLink size={12} /></a></small>
          </label>
          {masked && <label className="check full"><input type="checkbox" name="clear_key" /> Remove the saved API key</label>}
          <label>From name<input name="from_name" defaultValue={s.from_name || 'Max Mueller Institute'} /></label>
          <label>From email<input name="from_email" type="email" defaultValue={s.from_email || ''} placeholder="noreply@maxmuellerinstitute.com" /><small className="muted">Must be on a domain verified in Resend.</small></label>
          <label>Admin notification emails<input name="admin_to" defaultValue={s.admin_to || ''} placeholder="info@maxmuellerinstitute.com, admissions@…" /><small className="muted">Comma-separated. Empty = the site email.</small></label>
          <label>Reply-to (optional)<input name="reply_to" type="email" defaultValue={s.reply_to || ''} placeholder="info@maxmuellerinstitute.com" /></label>
          <div className="full chk-col">
            <Chk name="enabled" label="Email sending enabled" />
            <Chk name="notify_enquiries" label="Email admin on every enquiry / demo booking / Enroll Now form" />
            <Chk name="notify_registrations" label="Email admin on every student registration (with PDF)" />
            <Chk name="student_confirm" label="Send students a registration confirmation (with PDF and Pay Online button)" />
          </div>
          <div className="full"><button className="btn primary">Save settings</button></div>
        </form>
      </div>

      <div className="card">
        <h2>Send a test email</h2>
        <form action={sendTestEmail} className="fgrid">
          <label>Send to<input name="to" type="email" required placeholder="you@example.com" /></label>
          <div className="full"><button className="btn"><Send size={15} /> Send test email</button></div>
        </form>
      </div>

      <div className="card">
        <h2>Email log (last 50)</h2>
        <div className="tw"><table className="t">
          <thead><tr><th>Time</th><th>Email</th><th>To</th><th>Result</th></tr></thead>
          <tbody>
            {log.map((m) => (
              <tr key={m.id}>
                <td className="nowrap">{fmt(m.created_at)}</td>
                <td>{m.kind || '—'}<br /><small className="muted">{m.subject}</small></td>
                <td><small>{m.recipients}</small></td>
                <td>{m.ok ? <span className="st" style={{ color: '#166534' }}>Sent</span> : <><span className="st" style={{ color: '#991b1b' }}>Failed</span><br /><small>{m.error}</small>{explainMailError(m.error) && <><br /><small className="muted">{explainMailError(m.error)}</small></>}</>}</td>
              </tr>
            ))}
            {!log.length && <tr><td colSpan={4} className="muted">No emails attempted yet.</td></tr>}
          </tbody>
        </table></div>
      </div>

      <div className="card">
        <h2>Setup steps</h2>
        <ol className="steps-list">
          <li>Create a free account at <a href="https://resend.com" target="_blank" rel="noopener">resend.com</a>.</li>
          <li>Domains → Add domain → <b>maxmuellerinstitute.com</b>. Add the DNS records Resend shows (TXT/MX for SPF and DKIM) at your domain provider, then click Verify.</li>
          <li>API Keys → Create API key → paste it above, set the From email (e.g. noreply@maxmuellerinstitute.com) and Save.</li>
          <li>Send a test email. Until the domain is verified, Resend only delivers to your own Resend account email.</li>
        </ol>
      </div>
    </>
  );
}
