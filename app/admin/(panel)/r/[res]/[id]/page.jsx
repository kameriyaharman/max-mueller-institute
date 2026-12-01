import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, Trash2 } from 'lucide-react';
import AdminForm from '@/components/admin/AdminForm';
import { resources } from '@/lib/admin-config';
import { saveResource, deleteResource } from '@/lib/admin-actions';
import * as db from '@/lib/db';

const plain = (fields) => fields.map(({ ...f }) => f); // fields are plain data already

export default async function EditPage({ params, searchParams }) {
  const { res, id } = await params;
  const sp = await searchParams;
  const R = resources[res];
  if (!R) notFound();
  const isNew = id === 'new';
  let values;
  if (isNew) {
    values = { published: true, show_home: true, sort: 0, mode: R.table === 'courses' ? 'Online · Offline' : 'Online', availability: 'open', code: R.table === 'redirects' ? 301 : undefined, rating: 5, published_at: new Date().toISOString().slice(0, 10) };
  } else {
    values = await db.one(`SELECT * FROM ${R.table} WHERE id=$1`, [Number(id)]);
    if (!values) notFound();
    for (const k of ['start_date', 'published_at']) if (values[k]) values[k] = new Date(values[k]).toISOString().slice(0, 10);
    for (const k of ['created_at', 'updated_at']) delete values[k];
  }
  const refs = {};
  for (const f of R.fields.filter((x) => x.type === 'ref')) refs[f.name] = await db.all(`SELECT id, ${f.refLabel} AS label FROM ${f.ref} ORDER BY id`);
  const view = !isNew && R.view ? R.view(values) : null;
  const canDelete = !isNew && !(R.noDelete && R.noDelete(values));
  return (
    <>
      <div className="page-head">
        <h1>{isNew ? `New ${R.singular.toLowerCase()}` : `Edit ${R.singular.toLowerCase()}`}</h1>
        <div className="btns">
          <Link className="btn" href={`/admin/r/${res}`}><ArrowLeft size={15} /> Back</Link>
          {view && <a className="btn" href={view} target="_blank" rel="noopener">View on site <ExternalLink size={14} /></a>}
        </div>
      </div>
      <AdminForm action={saveResource.bind(null, res, isNew ? null : Number(id))} fields={plain(R.fields)} values={JSON.parse(JSON.stringify(values))} refs={refs} saved={!!sp?.saved} />
      {canDelete && (
        <form action={deleteResource.bind(null, res, Number(id))} className="del-form">
          <button className="btn danger"><Trash2 size={15} /> Delete</button>
        </form>
      )}
    </>
  );
}
