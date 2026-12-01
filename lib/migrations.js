// One-time content updates for databases that were seeded before a change.
// Each step runs once; completed step ids are stored in settings.migrations.
import * as db from './db.js';

// ---------- 41-point SEO plan (Oct 2026) ----------
const COURSE_META = {
  A1: ['German A1 Course in Delhi | Beginner German Classes', 'Start learning German from scratch with our A1 German course in Delhi. Online and offline classes with structured learning, speaking practice and trainer support.'],
  A2: ['German A2 Course in Delhi | A2 German Classes', 'Improve your German with our A2 course in Delhi. Develop grammar, vocabulary, speaking, listening, reading and writing skills through structured classes.'],
  B1: ['German B1 Course in Delhi | B1 German Language Classes', 'Build independent German communication skills with our B1 German course in Delhi. Online and offline classes with structured practice and trainer support.'],
  'B2.1': ['German B2.1 Course in Delhi | Upper-Intermediate German', 'German B2.1 course in Delhi — the first half of the B2 level. Develop upper-intermediate German communication and comprehension skills, online or offline.'],
  'B2.2': ['German B2.2 Course in Delhi | Advanced German Classes', 'German B2.2 course in Delhi — the second half of the B2 level. Strengthen advanced communication, complex grammar and written German, online or offline.'],
  C1: ['German C1 Course in Delhi | Advanced German Language Classes', 'German C1 course in Delhi — advanced German for academic and professional communication, complex texts, writing and speaking. Online and offline classes.'],
  C2: ['German C2 Course in Delhi | Advanced German Language Course', 'German C2 course in Delhi — work towards highly advanced German comprehension, speaking and writing for professional and academic use. Online and offline.'],
};

const B2_DIFF = {
  'B2.1': '<h2>B2.1 in your learning path</h2><p>B2.1 is the <strong>first half of the B2 (upper-intermediate) level</strong>. It follows B1 and focuses on understanding longer texts and conversations, expanding vocabulary for work and study, and speaking with more fluency and accuracy. After B2.1 you continue with <a href="/german-b22-course">German B2.2</a>, which completes the B2 level.</p>',
  'B2.2': '<h2>B2.2 in your learning path</h2><p>B2.2 is the <strong>second half of the B2 level</strong> and follows <a href="/german-b21-course">German B2.1</a>. Where B2.1 builds upper-intermediate comprehension and communication, B2.2 consolidates complex grammar, strengthens written German (reports, essays, formal letters) and prepares you for confident communication in academic and professional settings. After B2.2 you can continue with C1.</p>',
};

// Exam-board / third-party names are removed from course and page copy until management/legal approve them.
const PHRASES = [
  ['Guidance & preparation for TELC and other official exams', 'Guidance & preparation for German language exams'],
  ['Expert trainers experienced with TELC & other official exam systems', 'Expert trainers experienced with German language exam formats'],
  ['based on real insights from TELC and ÖSD exam trends', 'based on current exam patterns'],
  ['Structured lessons aligned with TELC & other official exam format', 'Structured lessons aligned with standard German exam formats'],
  ['Prepare confidently for TELC B1 examinations', 'Prepare confidently for B1-level German exams'],
  ['TELC Expert Trainers', 'Expert Trainers'],
  ['Real TELC & other official exam-style worksheets', 'Exam-style worksheets and practice sets'],
  ['Targeted preparation for TELC, and other official B1 exams', 'Targeted preparation for B1-level German exams'],
  ['international exams such as TELC B2 and ÖSD B2', 'B2-level German exams'],
  ['Prepare effectively for TELC B2 and ÖSD B2', 'Prepare effectively for B2-level German exams'],
  ['the latest TELC/ÖSD C1 pattern', 'current C1 exam patterns'],
  ['TELC/ÖSD B2 exams', 'B2-level German exams'],
  ['TELC/ÖSD C1 examinations', 'C1-level German exams'],
  ['TELC/ÖSD C1 exams', 'C1-level German exams'],
  ['and TELC C1 exams', 'and C1-level exams'],
  [' or TELC Pflege exam', ''],
  ['Preparation for Goethe & international certification exams', 'Preparation for German language certification exams'],
  ['Preparation for Goethe & international exams', 'Preparation for German language exams'],
  ['Guidance for German exams like Goethe certification', 'Guidance for German language exams'],
  ['Preparation for telc,TestDaF,OSD and international exams', 'Preparation for German language exams'],
];
const CLAIM = /success rate/i;

function scrubText(t) {
  if (typeof t !== 'string') return t;
  let out = t;
  for (const [a, b] of PHRASES) {
    out = out.split(a).join(b).split(a.replace(/&/g, '&amp;')).join(b.replace(/&/g, '&amp;'));
  }
  return out;
}
function scrubHtml(html) {
  if (!html) return html;
  let out = scrubText(html);
  // drop list items / paragraphs that make unsupported "success rate" claims
  out = out.replace(/<(li|p)\b[^>]*>(?:(?!<\/\1>)[\s\S])*?<\/\1>/gi, (m) => (CLAIM.test(m) ? '' : m));
  return out;
}
const scrubList = (arr) => (Array.isArray(arr) ? arr.filter((x) => !(typeof x === 'string' && CLAIM.test(x))).map(scrubText) : arr);

