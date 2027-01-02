// node make.mjs <the published clip.mp4> : keeps its first 22.2 s as they are and puts the new end (index.html) after them. The sound of the end is cut from the clip itself.
import { createRequire } from 'node:module'; import { execFileSync as run } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..'), src = process.argv[2], out = path.join(here, '../out/quack'), fr = path.join(out, 'f');
const FROM = 22.2, N = 192, W = 4, ff = (...a) => run('ffmpeg', ['-y', '-v', 'error', ...a.map(String)], { stdio: 'inherit' });
fs.rmSync(fr, { recursive: true, force: true }); fs.mkdirSync(fr, { recursive: true });
ff('-i', src, '-vf', 'select=eq(n\\,665),scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int,format=rgb24', '-frames:v', 1, path.join(out, 'last-old.png'));
const types = { '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url)); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => srv.listen(0, ok));
await Promise.all(Array.from({ length: W }, async (_, w) => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1080 } }); p.on('pageerror', (e) => console.error(String(e)));
  await p.goto(`http://localhost:${srv.address().port}/social/insta/quack/index.html`); await p.waitForFunction(() => window.ready);
  for (let i = w; i < N; i += W) { await p.evaluate((t) => window.seek(t), i / 30); await p.screenshot({ path: path.join(fr, String(i).padStart(3, '0') + '.png') }); }
  await b.close();
})); srv.close();
// sound: the clip to 22.9, its own hatch (8.05: the rise, 8.53 the bang) on 23.3, its last bar (20.24) on 25.25, its chord (10.48) on 27.2 to close
const a = `[0:a]aresample=48000,asplit=4[a][b][c][d];[a]atrim=0:22.95,afade=t=out:st=22.7:d=0.25[A];[b]atrim=8.05:10.50,asetpts=PTS-STARTPTS,afade=t=in:d=0.12,afade=t=out:st=2.42:d=0.03,adelay=22820:all=1[B];
[c]atrim=20.22:22.14,asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=1.88:d=0.04,adelay=25230:all=1[C];[d]atrim=10.45:11.33,asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=0.35:d=0.53,apad=pad_dur=0.6,volume=1.9,aecho=0.9:0.5:90|170|260:0.3|0.2|0.12,adelay=27170:all=1[D];
[A][B][C][D]amix=4:normalize=0:duration=longest,apad,atrim=0:28.6,afade=t=out:st=28.3:d=0.3,alimiter=limit=0.84:level=0:latency=1[o]`;
ff('-i', src, '-framerate', 30, '-i', path.join(fr, '%03d.png'), '-filter_complex',
  `[0:v]trim=end_frame=${FROM * 30},setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[x];[1:v]scale=in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,setsar=1[y];[x][y]concat=n=2[v];${a}`,
  '-map', '[v]', '-map', '[o]', '-c:v', 'libx264', '-crf', 16, '-preset', 'medium', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', path.join(out, 'quack.mp4'));
