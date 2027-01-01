// Quack's page on a bad line (owner's phone, 2027-01-01): the site built as it is published, with a server here that answers in place of the worker, so it asks Quack nothing.
// The sections' file stops halfway, the probe of the internet hangs, an answer never comes, another chat is opened meanwhile, and the site's files go away (a new version went up).
//   test/slow.mjs        this copy        test/slow.mjs old   the real site's (main), to see the fault
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), OLD = process.argv[2] === 'old', ROOT = OLD ? '/tmp/old-site' : HERE, [P, A] = OLD ? [4299, 4298] : [4199, 4198], TAG = OLD ? 'OLD' : 'NEW';
const sh = (c, a, o = {}) => execFileSync(c, a, { stdio: 'ignore', ...o });
if (OLD) {
  sh('git', ['fetch', '--depth=1', 'origin', 'main'], { cwd: HERE }); sh('git', ['worktree', 'add', '-f', '--detach', ROOT, 'FETCH_HEAD'], { cwd: HERE });
  for (const d of ['node_modules', 'apps/web/node_modules']) if (fs.existsSync(path.join(HERE, d))) fs.symlinkSync(path.join(HERE, d), path.join(ROOT, d));
}
const env = { ...process.env, NODE_ENV: 'production', VITE_TRANSFER_URL: `http://localhost:${A}` }; delete env.VITE_TEST_SITE;
sh('npm', ['run', 'build', '--prefix', 'apps/web'], { cwd: ROOT, env });
const D = path.join(ROOT, 'dist/apps/web'), T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const on = { index: 'stall', ping: 'stall', ask: 'ok', gone: 0, wait: 1500 }, hits = {};
http.createServer((q, r) => {
  const u = q.url.split('?')[0]; let f = path.join(D, decodeURIComponent(u));
  if (on.gone && /^\/(assets|duck)\//.test(u)) { r.statusCode = 404; r.end(); return; }
  if (q.method === 'HEAD' && /ping=/.test(q.url) && on.ping === 'stall') return;
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = D + '/index.html';
  r.setHeader('content-type', T[path.extname(f)] || 'application/octet-stream');
  const b = fs.readFileSync(f);
  if (u === '/duck/search.json') { hits.index = (hits.index || 0) + 1; r.setHeader('content-length', b.length); if (on.index === 'stall') { r.write(b.subarray(0, 60000)); return; } }
  r.end(b);
}).listen(P);
http.createServer((q, r) => {
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  if (q.method === 'OPTIONS') { r.writeHead(204, H); r.end(); return; }
  let s = ''; q.on('data', (d) => { s += d; }); q.on('end', () => {
    const u = q.url.split('?')[0], x = (() => { try { return JSON.parse(s || '{}'); } catch { return {}; } })(); hits[u] = (hits[u] || 0) + 1;
    const js = (o) => { r.writeHead(200, { ...H, 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
    if (u === '/duck/open') return js({ open: true, to: 'all' });
    if (u === '/duck/route') return js({ steps: [{ do: 'answer', topic: '', n: 0, study: 1 }], sure: 2 });
    if (u === '/duck/see') return js({ text: 'aspirin 81 mg', fig: 0 });
    if (u !== '/duck/ask') return js({});
    if (on.ask === 'hang') return undefined;
    hits.h = JSON.stringify((x.h || []).slice(-1)).slice(0, 160);
    const a = { a: `جواب عن: ${x.q} [1].`, by: 'kado', src: [{ n: 1, i: 'x', h: 'مصدر' }], chk: { v: 'site', lines: [], nums: [] } };
    if (!x.live) return setTimeout(js, on.wait, a);
    r.writeHead(200, { ...H, 'content-type': 'application/x-ndjson' }); r.flushHeaders();
    if (on.long) {
      const l = Array.from({ length: 24 }, (_, k) => `السطر رقم ${k + 1} من جواب طويل بيشرح كيف بيشتغل الدوا وشو بننتبه له مع المريض [1].\n`); let k = 0;
      const go = setInterval(() => { if (k < l.length) { r.write(JSON.stringify({ d: l[k] }) + '\n'); k += 1; } else { clearInterval(go); r.end(JSON.stringify({ s: 200, r: { ...a, a: l.join('') } }) + '\n'); } }, 250);
      return undefined;
    }
    const t = x.hb ? setInterval(() => r.write('{"hb":1}\n'), 8000) : 0;
    return setTimeout(() => { clearInterval(t); r.end(JSON.stringify({ s: 200, r: a }) + '\n'); }, on.wait);
  });
}).listen(A);
const b = await createRequire(import.meta.url)('playwright').chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage(), er = [];
p.on('pageerror', (e) => er.push(String(e).slice(0, 160)));
const box = '.pd-dkc-box textarea', list = () => p.locator('.pd-dkc-list').innerText().catch(() => ''), say = (...x) => console.log(`SLOW ${TAG}`, ...x);
let off = 0; const eye = setInterval(async () => { const t = await p.evaluate(() => document.body.innerText).catch(() => ''); if (/بدون إنترنت/.test(t)) off++; }, 1000);
const until = async (re, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (re.test(await list())) return `${((Date.now() - t) / 1000).toFixed(1)} s`; await p.waitForTimeout(200); } return `NOT in ${ms / 1000} s`; };
const ask = async (t) => { await p.fill(box, t); await p.click('.pd-dkc-send'); };
const chat = async (t) => { await p.locator('button:has(svg.lucide-ellipsis)').first().click(); await p.getByText('المحادثات', { exact: true }).first().click(); await p.waitForTimeout(700); const go = p.locator('.pd-dkc-hist-go', { hasText: t }).first(), dis = await go.isDisabled({ timeout: 3000 }).catch(() => 'none'); if (dis === false) await go.click(); await p.waitForTimeout(700); return dis; };
await p.goto(`http://localhost:${P}/ask-duck`, { waitUntil: 'domcontentloaded' }); await p.waitForSelector(box, { timeout: 30000 }); await p.waitForTimeout(1500);
await ask('كيف بيشتغل ibuprofen؟'); say('first question, the file stalled:', await until(/جواب عن/, 60000), '| «offline» shown', off, 's');
if (!OLD) {
  await ask('وكم جرعته؟'); say('second:', await until(/جواب عن: وكم/, 40000));
  await p.locator('button[aria-label="محادثة جديدة"]').first().click(); await p.waitForTimeout(500);
  on.wait = 20000; await ask('شو هو warfarin؟'); await p.waitForTimeout(2500);
  say('another chat while he answers: button disabled', await chat('ibuprofen'), '| shows', /جواب عن: كيف/.test(await list()), '| note', /بمحادثة تانية/.test(await list()), '| the other answer here', /warfarin/.test(await list()));
  console.log(`SHOT away ${(await p.screenshot({ type: 'jpeg', quality: 40 })).toString('base64')}`);
  await p.waitForTimeout(24000); say('after it came: here', /warfarin/.test(await list()), '| note', /بمحادثة تانية/.test(await list()));
  await chat('warfarin'); say('back in its own chat:', /جواب عن: شو هو warfarin/.test(await list()), '| here', /ibuprofen/.test(await list()));
  on.wait = 1500; on.ask = 'hang'; await ask('سؤال ما بيوصل جوابه'); say('an answer that never comes:', await until(/طوّل الرد/, 70000));
  console.log(`SHOT slow ${(await p.screenshot({ type: 'jpeg', quality: 40 })).toString('base64')}`);
  on.ask = 'ok'; await p.locator('button:has(svg.lucide-rotate-ccw)').last().click({ timeout: 5000 }).catch(() => say('no retry')); say('retry:', await until(/جواب عن: سؤال ما/, 30000));
  await p.setInputFiles('input[type=file]', { name: 'a.png', mimeType: 'image/png', buffer: await p.screenshot() }); await p.waitForTimeout(2500); await ask('شو هاد الدوا؟'); say('a picture:', await until(/جواب عن: شو هاد/, 40000));
  // his next two asks: «جاوب عالسؤال اللي قبل» after one that hung, and the page that stays at the question while Quack goes down with the answer
  on.ask = 'hang'; await ask('True or false: ciprofloxacin is a cephalosporin'); await p.waitForTimeout(3000); await p.locator('.pd-dkd-stop').click(); await p.waitForTimeout(800); on.ask = 'ok';
  await ask('جاوب عالسؤال اللي قبل'); say('answer the one before:', await until(/جواب عن: True or false/, 30000), '| sent before it', hits.h);
  on.long = 1; await ask('اشرحلي بالتفصيل'); const at = async () => p.evaluate(() => { const q = [...document.querySelectorAll('.pd-dkc-list>.pd-dkc-me')].pop().getBoundingClientRect(), d = [...document.querySelectorAll('.pd-dkc-list .pd-qwalk, .pd-dkc-low')].pop(); return [Math.round(scrollY), Math.round(q.top), d ? Math.round(d.getBoundingClientRect().top) : null]; });
  const seen = []; for (let k = 0; k < 9; k++) { await p.waitForTimeout(900); seen.push(await at()); if (k === 2) console.log(`SHOT writing ${(await p.screenshot({ type: 'jpeg', quality: 40 })).toString('base64')}`); }
  await p.waitForTimeout(1500); seen.push(await at()); on.long = 0;
  say('the page while a long answer is written [scroll, question, duck]:', JSON.stringify(seen)); console.log(`SHOT done ${(await p.screenshot({ type: 'jpeg', quality: 40 })).toString('base64')}`);
  await ask('وسؤال قصير'); await until(/جواب عن: وسؤال/, 20000); await p.waitForTimeout(500); say('a short one:', JSON.stringify(await at())); console.log(`SHOT short ${(await p.screenshot({ type: 'jpeg', quality: 40 })).toString('base64')}`);
  on.gone = 1; await ask('سؤال بعد ما نزلت نسخة جديدة'); say('open through an update:', await until(/جواب عن: سؤال بعد/, 30000));
}
clearInterval(eye); say('«offline» seconds', off, '| errors', JSON.stringify([...new Set(er)]), '| hits', JSON.stringify(hits));
process.exit();
