import { Phone, CircleCheck, UserCheck, Layers, CalendarClock } from 'lucide-react';
import Brand from '@/components/Brand';
import { PageHero, JsonLd, Eyebrow } from '@/components/ui';
import { FreeDemoForm } from '@/components/forms';
import { submitEnquiry } from '@/lib/actions';
import { getGeneral, getPage, getCourses } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { tel, waLink } from '@/lib/util';

const PATH = '/free-demo';
const DEF = {
  h1: 'Book Your Free German', h1_accent: 'Demo Class',
  intro: 'Meet a trainer, experience a live class and get guidance on the right level and batch — before you enroll.',
  meta_title: 'Book a Free German Demo Class | Max Mueller Institute',
  meta_desc: 'Book a free German demo class at Max Mueller Institute — online or at our Hauz Khas, Delhi centre. Meet the trainer and find the right level and batch.',
};

export async function generateMetadata() {
  const p = { ...DEF, ...((await getPage('free-demo')) || {}) };
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function FreeDemo({ searchParams }) {
  const sp = await searchParams;
  const [g, row, courses] = await Promise.all([getGeneral(), getPage('free-demo'), getCourses()]);
  const p = { ...DEF, ...(row || {}) };
  const crumbs = [{ name: 'Free Demo', url: PATH }];
  const steps = [
    [Layers, 'Find your level', 'The trainer checks where you are and suggests the right course.'],
    [UserCheck, 'Meet the trainer', 'Experience the teaching style and ask your questions.'],
    [CalendarClock, 'Pick a batch', 'Get upcoming batch dates, timings and fees for your level.'],
  ];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section alt">
        <div className="wrap contact-grid">
          <div data-reveal>
            <Eyebrow>What happens in the demo</Eyebrow>
            <div className="info-list mt">
              {steps.map(([I, t, d]) => <div className="info" key={t}><span className="ib yellow"><I size={19} /></span><div><b>{t}</b><small>{d}</small></div></div>)}
            </div>
            <ul className="checks mt">
              <li><CircleCheck size={18} /> Free, no obligation to enroll</li>
              <li><CircleCheck size={18} /> Online or at our Hauz Khas centre</li>
              <li><CircleCheck size={18} /> A1 to C2 levels</li>
            </ul>
            <div className="btn-row mt">
              <a className="btn btn-green" href={waLink(g)} target="_blank" rel="noopener"><Brand name="whatsapp" size={17} /> WhatsApp</a>
              <a className="btn btn-ghost" href={tel(g.phone1)}><Phone size={17} /> Call {g.phone1}</a>
            </div>
          </div>
          <div className="form-card" data-reveal data-reveal-delay="2">
            <h2>Book your free demo</h2>
            <FreeDemoForm action={submitEnquiry} courses={courses.map((c) => ({ slug: c.slug, name: c.name }))} selected={sp?.course || ''} mode={sp?.mode} />
          </div>
        </div>
      </section>
    </>
  );
}
