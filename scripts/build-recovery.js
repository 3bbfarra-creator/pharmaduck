/**
 * Recovery Checkpoint Builder
 * ----------------------------
 * Packages all project source code + assets into a single self-contained
 * HTML file (apps/web/public/recovery-checkpoint.html) that the user can
 * download and open later to recover the full build.
 *
 * The HTML embeds a base64-encoded tar.gz of the source tree and provides
 * a "Download archive" button plus a browsable file manifest.
 *
 * Run: node scripts/build-recovery.js
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT_HTML = path.join(ROOT, 'apps/web/public/recovery-checkpoint.html');

// Directories / files to include in the recovery archive.
const INCLUDE_PATHS = [
  'apps/web/src',
  'apps/web/public',
  'apps/web/plugins',
  'apps/web/tools',
  'apps/web/index.html',
  'apps/web/package.json',
  'apps/web/vite.config.js',
  'apps/web/tailwind.config.js',
  'apps/web/postcss.config.js',
  'apps/web/jsconfig.json',
  'apps/web/components.json',
  'apps/web/eslint.config.mjs',
  'apps/web/eslint.unicode-escapes-formatter.mjs',
  'apps/web/eslint.unicode-escapes-plugin.mjs',
  'apps/api/src',
  'apps/api/package.json',
  'apps/api/eslint.config.mjs',
  'apps/pocketbase/pb_hooks',
  'apps/pocketbase/pb_migrations',
  'apps/pocketbase/package.json',
  'apps/pocketbase/database-types.d.ts',
  'apps/pocketbase/.pocketbase-version',
  'apps/google-apps-script',
  'package.json',
  'bunfig.toml',
  'knip.json',
  '.nvmrc',
  '.version',
  'GAME_CODES_AND_ACHIEVEMENTS.md',
];

// Build the tar.gz archive of the included paths.
const archivePath = path.join(ROOT, '.recovery-archive.tar.gz');
const args = INCLUDE_PATHS.filter((p) => fs.existsSync(path.join(ROOT, p)));
console.log('Packaging', args.length, 'top-level paths...');
execSync(`tar -czf "${archivePath}" ${args.map((a) => `"${a}"`).join(' ')}`, {
  cwd: ROOT,
  stdio: 'pipe',
});

const archiveBuf = fs.readFileSync(archivePath);
const b64 = archiveBuf.toString('base64');
const sha256 = createHash('sha256').update(archiveBuf).digest('hex');
const sizeMB = (archiveBuf.length / (1024 * 1024)).toFixed(2);
console.log(`Archive: ${(archiveBuf.length / 1024).toFixed(1)} KB (${sizeMB} MB), sha256=${sha256.slice(0, 16)}…`);

// Build a manifest of included files (relative paths + sizes) for display.
const manifest = [];
for (const rel of INCLUDE_PATHS) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) continue;
  if (fs.statSync(abs).isDirectory()) {
    walk(abs, (f) => {
      const r = path.relative(ROOT, f);
      manifest.push({ path: r, size: fs.statSync(f).size });
    });
  } else {
    manifest.push({ path: rel, size: fs.statSync(abs).size });
  }
}
function walk(dir, cb) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, cb);
    else cb(full);
  }
}
manifest.sort((a, b) => a.path.localeCompare(b.path));

const now = new Date().toISOString();
const fileCount = manifest.length;
const totalBytes = manifest.reduce((s, m) => s + m.size, 0);

// Split base64 into chunks for embedding (keeps the HTML source readable-ish).
const chunkSize = 76;
let b64Chunked = '';
for (let i = 0; i < b64.length; i += chunkSize) {
  b64Chunked += b64.slice(i, i + chunkSize) + '\n';
}

const manifestJson = JSON.stringify(manifest, null, 0);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Recovery Checkpoint — University File Management System</title>
<style>
  :root { --bg:#0b0f1a; --card:#121826; --fg:#e8edf6; --muted:#8a96ab; --accent:#f5b301; --accent2:#3b82f6; --border:#1f2937; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:var(--bg); color:var(--fg); line-height:1.6; }
  .wrap { max-width: 920px; margin: 0 auto; padding: 32px 20px 80px; }
  header { text-align:center; margin-bottom: 28px; }
  h1 { font-size: 1.7rem; margin: 0 0 6px; }
  h1 .ac { color: var(--accent); }
  .sub { color: var(--muted); font-size: .92rem; }
  .card { background: var(--card); border:1px solid var(--border); border-radius: 14px; padding: 22px; margin-bottom: 18px; }
  .card h2 { margin: 0 0 12px; font-size: 1.1rem; color: var(--accent); }
  .grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(150px,1fr)); gap: 12px; }
  .stat { background: rgba(255,255,255,0.03); border:1px solid var(--border); border-radius:10px; padding:12px 14px; }
  .stat .k { color: var(--muted); font-size: .75rem; text-transform: uppercase; letter-spacing:.04em; }
  .stat .v { font-size: 1.15rem; font-weight:700; margin-top:2px; }
  .btn { display:inline-flex; align-items:center; gap:8px; background: var(--accent); color:#1a1300; border:none; border-radius:10px; padding: 12px 22px; font-size:1rem; font-weight:700; cursor:pointer; text-decoration:none; }
  .btn:hover { filter: brightness(1.08); }
  .btn.alt { background: var(--accent2); color:#fff; }
  .row { display:flex; gap:12px; flex-wrap:wrap; align-items:center; }
  .meta { color: var(--muted); font-size: .82rem; margin-top: 10px; word-break: break-all; }
  code { background: rgba(255,255,255,0.06); padding: 1px 6px; border-radius: 5px; font-size: .85em; }
  .search { width:100%; background: rgba(255,255,255,0.04); border:1px solid var(--border); color:var(--fg); border-radius:8px; padding:9px 12px; font-size:.9rem; margin-bottom:10px; }
  .files { max-height: 360px; overflow:auto; border:1px solid var(--border); border-radius:10px; }
  .files table { width:100%; border-collapse:collapse; font-size:.82rem; }
  .files td, .files th { padding:6px 10px; text-align:left; border-bottom:1px solid var(--border); }
  .files th { position:sticky; top:0; background:#0e1422; color:var(--muted); font-weight:600; }
  .files tr:hover td { background: rgba(255,255,255,0.03); }
  .path { font-family: ui-monospace, 'SF Mono', Menlo, monospace; color:#a9c7ff; word-break: break-all; }
  ol { margin: 8px 0 0; padding-left: 20px; }
  ol li { margin-bottom: 6px; }
  .badge { display:inline-block; background: rgba(59,130,246,0.15); color:#7db4ff; border:1px solid rgba(59,130,246,0.3); border-radius:6px; padding:1px 8px; font-size:.72rem; }
  footer { text-align:center; color:var(--muted); font-size:.8rem; margin-top:24px; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <h1>💾 <span class="ac">Recovery Checkpoint</span></h1>
    <p class="sub">University File Management System — full source code &amp; assets archive</p>
  </header>

  <div class="card">
    <h2>📦 Download the archive</h2>
    <p style="margin:0 0 14px; color:var(--muted); font-size:.9rem;">
      Click below to download a <code>.tar.gz</code> containing every source file, asset, migration, and config needed to restore this build. Extract it at the project root and run <code>bun install</code> then <code>npm run dev</code>.
    </p>
    <div class="row">
      <button class="btn" id="dl">⬇️ Download recovery archive (.tar.gz)</button>
      <button class="btn alt" id="copyB64">📋 Copy base64</button>
    </div>
    <div class="meta">
      <strong>Archive size:</strong> ${sizeMB} MB · <strong>SHA-256:</strong> <code>${sha256}</code><br/>
      <strong>Built:</strong> ${now}
    </div>
  </div>

  <div class="card">
    <h2>📊 Snapshot summary</h2>
    <div class="grid">
      <div class="stat"><div class="k">Files</div><div class="v">${fileCount}</div></div>
      <div class="stat"><div class="k">Uncompressed</div><div class="v">${(totalBytes/(1024*1024)).toFixed(2)} MB</div></div>
      <div class="stat"><div class="k">Compressed</div><div class="v">${sizeMB} MB</div></div>
      <div class="stat"><div class="k">Generated</div><div class="v">${now.slice(0,10)}</div></div>
    </div>
  </div>

  <div class="card">
    <h2>🗂️ Included files (${fileCount})</h2>
    <input class="search" id="q" placeholder="Filter files by path…" />
    <div class="files">
      <table>
        <thead><tr><th>Path</th><th style="width:90px;">Size</th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
    </div>
  </div>

  <div class="card">
    <h2>🛠️ How to restore</h2>
    <ol>
      <li>Download the <code>.tar.gz</code> archive above.</li>
      <li>Create an empty folder and extract the archive into it: <code>tar -xzf recovery-archive.tar.gz</code></li>
      <li>Install Node.js 24 and <a href="https://bun.sh" target="_blank" rel="noopener">bun</a>.</li>
      <li>Run <code>bun install</code> from the project root to restore dependencies (uses <code>bun.lock</code>).</li>
      <li>Run <code>npm run dev</code> to start the web app (port 3000), Express API (port 3001), and PocketBase (port 8090).</li>
      <li>For PocketBase, run <code>npm run dev --prefix apps/pocketbase</code> — migrations apply automatically.</li>
      <li>Google Apps Script files live in <code>apps/google-apps-script/</code> — paste them into your Apps Script project.</li>
    </ol>
    <p style="margin:14px 0 0; color:var(--muted); font-size:.85rem;">
      <span class="badge">Note</span> This archive contains <strong>source code only</strong>. It excludes <code>node_modules</code>, <code>.git</code>, PocketBase database files (<code>pb_data/*.db</code>), and build output. User data and saved game progress live in PocketBase / browser localStorage and are not part of this snapshot.
    </p>
  </div>

  <footer>Recovery checkpoint generated by <code>scripts/build-recovery.js</code> · ${now}</footer>
</div>

<script>
const B64 = ${JSON.stringify(b64Chunked)}.replace(/\\s+/g, '');
const MANIFEST = ${manifestJson};

// Render file rows
const rowsEl = document.getElementById('rows');
function render(filter) {
  const f = (filter || '').toLowerCase();
  rowsEl.innerHTML = MANIFEST
    .filter(m => !f || m.path.toLowerCase().includes(f))
    .map(m => '<tr><td class="path">' + esc(m.path) + '</td><td>' + fmtSize(m.size) + '</td></tr>')
    .join('');
}
function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function fmtSize(b){ if(b<1024) return b+' B'; if(b<1048576) return (b/1024).toFixed(1)+' KB'; return (b/1048576).toFixed(2)+' MB'; }
render('');
document.getElementById('q').addEventListener('input', e => render(e.target.value));

// Decode base64 -> binary
function b64ToBytes(b64) {
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// Download the tar.gz
document.getElementById('dl').addEventListener('click', () => {
  const bytes = b64ToBytes(B64);
  const blob = new Blob([bytes], { type: 'application/gzip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'recovery-archive.tar.gz';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
});

// Copy base64 to clipboard
document.getElementById('copyB64').addEventListener('click', async (e) => {
  try {
    await navigator.clipboard.writeText(B64);
    e.target.textContent = '✅ Copied!';
    setTimeout(() => { e.target.textContent = '📋 Copy base64'; }, 1800);
  } catch {
    e.target.textContent = '⚠️ Failed';
    setTimeout(() => { e.target.textContent = '📋 Copy base64'; }, 1800);
  }
});
</script>
</body>
</html>
`;

fs.writeFileSync(OUT_HTML, html, 'utf8');
fs.unlinkSync(archivePath);
console.log(`✓ Wrote ${OUT_HTML}`);
console.log(`  HTML size: ${(Buffer.byteLength(html) / (1024 * 1024)).toFixed(2)} MB`);
console.log(`  Files packaged: ${fileCount}`);
