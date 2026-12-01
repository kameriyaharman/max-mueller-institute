import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import {
  ChevronRight, Clock, Monitor, Award, CalendarCheck, Phone, CircleCheck, BookMarked, IndianRupee, ArrowRight, Plus,
} from 'lucide-react';
import Brand from '@/components/Brand';
import Icon from '@/components/Icon';
import { Eyebrow, Html, JsonLd, BatchRows, ReviewCard, CTA } from '@/components/ui';
import { DemoForm } from '@/components/forms';
import { submitEnquiry } from '@/lib/actions';
import { getGeneral, getSetting, upcomingBatches, getReviews } from '@/lib/data';
import * as db from '@/lib/db';
import { meta, breadcrumbSchema, faqSchema, siteUrl } from '@/lib/seo';
import { feeText, initials, stripTags, tel, waLink } from '@/lib/util';

const getCourse = (slug) => db.one('SELECT * FROM courses WHERE slug=$1 AND published', [slug]);
const getCms = (slug) => db.one('SELECT * FROM pages WHERE slug=$1 AND NOT core AND published', [slug]);
const LEARN_ICON = { Grammar: 'type', Vocabulary: 'file', Speaking: 'mic', Listening: 'headphones', Reading: 'book', Writing: 'pen' };

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const c = await getCourse(slug);
  if (c) return meta({ title: c.meta_title || `${c.name} Course in Delhi | Max Mueller Institute`, description: c.meta_desc || c.short_desc, image: c.image, path: `/${slug}` });
  const p = await getCms(slug);
  if (p) return meta({ title: p.meta_title || p.title, description: p.meta_desc || stripTags(p.body_html).slice(0, 160), image: p.og_image || p.image, path: `/${slug}` });
  return {};
}

export default async function SlugPage({ params }) {
  const { slug } = await params;
  const c = await getCourse(slug);
  if (c) return <CoursePage c={c} />;
  const p = await getCms(slug);
  if (p) return <CmsPage p={p} />;
  const r = await db.one('SELECT to_path, code FROM redirects WHERE from_path=$1 OR from_path=$2', [`/${slug}`, `/${slug}`.toLowerCase()]);
  if (r) (Number(r.code) === 302 ? redirect : permanentRedirect)(r.to_path);
  notFound();
}

