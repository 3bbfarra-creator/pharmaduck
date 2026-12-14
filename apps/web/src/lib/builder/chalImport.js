/* «ارفع تحدي من برّا الموقع» (owner, 2026-12-14: «خلي الموقع يبني التحدي من الرابط بنفس نظام التحديات الموجود، مش كأنها
   لعبة… بس انه الشكل يكون زي الباقي»). The uploaded HTML is not played as it is: the site reads its content and builds
   a challenge in its own format, drawn by components/CustomChallenge.jsx like every challenge built on the site — the
   «الشرح» in the shared notes format (public/challenge/notes-blocks.js), «تحدّى نفسك» stages with stars, «امتحانات سابقة»,
   and «ألعاب» made from the notes (lib/builder/games.js). No AI: fixed rules, in this order —
     1. a JSON block in the page: <script type="application/json" id="pd-challenge">{ sections, questions, past }</script>
     2. the data in its code: arrays the page keeps (SECS/sections/notes…, QS/questions/quiz…, PAST/past), read by running
        the page hidden in the sandbox (lib/builder/extgame.js buildDoc with `probe`, which posts them back)
     3. the page itself, after its code ran (and then as uploaded): each .pd-sec / <section> / h2–h3 heading is a section
        (.pd-en English, .pd-idea «الفكرة», lists → نقاط, «English: عربي» lines → مصطلحات, tables → مقارنة, .pd-key → 🔑);
        each .pd-q / [data-q] is a question (options .pd-opt or li, the right one data-a or .ok/.right/[data-right], .pd-why)
   The result: { chapters, sections, questions, past, how, notes: [what to look at], scenes: [site scenes to check] }.
   Moving scenes (owner, 2026-12-14: «بدي الأول»): a section may say `scene` — either a scene of the site by its name
   (public/challenge/scenes/<name>.js, with its tab after «:», e.g. 'pk:oral'; the upload page checks the file is there) or
   one of the four templates of scenes/steps.js ('steps' | 'cycle' | 'compare' | 'organ', with `organ` from TPL_ORGANS),
   whose data comes from the section's own blocks here (tplOf), stored in the section as `tpl` like pages.js sceneOf. */

import { hash } from './rules';

const T = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const LATIN = /^[\x20-\x7EÀ-ɏͰ-Ͽ‐-‧⁰-₟±×→←↑↓≥≤°µ]+$/;
const isLatin = (s) => !!T(s) && LATIN.test(T(s));
const hasAr = (s) => /[؀-ۿ]/.test(String(s || ''));
const arr = (v) => (Array.isArray(v) ? v : []);
const BLOCK_KINDS = ['steps', 'terms', 'vs', 'key', 'chips', 'flow', 'pts'];
export const SCENE_TPL = ['steps', 'cycle', 'compare', 'organ'];
export const TPL_ORGANS = ['brain', 'heart', 'lung', 'liver', 'kidney', 'gut', 'stomach', 'nerve', 'bone', 'gall'];
const SCENE_RE = /^[a-z][a-z0-9]*(?::[a-z0-9-]+)?$/;
const TPL_NAME = { steps: ['الخطوات', 'The steps'], cycle: ['الدورة', 'The cycle'], compare: ['المقارنة', 'Side by side'], organ: ['العضو المتأثر', 'The organ'] };
const biPair = (x) => (Array.isArray(x) ? [T(x[0]), T(x[1])] : (() => { const v = T(x), k = v.indexOf('|'); return k < 0 ? [v, ''] : [T(v.slice(0, k)), T(v.slice(k + 1))]; })());
/* a template scene's data from the section's own blocks (the same shapes scenes/steps.js reads); null when there is not enough */
function tplOf(s, salt) {
  const kind = s.scene, base = { kind, title: s.h || s.en, titleEn: s.en, organ: TPL_ORGANS.includes(s.organ) ? s.organ : 'liver', tab: TPL_NAME[kind] };
  let tpl = null;
  if (kind === 'steps' || kind === 'cycle') {
    const b = s.blocks.find((x) => (x.k === 'steps' || x.k === 'flow') && x.i.length >= 3);
    if (b) tpl = { ...base, steps: b.i.slice(0, 6).map(biPair).map(([a, e]) => [a || e, a ? e : '']) };
  }
  if (kind === 'compare') {
    const b = s.blocks.find((x) => x.k === 'vs' && x.th.length >= 3 && x.rows.length >= 2);
    if (b) tpl = { ...base, cols: [biPair(b.th[1]), biPair(b.th[2])], rows: b.rows.slice(0, 4).map((r) => [biPair(r[0])[0], biPair(r[1] || '—')[0], biPair(r[2] || '—')[0]]) };
  }
  if (kind === 'organ') { const b = s.blocks.find((x) => x.k === 'pts' && x.i.length >= 3); if (b) tpl = { ...base, fx: b.i.slice(0, 5).map(biPair) }; }
  return tpl ? { scene: `tpl-${hash(`up|${salt}`)}`, tpl } : null;
}
const TPL_NEED = { steps: 'خطوات أو تسلسل (3 على الأقل)', cycle: 'خطوات أو تسلسل (3 على الأقل)', compare: 'جدول مقارنة بثلاث أعمدة وصفّين على الأقل', organ: 'نقاط (3 على الأقل)' };

