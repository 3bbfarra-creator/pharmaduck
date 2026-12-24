/* شرائط حقيقية لمختبر تخطيط القلب (2026-12-23): WFDB → public/challenge/ecg-real.js
   node scripts/build-ecg-real.mjs                    اللي عليهم ok بـ ecg-real-picks.mjs، وبيكتب سطر REAL بـ ecg-data.js
   node scripts/build-ecg-real.mjs --review <ملف>     صفحة المراجعة بكل المرشحين
   node scripts/build-ecg-real.mjs --try <مجلد>       تجربة عالجهاز: أول مرشح لكل حالة كإنه موافَق عليه، بمجلد برّا الريبو
   المصدر PTB-XL 1.0.3 و MIT-BIH 1.0.0 من physionet.org بس. الملفات الخام بتنزل على مجلد مؤقت (ECG_RAW) وما بتنحط بالريبو.
   ولا تنعيم ولا شيل baseline. الإشي الوحيد: MIT من 360 لـ 500 Hz بـ windowed sinc (بيقصّ فوق Nyquist لو كان تصغير).
   التخزين: خطوة 5 µV، فروق zigzag varint، base64. فكّها pdEcg.unpack. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { PICKS } from './ecg-real-picks.mjs';
const DIR = new URL('../apps/web/public/challenge/', import.meta.url), RAW = process.env.ECG_RAW || path.join(os.tmpdir(), 'ecg-raw');
const FS = 500, SECS = 10, STEP = 0.005, ALL = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
const win = {}; for (const f of ['ecg-core.js', 'ecg-data.js']) new Function('window', fs.readFileSync(new URL(f, DIR), 'utf8'))(win);
const E = win.pdEcg, D = win.PD_ECG;

function raw(db, rec) {
  const id = String(rec).padStart(5, '0'), base = db === 'ptb' ? `ptb-xl/1.0.3/records500/${String(Math.floor(rec / 1000) * 1000).padStart(5, '0')}/${id}_hr` : `mitdb/1.0.0/${rec}`;
  return ['hea', 'dat'].map((x) => {
    const to = path.join(RAW, db, path.basename(base) + '.' + x);
    if (!fs.existsSync(to)) { fs.mkdirSync(path.dirname(to), { recursive: true }); execFileSync('curl', ['-fsSL', '--retry', '3', '-o', to, `https://physionet.org/files/${base}.${x}`]); }
    return fs.readFileSync(to);
  });
}
/* كل قناة بالـ mV، بالـ gain والـ baseline من ملف .hea، وبتتفحص بالـ checksum اللي فيه */
function read(db, rec) {
  const [hea, dat] = raw(db, rec), rows = hea.toString('latin1').split(/\r?\n/).filter((l) => l && l[0] !== '#').map((l) => l.split(/\s+/)), n = +rows[0][1], fs0 = +rows[0][2], len = +rows[0][3], out = {};
  for (let k = 0; k < n; k++) {
    const [, fmt, g, , zero, first, sum, , ...name] = rows[k + 1], m = g.match(/^([\d.]+)(?:\((-?\d+)\))?/), gain = +m[1], b0 = m[2] != null ? +m[2] : +zero, d = new Int16Array(len);
    if (fmt === '16') for (let i = 0; i < len; i++) d[i] = dat.readInt16LE((i * n + k) * 2);
    else if (fmt === '212' && n === 2) for (let i = 0; i < len; i++) { const o = i * 3, v = k ? dat[o + 2] | ((dat[o + 1] >> 4) << 8) : dat[o] | ((dat[o + 1] & 15) << 8); d[i] = v > 2047 ? v - 4096 : v; }
    else throw new Error(`${rec}: format ${fmt}`);
    if (d[0] !== +first || ((d.reduce((a, v) => a + v, 0) - +sum) & 0xffff)) throw new Error(`${rec} ${name}: checksum مش مطابق`);
    out[name.join(' ').replace(/^AV([RLF])$/, 'aV$1')] = Float64Array.from(d, (v) => (v - b0) / gain);
  }
  return { fs: fs0, sig: out };
}
function resample(x, from, at) {
  const n = SECS * FS, out = new Float64Array(n), s0 = Math.round(at * from);
  if (from === FS) return x.slice(s0, s0 + n);
  const cut = Math.min(1, FS / from), half = Math.ceil(32 / cut);
  for (let i = 0; i < n; i++) {
    const c = s0 + (i * from) / FS, a = Math.floor(c) - half + 1; let v = 0, w = 0;
    for (let k = a; k < a + 2 * half; k++) { const t = (k - c) * cut, h = (t ? Math.sin(Math.PI * t) / (Math.PI * t) : 1) * (0.42 + 0.5 * Math.cos((Math.PI * (k - c)) / half) + 0.08 * Math.cos((2 * Math.PI * (k - c)) / half)); v += h * x[Math.max(0, Math.min(x.length - 1, k))]; w += h; }
    out[i] = v / w;
  }
  return out;
}
function pack(x) { const b = []; let p = 0; for (const v of x) { const q = Math.round(v / STEP), d = q - p; p = q; let z = d >= 0 ? d * 2 : -d * 2 - 1; while (z > 127) { b.push((z & 127) | 128); z >>>= 7; } b.push(z); } return Buffer.from(b).toString('base64'); }

