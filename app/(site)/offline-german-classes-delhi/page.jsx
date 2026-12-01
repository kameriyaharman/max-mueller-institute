import Link from 'next/link';
import { MapPin, Users, MessagesSquare, UserCheck, School, Presentation, CalendarDays, ArrowRight, Phone, CalendarCheck } from 'lucide-react';
import Brand from '@/components/Brand';
import { PageHero, CTA, Eyebrow, BatchRows, Html, JsonLd } from '@/components/ui';
import { getGeneral, getSetting, getPage, upcomingBatches } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { tel, waLink, mapSrc } from '@/lib/util';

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
          <a className="btn btn-red btn-lg" href="#visit"><MapPin size={18} /> Visit Our Hauz Khas Centre</a>
          <Link className="btn btn-outline-light btn-lg" href="/free-demo?mode=offline"><CalendarCheck size={18} /> Book Your Free Demo Class</Link>
        </div>
      </PageHero>
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal><Eyebrow>Advantages of offline learning</Eyebrow><h2>Why learn German <em className="accent red">in a classroom</em></h2><p className="muted">Classroom learning keeps you consistent and gives you direct, face-to-face practice with your trainer and batchmates.</p></div>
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
            
          </div>
          <BatchRows batches={batches} showCourse />
          <Html html={p.body_html} className="prose mt-lg" />
          <p className="muted mt">Prefer to learn from home? See our <Link href="/online-german-classes">online German classes</Link> — same courses, live with a trainer.</p>
        </div>
      </section>
      <section className="section" id="visit">
        <div className="wrap visit">
          <div data-reveal>
            <Eyebrow>Visit the centre</Eyebrow>
            <h2>Come and see our <em className="accent red">Hauz Khas centre</em></h2>
            <p className="muted">Meet the team, see the classroom and get guidance on the right level and batch — just let us know when you plan to come.</p>
            <div className="info-list mt">
              <div className="info"><span className="ib"><MapPin size={19} /></span><div><small>Address</small><b>{g.address}</b></div></div>
              {hk.how_to_reach && <div className="info"><span className="ib"><Presentation size={19} /></span><div><small>How to reach</small><b>{hk.how_to_reach}</b></div></div>}
              <a className="info" href={tel(g.phone1)}><span className="ib"><Phone size={19} /></span><div><small>Call before your visit</small><b>{g.phone1}</b></div></a>
            </div>
            <div className="btn-row mt">
              <a className="btn btn-red btn-lg" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(g.address || 'Max Mueller Institute Hauz Khas')}`} target="_blank" rel="noopener"><MapPin size={18} /> Get Directions</a>
              <a className="btn btn-ghost btn-lg" href={wa} target="_blank" rel="noopener"><Brand name="whatsapp" size={18} /> Plan your visit</a>
            </div>
          </div>
          <div className="map tall" data-reveal data-reveal-delay="2"><iframe src={mapSrc(g)} loading="lazy" title="Map to Max Mueller Institute, Hauz Khas" referrerPolicy="no-referrer-when-downgrade" /></div>
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}
