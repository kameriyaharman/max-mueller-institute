import { updateEnquiry } from '@/lib/admin-actions';

const STATUSES = ['new', 'contacted', 'demo booked', 'enrolled', 'not interested'];

export default function EnqTable({ rows }) {
  return (
    <div className="tw"><table className="t">
      <thead><tr><th>Date</th><th>Name</th><th>Mobile</th><th>Course</th><th>Mode</th><th>Type</th><th>Status</th><th /></tr></thead>
      <tbody>
        {rows.map((e) => (
          <tr key={e.id} className={e.status === 'new' ? 'new' : ''}>
            <td className="nowrap">{new Date(e.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
            <td><b>{e.name}</b>{e.email && <><br /><small>{e.email}</small></>}</td>
            <td className="nowrap"><a href={`tel:${e.mobile}`}>{e.mobile}</a> · <a href={`https://wa.me/${(e.mobile || '').replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}`} target="_blank" rel="noopener">WA</a></td>
            <td>{e.course}{e.level && <><br /><small>{e.level}{e.timing ? ` · ${e.timing}` : ''}</small></>}</td>
            <td>{e.mode}</td><td>{e.type}</td>
            <td><span className={`st ${e.status.replace(/\s/g, '-')}`}>{e.status}</span></td>
            <td><details className="pop"><summary>Open</summary><div>
              {e.message && <p>{e.message}</p>}<small>From: {e.page}</small>
              <form action={updateEnquiry}>
                <input type="hidden" name="id" value={e.id} />
                <select name="status" defaultValue={e.status}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                <textarea name="notes" rows={2} placeholder="Notes" defaultValue={e.notes || ''} />
                <div className="btns"><button className="btn primary">Save</button><button className="btn danger" name="delete" value="1">Delete</button></div>
              </form>
            </div></details></td>
          </tr>
        ))}
        {!rows.length && <tr><td colSpan={8} className="muted">No enquiries yet.</td></tr>}
      </tbody>
    </table></div>
  );
}
