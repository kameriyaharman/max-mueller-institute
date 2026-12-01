import { cache } from 'react';
import * as db from './db.js';

export const getGeneral = cache(() => db.getSetting('general'));
export const getSetting = cache((k) => db.getSetting(k));
export const getCourses = cache(() => db.all('SELECT * FROM courses WHERE published ORDER BY sort, id'));
export const getMenuPages = cache(() => db.all('SELECT slug, title, menu_group FROM pages WHERE NOT core AND published ORDER BY sort, id'));
// Core pages are looked up by their fixed route key, so they keep working after their URL (slug) is changed in Admin
export const getPage = cache(async (slug) => {
  try {
    return await db.one('SELECT * FROM pages WHERE route=$1 OR slug=$1 ORDER BY (route=$1) DESC LIMIT 1', [slug]);
  } catch {
    return db.one('SELECT * FROM pages WHERE slug=$1', [slug]);
  }
});

export async function coursesWithNextBatch() {
  const [courses, rows] = await Promise.all([
    getCourses(),
    db.all('SELECT course_id, min(start_date) d FROM batches WHERE published AND start_date >= CURRENT_DATE GROUP BY course_id'),
  ]);
  const map = Object.fromEntries(rows.map((x) => [x.course_id, x.d]));
  return courses.map((c) => ({ ...c, next_batch: map[c.id] || null }));
}

export function upcomingBatches(where = '', params = []) {
  return db.all(`
    SELECT b.*, c.name course_name, c.code, c.slug course_slug, c.fee, c.fee_text, c.duration
    FROM batches b JOIN courses c ON c.id=b.course_id
    WHERE b.published AND c.published AND (b.start_date IS NULL OR b.start_date >= CURRENT_DATE - 1) ${where}
    ORDER BY b.start_date NULLS LAST, b.sort`, params);
}

export function getReviews(where = '', params = []) {
  return db.all(`SELECT r.*, c.name course_name FROM reviews r LEFT JOIN courses c ON c.id=r.course_id WHERE r.published ${where} ORDER BY r.sort, r.id`, params);
}

export function latestPosts(limit = 3) {
  return db.all('SELECT slug,title,category,image,excerpt,published_at FROM posts WHERE published ORDER BY published_at DESC LIMIT $1', [limit]);
}
