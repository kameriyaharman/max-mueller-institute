import { RefreshCw } from 'lucide-react';
import * as db from '@/lib/db';
import { status } from '@/lib/importer';
import { startImport } from '@/lib/admin-actions';

export default async function ImportPage() {
  const left = await db.one("SELECT count(*)::int n FROM posts WHERE (body_html IS NULL OR body_html='')");
  return (
    <>
      <div className="page-head"><h1>Import from old website</h1></div>
      <div className="card">
        <p>Copies images still loading from <b>maxmuellerinstitute.com</b> (old server) into this website&apos;s own storage, and fetches full text for blog posts that are still drafts.</p>
        <p><b>{left.n}</b> blog posts still need content. Status: <b>{status.running ? 'running…' : status.last ? `last finished ${new Date(status.last).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}` : 'not run yet'}</b></p>
        <p className="help-box">Run this before pointing the domain to the new site — once the old server is switched off, images can no longer be copied.</p>
        <form action={startImport}><button className="btn primary" disabled={status.running}><RefreshCw size={15} /> Run import now</button></form>
      </div>
      {status.log.length > 0 && <div className="card"><h2>Log</h2><pre className="log">{status.log.slice().reverse().join('\n')}</pre></div>}
    </>
  );
}
