/* «ابني التحدي كامل» (owner, 2026-12-13): the Arabic a section needs, with no AI.
   1. The glossary (public/builder/glossary.json, made by scripts/pack-builder.py from the site's own challenges and scenes):
      a section's English title → the Arabic title the site already uses for it.
   2. What developers corrected before (/dc/dict on the server): every Arabic title a developer writes over a suggestion is
      learned for every challenge after it (learn()).
   3. Neither: the English is written in Arabic letters by rules (translit), the site's rule for medical terms
      («hepatotoxicity» → «هيباتوتوكسيسيتي»), and the section goes on the developer's list to look at.
   «الفكرة» comes from a template by what the section holds (ideaFor). */
import { dictGet, dictLearn } from '@/lib/devchal';

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
export const enKey = (en) => norm(en).toLowerCase()
  .replace(/\s*[(\[]?\s*(cont(inued|'?d)?\.?|\d+\s*\/\s*\d+|part\s*\d+)\s*[)\]]?\s*$/i, '')
  .replace(/[:–—\-\s]+$/, '').trim();

/* ---------- 1 + 2. the glossary and what was learned ---------- */
let G = null;
export async function loadGlossary() {
  if (G) return G;
  const [base, learned] = await Promise.all([
    fetch('/builder/glossary.json?v=20261213a').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    dictGet().catch(() => ({})),
  ]);
  G = { titles: (base && base.titles) || {}, words: (base && base.words) || {}, learned: learned || {} };
  return G;
}
// the server keeps what developers corrected; the next lookups see it at once
export async function learn(pairs) {
  const p = pairs.filter(([en, ar]) => enKey(en) && /[؀-ۿ]/.test(ar)).map(([en, ar]) => [enKey(en), norm(ar)]);
  if (!p.length) return;
  if (G) p.forEach(([k, v]) => { G.learned[k] = v; });
  await dictLearn(p);
}

const look = (g, k) => g.learned[k] || g.titles[k] || g.words[k] || '';
// → { h, src: 'learned' | 'dict' | 'translit' }
export function arTitle(en, g = G) {
  const k = enKey(en);
  if (!k || !g) return { h: '', src: '' };
  if (g.learned[k]) return { h: g.learned[k], src: 'learned' };
  const hit = g.titles[k] || g.words[k];
  if (hit) return { h: hit, src: 'dict' };
  // «A, B and C»: every part known → «أ وب وج»
  const parts = k.split(/\s*(?:,|&|\/|\band\b|\+)\s*/).map((x) => x.trim()).filter(Boolean);
  if (parts.length > 1) {
    const ar = parts.map((x) => look(g, x) || look(g, x.replace(/s$/, '')));
    if (ar.every(Boolean)) return { h: ar.map((x, i) => (i ? 'و' + x : x)).join(' '), src: 'dict' };
  }
  const sing = k.replace(/ies$/, 'y').replace(/s$/, '');
  if (sing !== k && look(g, sing)) return { h: look(g, sing), src: 'dict' };
  return { h: translitPhrase(norm(en)), src: 'translit' };
}

/* ---------- 3. English in Arabic letters, by rules ---------- */
// longest first; each is [english letters, arabic]
const MULTI = [
  ['tion', 'شن'], ['sion', 'جن'], ['ough', 'و'], ['ph', 'ف'], ['th', 'ث'], ['sh', 'ش'], ['ch', 'ك'], ['gh', 'غ'], ['ck', 'ك'], ['kh', 'خ'],
  ['qu', 'كو'], ['ee', 'ي'], ['ea', 'ي'], ['ie', 'ي'], ['oo', 'و'], ['ou', 'و'], ['oa', 'و'], ['ai', 'اي'], ['ay', 'اي'], ['ei', 'اي'],
  ['ey', 'اي'], ['au', 'و'], ['aw', 'او'], ['ow', 'و'], ['oi', 'وي'], ['oy', 'وي'], ['ue', 'و'], ['ui', 'وي'], ['ia', 'يا'], ['io', 'يو'],
];
const ONE = { b: 'ب', d: 'د', f: 'ف', h: 'ه', j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', p: 'ب', q: 'ك', r: 'ر', s: 'س', t: 'ت', v: 'ف', w: 'و', x: 'كس', z: 'ز', a: 'ا', e: 'ي', i: 'ي', o: 'و', u: 'و', y: 'ي' };
const VOW = /[aeiouy]/;
const START = { a: 'أ', e: 'إ', i: 'إ', o: 'أو', u: 'أو' };

export function translit(word) {
  let w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return String(word || '');
  w = w.replace(/([b-df-hj-np-tv-z])\1/g, '$1');                          // doubled consonants are said once
  if (w.length > 3 && /[^aeiou]e$/.test(w) && !/(ine|ide|ate|ase|ose|one|ole|ane)$/.test(w)) w = w.slice(0, -1);   // a silent final e
  let out = '', i = 0;
  while (i < w.length) {
    const c = w[i], next = w[i + 1] || '';
    if (i === 0 && START[c]) {                                            // a word that starts with a vowel
      const two = w.slice(0, 2);
      const lead = /^(au|ou|oo)$/.test(two) ? 'أو' : /^(ea|ee|ei)$/.test(two) ? 'إي' : /^(ai|ay)$/.test(two) ? 'أي' : '';
      if (lead) { out += lead; i += 2; continue; }
      out += START[c]; i += 1; continue;
    }
    const m = MULTI.find(([k]) => w.startsWith(k, i));
    if (m) { out += m[1]; i += m[0].length; continue; }
    if (c === 'c') { out += /[eiy]/.test(next) ? 'س' : 'ك'; i += 1; continue; }
    if (c === 'g') { out += /[eiy]/.test(next) ? 'ج' : 'غ'; i += 1; continue; }
    if (c === 'y' && i === 0) { out += 'ي'; i += 1; continue; }
    if (c === 'e' && i === w.length - 1) { i += 1; continue; }          // the final e of «-ine», «-ide», «-ate»: «كلورين»
    out += ONE[c] || '';
    i += 1;
  }
  // a short vowel between two consonants that ends up doubled (ي ي، و و) is said once
  return out.replace(/(ي)\1+/g, '$1').replace(/(و)\1+/g, '$1').replace(/(ا)\1+/g, '$1');
}
// a phrase: numbers, abbreviations in capitals (ATP, GFR) and short words stay as they are; the rest in Arabic letters
export function translitPhrase(en) {
  return norm(en).split(' ').map((w) => {
    const core = w.replace(/[^A-Za-z0-9-]/g, '');
    if (!core || /\d/.test(core) || /^[A-Z0-9-]{2,6}$/.test(core)) return core || w;
    if (/^(and|&)$/i.test(core)) return 'و';
    if (/^(of|the|in|on|a|an|to|for|with|by|vs)$/i.test(core)) return '';
    return core.split('-').map(translit).join('-');
  }).filter(Boolean).join(' ');
}

/* ---------- «الفكرة» from a template ---------- */
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trim() + '…' : s);
export function ideaFor(s) {
  const h = norm(s.h) || 'هالقسم';
  const by = (k) => s.blocks.find((b) => b.k === k);
  const vs = by('vs'), steps = by('steps'), flow = by('flow'), terms = by('terms');
  let t;
  if (vs && vs.th.length >= 3) t = `${h}: مقارنة بين ${vs.th.slice(1, 4).filter(Boolean).length} أنواع، والفرق بينهم بالجدول.`;
  else if (steps && steps.i.length >= 3) t = `${h} بتمشي على ${steps.i.length} خطوات ورا بعض.`;
  else if (flow) t = `${h}: سلسلة من ${flow.i.length} مراحل، كل وحدة بتأدّي للي بعدها.`;
  else if (terms && terms.i.length >= 2) t = `${h}: أهم ${terms.i.length} مصطلحات ومعنى كل واحد.`;
  else if (by('key')) t = `${h}: النقطة الأهم بالقسم مكتوبة بقالب «مهم».`;
  else t = `${h}: أهم النقاط من الشرائح ${s.sl || ''}.`.replace(/ \./, '.');
  return clip(t, 110);
}
