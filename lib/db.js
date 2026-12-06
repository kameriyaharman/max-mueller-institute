import pg from 'pg';
const { Pool, types } = pg;
types.setTypeParser(1082, (v) => v); // DATE as 'YYYY-MM-DD' (no timezone shift)

const connectionString = process.env.DATABASE_URL || 'postgres://mmi:mmi@localhost:5432/mmi';
const g = globalThis;
const pool = g.__mmiPool || new Pool({
  connectionString,
  ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 10,
});
g.__mmiPool = pool;

const q = (text, params) => pool.query(text, params);
const one = async (text, params) => (await pool.query(text, params)).rows[0] || null;
const all = async (text, params) => (await pool.query(text, params)).rows;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value JSONB NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT, password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS trainers (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, role TEXT DEFAULT 'German Trainer', photo TEXT,
  experience TEXT, qualification TEXT, specialization TEXT, bio TEXT,
  sort INT DEFAULT 0, published BOOLEAN DEFAULT true);
CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, code TEXT NOT NULL, name TEXT NOT NULL,
  tag TEXT, short_desc TEXT, duration TEXT, mode TEXT DEFAULT 'Online · Offline',
  fee INT, fee_text TEXT, next_batch_text TEXT, image TEXT, hero_intro TEXT,
  objectives JSONB DEFAULT '[]', audience JSONB DEFAULT '[]', learn JSONB DEFAULT '[]',
  study_material TEXT, trainer_id INT REFERENCES trainers(id) ON DELETE SET NULL,
  faqs JSONB DEFAULT '[]', body_html TEXT, next_course_id INT,
  sort INT DEFAULT 0, published BOOLEAN DEFAULT true, meta_title TEXT, meta_desc TEXT,
  updated_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS batches (
  id SERIAL PRIMARY KEY, course_id INT REFERENCES courses(id) ON DELETE CASCADE,
  label TEXT, start_date DATE, days TEXT, timing TEXT, mode TEXT DEFAULT 'Online',
  availability TEXT DEFAULT 'open', published BOOLEAN DEFAULT true, sort INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, meta TEXT, quote TEXT NOT NULL, full_text TEXT,
  rating INT DEFAULT 5, course_id INT REFERENCES courses(id) ON DELETE SET NULL,
  show_home BOOLEAN DEFAULT true, sort INT DEFAULT 0, published BOOLEAN DEFAULT true);
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, category TEXT,
  excerpt TEXT, image TEXT, body_html TEXT, published BOOLEAN DEFAULT true,
  published_at TIMESTAMPTZ DEFAULT now(), meta_title TEXT, meta_desc TEXT, old_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS pages (
  id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, core BOOLEAN DEFAULT false,
  title TEXT NOT NULL, h1 TEXT, h1_accent TEXT, intro TEXT, body_html TEXT, image TEXT,
  meta_title TEXT, meta_desc TEXT, og_image TEXT, menu_group TEXT,
  sort INT DEFAULT 0, published BOOLEAN DEFAULT true, updated_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS enquiries (
  id SERIAL PRIMARY KEY, created_at TIMESTAMPTZ DEFAULT now(), type TEXT, name TEXT, mobile TEXT,
  email TEXT, course TEXT, level TEXT, timing TEXT, mode TEXT, message TEXT, page TEXT,
  status TEXT DEFAULT 'new', notes TEXT);
CREATE TABLE IF NOT EXISTS media (
  id SERIAL PRIMARY KEY, url TEXT NOT NULL, filename TEXT, size INT, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS redirects (
  id SERIAL PRIMARY KEY, from_path TEXT UNIQUE NOT NULL, to_path TEXT NOT NULL, code INT DEFAULT 301);
CREATE TABLE IF NOT EXISTS "session" (
  "sid" varchar NOT NULL COLLATE "default" PRIMARY KEY, "sess" json NOT NULL, "expire" timestamp(6) NOT NULL);
CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");
CREATE TABLE IF NOT EXISTS reg_counters (year INT PRIMARY KEY, n INT NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS registrations (
  id SERIAL PRIMARY KEY, reg_no TEXT UNIQUE NOT NULL, token TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now(),
  name TEXT NOT NULL, mobile TEXT, whatsapp TEXT, email TEXT, course TEXT, fee INT,
  mode TEXT, batch_type TEXT, data JSONB NOT NULL DEFAULT '{}',
  reg_status TEXT DEFAULT 'Submitted', admission_status TEXT DEFAULT 'Pending',
  payment_status TEXT DEFAULT 'Pending', amount_received INT DEFAULT 0, notes TEXT);
CREATE INDEX IF NOT EXISTS registrations_created ON registrations(created_at DESC);
CREATE TABLE IF NOT EXISTS mail_log (id SERIAL PRIMARY KEY, created_at TIMESTAMPTZ DEFAULT now(), kind TEXT, recipients TEXT, subject TEXT, provider TEXT, ok BOOLEAN, error TEXT);
`;

async function migrate() {
  await pool.query(SCHEMA);
}

async function getSetting(key, fallback = {}) {
  const r = await one('SELECT value FROM settings WHERE key=$1', [key]);
  return r ? r.value : fallback;
}
async function setSetting(key, value) {
  await q(`INSERT INTO settings(key,value) VALUES($1,$2)
           ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value`, [key, JSON.stringify(value)]);
}

export { pool, q, one, all, migrate, getSetting, setSetting };
export default { pool, q, one, all, migrate, getSetting, setSetting };
