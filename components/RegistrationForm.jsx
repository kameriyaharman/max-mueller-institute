'use client';
import { useFormStatus } from 'react-dom';
import { User, Phone, Mail, MapPin, BookOpen, Send, Loader2 } from 'lucide-react';
import Select from './Select';

const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry', 'Outside India'];

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn btn-red btn-block btn-lg" type="submit" disabled={pending}>{pending ? <><Loader2 size={17} className="spin" /> Sending…</> : <><Send size={17} /> Submit Registration</>}</button>;
}

export default function RegistrationForm({ action, modules, selected }) {
  return (
    <form className="form grid-form" action={action}>
      <div className="hp" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <fieldset className="seg full"><legend>I am</legend>
        <label><input type="radio" name="student" value="New student" defaultChecked /><span>A new student</span></label>
        <label><input type="radio" name="student" value="Ex-student of Max Mueller Institute" /><span>An ex-student of MMI</span></label>
      </fieldset>
      <label>Full name<span className="field"><User size={17} /><input name="name" required placeholder="Your name" autoComplete="name" /></span></label>
      <label>Mobile number<span className="field"><Phone size={17} /><input name="mobile" required placeholder="+91" inputMode="tel" pattern="[0-9+ ]{10,15}" autoComplete="tel" /></span></label>
      <label>Email<span className="field"><Mail size={17} /><input name="email" type="email" placeholder="you@email.com" autoComplete="email" /></span></label>
      <label>State / Union Territory<Select name="state" options={STATES} icon={MapPin} defaultValue="Delhi" /></label>
      <label className="full">Level / Module *<Select name="module" options={modules} required icon={BookOpen} placeholder="Select level / module" defaultValue={selected || ''} /></label>
      <fieldset className="seg"><legend>Course type</legend>
        <label><input type="radio" name="mode" value="Online" defaultChecked /><span>Online</span></label>
        <label><input type="radio" name="mode" value="Classroom" /><span>Classroom</span></label>
      </fieldset>
      <fieldset className="seg"><legend>Preferred schedule</legend>
        <label><input type="radio" name="schedule" value="Weekdays" defaultChecked /><span>Weekdays</span></label>
        <label><input type="radio" name="schedule" value="Weekends" /><span>Weekends</span></label>
      </fieldset>
      <label className="full">Location preference<Select name="location" options={['Hauz Khas, Delhi (centre)', 'Anywhere in India (online)']} icon={MapPin} defaultValue="Hauz Khas, Delhi (centre)" /></label>
      <div className="full"><Submit /></div>
    </form>
  );
}