export const PROBE_NAMES = ['PD_CHALLENGE', 'pdChallenge', 'CHALLENGE', 'challenge', 'DATA', 'data',
  'SECS', 'SECTIONS', 'sections', 'secs', 'NOTES', 'notes', 'LESSONS', 'lessons', 'CHAPTERS', 'chapters',
  'QS', 'QUESTIONS', 'questions', 'qs', 'QUIZ', 'quiz', 'PAST', 'past', 'pastQs', 'PAST_QS'];

/* ---------- reading one section / one question, whatever the field names ---------- */
const pickStr = (o, keys) => { for (const k of keys) if (o && typeof o[k] === 'string' && T(o[k])) return T(o[k]); return ''; };
const pickArr = (o, keys) => { for (const k of keys) if (o && Array.isArray(o[k]) && o[k].length) return o[k]; return null; };
function lineToBlockItem(s) {
  // «English term: عربي» (or – / =) with a short Latin term → a «مصطلحات» row
  const m = T(s).match(/^([^:=–—]{1,60})\s*[:=–—]\s*(.+)$/);
  if (m && isLatin(m[1]) && m[1].split(' ').length <= 6 && hasAr(m[2])) return ['term', [T(m[1]), T(m[2])]];
  return ['pt', T(s)];
}
function blocksFromLines(lines, extra = {}) {
  const pts = [], terms = [];
  lines.map(T).filter(Boolean).forEach((l) => { const [k, v] = lineToBlockItem(l); if (k === 'term') terms.push(v); else pts.push(v); });
  const out = [];
  if (terms.length) out.push({ k: 'terms', i: terms });
  if (pts.length) out.push({ k: 'pts', i: pts.slice(0, 30) });
  if (extra.key) out.push({ k: 'key', b: T(extra.key) });
  return out;
}
function cleanBlocks(bs) {
  return arr(bs).filter((b) => b && BLOCK_KINDS.includes(b.k)).map((b) => {
    const sl = T(b.sl) ? { sl: T(b.sl) } : {};   // a block's own slides, like the site's challenges
    if (b.k === 'key') return T(b.b) ? { k: 'key', b: T(b.b), ...sl } : null;
    if (b.k === 'vs') return Array.isArray(b.th) && Array.isArray(b.rows) ? { k: 'vs', t: T(b.t), th: b.th.map(T), rows: b.rows.filter(Array.isArray).map((r) => r.map(T)), ...sl } : null;
    const i = arr(b.i).map((x) => (Array.isArray(x) ? x.map(T) : T(x))).filter((x) => (Array.isArray(x) ? x[0] : x));
    return i.length ? { k: b.k, ...(T(b.t) ? { t: T(b.t) } : {}), i, ...sl } : null;
  }).filter(Boolean);
}
export function readSection(o) {
  if (!o || typeof o !== 'object') return null;
  let h = pickStr(o, ['h', 'title', 'heading', 't', 'name', 'ar']);
  let en = pickStr(o, ['en', 'english', 'sub', 'subtitle']);
  if (!en && isLatin(h)) { en = h; h = ''; }
  const idea = pickStr(o, ['idea', 'summary', 'intro', 'lead']);
  let blocks = cleanBlocks(o.blocks);
  if (!blocks.length) {
    const lines = pickArr(o, ['pts', 'points', 'items', 'bullets', 'list', 'notes', 'lines']) || [];
    const text = pickStr(o, ['text', 'body', 'content', 'desc', 'description']);
    const all = [...lines.map((x) => (typeof x === 'string' ? x : pickStr(x, ['t', 'text', 'ar']))), ...(text ? text.split(/(?<=[.!؟?])\s+|\n+/) : [])];
    blocks = blocksFromLines(all, { key: pickStr(o, ['key', 'important', 'note']) });
    const terms = pickArr(o, ['terms', 'glossary']);
    if (terms) { const i = terms.map((x) => (Array.isArray(x) ? [T(x[0]), T(x[1])] : [pickStr(x, ['en', 'term']), pickStr(x, ['ar', 'def', 'meaning'])])).filter((x) => x[0] && x[1]); if (i.length) blocks.unshift({ k: 'terms', i }); }
  }
  if (!h && !en) return null;
  if (!blocks.length && !idea) return null;
  const chap = pickStr(o, ['ch', 'chapter', 'part', 'unit']) || (typeof o.ch === 'number' ? String(o.ch) : '');
  return { h, en, idea, blocks, chap, sl: pickStr(o, ['sl', 'slides']), scene: pickStr(o, ['scene']).toLowerCase(), organ: pickStr(o, ['organ']).toLowerCase() };
}
export function readQuestion(o) {
  if (!o || typeof o !== 'object') return null;
  const q = pickStr(o, ['q', 'question', 'text', 'stem', 'title']);
  const opts = (pickArr(o, ['o', 'options', 'choices', 'answers', 'opts']) || []).map((x) => (typeof x === 'string' || typeof x === 'number' ? T(x) : pickStr(x, ['t', 'text', 'label']))).filter(Boolean);
  if (!q || opts.length < 2) return null;
  let a = -1;
  const raw = o.a != null ? o.a : o.answer != null ? o.answer : o.correct != null ? o.correct : o.right;
  if (typeof raw === 'number' && raw >= 0 && raw < opts.length) a = raw;
  else if (typeof raw === 'string') { const k = opts.findIndex((x) => T(x) === T(raw)); a = k >= 0 ? k : (/^\d+$/.test(raw) && +raw < opts.length ? +raw : /^[a-e]$/i.test(T(raw)) ? 'abcde'.indexOf(T(raw).toLowerCase()) : -1); }
  else { const objs = pickArr(o, ['o', 'options', 'choices', 'answers']) || []; const k = objs.findIndex((x) => x && typeof x === 'object' && (x.correct || x.right || x.ok)); if (k >= 0) a = k; }
  const e = pickStr(o, ['e', 'why', 'exp', 'explain', 'explanation', 'reason']);
  const sec = typeof o.sec === 'number' ? o.sec : typeof o.section === 'number' ? o.section : null;
  const past = !!(o.past || o.exam || /past|exam|سابق/i.test(String(o.src || o.source || '')));
  return { q, o: opts.slice(0, 6), a, e, sec, past, l: [1, 2, 3].includes(o.l) ? o.l : null };
}

