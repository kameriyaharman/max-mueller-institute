import Link from 'next/link';
import { Target, Eye, Star, PlayCircle, Flag, Layers, Laptop, MapPin, Compass, UserCheck, CalendarDays, BookOpenCheck, CalendarCheck } from 'lucide-react';
import { PageHero, CTA, Eyebrow, ReviewCard, Html, JsonLd } from '@/components/ui';
import { getGeneral, getSetting, getPage, getReviews } from '@/lib/data';
import * as db from '@/lib/db';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { initials } from '@/lib/util';

const PATH = '/about-us';
// Facts from the institute's own About page (old website): Delhi since 2018, A1–C2, online + in-person,
// counsellor guidance, weekday & weekend batches. No invented numbers.
const JOURNEY = (since) => [
  [Flag, since, 'Started in Delhi', 'Max Mueller Institute began teaching German in Delhi.'],
  [Layers, 'A1 – C2', 'Complete CEFR pathway', 'Structured courses for every level, from beginner to mastery.'],
  [Laptop, 'Online + Classroom', 'Learn your way', 'Live online classes and classroom batches with the same curriculum.'],
  [MapPin, 'Today', 'Hauz Khas centre', 'Our centre in Hauz Khas, New Delhi, with weekday and weekend batches.'],
];
const EXPERIENCE = [
  [Compass, 'Counsellor guidance', 'We understand each student’s goal and guide them to the right course and level.'],
  [UserCheck, 'Individual attention', 'Every learner has a different pace — trainers support each student patiently.'],
  [BookOpenCheck, 'Structured curriculum', 'CEFR-aligned courses that build speaking, listening, reading and writing.'],
  [CalendarDays, 'Flexible batches', 'Weekday and weekend options, online or at our Hauz Khas centre.'],
];
export async function generateMetadata() {
  const p = await getPage('about-us');
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function About() {
  const [g, home, p, about, trainers, reviews] = await Promise.all([
    getGeneral(), getSetting('home'), getPage('about-us'), getSetting('about'),
    db.all('SELECT * FROM trainers WHERE published ORDER BY sort, id'), getReviews(),
  ]);
  const crumbs = [{ name: 'About Us', url: PATH }];
  const since = about.since || '2018';
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section about-story">
        <div className="wrap two-col center">
          <div className="since-card" data-reveal>
            {about.image && <img src={about.image} alt={g.site_name} loading="lazy" />}
            <div className="since-badge"><small>Teaching German in Delhi since</small><b>{since}</b></div>
          </div>
          <div data-reveal data-reveal-delay="2">
            <Eyebrow>Our story</Eyebrow>
            <h2>German language learning <em className="accent red">since {since}</em></h2>
            <Html html={about.who_html} />
          </div>
        </div>
        <div className="wrap">
          <ol className="journey mt-lg" data-reveal>
            {JOURNEY(since).map(([I, k, t, d]) => <li key={t}><span className="ib"><I size={18} /></span><small>{k}</small><b>{t}</b><p>{d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="sec-head" data-reveal><Eyebrow>Our experience</Eyebrow><h2>How we help you <em className="accent red">learn German</em></h2></div>
          <div className="grid4">
            {EXPERIENCE.map(([I, t, d], i) => <div className="scard" key={t} data-reveal data-reveal-delay={i + 1}><span className="ib"><I size={18} /></span><b>{t}</b><p>{d}</p></div>)}
          </div>
          <div className="grid2 mv mt-lg">
            <div className="mv-card" data-reveal><span className="ib"><Target size={20} /></span><div><small>Our mission</small><p>{about.mission}</p></div></div>
            <div className="mv-card" data-reveal data-reveal-delay="2"><span className="ib"><Eye size={20} /></span><div><small>Our vision</small><p>{about.vision}</p></div></div>
          </div>
        </div>
      </section>

      <section className="section alt" id="trainers">
        <div className="wrap">
          <div className="sec-head" data-reveal><Eyebrow>Our trainers</Eyebrow><h2>Meet our German language <em className="accent red">trainers</em></h2></div>
          <div className="grid4">
            {trainers.map((t, i) => (
              <div className="tcard" key={t.id} data-reveal data-reveal-delay={(i % 4) + 1}>
                {t.photo ? <img className="tphoto" src={t.photo} alt={`${t.name}, German trainer`} loading="lazy" /> : <span className="tphoto ph">{initials(t.name)}</span>}
                <b>{t.name}</b><small>{t.role}</small>
                {(t.experience || t.qualification || t.specialization) && <dl>
                  {t.experience && <div><dt>Experience</dt><dd>{t.experience}</dd></div>}
                  {t.qualification && <div><dt>Qualification</dt><dd>{t.qualification}</dd></div>}
                  {t.specialization && <div><dt>Specialization</dt><dd>{t.specialization}</dd></div>}
                </dl>}
                {t.bio && <p className="small muted mt-sm">{t.bio}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section" id="reviews">
        <div className="wrap">
          <div className="sec-head split" data-reveal>
            <div><Eyebrow>Student reviews</Eyebrow><h2>Student <em className="accent red">reviews</em></h2></div>
            <div className="btn-row">
              {about.google_reviews_url && <a className="btn btn-ghost btn-sm" href={about.google_reviews_url} target="_blank" rel="noopener"><Star size={15} /> Google reviews</a>}
              {about.video_url && <a className="btn btn-ghost btn-sm" href={about.video_url} target="_blank" rel="noopener"><PlayCircle size={15} /> Video testimonials</a>}
            </div>
          </div>
          <div className="grid3">{reviews.map((r, i) => <ReviewCard key={r.id} r={r} delay={(i % 3) + 1} />)}</div>
          <Html html={p.body_html} className="prose mt-lg" />
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}
