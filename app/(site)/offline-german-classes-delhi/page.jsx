import Link from 'next/link';
import { MapPin, Users, MessagesSquare, UserCheck, School, Presentation, CalendarDays, ArrowRight, Phone, CalendarCheck } from 'lucide-react';
import Brand from '@/components/Brand';
import { PageHero, CTA, Eyebrow, BatchRows, Html, JsonLd } from '@/components/ui';
import { getGeneral, getSetting, getPage, upcomingBatches } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { tel, waLink } from '@/lib/util';

const PATH = '/offline-german-classes-delhi';
const DEF = {
  h1: 'Offline German Classes', h1_accent: 'in Delhi',
  intro: 'Classroom German courses from A1 to C2 at our Hauz Khas centre — learn face to face with a trainer in a small batch.',
  meta_title: 'Offline German Classes in Delhi | Classroom German Course',
  meta_desc: 'Classroom German classes in Delhi at our Hauz Khas centre — A1 to C2 with direct trainer interaction, speaking practice and small batches. Book a free demo.',
};
const POINTS = [
  [School, 'Classroom environment', 'A focused classroom setting that keeps you consistent and on track.'],
  [UserCheck, 'Direct trainer interaction', 'Ask questions and get corrections face to face, in every class.'],
  [MessagesSquare, 'Speaking practice', 'Regular speaking activities with your trainer and batchmates.'],
  [Users, 'Small batches', 'Smaller groups so every learner gets personal attention.'],
  [Presentation, 'Classroom activities', 'Role-plays, group work and practice exercises in class.'],
  [MapPin, 'Hauz Khas location', 'Our centre is in Hauz Khas, New Delhi.'],
];

export async function generateMetadata() {
  const p = { ...DEF, ...((await getPage('offline-german-classes-delhi')) || {}) };
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function Offline() {
  const [g, home, row, hk, batches] = await Promise.all([
    getGeneral(), getSetting('home'), getPage('offline-german-classes-delhi'), getSetting('hauzkhas'), upcomingBatches("AND b.mode ILIKE 'offline%'"),
  ]);
  const p = { ...DEF, ...(row || {}) };
  const crumbs = [{ name: 'Offline Classes', url: PATH }];
  const wa = waLink(g, 'Hi, I am interested in offline German classes in Delhi. Please share the upcoming batches.');
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro}>
        <div className="btn-row mt">
          <Link className="btn btn-yellow" href="/free-demo?mode=offline"><CalendarCheck size={17} /> Book a Free Demo</Link>
          <a className="btn btn-green" href={wa} target="_blank" rel="noopener"><Brand name="whatsapp" size={17} /> WhatsApp</a>
          <a className="btn btn-outline-light" href={tel(g.phone1)}><Phone size={17} /> Call</a>
        </div>
      </PageHero>
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal><Eyebrow>Why learn in a classroom</Eyebrow><h2>Learn German <em className="accent red">face to face</em></h2></div>
          <div className="grid3">
            {POINTS.map(([I, t, d], i) => <div className="scard" key={t} data-reveal data-reveal-delay={(i % 3) + 1}><span className="ib"><I size={18} /></span><b>{t}</b><p>{d}</p></div>)}
          </div>
          {(hk.photos || []).length > 0 && <div className="photo-grid mt-lg" data-reveal>{hk.photos.slice(0, 4).map((src, i) => <img key={i} src={src} alt="Classroom at Max Mueller Institute, Hauz Khas" loading="lazy" />)}</div>}
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <div className="sec-head split" data-reveal>
            <div><Eyebrow><CalendarDays size={14} /> Upcoming offline batches</Eyebrow><h2>Courses, fees &amp; batches</h2></div>
            <Link className="btn btn-ghost" href="/german-classes-hauz-khas">Hauz Khas centre &amp; directions <ArrowRight size={16} className="arrow" /></Link>
          </div>
          <BatchRows batches={batches} showCourse />
          <Html html={p.body_html} className="prose mt-lg" />
          <p className="muted mt">Prefer to learn from home? See our <Link href="/online-german-classes">online German classes</Link> — same courses, live with a trainer.</p>
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}
