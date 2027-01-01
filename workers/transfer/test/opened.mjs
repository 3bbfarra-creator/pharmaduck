// The site as it would be published (no VITE_TEST_SITE), built here and opened in a browser on a phone and a computer, with a server that says Quack is closed, then open to everyone (after the egg's hour).
// It asks Quack nothing. One line of exam.run: test/opened.mjs
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), D = path.join(ROOT, 'dist/apps/web'), API = 'https://api.test';
const env = { ...process.env, NODE_ENV: 'production', VITE_TRANSFER_URL: API }; delete env.VITE_TEST_SITE;
execFileSync('npm', ['run', 'build', '--prefix', 'apps/web'], { cwd: ROOT, env, stdio: 'ignore' });
const T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
http.createServer((q, r) => { let f = path.join(D, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(D) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = D + '/index.html'; r.setHeader('content-type', T[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f)); }).listen(4199);
const b = await createRequire(import.meta.url)('playwright').chromium.launch(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
for (const [w, h, door, at] of [[390, 800, 'dev'], [1280, 800, 'dev'], [390, 800, 'dev', 1], [390, 800, 'all', 1]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' })).newPage(), er = [], asked = new Set();
  console.log(`OPENED == ${w} door ${door}${at ? ' after 6 PM' : ''}`);
  if (at) await p.clock.install({ time: new Date('2027-01-01T18:05:00+02:00') });
  p.on('pageerror', (e) => er.push(String(e).slice(0, 160)));
  await p.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host === 'localhost:4199') return r.continue(); if (u.origin === API) { asked.add(u.pathname); const shut = /^\/duck\//.test(u.pathname) && u.pathname !== '/duck/open'; return r.fulfill({ status: r.request().method() === 'OPTIONS' ? 204 : shut ? 403 : 200, headers: H, contentType: 'application/json', body: shut ? '{"error":"closed"}' : u.pathname === '/duck/open' ? JSON.stringify({ open: door !== 'dev', to: door, n: 0 }) : '{}' }); } return r.abort(); });
  for (const u of ['/', '/ask-duck', '/challenges', '/challenge', '/tools']) {
    await p.goto('http://localhost:4199' + u, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500);
    const t = await p.evaluate(() => document.body.innerText);
    console.log(`OPENED ${w} ${u} ${t.length} chars${/نسخة تجريبية/.test(t) ? ' TEST-TAG' : ''} | box ${await p.locator('.pd-dkc-box textarea').count()} | button ${await p.locator('.pd-dk-fab').count()} | at ${new URL(p.url()).pathname} | egg ${(await p.locator('.pd-egg .eg-say').allInnerTexts()).join('').replace(/\n+/g, ' / ').slice(0, 120)} | ${(t.match(/[^\n]*(?:كواك|Quack|اسأل البطة)[^\n]*/gi) || []).slice(0, 6).join(' ¦ ').slice(0, 260)}`);
    if (w === 390 && at && u !== '/challenge' && u !== '/tools') console.log(`SHOT ${u} ${(await p.screenshot({ type: 'jpeg', quality: 35 })).toString('base64')}`);
  }
  console.log(`OPENED ${w} errors ${JSON.stringify([...new Set(er)])} asked ${[...asked].join(' ')}`);
}
process.exit();
