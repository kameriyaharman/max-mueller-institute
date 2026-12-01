'use client';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { User, Phone, Mail, BookOpen, Send, CalendarCheck, MessageSquareText, Loader2, Clock, GraduationCap } from 'lucide-react';
import Select from './Select';

function Submit({ children, className = 'btn btn-red btn-block btn-lg' }) {
  const { pending } = useFormStatus();
  return <button className={className} type="submit" disabled={pending}>{pending ? <><Loader2 size={17} className="spin" /> Sending…</> : children}</button>;
}

const Honeypot = () => <div className="hp" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>;

// Same options as the Enroll Now form (Admin → Site settings → Registration form)
export const ENROLL_COURSES = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'IELTS'];
// "A1 Level" / "B2.1" / "German B2.2" → the matching Enroll Now option ("A1", "B2")
export function matchCourse(options, ...hints) {
  for (const h of hints) {
    const s = String(h || '').toUpperCase().replace(/GERMAN|LEVEL/g, '').trim();
    const hit = options.find((o) => s && s.startsWith(String(o).toUpperCase()));
    if (hit) return hit;
  }
  return '';
}

const Name = () => <label>Full name *<span className="field"><User size={17} /><input name="name" required placeholder="Enter your name" autoComplete="name" /></span></label>;
const Mobile = () => <label>Phone number *<span className="field"><Phone size={17} /><input name="mobile" required placeholder="+91 98xxx xxxxx" inputMode="tel" pattern="[0-9+ ]{10,15}" autoComplete="tel" /></span></label>;
const Email = ({ required }) => <label>Email address{required ? ' *' : ''}<span className="field"><Mail size={17} /><input name="email" type="email" required={required} placeholder="you@email.com" autoComplete="email" /></span></label>;

// Course pages, CMS pages: the same fields as the Enroll Now form
export function DemoForm({ action, page, course, level, options = ENROLL_COURSES }) {
  return (
    <form className="form" action={action}>
      <input type="hidden" name="type" value="demo" /><input type="hidden" name="page" value={page} />
      <Honeypot />
      <Name />
      <Email required />
      <Mobile />
      <label>Select course *<Select name="course" options={options} required placeholder="Select course" icon={BookOpen} defaultValue={matchCourse(options, level, course)} /></label>
      <label>Comment<textarea name="message" rows={3} placeholder="Your message (optional)" /></label>
      <Submit><CalendarCheck size={17} /> Book Your Free Demo Class</Submit>
    </form>
  );
}

export const LEVELS = ['Beginner (no German yet)', 'Completed A1', 'Completed A2', 'Completed B1', 'Completed B2', 'Completed C1', 'Not sure'];
const TIMINGS = ['Morning', 'Afternoon', 'Evening', 'Weekend'];

// Full demo-booking form for /free-demo
export function FreeDemoForm({ action, courses, selected, mode }) {
  const names = [...courses.map((c) => c.name), 'Not sure — need guidance'];
  return (
    <form className="form grid-form" action={action}>
      <input type="hidden" name="type" value="demo" /><input type="hidden" name="page" value="/free-demo" />
      <Honeypot />
      <Name />
      <Mobile />
      <Email required />
      <label>Course of interest *<Select name="course" options={names} required icon={BookOpen} placeholder="Select course" defaultValue={names.includes(selected) ? selected : ''} /></label>
      <label>Current German level<Select name="level" options={LEVELS} icon={GraduationCap} defaultValue={LEVELS[0]} /></label>
      <label>Preferred timing<Select name="timing" options={TIMINGS} icon={Clock} defaultValue="Evening" /></label>
      <fieldset className="seg full"><legend>Preferred mode</legend>
        <label><input type="radio" name="mode" value="Online" defaultChecked={mode !== 'offline'} /><span>Online</span></label>
        <label><input type="radio" name="mode" value="Classroom" defaultChecked={mode === 'offline'} /><span>Classroom (Hauz Khas)</span></label>
      </fieldset>
      <label className="full">Comment<textarea name="message" rows={3} placeholder="Your message (optional)" /></label>
      <div className="full"><Submit><CalendarCheck size={17} /> Book Your Free Demo Class</Submit></div>
    </form>
  );
}

export function ContactForm({ action, courses, initialTab, selected }) {
  const [tab, setTab] = useState(initialTab);
  const demo = tab === 'demo';
  const names = [...courses.map((c) => c.name), 'TestAS', 'Not sure — need guidance'];
  return (
    <>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={!demo} className={!demo ? 'on' : ''} onClick={() => setTab('contact')}><MessageSquareText size={15} /> Send an enquiry</button>
        <button type="button" role="tab" aria-selected={demo} className={demo ? 'on' : ''} onClick={() => setTab('demo')}><CalendarCheck size={15} /> Book a free demo</button>
      </div>
      <h2>{demo ? 'Book Your Free Demo Class' : 'Send us your enquiry'}</h2>
      <p className="muted form-note">Fields marked * are required. Our team usually replies within one working day.</p>
      <form className="form grid-form" action={action}>
        <input type="hidden" name="type" value={tab} /><input type="hidden" name="page" value="/contact" />
        <Honeypot />
        <Name />
        <Mobile />
        <Email />
        <label>Course *<Select name="course" options={names} required icon={BookOpen} placeholder="Select course" defaultValue={names.includes(selected) ? selected : ''} /></label>
        <label>Current level<Select name="level" options={LEVELS} icon={GraduationCap} defaultValue={LEVELS[0]} /></label>
        <label>Preferred timing<Select name="timing" options={TIMINGS} icon={Clock} defaultValue="Evening" /></label>
        <fieldset className="seg full"><legend>Learning mode</legend>
          <label><input type="radio" name="mode" value="Online" defaultChecked /><span>Online</span></label>
          <label><input type="radio" name="mode" value="Classroom" /><span>Classroom</span></label>
        </fieldset>
        <label className="full">Message<textarea name="message" rows={4} placeholder="Write your question here…" /></label>
        <div className="full"><Submit>{demo ? <><CalendarCheck size={17} /> Book Your Free Demo Class</> : <><Send size={17} /> Send Enquiry</>}</Submit></div>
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
        || (v.startsWith('mode:') && tr.dataset.mode.startsWith(v.slice(5)))
        || (v === 'weekend' && tr.dataset.weekend === '1') || (v === 'weekday' && tr.dataset.weekend === '0');
      tr.classList.toggle('hide', !show);
    });
  };
  const B = ({ v, children: c }) => <button type="button" className={`fbtn${f === v ? ' on' : ''}`} onClick={() => pick(v)} aria-pressed={f === v}>{c}</button>;
  return (
    <>
      <div className="filters" role="group" aria-label="Filter batches">
        <B v="all">All batches</B>
        {courses.map((c) => <B key={c.code} v={`lvl:${c.code}`}>{c.code}</B>)}
        <span className="fsep" aria-hidden="true" />
        <B v="mode:online">Online</B><B v="mode:offline">Classroom</B>
        <span className="fsep" aria-hidden="true" />
        <B v="weekday">Weekday</B><B v="weekend">Weekend</B>
      </div>
      {children}
    </>
  );
}
