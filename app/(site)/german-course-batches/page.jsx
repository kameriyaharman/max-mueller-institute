import { Info } from 'lucide-react';
import { PageHero, CTA, BatchRows, Html, JsonLd } from '@/components/ui';
import { BatchFilters } from '@/components/forms';
import { getGeneral, getSetting, getPage, getCourses, upcomingBatches } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';

const PATH = '/german-course-batches';
export async function generateMetadata() {
  const p = await getPage('german-course-batches');
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function Batches() {
  const [g, home, p, courses, batches] = await Promise.all([getGeneral(), getSetting('home'), getPage('german-course-batches'), getCourses(), upcomingBatches()]);
  const crumbs = [{ name: 'Upcoming Batches', url: PATH }];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section alt">
        <div className="wrap">
          <BatchFilters courses={courses.map((c) => ({ code: c.code }))}>
            <BatchRows batches={batches} showCourse />
          </BatchFilters>
          <p className="note mt-sm"><Info size={15} /> Batch dates and seats change often — call or WhatsApp us to confirm before enrolling.</p>
          <Html html={p.body_html} className="prose mt-lg" />
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}
