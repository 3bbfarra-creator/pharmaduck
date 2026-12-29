/* The pictures of the 33 dosage-form models (public/challenge/ceutics-forms.js) for Quack's cards: public/challenge/forms/<id>.webp, drawn by the
   viewer itself. Run from apps/web, with Playwright's Chromium at hand: NODE_PATH=<its node_modules> node tools/make-form-pics.mjs [only-this-id …] */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { DOSE_FORMS } from '../src/lib/doseForms.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const PUB = path.resolve('public'), OUT = path.join(PUB, 'challenge/forms');
fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => {
  const f = path.join(PUB, path.normalize(new URL(q.url, 'http://x').pathname));
  if (q.url === '/') { r.setHeader('Content-Type', 'text/html'); r.end('<!doctype html><html class="pd-light"><body style="margin:0;background:transparent"><style>.pdf-stage{width:420px!important;height:300px!important;border:0!important;border-radius:0!important}.pdf-hint{display:none!important}</style><div id="h"></div><script src="/challenge/ceutics-forms.js"></script>'); return; }
  if (!f.startsWith(PUB) || !fs.existsSync(f)) { r.statusCode = 404; r.end(); return; }
  r.setHeader('Content-Type', 'text/javascript'); r.end(fs.readFileSync(f));
}).listen(0);
const only = process.argv.slice(2), ids = DOSE_FORMS.map((x) => x[0]).filter((id) => !only.length || only.includes(id));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 420, height: 300 } });
await p.goto(`http://localhost:${srv.address().port}/`);
for (const id of ids) {
  await p.evaluate((x) => { const h = document.getElementById('h'); h.innerHTML = '<div></div>'; window.pdForms.one(h.firstChild, x, true); }, id);
  await p.waitForFunction(() => document.querySelector('.pdf-stage canvas') && !document.querySelector('.pdf-load'));
  await p.waitForTimeout(350);
  const png = await p.screenshot();
  const webp = await p.evaluate(async (d) => { const i = new Image(); i.src = d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.85); }, 'data:image/png;base64,' + png.toString('base64'));
  fs.writeFileSync(path.join(OUT, id + '.webp'), Buffer.from(webp.split(',')[1], 'base64'));
}
await b.close(); srv.close();
console.log(ids.length, 'pictures');
