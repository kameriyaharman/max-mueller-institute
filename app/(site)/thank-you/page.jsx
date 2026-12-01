import Link from 'next/link';
import { CircleCheck, Phone, AlertCircle, BookOpen } from 'lucide-react';
import Brand from '@/components/Brand';
import TrackLead from '@/components/TrackLead';
import { getGeneral } from '@/lib/data';
import { meta } from '@/lib/seo';
import { tel, waLink } from '@/lib/util';

export async function generateMetadata() {
  return meta({ title: 'Thank You | Max Mueller Institute', path: '/thank-you', noindex: true });
}

export default async function ThankYou({ searchParams }) {
  const sp = await searchParams;
  const g = await getGeneral();
  const err = sp?.error;
  return (
    <section className="section">
      <div className="narrow ty" data-reveal>
        {err ? <>
          <span className="ib big"><AlertCircle size={32} /></span>
          <h1>Please check your details</h1>
          <p>{err === 'limit' ? 'Too many requests. Please call or WhatsApp us.' : 'Please enter your name and a valid 10-digit mobile number.'}</p>
          <Link className="btn btn-red" href="/free-demo">Go back</Link>
        </> : <>
          <TrackLead formType={sp?.type} page={sp?.from} />
          <span className="ib green big"><CircleCheck size={34} /></span>
          <h1>Thank You for Your Enquiry</h1>
          <p className="muted">Your enquiry has been received. Our team will contact you shortly.</p>
          <div className="btn-row center mt">
            <a className="btn btn-green" href={waLink(g)} target="_blank" rel="noopener"><Brand name="whatsapp" size={17} /> WhatsApp Us</a>
            <a className="btn btn-yellow" href={tel(g.phone1)}><Phone size={17} /> Call Now</a>
            <Link className="btn btn-ghost" href="/german-courses"><BookOpen size={17} /> View German Courses</Link>
          </div>
        </>}
      </div>
    </section>
  );
}
