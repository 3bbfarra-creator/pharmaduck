// Quack's fixed exam (owner, 2026-12-28): the 100 messages of fixed100.json, typed one after another in the real chat page against the test
// worker, each by a new visitor. Kept answers are not met (`fresh`). It only collects: each answer is read against its key by hand.
//   VITE_TEST_SITE=1 VITE_TRANSFER_URL=https://transfer.test npx vite --port 3111     (in apps/web)
//   a folder with «nokado» in its name is answered without Kado: what a student gets once its day is full (2026-12-31)
//   a folder named «why…» prints each reply as it was before the checks, and from what
//   node test/fixed100.mjs <folder for the answers> [from] [to] [another list, ./sums.json]     a message already answered there is skipped, so a stopped run carries on
import fs from 'node:fs';
import { createRequire } from 'node:module';
const pw = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'https://pharmaduck-transfer-test.pharmaduck.workers.dev', [, , dir, from = 1, to = 100, qs = './fixed100.json'] = process.argv;
const L = JSON.parse(fs.readFileSync(new URL(process.env.QS || qs, import.meta.url), 'utf8')), Q = L.q || [...new Set(L.no.map((x) => x[0]))].map((x) => ['no', x]);   // allergy.json: the ones with no allergy in them
fs.mkdirSync(dir, { recursive: true });
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
// a push deploys the worker while the exam starts, and for a minute or two it takes no one from the test page (403 «origin»; 2026-12-31): three good answers in a row first
for (let ok = 0, k = 0; ok < 3 && k < 60; k++) { ok = (await fetch(`${BASE}/duck/stop`, { method: 'POST', headers: { origin: 'https://test.pharmaduck.com', 'content-type': 'application/json' }, body: '{}' }).then((r) => r.status === 200).catch(() => false)) ? ok + 1 : 0; if (ok < 3) await wait(8000); }
const b = await pw.chromium.launch();
for (let n = +from; n <= Math.min(+to, Q.length); n++) {
  const file = `${dir}/${String(n).padStart(3, '0')}.json`, [part, msg] = Q[n - 1];
  if (fs.existsSync(file)) continue;
  const ctx = await b.newContext({ viewport: { width: 1000, height: 900 } }), p = await ctx.newPage(), log = [];
  p.setDefaultTimeout(15000);
  await p.route(/transfer\.test/, async (r) => {
    const q = r.request(), u = new URL(q.url()), t = Date.now();
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
    let body = q.postData() || undefined;
    if (/\/duck\/(?:ask|route)$/.test(u.pathname)) body = JSON.stringify({ ...JSON.parse(body), fresh: 1 });
    if (/^\/duck\//.test(u.pathname) && body) body = JSON.stringify({ ...JSON.parse(body), tk: /nokado/.test(dir) ? 2 : 1 });   // a guest has no questions (2026-12-29)
    try {
      const x = await fetch(BASE + u.pathname + u.search, { method: q.method(), headers: { origin: 'https://test.pharmaduck.com', 'content-type': 'application/json' }, body, signal: AbortSignal.timeout(120000) }), text = await x.text();
      if (/\/duck\/(?:ask|route)$/.test(u.pathname)) { let o = {}; try { o = JSON.parse(text.trim().split('\n').pop()); o = o.r || o; } catch { /* not JSON */ } if (process.env.WHY || /why/.test(dir)) console.log(`@@ ${n} ${u.pathname} ${JSON.stringify({ q: JSON.parse(body).q, by: o.by, steps: o.steps, why: o.why, raw: o.raw, src: (o.src || []).map((x) => x.u || x.url || x.h), saw: (o.saw || []).map((x) => ({ ...x, secs: (x.secs || []).map(([h, t]) => [h, String(t).slice(0, 1600)]) })) })}`);
        log.push({ p: u.pathname.slice(6), mode: JSON.parse(body).mode, st: x.status, ms: Date.now() - t, by: o.by, err: o.error, why: o.why, do: (o.steps || []).map((s) => s.do) }); }
      await r.fulfill({ status: x.status, headers: { ...CORS, 'content-type': x.headers.get('content-type') || 'application/json' }, body: text }).catch(() => {});
    } catch (e) { log.push({ p: u.pathname, err: e.message }); await r.abort().catch(() => {}); }
  });
  const out = [];
  try {
    await p.goto('http://localhost:3111/ask-duck' + (/nocard/.test(dir) ? '?nocard' : ''), { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('.pd-dkc-box textarea'); await p.waitForTimeout(1200);
    for (const text of [msg].flat()) {
      const seen = out.reduce((s, x) => s + x.len, 0), t0 = Date.now(); let m = null, all = [], go = 0, quiet = 0;
      await p.fill('.pd-dkc-box textarea', text); await p.press('.pd-dkc-box textarea', 'Enter');
      while (Date.now() - t0 < 170000) {
        await p.waitForTimeout(700);
        all = (await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('pd_duck_chats') || '[]')[0].m; } catch { return []; } })) || [];
        m = all[all.length - 1];
        if (all.length <= seen || !m || m.me) continue;
        const c = m.tool || m.deck || m.rq;
        if (!c) { if (++quiet > 2) break; continue; }
        if (c.st === 'done' && !(c.kind === 'exam' && (c.qs || []).length < (c.n || 0) && ++quiet < 60)) break;
        const g = p.locator('.pd-dkc-list .go:not([disabled]), .pd-dkd .go:not([disabled])').last();
        if (!(await p.locator('.pd-dkd-say').count()) && go < 4 && await g.count() && !/PDF|Word|PowerPoint|Excel|PNG|CSV/i.test(await g.innerText())) { await g.click().catch(() => {}); go++; await p.waitForTimeout(1500); }
      }
      out.push({ text, ms: Date.now() - t0, len: all.length - seen, m: all.slice(seen).filter((x) => !x.me) });
    }
    if (part === 'tool') await p.locator('.pd-dkc-list > *').last().screenshot({ path: file.replace('.json', '.png') }).catch(() => {});
  } catch (e) { log.push({ err: 'page: ' + e.message.slice(0, 200) }); }
  // nobody free, or the network's day: asked again at the next run
  const again = !out.length || log.some((x) => x.err === 'limit' || x.err === 'guest') || !out[out.length - 1].m.length;
  if (!again) fs.writeFileSync(file, JSON.stringify({ n, part, msg, out, log }));
  console.log(n, part, out.map((x) => (x.ms / 1000).toFixed(1) + 's').join('+'), log.map((x) => [x.p, x.st, x.by, x.err].filter(Boolean).join(' ')).join(' · '), again ? 'AGAIN' : '');
  await ctx.close();
  await wait(+process.env.GAP || 5000);
}
await b.close();
