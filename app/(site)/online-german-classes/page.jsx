import Link from 'next/link';
import { CircleCheck, CalendarCheck, ArrowRight, Phone } from 'lucide-react';
import { PageHero, CTA, Eyebrow, JsonLd } from '@/components/ui';
import Brand from '@/components/Brand';
import { getGeneral, getSetting, getPage, coursesWithNextBatch } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { tel, waLink } from '@/lib/util';

const PATH = '/online-german-classes';
const DEMO = '/free-demo?mode=online';
const STEPS = [
  { title: 'Join', desc: 'Join your scheduled live class' },
  { title: 'Learn', desc: 'Learn with the trainer' },
  { title: 'Practise', desc: 'Practise speaking and other skills' },
  { title: 'Improve', desc: 'Get regular guidance and feedback' },
];

export async function generateMetadata() {
  const [p, o] = await Promise.all([getPage('online-german-classes'), getSetting('online')]);
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image || o.image, path: PATH });
}

export default async function Online() {
  const [g, home, p, online, courses] = await Promise.all([getGeneral(), getSetting('home'), getPage('online-german-classes'), getSetting('online'), coursesWithNextBatch()]);
  const crumbs = [{ name: 'Online Classes', url: PATH }];
  const steps = online.steps?.length ? online.steps : STEPS;
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />

      <section className="section">
        <div className="wrap two-col center">
          <div className="media-frame" data-reveal><img src={online.image} alt="Live online German class with a trainer" loading="lazy" /></div>
          <div data-reveal data-reveal-delay="2">
            <Eyebrow>{online.eyebrow || 'Online classes'}</Eyebrow>
            <h2>{online.title || 'What you'} <em className="accent red">{online.accent || 'get'}</em></h2>
            <ul className="tiles mt">{(online.features || []).map((f) => <li key={f}><CircleCheck size={17} /> {f}</li>)}</ul>
            <div className="btn-row mt">
              <Link className="btn btn-red" href={DEMO}><CalendarCheck size={17} /> Book a Free Online Demo</Link>
              <a className="btn btn-green" href={waLink(g)} target="_blank" rel="noopener"><Brand name="whatsapp" size={17} /> WhatsApp Us</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <Eyebrow>How it works</Eyebrow>
            <h2>{online.steps_title || 'How Online Classes Work'}</h2>
            <p className="flow">{(online.steps_sub || 'Join → Learn → Practise → Improve').split('→').map((t, i, a) => <span key={i}><b>{t.trim()}</b>{i < a.length - 1 && <ArrowRight size={16} />}</span>)}</p>
          </div>
          <ol className="steps mt">
            {steps.map((s, i) => (
              <li key={s.title} data-reveal data-reveal-delay={i + 1}><span className="step-n">{i + 1}</span><b>{s.title}</b><p>{s.desc}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head center-head" data-reveal>
            <Eyebrow>Available levels</Eyebrow>
            <h2>Online German courses <em className="accent red">A1 to C2</em></h2>
          </div>
          <div className="levels levels-lg mt" data-reveal>
            {courses.map((c) => <Link key={c.slug} href={`/${c.slug}`} className="lvl dark" title={`${c.name} – ${c.tag}`}>{c.code}</Link>)}
          </div>
          <div className="btn-row mt center-row" data-reveal>
            <Link className="btn btn-red" href={DEMO}><CalendarCheck size={17} /> Book a Free Online Demo</Link>
            <a className="btn btn-green" href={waLink(g)} target="_blank" rel="noopener"><Brand name="whatsapp" size={17} /> WhatsApp Us</a>
            <a className="btn btn-ghost" href={tel(g.phone1)}><Phone size={17} /> Call Now</a>
          </div>
        </div>
      </section>

      <CTA g={g} home={home} eyebrow="Live online classes" title="Book a Free" accent="Online Demo" sub="Experience a live online class with the trainer and find the right level and batch." demoLabel="Book a Free Online Demo" demoHref={DEMO} />
    </>
  );
}
