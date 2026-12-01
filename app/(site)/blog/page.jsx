import Link from 'next/link';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { PageHero, CTA, JsonLd } from '@/components/ui';
import { getGeneral, getSetting, getPage } from '@/lib/data';
import * as db from '@/lib/db';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { fmtDate } from '@/lib/util';

const PATH = '/blog';
export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const p = await getPage('blog');
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH, noindex: !!sp?.category });
}

export default async function Blog({ searchParams }) {
  const sp = await searchParams;
  const cat = sp?.category || '';
  const [g, home, p, posts, cats] = await Promise.all([
    getGeneral(), getSetting('home'), getPage('blog'),
    db.all(`SELECT slug,title,category,image,excerpt,published_at FROM posts WHERE published ${cat ? 'AND category=$1' : ''} ORDER BY published_at DESC`, cat ? [cat] : []),
    db.all("SELECT category, count(*)::int n FROM posts WHERE published AND category<>'' GROUP BY category ORDER BY n DESC"),
  ]);
  const crumbs = [{ name: 'Blog', url: PATH }];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section alt">
        <div className="wrap">
          {cats.length > 0 && <div className="filters">
            <Link className={`fbtn${!cat ? ' on' : ''}`} href="/blog">All</Link>
            {cats.map((c) => <Link key={c.category} className={`fbtn${cat === c.category ? ' on' : ''}`} href={`/blog?category=${encodeURIComponent(c.category)}`}>{c.category} <small>({c.n})</small></Link>)}
          </div>}
          <div className="grid3">
            {posts.map((b, i) => (
              <Link className="bcard" key={b.slug} href={`/blog/${b.slug}`} data-reveal data-reveal-delay={(i % 3) + 1} data-cursor="Read">
                <div className="bcard-img">{b.image && <img src={b.image} alt={b.title} loading="lazy" />}</div>
                <div className="bcard-body">
                  <span style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    {b.category && <span className="pill">{b.category}</span>}
                    <small className="muted" style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}><CalendarDays size={13} /> {fmtDate(b.published_at)}</small>
                  </span>
                  <h3>{b.title}</h3>
                  {b.excerpt && <p>{b.excerpt.slice(0, 130)}…</p>}
                  <span className="more">Read article <ArrowRight size={15} /></span>
                </div>
              </Link>
            ))}
          </div>
          {!posts.length && <p className="muted">No articles yet.</p>}
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}
