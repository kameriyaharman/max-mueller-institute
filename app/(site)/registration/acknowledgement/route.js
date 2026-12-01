import * as db from '@/lib/db';
import { getGeneral } from '@/lib/data';
import { acknowledgementPdf } from '@/lib/registration';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const t = new URL(req.url).searchParams.get('t') || '';
  if (!/^[a-f0-9]{36}$/.test(t)) return new Response('Not found', { status: 404 });
  const r = await db.one('SELECT * FROM registrations WHERE token=$1', [t]);
  if (!r) return new Response('Not found', { status: 404 });
  const bytes = await acknowledgementPdf(r, await getGeneral());
  return new Response(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${r.reg_no}-acknowledgement.pdf"`,
      'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex',
    },
  });
}
