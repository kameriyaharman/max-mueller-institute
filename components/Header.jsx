'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronDown, Menu, X, CalendarCheck, ArrowRight } from 'lucide-react';
import Icon from './Icon';

const PROGRAM_ICON = { testas: 'clipboard', 'online-german-classes-for-kids': 'baby', 'german-for-nursing-professionals': 'stethoscope', 'ausbildung-courses-in-germany': 'wrench', consulting: 'plane' };

export default function Header({ g, courses, programs }) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); setDd(false); }, [path]);
  useEffect(() => { document.body.classList.toggle('nav-open', open); }, [open]);

  const isCourse = path === '/german-courses' || courses.some((c) => path === '/' + c.slug);
  const cls = (p) => `nav-link${path === p || (p !== '/' && path.startsWith(p + '/')) ? ' active' : ''}`;

  return (
    <header className={`header${scrolled ? ' scrolled' : ''}`}>
      <div className="wrap header-in">
        <Link className="brand" href="/" aria-label={`${g.site_name} home`}>
          {g.logo && <img src={g.logo} alt={`${g.site_name} logo`} width="54" height="54" />}
          <span><strong>{g.site_name}</strong><small>{g.tagline}</small></span>
        </Link>
        <button className="nav-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        {open && <button type="button" className="nav-scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}
        <nav className="nav" aria-label="Main">
          <Link href="/" className={path === '/' ? 'nav-link active' : 'nav-link'}>Home</Link>
          <div className={`dd${dd ? ' open' : ''}`}>
            <Link href="/german-courses" className={`nav-link${isCourse ? ' active' : ''}`}
              onClick={(e) => { if (window.innerWidth <= 1240) { e.preventDefault(); setDd(!dd); } }}>
              German Courses <ChevronDown size={15} className="chev" />
            </Link>
            <div className="mega">
              <div className="mega-col">
                <h5>Levels · A1 to C2</h5>
                {courses.map((c) => (
                  <Link key={c.slug} href={`/${c.slug}`} className="mega-item">
                    <span className="lv">{c.code}</span>
                    <span><b>{c.name}</b><small>{c.tag} · {c.duration}</small></span>
                  </Link>
                ))}
              </div>
              <div className="mega-col">
                <h5>Programs</h5>
                {programs.map((p) => (
                  <Link key={p.slug} href={`/${p.slug}`} className="mega-item">
                    <span className="ib yellow"><Icon name={PROGRAM_ICON[p.slug] || 'sparkles'} size={17} /></span>
                    <span><b>{p.title}</b></span>
                  </Link>
                ))}
                <Link href="/offline-german-classes-delhi" className="mega-item">
                  <span className="ib yellow"><Icon name="school" size={17} /></span><span><b>Offline Classes in Delhi</b></span>
                </Link>
                <Link href="/german-exam-preparation" className="mega-item">
                  <span className="ib yellow"><Icon name="target" size={17} /></span><span><b>Exam Preparation</b></span>
                </Link>
                <Link href="/german-courses#fees" className="mega-item">
                  <span className="ib yellow"><Icon name="file" size={17} /></span><span><b>Fee structure</b></span>
                </Link>
              </div>
              <div className="mega-cta">
                <span><b>Find Your German Language Level</b> A trainer will guide you in a free demo.</span>
                <Link href="/free-demo" className="btn btn-red btn-xs">Book Your Free Demo Class <ArrowRight size={14} className="arrow" /></Link>
              </div>
            </div>
          </div>
          <Link href="/german-course-batches" className={cls('/german-course-batches')}>Batches &amp; Fees</Link>
          <Link href="/online-german-classes" className={cls('/online-german-classes')}>Online Classes</Link>
          <Link href="/german-exam-preparation" className={cls('/german-exam-preparation')}>Exam Prep</Link>
          <Link href="/registration" className={cls('/registration')}>Registration</Link>
          {/* Hauz Khas, About and Contact live in the footer */}
          <Link href="/enroll-now" className="btn btn-red btn-sm"><CalendarCheck size={16} /> Enroll Now</Link>
        </nav>
      </div>
    </header>
  );
}
