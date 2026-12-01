'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Loader2 } from 'lucide-react';

export default function MediaUpload() {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <div className="filters">
      <label className={`btn primary${busy ? ' busy' : ''}`}>
        {busy ? <Loader2 size={15} className="spin" /> : <Upload size={15} />} Upload images
        <input type="file" accept="image/*,application/pdf" multiple hidden onChange={async (e) => {
          setBusy(true);
          for (const f of e.target.files) {
            const fd = new FormData(); fd.append('file', f);
            const r = await fetch('/admin/api/upload', { method: 'POST', body: fd });
            if (!r.ok) alert((await r.json()).error || 'Upload failed');
          }
          setBusy(false); e.target.value = ''; router.refresh();
        }} />
      </label>
      <small className="help">Images or PDF up to 8 MB. Click a file URL to select &amp; copy it.</small>
    </div>
  );
}
