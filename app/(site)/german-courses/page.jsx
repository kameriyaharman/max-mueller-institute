import Link from 'next/link';
import { ArrowRight, Info, Scale } from 'lucide-react';
import { PageHero, CourseCard, CTA, Eyebrow, Html, JsonLd } from '@/components/ui';
import { getGeneral, getSetting, getPage, coursesWithNextBatch } from '@/lib/data';
import { meta, breadcrumbSchema, siteUrl } from '@/lib/seo';
import { feeText } from '@/lib/util';

const PATH = '/german-courses';
export async function generateMetadata() {
  const p = await getPage('german-courses');
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function Courses() {
  const [g, home, p, courses] = await Promise.all([getGeneral(), getSetting('home'), getPage('german-courses'), coursesWithNextBatch()]);
  const crumbs = [{ name: 'German Courses', url: PATH }];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs), { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: courses.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl()}/${c.slug}`, name: c.name })) }]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section alt">
        <div className="wrap">
          <div className="grid4 course-grid">
            {courses.map((c, i) => <CourseCard key={c.slug} c={c} delay={(i % 4) + 1} />)}
            <aside className="ccard note-card" data-reveal>
              <span className="ib yellow" style={{ marginBottom: 14 }}><Scale size={20} /></span>
              <Eyebrow>B2.1 vs B2.2</Eyebrow>
              <p><b>B2.1</b> builds upper-intermediate comprehension and communication. <b>B2.2</b> completes the B2 level with stronger written and spoken skills.</p>
              <Link className="btn btn-ghost btn-sm" href="/free-demo">Ask a trainer <ArrowRight size={15} className="arrow" /></Link>
            </aside>
          </div>

          <h2 className="mt-lg" id="fees" data-reveal>Course fees</h2>
          <div className="table-wrap mt-sm" data-reveal>
            <table className="tbl fee-tbl">
              <thead><tr><th>Level</th><th>Course</th><th>Duration*</th><th>Mode</th><th>Fee</th><th /></tr></thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.slug}>
                    <td className="t-code"><span className="lvl-tag">{c.code}</span></td>
                    <td className="t-head"><Link href={`/${c.slug}`}>{c.name} — {c.tag}</Link></td>
                    <td data-label="Duration">{c.duration}</td><td data-label="Mode">Online &amp; Classroom</td><td data-label="Fee"><b>{feeText(c)}</b></td>
                    <td className="t-act"><Link className="btn btn-dark btn-xs" href={`/enroll-now?course=${encodeURIComponent(c.code.replace(/\s*level/i, '').replace(/\.\d$/, ''))}`}>Enquire <ArrowRight size={13} className="arrow" /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(g.combo_fees || []).length > 0 && <>
            <h3 className="mt-lg" data-reveal>Combo packs</h3>
            <p className="muted">Book more than one level together.</p>
            <div className="combo-grid mt-sm" data-reveal>
              {g.combo_fees.map((x) => <div className="combo" key={x.name}><span>{x.name}</span><b>{x.fee}</b></div>)}
            </div>
          </>}
          <p className="note mt-sm"><Info size={15} /> Duration is approximate and depends on the batch schedule. Same fee for online and offline classes.</p>
          <Html html={p.body_html} className="prose mt-lg" />
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}
