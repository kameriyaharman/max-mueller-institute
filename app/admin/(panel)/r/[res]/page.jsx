import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Plus, Search, Pencil, ExternalLink, Check, Minus } from 'lucide-react';
import { resources } from '@/lib/admin-config';
import * as db from '@/lib/db';

export default async function ListPage({ params, searchParams }) {
  const { res } = await params;
  const sp = await searchParams;
  const R = resources[res];
  if (!R) notFound();
  const qs = String(sp?.q || '').trim();
  const rows = qs && R.searchable
    ? await db.all(`SELECT * FROM ${R.table} WHERE ${R.searchable.map((c) => `${c} ILIKE $1`).join(' OR ')} ORDER BY ${R.order}`, [`%${qs}%`])
    : await db.all(R.listSql || `SELECT * FROM ${R.table} ORDER BY ${R.order}`);
  const fmt = (row, c) => {
    const v = row[c[0]];
    if (c[2] === 'bool') return v ? <Check size={16} className="yes" /> : <Minus size={16} className="no" />;
    if (c[2] === 'inr') return v ? '₹' + Number(v).toLocaleString('en-IN') : (row.fee_text || '—');
    if (c[2] === 'date') return v ? new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—';
    if (v === null || v === undefined || v === '') return '—';
    return String(v).length > 70 ? String(v).slice(0, 70) + '…' : String(v);
  };
  return (
    <>
      <div className="page-head"><h1>{R.title}</h1><Link className="btn primary" href={`/admin/r/${res}/new`}><Plus size={16} /> Add {R.singular.toLowerCase()}</Link></div>
      {R.help && <p className="help-box">{R.help}</p>}
      {R.searchable && <form className="filters"><input name="q" defaultValue={qs} placeholder="Search…" /><button className="btn"><Search size={15} /> Search</button></form>}
      <div className="card"><div className="tw"><table className="t">
        <thead><tr>{R.columns.map((c) => <th key={c[0]}>{c[1]}</th>)}<th /></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {R.columns.map((c, i) => <td key={c[0]}>{i === 0 ? <Link href={`/admin/r/${res}/${row.id}`}><b>{fmt(row, c)}</b></Link> : fmt(row, c)}</td>)}
              <td className="nowrap right">
                <Link className="btn sm" href={`/admin/r/${res}/${row.id}`}><Pencil size={13} /> Edit</Link>
                {R.view && <> <a className="btn sm" href={R.view(row)} target="_blank" rel="noopener"><ExternalLink size={13} /></a></>}
              </td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={R.columns.length + 1} className="muted">Nothing here yet.</td></tr>}
        </tbody>
      </table></div></div>
    </>
  );
}
