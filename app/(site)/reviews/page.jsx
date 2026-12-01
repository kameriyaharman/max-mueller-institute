import { Star, PlayCircle } from 'lucide-react';
import { PageHero, CTA, ReviewCard, JsonLd, Html } from '@/components/ui';
import { getGeneral, getSetting, getPage, getReviews } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';

const PATH = '/reviews';
const DEF = {
  h1: 'Student', h1_accent: 'Reviews',
  intro: 'What learners say about their German classes at Max Mueller Institute.',
  meta_title: 'Student Reviews | Max Mueller Institute German Classes',
  meta_desc: 'Read reviews from students who learned German at Max Mueller Institute, Hauz Khas, Delhi — A1 to C1 courses, online and offline.',
};

export async function generateMetadata() {
  const p = { ...DEF, ...((await getPage('reviews')) || {}) };
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function Reviews() {
  const [g, home, row, about, reviews] = await Promise.all([getGeneral(), getSetting('home'), getPage('reviews'), getSetting('about'), getReviews()]);
  const p = { ...DEF, ...(row || {}) };
  const crumbs = [{ name: 'Reviews', url: PATH }];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro}>
        <div className="btn-row mt">
          {about.google_reviews_url && <a className="btn btn-yellow" href={about.google_reviews_url} target="_blank" rel="noopener"><Star size={16} /> Read our Google reviews</a>}
          {about.video_url && <a className="btn btn-outline-light" href={about.video_url} target="_blank" rel="noopener"><PlayCircle size={16} /> Video testimonials</a>}
        </div>
      </PageHero>
      <section className="section">
        <div className="wrap">
          <div className="grid3">
            {reviews.map((r, i) => <ReviewCard key={r.id} r={{ ...r, quote: r.full_text || r.quote }} delay={(i % 3) + 1} />)}
          </div>
          <Html html={p.body_html} className="prose mt-lg" />
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}
