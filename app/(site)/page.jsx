import Link from 'next/link';
import { MapPin, CalendarCheck, ArrowRight, CircleCheck, BadgeCheck, Users } from 'lucide-react';
import Icon from '@/components/Icon';
import { Eyebrow, CourseCard, ReviewCard, CTA, JsonLd, Html } from '@/components/ui';
import Brand from '@/components/Brand';
import { waLink } from '@/lib/util';
import { getGeneral, getSetting, getPage, coursesWithNextBatch, getReviews, latestPosts } from '@/lib/data';
import { meta, siteUrl } from '@/lib/seo';

export async function generateMetadata() {
  const p = await getPage('home');
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: '/' });
}

export default async function Home() {
  const [g, home, p, courses, reviews, posts] = await Promise.all([
    getGeneral(), getSetting('home'), getPage('home'), coursesWithNextBatch(), getReviews('AND r.show_home'), latestPosts(3),
  ]);
  const base = siteUrl();
  return (
    <>
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'WebSite', name: g.site_name, url: base + '/' },
        { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: courses.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${base}/${c.slug}`, name: c.name })) },
      ]} />
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy" data-reveal>
            <span className="chip"><span className="pulse" /> <MapPin size={15} /> {home.hero_badge}</span>
            <h1>{p.h1 || home.hero_title} <span className="dash">–</span> <em className="accent">{p.h1_accent || home.hero_accent}</em></h1>
            <p className="lead hero-sub">{home.hero_sub}</p>
            {home.hero_meta && <p className="hero-meta">{home.hero_meta.split('|').map((t) => <span key={t}>{t.trim()}</span>)}</p>}
            <div className="btn-row mt hero-btns">
              <Link className="btn btn-red btn-lg" href="/free-demo"><CalendarCheck size={18} /> Book Your Free Demo Class</Link>
              <Link className="btn btn-outline-light btn-lg" href="/german-courses#fees">View Courses &amp; Fees <ArrowRight size={18} className="arrow" /></Link>
              <a className="btn btn-green btn-lg" href={waLink(g)} target="_blank" rel="noopener"><Brand name="whatsapp" size={18} /> WhatsApp Us</a>
            </div>
            <div className="levels">
              {courses.map((c, i) => <Link key={c.slug} href={`/${c.slug}`} className={`lvl${i === 0 ? ' on' : ''}`} title={`${c.name} – ${c.tag}`}>{c.code}</Link>)}
            </div>
          </div>
          <div className="hero-media" data-reveal data-reveal-delay="2">
            <div className="hm-main"><img src={home.hero_image} alt="Students learning German at Max Mueller Institute" width="560" height="550" fetchPriority="high" /></div>
            {home.hero_image2 && <div className="hm-sub"><img src={home.hero_image2} alt="Online German class with a trainer" width="340" height="340" loading="lazy" /></div>}
            <div className="float-card fc-2">
              <span className="ib navy"><Users size={20} /></span>
              <span><b>Small batches</b><small>Personal attention</small></span>
            </div>
            <div className="float-card fc-1">
              <span className="ib yellow"><CalendarCheck size={22} /></span>
              <span><b>{home.hero_card_title}</b><small>{home.hero_card_sub}</small></span>
            </div>
          </div>
        </div>
      </section>

      <section className="strip">
        <div className="wrap">
          <div className="strip-in" data-reveal>
            {(home.features || []).map((f) => (
              <div className="strip-item" key={f.title}><span className="ib"><Icon name={f.icon} size={21} /></span><b>{f.title}</b><small>{f.desc}</small></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head split" data-reveal>
            <div><Eyebrow>Courses</Eyebrow><h2>{home.courses_title} <em className="accent red">– {home.courses_accent}</em></h2></div>
            <p className="muted">{home.courses_sub}</p>
          </div>
          <div className="grid4 course-grid">
            {courses.map((c, i) => <CourseCard key={c.slug} c={c} delay={(i % 4) + 1} />)}
            <aside className="ccard dark-card" data-reveal data-reveal-delay="4">
              <span className="ib yellow"><Icon name="lightbulb" size={22} /></span>
              <h3>Find Your German Language Level</h3>
              <p>Take a free demo — the trainer will suggest the right level and batch.</p>
              <Link className="btn btn-red" href="/free-demo">Book Your Free Demo Class <ArrowRight size={16} className="arrow" /></Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap two-col center">
          <div data-reveal>
            <Eyebrow>Who is it for</Eyebrow>
            <h2>{home.who_title} <em className="accent red">{home.who_accent}</em></h2>
            <p className="muted">{home.who_sub}</p>
            <div className="grid2 mt">
              {(home.audiences || []).map((a) => (
                <div className="icard" key={a.title}><span className="ib yellow"><Icon name={a.icon} size={20} /></span><div><b>{a.title}</b><p>{a.desc}</p></div></div>
              ))}
            </div>
          </div>
          <div className="collage single" data-reveal data-reveal-delay="2">
            {(home.who_images || []).slice(0, 1).map((src) => <img key={src} src={src} alt="German language learners at Max Mueller Institute" loading="lazy" />)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap two-col center">
          <div className="why-img" data-reveal>
            <img src={home.why_image} alt="German class at Max Mueller Institute" loading="lazy" />
            <div className="float-card"><span className="ib green"><BadgeCheck size={20} /></span><b>{home.why_badge}</b></div>
          </div>
          <div data-reveal data-reveal-delay="2">
            <Eyebrow>Why choose us</Eyebrow>
            <h2>{home.why_title} <em className="accent red">{home.why_accent}</em></h2>
            <ul className="checks grid2 why-list mt">
              {(home.why_points || []).map((w) => <li key={w}><CircleCheck size={17} /> {w}</li>)}
            </ul>
            <div className="why-cta">
              <Link className="btn btn-red btn-lg" href="/free-demo"><CalendarCheck size={18} /> Book Your Free Demo Class</Link>
              <span className="muted small">Meet the trainer and find the right level — free, no obligation.</span>
            </div>
          </div>
        </div>
      </section>

      {(home.levels_html || home.study_html) && (
        <section className="section alt">
          <div className="wrap two-col">
            {home.levels_html && <div className="prose" data-reveal>
              <Eyebrow>CEFR levels</Eyebrow><h2>{home.levels_title}</h2>
              <div dangerouslySetInnerHTML={{ __html: home.levels_html }} />
              <div className="level-grid mt">{courses.map((c) => <Link key={c.slug} href={`/${c.slug}`} className="level-tile"><b>{c.code.replace(/\s*level/i, '')}</b><span>{c.tag}</span><small>{c.duration}</small></Link>)}</div>
            </div>}
            {home.study_html && <div className="prose card-pad" style={{ background: '#fff' }} data-reveal data-reveal-delay="2">
              <Eyebrow>Study in Germany</Eyebrow><h2>{home.study_title}</h2>
              <Html html={home.study_html} className="" />
              <Link className="text-link mt" href="/consulting">Learn more about study in Germany <ArrowRight size={16} className="arrow" /></Link>
            </div>}
          </div>
        </section>
      )}

      <section className="section">
        <div className="wrap">
          <div className="sec-head split" data-reveal>
            <div><Eyebrow>Student reviews</Eyebrow><h2>What our students <em className="accent red">say</em></h2></div>
            <Link className="btn btn-ghost" href="/reviews">Read all reviews <ArrowRight size={16} className="arrow" /></Link>
          </div>
          <div className="grid3">{reviews.slice(0, 3).map((r, i) => <ReviewCard key={r.id} r={r} delay={i + 1} />)}</div>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="section alt">
          <div className="wrap">
            <div className="sec-head split" data-reveal>
              <div><Eyebrow>Blog</Eyebrow><h2>Learn more about <em className="accent red">German</em></h2></div>
              <Link className="btn btn-ghost" href="/blog">View all <ArrowRight size={16} className="arrow" /></Link>
            </div>
            <div className="grid3">
              {posts.map((b, i) => (
                <Link className="bcard" key={b.slug} href={`/blog/${b.slug}`} data-reveal data-reveal-delay={i + 1} data-cursor="Read">
                  <div className="bcard-img">{b.image && <img src={b.image} alt={b.title} loading="lazy" />}</div>
                  <div className="bcard-body">{b.category && <span className="pill">{b.category}</span>}<h3>{b.title}</h3>
                    <span className="more">Read article <ArrowRight size={15} /></span></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <CTA g={g} home={home} />
    </>
  );
}
