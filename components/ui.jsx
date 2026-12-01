import Link from 'next/link';
import {
  Clock, Monitor, CalendarDays, ArrowRight, Quote, Star, Phone, CalendarCheck, ChevronRight,
} from 'lucide-react';
import Brand from './Brand';
import { inr, fmtDate, initials, tel, waLink, feeText } from '@/lib/util';

export const JsonLd = ({ data }) => (data || []).filter(Boolean).map((d, i) => (
  <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />
));

export const Eyebrow = ({ children, light }) => (
  <span className={`eyebrow${light ? ' light' : ''}`}><i className="flag" />{children}</span>
);

export const Html = ({ html, className = 'prose' }) => (html ? <div className={className} dangerouslySetInnerHTML={{ __html: html }} /> : null);

export function PageHero({ crumbs = [], h1, accent, intro, children }) {
  return (
    <section className="page-hero">
      <div className="wrap" data-reveal>
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          {crumbs.map((c, i) => (
            <span key={c.url} style={{ display: 'contents' }}>
              <ChevronRight size={13} />
              {i === crumbs.length - 1 ? <span>{c.name}</span> : <Link href={c.url}>{c.name}</Link>}
            </span>
          ))}
        </nav>
        <h1>{h1}{accent ? <> <em className="accent">{/^[A-Z]\d/.test(accent) ? '– ' : ''}{accent}</em></> : null}</h1>
        {intro && <p className="lead">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function CourseCard({ c, noImage, delay }) {
  return (
    <article className="ccard" data-reveal data-reveal-delay={delay}>
      {!noImage && (
        <Link href={`/${c.slug}`} className="ccard-img" tabIndex={-1} aria-hidden="true" data-cursor="View">
          {c.image ? <img src={c.image} alt={`${c.name} level German coaching`} loading="lazy" width="400" height="248" /> : <span className="ph-level">{c.code}</span>}
          <span className="code">{c.code}</span>
        </Link>
      )}
      <div className="ccard-body">
        <div className="ccard-head"><h3><Link href={`/${c.slug}`}>{c.name}</Link></h3><span className="pill">{c.tag}</span></div>
        <p>{c.short_desc}</p>
        <ul className="ccard-meta">
          <li><Clock size={15} /> {c.duration}</li>
          <li><Monitor size={15} /> {c.mode}</li>
          <li><CalendarDays size={15} /> Next batch: {c.next_batch ? fmtDate(c.next_batch, false) : (c.next_batch_text || 'On request')}</li>
        </ul>
        <div className="ccard-foot">
          <span className="fee"><small>Course fee</small>{feeText(c)}</span>
          <span className="ccard-actions">
            <Link className="btn btn-ghost btn-xs" href={`/${c.slug}`} aria-label={`${c.name} course details`}>View Details</Link>
            <Link className="btn btn-red btn-xs" href={`/free-demo?course=${encodeURIComponent(c.name)}`}>Enquire Now</Link>
          </span>
        </div>
      </div>
    </article>
  );
}

export function ReviewCard({ r, delay }) {
  return (
    <figure className="rcard" data-reveal data-reveal-delay={delay}>
      <div className="top">
        <span className="q"><Quote size={26} fill="currentColor" strokeWidth={0} /></span>
        <span className="stars" aria-label={`${r.rating || 5} out of 5`}>{Array.from({ length: r.rating || 5 }).map((_, i) => <Star key={i} size={14} fill="currentColor" strokeWidth={0} />)}</span>
      </div>
      <blockquote>{r.quote}</blockquote>
      <figcaption><span className="avatar">{initials(r.name)}</span><span><b>{r.name}</b><small>{r.meta || r.course_name || ''}</small></span></figcaption>
    </figure>
  );
}

export function CTA({ g, home = {}, eyebrow, title, accent, sub, demoLabel, demoHref }) {
  return (
    <section className="section tight">
      <div className="wrap">
        <div className="cta" data-reveal>
          <div>
            <Eyebrow light>{eyebrow || home.cta_eyebrow || 'Try before you enrol'}</Eyebrow>
            <h2>{title || home.cta_title || 'Book your free German'} <em className="accent">{accent ?? (home.cta_accent || 'demo class.')}</em></h2>
            <p>{sub || home.cta_sub || 'Meet the trainer, experience the class and find the right level and batch.'}</p>
          </div>
          <div className="cta-actions">
            <Link className="btn btn-yellow btn-lg" href={demoHref || '/free-demo'}><CalendarCheck size={18} /> {demoLabel || 'Book a Free Demo'}</Link>
            <a className="btn btn-green btn-lg" href={waLink(g)} target="_blank" rel="noopener"><Brand name="whatsapp" size={18} /> WhatsApp Us</a>
            <a className="btn btn-outline-light btn-lg" href={tel(g.phone1)}><Phone size={18} /> Call Now</a>
          </div>
          <div className="flagbar"><i /><i /><i /></div>
        </div>
      </div>
    </section>
  );
}

const AV = { open: ['Open', 'ok'], few: ['Few seats', 'warn'], full: ['Full', 'bad'] };
export function BatchRows({ batches, showCourse }) {
  return (
    <div className="table-wrap" data-reveal>
      <table className="tbl batch-tbl">
        <thead><tr>
          <th>{showCourse ? 'Level' : 'Batch'}</th><th>Start date</th><th>Days</th><th>Timing</th><th>Mode</th>
          {showCourse && <><th>Duration</th><th>Fee</th></>}<th>Seats</th>{showCourse && <th />}
        </tr></thead>
        <tbody>
          {batches.map((b) => {
            const a = AV[b.availability] || AV.open;
            const label = b.label || (/sat|sun/i.test(b.days || '') ? 'Weekend' : /AM/.test(b.timing || '') ? 'Morning' : 'Evening');
            return (
              <tr key={b.id} data-level={b.code} data-mode={(b.mode || '').toLowerCase()} data-weekend={/sat|sun/i.test(b.days || '') ? 1 : 0}>
                <td className="t-head">{showCourse ? <Link href={`/${b.course_slug}`}><span className="lvl-tag">{b.code}</span> <b>{b.course_name}</b></Link> : <b>{label}</b>}</td>
                <td data-label="Start date">{b.start_date ? fmtDate(b.start_date) : 'TBA'}</td><td data-label="Days">{b.days}</td><td data-label="Timing">{b.timing}</td><td data-label="Mode">{b.mode}</td>
                {showCourse && <><td data-label="Duration">{b.duration}</td><td data-label="Fee"><b>{b.fee ? inr(b.fee) : (b.fee_text || 'On request')}</b></td></>}
                <td data-label="Seats" className="t-seats"><span className={`badge ${a[1]}`}>{a[0]}</span></td>
                {showCourse && <td className="t-act">{b.availability === 'full'
                  ? <Link className="btn btn-ghost btn-xs" href={`/free-demo?course=${encodeURIComponent(b.course_name)}`}>Join waitlist</Link>
                  : <Link className="btn btn-red btn-xs" href={`/free-demo?course=${encodeURIComponent(b.course_name)}`}>Enquire <ArrowRight size={13} className="arrow" /></Link>}</td>}
              </tr>
            );
          })}
          {!batches.length && <tr><td colSpan={9} className="muted">New batches are being scheduled — <Link href="/free-demo">enquire now</Link> and we&apos;ll share dates.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
