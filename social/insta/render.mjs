// node render.mjs v1 [--still] [--cover] [--safe] [--from a --to b] : frames by Playwright, film by ffmpeg, cues.json from the page.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { once } from 'node:events';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..'), v = process.argv[2], has = (f) => process.argv.includes(f);
const FPS = 30, W = 4, out = path.join(here, 'out', v); fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await once(srv, 'listening');
const open = async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.error(String(e))); p.on('console', (m) => m.type() === 'error' && console.error(m.text())); await p.goto(`http://localhost:${srv.address().port}/social/insta/${v}/index.html${has('--safe') ? '?safe' : ''}`); await p.waitForFunction(() => window.ready, null, { timeout: 30000 }); return [b, p]; };
const shot = async (p, t, o) => { await p.evaluate((x) => window.seek(x), t); return p.screenshot({ type: 'jpeg', quality: 96, ...o }); };
const first = await open(), dur = await first[1].evaluate(() => window.DUR);
fs.writeFileSync(path.join(here, v, 'cues.json'), JSON.stringify((await first[1].evaluate(() => window.CUES)).map(([t, what, type, g]) => ({ t: +t.toFixed(4), type, g, what })), null, 1) + '\n');
const arg = (f, d) => (has(f) ? +process.argv[process.argv.indexOf(f) + 1] : d);
const pages = [first, ...await Promise.all(Array.from({ length: W - 1 }, open))];
if (has('--cover')) {                                     // the cover: the hook's own frame, its title inside the centre square Instagram crops
  const p = first[1]; await p.addStyleTag({ content: '.line{top:455px!important;}' }); await shot(p, await p.evaluate(() => window.COVER ?? 1.8)); await p.screenshot({ path: path.join(out, 'cover.png') });
} else if (has('--still')) {                                     // one picture every half second (or --step)
  const dir = path.join(out, 'still'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); const ts = []; for (let t = arg('--from', 0); t < arg('--to', dur); t += arg('--step', 0.5)) ts.push(+t.toFixed(3));
  let i = 0; await Promise.all(pages.map(async ([, p]) => { while (i < ts.length) { const n = i++; fs.writeFileSync(path.join(dir, String(n).padStart(3, '0') + `_${ts[n].toFixed(2)}.jpg`), await shot(p, ts[n])); } }));
} else {                                                  // each page renders its own stretch, then the parts are joined
  const N = Math.round(dur * FPS), per = Math.ceil(N / W);
  await Promise.all(pages.map(async ([, p], w) => {
    // a little grain: without it the dark gradient shows steps
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,noise=c0s=3:c0f=t', '-c:v', 'libx264', '-crf', '18', '-maxrate', '16M', '-bufsize', '16M', '-preset', 'medium', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-r', FPS, path.join(out, `part${w}.mp4`)].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = w * per; f < Math.min(N, (w + 1) * per); f++) if (!ff.stdin.write(await shot(p, f / FPS))) await once(ff.stdin, 'drain');
    ff.stdin.end(); await once(ff, 'close');
  }));
  fs.writeFileSync(path.join(out, 'parts.txt'), pages.map((_, w) => `file part${w}.mp4`).join('\n'));
  const j = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', path.join(out, 'parts.txt'), '-c', 'copy', path.join(out, 'silent.mp4')], { stdio: 'inherit' }); await once(j, 'close');
}
await Promise.all(pages.map(([b]) => b.close())); srv.close();