const recs = {};
function strips(p) {
  const { fs: f, sig } = recs[p.db + p.rec] || (recs[p.db + p.rec] = read(p.db, p.rec)), out = {};
  for (const l of p.all ? ALL : p.leads) {
    const x = resample(sig[l], f, p.at || 0), s = pack(x), y = E.unpack(s);
    // اللي رح ينرسم مقابل الأصل: كل عينة بفرق نص خطوة، ومع تغيير المعدل كمان على لحظات العينات الأصلية نفسها
    let e = 0; if (y.length !== SECS * FS) throw new Error(`${p.rec} ${l}: مش 10 ثواني`); x.forEach((v, i) => { e = Math.max(e, Math.abs(v - y[i])); });
    if (e > STEP / 2 + 1e-6) throw new Error(`${p.rec} ${l}: فرق ${e} mV`);
    if (f !== FS) { const g = FS / f, s0 = Math.round((p.at || 0) * f); let d = 0; for (let i = 0; i * g < y.length - 1; i++) { const t = i * g, a = Math.floor(t); d = Math.max(d, Math.abs(sig[l][s0 + i] - (y[a] + (y[a + 1] - y[a]) * (t - a)))); } if (d > 0.05) throw new Error(`${p.rec} ${l}: بعد تغيير المعدل بيفرق ${d.toFixed(3)} mV`); console.log(`${p.rec} @${p.at} ${l}: أكبر فرق عن الأصل ${d.toFixed(3)} mV`); }
    out[l] = s;
  }
  return out;
}
const say = (l) => (l === 'MLII' ? 'II' : l);   // MIT: ‏MLII هي lead II معدّلة (أقطاب على الصدر)

const [mode, target] = process.argv.slice(2);
if (mode === '--review') {
  const data = PICKS.map((p) => ({ ...p, s: strips(p) })), names = Object.fromEntries(D.cases.map((c) => [c.id, [c.ar, c.en]]));
  const tpl = fs.readFileSync(new URL('./ecg-real-review.html', import.meta.url), 'utf8'), js = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
  fs.writeFileSync(target, tpl.replace('/*CORE*/', () => fs.readFileSync(new URL('ecg-core.js', DIR), 'utf8')).replace('/*DATA*/', () => `const PICKS=${js(data)},NAMES=${js(names)},DB=${js(D.REAL_DB)};`));
  console.log(`${data.length} مرشح، ${(fs.statSync(target).size / 1024).toFixed(0)} KB`);
} else {
  const tryIt = mode === '--try', seen = new Set(), list = PICKS.filter((p) => { if (!(tryIt || p.ok) || (tryIt && seen.has(p.c))) return false; seen.add(p.c); return true; });
  const index = {}, samples = {};
  for (const p of list) {
    const s = strips(p), keep = Object.keys(s), r = {}; (samples[p.c] = samples[p.c] || []).push(Object.fromEntries(keep.map((l) => [say(l), s[l]])));
    for (const l of keep) { const v = E.unpack(s[l]); r[say(l)] = [Math.min(...v), Math.max(...v)].map((x) => +x.toFixed(2)); }
    (index[p.c] = index[p.c] || []).push({ db: p.db, rec: p.rec, leads: [...new Set([...p.leads, ...keep])].map(say), look: p.look, r, ...(p.on && { on: p.on, site: p.site }), ...(p.not && { not: p.not }), ...(p.note && { note: p.note }) });
  }
  const dir = tryIt ? path.resolve(target) + '/' : DIR, src = fs.readFileSync(new URL('ecg-data.js', DIR), 'utf8'), line = /^ {2}const REAL = .*$/m;
  if (!line.test(src)) throw new Error('سطر REAL مش موجود بـ ecg-data.js');
  const out = (f) => (tryIt ? path.join(dir, f) : new URL(f, dir)); if (tryIt) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(out('ecg-data.js'), src.replace(line, () => `  const REAL = ${JSON.stringify(index)};`));
  fs.writeFileSync(out('ecg-real.js'), `/* شرائط حقيقية، من scripts/build-ecg-real.mjs. ما بيتعدّل بالإيد. المصدر والترخيص: REAL و REAL_DB بـ ecg-data.js */\nwindow.PD_ECG_REAL = ${JSON.stringify(samples, null, 1)};\n`);
  console.log(`${list.length} شريط لـ ${seen.size} حالة، ${(fs.statSync(out('ecg-real.js')).size / 1024).toFixed(0)} KB`);
}
