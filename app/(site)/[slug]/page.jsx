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
import { splitCourseBody, listItems, subSections } from '@/lib/course-sections';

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
  const options = Array.isArray(g.enroll_courses) && g.enroll_courses.length ? g.enroll_courses : undefined;

  // one place for each topic: overview → what you will learn → syllabus → highlights
  const sec = splitCourseBody(c.body_html);
  const outcomes = (c.objectives || []).length ? c.objectives : sec.outcomes.flatMap((o) => listItems(o.html));
  const modules = sec.modules.flatMap((m) => subSections(m.html).items);
  const modulesLead = sec.modules.map((m) => subSections(m.html).lead).join('');
  const syllabus = [
    ...(modules.length ? modules : sec.structure.map((x) => ({ title: x.title || 'Course structure', html: x.html }))),
    ...sec.grammar.map((x) => ({ title: x.title || 'Grammar focus', html: x.html })),
  ];
  const highlights = sec.highlights.flatMap((h) => listItems(h.html));
  const material = sec.material.map((m) => m.html).join('');
  const overview = [...sec.path, ...sec.about, ...sec.other].map((x) => (x.title && !/about the course/i.test(x.title) ? `<h3>${x.title}</h3>` : '') + x.html).join('');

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
              <span className="chip sm"><Monitor size={14} /> Online and Classroom Learning</span>
              <span className="chip sm"><Award size={14} /> Course Completion Certificate</span>
            </div>
            <div className="btn-row">
              <a className="btn btn-red" href="#demo"><CalendarCheck size={17} /> Book Your Free Demo Class</a>
            </div>
          </div>
          {c.image && <div className="ch-img" data-reveal data-reveal-delay="2"><img src={c.image} alt={`${c.name} level German coaching at Max Mueller Institute`} width="380" height="380" fetchPriority="high" /></div>}
        </div>
      </section>

      <nav className="course-nav" aria-label="On this page">
        <div className="wrap">
          <a href="#overview">Overview</a>
          {outcomes.length > 0 && <a href="#learn">What you will learn</a>}
          {syllabus.length > 0 && <a href="#syllabus">Syllabus</a>}
          <a href="#batches">Batches &amp; fees</a>
          {(c.faqs || []).length > 0 && <a href="#faqs">FAQs</a>}
        </div>
      </nav>

      <section className="section alt course-sec">
        <div className="wrap course-layout">
          <div className="course-main">
            <div className="cblock" id="overview" data-reveal>
              <Eyebrow>Course overview</Eyebrow>
              <h2>About the {c.code} course</h2>
              {overview ? <Html html={overview} /> : <p className="muted">{c.short_desc}</p>}
              {(c.audience || []).length > 0 && <>
                <h3 className="mt">Who should join</h3>
                <ul className="pill-list">{c.audience.map((o) => <li key={o}><CircleCheck size={15} />{o}</li>)}</ul>
              </>}
            </div>

            {outcomes.length > 0 && <div className="cblock" id="learn" data-reveal>
              <Eyebrow>Learning outcomes</Eyebrow>
              <h2>What you will learn</h2>
              <ul className="dots two">{outcomes.map((o) => <li key={o}><CircleCheck size={16} />{o}</li>)}</ul>
              {(c.learn || []).length > 0 && <div className="skills mt">
                {c.learn.map((l) => <div className="skill" key={l.title}><span className="ib"><Icon name={LEARN_ICON[l.title] || 'check'} size={16} /></span><div><b>{l.title}</b><small>{l.desc}</small></div></div>)}
              </div>}
            </div>}

            {syllabus.length > 0 && <div className="cblock" id="syllabus" data-reveal>
              <Eyebrow>Syllabus</Eyebrow>
              <h2>Course modules &amp; topics</h2>
              {modulesLead && <Html html={modulesLead} className="prose muted" />}
              <div className="faqs acc">
                {syllabus.map((m, i) => <details key={m.title + i} open={i === 0}><summary>{m.title}<span className="plus"><Plus size={16} /></span></summary><Html html={m.html} /></details>)}
              </div>
            </div>}

            {(highlights.length > 0 || material || c.study_material) && <div className="cblock" data-reveal>
              <div className="grid2 hl-grid">
                {highlights.length > 0 && <div><Eyebrow>Key highlights</Eyebrow><ul className="dots">{highlights.map((h) => <li key={h}><CircleCheck size={16} />{h}</li>)}</ul></div>}
                <div>
                  <Eyebrow>Study material</Eyebrow>
                  {material ? <Html html={material} /> : <p className="muted" style={{ display: 'flex', gap: 10 }}><BookMarked size={18} style={{ flex: 'none', color: 'var(--red)' }} />{c.study_material}</p>}
                  {trainer && <div className="trainer-box mt">
                    {trainer.photo ? <img className="avatar lg" src={trainer.photo} alt={trainer.name} /> : <span className="avatar lg">{initials(trainer.name)}</span>}
                    <div><small className="muted">Trainer</small><b>{trainer.name}</b><small className="muted">{trainer.role}{trainer.qualification ? ` · ${trainer.qualification}` : ''}</small></div>
                  </div>}
                </div>
              </div>
            </div>}

            <div className="cblock" id="batches" data-reveal>
              <Eyebrow>Batches &amp; fees</Eyebrow>
              <h2>Upcoming {c.code} batches</h2>
              <BatchRows batches={batches} />
            </div>

            {reviews.length > 0 && <div className="cblock plain" data-reveal>
              <h2>Student reviews</h2>
              <div className="grid2 mt-sm">{reviews.slice(0, 2).map((r, i) => <ReviewCard key={r.id} r={r} delay={i + 1} />)}</div>
            </div>}

            {(c.faqs || []).length > 0 && <div className="cblock plain" id="faqs" data-reveal>
              <h2>FAQs</h2>
              <div className="faqs mt-sm">
                {c.faqs.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}<span className="plus"><Plus size={16} /></span></summary><div>{f.a}</div></details>)}
              </div>
            </div>}
          </div>

          <aside>
            <div className="sticky">
              <div className="form-card" id="demo">
                <Eyebrow>Free demo class</Eyebrow>
                <h3>Book Your Free Demo Class</h3>
                <DemoForm action={submitEnquiry} page={`/${c.slug}`} course={c.name} level={c.code} options={options} />
                <p className="form-alt">Prefer to talk? <a href={tel(g.phone1)}><Phone size={14} /> {g.phone1}</a> · <a href={wa} target="_blank" rel="noopener"><Brand name="whatsapp" size={14} /> WhatsApp</a></p>
              </div>
              <dl className="facts">
                <div><dt><Clock size={15} /> Duration</dt><dd>{c.duration}</dd></div>
                <div><dt><IndianRupee size={15} /> Fee</dt><dd>{feeText(c)}</dd></div>
                <div><dt><Monitor size={15} /> Mode</dt><dd>Online and Classroom</dd></div>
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
              <div className="form-card"><Eyebrow>Free demo class</Eyebrow><h3>Book Your Free Demo Class</h3><DemoForm action={submitEnquiry} page={`/${p.slug}`} course={p.title} options={Array.isArray(g.enroll_courses) && g.enroll_courses.length ? g.enroll_courses : undefined} /></div>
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
