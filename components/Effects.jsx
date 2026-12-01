'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUp } from 'lucide-react';

// Scroll-reveal for [data-reveal] + back-to-top button
export default function Effects() {
  const path = usePathname();
  const [top, setTop] = useState(false);

  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);

  // Conversion tracking for Google Tag Manager: WhatsApp, phone and email clicks
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const event = /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href) ? 'whatsapp_click'
        : href.startsWith('tel:') ? 'phone_click' : href.startsWith('mailto:') ? 'email_click'
          : href.startsWith('/free-demo') ? 'demo_cta_click' : null;
      if (!event) return;
      (window.dataLayer = window.dataLayer || []).push({ event, link_url: href, page_path: window.location.pathname, link_text: (a.textContent || '').trim().slice(0, 60) });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    const on = () => setTop(window.scrollY > 700);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <button type="button" className={`to-top${top ? ' show' : ''}`} aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <ArrowUp size={18} />
    </button>
  );
}
