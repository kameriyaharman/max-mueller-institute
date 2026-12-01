import { Trash2 } from 'lucide-react';
import * as db from '@/lib/db';
import { deleteMedia } from '@/lib/admin-actions';
import MediaUpload from './MediaUpload';

export default async function Media() {
  const rows = await db.all('SELECT * FROM media ORDER BY created_at DESC LIMIT 400');
  return (
    <>
      <div className="page-head"><h1>Media library</h1></div>
      <div className="card"><MediaUpload /></div>
      <div className="media-grid">
        {rows.map((m) => (
          <div className="m" key={m.id}>
            {/\.pdf$/i.test(m.url) ? <div className="pdf">PDF</div> : <img src={m.url} alt="" loading="lazy" />}
            <input readOnly value={m.url} className="copy" title="Copy this URL into any image field" />
            <form action={deleteMedia}><input type="hidden" name="id" value={m.id} /><button className="link danger"><Trash2 size={13} /> Delete</button></form>
          </div>
        ))}
      </div>
    </>
  );
}
