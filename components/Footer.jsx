import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, CalendarCheck } from 'lucide-react';
import Brand from './Brand';
import { tel, waLink } from '@/lib/util';

export default function Footer({ g, courses, pages }) {
  const programs = pages.filter((p) => p.menu_group === 'programs');
  const cities = pages.filter((p) => p.menu_group === 'cities');
  const social = [['facebook', g.facebook], ['instagram', g.instagram], ['youtube', g.youtube], ['linkedin', g.linkedin], ['telegram', g.telegram]].filter((s) => s[1]);
  return (
    <>
      <footer className="footer">
        <div className="wrap footer-grid">
          <div className="f-brand">
            <Link className="brand light" href="/">{g.logo && <img src={g.logo} alt="" width="52" height="52" loading="lazy" />}<span><strong>{g.site_name}</strong><small>{g.footer_tagline}</small></span></Link>
            <p>{g.footer_about}</p>
            <div className="social">
              {social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener" aria-label={n}><Brand name={n} /></a>)}
              <a href={waLink(g)} target="_blank" rel="noopener" aria-label="WhatsApp"><Brand name="whatsapp" /></a>
            </div>
          </div>
          <div><h4>German courses</h4><ul>{courses.map((c) => <li key={c.slug}><Link href={`/${c.slug}`}>{c.name} Course</Link></li>)}</ul></div>
          <div><h4>Learn with us</h4><ul>
            <li><Link href="/online-german-classes">Online German Classes</Link></li>
            <li><Link href="/offline-german-classes-delhi">Offline German Classes in Delhi</Link></li>
            <li><Link href="/german-classes-hauz-khas">German Classes in Hauz Khas</Link></li>
            <li><Link href="/german-exam-preparation">Exam Preparation</Link></li>
            <li><Link href="/german-course-batches">Upcoming Batches</Link></li>
            {programs.map((p) => <li key={p.slug}><Link href={`/${p.slug}`}>{p.title}</Link></li>)}
          </ul></div>
          <div><h4>Institute</h4><ul>
            <li><Link href="/about-us">About Us</Link></li>
            <li><Link href="/about-us#trainers">Our Trainers</Link></li>
            <li><Link href="/reviews">Student Reviews</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/free-demo">Book a Free Demo</Link></li>
            {cities.map((p) => <li key={p.slug}><Link href={`/${p.slug}`}>{p.title}</Link></li>)}
          </ul></div>
          <div><h4>Contact</h4><ul className="f-contact">
            <li><MapPin size={16} /><span>{g.address}</span></li>
            <li><Phone size={16} /><a href={tel(g.phone1)}>{g.phone1}</a></li>
            {g.phone2 && <li><Phone size={16} /><a href={tel(g.phone2)}>{g.phone2}</a></li>}
            <li><Mail size={16} /><a href={`mailto:${g.email}`}>{g.email}</a></li>
            {g.hours && <li><Clock size={16} /><span>{g.hours}</span></li>}
          </ul></div>
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} {g.site_name}. All rights reserved.</span>
          <span><Link href="/privacy-policy">Privacy Policy</Link> · <Link href="/terms-of-use">Terms &amp; Conditions</Link> · <Link href="/refund-and-cancellation-policy">Refund &amp; Cancellation Policy</Link> · <Link href="/disclaimer">Disclaimer</Link> · <a href="/sitemap.xml">Sitemap</a></span>
        </div>
      </footer>
      <a className="wa-float" href={waLink(g)} target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><Brand name="whatsapp" size={28} /></a>
      <nav className="mbar" aria-label="Quick contact">
        <a href={tel(g.phone1)}><Phone size={19} /><span>Call</span></a>
        <a href={waLink(g)} target="_blank" rel="noopener" className="wa"><Brand name="whatsapp" size={19} /><span>WhatsApp</span></a>
        <Link href="/free-demo" className="demo"><CalendarCheck size={19} /><span>Free Demo</span></Link>
      </nav>
    </>
  );
}
