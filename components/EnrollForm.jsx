'use client';
import { useFormStatus } from 'react-dom';
import { User, Phone, Mail, BookOpen, Send, Loader2 } from 'lucide-react';

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn btn-red btn-block" type="submit" disabled={pending}>{pending ? <><Loader2 size={17} className="spin" /> Sending…</> : <><Send size={17} /> Submit</>}</button>;
}

export default function EnrollForm({ action, courses, selected }) {
  return (
    <form className="form grid-form" action={action}>
      <input type="hidden" name="type" value="enroll" /><input type="hidden" name="page" value="/enroll-now" />
      <div className="hp" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <label>Name *<span className="field"><User size={17} /><input name="name" required placeholder="Enter name" autoComplete="name" /></span></label>
      <label>Email address *<span className="field"><Mail size={17} /><input name="email" type="email" required placeholder="you@email.com" autoComplete="email" /></span></label>
      <label>Phone number *<span className="field"><Phone size={17} /><input name="mobile" required placeholder="+91" inputMode="tel" pattern="[0-9+ ]{10,15}" autoComplete="tel" /></span></label>
      <label>Select course *<span className="field"><BookOpen size={17} /><select name="course" required defaultValue={courses.includes(selected) ? selected : ''}>
        <option value="" disabled>Select course</option>
        {courses.map((c) => <option key={c}>{c}</option>)}
      </select></span></label>
      <label className="full">Comment<textarea name="message" rows={4} placeholder="Your message (optional)" /></label>
      <div className="full"><Submit /></div>
    </form>
  );
}
