import * as db from './db.js';

const HOME_KW = 'German language classes in Delhi, German classes in Delhi, German course in Delhi, learn German in Delhi, German classes Hauz Khas, German institute in Delhi, online German classes, German language course A1 to C2, German coaching in Delhi, Max Mueller Institute';
const SITE_KW = 'German classes, German language course, learn German, German classes in Delhi, online German classes, A1 to C2 German course, Max Mueller Institute';

// Meta keywords defaults + Registration page row
async function kwRegistration() {
  const home = await db.one("SELECT meta_keywords FROM pages WHERE slug='home'");
  if (home && !home.meta_keywords) await db.q("UPDATE pages SET meta_keywords=$1 WHERE slug='home'", [HOME_KW]);
  const g = await db.getSetting('general');
  if (!g.meta_keywords) await db.setSetting('general', { ...g, meta_keywords: SITE_KW });
  await db.q(`INSERT INTO pages(slug, core, title, h1, h1_accent, intro, meta_title, meta_desc, meta_keywords, published, sort)
    VALUES('registration', true, 'Registration', 'Register for', 'German Classes', $1, $2, $3, $4, true, 90) ON CONFLICT (slug) DO NOTHING`, [
    'Register for a German course at Max Mueller Institute — online or at our Hauz Khas, Delhi centre. Our team will call you to confirm your batch.',
    'Registration | German Classes in Delhi | Max Mueller Institute',
    'Register for German classes at Max Mueller Institute — A1 to C2, online or at Hauz Khas, Delhi. Choose your level, schedule and course type, and our team will confirm your batch.',
    'German classes registration, German course registration Delhi, register for German classes, German course fees Delhi',
  ]);
  await db.q("DELETE FROM redirects WHERE from_path='/registration'");
}

// Enroll Now page (old-site URL /enroll-now)
async function enrollPage() {
  await db.q(`INSERT INTO pages(slug, core, title, h1, h1_accent, intro, meta_title, meta_desc, meta_keywords, published, sort)
    VALUES('enroll-now', true, 'Enroll Now', 'Enroll', 'Now', $1, $2, $3, $4, true, 91) ON CONFLICT (slug) DO NOTHING`, [
    'Register for a free demo class — A-level, B-level and C-level German, online & offline classes.',
    'Enroll Now | German Classes in Delhi | Max Mueller Institute',
    'Enroll for German classes at Max Mueller Institute, Hauz Khas, Delhi. Register for a free demo class — A1 to C2, online and offline.',
    'enroll German classes, German course admission Delhi, German classes Hauz Khas, free German demo class',
  ]);
  await db.q("DELETE FROM redirects WHERE from_path='/enroll-now'");
}

// Old-site URLs that used to be hard-coded → database redirects (editable), pointing at the current course URLs
async function legacyRedirects() {
  const course = async (name, fallback) => '/' + ((await db.one('SELECT slug FROM courses WHERE name=$1', [name]))?.slug || fallback);
  const list = [
    ['/german-language-courses-a1-c1', '/german-courses'],
    ['/a1-level-german-language-course', await course('German A1', 'german-a1-course')],
    ['/a2-level-german-language-course', await course('German A2', 'german-a2-course')],
    ['/b1-level-german-language-course', await course('German B1', 'german-b1-course')],
    ['/b2-level-german-language-course', await course('German B2.1', 'german-b21-course')],
    ['/c1-level-german-language-course', await course('German C1', 'german-c1-course')],
    ['/c2-level-german-language-course', await course('German C2', 'german-c2-course')],
    ['/german-a1-course', await course('German A1', 'german-a1-course')],
    ['/german-a2-course', await course('German A2', 'german-a2-course')],
    ['/german-b1-course', await course('German B1', 'german-b1-course')],
    ['/german-b21-course', await course('German B2.1', 'german-b21-course')],
    ['/german-b22-course', await course('German B2.2', 'german-b22-course')],
    ['/german-c1-course', await course('German C1', 'german-c1-course')],
    ['/german-c2-course', await course('German C2', 'german-c2-course')],
    ['/german-b2-1-course', await course('German B2.1', 'german-b21-course')],
    ['/german-b2-2-course', await course('German B2.2', 'german-b22-course')],
    ['/german-classes-delhi', '/'],
    ['/fee-structure', '/german-courses'],
    ['/contact_us', '/contact'],
    ['/contact-us', '/contact'],
    ['/upcoming-batches', '/german-course-batches'],
    ['/batches', '/german-course-batches'],
    ['/about', '/about-us'],
  ];
  for (const [from, to] of list) {
    if (from === to) continue;
    await db.q(`INSERT INTO redirects(from_path, to_path, code) VALUES($1,$2,301)
      ON CONFLICT (from_path) DO UPDATE SET to_path=EXCLUDED.to_path WHERE redirects.to_path IN ('/german-a1-course','/german-a2-course','/german-b1-course','/german-b21-course','/german-b22-course','/german-c1-course','/german-c2-course')`, [from, to]);
  }
  // any other redirect still aimed at a default course URL → the course's current URL
  const defaults = [['German A1', 'german-a1-course'], ['German A2', 'german-a2-course'], ['German B1', 'german-b1-course'], ['German B2.1', 'german-b21-course'], ['German B2.2', 'german-b22-course'], ['German C1', 'german-c1-course'], ['German C2', 'german-c2-course']];
  for (const [name, def] of defaults) {
    const to = await course(name, def);
    if (to !== '/' + def) await db.q('UPDATE redirects SET to_path=$2 WHERE to_path=$1', ['/' + def, to]);
  }
  // nothing may redirect away from a page or course that is live at that address
  await db.q("DELETE FROM redirects WHERE from_path IN (SELECT '/' || slug FROM courses UNION SELECT '/' || slug FROM pages WHERE slug <> 'home')");
}


