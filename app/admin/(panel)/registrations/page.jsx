import Link from 'next/link';
import { Download, Search } from 'lucide-react';
import * as db from '@/lib/db';
import { regWhere } from '@/lib/reg-admin';
import { REG_STATUS, ADMISSION_STATUS, PAYMENT_STATUS, inr } from '@/lib/reg-shared';

export default async function Registrations({ searchParams }) {
  const sp = await searchParams;
  const { sql, params, q } = regWhere(sp);
  const rows = await db.all(`SELECT * FROM registrations ${sql} ORDER BY created_at DESC LIMIT 500`, params);
  const qs = new URLSearchParams(Object.entries({ q, reg_status: sp?.reg_status || '', admission_status: sp?.admission_status || '', payment_status: sp?.payment_status || '' })).toString();
  const Sel = ({ name, opts, all }) => <select name={name} defaultValue={sp?.[name] || ''}><option value="">{all}</option>{opts.map((o) => <option key={o}>{o}</option>)}</select>;
  return (
    <>
      <div className="page-head"><h1>Registrations</h1><a className="btn" href={`/admin/api/registrations.csv?${qs}`}><Download size={15} /> Export CSV</a></div>
      <form className="filters">
        <input name="q" defaultValue={q} placeholder="Search reg. no, name, mobile, email, course…" />
        <Sel name="reg_status" opts={REG_STATUS} all="Registration: all" />
        <Sel name="admission_status" opts={ADMISSION_STATUS} all="Admission: all" />
        <Sel name="payment_status" opts={PAYMENT_STATUS} all="Payment: all" />
        <button className="btn"><Search size={15} /> Filter</button>
      </form>
      <div className="card"><div className="tw"><table className="t">
        <thead><tr><th>Reg. no</th><th>Date</th><th>Student</th><th>Course</th><th>Mode</th><th>Registration</th><th>Admission</th><th>Payment</th><th /></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className={r.reg_status === 'Submitted' ? 'new' : ''}>
              <td className="nowrap"><b>{r.reg_no}</b></td>
              <td className="nowrap">{new Date(r.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' })}</td>
              <td><b>{r.name}</b><br /><small>{r.mobile}{r.email ? ` · ${r.email}` : ''}</small></td>
              <td>{r.course}<br /><small>{inr(r.fee)}</small></td>
              <td><small>{r.mode}<br />{r.batch_type}</small></td>
              <td><span className="st">{r.reg_status}</span></td>
              <td><span className="st">{r.admission_status}</span></td>
              <td><span className="st">{r.payment_status}</span><br /><small>{inr(r.amount_received || 0)} received</small></td>
              <td><Link className="btn" href={`/admin/registrations/${r.id}`}>Open</Link></td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={9} className="muted">No registrations yet.</td></tr>}
        </tbody>
      </table></div></div>
    </>
  );
}
