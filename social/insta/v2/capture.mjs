// node v2/capture.mjs : plays one patient of «مستشفى البطة» on pharmaduck.com itself and keeps every frame of it.
// The page's clock is ours, so a tap falls on the exact frame timeline.js says. -> out/v2/cap/NNN.jpg + taps.json
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import { T, CAP0 } from './timeline.js';
const { chromium, devices } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const dir = fileURLToPath(new URL('../out/v2/cap/', import.meta.url)); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), c = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 340, height: 820 }, deviceScaleFactor: 3, locale: 'ar', timezoneId: 'Asia/Hebron' });
// the site deals patients and drugs by Math.random: a fixed seed deals the same ones again
const SEED = +(process.argv[2] || 3);
c.setDefaultTimeout(8000); await c.addInitScript((a) => { Math.random = () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }, SEED);
await c.addInitScript(() => localStorage.setItem('pdx_theme', 'light'));
const p = await c.newPage(); await p.clock.install({ time: new Date(process.argv[3] || '2027-01-20T10:00:00') });   // after the New Year hats, on a day whose timed patient is in another ward
const go = async (ms) => { for (let i = 0; i < ms / 100; i++) { await p.clock.runFor(100); await p.waitForTimeout(12); } };
const until = async (l) => { for (let i = 0; i < 50 && !(await l.count()); i++) await go(500); };
await p.goto('https://pharmaduck.com/games', { waitUntil: 'domcontentloaded', timeout: 45000 });
const start = p.getByText('ابدأ').nth(3); await until(start); await start.click(); await until(p.getByText('كمّل للعبة')); await p.getByText('كمّل للعبة').click();
const ward = p.getByText('الصدرية: الالتهابات', { exact: true }).last(); await until(p.getByText('صيدلية الطوارئ')); await ward.click(); await go(1000);
// a new player's first patient is the timed one: treat somebody else first, as the game's own data says
const beds = p.locator('.hm-bed').filter({ hasNotText: 'سمير' }), who = (await beds.first().innerText()).split('\n').map((x) => x.trim());
const first = await p.evaluate((w) => { const x = window.PD_HOSP.pts.find((q) => w.includes(q.who)); return { ok: x.cart.filter((d) => d[1]).slice(0, x.need).map((d) => d[0]), dose: x.dose && x.dose.o.find((d) => d[1])[0] }; }, who);
await beds.first().click(); await go(500); for (const d of first.ok) { await p.getByText(d, { exact: true }).first().click(); await go(200); } await p.locator('.hm-btn.main').click(); await go(1200);
if (first.dose) await p.locator('.hm-opt').filter({ hasText: first.dose }).click(); await go(7000); await p.locator('.hm-x').first().click(); await go(900);
const sam = p.locator('.hm-bed', { hasText: 'سمير' }); if (!(await sam.count())) throw new Error('Samir is not in these beds: try another SEED');
await p.addStyleTag({ content: '.pd-dk-fab{display:none!important}' });   // the site's floating button, over the game's text
// small on a phone in a reel: the same page with its choices and questions in bigger letters
await p.addStyleTag({ content: '.hm-drug,.hm-opt{font-size:24px!important;font-weight:600!important;min-height:76px!important;padding-inline:9px!important}.hm-opt{font-size:26px!important}.hm-case p,.hm-case li{font-size:16px!important}' });
await sam.click(); await go(400); if (await p.locator('.hm-cbbar').count()) throw new Error('the timed bar is on');
const taps = { [T.drug]: p.locator('.hm-drug', { hasText: 'Oseltamivir' }), [T.go]: p.locator('.hm-btn.main'), [T.dose]: p.locator('.hm-opt', { hasText: 'مرتين' }) };
await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now()) + 1500)); const W = await p.evaluate(() => innerWidth);   // from here time moves only by runFor
const at = {}, N = Math.round((T.drop + 0.6 - CAP0) * 30); let prev = 0;
for (let f = 0; f < N; f++) {
  const t = CAP0 + f / 30, ms = Math.round((f + 1) * 1000 / 30);
  for (const k in taps) if (!at[k] && t >= +k - 1e-6) { const r = await taps[k].boundingBox(); at[k] = [(r.x + r.width / 2) / W, (r.y + r.height / 2) / W]; await taps[k].evaluate((e) => e.click()); }
  await p.clock.runFor(ms - prev); prev = ms;
  // CSS motion follows the same clock
  await p.evaluate((now) => document.getAnimations().forEach((a) => { a.pdT ??= now; if (a.playState === 'finished') return; a.pause(); const e = a.effect.getComputedTiming().endTime, u = now - a.pdT; if (u >= e) a.finish(); else a.currentTime = u; }), ms);
  await p.screenshot({ path: dir + String(f).padStart(3, '0') + '.jpg', type: 'jpeg', quality: 93 });
}
fs.writeFileSync(dir + 'taps.json', JSON.stringify(Object.values(at))); console.log(N, 'frames', at, (await p.locator('.hm').innerText()).replace(/\n+/g, ' | '));
await b.close();
