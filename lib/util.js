import sanitizeHtml from 'sanitize-html';

export function sanitize(html) {
  return sanitizeHtml(html || '', {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'br', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'a', 'blockquote',
      'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'figure', 'figcaption', 'hr', 'span', 'iframe'],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'], img: ['src', 'alt', 'width', 'height', 'loading'],
      iframe: ['src', 'width', 'height', 'allowfullscreen', 'frameborder'], span: ['class'], p: ['class'], td: ['colspan'], th: ['colspan'],
    },
    allowedIframeHostnames: ['www.youtube.com', 'www.google.com', 'maps.google.com'],
    transformTags: {
      h1: 'h2', h5: 'h4', h6: 'h4',
      img: (tag, attribs) => ({ tagName: 'img', attribs: { ...attribs, loading: 'lazy' } }),
    },
    exclusiveFilter: (frame) => ['p', 'span', 'strong'].includes(frame.tag) && !frame.text.trim() && !frame.mediaChildren?.length,
  });
}

export const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);

export const inr = (n) => (n === null || n === undefined || n === '' ? null : '₹' + Number(n).toLocaleString('en-IN'));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDate = (d, withYear = true) => {
  if (!d) return '';
  const x = new Date(d);
  return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]}${withYear ? ' ' + x.getUTCFullYear() : ''}`;
};
export const initials = (name) => String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
export const stripTags = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
export const tel = (p) => 'tel:' + String(p || '').replace(/[^\d+]/g, '');
export const waLink = (g, msg) => `https://wa.me/${g.whatsapp || ''}?text=${encodeURIComponent(msg || g.whatsapp_message || '')}`;
export const feeText = (c) => (c.fee ? inr(c.fee) : (c.fee_text || 'On request'));
export const mapSrc = (g) => g.map_embed || `https://www.google.com/maps?q=${encodeURIComponent(g.address || 'Max Mueller Institute, Hauz Khas, New Delhi')}&output=embed`;

// Online fee payment (Razorpay) — Admin → Site settings → Online fee payment link
export const RAZORPAY_LINK = 'https://razorpay.me/@maxmuellerinstitute';
export const payLink = (g) => (g?.payment_link && /^https:\/\//.test(g.payment_link) ? g.payment_link : RAZORPAY_LINK);
