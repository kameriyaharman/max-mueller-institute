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

const STEPS = [['2026-11-keywords-registration', kwRegistration], ['2026-11-enroll-now', enrollPage], ['2026-11-legacy-redirects', legacyRedirects]];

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
