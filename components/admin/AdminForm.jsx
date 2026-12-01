'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { Upload, ArrowUp, ArrowDown, X, Plus, Save, Code2, Loader2 } from 'lucide-react';

async function uploadFile(file) {
  const fd = new FormData(); fd.append('file', file);
  const r = await fetch('/admin/api/upload', { method: 'POST', body: fd });
  const j = await r.json();
  if (!j.url) throw new Error(j.error || 'Upload failed');
  return j.url;
}

function ImageInput({ name, value, onChange }) {
  const [v, setV] = useState(value || '');
  const [busy, setBusy] = useState(false);
  const set = (x) => { setV(x); onChange?.(x); };
  return (
    <div className="img-field">
      {v ? <img className="preview" src={v} alt="" /> : <span className="preview empty" />}
      <div className="img-ctl">
        <input name={name} value={v} onChange={(e) => set(e.target.value)} placeholder="Image URL or upload →" />
        <label className={`btn sm upl${busy ? ' busy' : ''}`}>
          {busy ? <Loader2 size={14} className="spin" /> : <Upload size={14} />} Upload
          <input type="file" accept="image/*" hidden onChange={async (e) => {
            const f = e.target.files[0]; if (!f) return;
            setBusy(true);
            try { set(await uploadFile(f)); } catch (err) { alert(err.message); }
            setBusy(false); e.target.value = '';
          }} />
        </label>
      </div>
    </div>
  );
}

function Repeater({ name, kind, fields, value }) {
  const [rows, setRows] = useState(Array.isArray(value) ? value : []);
  const upd = (i, k, v) => setRows((r) => r.map((x, j) => (j === i ? (kind === 'images' ? v : { ...x, [k]: v }) : x)));
  const move = (i, d) => setRows((r) => { const a = [...r]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; });
  return (
    <div className="repeater">
      <input type="hidden" name={name} value={JSON.stringify(rows)} />
      {rows.map((row, i) => (
        <div className="rep-row" key={i}>
          {kind === 'images'
            ? <ImageInput value={row} onChange={(v) => upd(i, null, v)} />
            : fields.map((f) => (
              <label key={f.name} className={`rep-f${f.textarea ? ' wide' : ''}`}>{f.label}
                {f.options
                  ? <select value={row?.[f.name] || ''} onChange={(e) => upd(i, f.name, e.target.value)}>{f.options.map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
                  : f.textarea
                    ? <textarea rows={2} value={row?.[f.name] || ''} onChange={(e) => upd(i, f.name, e.target.value)} />
                    : <input value={row?.[f.name] || ''} onChange={(e) => upd(i, f.name, e.target.value)} />}
              </label>
            ))}
          <div className="rep-ctl">
            <button type="button" title="Move up" onClick={() => move(i, -1)}><ArrowUp size={14} /></button>
            <button type="button" title="Move down" onClick={() => move(i, 1)}><ArrowDown size={14} /></button>
            <button type="button" className="danger" title="Remove" onClick={() => setRows((r) => r.filter((_, j) => j !== i))}><X size={14} /></button>
          </div>
        </div>
      ))}
      <button type="button" className="btn sm" onClick={() => setRows((r) => [...r, kind === 'images' ? '' : {}])}><Plus size={14} /> Add</button>
    </div>
  );
}

// Rich text editor (Quill, loaded from CDN on first use)
let quillLoading;
function loadQuill() {
  if (window.Quill) return Promise.resolve(window.Quill);
  if (!quillLoading) {
    quillLoading = new Promise((res, rej) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.snow.css'; document.head.appendChild(css);
      const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.js';
      s.onload = () => res(window.Quill); s.onerror = rej; document.head.appendChild(s);
    });
  }
  return quillLoading;
}

