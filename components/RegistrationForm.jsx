'use client';
import { useMemo, useRef, useState, useTransition } from 'react';
import { User, Phone, Mail, MapPin, BookOpen, Loader2, CalendarDays, CreditCard, AlertCircle, ArrowRight, ArrowLeft, Check, Globe, School, Pencil, ShieldCheck } from 'lucide-react';
import Select from './Select';
import { BATCH_TYPES, MODES, inr, firstLevel } from '@/lib/reg-shared';

const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry', 'Outside India'];
const STATUS = ['New student', 'Current student of Max Mueller Institute', 'Ex-student of Max Mueller Institute'];
const CUR_LEVEL = ['Beginner (no German yet)', 'Completed A1', 'Completed A2', 'Completed B1', 'Completed B2', 'Completed C1'];
const SCHEDULE_NOTE = { 'Regular Batch': 'Weekdays', 'Weekend Batch': 'Saturday & Sunday', 'Fast Track Batch': 'More classes per week' };
const NEXT = 'Next available batch — institute will suggest';
const STEPS = ['Personal details', 'Course details', 'Review & pay'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const digits = (x) => String(x || '').replace(/\D/g, '');

const F = ({ label, req, icon: I, full, children }) => (
  <label className={full ? 'full' : undefined}>{label}{req ? ' *' : ''}{I ? <span className="field"><I size={17} />{children}</span> : children}</label>
);
// Radio buttons shown as cards
function Cards({ name, options, value, onChange, cols }) {
  return (
    <div className={`opt-cards${cols ? ` c${cols}` : ''}`} role="radiogroup">
      {options.map((o) => (
        <label key={o.value} className={`opt-card${value === o.value ? ' on' : ''}`}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
          {o.icon && <o.icon size={20} className="opt-ic" />}
          <span className="opt-t">{o.label}</span>
          {o.sub && <small>{o.sub}</small>}
          <Check size={16} className="opt-ok" />
        </label>
      ))}
    </div>
  );
}

export default function RegistrationForm({ action, packages, batches, selected }) {
  const [step, setStep] = useState(0);
  const [v, setV] = useState({
    student_status: STATUS[0], name: '', mobile: '', wa_same: true, whatsapp: '', email: '', city: '', state: 'Delhi',
    mode: '', batch_type: '', course: selected || '', batch: NEXT, current_level: CUR_LEVEL[0], pay_pref: 'Full Payment',
  });
  const [agree, setAgree] = useState({ info: false, terms: false, verify: false });
  const [err, setErr] = useState(null);
  const [pending, start] = useTransition();
  const top = useRef(null);
  const set = (k) => (val) => { setErr(null); setV((s) => ({ ...s, [k]: val })); };
  const inp = (k) => ({ value: v[k], onChange: (e) => set(k)(e.target.value) });
  const pkg = packages.find((p) => p.name === v.course);
  const singles = packages.filter((p) => /^[ABC][12]$/.test(p.name));
  const combos = packages.filter((p) => !/^[ABC][12]$/.test(p.name));

  const batchOptions = useMemo(() => {
    const lv = firstLevel(v.course);
    const m = v.mode.startsWith('Offline') ? 'offline' : v.mode ? 'online' : '';
    const list = batches.filter((b) => (!lv || b.level === lv) && (!m || b.mode.toLowerCase().includes(m)));
    return [NEXT, ...list.map((b) => b.label)];
  }, [v.course, v.mode, batches]);

  const check = (s) => {
    if (s === 0) {
      if (!v.name.trim()) return 'Please enter your full name.';
      if (digits(v.mobile).length < 10) return 'Please enter a valid mobile number.';
      if (!EMAIL.test(v.email.trim())) return 'Please enter a valid email address.';
      if (!v.wa_same && digits(v.whatsapp).length < 10) return 'Please enter a valid WhatsApp number.';
      if (!v.city.trim()) return 'Please enter your city.';
    }
    if (s === 1) {
      if (!v.mode) return 'Please choose Online or Classroom.';
      if (!v.batch_type) return 'Please choose your preferred schedule.';
      if (!pkg) return 'Please select your course level or a combo pack.';
    }
    if (s === 2 && !(agree.info && agree.terms && agree.verify)) return 'Please tick all three declarations to continue.';
    return null;
  };
  const go = (n) => { setErr(null); setStep(n); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  const submit = (e) => {
    e.preventDefault();
    if (step < 2) { const m = check(step); if (m) { setErr(m); return; } go(step + 1); return; }
    for (const s of [0, 1, 2]) { const m = check(s); if (m) { setErr(m); if (s < 2) setStep(s); return; } }
    const fd = new FormData(e.currentTarget);
    setErr(null);
    start(async () => {
      const r = await action(fd);
      if (r?.error) setErr(r.error);
    });
  };

  const review = [
    ['Student', `${v.name} · ${v.student_status}`, 0],
    ['Mobile', v.wa_same ? `${v.mobile} (also WhatsApp)` : `${v.mobile} · WhatsApp ${v.whatsapp}`, 0],
    ['Email', v.email, 0], ['City', `${v.city}, ${v.state}`, 0],
    ['Course', pkg ? `${pkg.name} — ${inr(pkg.fee)}` : '', 1], ['Learning mode', v.mode.startsWith('Offline') ? 'Classroom (Hauz Khas, Delhi)' : v.mode, 1], ['Schedule', v.batch_type, 1],
    ['Preferred batch', v.batch, 1], ['Current level', v.current_level, 1],
  ];

  return (
    <form className="reg-form wiz" onSubmit={submit} noValidate>
      <div ref={top} className="wiz-top" />
      <ol className="wiz-steps">
        {STEPS.map((t, i) => (
          <li key={t} className={i === step ? 'on' : i < step ? 'done' : ''}>
            <button type="button" onClick={() => (i < step ? go(i) : null)} disabled={i > step}>
              <span className="wiz-n">{i < step ? <Check size={14} /> : i + 1}</span><span className="wiz-t">{t}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="hp" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      {/* every value is always submitted, whatever step is showing */}
      {Object.entries(v).map(([k, val]) => (k === 'wa_same' ? null : <input key={k} type="hidden" name={k} value={val} />))}
      <input type="hidden" name="whatsapp_final" value={v.wa_same ? v.mobile : v.whatsapp} />
      {agree.info && <input type="hidden" name="agree_info" value="on" />}
      {agree.terms && <input type="hidden" name="agree_terms" value="on" />}
      {agree.verify && <input type="hidden" name="agree_verify" value="on" />}

      {step === 0 && (
        <div className="wiz-pane">
          <h3>Personal details</h3>
          <Cards name="_status" value={v.student_status} onChange={set('student_status')} cols={3}
            options={[{ value: STATUS[0], label: 'I am a new student' }, { value: STATUS[1], label: 'I am currently studying here' }, { value: STATUS[2], label: 'I am an ex-student' }]} />
          <div className="form grid-form mt-sm">
            <F label="Full name" req icon={User} full><input {...inp('name')} placeholder="As it should appear on your certificate" autoComplete="name" maxLength={120} /></F>
            <F label="Mobile number" req icon={Phone}><input {...inp('mobile')} placeholder="+91 98xxx xxxxx" inputMode="tel" autoComplete="tel" /></F>
            <F label="Email address" req icon={Mail}><input {...inp('email')} type="email" placeholder="you@email.com" autoComplete="email" /></F>
            <label className="check full"><input type="checkbox" checked={v.wa_same} onChange={(e) => set('wa_same')(e.target.checked)} /> <span>My WhatsApp number is the same as my mobile number</span></label>
            {!v.wa_same && <F label="WhatsApp number" req icon={Phone}><input {...inp('whatsapp')} placeholder="+91 98xxx xxxxx" inputMode="tel" /></F>}
            <F label="City" req icon={MapPin}><input {...inp('city')} placeholder="e.g. New Delhi" autoComplete="address-level2" /></F>
            <F label="State" req><Select name="_state" options={STATES} icon={MapPin} defaultValue={v.state} onChange={set('state')} /></F>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="wiz-pane">
          <h3>Course details</h3>
          <p className="wiz-label">How do you want to learn? *</p>
          <Cards name="_mode" value={v.mode} onChange={set('mode')} cols={2}
            options={[{ value: MODES[0], label: 'Online', sub: 'Live classes from anywhere', icon: Globe }, { value: MODES[1], label: 'Classroom', sub: 'At our Hauz Khas centre, Delhi', icon: School }]} />
          <p className="wiz-label">Preferred schedule *</p>
          <Cards name="_batch_type" value={v.batch_type} onChange={set('batch_type')} cols={3}
            options={BATCH_TYPES.map((t) => ({ value: t, label: t, sub: SCHEDULE_NOTE[t] }))} />
          <p className="wiz-label">Select your level *</p>
          <div className="pkg-grid">
            {singles.map((p) => (
              <button type="button" key={p.name} className={`pkg${v.course === p.name ? ' on' : ''}`} onClick={() => set('course')(p.name)} aria-pressed={v.course === p.name}>
                <b>{p.name}</b><span>{inr(p.fee)}</span>
              </button>
            ))}
          </div>
          {combos.length > 0 && <>
            <p className="wiz-label">Or save with a combo pack</p>
            <div className="pkg-grid combo">
              {combos.map((p) => (
                <button type="button" key={p.name} className={`pkg${v.course === p.name ? ' on' : ''}`} onClick={() => set('course')(p.name)} aria-pressed={v.course === p.name}>
                  <b>{p.name}</b><span>{inr(p.fee)}</span>
                </button>
              ))}
            </div>
          </>}
          <p className="muted small mt-sm">Fees include course books and GST. Exam fees are not included.</p>
          <div className="form grid-form mt-sm">
            <F label="Preferred batch (optional)"><Select key={v.course + v.mode} name="_batch" options={batchOptions} icon={CalendarDays} defaultValue={NEXT} onChange={set('batch')} /></F>
            <F label="Your German level now"><Select name="_current_level" options={CUR_LEVEL} icon={BookOpen} defaultValue={v.current_level} onChange={set('current_level')} /></F>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="wiz-pane">
          <h3>Review &amp; pay</h3>
          <dl className="reg-review">
            {review.filter(([, val]) => val).map(([k, val, s]) => (
              <div key={k}><dt>{k}</dt><dd>{val}</dd><button type="button" className="rev-edit" onClick={() => go(s)}><Pencil size={13} /> Edit</button></div>
            ))}
          </dl>
          <div className="pay-box">
            <div className="pay-amt"><small>Course fee (incl. books &amp; GST)</small><b>{pkg ? inr(pkg.fee) : '—'}</b></div>
            <div className="pay-pref">
              {['Full Payment', 'Installment (subject to institute approval)'].map((o) => (
                <label key={o} className={v.pay_pref === o ? 'on' : ''}><input type="radio" name="_pay_pref" checked={v.pay_pref === o} onChange={() => set('pay_pref')(o)} /> {o}</label>
              ))}
            </div>
          </div>
          <div className="decl">
            <label className="check"><input type="checkbox" checked={agree.info} onChange={(e) => { setErr(null); setAgree({ ...agree, info: e.target.checked }); }} /> <span>I confirm that all information provided is correct.</span></label>
            <label className="check"><input type="checkbox" checked={agree.terms} onChange={(e) => { setErr(null); setAgree({ ...agree, terms: e.target.checked }); }} /> <span>I agree to the institute&apos;s <a href="/terms-of-use" target="_blank" rel="noopener">Terms &amp; Conditions</a> and <a href="/refund-and-cancellation-policy" target="_blank" rel="noopener">Refund Policy</a>.</span></label>
            <label className="check"><input type="checkbox" checked={agree.verify} onChange={(e) => { setErr(null); setAgree({ ...agree, verify: e.target.checked }); }} /> <span>I understand that registration is subject to verification and admission confirmation by the institute.</span></label>
          </div>
          <p className="muted small pay-note"><ShieldCheck size={15} /> After you submit, you get your registration number (e.g. MMI-2027-0001) and go straight to our secure Razorpay payment page — UPI, cards and net banking.</p>
        </div>
      )}

      {err && <p className="form-err" role="alert"><AlertCircle size={17} /> {err}</p>}
      <div className="wiz-nav">
        {step > 0 && <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)} disabled={pending}><ArrowLeft size={16} /> Back</button>}
        {step < 2
          ? <button type="submit" className="btn btn-red btn-lg">Continue <ArrowRight size={17} /></button>
          : <button type="submit" className="btn btn-red btn-lg" disabled={pending}>{pending ? <><Loader2 size={17} className="spin" /> Submitting…</> : <><CreditCard size={17} /> Submit &amp; Pay {pkg ? inr(pkg.fee) : ''}</>}</button>}
      </div>
    </form>
  );
}
