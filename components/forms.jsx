'use client';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { User, Phone, Mail, BookOpen, Send, CalendarCheck, MessageSquareText, Loader2 } from 'lucide-react';

function Submit({ children, className = 'btn btn-red btn-block' }) {
  const { pending } = useFormStatus();
  return <button className={className} type="submit" disabled={pending}>{pending ? <><Loader2 size={17} className="spin" /> Sending…</> : children}</button>;
}

const Honeypot = () => <div className="hp" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>;

export function DemoForm({ action, page, course }) {
  return (
    <form className="form" action={action}>
      <input type="hidden" name="type" value="demo" /><input type="hidden" name="page" value={page} /><input type="hidden" name="course" value={course || ''} />
      <Honeypot />
      <label>Name<span className="field"><User size={17} /><input name="name" required placeholder="Your name" autoComplete="name" /></span></label>
      <label>Mobile number<span className="field"><Phone size={17} /><input name="mobile" required placeholder="+91" inputMode="tel" pattern="[0-9+ ]{10,15}" autoComplete="tel" /></span></label>
      <fieldset className="seg"><legend>Preferred mode</legend>
        <label><input type="radio" name="mode" value="Online" defaultChecked /><span>Online</span></label>
        <label><input type="radio" name="mode" value="Offline" /><span>Offline</span></label>
      </fieldset>
      <Submit><CalendarCheck size={17} /> Book My Free Demo</Submit>
    </form>
  );
}

const LEVELS = ['Beginner (no German yet)', 'Completed A1', 'Completed A2', 'Completed B1', 'Completed B2', 'Completed C1', 'Not sure'];

// Full demo-booking form for /free-demo
export function FreeDemoForm({ action, courses, selected, mode }) {
  return (
    <form className="form grid-form" action={action}>
      <input type="hidden" name="type" value="demo" /><input type="hidden" name="page" value="/free-demo" />
      <Honeypot />
      <label>Name<span className="field"><User size={17} /><input name="name" required placeholder="Your name" autoComplete="name" /></span></label>
      <label>Mobile number<span className="field"><Phone size={17} /><input name="mobile" required placeholder="+91" inputMode="tel" pattern="[0-9+ ]{10,15}" autoComplete="tel" /></span></label>
      <label>Email<span className="field"><Mail size={17} /><input name="email" type="email" placeholder="you@email.com" autoComplete="email" /></span></label>
      <label>Course of interest<span className="field"><BookOpen size={17} /><select name="course" defaultValue={selected || 'Not sure — need guidance'}>
        {courses.map((c) => <option key={c.slug}>{c.name}</option>)}<option>Not sure — need guidance</option>
      </select></span></label>
      <label>Current German level<select name="level" defaultValue={LEVELS[0]}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
      <label>Preferred timing<select name="timing" defaultValue="Evening"><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Weekend</option></select></label>
      <fieldset className="seg full"><legend>Preferred mode</legend>
        <label><input type="radio" name="mode" value="Online" defaultChecked={mode !== 'offline'} /><span>Online</span></label>
        <label><input type="radio" name="mode" value="Offline" defaultChecked={mode === 'offline'} /><span>Offline (Hauz Khas)</span></label>
      </fieldset>
      <div className="full"><Submit><CalendarCheck size={17} /> BOOK MY FREE DEMO</Submit></div>
    </form>
  );
}

export function ContactForm({ action, courses, initialTab, selected }) {
  const [tab, setTab] = useState(initialTab);
  const demo = tab === 'demo';
  return (
    <>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={!demo} className={!demo ? 'on' : ''} onClick={() => setTab('contact')}><MessageSquareText size={15} /> Contact form</button>
        <button type="button" role="tab" aria-selected={demo} className={demo ? 'on' : ''} onClick={() => setTab('demo')}><CalendarCheck size={15} /> Book free demo</button>
      </div>
      <h2>{demo ? 'Book your free demo class' : 'Send us your enquiry'}</h2>
      <form className="form grid-form" action={action}>
        <input type="hidden" name="type" value={tab} /><input type="hidden" name="page" value="/contact" />
        <Honeypot />
        <label>Name<span className="field"><User size={17} /><input name="name" required placeholder="Your name" autoComplete="name" /></span></label>
        <label>Mobile<span className="field"><Phone size={17} /><input name="mobile" required placeholder="+91" inputMode="tel" pattern="[0-9+ ]{10,15}" autoComplete="tel" /></span></label>
        <label>Email<span className="field"><Mail size={17} /><input name="email" type="email" placeholder="you@email.com" autoComplete="email" /></span></label>
        <label>Course<span className="field"><BookOpen size={17} /><select name="course" defaultValue={selected || courses[0]?.name}>
          {courses.map((c) => <option key={c.slug}>{c.name}</option>)}<option>TestAS</option><option>Not sure — need guidance</option>
        </select></span></label>
        <label>Current level<select name="level">{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
        <label>Preferred timing<select name="timing" defaultValue="Evening"><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Weekend</option></select></label>
        <fieldset className="seg full"><legend>Online / Offline</legend>
          <label><input type="radio" name="mode" value="Online" defaultChecked /><span>Online</span></label>
          <label><input type="radio" name="mode" value="Offline" /><span>Offline</span></label>
        </fieldset>
        <label className="full">Message<textarea name="message" rows={4} placeholder="Your message…" /></label>
        <div className="full"><Submit>{demo ? <><CalendarCheck size={17} /> Book My Free Demo</> : <><Send size={17} /> Send Enquiry</>}</Submit></div>
      </form>
    </>
  );
}

export function BatchFilters({ courses, children }) {
  const [f, setF] = useState('all');
  const pick = (v) => {
    setF(v);
    document.querySelectorAll('.tbl tbody tr[data-level]').forEach((tr) => {
      const show = v === 'all' || (v.startsWith('lvl:') && tr.dataset.level === v.slice(4))
        || (v.startsWith('mode:') && tr.dataset.mode.startsWith(v.slice(5))) || (v === 'weekend' && tr.dataset.weekend === '1');
      tr.classList.toggle('hide', !show);
    });
  };
  const B = ({ v, children: c }) => <button type="button" className={`fbtn${f === v ? ' on' : ''}`} onClick={() => pick(v)}>{c}</button>;
  return (
    <>
      <div className="filters" role="group" aria-label="Filter batches">
        <B v="all">All</B>
        {courses.map((c) => <B key={c.code} v={`lvl:${c.code}`}>{c.code}</B>)}
        <B v="mode:online">Online</B><B v="mode:offline">Offline</B><B v="weekend">Weekend</B>
      </div>
      {children}
    </>
  );
}
