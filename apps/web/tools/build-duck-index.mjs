/* «اسأل البطة» (2026-12-20): the duck's knowledge = the «شرح» of every challenge, in the shared notes format
   (public/challenge/notes-blocks.js: a section is { h, en, idea, blocks }). Run before every build
   (package.json "build"); writes, under public/duck/ (generated, not in git):
     search.json        what the browser searches (lib/duck.js): [{ i, s, r, c, ce, h, en, t }] per section (ce: the chapter's English title)
     s/<n>.json         the same sections in shards of SHARD (plus sc: the section's scene, im: its pictures [[url, ar, en]]), which the worker reads by id (workers/transfer/src/duck.js),
                        so the text the AI is given always comes from the site's own files, never from the browser
     vh.json            a short hash of each section's text, by id: the worker keeps each section's vector (search by meaning,
                        workers/transfer/src/duckTrust.js) under its hash, so only changed sections are embedded again
     ddi.json           «تداخل ولا آمن؟»'s checked pairs, names and reasons (public/games/ddi-data.js and ddi-data-2.js), looked up by
                        workers/transfer/src/duckDdi.js before any answer about two drugs; the same groups are sections too
     chap.json          the chapters in parts of up to PART sections, [[ids]]: hard questions are prepared from each (duckReady.js)
     grp.json           [id, patient groups, infections] of the sections that speak of both (duck.js groupNotes)
     words.json         an Arabic–English dictionary of the notes' own words (owner, 2026-12-22), so an Arabic question also looks in the
                        English slides when the router gave no English lines (duck.js library()): { folded Arabic word: [English…] }
     q/<00–63>.json     the bank's and the old exams' questions solved ahead (workers/transfer/solved, never the *-hold ones), by key:
                        workers/transfer/src/duckSolved.js answers a student who sends one of them
     q/p<0–7>.json      the same questions by their parts, and q/words.json the words that exist: for one read with a letter wrong
   Each data file runs in a sandbox with a bare `window`; every object with `blocks` or `idea` is a section, and its
   chapter is the nearest object above it with a title. Add a new challenge's notes file to FILES with its route. */
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { clean, sectionText, words } from '../../../workers/transfer/src/duckText.js';
import { cols, allergyRow, groupsOf, illsOf, condsOf, isInfection, rowOf, speaksOf } from '../../../workers/transfer/src/duckGroup.js';
import { keyOf, shardOf, ansOf, sayOf, piecesOf, pieceShard, wordsOf } from '../../../workers/transfer/src/duckSolved.js';
import { found } from '../../../workers/transfer/src/duckFamily.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'public/challenge');
const OUT = path.join(ROOT, 'public/duck');
const SHARD = 50;
const MAX_T = 1400;   // characters of one section's text

// file → [route, subject name]
const FILES = [
  ['lessons.js', '/challenge', 'الفارما'],
  ['biochem-data.js', '/biochem/1', 'الكيمياء الحيوية 1'],
  ['biochem2-data.js', '/biochem/2', 'الكيمياء الحيوية 2'],
  ['botany-data.js', '/botany', 'النبات'],
  ['ceutics-data.js', '/pharmaceutics/1', 'الصيدلانيات 1'],
  ['ceutics2-data.js', '/pharmaceutics/2', 'الصيدلانيات 2'],
  ['ceutics3-data.js', '/pharmaceutics/3', 'الصيدلانيات 3'],
  ['dd-data.js', '/drug-design', 'تصميم الأدوية'],
  ['genetics-data.js', '/genetics', 'الوراثة الجزيئية'],
  ['medchem-notes.js', '/medchem/1', 'الكيمياء الدوائية 1'],
  ['medchem2-notes.js', '/medchem/2', 'الكيمياء الدوائية 2'],
  ['medchem3-notes.js', '/medchem/3', 'الكيمياء الدوائية 3'],
  ['micro-data.js', '/micro', 'المايكرو'],
  ['organic-notes.js', '/organic/1', 'العضوية 1'],
  ['organic2-notes.js', '/organic/2', 'العضوية 2'],
  ['organic3-notes.js', '/organic/3', 'العضوية 3'],
  ['patho-data.js', '/pathology', 'الباثولوجي'],
  ['pathophys-data.js', '/pathophys', 'فسيولوجيا الأمراض'],
  ['pharmacotherapy-data.js', '/pharmacotherapy', 'العلاج الدوائي'],
  ['research-data.js', '/research', 'البحث العلمي'],
  ['tox-data.js', '/toxicology', 'السموم'],
  ['ecg-data.js', '/ecg', 'مختبر تخطيط القلب'],
];