/* ---------- 1. the JSON block ---------- */
function fromJson(html) {
  const m = String(html || '').match(/<script[^>]*id\s*=\s*["']pd-challenge["'][^>]*>([\s\S]*?)<\/script>/i);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch { return { bad: true }; }
}
/* ---------- 2. the data the code keeps (from the probe) ---------- */
function looksSections(v) { return Array.isArray(v) && v.length && v.filter((x) => readSection(x)).length >= Math.max(1, v.length * 0.6); }
function looksQuestions(v) { return Array.isArray(v) && v.length && v.filter((x) => readQuestion(x)).length >= Math.max(1, v.length * 0.6); }
function fromVars(vars) {
  const out = { sections: null, questions: null, past: null };
  const consider = (name, v) => {
    if (!v || typeof v !== 'object') return;
    if (!Array.isArray(v)) { ['sections', 'secs', 'notes', 'lessons'].forEach((k) => consider(k, v[k])); ['questions', 'qs', 'quiz'].forEach((k) => consider(k, v[k])); consider('past', v.past); return; }
    if (/past/i.test(name) && looksQuestions(v)) { if (!out.past) out.past = v; return; }
    if (looksQuestions(v)) { if (!out.questions || v.length > out.questions.length) out.questions = v; return; }
    if (looksSections(v)) { if (!out.sections || v.length > out.sections.length) out.sections = v; }
  };
  Object.entries(vars || {}).forEach(([k, v]) => consider(k, v));
  return out;
}
/* ---------- 3. the page ---------- */
function fromDom(html) {
  const d = new DOMParser().parseFromString(String(html || ''), 'text/html');
  d.querySelectorAll('script,style,noscript,template,svg').forEach((n) => n.remove());
  const txt = (el) => T(el && el.textContent);
  // questions first, so their options don't count as notes
  const qs = [];
  d.querySelectorAll('.pd-q,[data-q]').forEach((el) => {
    const opts = [...el.querySelectorAll('.pd-opt, li, button')];
    let a = el.hasAttribute('data-a') ? +el.getAttribute('data-a') : opts.findIndex((o) => o.matches('.ok,.right,[data-right],[data-correct]'));
    const q = el.getAttribute('data-q') || txt(el.querySelector('b,strong,h3,h4,p'));
    const why = txt(el.querySelector('.pd-why'));
    const r = readQuestion({ q, o: opts.map(txt), a: Number.isFinite(a) ? a : -1, e: why });
    if (r) qs.push(r);
    el.remove();
  });
  const secs = [];
  const readEl = (el, headEl) => {
    const h = txt(headEl);
    const en = txt(el.querySelector('.pd-en'));
    const idea = txt(el.querySelector('.pd-idea'));
    const key = txt(el.querySelector('.pd-key'));
    const lines = [...el.querySelectorAll('li')].map(txt);
    el.querySelectorAll('p').forEach((p) => { if (!p.closest('li') && !p.matches('.pd-en,.pd-idea,.pd-key,.pd-why')) lines.push(...txt(p).split(/(?<=[.!؟?])\s+/)); });
    const blocks = blocksFromLines(lines, { key });
    el.querySelectorAll('table').forEach((tb) => {
      const rows = [...tb.querySelectorAll('tr')].map((tr) => [...tr.children].map(txt));
      if (rows.length > 1 && rows[0].length >= 2) blocks.push({ k: 'vs', th: rows[0], rows: rows.slice(1).filter((r) => r.length === rows[0].length) });
    });
    const s = readSection({ h, en, idea, blocks });
    if (s) secs.push(s);
  };
  const boxes = [...d.querySelectorAll('.pd-sec, section')].filter((el) => el.querySelector('h1,h2,h3,h4') && !el.querySelector('.pd-sec, section'));
  if (boxes.length) boxes.forEach((el) => readEl(el, el.querySelector('h1,h2,h3,h4')));
  else {
    // no section boxes: every h2/h3 starts a section that runs to the next one
    const heads = [...d.body.querySelectorAll('h2,h3')];
    heads.forEach((hd, n) => {
      const box = d.createElement('div');
      let el = hd.nextElementSibling;
      while (el && el !== heads[n + 1] && !el.querySelector('h2,h3')) { box.appendChild(el.cloneNode(true)); el = el.nextElementSibling; }
      readEl(box, hd);
    });
  }
  return { sections: secs, questions: qs };
}

/* ---------- putting it together in the site's challenge format ---------- */
const words = (s) => new Set(T(s).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2));
function bestSection(q, secs) {
  const qw = words(`${q.q} ${q.o.join(' ')} ${q.e}`);
  let best = 0, at = 0;
  secs.forEach((s, i) => {
    const sw = words(`${s.h} ${s.en} ${s.idea} ${JSON.stringify(s.blocks)}`);
    let n = 0; qw.forEach((w) => { if (sw.has(w)) n++; });
    if (n > best) { best = n; at = i; }
  });
  return at;
}
export function toChallenge(raw, title) {
  const notes = [];
  const secs = arr(raw.sections).map(readSection).filter(Boolean);
  let qs = arr(raw.questions).map(readQuestion).filter(Boolean);
  let past = arr(raw.past).map(readQuestion).filter(Boolean);
  past = [...past, ...qs.filter((q) => q.past)];
  qs = qs.filter((q) => !q.past);
  const noAns = [...qs, ...past].filter((q) => q.a < 0).length;
  if (noAns) notes.push(`${noAns} سؤال ما لقينا جوابه الصح، فما انضافوا.`);
  qs = qs.filter((q) => q.a >= 0); past = past.filter((q) => q.a >= 0);
  // chapters: the developer's own (a ch/chapter field), else one for up to 8 sections, else 6 sections each
  const chapters = [], sections = [];
  const named = secs.some((s) => s.chap);
  secs.forEach((s, i) => {
    let cid;
    if (named) { const key = s.chap || (chapters[chapters.length - 1] || {}).key || '1'; let c = chapters.find((x) => x.key === key); if (!c) { c = { id: `c${chapters.length + 1}`, key, t: /^\d+$/.test(key) ? '' : key }; chapters.push(c); } cid = c.id; }
    else if (secs.length <= 8) { if (!chapters.length) chapters.push({ id: 'c1', t: '', one: true }); cid = 'c1'; }   // named after the challenge when it is saved
    else { const n = Math.floor(i / 6); if (!chapters[n]) chapters.push({ id: `c${n + 1}`, t: '' }); cid = chapters[n].id; }
    let sc = {};
    if (s.scene) {
      if (SCENE_TPL.includes(s.scene)) { sc = tplOf(s, `${title || ''}|${i}|${s.h}|${s.en}`) || {}; if (!sc.scene) notes.push(`مشهد «${s.h || s.en}» ما انعمل: قالب «${TPL_NAME[s.scene][0]}» بدو ${TPL_NEED[s.scene]} بنفس القسم.`); }
      else if (SCENE_RE.test(s.scene) && !/^tpl-/.test(s.scene)) sc = { scene: s.scene };
      else notes.push(`مشهد «${s.scene}» مش اسم مشهد صحيح، فانشال.`);
    }
    sections.push({ id: `s${i + 1}`, ch: cid, h: s.h, en: s.en, sl: s.sl, idea: s.idea || (s.blocks[0] && s.blocks[0].k === 'pts' ? s.blocks[0].i[0] : ''), blocks: s.blocks, ...sc });
  });
  chapters.forEach((c, n) => { if (!c.t && !c.one) { const first = sections.find((s) => s.ch === c.id); c.t = (first && (first.h || first.en)) || `الجزء ${n + 1}`; } delete c.key; });
  const secOf = (q) => (sections.length ? sections[q.sec != null && q.sec >= 0 && q.sec < sections.length ? q.sec : q.sec != null && q.sec >= 1 && q.sec <= sections.length ? q.sec - 1 : bestSection(q, sections)].id : '');
  // stages: «صح ولا غلط» for two-choice true/false questions, the rest alternate between the first two stages of a chapter
  const count = {};
  const questions = qs.map((q, i) => {
    const sec = secOf(q), c = (sections.find((s) => s.id === sec) || {}).ch;
    const tf = q.o.length === 2 && q.o.every((o) => /^(صح|غلط|صحيح|خطأ|خاطئ|true|false|t|f)$/i.test(T(o)));
    count[c] = (count[c] || 0) + 1;
    return { id: `q${i + 1}`, sec, l: q.l || (tf ? 3 : (count[c] % 2) + 1), q: q.q, o: q.o, a: q.a, e: q.e, src: 'dev' };
  });
  const pastQs = past.map((q, i) => ({ id: `p${i + 1}`, sec: secOf(q), l: 1, q: q.q, o: q.o, a: q.a, e: q.e, src: 'past' }));
  if (!sections.length) notes.push('ما لقينا أقسام شرح.');
  if (sections.length && !questions.length && !pastQs.length) notes.push('ما لقينا أسئلة: التحدي بيطلع بالشرح وألعابه بس.');
  const thin = sections.filter((s) => !s.idea).length;
  if (thin) notes.push(`${thin} قسم بدون سطر «الفكرة».`);
  const scenes = [...new Set(sections.filter((s) => s.scene && !s.tpl).map((s) => s.scene.split(':')[0]))];
  return { chapters, sections, questions, past: pastQs, notes, scenes };
}

/* the whole import: the JSON block, else what the probe found in the code, else the page as it ran, else as uploaded */
/* ---------- the pathophysiology format (owner, 2026-12-14: «شايف تحدي الباثوفسيو؟ اكتب البرومبت منه بنفس التسميات ونفس شو
   انعمل فيه»): the pd-challenge block holds what pathophys-data.js, pathophys-qbank.js and pathophys-games.js hold —
     chapters [{ id, t: English, ar, ic, boss, guard }], lessons { id: { sum, sec: [sections], tip } },
     qbank { id: [[level 1–4, section number from 1, q, options, right index, explanation], …] },
     past [[src, chapter id, section number, q, options, right index, explanation], …], exams { src: [name, icon, line] },
     games { chain, clinic, lab, twin, arrow, body, why } (the shapes in the header of pathophys-games.js),
     and d, hero, ranks for the challenge's front page.
   toSubject() checks every part and keeps what is right; the result is ch.kind 'subject', run by subject.js through
   components/SubjectChallenge.jsx. ---------- */
export const SUBJ_GAMES = ['chain', 'clinic', 'lab', 'twin', 'arrow', 'body', 'why'];
export const BODY_ORGANS = ['brain', 'eye', 'pituitary', 'thyroid', 'esoph', 'lung', 'heart', 'liver', 'gall', 'stomach', 'pancreas', 'adrenal', 'kidney', 'intestine', 'colon', 'bladder', 'vessel', 'skin', 'bone', 'nerve', 'foot'];
export const isSubject = (j) => !!j && Array.isArray(j.chapters) && !!(j.lessons || j.qbank);
const idOf = (v, d) => (String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24) || d);
const strs = (v, min) => { const x = arr(v).map(T).filter(Boolean); return x.length >= (min || 1) ? x : null; };
const slOf = (v) => T(Array.isArray(v) ? v.join('، ') : v);
function oneQ(q, o, a, e) {
  const opts = arr(o).map(T).filter(Boolean).slice(0, 6);
  let k = typeof a === 'number' ? a : /^\d+$/.test(T(a)) ? +T(a) : opts.findIndex((x) => x.toLowerCase() === T(a).toLowerCase());
  return T(q) && opts.length >= 2 && k >= 0 && k < opts.length ? { q: T(q), o: opts, a: k, e: T(e) } : null;
}
function gameItem(type, x, chs) {
  if (!x || typeof x !== 'object' || !chs.has(x.ch)) return null;
  const base = { ch: x.ch, sl: slOf(x.sl) };
  const n = (v) => (typeof v === 'number' ? v : NaN);
  switch (type) {
    case 'chain': { const steps = strs(x.steps, 3); return steps && T(x.t) ? { ...base, t: T(x.t), steps: steps.slice(0, 8), decoy: T(x.decoy), why: T(x.why) } : null; }
    case 'clinic': { const clues = strs(x.clues, 2), o = strs(x.o, 2); const c = n(x.c); return clues && o && c >= 0 && c < o.length ? { ...base, clues, dx: T(x.dx) || o[c], o, c, why: T(x.why) } : null; }
    case 'lab': {
      const labs = arr(x.labs).filter((r) => Array.isArray(r) && T(r[0]) && [1, 0, -1].includes(r[2])).map((r) => [T(r[0]), T(r[1]), r[2]]);
      const o = strs(x.o, 2), c = n(x.c);
      return labs.length >= 2 && o && c >= 0 && c < o.length ? { ...base, labs, q: T(x.q) || 'شو التشخيص؟', o, c, organ: BODY_ORGANS.includes(x.organ) ? x.organ : '', why: T(x.why) } : null;
    }
    case 'twin': { const items = arr(x.items).filter((r) => Array.isArray(r) && T(r[0]) && [0, 1].includes(r[1])).map((r) => [T(r[0]), r[1]]); return T(x.a) && T(x.b) && items.length >= 4 ? { ...base, a: T(x.a), b: T(x.b), items } : null; }
    case 'arrow': { const items = arr(x.items).filter((r) => Array.isArray(r) && T(r[0]) && [1, 0, -1].includes(r[1])).map((r) => [T(r[0]), r[1]]); return T(x.t) && items.length >= 3 ? { ...base, t: T(x.t), items, why: T(x.why) } : null; }
    case 'body': {
      const then = arr(x.then).filter((o) => BODY_ORGANS.includes(o) && o !== x.start);
      const why = {}; Object.keys(x.why || {}).forEach((k) => { if (BODY_ORGANS.includes(k) && T(x.why[k])) why[k] = T(x.why[k]); });
      return T(x.t) && BODY_ORGANS.includes(x.start) && then.length >= 1 ? { ...base, t: T(x.t), start: x.start, then, why } : null;
    }
    case 'why': { const o = strs(x.o, 3), c = n(x.c); return T(x.q) && o && c >= 0 && c < o.length ? { ...base, q: T(x.q), o, c, why: T(x.why) } : null; }
    default: return null;
  }
}
export function toSubject(raw, title) {
  const notes = [], chapters = [], sections = [], seen = new Set();
  arr(raw.chapters).forEach((c, i) => {
    if (!c || typeof c !== 'object') return;
    let id = idOf(c.id, `c${i + 1}`); while (seen.has(id)) id += 'x';
    const L = (raw.lessons || {})[c.id] || {};
    const secs = arr(L.sec || L.sections).map(readSection).filter((s) => s && (s.h || s.en) && s.blocks.length);
    if (!secs.length) { notes.push(`المحاضرة «${T(c.ar) || T(c.t) || id}» ما إلها شرح، فما انضافت.`); return; }
    seen.add(id);
    chapters.push({ id, src: c.id, t: T(c.ar) || T(c.t), en: T(c.t) || T(c.en), ic: T(c.ic) || '📘', boss: T(c.boss) || 'الزعيم', guard: T(c.guard) || T(c.ar) || T(c.t), sum: T(L.sum), tip: T(L.tip) });
    secs.forEach((s, k) => {
      let sc = {};
      if (s.scene) {
        if (SCENE_TPL.includes(s.scene)) { sc = tplOf(s, `${title || raw.title || ''}|${id}|${k}|${s.h}|${s.en}`) || {}; if (!sc.scene) notes.push(`مشهد «${s.h || s.en}» ما انعمل: قالب «${TPL_NAME[s.scene][0]}» بدو ${TPL_NEED[s.scene]} بنفس القسم.`); }
        else if (SCENE_RE.test(s.scene) && !/^tpl-/.test(s.scene)) sc = { scene: s.scene };
        else notes.push(`مشهد «${s.scene}» مش اسم مشهد صحيح، فانشال.`);
      }
      sections.push({ id: `s${sections.length + 1}`, ch: id, h: s.h, en: s.en, sl: s.sl, idea: s.idea || '', blocks: s.blocks, ...sc });
    });
  });
  const chId = {}; chapters.forEach((c) => { chId[c.src] = c.id; chId[c.id] = c.id; });
  const nSec = (id) => sections.filter((s) => s.ch === id).length;
  const secIn = (id, v) => { const k = parseInt(v, 10); return k >= 1 && k <= nSec(id) ? k : 1; };
  const questions = [];
  let badQ = 0;
  Object.keys(raw.qbank || {}).forEach((k) => {
    const id = chId[k]; if (!id) { badQ += arr(raw.qbank[k]).length; return; }
    arr(raw.qbank[k]).forEach((r) => {
      const x = Array.isArray(r) ? { l: r[0], sec: r[1], q: r[2], o: r[3], a: r[4], e: r[5] } : r || {};
      const one = oneQ(x.q, x.o, x.a, x.e || x.why); const l = +x.l;
      if (one && [1, 2, 3, 4].includes(l)) questions.push({ ch: id, l, sec: secIn(id, x.sec), ...one }); else badQ++;
    });
  });
  const past = [];
  let badP = 0;
  arr(raw.past).forEach((r) => {
    const x = Array.isArray(r) ? { src: r[0], ch: r[1], sec: r[2], q: r[3], o: r[4], a: r[5], e: r[6] } : r || {};
    const id = chId[x.ch] || (chapters[0] && chapters[0].id); const one = oneQ(x.q, x.o, x.a, x.e || x.why);
    if (one && id) past.push({ src: idOf(x.src, 'past'), ch: id, sec: secIn(id, x.sec), ...one }); else badP++;
  });
  const exams = {};
  [...new Set(past.map((q) => q.src))].forEach((k) => {
    const e = (raw.exams || {})[k], d = { mid: 'الميد', final: 'الفاينل', quiz: 'كويز', first: 'الفيرست', second: 'السكند' }[k.replace(/\d+$/, '')];
    exams[k] = Array.isArray(e) ? [T(e[0]) || k, T(e[1]) || '📄', T(e[2])] : e && typeof e === 'object' ? [T(e.name || e.t) || k, T(e.ic) || '📄', T(e.d)] : [d ? `امتحان ${d}` : k, '📄', ''];
  });
  const games = {}, chs = new Set(chapters.map((c) => c.id));
  SUBJ_GAMES.forEach((g) => {
    const list = arr((raw.games || {})[g]).map((x) => (x && typeof x === 'object' ? { ...x, ch: chId[x.ch] } : x));
    const ok = list.map((x) => gameItem(g, x, chs)).filter(Boolean).map((x, i) => ({ id: `${g}${i + 1}`, ...x }));
    if (list.length > ok.length) notes.push(`${list.length - ok.length} جولة من «${SUBJ_NAMES[g]}» ناقصة أو مش بشكلها، فما انضافت.`);
    if (ok.length) games[g] = ok;
  });
  if (badQ) notes.push(`${badQ} سؤال مراحل ناقص (المرحلة، الخيارات، أو الجواب الصح) أو لمحاضرة مش موجودة، فما انضاف.`);
  if (badP) notes.push(`${badP} سؤال سابق ناقص، فما انضاف.`);
  if (!questions.length) notes.push('ما في أسئلة مراحل.');
  chapters.forEach((c) => { const ls = [1, 2, 3, 4].filter((l) => !questions.some((q) => q.ch === c.id && q.l === l)); if (ls.length) notes.push(`«${c.t}» ناقصها أسئلة المرحلة ${ls.join(' و')}.`); });
  const ranks = arr(raw.ranks).filter((r) => Array.isArray(r) && typeof r[0] === 'number' && T(r[1])).map((r) => [r[0], T(r[1]), T(r[2]) || '⭐']);
  const scenes = [...new Set(sections.filter((s) => s.scene && !s.tpl).map((s) => s.scene.split(':')[0]))];
  return {
    kind: 'subject', chapters: chapters.map(({ src, ...c }) => c), sections, questions, past, notes, scenes,
    subj: { d: T(raw.d), hero: T(raw.hero), ranks: ranks.length >= 2 ? ranks : null, exams, games },
    title: T(raw.title), en: T(raw.en),
  };
}
/* the challenge's own games (owner, 2026-12-14: «لا تخليه يسوي نفسها، خلي اداة الذكاء تسوي العاب حسب المادة وشو بتحتاج
   المادة»): each one a small page in its own <template id="pd-game-<id>" data-name data-ic data-d data-ch> block of the
   uploaded file — a template keeps its scripts asleep, and any </script> inside it stays its own. They play in
   «طبّق معلوماتك» through components/ExtGame.jsx, in the same sandbox as the developers' outside games. */