const ABOUT = {
  who_html: '<p class="lead">Max Mueller Institute is a German language learning institute in New Delhi offering structured German language courses from A1 to C2.</p><p>Our programs are designed to help students and professionals develop practical German communication skills through a balanced focus on speaking, listening, reading, writing, grammar and vocabulary.</p><p>We offer online and offline learning options with structured courses, experienced trainers and flexible batch schedules.</p>',
  mission: 'To provide structured, practical and accessible German language learning for students, professionals and individuals pursuing their German language goals.',
  vision: 'To create a trusted learning environment where learners can progressively develop their German language skills from beginner to advanced levels.',
};

const NEW_PAGES = [
  ['free-demo', 'Free Demo', 'Book Your Free German', 'Demo Class', 'Meet a trainer, experience a live class and get guidance on the right level and batch — before you enroll.', 'Book a Free German Demo Class | Max Mueller Institute', 'Book a free German demo class at Max Mueller Institute — online or at our Hauz Khas, Delhi centre. Meet the trainer and find the right level and batch.'],
  ['reviews', 'Reviews', 'Student', 'Reviews', 'What learners say about their German classes at Max Mueller Institute.', 'Student Reviews | Max Mueller Institute German Classes', 'Read reviews from students who learned German at Max Mueller Institute, Hauz Khas, Delhi — A1 to C1 courses, online and offline.'],
  ['offline-german-classes-delhi', 'Offline Classes', 'Offline German Classes', 'in Delhi', 'Classroom German courses from A1 to C2 at our Hauz Khas centre — learn face to face with a trainer in a small batch.', 'Offline German Classes in Delhi | Classroom German Course', 'Classroom German classes in Delhi at our Hauz Khas centre — A1 to C2 with direct trainer interaction, speaking practice and small batches. Book a free demo.'],
];

const CONSULT_NOTE = '<p class="note"><strong>Please note:</strong> Study-in-Germany guidance is an advisory service and is separate from our German language courses. Admission, visa and employment decisions are made by universities, employers and authorities — no outcome is guaranteed.</p>';

async function seo41() {
  // course URLs requested in the plan
  await db.q("UPDATE courses SET slug='german-b21-course' WHERE slug='german-b2-1-course'");
  await db.q("UPDATE courses SET slug='german-b22-course' WHERE slug='german-b2-2-course'");

  for (const c of await db.all('SELECT id, code, body_html, objectives, faqs FROM courses')) {
    const m = COURSE_META[c.code];
    let body = scrubHtml(c.body_html);
    if (B2_DIFF[c.code] && !/in your learning path/.test(body || '')) body = B2_DIFF[c.code] + (body || '');
    const faqs = Array.isArray(c.faqs) ? c.faqs.map((f) => ({ ...f, q: scrubText(f.q), a: scrubText(f.a) })) : c.faqs;
    await db.q('UPDATE courses SET body_html=$2, objectives=$3, faqs=$4, meta_title=COALESCE($5, meta_title), meta_desc=COALESCE($6, meta_desc), updated_at=now() WHERE id=$1',
      [c.id, body, JSON.stringify(scrubList(c.objectives)), JSON.stringify(faqs), m ? m[0] : null, m ? m[1] : null]);
  }

  for (const p of await db.all('SELECT id, slug, h1, intro, body_html FROM pages')) {
    let body = scrubHtml(p.body_html);
    let h1 = p.h1;
    if (p.slug === 'consulting') {
      if (/assured/i.test(h1 || '')) h1 = 'Study in Germany Guidance';
      if (!(body || '').includes('advisory service')) body = CONSULT_NOTE + (body || '');
    }
    await db.q('UPDATE pages SET body_html=$2, h1=$3, intro=$4 WHERE id=$1', [p.id, body, h1, scrubText(p.intro)]);
  }

  // core page SEO + new pages
  await db.q("UPDATE pages SET meta_title='German Classes in Delhi | A1 to C2 German Courses', meta_desc='Learn German in Delhi with structured A1 to C2 German language courses. Online and offline classes, experienced trainers, flexible batches and practical learning.' WHERE slug='home'");
  await db.q("UPDATE pages SET h1='Upcoming German Language', h1_accent='Batches' WHERE slug='german-course-batches'");
  for (const [i, p] of NEW_PAGES.entries()) {
    await db.q(`INSERT INTO pages(slug, core, title, h1, h1_accent, intro, meta_title, meta_desc, sort) VALUES($1,true,$2,$3,$4,$5,$6,$7,$8)
      ON CONFLICT (slug) DO NOTHING`, [p[0], p[1], p[2], p[3], p[4], p[5], p[6], 20 + i]);
  }

  // About page copy
  const about = await db.getSetting('about');
  await db.setSetting('about', { ...about, ...ABOUT });

  // posts that name exam boards / unrelated (IELTS) topics → draft until management reviews them
  const hidden = await db.all(`UPDATE posts SET published=false, updated_at=now()
    WHERE published AND (body_html ~* 'goethe|telc|testdaf|ösd|max m(u|ü)ller bhavan' OR title ~* 'goethe|telc|testdaf|ielts' OR category ILIKE 'ielts%' OR slug ~* 'ielts')
    RETURNING slug`);
  console.log('[migrate] posts moved to draft for review:', hidden.map((h) => h.slug).join(', ') || 'none');

  // redirects
  await db.q("DELETE FROM redirects WHERE from_path IN ('/free-demo','/reviews','/offline-german-classes-delhi')");
  await db.q("UPDATE redirects SET to_path='/german-b21-course' WHERE to_path='/german-b2-1-course'");
  await db.q("UPDATE redirects SET to_path='/free-demo' WHERE from_path IN ('/enroll-now','/registration')");
  for (const [f, t] of [['/german-b2-1-course', '/german-b21-course'], ['/german-b2-2-course', '/german-b22-course'], ['/german-classes-delhi', '/']]) {
    await db.q('INSERT INTO redirects(from_path,to_path) VALUES($1,$2) ON CONFLICT (from_path) DO UPDATE SET to_path=EXCLUDED.to_path', [f, t]);
  }

  // anything still mentioning third-party exam/brand names is logged for manual review
  const left = await db.all(`SELECT 'course' t, slug FROM courses WHERE body_html ~* $1 OR objectives::text ~* $1
    UNION ALL SELECT 'page', slug FROM pages WHERE body_html ~* $1 OR h1 ~* $1`, ['goethe|telc|testdaf|ösd|max m(u|ü)ller bhavan']);
  if (left.length) console.log('[migrate] still mentions exam/brand names:', left.map((l) => `${l.t}:${l.slug}`).join(', '));
}

