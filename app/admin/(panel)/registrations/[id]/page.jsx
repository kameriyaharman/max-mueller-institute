import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Download } from 'lucide-react';
import * as db from '@/lib/db';
import { updateRegistration } from '@/lib/admin-actions';
import { SECTIONS, display, REG_STATUS, ADMISSION_STATUS, PAYMENT_STATUS, inr } from '@/lib/registration';

export default async function Registration({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const r = await db.one('SELECT * FROM registrations WHERE id=$1', [Number(id) || 0]);
  if (!r) notFound();
  const d = { ...r.data, fee: r.fee };
  const balance = (r.fee || 0) - (r.amount_received || 0);
  const Sel = ({ name, opts }) => <select name={name} defaultValue={r[name]}>{opts.map((o) => <option key={o}>{o}</option>)}</select>;
  return (
    <>
      <div className="page-head">
        <h1>{r.reg_no} · {r.name}</h1>
        <div className="btns"><Link className="btn" href="/admin/registrations"><ArrowLeft size={15} /> All registrations</Link>
          <a className="btn" href={`/registration/acknowledgement?t=${r.token}`}><Download size={15} /> Acknowledgement PDF</a></div>
      </div>
      {sp?.saved && <p className="flash ok">Saved.</p>}
      <div className="card">
        <h2>Status &amp; payment</h2>
        <form action={updateRegistration} className="fgrid">
          <input type="hidden" name="id" value={r.id} />
          <label>Registration status<Sel name="reg_status" opts={REG_STATUS} /></label>
          <label>Admission status<Sel name="admission_status" opts={ADMISSION_STATUS} /></label>
          <label>Payment status<Sel name="payment_status" opts={PAYMENT_STATUS} /></label>
          <label>Amount received (₹)<input name="amount_received" type="number" min="0" step="1" defaultValue={r.amount_received || 0} /></label>
          <label>Course fee<input value={inr(r.fee)} readOnly /></label>
          <label>Balance amount<input value={inr(balance)} readOnly /></label>
          <label className="full">Internal notes<textarea name="notes" rows={3} defaultValue={r.notes || ''} /></label>
          <div className="full"><button className="btn primary">Save</button> <small className="muted">Mark payments only after verifying them. Last updated {new Date(r.updated_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}.</small></div>
        </form>
      </div>
      {SECTIONS.map(([title, fields]) => (
        <div className="card" key={title}>
          <h2>{title}</h2>
          <table className="t kv"><tbody>{fields.map(([k, l]) => <tr key={k}><th>{l}</th><td>{display(d, k) || <span className="muted">—</span>}</td></tr>)}</tbody></table>
        </div>
      ))}
      <p className="muted small">Submitted {new Date(r.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
    </>
  );
}
