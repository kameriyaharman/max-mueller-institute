import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, CalendarDays, CalendarCheck, BookOpen, ArrowRight } from 'lucide-react';
import { Html, JsonLd } from '@/components/ui';
import { getGeneral } from '@/lib/data';
import * as db from '@/lib/db';
import { meta, breadcrumbSchema, siteUrl, absUrl } from '@/lib/seo';
import { fmtDate, stripTags } from '@/lib/util';

const getPost = (slug) => db.one('SELECT * FROM posts WHERE slug=$1 AND published', [slug]);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return meta({ title: post.meta_title || `${post.title} | Max Mueller Institute`, description: post.meta_desc || post.excerpt || stripTags(post.body_html).slice(0, 160), image: post.image, path: `/blog/${post.slug}`, type: 'article' });
}

export default async function Post({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const lv = (`${post.title} ${post.slug}`.match(/\b(a1|a2|b1|b2|c1|c2)\b/i) || [])[1];
  const code = lv ? (lv.toUpperCase() === 'B2' ? 'B2.1' : lv.toUpperCase()) : null;
  const [g, related, course] = await Promise.all([
    getGeneral(),
    db.all('SELECT slug,title,category,image FROM posts WHERE published AND id<>$1 ORDER BY (category=$2) DESC, published_at DESC LIMIT 3', [post.id, post.category]),
    code ? db.one('SELECT name, slug, code FROM courses WHERE code=$1 AND published', [code]) : null,
  ]);
  const crumbs = [{ name: 'Blog', url: '/blog' }, { name: post.title, url: `/blog/${post.slug}` }];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs), {
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, image: absUrl(post.image),
        datePublished: post.published_at, dateModified: post.updated_at || post.published_at,
        author: { '@type': 'Organization', name: g.site_name }, publisher: { '@id': `${siteUrl()}/#organization` },
        mainEntityOfPage: `${siteUrl()}/blog/${post.slug}`,
      }]} />
      <section className="page-hero">
        <div className="narrow" data-reveal>
          <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={13} /><Link href="/blog">Blog</Link><ChevronRight size={13} /><span>{post.category || 'Article'}</span></nav>
          <h1 className="post-title">{post.title}</h1>
          <p className="lead" style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14.5 }}><CalendarDays size={15} /> {fmtDate(post.published_at)} · By {g.site_name}</p>
        </div>
      </section>
      <section className="section">
        <div className="narrow">
          {post.image && <img className="post-img" src={post.image} alt={post.title} />}
          <Html html={post.body_html} />
          <div className="box mt-lg next-steps">
            <b>Continue learning</b>
            <ul className="links">
              {course && <li><Link href={`/${course.slug}`}>{course.name} Course in Delhi<ArrowRight size={15} /></Link></li>}
              <li><Link href="/german-courses">German Language Courses – A1 to C2<ArrowRight size={15} /></Link></li>
              <li><Link href="/german-course-batches">Upcoming German Language Batches<ArrowRight size={15} /></Link></li>
              <li><Link href="/free-demo">Book a Free German Demo Class<ArrowRight size={15} /></Link></li>
            </ul>
          </div>
          <div className="post-cta">
            <b>Ready to start learning German?</b>
            <div className="btn-row">
              <Link className="btn btn-yellow" href={course ? `/free-demo?course=${encodeURIComponent(course.name)}` : '/free-demo'}><CalendarCheck size={17} /> Book a Free Demo</Link>
              <Link className="btn btn-outline-light" href={course ? `/${course.slug}` : '/german-courses'}><BookOpen size={17} /> {course ? `View ${course.name} Course` : 'View German Courses'}</Link>
            </div>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section alt">
          <div className="wrap">
            <h2 data-reveal>More articles</h2>
            <div className="grid3 mt">
              {related.map((b, i) => (
                <Link className="bcard" key={b.slug} href={`/blog/${b.slug}`} data-reveal data-reveal-delay={i + 1} data-cursor="Read">
                  <div className="bcard-img">{b.image && <img src={b.image} alt={b.title} loading="lazy" />}</div>
                  <div className="bcard-body">{b.category && <span className="pill">{b.category}</span>}<h3>{b.title}</h3><span className="more">Read article <ArrowRight size={15} /></span></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