async function CoursePage({ c }) {
  const [g, home, batches, reviews, trainer, next] = await Promise.all([
    getGeneral(), getSetting('home'),
    upcomingBatches('AND b.course_id=$1', [c.id]),
    getReviews('AND (r.course_id=$1 OR r.course_id IS NULL)', [c.id]),
    c.trainer_id ? db.one('SELECT * FROM trainers WHERE id=$1', [c.trainer_id]) : null,
    c.next_course_id ? db.one('SELECT name, slug FROM courses WHERE id=$1', [c.next_course_id]) : null,
  ]);
  reviews.sort((a, b) => (b.course_id === c.id) - (a.course_id === c.id));
  const crumbs = [{ name: 'German Courses', url: '/german-courses' }, { name: c.code, url: `/${c.slug}` }];
  const wa = waLink(g, `Hi, I am interested in the ${c.name} course. Please share upcoming batches and details.`);
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs), {
        '@context': 'https://schema.org', '@type': 'Course', name: `${c.name} Course`, description: c.short_desc,
        provider: { '@id': `${siteUrl()}/#organization` },
        offers: c.fee ? { '@type': 'Offer', price: c.fee, priceCurrency: 'INR', category: 'Paid', availability: 'https://schema.org/InStock' } : undefined,
        hasCourseInstance: [{ '@type': 'CourseInstance', courseMode: ['Online', 'Onsite'], location: g.address }],
        educationalLevel: c.tag, inLanguage: 'de',
      }, faqSchema(c.faqs)]} />
      <section className="page-hero course-hero">
        <div className="wrap ch-in">
          <div data-reveal>
            <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={13} /><Link href="/german-courses">German Courses</Link><ChevronRight size={13} /><span>{c.code}</span></nav>
            <h1>{c.name} Course <em className="accent">in Delhi</em></h1>
            <p className="lead">{c.hero_intro || c.short_desc}</p>
            <div className="chips">
              <span className="chip sm"><Clock size={14} /> {c.duration}</span>
              <span className="chip sm"><IndianRupee size={14} /> {feeText(c).replace('₹', '')}</span>
              <span className="chip sm"><Monitor size={14} /> Online &amp; offline</span>
              <span className="chip sm"><Award size={14} /> Certificate</span>
            </div>
            <div className="btn-row">
              <a className="btn btn-yellow" href="#demo"><CalendarCheck size={17} /> Book a Free Demo</a>
              <a className="btn btn-green" href={wa} target="_blank" rel="noopener"><Brand name="whatsapp" size={17} /> WhatsApp</a>
              <a className="btn btn-outline-light" href={tel(g.phone1)}><Phone size={17} /> Call</a>
            </div>
          </div>
          {c.image && <div className="ch-img" data-reveal data-reveal-delay="2"><img src={c.image} alt={`${c.name} level German coaching at Max Mueller Institute`} width="380" height="380" fetchPriority="high" /></div>}
        </div>
      </section>

      <section className="section alt">
        <div className="wrap course-layout">
          <div>
            <div className="grid2">
              <div className="box" data-reveal><Eyebrow>Course objectives</Eyebrow><ul className="dots">{(c.objectives || []).map((o) => <li key={o}><CircleCheck size={16} />{o}</li>)}</ul></div>
              <div className="box" data-reveal data-reveal-delay="2"><Eyebrow>Who should join</Eyebrow><ul className="dots">{(c.audience || []).map((o) => <li key={o}><CircleCheck size={16} />{o}</li>)}</ul></div>
            </div>

            <h2 className="mt-lg" data-reveal>What you will learn</h2>
            <div className="grid3 mt-sm">
              {(c.learn || []).map((l, i) => <div className="scard" key={l.title} data-reveal data-reveal-delay={(i % 3) + 1}><span className="ib"><Icon name={LEARN_ICON[l.title] || 'check'} size={18} /></span><b>{l.title}</b><p>{l.desc}</p></div>)}
            </div>

            <h2 className="mt-lg" data-reveal>Batch timings</h2>
            <div className="mt-sm"><BatchRows batches={batches} /></div>

            <div className="grid2 mt">
              <div className="box" data-reveal><Eyebrow>Study material</Eyebrow><p className="muted" style={{ display: 'flex', gap: 10 }}><BookMarked size={18} style={{ flex: 'none', color: 'var(--red)' }} />{c.study_material}</p></div>
              {trainer && <div className="box trainer-box" data-reveal data-reveal-delay="2">
                {trainer.photo ? <img className="avatar lg" src={trainer.photo} alt={trainer.name} /> : <span className="avatar lg">{initials(trainer.name)}</span>}
                <div><Eyebrow>Trainer</Eyebrow><b>{trainer.name}</b><small className="muted">{trainer.role}{trainer.qualification ? ` · ${trainer.qualification}` : ''}</small></div>
              </div>}
            </div>

            {c.body_html && <div className="box mt-lg" data-reveal><Html html={c.body_html} /></div>}

            {reviews.length > 0 && <>
              <h2 className="mt-lg" data-reveal>Reviews</h2>
              <div className="grid2 mt-sm">{reviews.slice(0, 2).map((r, i) => <ReviewCard key={r.id} r={r} delay={i + 1} />)}</div>
            </>}

            {(c.faqs || []).length > 0 && <>
              <h2 className="mt-lg" data-reveal>FAQs</h2>
              <div className="faqs mt-sm" data-reveal>
                {c.faqs.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}<span className="plus"><Plus size={16} /></span></summary><div>{f.a}</div></details>)}
              </div>
            </>}
          </div>

          <aside>
            <div className="sticky">
              <div className="form-card" id="demo">
                <Eyebrow>Free demo class</Eyebrow>
                <h3>Book your free demo</h3>
                <DemoForm action={submitEnquiry} page={`/${c.slug}`} course={c.name} />
                <div className="btn-row two">
                  <a className="btn btn-green btn-sm" href={wa} target="_blank" rel="noopener"><Brand name="whatsapp" size={15} /> WhatsApp</a>
                  <a className="btn btn-ghost btn-sm" href={tel(g.phone1)}><Phone size={15} /> Call</a>
                </div>
              </div>
              <dl className="facts">
                <div><dt><Clock size={15} /> Duration</dt><dd>{c.duration}</dd></div>
                <div><dt><IndianRupee size={15} /> Fee</dt><dd>{feeText(c)}</dd></div>
                <div><dt><Monitor size={15} /> Mode</dt><dd>{c.mode}</dd></div>
                {next && <div><dt><ArrowRight size={15} /> Next level</dt><dd><Link href={`/${next.slug}`}>{next.name}</Link></dd></div>}
              </dl>
            </div>
          </aside>
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}

async function CmsPage({ p }) {
  const [g, home, others] = await Promise.all([
    getGeneral(), getSetting('home'),
    db.all('SELECT slug,title FROM pages WHERE NOT core AND published AND menu_group=$1 AND id<>$2 ORDER BY sort', [p.menu_group, p.id]),
  ]);
  const legal = p.menu_group === 'legal';
  const crumbs = [{ name: p.title, url: `/${p.slug}` }];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <section className="page-hero">
        <div className="wrap" data-reveal>
          <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={13} /><span>{p.title}</span></nav>
          <h1>{p.h1 || p.title}{p.h1_accent ? <> <em className="accent">{p.h1_accent}</em></> : null}</h1>
          {p.intro && <p className="lead">{p.intro}</p>}
        </div>
      </section>
      <section className="section">
        <div className={`wrap page-layout${legal ? ' single' : ''}`}>
          <article>
            {p.image && <img className="post-img" src={p.image} alt={p.title} />}
            <Html html={p.body_html} />
          </article>
          {!legal && <aside>
            <div className="sticky">
              <div className="form-card"><Eyebrow>Free demo class</Eyebrow><h3>Book your free demo</h3><DemoForm action={submitEnquiry} page={`/${p.slug}`} course={p.title} /></div>
              {others.length > 0 && <div className="box mt-sm"><b>Related</b><ul className="links">
                {others.map((o) => <li key={o.slug}><Link href={`/${o.slug}`}>{o.title}<ArrowRight size={15} /></Link></li>)}
                <li><Link href="/german-courses">All German courses<ArrowRight size={15} /></Link></li>
              </ul></div>}
            </div>
          </aside>}
        </div>
      </section>
      {!legal && <CTA g={g} home={home} />}
    </>
  );
}
