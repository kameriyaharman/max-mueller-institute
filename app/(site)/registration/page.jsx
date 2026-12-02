import { Phone, CircleCheck, ClipboardList, BadgeCheck, CalendarCheck, Mail, MapPin, FileText } from 'lucide-react';
import Brand from '@/components/Brand';
import { PageHero, JsonLd, Eyebrow } from '@/components/ui';
import RegistrationForm from '@/components/RegistrationForm';
import { submitRegistration } from '@/lib/reg-actions';
import { packagesFrom, inr } from '@/lib/reg-shared';
import { getGeneral, getPage, upcomingBatches } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { tel, waLink, fmtDate, payLink } from '@/lib/util';

const PATH = '/registration';
const DEF = {
  h1: 'German Language Course', h1_accent: 'Registration',
  intro: 'Register for German A1–C2 courses at Max Mueller Institute. Choose online or classroom learning, your preferred batch and course package — you get a registration number instantly.',
  meta_title: 'German Language Course Registration in Delhi | Max Mueller Institute',
  meta_desc: 'Register for German A1–C2 courses at Max Mueller Institute. Choose online or classroom learning, your preferred batch and course package.',
};

export async function generateMetadata() {
  const p = { ...DEF, ...((await getPage('registration')) || {}) };
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH, keywords: p.meta_keywords });
}

export default async function Registration({ searchParams }) {
  const sp = await searchParams;
  const [g, row, batches] = await Promise.all([getGeneral(), getPage('registration'), upcomingBatches("AND COALESCE(b.availability,'open') <> 'full'")]);
  const p = { ...DEF, ...(row || {}) };
  const packages = packagesFrom(g);
  const want = String(sp?.course || sp?.module || '').toUpperCase().replace(/LEVEL|GERMAN|FEE.*|:.*/g, '').trim();
  const selected = packages.find((x) => x.name.toUpperCase() === want)?.name || '';
  const avail = batches.map((b) => ({
    level: (String(b.code).toUpperCase().match(/[ABC][12]/) || [''])[0],
    mode: b.mode || 'Online',
    label: [b.course_name, b.start_date ? `starts ${fmtDate(b.start_date)}` : 'start date to be confirmed', b.days, b.timing, b.mode].filter(Boolean).join(' · '),
  }));
  const links = { privacy: '/privacy-policy', terms: g.terms_url || '/terms-of-use', admission: g.admission_policy_url || '/refund-and-cancellation-policy' };
  const crumbs = [{ name: 'Student Registration', url: PATH }];
  const steps = [
    [ClipboardList, 'Fill the form', 'Your details, course package, learning mode and batch preference.'],
    [BadgeCheck, 'Get your registration number', 'Issued instantly (e.g. MMI-2027-0001) with a PDF acknowledgement.'],
    [CalendarCheck, 'Admission confirmation', 'Our admissions team verifies your details and confirms your batch.'],
  ];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section alt">
        <div className="wrap reg-grid">
          <div className="form-card reg-card" data-reveal>
            <h2>Student registration &amp; admission form</h2>
            <p className="muted form-note">Fields marked * are required.</p>
            <RegistrationForm action={submitRegistration} packages={packages} batches={avail} selected={selected} links={links} payUrl={payLink(g)} />
          </div>
          <aside className="reg-side">
            <div className="box" data-reveal>
              <Eyebrow>How registration works</Eyebrow>
              <div className="info-list mt-sm">
                {steps.map(([I, t, d]) => <div className="info" key={t}><span className="ib yellow"><I size={19} /></span><div><b>{t}</b><small>{d}</small></div></div>)}
              </div>
            </div>
            <div className="box mt" data-reveal>
              <Eyebrow>Course fees</Eyebrow>
              <table className="reg-fees"><tbody>{packages.map((x) => <tr key={x.name}><td>{x.name}</td><td>{inr(x.fee)}</td></tr>)}</tbody></table>
              <p className="muted small"><CircleCheck size={14} /> Includes course books and GST. Exam fees not included.</p>
            </div>
            <div className="box mt" data-reveal>
              <Eyebrow>Need help?</Eyebrow>
              <ul className="reg-contact">
                <li><MapPin size={16} /> {g.address || 'G-4, First Floor, Hauz Khas, New Delhi – 110016'}</li>
                <li><Phone size={16} /> <a href={tel(g.phone1)}>{g.phone1}</a>{g.phone2 && <> / <a href={tel(g.phone2)}>{g.phone2}</a></>}</li>
                <li><Mail size={16} /> <a href={`mailto:${g.email || 'info@maxmuellerinstitute.com'}`}>{g.email || 'info@maxmuellerinstitute.com'}</a></li>
                <li><FileText size={16} /> <span><a href="/privacy-policy">Privacy Policy</a> · <a href={links.terms}>Terms &amp; Conditions</a> · <a href={links.admission}>Refund &amp; Cancellation Policy</a></span></li>
              </ul>
              <a className="btn btn-red btn-block mt-sm" href={payLink(g)} target="_blank" rel="noopener">Pay Fees Online</a>
              <a className="btn btn-green btn-block mt-sm" href={waLink(g)} target="_blank" rel="noopener"><Brand name="whatsapp" size={17} /> WhatsApp us</a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
