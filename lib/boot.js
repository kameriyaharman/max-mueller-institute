import * as db from './db.js';
import { seed, ensureAdmin } from './seed.js';
import { runImport } from './importer.js';
import { runMigrations } from './migrations.js';
import { runMigrations2 } from './migrations2.js';

export async function boot() {
  for (let i = 0; i < 10; i++) {
    try { await db.migrate(); break; } catch (e) {
      console.log('DB not ready, retrying…', e.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  const fresh = await seed();
  await ensureAdmin();
  await runMigrations();
  await runMigrations2();
  if ((fresh || process.env.AUTO_IMPORT === 'always') && process.env.AUTO_IMPORT !== 'off') setTimeout(runImport, 3000);
  console.log('[boot] ready');
}