// Share previews (WhatsApp, Facebook, LinkedIn) show the site logo by default
async function ogLogo() {
  const g = await db.getSetting('general');
  if (g.logo) await db.setSetting('general', { ...g, default_og_image: g.logo });
  await db.q("UPDATE pages SET og_image=NULL WHERE slug='home'");
}

// Client checklist (9 Oct): homepage hero + USP strip, Online Classes page content
async function checklistOct9() {
  const home = await db.getSetting('home');
  await db.setSetting('home', {
    ...home,
    hero_sub: 'Learn German with Max Mueller Institute',
    hero_meta: 'A1–C2 | Online & Offline | Hauz Khas, Delhi',
    features: [
      { icon: 'layers', title: 'A1–C2', desc: 'Complete learning path' },
      { icon: 'monitor', title: 'Online + Offline', desc: 'Flexible learning options' },
      { icon: 'users', title: 'Experienced Trainers', desc: 'Structured learning' },
      { icon: 'user-check', title: 'Small Batches', desc: 'Personal attention' },
      { icon: 'mic', title: 'Speaking Practice', desc: 'Build confidence to speak' },
      { icon: 'calendar', title: 'Free Demo', desc: 'Experience before enrolling' },
    ],
  });
  await db.q("UPDATE pages SET h1='German Language Classes in Delhi', h1_accent='A1 to C2' WHERE slug='home'");
  const online = await db.getSetting('online');
  await db.setSetting('online', {
    ...online,
    eyebrow: 'Online classes', title: 'What you', accent: 'get',
    features: ['Live trainer-led classes', 'A1 to C2 levels', 'Speaking practice', 'Grammar & vocabulary', 'Listening, reading & writing', 'Interactive class activities', 'Doubt clarification', 'Morning, evening & weekend batches', 'Free demo class'],
    steps_title: 'How Online Classes Work', steps_sub: 'Join → Learn → Practise → Improve',
    steps: [
      { title: 'Join', desc: 'Join your scheduled live class' },
      { title: 'Learn', desc: 'Learn with the trainer' },
      { title: 'Practise', desc: 'Practise speaking and other skills' },
      { title: 'Improve', desc: 'Get regular guidance and feedback' },
    ],
  });
  await db.q("UPDATE pages SET h1='Online German Classes', h1_accent='A1 to C2', intro='Live German classes from anywhere in India.' WHERE slug='online-german-classes'");
}

const STEPS = [['2026-10-seo-41', seo41], ['2026-10-og-logo', ogLogo], ['2026-10-checklist-09', checklistOct9]];

export async function runMigrations() {
  const done = new Set((await db.getSetting('migrations', { done: [] })).done || []);
  for (const [id, fn] of STEPS) {
    if (done.has(id)) continue;
    try {
      await fn();
      done.add(id);
      await db.setSetting('migrations', { done: [...done] });
      console.log('[migrate] applied', id);
    } catch (e) {
      console.log('[migrate] FAILED', id, e.message);
    }
  }
}
