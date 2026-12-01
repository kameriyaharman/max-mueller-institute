'use client';
import { useEffect } from 'react';

// Fires once on the thank-you page so GTM/GA4 can count the enquiry as a conversion
export default function TrackLead({ formType, page }) {
  useEffect(() => {
    const key = 'mmi_lead_' + (window.location.search || '');
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch { /* storage blocked */ }
    (window.dataLayer = window.dataLayer || []).push({ event: 'generate_lead', form_type: formType || 'enquiry', form_page: page || '' });
  }, [formType, page]);
  return null;
}
