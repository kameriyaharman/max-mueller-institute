// Splits a course's long "detailed content" (copied from the old website) into named parts,
// so the course page can show each topic once: overview, learning outcomes, syllabus, highlights.
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

function kindOf(title) {
  const t = title.toLowerCase();
  if (/learning path/.test(t)) return 'path';
  if (/about the course/.test(t)) return 'about';
  if (/why choose/.test(t)) return 'why';
  if (/learning outcomes|what you will learn/.test(t)) return 'outcomes';
  if (/module|topics/.test(t)) return 'modules';
  if (/course structure/.test(t)) return 'structure';
  if (/study material/.test(t)) return 'material';
  if (/grammar/.test(t)) return 'grammar';
  if (/highlight/.test(t)) return 'highlights';
  return 'other';
}

export const listItems = (html) => [...String(html || '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => strip(m[1])).filter(Boolean);

export function splitCourseBody(html) {
  const out = { path: [], about: [], why: [], outcomes: [], modules: [], structure: [], material: [], grammar: [], highlights: [], other: [] };
  const src = String(html || '').trim();
  if (!src) return out;
  const parts = src.split(/(?=<h2[\s>])/i);
  for (const part of parts) {
    const m = part.match(/^<h2[^>]*>([\s\S]*?)<\/h2>/i);
    const title = m ? strip(m[1]) : '';
    const body = m ? part.slice(m[0].length).trim() : part.trim();
    if (!body && !title) continue;
    out[m ? kindOf(title) : 'about'].push({ title, html: body });
  }
  return out;
}

// "Module 1: …" sub-sections (h3) → accordion items
export function subSections(html) {
  const src = String(html || '');
  const items = [];
  const intro = src.split(/(?=<h3[\s>])/i);
  let lead = '';
  for (const part of intro) {
    const m = part.match(/^<h3[^>]*>([\s\S]*?)<\/h3>/i);
    if (!m) { lead += part; continue; }
    items.push({ title: strip(m[1]), html: part.slice(m[0].length).trim() });
  }
  return { lead: lead.trim(), items };
}
