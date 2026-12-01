import { Download, Search } from 'lucide-react';
import EnqTable from '@/components/admin/EnqTable';
import * as db from '@/lib/db';

export default async function Enquiries({ searchParams }) {
  const sp = await searchParams;
  const st = sp?.status || '';
  const qs = String(sp?.q || '').trim();
  const where = []; const params = [];
  if (st) { params.push(st); where.push(`status=$${params.length}`); }
  if (qs) { params.push(`%${qs}%`); where.push(`(name ILIKE $${params.length} OR mobile ILIKE $${params.length} OR email ILIKE $${params.length} OR course ILIKE $${params.length})`); }
  const rows = await db.all(`SELECT * FROM enquiries ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 500`, params);
  return (
    <>
      <div className="page-head"><h1>Enquiries</h1><a className="btn" href={`/admin/api/enquiries.csv?status=${encodeURIComponent(st)}&q=${encodeURIComponent(qs)}`}><Download size={15} /> Export CSV</a></div>
      <form className="filters">
        <input name="q" defaultValue={qs} placeholder="Search name, mobile, course…" />
        <select name="status" defaultValue={st}><option value="">All statuses</option>{['new', 'contacted', 'demo booked', 'enrolled', 'not interested'].map((s) => <option key={s}>{s}</option>)}</select>
        <button className="btn"><Search size={15} /> Filter</button>
      </form>
      <div className="card"><EnqTable rows={rows} /></div>
    </>
  );
}
