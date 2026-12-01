// Max Mueller Institute — Next.js website, Railway bootstrap.
// App source lives (brotli + base64) in N_PAYLOAD_* variables (+ optional N_PATCH_* / N_PATCHB_* / N_PATCHC_* updates). This file unpacks it,
// builds it once per version (cached on the /data volume) and runs `next start`.
import "next@16";
import "react@19";
import "react-dom@19";
import "pg@8";
import "bcryptjs@3";
import "jose@6";
import "sanitize-html@2";
import "cheerio@1";
import "lucide-react@0";
import { brotliDecompressSync } from "node:zlib";
import { mkdirSync, writeFileSync, existsSync, symlinkSync, rmSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { createHash } from "node:crypto";

const PORT = Number(process.env.PORT || 8080);
let ver = (process.env.NEXT_APP_VERSION || "dev") + "-r1";
const n = Number(process.env.N_CHUNKS || 0);
const hashes = (process.env.N_HASHES || "").split(",");
let b64 = "";
const bad: number[] = [];
for (let i = 0; i < n; i++) {
  const c = (process.env["N_PAYLOAD_" + i] || "").trim();
  const h = createHash("md5").update(c).digest("hex").slice(0, 6);
  if (h !== hashes[i]) { bad.push(i); console.log(`[boot] chunk ${i} bad: len=${c.length} hash=${h} tail=${c.slice(-24)}`); }
  b64 += c;
}

// Holding page while building / if payload is incomplete
let holder = Bun.serve({
  port: PORT,
  fetch: () => new Response("<!doctype html><meta http-equiv=refresh content=10><body style='font-family:sans-serif;display:grid;place-items:center;height:100vh;background:#0a1330;color:#fff'><p>Max Mueller Institute — website is updating, please refresh in a moment…</p>", { status: 503, headers: { "content-type": "text/html" } }),
});
if (!n || bad.length) {
  console.log("[boot] payload incomplete, bad chunks:", bad.join(",") || "none set");
  await new Promise(() => {});
}

const files: Record<string, string> = JSON.parse(brotliDecompressSync(Buffer.from(b64, "base64")).toString("utf8"));
// files missing from the packed payload
files["app/uploads/[...path]/route.js"] ??= "import fs from 'fs';\nimport path from 'path';\nimport { UPLOAD_DIR } from '@/lib/importer';\n\nconst TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', pdf: 'application/pdf', ico: 'image/x-icon' };\n\nexport async function GET(req, { params }) {\n  const { path: parts } = await params;\n  const root = path.resolve(UPLOAD_DIR);\n  const file = path.resolve(root, ...parts);\n  if (!file.startsWith(root + path.sep)) return new Response('Not found', { status: 404 });\n  try {\n    const buf = await fs.promises.readFile(file);\n    const ext = path.extname(file).slice(1).toLowerCase();\n    return new Response(buf, {\n      headers: {\n        'Content-Type': TYPES[ext] || 'application/octet-stream',\n        'Cache-Control': 'public, max-age=2592000, immutable',\n        'X-Content-Type-Options': 'nosniff',\n        ...(ext === 'svg' ? { 'Content-Security-Policy': \"default-src 'none'; style-src 'unsafe-inline'\" } : {}),\n      },\n    });\n  } catch {\n    return new Response('Not found', { status: 404 });\n  }\n}\n";
// incremental code patches on top of the base payload, applied in order:
// <P>_0..n (chunks), <P>_CHUNKS, <P>_HASH for P in N_PATCH, N_PATCHB, N_PATCHC — {"path": content, "+path": appended text}
for (const P of ["N_PATCH", "N_PATCHB", "N_PATCHC"]) {
  const pn = Number(process.env[P + "_CHUNKS"] || 0);
  if (!pn) continue;
  let pb = "";
  const parts: string[] = [];
  for (let i = 0; i < pn; i++) { const c = (process.env[P + "_" + i] || "").trim(); parts.push(`${i}:${c.length}:${createHash("md5").update(c).digest("hex").slice(0, 6)}`); pb += c; }
  const ph = createHash("md5").update(pb).digest("hex").slice(0, 8);
  if (ph !== process.env[P + "_HASH"]) { console.log(`[boot] ${P} hash mismatch (${ph}) chunks ${parts.join(" ")} — skipped`); continue; }
  const patch: Record<string, string> = JSON.parse(brotliDecompressSync(Buffer.from(pb, "base64")).toString("utf8"));
  for (const [k, c] of Object.entries(patch)) {
    if (k.startsWith("+")) files[k.slice(1)] = (files[k.slice(1)] || "") + c; else files[k] = c;
  }
  ver += "-p" + ph;
  console.log(`[boot] ${P} ${ph} applied (${Object.keys(patch).length} files)`);
}
// source inspection via logs: DUMP_FILES=LIST prints paths+sizes; otherwise comma list of paths (trailing * = prefix)
const want = (process.env.DUMP_FILES || "").split(",").map((s) => s.trim()).filter(Boolean);
if (want[0] === "LIST") for (const [k, c] of Object.entries(files)) console.log(`[list] ${k} ${c.length}`);
else for (const [k, c] of Object.entries(files)) {
  if (!want.some((w) => (w.endsWith("*") ? k.startsWith(w.slice(0, -1)) : k === w))) continue;
  const L = 1800, N = Math.ceil(c.length / L);
  for (let i = 0; i < N; i++) console.log(`[f] ${k} ${i}/${N} ${JSON.stringify(c.slice(i * L, (i + 1) * L))}`);
}
const root = existsSync("/data") ? "/data/site" : join(import.meta.dir, "site");
let dir = join(root, ver);
const nm = join(import.meta.dir, "node_modules");

if (!existsSync(join(dir, ".next", "BUILD_ID"))) {
  rmSync(dir, { recursive: true, force: true });
  for (const [rel, content] of Object.entries(files)) {
    const p = join(dir, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  }
  console.log(`[boot] unpacked ${Object.keys(files).length} files (v${ver}), building…`);
}
if (!existsSync(join(dir, "node_modules"))) symlinkSync(nm, join(dir, "node_modules"), "dir");

const nextBin = join(nm, "next", "dist", "bin", "next");
if (!existsSync(join(dir, ".next", "BUILD_ID"))) {
  const b = Bun.spawnSync([process.execPath, "--bun", nextBin, "build", "--webpack"], { cwd: dir, env: { ...process.env, SKIP_BOOT: "1", NEXT_TELEMETRY_DISABLED: "1" }, stdout: "inherit", stderr: "inherit" });
  if (b.exitCode !== 0) {
    // keep the site up: fall back to the last good build if there is one
    const prev = existsSync(root) ? readdirSync(root).map((d) => join(root, d)).find((d) => d !== dir && existsSync(join(d, ".next", "BUILD_ID"))) : null;
    if (!prev) { console.log("[boot] build failed"); await new Promise(() => {}); }
    console.log("[boot] build failed — serving previous build", prev);
    dir = prev!;
  } else {
    for (const d of readdirSync(root)) if (join(root, d) !== dir) rmSync(join(root, d), { recursive: true, force: true });
  }
}

holder.stop(true);
console.log("[boot] starting next on", PORT);
const p = Bun.spawn([process.execPath, "--bun", nextBin, "start", "-p", String(PORT)], { cwd: dir, env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }, stdout: "inherit", stderr: "inherit" });
const code = await p.exited;
console.log("[boot] next exited", code);
process.exit(code || 1);
