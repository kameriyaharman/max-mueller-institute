import '../globals.css';
import Script from 'next/script';
import { headers } from 'next/headers';
import { Phone, Mail, MapPin, MonitorSmartphone } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Effects from '@/components/Effects';
import { JsonLd } from '@/components/ui';
import { getGeneral, getCourses, getMenuPages } from '@/lib/data';
import { orgSchema, pageExtras, cleanJsonLd } from '@/lib/seo';
import { tel } from '@/lib/util';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const g = await getGeneral();
  return {
    icons: g.favicon || g.logo ? { icon: g.favicon || g.logo } : undefined,
    // Search Console property verification (client code Dec 2026) + any code saved in Admin → Site settings
    verification: { google: [...new Set(['rV8D0ezJ-r-mUFpcilDx4le00Vo7OhoRLczNoHmhOgg', ...String(g.google_verification || '').split(/[\s,]+/).filter(Boolean)])] },
  };
}

export default async function SiteLayout({ children }) {
  const [g, courses, pages, h] = await Promise.all([getGeneral(), getCourses(), getMenuPages(), headers()]);
  const path = h.get('x-mmi-path');
  const extra = path ? await pageExtras(path) : null;
  const custom = [g.schema_json, extra?.schema_json].map(cleanJsonLd).filter(Boolean);
  const slim = courses.map(({ slug, code, name, tag, duration }) => ({ slug, code, name, tag, duration }));
  return (
    <>
      {g.gtm_id && (
        <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${g.gtm_id}');`}</Script>
      )}
      {g.ga_id && <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${g.ga_id}`} strategy="afterInteractive" />
        <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${g.ga_id}');`}</Script>
      </>}
      <JsonLd data={[orgSchema(g)]} />
      {custom.map((s, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: s }} />)}
      <a className="skip" href="#main">Skip to content</a>
      <div className="topbar">
        <div className="wrap topbar-in">
          <div className="tb-group">
            <a href={tel(g.phone1)}><Phone size={14} /> {g.phone1}</a>
            {g.phone2 && <a href={tel(g.phone2)} className="hide-sm"><Phone size={14} /> {g.phone2}</a>}
            <a href={`mailto:${g.email}`} className="hide-sm"><Mail size={14} /> {g.email}</a>
          </div>
          <div className="tb-group hide-sm">
            <span><MapPin size={14} /> {g.address_short}</span>
            <span><MonitorSmartphone size={14} /> Online &amp; offline classes</span>
          </div>
        </div>
      </div>
      <Header g={{ site_name: g.site_name, tagline: g.tagline, logo: g.logo }} courses={slim} programs={pages.filter((p) => p.menu_group === 'programs')} />
      <main id="main">{children}</main>
      <Footer g={g} courses={slim} pages={pages} />
      <Effects />
    </>
  );
}
