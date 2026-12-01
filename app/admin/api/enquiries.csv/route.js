import * as db from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(req) {
  if (!(await getSession())) return new Response('Unauthorized', { status: 401 });
  const u = new URL(req.url);
  const st = u.searchParams.get('status') || '';
  const qs = (u.searchParams.get('q') || '').trim();
  const where = []; const params = [];
  if (st) { params.push(st); where.push(`status=$${params.length}`); }
  if (qs) { params.push(`%${qs}%`); where.push(`(name ILIKE $${params.length} OR mobile ILIKE $${params.length} OR email ILIKE $${params.length} OR course ILIKE $${params.length})`); }
  const rows = await db.all(`SELECT * FROM enquiries ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC`, params);
  const cols = ['created_at', 'type', 'name', 'mobile', 'email', 'course', 'level', 'timing', 'mode', 'message', 'status', 'notes', 'page'];
  const csv = [cols.join(','), ...rows.map((x) => cols.map((c) => `"${String(x[c] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="enquiries.csv"' } });
}