function HtmlEditor({ name, value }) {
  const [html, setHtml] = useState(value || '');
  const [src, setSrc] = useState(false);
  const host = useRef(null);
  const q = useRef(null);
  useEffect(() => {
    let alive = true;
    loadQuill().then((Quill) => {
      if (!alive || !host.current || q.current) return;
      const ed = new Quill(host.current, {
        theme: 'snow',
        modules: { toolbar: { container: [[{ header: [2, 3, 4, false] }], ['bold', 'italic', 'underline'], [{ list: 'ordered' }, { list: 'bullet' }], ['link', 'image', 'blockquote'], ['clean']],
          handlers: { image() {
            const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
            inp.onchange = () => uploadFile(inp.files[0]).then((url) => { const r = ed.getSelection(true); ed.insertEmbed(r.index, 'image', url, 'user'); }).catch((e) => alert(e.message));
            inp.click();
          } } } },
      });
      ed.clipboard.dangerouslyPasteHTML(value || '');
      ed.on('text-change', (_d, _o, source) => { if (source === 'user') setHtml(ed.root.innerHTML === '<p><br></p>' ? '' : ed.root.innerHTML); });
      q.current = ed;
    }).catch(() => setSrc(true));
    return () => { alive = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = () => {
    if (src && q.current) q.current.clipboard.dangerouslyPasteHTML(html);
    setSrc(!src);
  };
  return (
    <div className="html-ed">
      <input type="hidden" name={name} value={html} />
      <div style={{ display: src ? 'none' : 'block' }}><div ref={host} className="editor" /></div>
      {src && <textarea className="html-src" rows={14} value={html} onChange={(e) => setHtml(e.target.value)} />}
      <button type="button" className="link toggle-src" onClick={toggle}><Code2 size={13} /> {src ? 'Back to visual editor' : 'Edit HTML source'}</button>
    </div>
  );
}

function Counter({ max, children }) {
  const [n, setN] = useState(0);
  return (
    <div onInput={(e) => setN(e.target.value?.length || 0)} ref={(el) => { if (el && !n) { const i = el.querySelector('input,textarea'); if (i?.value) setN(i.value.length); } }}>
      {children}
      <small className={`counter${n > max ? ' over' : ''}`}>{n} / {max}</small>
    </div>
  );
}

function Field({ f, v, refs, locked, values }) {
  const val = v === undefined || v === null ? '' : v;
  if (f.type === 'bool') return <label className="check"><input type="checkbox" name={f.name} defaultChecked={!!v} /> {f.label}</label>;
  let input;
  switch (f.type) {
    case 'textarea': input = <textarea id={`f_${f.name}`} name={f.name} rows={f.rows || 3} defaultValue={val} />; break;
    case 'html': input = <HtmlEditor name={f.name} value={val} />; break;
    case 'select': input = <select id={`f_${f.name}`} name={f.name} defaultValue={String(val)}>{f.options.map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>; break;
    case 'ref': input = <select id={`f_${f.name}`} name={f.name} defaultValue={String(val)}><option value="">— none —</option>{(refs[f.name] || []).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>; break;
    case 'image': input = <ImageInput name={f.name} value={val} />; break;
    case 'lines': input = <textarea id={`f_${f.name}`} name={f.name} rows={Math.max(4, (v || []).length + 1)} defaultValue={(v || []).join('\n')} />; break;
    case 'repeater': case 'images': input = <Repeater name={f.name} kind={f.type} fields={f.fields || []} value={v || []} />; break;
    case 'number': input = <input id={`f_${f.name}`} type="number" step="any" name={f.name} defaultValue={val} />; break;
    case 'date': input = <input id={`f_${f.name}`} type="date" name={f.name} defaultValue={val} />; break;
    default: input = <input id={`f_${f.name}`} name={f.name} defaultValue={val} readOnly={locked} data-slug-from={f.type === 'slug' ? f.from : undefined} />;
  }
  if (f.counter) input = <Counter max={f.counter}>{input}</Counter>;
  return (
    <>
      <label htmlFor={`f_${f.name}`}>{f.label}{f.required && <span className="req"> *</span>}</label>
      {input}
      {f.help && <small className="help">{f.help}</small>}
    </>
  );
}

export default function AdminForm({ action, fields, values = {}, refs = {}, saved }) {
  const [state, formAction, pending] = useActionState(action, saved ? { ok: 'Saved' } : null);
  const groups = [];
  fields.forEach((f) => { const g = f.group || ''; let x = groups.find((z) => z.name === g); if (!x) { x = { name: g, fields: [] }; groups.push(x); } x.fields.push(f); });
  const form = useRef(null);
  useEffect(() => {
    // auto-fill slug from its source field while the slug is untouched
    const el = form.current; if (!el) return;
    const slug = el.querySelector('[data-slug-from]'); if (!slug || slug.readOnly) return;
    const src = el.querySelector(`[name="${slug.dataset.slugFrom}"]`); if (!src) return;
    let touched = !!slug.value;
    const a = () => { touched = true; };
    const b = () => { if (!touched) slug.value = src.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
    slug.addEventListener('input', a); src.addEventListener('input', b);
    return () => { slug.removeEventListener('input', a); src.removeEventListener('input', b); };
  }, []);
  return (
    <form action={formAction} className="aform" ref={form}>
      {state?.error && <div className="flash err">{state.error}</div>}
      {state?.ok && <div className="flash ok" key={state.at}>{state.ok}</div>}
      {groups.map((g) => (
        <div className="card" key={g.name || '_'}>
          {g.name && <h2>{g.name}</h2>}
          <div className="fgrid">
            {g.fields.map((f) => (
              <div key={f.name} className={`field${f.half ? ' half' : ''} type-${f.type}`}>
                <Field f={f} v={values[f.name]} refs={refs} locked={f.lockIf && values[f.lockIf]} values={values} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="savebar"><button className="btn primary lg" disabled={pending}>{pending ? <Loader2 size={16} className="spin" /> : <Save size={16} />} {pending ? 'Saving…' : 'Save'}</button></div>
    </form>
  );
}
