import { MapPin, Phone, Mail, Clock, CreditCard } from 'lucide-react';
import Brand from '@/components/Brand';
import { PageHero, JsonLd } from '@/components/ui';
import { ContactForm } from '@/components/forms';
import { submitEnquiry } from '@/lib/actions';
import { getGeneral, getPage, getCourses } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';
import { tel, waLink } from '@/lib/util';

const PATH = '/contact';
export async function generateMetadata() {
  const p = await getPage('contact');
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function Contact({ searchParams }) {
  const sp = await searchParams;
  const [g, p, courses] = await Promise.all([getGeneral(), getPage('contact'), getCourses()]);
  const crumbs = [{ name: 'Contact', url: PATH }];
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro} />
      <section className="section alt">
        <div className="wrap contact-grid">
          <div className="info-list" data-reveal>
            <div className="info"><span className="ib yellow"><MapPin size={19} /></span><div><small>Address</small><b>{g.address}</b></div></div>
            <a className="info" href={tel(g.phone1)}><span className="ib yellow"><Phone size={19} /></span><div><small>Phone</small><b>{g.phone1}{g.phone2 ? ` · ${g.phone2}` : ''}</b></div></a>
            <a className="info" href={`mailto:${g.email}`}><span className="ib yellow"><Mail size={19} /></span><div><small>Email</small><b>{g.email}</b></div></a>
            {g.hours && <div className="info"><span className="ib yellow"><Clock size={19} /></span><div><small>Opening hours</small><b>{g.hours}</b></div></div>}
            <a className="info" href={waLink(g)} target="_blank" rel="noopener"><span className="ib green"><Brand name="whatsapp" size={19} /></span><div><small>WhatsApp</small><b>Chat with admissions</b></div></a>
            {g.payment_link && <a className="info" href={g.payment_link} target="_blank" rel="noopener"><span className="ib yellow"><CreditCard size={19} /></span><div><small>Already enrolled?</small><b>Pay fees online</b></div></a>}
            {g.map_embed && <div className="map"><iframe src={g.map_embed} loading="lazy" title="Map to Max Mueller Institute" referrerPolicy="no-referrer-when-downgrade" /></div>}
          </div>
          <div className="form-card" data-reveal data-reveal-delay="2">
            <ContactForm action={submitEnquiry} courses={courses.map((c) => ({ slug: c.slug, name: c.name }))} initialTab={sp?.tab === 'demo' ? 'demo' : 'contact'} selected={sp?.course || ''} />
          </div>
        </div>
      </section>
    </>
  );
}