export const XGAME_MAX = 8, XGAME_SIZE = 400000;
const attrOf = (a, k) => { const m = new RegExp(`\\b${k}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(a || ''); return m ? T(m[2] != null ? m[2] : m[3]) : ''; };
export function readGames(html) {
  const games = [], notes = [], seen = new Set();
  const re = /<template\b([^>]*\bid\s*=\s*["']pd-game-([\w-]+)["'][^>]*)>([\s\S]*?)<\/template>/gi;
  let m;
  while ((m = re.exec(String(html || '')))) {
    const id = idOf(m[2], `g${games.length + 1}`), body = m[3].trim(), name = attrOf(m[1], 'data-name');
    if (seen.has(id)) continue; seen.add(id);
    if (!name || body.length < 80) { notes.push(`اللعبة «${name || id}» ناقصها اسم أو كود، فما انضافت.`); continue; }
    if (body.length > XGAME_SIZE) { notes.push(`اللعبة «${name}» كبيرة كثير (أكثر من 400 KB)، فما انضافت.`); continue; }
    if (games.length >= XGAME_MAX) { notes.push(`أكثر من ${XGAME_MAX} ألعاب: «${name}» وما بعدها ما انضافوا.`); break; }
    games.push({ id, name, ic: attrOf(m[1], 'data-ic') || '🎮', d: attrOf(m[1], 'data-d'), ch: attrOf(m[1], 'data-ch'), html: body });
  }
  return { games, notes };
}
export const SUBJ_NAMES = { chain: 'سلسلة الدومينو', clinic: 'عيادة البطة', lab: 'المحقّق المخبري', twin: 'توأم الأمراض', arrow: 'فوق ولا تحت؟', body: 'خريطة الجسم', why: 'ليش بيصير هيك؟' };

export function importChallenge(html, probe, title) {
  const j = fromJson(html);
  if (j && !j.bad && isSubject(j)) {
    const r = toSubject(j, title), xg = readGames(html);
    r.subj.xgames = xg.games; r.notes.push(...xg.notes);
    return { ...r, how: 'subject' };
  }
  if (j && !j.bad && (j.sections || j.questions)) return { ...toChallenge(j, title), how: 'json' };
  /* the same data kept in the page's code (owner, 2026-12-14: Gemini built the whole app around «const DATA = { chapters,
     lessons, qbank, past… }» instead of the pd-challenge block): the probe hands it back, and it is read the same way */
  const sv = probe && probe.vars ? Object.values(probe.vars).find((x) => x && !Array.isArray(x) && isSubject(x)) : null;
  if (sv) {
    const r = toSubject(sv, title), xg = readGames(html);
    r.subj.xgames = xg.games; r.notes.push(...xg.notes);
    if (j && j.bad) r.notes.unshift('بلوك pd-challenge مش JSON صحيح، فقرينا البيانات من كود الصفحة.');
    return { ...r, how: 'subjcode' };
  }
  const v = fromVars(probe && probe.vars);
  const ran = probe && probe.html ? fromDom(probe.html) : { sections: [], questions: [] };
  const raw = fromDom(html);
  const sections = v.sections || (ran.sections.length ? ran.sections : raw.sections);
  const questions = v.questions || (ran.questions.length ? ran.questions : raw.questions);
  const how = v.sections || v.questions ? 'code' : ran.sections.length ? 'page' : 'html';
  const out = { ...toChallenge({ sections, questions, past: v.past || [] }, title), how };
  if (j && j.bad) out.notes.unshift('بلوك pd-challenge مش JSON صحيح، فقرينا الصفحة بدله.');
  return out;
}
export const HOW = { subject: 'من بلوك pd-challenge بصيغة فسيولوجية الأمراض', subjcode: 'من بيانات كود الصفحة بصيغة فسيولوجية الأمراض', json: 'من بلوك pd-challenge', code: 'من بيانات الكود (الأقسام والأسئلة)', page: 'من الصفحة بعد ما اشتغلت', html: 'من الصفحة' };

/* ---------- «الأجزاء» (owner, 2026-12-14: «بزيد بصفحة رفع التحدي خانة بتلزق فيها الأجزاء ورا بعض، والموقع بيجمعهم لملف واحد») ----------
   An AI chat can't write a whole challenge in one reply (Gemini gave up with «أنا مجرد نموذج لغوي»), so the prompt lets it
   answer in parts: each reply is its own pd-challenge block holding only some keys, and each game its own template.
   mergeParts() takes everything the developer pasted (whole replies, code fences and all, or several files), merges the
   blocks in order and gives back one page in the usual shape for importChallenge(). */
const PART_RE = /<script[^>]*id\s*=\s*["']pd-challenge["'][^>]*>([\s\S]*?)<\/script>/gi;
const FENCE_RE = /```(?:json)?\s*\n(\{[\s\S]*?\})\s*\n```/gi;
const TPL_RE = /<template\b[^>]*\bid\s*=\s*["'](pd-game-[^"']+)["'][^>]*>[\s\S]*?<\/template>/gi;
const KEYS = ['title', 'en', 'd', 'hero', 'ranks', 'chapters', 'lessons', 'qbank', 'past', 'exams', 'games'];
export function mergeParts(text) {
  const src = String(text || '');
  const notes = [], parts = [];
  let raw = [...src.matchAll(PART_RE)].map((m) => m[1]);
  if (!raw.length) raw = [...src.matchAll(FENCE_RE)].map((m) => m[1]);   // a reply that gave the data without the <script> around it
  raw.forEach((s, i) => {
    try {
      const j = JSON.parse(s.trim());
      if (j && typeof j === 'object' && !Array.isArray(j) && KEYS.some((k) => k in j)) parts.push(j);
      else notes.push(`الجزء ${i + 1} ما فيه ولا حقل من حقول التحدي.`);
    } catch {
      notes.push(`الجزء ${i + 1} مش JSON كامل (يمكن الرد انقطع بنصّه): اطلب من الذكاء يعيده.`);
    }
  });
  // a reply cut in the middle leaves an opening tag with no end: say so instead of quietly dropping it
  const open1 = (src.match(/<script[^>]*id\s*=\s*["']pd-challenge["']/gi) || []).length - [...src.matchAll(PART_RE)].length;
  const open2 = (src.match(/<template\b[^>]*\bid\s*=\s*["']pd-game-/gi) || []).length - [...src.matchAll(TPL_RE)].length;
  if (open1 > 0) notes.push(`${open1 === 1 ? 'جزء واحد' : `${open1} أجزاء`} مش مسكّر (الرد انقطع بنصّه): اطلب من الذكاء يعيده كامل.`);
  if (open2 > 0) notes.push(`${open2 === 1 ? 'لعبة وحدة' : `${open2} ألعاب`} مش مسكّرة (الرد انقطع بنصّها): اطلب من الذكاء يعيدها كاملة.`);
  const out = {};
  const seenQ = new Set();
  for (const p of parts) {
    ['title', 'en', 'd', 'hero'].forEach((k) => { if (!out[k] && typeof p[k] === 'string' && p[k].trim()) out[k] = p[k]; });
    if (!out.ranks && Array.isArray(p.ranks) && p.ranks.length) out.ranks = p.ranks;
    if (Array.isArray(p.chapters)) {
      out.chapters = out.chapters || [];
      p.chapters.forEach((c) => {
        const old = c && out.chapters.find((x) => x && x.id === c.id);
        if (old) Object.assign(old, c); else out.chapters.push(c);
      });
    }
    if (p.lessons && typeof p.lessons === 'object') {
      out.lessons = out.lessons || {};
      Object.entries(p.lessons).forEach(([id, l]) => {
        const old = out.lessons[id];
        if (old && Array.isArray(old.sec) && l && Array.isArray(l.sec)) out.lessons[id] = { ...old, ...l, sec: [...old.sec, ...l.sec] };
        else out.lessons[id] = { ...(old || {}), ...l };
      });
    }
    ['qbank', 'games'].forEach((k) => {
      if (!p[k] || typeof p[k] !== 'object') return;
      out[k] = out[k] || {};
      Object.entries(p[k]).forEach(([id, rows]) => { if (Array.isArray(rows)) out[k][id] = [...(out[k][id] || []), ...rows]; });
    });
    if (Array.isArray(p.past)) {
      out.past = out.past || [];
      p.past.forEach((r) => { const key = JSON.stringify(Array.isArray(r) ? r[3] : r && r.q); if (!seenQ.has(key)) { seenQ.add(key); out.past.push(r); } });
    }
    if (p.exams && typeof p.exams === 'object') out.exams = { ...(out.exams || {}), ...p.exams };
  }
  const tpl = new Map();
  for (const m of src.matchAll(TPL_RE)) tpl.set(m[1], m[0]);   // the same game pasted twice: the later one wins
  const nQ = Object.values(out.qbank || {}).reduce((a, r) => a + r.length, 0);
  const sum = { parts: parts.length, bad: raw.length - parts.length + Math.max(0, open1), chapters: (out.chapters || []).length, lessons: Object.keys(out.lessons || {}).length,
    questions: nQ, past: (out.past || []).length, games: tpl.size };
  if (parts.length && !out.chapters) notes.push('ما في ولا جزء فيه chapters: لازم أول جزء يكون فيه المحاضرات.');
  (out.chapters || []).forEach((c) => {
    if (!c || !c.id) return;
    if (!out.lessons || !out.lessons[c.id]) notes.push(`المحاضرة «${c.t || c.id}» ما إلها شرح بعد (lessons).`);
    if (!out.qbank || !out.qbank[c.id]) notes.push(`المحاضرة «${c.t || c.id}» ما إلها أسئلة بعد (qbank).`);
  });
  const esc = (s) => String(s || '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  const html = parts.length ? `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(out.title)}</title></head>
<body><h1>${esc(out.title)}</h1>
<script type="application/json" id="pd-challenge">${JSON.stringify(out).replace(/<\//g, '<\\/')}</script>
${[...tpl.values()].join('\n')}
</body></html>` : '';
  return { html, sum, notes };
}
