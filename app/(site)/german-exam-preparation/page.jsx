import { Info } from 'lucide-react';
import Icon from '@/components/Icon';
import { PageHero, CTA, Eyebrow, Html, JsonLd } from '@/components/ui';
import { getGeneral, getSetting, getPage } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';

const PATH = '/german-exam-preparation';
export async function generateMetadata() {
  const p = await getPage('german-exam-preparation');
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function Exam() {
  const [g, home, p, exam] = await Promise.all([getGeneral(), getSetting('home'), getPage('german-exam-preparation'), getSetting('exam')]);
  const crumbs = [{ name: 'Exam Preparation', url: PATH }];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section">
        <div className="wrap">
          <div className="grid4">
            {(exam.skills || []).map((s, i) => (
              <div className="scard" key={s.title} data-reveal data-reveal-delay={(i % 4) + 1}><span className="ib"><Icon name={s.icon} size={19} /></span><b>{s.title}</b><p>{s.desc}</p></div>
            ))}
          </div>
          {exam.note && <p className="note mt"><Info size={15} /> {exam.note}</p>}
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <div className="sec-head split" data-reveal>
            <div><Eyebrow>German for your goals</Eyebrow><h2>{exam.goals_title} <em className="accent red">{exam.goals_accent}</em></h2></div>
            <p className="muted">{exam.goals_sub}</p>
          </div>
          <div className="grid4">
            {(exam.goals || []).map((s, i) => (
              <div className="scard" key={s.title} data-reveal data-reveal-delay={i + 1}><span className="ib yellow"><Icon name={s.icon} size={19} /></span><b>{s.title}</b><p>{s.desc}</p></div>
            ))}
          </div>
          <Html html={p.body_html} className="prose mt-lg" />
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}
