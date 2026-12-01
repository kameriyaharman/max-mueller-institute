'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

// Styled dropdown that still submits as a normal form field (a hidden native <select> keeps
// browser validation and form values working). options: string[] or { value, label }[]
export default function Select({ name, options, defaultValue = '', placeholder, required, icon: Icon, onChange }) {
  const list = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef(null);
  const id = useId();
  const current = list.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('touchstart', close); };
  }, [open]);

  const pick = (v) => { setValue(v); setOpen(false); onChange?.(v); };
  const key = (e) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      if (!open) { setOpen(true); setActive(Math.max(0, list.findIndex((o) => o.value === value))); return; }
      setActive((a) => (e.key === 'ArrowDown' ? Math.min(list.length - 1, a + 1) : Math.max(0, a - 1)));
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open && active >= 0) pick(list[active].value); else setOpen(!open);
    }
  };

  return (
    <div className={`sel${open ? ' open' : ''}${Icon ? ' has-icon' : ''}`} ref={box}>
      <select className="sel-native" name={name} value={value} required={required} onChange={(e) => pick(e.target.value)} tabIndex={-1} aria-hidden="true">
        <option value="">{placeholder || ''}</option>
        {list.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <button type="button" className="sel-btn" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} onKeyDown={key}>
        {Icon && <Icon size={17} className="sel-icon" />}
        <span className={current ? '' : 'sel-ph'}>{current ? current.label : (placeholder || 'Select')}</span>
        <ChevronDown size={17} className="sel-chev" />
      </button>
      {open && (
        <ul className="sel-list" role="listbox" id={id}>
          {list.map((o, i) => (
            <li key={o.value} role="option" aria-selected={o.value === value} className={`${o.value === value ? 'on' : ''}${i === active ? ' act' : ''}`}
              onMouseEnter={() => setActive(i)} onClick={() => pick(o.value)}>
              <span>{o.label}</span>{o.value === value && <Check size={16} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