// Dec 2026 client feedback: new fees + combo packs, "enroll" spelling, wording, Search Console, old spam URLs
const FEES = [['German A1', 17999], ['German A2', 18999], ['German B1', 19999], ['German C1', 31000], ['German C2', 31000]];
const COMBOS = [
  ['A1 + A2', '₹31,448'], ['A1 to B1', '₹45,598'], ['A1 to B2', '₹65,998'], ['A1 to C1', '₹95,198'],
  ['A2 + B1', '₹33,148'], ['A2 + B2', '₹42,499'], ['B1 + B2', '₹43,349'], ['A1 to C2', '₹1,27,497'],
];
async function dec2026() {
  for (const [name, fee] of FEES) await db.q('UPDATE courses SET fee=$2, fee_text=NULL, updated_at=now() WHERE name=$1', [name, fee]);
  await db.q("UPDATE courses SET fee=NULL, fee_text='₹31,000 (B2.1 + B2.2)', updated_at=now() WHERE name IN ('German B2.1','German B2.2')");
  await db.q("UPDATE courses SET mode='Online and Classroom Learning' WHERE mode IN ('Online · Offline','Online & Offline','Online + Offline')");
  const g = await db.getSetting('general');
  await db.setSetting('general', {
    ...g,
    combo_fees: COMBOS.map(([name, fee]) => ({ name, fee })),
    reg_modules: [
      'A1 Level Fee: ₹17,999', 'A2 Level Fee: ₹18,999', 'B1 Level Fee: ₹19,999', 'B2 Level Fee: ₹31,000', 'C1 Level Fee: ₹31,000', 'C2 Level Fee: ₹31,000',
      ...COMBOS.map(([n, f]) => `${n} Combo: ${f}`),
    ],
    google_verification: g.google_verification || 'rV8D0ezJ-r-mUFpcilDx4le00Vo7OhoRLczNoHmhOgg',
  });
  const home = await db.getSetting('home');
  const fix = (t) => String(t || '').replace(/Online & Offline|Online \+ Offline/g, 'Online and Classroom Learning');
  await db.setSetting('home', {
    ...home,
    study_title: 'Your Pathway to Higher Education in Germany',
    hero_meta: fix(home.hero_meta),
    features: (home.features || []).map((f) => ({ ...f, title: fix(f.title) })),
  });
  await db.q(`UPDATE pages SET h1='Upcoming German Language Course Batches', h1_accent='in Delhi',
    intro='Start learning German with Max Mueller Institute. Explore upcoming German language batches from A1 to C2, with flexible online and classroom learning options.'
    WHERE route='german-course-batches' OR slug='german-course-batches'`);
  // "enrol" → "enroll" in saved content
  const sp = [['\\menrolment\\M', 'enrollment'], ['\\mEnrolment\\M', 'Enrollment'], ['\\menrol\\M', 'enroll'], ['\\mEnrol\\M', 'Enroll']];
  for (const [re, to] of sp) {
    await db.q('UPDATE settings SET value=regexp_replace(value::text, $1, $2, \'g\')::jsonb WHERE value::text ~ $1', [re, to]);
    for (const col of ['h1', 'h1_accent', 'intro', 'body_html', 'meta_title', 'meta_desc']) await db.q(`UPDATE pages SET ${col}=regexp_replace(${col}, $1, $2, 'g') WHERE ${col} ~ $1`, [re, to]);
    for (const col of ['short_desc', 'hero_intro', 'body_html', 'study_material', 'meta_title', 'meta_desc']) await db.q(`UPDATE courses SET ${col}=regexp_replace(${col}, $1, $2, 'g') WHERE ${col} ~ $1`, [re, to]);
    for (const col of ['faqs', 'objectives', 'audience']) await db.q(`UPDATE courses SET ${col}=regexp_replace(${col}::text, $1, $2, 'g')::jsonb WHERE ${col}::text ~ $1`, [re, to]);
    for (const col of ['title', 'excerpt', 'body_html']) await db.q(`UPDATE posts SET ${col}=regexp_replace(${col}, $1, $2, 'g') WHERE ${col} ~ $1`, [re, to]);
  }
  // old-site URLs that were hacked/spam-indexed → real pages (301), so Google drops the spam versions
  for (const [from, to] of [['/online', '/online-german-classes'], ['/contact_us', '/contact'], ['/contactus', '/contact']]) {
    await db.q('INSERT INTO redirects(from_path, to_path, code) VALUES($1,$2,301) ON CONFLICT (from_path) DO UPDATE SET to_path=EXCLUDED.to_path, code=301', [from, to]);
  }
}


