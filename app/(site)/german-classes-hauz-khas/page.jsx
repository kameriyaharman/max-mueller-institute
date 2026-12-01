import Link from 'next/link';
import { MapPin, Navigation, Clock, Phone, CircleCheck, ArrowRight } from 'lucide-react';
import { PageHero, CTA, Eyebrow, BatchRows, ReviewCard, Html, JsonLd } from '@/components/ui';
import { getGeneral, getSetting, getPage, upcomingBatches, getReviews } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { tel } from '@/lib/util';

const PATH = '/german-classes-hauz-khas';
export async function generateMetadata() {
  const p = await getPage('german-classes-hauz-khas');
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function HauzKhas() {
  const [g, home, p, hk, batches, reviews] = await Promise.all([getGeneral(), getSetting('home'), getPage('german-classes-hauz-khas'), getSetting('hauzkhas'), upcomingBatches("AND b.mode ILIKE 'offline%'"), getReviews()]);
  const crumbs = [{ name: 'Hauz Khas Centre', url: PATH }];
  const revs = reviews.slice(3, 6).length ? reviews.slice(3, 6) : reviews.slice(0, 3);
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section">
        <div className="wrap two-col">
          <div data-reveal>
            <Eyebrow>Our centre</Eyebrow>
            <h2>Offline classes at <em className="accent red">Hauz Khas</em></h2>
            <div className="info-list mt">
              <div className="info"><span className="ib yellow"><MapPin size={19} /></span><div><small>Address</small><b>{g.address}</b></div></div>
              {hk.how_to_reach && <div className="info"><span className="ib yellow"><Navigation size={19} /></span><div><small>How to reach</small><b>{hk.how_to_reach}</b></div></div>}
              {g.hours && <div className="info"><span className="ib yellow"><Clock size={19} /></span><div><small>Centre timings</small><b>{g.hours}</b></div></div>}
              <a className="info" href={tel(g.phone1)}><span className="ib yellow"><Phone size={19} /></span><div><small>Call</small><b>{g.phone1}{g.phone2 ? ` · ${g.phone2}` : ''}</b></div></a>
            </div>
            {g.map_embed && <div className="map mt"><iframe src={g.map_embed} loading="lazy" title="Map to Max Mueller Institute, Hauz Khas" referrerPolicy="no-referrer-when-downgrade" /></div>}
          </div>
          <div data-reveal data-reveal-delay="2">
            <div className="photo-grid">{(hk.photos || []).slice(0, 4).map((src, i) => <img key={i} src={src} alt="Max Mueller Institute classroom, Hauz Khas" loading="lazy" />)}</div>
            <ul className="tiles mt">{(hk.features || []).map((f) => <li key={f}><CircleCheck size={17} /> {f}</li>)}</ul>
          </div>
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <div className="sec-head split" data-reveal>
            <div><Eyebrow>Courses at Hauz Khas</Eyebrow><h2>Courses, fees &amp; batches</h2></div>
            <Link className="btn btn-ghost" href="/german-course-batches">All batches <ArrowRight size={16} className="arrow" /></Link>
          </div>
          <BatchRows batches={batches} showCourse />
          <div className="grid3 mt-lg">{revs.map((r, i) => <ReviewCard key={r.id} r={r} delay={i + 1} />)}</div>
          <Html html={p.body_html} className="prose mt-lg" />
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}
