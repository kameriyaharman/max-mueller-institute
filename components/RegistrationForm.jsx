'use client';
import { useMemo, useRef, useState, useTransition } from 'react';
import { User, Phone, Mail, MapPin, BookOpen, Send, Loader2, Calendar, Home, Hash, Globe, CalendarDays, Clock, Users, CreditCard, AlertCircle, IndianRupee, School, BadgeCheck } from 'lucide-react';
import Select from './Select';
import Brand from './Brand';
import { BATCH_TYPES, MODES, inr, firstLevel } from '@/lib/reg-shared';

const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry', 'Outside India'];
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const NEXT = 'Next available batch — institute will suggest';

const F = ({ label, req, icon: I, full, children }) => (
  <label className={full ? 'full' : undefined}>{label}{req ? ' *' : ''}{I ? <span className="field"><I size={17} />{children}</span> : children}</label>
);
const Sec = ({ n, title, sub, children }) => (
  <fieldset className="reg-sec">
    <legend><span className="reg-n">{n}</span>{title}</legend>
    {sub && <p className="muted small reg-sub">{sub}</p>}
    <div className="form grid-form">{children}</div>
  </fieldset>
);

export default function RegistrationForm({ action, packages, batches, selected, links, payUrl }) {
  const [course, setCourse] = useState(selected || '');
  const [mode, setMode] = useState('');
  const [same, setSame] = useState(true);
  const [prev, setPrev] = useState('Beginner / no previous knowledge');
  const [err, setErr] = useState(null);
  const [pending, start] = useTransition();
  const formRef = useRef(null);
  const pkg = packages.find((p) => p.name === course);

  // Only currently available batches for the first level of the chosen package (and the chosen mode)
  const batchOptions = useMemo(() => {
    const lv = firstLevel(course);
    const m = mode.startsWith('Offline') ? 'offline' : mode ? 'online' : '';
    const list = batches.filter((b) => (!lv || b.level === lv) && (!m || b.mode.toLowerCase().includes(m)));
    return [NEXT, ...list.map((b) => b.label)];
  }, [course, mode, batches]);

  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setErr(null);
    start(async () => {
      const r = await action(fd);
      if (r?.error) {
        setErr(r.error);
        const el = r.field && formRef.current?.querySelector(`[name="${r.field}"]`);
        (el?.closest('label, fieldset') || formRef.current)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  };

  return (
    <form className="reg-form" onSubmit={submit} ref={formRef} noValidate={false}>
      <div className="hp" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>

      <Sec n="1" title="Student personal information">
        <F label="Full name" req icon={User} full><input name="name" required placeholder="As it should appear on your records" autoComplete="name" maxLength={120} /></F>
        <F label="Date of birth" icon={Calendar}><input name="dob" type="date" max={new Date().toISOString().slice(0, 10)} /></F>
        <F label="Gender"><Select name="gender" options={['Female', 'Male', 'Other', 'Prefer not to say']} placeholder="Select gender" icon={Users} /></F>
        <F label="Mobile number" req icon={Phone}><input name="mobile" required placeholder="+91 98xxx xxxxx" inputMode="tel" pattern="[0-9+ \-]{10,16}" autoComplete="tel" /></F>
        <F label="WhatsApp number" req icon={() => <Brand name="whatsapp" size={17} />}><input name="whatsapp" required placeholder="+91 98xxx xxxxx" inputMode="tel" pattern="[0-9+ \-]{10,16}" /></F>
        <F label="Email address" req icon={Mail} full><input name="email" type="email" required placeholder="you@email.com" autoComplete="email" /></F>
      </Sec>

      <Sec n="2" title="Student address">
        <F label="House / Flat number" req icon={Home}><input name="house" required autoComplete="address-line1" /></F>
        <F label="Street / Locality" req icon={MapPin}><input name="street" required autoComplete="address-line2" /></F>
        <F label="City" req icon={MapPin}><input name="city" required autoComplete="address-level2" /></F>
        <F label="State" req><Select name="state" options={STATES} required icon={MapPin} placeholder="Select state" defaultValue="Delhi" /></F>
        <F label="PIN code" req icon={Hash}><input name="pin" required inputMode="numeric" pattern="[0-9A-Za-z \-]{4,10}" autoComplete="postal-code" /></F>
        <F label="Country" req icon={Globe}><input name="country" required defaultValue="India" autoComplete="country-name" /></F>
        <label className="check full"><input type="checkbox" name="same_address" checked={same} onChange={(e) => setSame(e.target.checked)} /> <span>Permanent address same as current address</span></label>
        {!same && <F label="Permanent address" full><textarea name="permanent" rows={2} placeholder="House, street, city, state, PIN, country" /></F>}
      </Sec>

      <Sec n="3" title="Course selection" sub="Fees include course books and GST. Exam fees are not included.">
        <F label="Course / Package" req full><Select name="course" options={packages.map((p) => ({ value: p.name, label: `${p.name} — ${inr(p.fee)}` }))} required icon={BookOpen} placeholder="Select course or package" defaultValue={selected || ''} onChange={setCourse} /></F>
        <div className="full reg-fee" aria-live="polite"><IndianRupee size={18} /><span>Course fee</span><b>{pkg ? inr(pkg.fee) : 'Select a course to see the fee'}</b></div>
        <fieldset className="seg full"><legend>Learning mode *</legend>
          {MODES.map((m) => <label key={m}><input type="radio" name="mode" value={m} required checked={mode === m} onChange={() => setMode(m)} /><span>{m.startsWith('Online') ? <Globe size={15} /> : <School size={15} />}{m}</span></label>)}
        </fieldset>
        <fieldset className="seg full"><legend>Batch type *</legend>
          {BATCH_TYPES.map((t) => <label key={t}><input type="radio" name="batch_type" value={t} required defaultChecked={t === BATCH_TYPES[0]} /><span><Clock size={15} />{t}</span></label>)}
        </fieldset>
        <F label="Preferred start / batch" full><Select key={course + mode} name="batch" options={batchOptions} icon={CalendarDays} defaultValue={NEXT} /></F>
        <p className="full muted small reg-note">Batch availability and start date are confirmed by the institute.</p>
      </Sec>

      <Sec n="4" title="Previous German learning">
        <fieldset className="seg full"><legend>Your German background</legend>
          {['Beginner / no previous knowledge', 'Previously studied German'].map((v) => <label key={v}><input type="radio" name="previous" value={v} checked={prev === v} onChange={() => setPrev(v)} /><span>{v}</span></label>)}
        </fieldset>
        {prev === 'Previously studied German' && <>
          <F label="Last completed level"><Select name="last_level" options={LEVELS} placeholder="Select level" icon={BookOpen} /></F>
          <F label="Previous institute (optional)" icon={School}><input name="prev_institute" /></F>
        </>}
      </Sec>

      <Sec n="5" title="Emergency contact">
        <F label="Contact person name" icon={User}><input name="em_name" /></F>
        <F label="Relationship" icon={Users}><input name="em_relation" placeholder="e.g. Father, Mother, Spouse" /></F>
        <F label="Mobile number" icon={Phone}><input name="em_mobile" inputMode="tel" pattern="[0-9+ \-]{10,16}" /></F>
      </Sec>

      <Sec n="6" title="Fee & payment details" sub="Payments are marked as received only after verification by the institute.">
        <fieldset className="seg full"><legend>Payment preference</legend>
          {['Full Payment', 'Installment (subject to institute approval)'].map((v, i) => <label key={v}><input type="radio" name="pay_pref" value={v} defaultChecked={i === 0} /><span>{v}</span></label>)}
        </fieldset>
        <div className="full reg-pay-online">
          <div><b><CreditCard size={17} /> Pay online</b><small>Secure payment via Razorpay — UPI, cards, net banking. Opens in a new tab.</small></div>
          <a className="btn btn-red" href={payUrl} target="_blank" rel="noopener"><CreditCard size={17} /> Pay Online</a>
        </div>
        <F label="Payment method"><Select name="pay_method" options={['Online (Razorpay)', 'UPI', 'Bank Transfer', 'Other approved method']} placeholder="Select method" icon={CreditCard} /></F>
        <F label="Transaction ID / reference" icon={Hash}><input name="txn_id" placeholder="Razorpay payment ID / UTR, if already paid" maxLength={80} /></F>
      </Sec>

      <Sec n="7" title="Declaration & consent">
        <label className="check full"><input type="checkbox" name="agree_info" required /> <span>I confirm that all information provided is correct.</span></label>
        <label className="check full"><input type="checkbox" name="agree_terms" required /> <span>I agree to the institute&apos;s <a href={links.terms} target="_blank" rel="noopener">Terms &amp; Conditions</a>.</span></label>
        <label className="check full"><input type="checkbox" name="agree_verify" required /> <span>I understand that registration is subject to verification and admission confirmation by the institute.</span></label>
      </Sec>

      <div className="reg-auto">
        <span className="reg-auto-ic"><BadgeCheck size={22} /></span>
        <div>
          <b>Automatic Registration Number</b>
          <small>Sample registration ID</small>
          <span className="reg-auto-no">MMI-2027-0001</span>
          <p>Each successful registration receives a unique sequential number from the server.</p>
        </div>
      </div>

      {err && <p className="form-err" role="alert"><AlertCircle size={17} /> {err}</p>}
      <button className="btn btn-red btn-block btn-lg" type="submit" disabled={pending}>{pending ? <><Loader2 size={17} className="spin" /> Submitting…</> : <><Send size={17} /> Submit Registration</>}</button>
    </form>
  );
}
