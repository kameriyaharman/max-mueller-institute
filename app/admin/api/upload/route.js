import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import * as db from '@/lib/db';
import { getSession } from '@/lib/auth';
import { UPLOAD_DIR } from '@/lib/importer';
import { slugify } from '@/lib/util';

const OK = /^(image\/(png|jpe?g|gif|webp|svg\+xml|x-icon|vnd\.microsoft\.icon)|application\/pdf)$/;

export async function POST(req) {
  if (!(await getSession())) return Response.json({ error: 'Not logged in' }, { status: 401 });
  const fd = await req.formData();
  const file = fd.get('file');
  if (!file || typeof file === 'string') return Response.json({ error: 'No file' }, { status: 400 });
  if (!OK.test(file.type)) return Response.json({ error: 'Only images (png, jpg, webp, gif, svg) or PDF' }, { status: 400 });
  if (file.size > 8 * 1024 * 1024) return Response.json({ error: 'Max 8 MB' }, { status: 400 });
  const month = new Date().toISOString().slice(0, 7);
  const dir = path.join(UPLOAD_DIR, month);
  fs.mkdirSync(dir, { recursive: true });
  const ext = path.extname(file.name).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.bin';
  const name = `${slugify(path.basename(file.name, path.extname(file.name))).slice(0, 50) || 'file'}-${crypto.randomBytes(3).toString('hex')}${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(dir, name), buf);
  const url = `/uploads/${month}/${name}`;
  await db.q('INSERT INTO media(url, filename, size) VALUES($1,$2,$3)', [url, file.name, buf.length]);
  return Response.json({ url });
}
