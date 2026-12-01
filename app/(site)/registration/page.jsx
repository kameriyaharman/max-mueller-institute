import { Phone, CircleCheck, CreditCard, ClipboardList, PhoneCall, CalendarCheck } from 'lucide-react';
import Brand from '@/components/Brand';
import { PageHero, JsonLd, Eyebrow } from '@/components/ui';
import RegistrationForm from '@/components/RegistrationForm';
import { submitRegistration } from '@/lib/reg-actions';
import { getGeneral, getPage } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { tel, waLink } from '@/lib/util';

const PATH = '/registration';
const DEF = {
  h1: 'Register for', h1_accent: 'German Classes',
  intro: 'Register for a German course at Max Mueller Institute — online or at our Hauz Khas, Delhi centre. Our team will call you to confirm your batch.',
  meta_title: 'Registration | German Classes in Delhi | Max Mueller Institute',
  meta_desc: 'Register for German classes at Max Mueller Institute — A1 to C2, online or at Hauz Khas, Delhi. Choose your level, schedule and course type, and our team will confirm your batch.',
};
// Same list as the old registration form; edit it in Admin → Site settings → Registration form
const DEFAULT_MODULES = [
  'A1 Level Fee: ₹16,999', 'A2 Level Fee: ₹17,999', 'A1 - A2 Combo Pack: ₹28,000', 'A1 - B1 Combo Pack: ₹44,000', 'A1 - B2 Combo Pack: ₹60,000',
  'B1 Level Fee: ₹18,999', 'B2.1 Level Fee: ₹15,000', 'B2.2 Level Fee: ₹15,000', 'C1.1 Level Fee: ₹15,000', 'C1.2 Level Fee: ₹15,000',
  'C2 Level Fee: ₹23,000', 'IELTS Fee: ₹12,000',
];

export async function generateMetadata() {
  const p = { ...DEF, ...((await getPage('registration')) || {}) };
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function Registration({ searchParams }) {
  const sp = await searchParams;
  const [g, row] = await Promise.all([getGeneral(), getPage('registration')]);
  const p = { ...DEF, ...(row || {}) };
  const modules = Array.isArray(g.reg_modules) && g.reg_modules.length ? g.reg_modules : DEFAULT_MODULES;
  const crumbs = [{ name: 'Registration', url: PATH }];
  const steps = [
    [ClipboardList, 'Fill the form', 'Choose your level, course type and preferred schedule.'],
    [PhoneCall, 'We call you', 'Our team confirms your batch, timing and fee.'],
    [CalendarCheck, 'Start learning', 'Join your batch online or at the Hauz Khas centre.'],
  ];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section alt">
        <div className="wrap contact-grid">
          <div data-reveal>
            <Eyebrow>How registration works</Eyebrow>
            <div className="info-list mt">
              {steps.map(([I, t, d]) => <div className="info" key={t}><span className="ib yellow"><I size={19} /></span><div><b>{t}</b><small>{d}</small></div></div>)}
            </div>
            <ul className="checks mt">
              <li><CircleCheck size={18} /> A1 to C2 levels</li>
              <li><CircleCheck size={18} /> Online &amp; classroom batches</li>
              <li><CircleCheck size={18} /> Weekday &amp; weekend schedules</li>
            </ul>
            {g.payment_link && <div className="box mt reg-pay">
              <b><CreditCard size={17} /> Online payment</b>
              <p className="muted">An online payment facility is also available.</p>
              <a className="btn btn-yellow" href={g.payment_link} target="_blank" rel="noopener"><CreditCard size={17} /> Pay Online</a>
            </div>}
            <div className="btn-row mt">
              <a className="btn btn-green" href={waLink(g)} target="_blank" rel="noopener"><Brand name="whatsapp" size={17} /> WhatsApp</a>
              <a className="btn btn-ghost" href={tel(g.phone1)}><Phone size={17} /> Call {g.phone1}</a>
            </div>
          </div>
          <div className="form-card" data-reveal data-reveal-delay="2">
            <h2>Registration form</h2>
            <RegistrationForm action={submitRegistration} modules={modules} selected={modules.includes(sp?.module) ? sp.module : ''} />
          </div>
        </div>
      </section>
    </>
  );
}
