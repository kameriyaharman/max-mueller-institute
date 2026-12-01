import { Target, Eye, Star, PlayCircle } from 'lucide-react';
import { PageHero, CTA, Eyebrow, ReviewCard, Html, JsonLd } from '@/components/ui';
import { getGeneral, getSetting, getPage, getReviews } from '@/lib/data';
import * as db from '@/lib/db';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { initials } from '@/lib/util';

const PATH = '/about-us';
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
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section">
        <div className="wrap two-col center">
          <div className="logo-panel" data-reveal><img src={about.image || g.logo} alt={g.site_name} loading="lazy" /></div>
          <div data-reveal data-reveal-delay="2">
            <Eyebrow>Who we are</Eyebrow>
            <Html html={about.who_html} />
            <div className="icard mt"><span className="ib yellow"><Target size={19} /></span><div><b>Mission</b><p>{about.mission}</p></div></div>
            <div className="icard mt-sm"><span className="ib yellow"><Eye size={19} /></span><div><b>Vision</b><p>{about.vision}</p></div></div>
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