// Student Registration & Admission page (client handover PDF, Dec 2026)
async function regPage2026() {
  await db.q(`UPDATE pages SET title='Student Registration', h1='German Language Course', h1_accent='Registration', intro=$1,
    meta_title=$2, meta_desc=$3, meta_keywords=$4, updated_at=now() WHERE slug='registration'`, [
    'Register for German A1–C2 courses at Max Mueller Institute. Choose online or classroom learning, your preferred batch and course package — you get a registration number instantly.',
    'German Language Course Registration in Delhi | Max Mueller Institute',
    'Register for German A1–C2 courses at Max Mueller Institute. Choose online or classroom learning, your preferred batch and course package.',
    'German Language Course Registration, German course registration Delhi, German classes admission Delhi, register for German classes',
  ]);
  const { DEFAULT_PACKAGES } = await import('./reg-shared.js');
  const g = await db.getSetting('general');
  if (!Array.isArray(g.reg_packages) || !g.reg_packages.length) {
    await db.setSetting('general', { ...g, reg_packages: DEFAULT_PACKAGES.map((x) => ({ name: x.name, fee: String(x.fee) })), admissions_email: g.admissions_email || g.email || 'info@maxmuellerinstitute.com' });
  }
}

// Client policy pages: Refund & Admission Cancellation Policy, Disclaimer (content is overwritten on purpose)
async function legalPages2026() {
  const { LEGAL_PAGES } = await import('./legal-content.js');
  for (const x of LEGAL_PAGES) {
    await db.q(`INSERT INTO pages(slug, core, title, h1, h1_accent, intro, body_html, meta_title, meta_desc, menu_group, sort, published)
      VALUES($1,false,$2,$3,$4,$5,$6,$7,$8,'legal',$9,true)
      ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, h1=EXCLUDED.h1, h1_accent=EXCLUDED.h1_accent, intro=EXCLUDED.intro,
        body_html=EXCLUDED.body_html, meta_title=EXCLUDED.meta_title, meta_desc=EXCLUDED.meta_desc, menu_group='legal', published=true, updated_at=now()`,
    [x.slug, x.title, x.h1, x.h1_accent || null, x.intro, x.body, x.meta_title, x.meta_desc, x.sort]);
  }
  const g = await db.getSetting('general');
  if (!g.admission_policy_url) await db.setSetting('general', { ...g, admission_policy_url: '/refund-and-cancellation-policy' });
}

// Certificates: one standard term "Course Completion Certificate" + the same FAQ on every course page (Dec 2026)
export const CERT_FAQ = {
  q: 'Will I receive a certificate after completing the German language course?',
  a: 'Yes. Students who successfully complete their German language course and fulfil the institute’s attendance and assessment requirements will receive a Course Completion Certificate issued by Max Mueller Institute.',
};
const CERT_FIXES = [
  [/Certified course completion from Max Mueller Institute/gi, 'Course Completion Certificate from Max Mueller Institute'],
  [/Certified completion from Max Mueller Institute/gi, 'Course Completion Certificate from Max Mueller Institute'],
  [/Completion certificate for every course/gi, 'Course Completion Certificate on successful completion'],
  [/Yes, a completion certificate is awarded on every course completion\./gi, CERT_FAQ.a],
  [/Our team can guide you on certification and next steps\./gi, 'Our team can guide you on German language exams and next steps.'],
  [/Having a certification from a recognized institution like the Max Mueller Institute, known for its German language classes,/gi, 'Completing a structured German course and holding a recognised German language qualification'],
  [/achieve the required proficiency and gain CEFR certification\./gi, 'achieve the required proficiency and are prepared for CEFR-level German exams.'],
  [/They offer certified online assessments, mock tests/gi, 'They offer online assessments, mock tests'],
];
const certFix = (v) => { let s = String(v ?? ''); for (const [re, to] of CERT_FIXES) s = s.replace(re, to); return s; };