// pictures of a section (img: [key]) are kept on the site: file → [its map of key → [w, h, ar, en, credit], folder]
// (owner, 2026-12-20: «امكانية البطة من ارفاق صور في ردها»: the duck shows its sources' pictures and scenes)
const PICS = { 'botany-data.js': ['PD_BOT_IMG', 'botany'], 'patho-data.js': ['PD_PAT_IMG', 'patho'] };
const PIC_MAX = 3;
// a file whose chapter titles are kept in another file (chapter id → title)
const NAMES = { 'lessons.js': 'game.js' };

const noop = () => {};
const stubEl = () => ({ style: {}, appendChild: noop, append: noop, setAttribute: noop, addEventListener: noop, classList: { add: noop } });
const sandbox = () => {
  const win = {};
  const ctx = {
    window: win, self: win, console: { log: noop, warn: noop, error: noop }, navigator: {}, addEventListener: noop,
    localStorage: { getItem: () => null, setItem: noop },
    document: { createElement: stubEl, head: stubEl(), body: stubEl(), querySelector: () => null, querySelectorAll: () => [], addEventListener: noop },
  };
  win.window = win;
  return { win, ctx };
};

const docs = [];
for (const [file, route, subject] of FILES) {
  const p = path.join(SRC, file);
  if (!fs.existsSync(p)) { console.warn(`duck index: ${file} is missing, skipped`); continue; }
  const { win, ctx } = sandbox();
  try { vm.runInNewContext(fs.readFileSync(p, 'utf8'), ctx, { timeout: 5000, filename: file }); } catch (e) { console.warn(`duck index: ${file}: ${e.message}`); continue; }
  const seen = new Set();
  // chapter ids → their titles, from the *_CHAPTERS lists (lessons are often keyed by chapter id)
  const chapName = {};
  const chapEn = {};   // a chapter's Arabic title → its English one, so «explain the cholinergic chapter» finds it
  const enOf = (c, ar) => { const e = c.ar && c.t ? c.t : c.en; if (ar && typeof e === 'string' && e.length < 120) chapEn[ar] = clean(e); };
  for (const k of Object.keys(win)) {
    if (Array.isArray(win[k])) win[k].forEach((c) => { if (c && typeof c.id === 'string' && (c.ar || c.t)) { chapName[c.id] = clean(c.ar || c.t); enOf(c, chapName[c.id]); } });
  }
  // the pharma lessons are keyed by chapter id; their titles are in game.js: ['cholin', 'Cholinergic Drugs', 'الأدوية الكولينية', '💧']
  if (NAMES[file] && fs.existsSync(path.join(SRC, NAMES[file]))) {
    for (const m of fs.readFileSync(path.join(SRC, NAMES[file]), 'utf8').matchAll(/\['([a-z0-9_-]+)', '([^']+)', '([^']+)', '[^']*'\]/g)) {
      if (!chapName[m[1]]) { chapName[m[1]] = clean(m[3]); chapEn[chapName[m[1]]] = clean(m[2]); }
    }
  }
  const walk = (x, chap, depth) => {
    if (!x || typeof x !== 'object' || depth > 9 || seen.has(x)) return;
    seen.add(x);
    if (!Array.isArray(x) && (Array.isArray(x.blocks) || typeof x.idea === 'string') && (x.h || x.en || x.idea)) {
      const t = sectionText(x, MAX_T);
      const d = { s: subject, r: route, c: chap || '', ce: chapEn[chap] || '', h: clean(x.h || x.en || ''), en: x.h && x.en ? clean(x.en) : '', t };
      if (typeof x.scene === 'string' && /^[a-z0-9_-]+([:@][a-z0-9_-]+)*$/i.test(x.scene)) d.sc = x.scene;
      const pm = PICS[file] && win[PICS[file][0]];
      if (pm && Array.isArray(x.img)) {
        const im = x.img.filter((k) => typeof k === 'string' && pm[k] && fs.existsSync(path.join(SRC, PICS[file][1], k + '.webp')))
          .slice(0, PIC_MAX).map((k) => [`/challenge/${PICS[file][1]}/${k}.webp`, clean(pm[k][2] || ''), clean(pm[k][3] || '')]);
        if (im.length) d.im = im;
      }
      docs.push(d);
      return;
    }
    // a chapter: has a title and something below it
    const title = !Array.isArray(x) && typeof x.t === 'string' && x.t.length < 120 ? clean(x.ar || x.t) : '';
    if (title) enOf(x, title);
    const own = title || (!Array.isArray(x) && typeof x.id === 'string' && chapName[x.id]) || chap;
    for (const k of Object.keys(x)) walk(x[k], (!Array.isArray(x) && !title && chapName[k]) || (!Array.isArray(x) && !own && /^[a-z][a-z0-9_-]{2,}$/i.test(k) && x[k] && x[k].sec ? k : own), depth + 1);
  };
  for (const k of Object.keys(win)) if (k !== 'window' && /^PD_/.test(k)) walk(win[k], '', 0);
}
// what each drug's structure looks like (`cls` of the 3D molecules), by family: a question with a drawn structure is answered from it
const MOLS = { 'medchem-data.js': FILES[9], 'medchem2-data.js': FILES[10], 'medchem3-data.js': FILES[11] };
for (const [file, [, route, subject]] of Object.entries(MOLS)) {
  const { win, ctx } = sandbox();
  vm.runInNewContext(fs.readFileSync(path.join(SRC, file), 'utf8'), ctx, { timeout: 5000, filename: file });
  const fams = {};
  Object.keys(win).filter((k) => /_MOLS$/.test(k)).flatMap((k) => win[k]).forEach((m) => { if (m.en && m.cls) (fams[m.fam] = fams[m.fam] || []).push(m); });
  for (const ms of Object.values(fams)) {
    for (let k = 0; k < ms.length; k += 8) {
      const part = ms.slice(k, k + 8);
      docs.push({ s: subject, r: route, c: '', ce: '', h: 'تراكيب الأدوية', en: part.map((m) => m.en).join(', '), t: part.map((m) => `${m.en}: ${clean(m.cls)} (${m.f})`).join('\n').slice(0, MAX_T) });
    }
  }
}
// the structure cards (owner, 2026-12-29; src/lib/moleculeIndex.js): every packed molecule's names and facts, without its atoms. A brand is one of the
// drug guide's, of that substance alone
const mols = [];
{
  // «Point» is a brand of naproxen: a brand that the notes use as a plain word is left out
  const brands = {}, said = new Set(docs.map((x) => x.t).join(' ').match(/\b[a-z]{3,}\b/g));
  JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/drugs.json'), 'utf8')).drugs.forEach((d) => { (brands[d.g.toLowerCase()] = brands[d.g.toLowerCase()] || []).push(...d.b.map((x) => x.n)); });
  for (const [sid, file] of [['med', 'medchem'], ['med2', 'medchem2'], ['med3', 'medchem3'], ['org', 'organic'], ['org2', 'organic2'], ['org3', 'organic3']]) {
    const { win, ctx } = sandbox();
    vm.runInNewContext(fs.readFileSync(path.join(SRC, file + '-data.js'), 'utf8'), ctx, { timeout: 5000, filename: file });
    Object.keys(win).filter((k) => /_MOLS$/.test(k)).flatMap((k) => win[k]).filter((m) => m.g).forEach((m) => {
      const b = brands[m.en.toLowerCase().replace(/\s*\(.*/, '')];
      mols.push({ sid, id: m.id, ...(m.cid ? { cid: m.cid } : {}), en: m.en, ...(m.ar ? { ar: m.ar } : {}), f: m.f, mw: m.mw, cls: clean(m.cls || ''), ...(b ? { b: [...new Set(b)].filter((x) => !said.has(x.toLowerCase())) } : {}) });
    });
  }
  if (mols.length < 600) throw new Error('duck index: the molecules could not be read');
}
// «تداخل ولا آمن؟» (owner, 2026-12-22): one section per reason, after the challenges so their ids stay. No chapter (c is ''), so
// «اشرحلي شابتر …» does not list them
let ddi = null;
{
  const { win, ctx } = sandbox();
  for (const f of ['ddi-data.js', 'ddi-data-2.js', 'ddi-data-3.js']) vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'public/games', f), 'utf8'), ctx, { timeout: 5000, filename: f });
  ddi = win.PD_DDI;
  if (!ddi || !ddi.p || !ddi.g || !ddi.ar) throw new Error('duck index: the interactions data could not be read');
  const SEV = ['آمنين مع بعض (safe)', 'في تداخل، انتبه (caution)', 'تداخل خطير (dangerous)'];
  for (const [g, [sev, why]] of Object.entries(ddi.g)) {
    const ps = ddi.p.filter((x) => x[2] === g);
    if (!ps.length) continue;
    const names = ps.map(([a, b]) => `${a} مع ${b} (${ddi.ar[a] || a} و${ddi.ar[b] || b})`).join('، ');
    docs.push({ s: 'تداخل ولا آمن؟', r: '/interaction-or-safe', c: '', ce: '', h: `${ps[0][0]} + ${ps[0][1]}${ps.length > 1 ? ' …' : ''}`, en: 'Drug interaction', t: clean(`الشدة: ${SEV[sev]}\nالسبب: ${why}\nالأدوية: ${names}`).slice(0, MAX_T) });
  }
}
// the ECG lab's cases: one section each, with no chapter like the interactions
{
  const { win, ctx } = sandbox();
  vm.runInNewContext(fs.readFileSync(path.join(SRC, 'ecg-data.js'), 'utf8'), ctx, { timeout: 5000, filename: 'ecg-data.js' });
  for (const c of win.PD_ECG.cases) {
    docs.push({ s: 'مختبر تخطيط القلب', r: `/ecg?case=${c.id}`, c: '', ce: '', h: c.ar, en: c.en, t: clean(`عالتخطيط: ${c.what}\nالسبب: ${c.why}\n${c.rx.causes.length ? `${c.rx.ct || 'أدوية بتسببها'}: ${c.rx.causes.join('، ')}\n` : ''}شو نراقب: ${c.rx.monitor}\n${c.rx.ft || 'أول علاج'}: ${c.rx.first}`).slice(0, MAX_T) });
  }
}
docs.forEach((d, i) => { d.i = i; });

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 's'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'search.json'), JSON.stringify(docs.map(({ i, s, r, c, ce, h, en, t }) => ({ i, s, r, c, ...(ce ? { ce } : {}), h, en, t }))));
for (let n = 0; n * SHARD < docs.length; n++) {
  fs.writeFileSync(path.join(OUT, 's', `${n}.json`), JSON.stringify(docs.slice(n * SHARD, (n + 1) * SHARD)));
}
fs.writeFileSync(path.join(OUT, 'mols.json'), JSON.stringify(mols));
fs.writeFileSync(path.join(OUT, 'ddi.json'), JSON.stringify({ ar: ddi.ar, p: ddi.p, g: ddi.g }));
fs.writeFileSync(path.join(OUT, 'vh.json'), JSON.stringify(docs.map((d) => crypto.createHash('sha256').update(`${d.s}|${d.c}|${d.h}|${d.en}|${d.t}`).digest('hex').slice(0, 16))));
// two words are each other's translation when they keep coming together in the titles and the terms blocks (Dice), and a drug's name
{
  const ar = (w) => /[\u0600-\u06FF]/.test(w), pairs = new Map(), nA = {}, nE = {}, both = {}, add = (m, k) => { m[k] = (m[k] || 0) + 1; };
  const pair = (a, e) => pairs.set(a + '|' + e, [a, e]);
  for (const d of docs) {
    if (d.en && d.c) pair(d.h, d.en);
    if (d.ce) pair(d.c, d.ce);
    for (const m of d.t.matchAll(/(?:^|[؛:\n] ?)([A-Za-z][A-Za-z0-9 ()-]{2,40}) = ([^؛\n=]{3,60})(?=[؛\n]|$)/g)) pair(m[2], m[1]);
  }
  for (const [a, e] of pairs.values()) {
    const A = new Set(words(a).filter((w) => ar(w) && w.length > 2)), E = new Set(words(e).filter((w) => /^[a-z]/.test(w) && !ar(w) && w.length > 2));
    A.forEach((x) => { add(nA, x); E.forEach((y) => add(both, x + ' ' + y)); }); E.forEach((y) => add(nE, y));
  }
  const best = {};
  for (const [k, n] of Object.entries(both)) { const [x, y] = k.split(' '), s = (2 * n) / (nA[x] + nE[y]); if (n > 1 && s >= 0.4) (best[x] = best[x] || []).push([s, y]); }
  const dict = {};
  for (const [x, l] of Object.entries(best)) { l.sort((a, z) => z[0] - a[0]); dict[x] = l.slice(0, 2).filter((y) => y[0] >= l[0][0] * 0.8).map((y) => y[1]); }
  for (const [e, a] of Object.entries(ddi.ar)) { const w = words(a); if (w.length === 1) dict[w[0]] = words(e); }
  fs.writeFileSync(path.join(OUT, 'words.json'), JSON.stringify(dict));
}
// the sections on a patient of a special group with an infection, the ones named after the group first (duck.js groupNotes)
{
  const of = (d) => `${d.c} ${d.ce || ''} ${d.h} ${d.en}`;
  const rows = docs.filter((d) => d.c && found(d.t).some((x) => !x.cls)).map((d) => { const top = groupsOf(`${d.h} ${d.en}`); // a condition that is no infection is read from the titles only, and the group from a line with a drug in it
    const ill = condsOf(of(d)), inf = ill.some(isInfection) || !ill.length, gs = inf ? groupsOf(`${d.h} ${d.en}\n${d.t}`) : Array.from(new Set([...top, ...cols(d.t).split(/\n|؛/).filter((u) => found(u).length).flatMap((u) => [...groupsOf(u), ...(speaksOf(u, ["hf"]) ? ["hf"] : [])])]));
    return [d.i, gs, ill.length ? ill : illsOf(d.t), (inf ? top.length : 0) || (inf ? 0 : top.length * 2 || gs.some((g) => rowOf(d, [g])))  * 1]; }).filter((r) => r[1].length && r[2].length);
  // a patient with an allergy: the sections with a row on it, or with other antibiotics for the infection, first the rows (allergyRow)
  const ask = [['al:pen', 'penicillin allergy, severe'], ['al:sulfa', 'sulfa allergy, severe']], ills = ['cystitis', 'pneumonia', 'sinusitis', 'cellulitis', 'chlamydia', 'diarrhoea', 'meningitis', 'dental'];
  const al = ask.flatMap(([k, w]) => ills.flatMap((x, i) => docs.filter((d) => d.c).map((d) => [d, allergyRow(`${w}, ${x}, which antibiotic?`, [d])]).filter((y) => y[1]).map(([d, r]) => [d.i, [k], [i], / option/.test(r) ? 2 : 1]))).sort((a, z) => z[3] - a[3] || a[0] - z[0]);
  fs.writeFileSync(path.join(OUT, 'grp.json'), JSON.stringify([...rows.sort((a, z) => z[3] - a[3] || a[0] - z[0]), ...al].map((r) => r.slice(0, 3))));
}
{
  const dir = path.resolve(ROOT, '../../workers/transfer/solved'), Q = Array.from({ length: 64 }, () => ({})), two = new Set();
  let n = 0;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json') && !/-hold\.json$/.test(x)).sort()) for (const x of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) {
    const k = await keyOf(x.q, x.o);
    if (!k || two.has(k)) continue;
    const q = Q[shardOf(k)], a = ansOf(x);
    if (q[k] && !(q[k][0].t && a.t) && sayOf(q[k][0]) !== sayOf(a)) { delete q[k]; two.add(k); n -= 1; continue; }   // two answers for one question: neither
    if (!q[k]) { q[k] = [a, x.e || '', f.replace('.json', ''), x.q, x.o, ...(x.p ? [1] : [])]; n += 1; }
  }
  // …and by its parts, for one read with a letter wrong, with the words that exist (every notes section, the held questions too)
  const P = Array.from({ length: 8 }, () => ({})), W = new Set(docs.flatMap((d) => wordsOf(`${d.h} ${d.en || ''} ${d.t}`)));
  for (const q of Q) for (const [k, x] of Object.entries(q)) for (const p of await piecesOf(x[3], x[4])) (P[pieceShard(p)][p] = P[pieceShard(p)][p] || []).push(k);
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) for (const x of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) wordsOf(`${x.q} ${x.o.join(' ')}`).forEach((w) => W.add(w));
  fs.mkdirSync(path.join(OUT, 'q'));
  Q.forEach((q, i) => fs.writeFileSync(path.join(OUT, 'q', `${String(i).padStart(2, '0')}.json`), JSON.stringify(q)));
  P.forEach((p, i) => fs.writeFileSync(path.join(OUT, 'q', `p${i}.json`), JSON.stringify(p)));
  fs.writeFileSync(path.join(OUT, 'q', 'words.json'), JSON.stringify(` ${Array.from(W).join(' ')} `));
  fs.writeFileSync(path.join(OUT, 'q', 'n.json'), String(n));   // for «استهلاك Quack» on /dev/quack
  console.log(`solved questions: ${n}`);
}
const PART = 6, chaps = new Map();
for (const d of docs) if (d.c) { const k = d.r + '|' + d.c; if (!chaps.has(k)) chaps.set(k, []); chaps.get(k).push(d.i); }
fs.writeFileSync(path.join(OUT, 'chap.json'), JSON.stringify(Array.from(chaps.values()).flatMap((l) => Array.from({ length: Math.ceil(l.length / PART) }, (_, k) => l.slice(k * PART, (k + 1) * PART)))));
const kb = Math.round(fs.statSync(path.join(OUT, 'search.json')).size / 1024);
console.log(`duck index: ${docs.length} sections from ${FILES.length} challenges, search.json ${kb} KB`);
