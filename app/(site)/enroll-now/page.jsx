import { Phone, CircleCheck, CreditCard } from 'lucide-react';
import Brand from '@/components/Brand';
import { PageHero, JsonLd, Eyebrow } from '@/components/ui';
import EnrollForm from '@/components/EnrollForm';
import { submitEnquiry } from '@/lib/actions';
import { getGeneral, getPage } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { tel, waLink , payLink } from '@/lib/util';

const PATH = '/enroll-now';
const DEF = {
  h1: 'Enroll', h1_accent: 'Now',
  intro: 'Register for a free demo class — A-level, B-level and C-level German, online & offline classes.',
  meta_title: 'Enroll Now | German Classes in Delhi | Max Mueller Institute',
  meta_desc: 'Enroll for German classes at Max Mueller Institute, Hauz Khas, Delhi. Register for a free demo class — A1 to C2, online and offline.',
};
// Same course list as the old Enroll Now form; edit it in Admin → Site settings → Registration form
const DEFAULT_COURSES = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'IELTS'];

export async function generateMetadata() {
  const p = { ...DEF, ...((await getPage('enroll-now')) || {}) };
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function EnrollNow({ searchParams }) {
  const sp = await searchParams;
  const [g, row] = await Promise.all([getGeneral(), getPage('enroll-now')]);
  const p = { ...DEF, ...(row || {}) };
  const courses = Array.isArray(g.enroll_courses) && g.enroll_courses.length ? g.enroll_courses : DEFAULT_COURSES;
  const crumbs = [{ name: 'Enroll Now', url: PATH }];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section alt">
        <div className="wrap contact-grid">
          <div data-reveal>
            <Eyebrow>Register for a free demo class</Eyebrow>
            <h2 className="mt-sm">A-Level | B-Level | C-Level</h2>
            <p className="muted">Online &amp; offline classes at our Hauz Khas, Delhi centre.</p>
            <ul className="checks mt">
              <li><CircleCheck size={18} /> Free demo class before you enroll</li>
              <li><CircleCheck size={18} /> A1 to C2 levels</li>
              <li><CircleCheck size={18} /> Online &amp; offline batches</li>
            </ul>
            <div className="box mt reg-pay">
              <b><CreditCard size={17} /> Online payment</b>
              <p className="muted">Pay your course fee securely online via Razorpay (UPI, cards, net banking).</p>
              <a className="btn btn-yellow" href={payLink(g)} target="_blank" rel="noopener"><CreditCard size={17} /> Pay Online</a>
            </div>
            <div className="btn-row mt">
              <a className="btn btn-green" href={waLink(g)} target="_blank" rel="noopener"><Brand name="whatsapp" size={17} /> WhatsApp</a>
              <a className="btn btn-ghost" href={tel(g.phone1)}><Phone size={17} /> Call {g.phone1}</a>
            </div>
          </div>
          <div className="form-card" data-reveal data-reveal-delay="2">
            <h2>Enroll Now</h2>
            <EnrollForm action={submitEnquiry} courses={courses} selected={sp?.course || ''} />
          </div>
        </div>
      </section>
    </>
  );
}
