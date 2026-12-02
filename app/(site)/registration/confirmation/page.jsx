import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CircleCheck, Download, Phone, Mail, BookOpen, CreditCard } from 'lucide-react';
import Brand from '@/components/Brand';
import TrackLead from '@/components/TrackLead';
import * as db from '@/lib/db';
import { getGeneral } from '@/lib/data';
import { SECTIONS, display } from '@/lib/registration';
import { meta } from '@/lib/seo';
import { tel, waLink, payLink } from '@/lib/util';

export async function generateMetadata() {
  return meta({ title: 'Registration Received | Max Mueller Institute', path: '/registration/confirmation', noindex: true });
}

export default async function Confirmation({ searchParams }) {
  const sp = await searchParams;
  const t = String(sp?.t || '');
  if (!/^[a-f0-9]{36}$/.test(t)) notFound();
  const [r, g] = await Promise.all([db.one('SELECT * FROM registrations WHERE token=$1', [t]), getGeneral()]);
  if (!r) notFound();
  const d = { ...r.data, fee: r.fee };
  return (
    <section className="section">
      <div className="wrap reg-done" data-reveal>
        <TrackLead formType="registration" page="/registration" />
        <div className="reg-done-head">
          <span className="ib green big"><CircleCheck size={34} /></span>
          <h1>Registration received</h1>
          <p className="muted">Thank you, {r.name.split(' ')[0]}. Please keep your registration number for all communication with the institute.</p>
          <div className="reg-no"><small>Your registration number</small><b>{r.reg_no}</b></div>
          <div className="btn-row center mt">
            <a className="btn btn-red btn-lg" href={`/registration/acknowledgement?t=${t}`}><Download size={18} /> Download acknowledgement (PDF)</a>
            <a className="btn btn-dark btn-lg" href={payLink(g)} target="_blank" rel="noopener"><CreditCard size={18} /> Pay Course Fee Online</a>
            <a className="btn btn-green" href={waLink(g, `Hello, my registration number is ${r.reg_no}.`)} target="_blank" rel="noopener"><Brand name="whatsapp" size={17} /> WhatsApp us</a>
          </div>
          <p className="muted small mt-sm">{r.email ? <>A confirmation with these details is being sent to <b>{r.email}</b>. </> : null}Your registration is subject to verification and admission confirmation. Paying online? Please mention your registration number <b>{r.reg_no}</b> in the Razorpay payment notes. Payments are marked as received only after verification.</p>
        </div>
        <div className="reg-summary">
          <h2>Submitted details</h2>
          {SECTIONS.map(([title, fields]) => {
            const rows = fields.filter(([k]) => display(d, k));
            return rows.length ? <div key={title} className="reg-sum-sec"><h3>{title}</h3><dl>{rows.map(([k, l]) => <div key={k}><dt>{l}</dt><dd>{display(d, k)}</dd></div>)}</dl></div> : null;
          })}
        </div>
        <div className="btn-row center mt">
          <a className="btn btn-ghost" href={tel(g.phone1)}><Phone size={17} /> {g.phone1}</a>
          <a className="btn btn-ghost" href={`mailto:${g.email || 'info@maxmuellerinstitute.com'}`}><Mail size={17} /> Email us</a>
          <Link className="btn btn-ghost" href="/german-courses"><BookOpen size={17} /> German courses</Link>
        </div>
      </div>
    </section>
  );
}
