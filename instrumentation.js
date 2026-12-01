export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  if (process.env.SKIP_BOOT === '1') return;
  const { boot } = await import('./lib/boot.js');
  await boot();
}
