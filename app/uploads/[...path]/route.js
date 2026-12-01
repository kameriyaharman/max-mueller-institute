import fs from 'fs';
import path from 'path';
import { UPLOAD_DIR } from '@/lib/importer';

const TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', pdf: 'application/pdf', ico: 'image/x-icon' };

export async function GET(req, { params }) {
  const { path: parts } = await params;
  const root = path.resolve(UPLOAD_DIR);
  const file = path.resolve(root, ...parts);
  if (!file.startsWith(root + path.sep)) return new Response('Not found', { status: 404 });
  try {
    const buf = await fs.promises.readFile(file);
    const ext = path.extname(file).slice(1).toLowerCase();
    return new Response(buf, {
      headers: {
        'Content-Type': TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=2592000, immutable',
        'X-Content-Type-Options': 'nosniff',
        ...(ext === 'svg' ? { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } : {}),
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