async function certificates2026() {
  // Courses: text + JSON columns, then the FAQ
  const courses = await db.all('SELECT * FROM courses');
  for (const c of courses) {
    const upd = {};
    for (const k of ['short_desc', 'hero_intro', 'study_material', 'body_html', 'meta_desc', 'tag']) if (c[k] && certFix(c[k]) !== c[k]) upd[k] = certFix(c[k]);
    for (const k of ['objectives', 'audience', 'learn']) if (c[k] != null) { const j = JSON.stringify(c[k]); const f = certFix(j); if (f !== j) upd[k] = f; }
    let faqs = Array.isArray(c.faqs) ? c.faqs.map((x) => ({ ...x, q: certFix(x.q), a: certFix(x.a) })) : [];
    const i = faqs.findIndex((x) => /certif/i.test(x.q || ''));
    if (i >= 0) faqs[i] = { ...faqs[i], ...CERT_FAQ };
    else faqs.push({ ...CERT_FAQ });
    upd.faqs = JSON.stringify(faqs);
    const keys = Object.keys(upd);
    await db.q(`UPDATE courses SET ${keys.map((k, n) => `${k}=$${n + 2}`).join(', ')}, updated_at=now() WHERE id=$1`, [c.id, ...keys.map((k) => upd[k])]);
  }
  // Settings, pages, blog posts
  for (const { key, value } of await db.all('SELECT key, value FROM settings')) {
    const j = JSON.stringify(value); const f = certFix(j);
    if (f !== j) await db.q('UPDATE settings SET value=$2 WHERE key=$1', [key, f]);
  }
  for (const t of ['pages', 'posts']) {
    const cols = t === 'posts' ? ['body_html', 'excerpt', 'meta_desc'] : ['body_html', 'intro', 'meta_desc'];
    for (const r of await db.all(`SELECT id, ${cols.join(',')} FROM ${t}`)) {
      const upd = cols.filter((k) => r[k] && certFix(r[k]) !== r[k]);
      if (upd.length) await db.q(`UPDATE ${t} SET ${upd.map((k, n) => `${k}=$${n + 2}`).join(', ')} WHERE id=$1`, [r.id, ...upd.map((k) => certFix(r[k]))]);
    }
  }
}

// Online fee payment → Razorpay (replaces the old PayU link)
async function razorpay2026() {
  const g = await db.getSetting('general');
  await db.setSetting('general', { ...g, payment_link: 'https://razorpay.me/@maxmuellerinstitute' });
}

// One-time admin access reset (Dec 2026): admin@maxmuellerinstitute.com gets a new password (only the bcrypt hash is stored here).
// Change it after logging in: Admin → My account.
async function adminReset2026() {
  const email = 'admin@maxmuellerinstitute.com';
  const hash = '$2b$10$c2kEx1TlN/ZY35V...kTGuNfc7JXuqPspVq4RaiEEv.V3M2cZnXVW';
  const u = await db.one('SELECT id FROM users WHERE lower(email)=$1', [email]);
  if (u) await db.q('UPDATE users SET password_hash=$2 WHERE id=$1', [u.id, hash]);
  else await db.q('INSERT INTO users(email,name,password_hash) VALUES($1,$2,$3)', [email, 'Admin', hash]);
}

const STEPS = [['2026-11-keywords-registration', kwRegistration], ['2026-11-enroll-now', enrollPage], ['2026-11-legacy-redirects', legacyRedirects], ['2026-12-feedback', dec2026], ['2026-12-registration', regPage2026], ['2026-12-legal-pages', legalPages2026], ['2026-12-certificates', certificates2026], ['2026-12-razorpay', razorpay2026], ['2026-12-admin-reset', adminReset2026]];

export async function runMigrations2() {
  for (const t of ['pages', 'courses', 'posts']) {
    try { await db.q(`ALTER TABLE ${t} ADD COLUMN IF NOT EXISTS meta_keywords TEXT, ADD COLUMN IF NOT EXISTS schema_json TEXT`); }
    catch (e) { console.log('[migrate] alter', t, e.message); }
  }
  // core pages remember their fixed route, so their URL (slug) can be changed in Admin
  try {
    await db.q('ALTER TABLE pages ADD COLUMN IF NOT EXISTS route TEXT');
    await db.q('UPDATE pages SET route=slug WHERE core AND route IS NULL');
  } catch (e) { console.log('[migrate] route', e.message); }
  const done = new Set((await db.getSetting('migrations', { done: [] })).done || []);
  for (const [id, fn] of STEPS) {
    if (done.has(id)) continue;
    try { await fn(); done.add(id); await db.setSetting('migrations', { done: [...done] }); console.log('[migrate] applied', id); }
    catch (e) { console.log('[migrate] FAILED', id, e.message); }
  }
}
