import * as db from '@/lib/db';
import { getSession } from '@/lib/auth';
import { regWhere } from '@/lib/reg-admin';
import { SECTIONS } from '@/lib/registration';

export async function GET(req) {
  if (!(await getSession())) return new Response('Unauthorized', { status: 401 });
  const sp = Object.fromEntries(new URL(req.url).searchParams.entries());
  const { sql, params } = regWhere(sp);
  const rows = await db.all(`SELECT * FROM registrations ${sql} ORDER BY created_at DESC`, params);
  const dataCols = SECTIONS.flatMap(([, f]) => f).filter(([k]) => k !== 'fee');
  const head = ['Reg. no', 'Submitted', ...dataCols.map(([, l]) => l), 'Fee', 'Registration status', 'Admission status', 'Payment status', 'Amount received', 'Balance', 'Notes'];
  const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = rows.map((r) => [
    r.reg_no, new Date(r.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }), ...dataCols.map(([k]) => r.data?.[k]),
    r.fee, r.reg_status, r.admission_status, r.payment_status, r.amount_received, (r.fee || 0) - (r.amount_received || 0), r.notes,
  ].map(cell).join(','));
  return new Response('﻿' + [head.map(cell).join(','), ...lines].join('\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="registrations.csv"', 'Cache-Control': 'no-store' },
  });
}
