// Every point of a card against its source (owner, 2026-12-22: a deck on cadmium said «Urine testing أفضل وسيلة للتعرّض الحالي أو
// الحديث», which the notes say about arsenic; cadmium only comes after it as one more use). The JSON tools (slides, summary, cards,
// exam, table, diagram, viva, poster) had only their numbers checked. Now:
//   1. the sources are cut into numbered lines, and the card into numbered points, each with what it is about (its slide, its card);
//   2. a second model, from another provider, gives for each point the numbers of the lines that say the same thing of the same
//      substance, or a correction with its own lines;
//   3. code does not take its word for it: the lines must exist, must name the substance the point is about (duckNames.js, Arabic and
//      English), and must hold every number of the point;
//   4. a point with no such line is written again from the notes (the correction, checked the same way) or left out.
// A subject the notes and the student's file do not have at all keeps its points from outside (`out`), and the card says so. With no
// model to ask, code alone takes out what is plainly another substance's line (`moved`) and the card says it was not reviewed.
import { digits } from './duckTrust.js';
import { words } from './duckText.js';
import { subsOf, meet } from './duckNames.js';
import { groupsOf, speaksOf, asksAvoid } from './duckGroup.js';

const PROOF_MODES = new Set(['deckfill', 'sum', 'cards', 'exam', 'table', 'flow', 'viva', 'poster', 'pcase']);
export const needsProof = (mode) => PROOF_MODES.has(mode);

export const PROOF_SYS = [
  'إنت مدقق علمي صارم. معك «السطور» (المصدر، كل سطر برقمه) و«النقاط» (اللي كتبها مساعد لعرض أو ملخص أو أسئلة، كل نقطة برقمها، وبين القوسين عن شو هي).',
  'لكل نقطة لاقي السطور اللي بتثبتها. السطر بيثبت النقطة بس إذا بيحكي نفس الادعاء عن نفس المادة أو الدواء أو المرض. وصف مكتوب عن مادة ما بينفع لمادة تانية حتى لو الاتنين مذكورين بنفس السطر أو بسطرين ورا بعض: إذا المصدر حكى «أفضل فحص» عن مادة، وعن التانية حكى بس «بيستخدم كمان»، فالنقطة اللي بتقول إنه أفضل فحص للتانية مش مثبتة.',
  'انتبه للكلمات اللي بتغيّر المعنى: أفضل، الوحيد، دايماً، ممنوع، أول خيار، أكتر، أقل. لازم تكون بالمصدر عن نفس المادة.',
  'ردّك JSON بس، كائن واحد: {"p":[[رقم النقطة,[أرقام السطور]],…],"fix":[{"n":رقم النقطة,"l":[أرقام السطور],"t":"النقطة مصحّحة"}],"out":[أرقام],"wrong":[أرقام]} بدون أي كلام قبله أو بعده وبدون ```.',
  'p: كل نقطة مثبتة مع سطورها (1 لـ 3 سطور). fix: نقطة مش مثبتة بس السطور فيها المعلومة الصح عن نفس المادة: اكتبها صح بنفس لغة النقطة وطولها (نقطة إنجليزية تصحيحها إنجليزي حتى لو السطر عربي)، جملة بكلماتك مش نسخ للسطر ولا «|»، وبدون العنوان اللي بين القوسين [ ]. out: صحيحة بكتب المادة بس مش بالسطور. wrong: غلط، أو منقولة من مادة تانية، أو مش أكيدة.',
  'كل نقطة لازم تطلع مرة وحدة بمكان واحد من الأربعة. سؤال اختيار من متعدد: احكم على الجواب الصح والتفسير مع بعض، واقرا «الخيارات»: إذا في خيار تاني صح كمان، أو وصف السؤال بينطبق على خيار تاني أو بيأشّر عليه، أو خيار حامل تعليق بيكشف الجواب، السؤال wrong.',
  'نقطة إلها عنوان بين [ ]: كلامها بينقرأ بعد عنوانها كجملة عنه. إذا بيعطي العنوان فعل مش إله (الفعل لإشي بيشتغل عليه)، أو بيحكي عن إشي غير عنوانها وغير موضوع سلايدها اللي بين ( )، فهي مش مثبتة حتى لو الكلام نفسه بالسطور: fix لتصير عن عنوانها إذا السطور فيها هالمعلومة، غير هيك wrong.',
].join('\n');

// a slide whose points are true and about something else than its title (owner, 2026-12-24: «Mechanism of action» of loop diuretics said how
// resistance to them comes about): it goes, and the deck writes it again
const OFF_SYS = 'وكمان لكل سلايد: هل نقاطه مع بعض بتجاوب عنوانه؟ عنوان عن آلية العمل بدو على شو بيشتغل الدوا، ووين، وشو بيصير بعدها؛ عنوان عن التصنيف بدو الأنواع؛ عن الاستعمالات بدو الأمراض؛ وهيك. كلام صحيح عن الموضوع بس عن جانب تاني (زي المقاومة أو الجرعة تحت عنوان الآلية) ما بيجاوب العنوان. وعنوان بيسمّي إشي معيّن (حساسية، دوا، فحص، مضاعفة) لازم تحكي عنه هو نقطة وحدة على الأقل، وإلا السلايد مش عن عنوانه. زيد بالـ JSON "off":[أرقام السلايدات اللي أغلب نقاطها مش عن عنوانها]، أو [] إذا كلها منيحة.';

/* ---------- the source, in numbered lines ---------- */
// secs: [{ h, en, c, s, t }] · extra: the student's file and picture → [{ sec, h, t }]
const LINES_MAX = 16000, FILE_MAX = 9000;
export function linesOf(secs, extra = [], look = '') {
  const cut = (t) => String(t || '').split(/\n|\s*[؛;]\s+|(?<=[.؟!])\s+(?=\S)/).map((x) => x.replace(/^\s*(?:🔑\s*)?/u, '').trim()).filter((x) => x.length > 2);
  const out = [];
  secs.forEach((d, k) => { const h = `${d.h || ''}${d.en ? ' (' + d.en + ')' : ''}`; cut(d.t).forEach((t) => out.push({ k, h, c: d.c || d.s || '', t })); });
  extra.filter((x) => x && x.t).forEach((x, j) => {
    let ls = cut(x.t).map((t) => ({ k: secs.length + j, h: x.h, c: '', t: t.slice(0, 600), own: 1 }));
    // a long file: the lines nearest to what the card says, in their order
    if (String(x.t).length > FILE_MAX) {
      const want = new Set(words(look)); let n = 0;
      const keep = new Set(ls.map((l, i) => [new Set(words(l.t).filter((w) => want.has(w))).size, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).filter(([, i]) => (n += ls[i].t.length + 6) < FILE_MAX).map(([, i]) => i));
      ls = ls.filter((_, i) => keep.has(i));
    }
    out.push(...ls);
  });
  let n = 0;
  return out.filter((l) => (n += l.t.length + 6) < LINES_MAX + (extra.length ? FILE_MAX : 0));
}

/* ---------- the card, in numbered points ---------- */
const S = (x) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim();
const A = (x) => (Array.isArray(x) ? x : []);
const sent = (t) => S(t).split(/(?<=[.؟?!])\s+(?=\S)/).filter(Boolean);
// { head: what it is about, t: the point, on: the whole context, set(t), del(), num: its numbers must be in the source }
export function pointsOf(mode, j, topic = '') {
  const out = [];
  const add = (p) => { if (S(p.t).length > 3) out.push({ num: true, ...p, t: S(p.t) }); };
  // sentences of one text: each a point, put back together at the end
  const text = (o, k, head) => { const ss = sent(o[k]); if (!ss.length) return; const put = () => { o[k] = ss.filter(Boolean).join(' '); }; ss.forEach((t, i) => add({ head, t, set: (x) => { ss[i] = x; put(); }, del: () => { ss[i] = ''; put(); } })); };
  const list = (o, k, head) => { if (!Array.isArray(o[k])) return; o[k].forEach((x, i) => add({ head, t: S(x), set: (v) => { o[k][i] = v; }, del: () => { o[k][i] = null; }, end: () => { o[k] = o[k].filter((y) => y != null); } })); };
  if (mode === 'deckfill') A(j.slides).forEach((s) => {
    if (!s) return;
    const key = Array.isArray(s.pts) ? 'pts' : 'points', head = S(s.t);
    A(s[key]).forEach((x, i) => {
      const o = x && typeof x === 'object' ? x : null, h = o ? S(o.h || o.term || o.title) : '', t = o ? S(o.t || o.text || o.d) : S(x);
      const col = s.lay === 'compare' && A(s.cols).length === 2 && o ? S(s.cols[+o.c === 1 ? 1 : 0]) : '';
      add({ head: [head, col].filter(Boolean).join(' › '), h, t: t || h, slide: s, set: (v) => { if (o) { if (o.t || !(o.text || o.d)) o.t = v; else { delete o.text; delete o.d; o.t = v; } } else s[key][i] = v; }, del: () => { s[key][i] = null; }, end: () => { s[key] = s[key].filter((y) => y != null); } });
    });
    if (S(s.big)) add({ head, t: `${S(s.big)} ${S(s.bigT)}`, slide: s, nofix: 1, set: () => {}, del: () => { s.big = ''; s.bigT = ''; s.lay = 'list'; } });
    if (S(s.notes)) text(s, 'notes', head);
  });
  if (mode === 'sum') A(j.secs).forEach((s) => {
    if (!s) return;
    const head = S(s.h) + (S(s.en) ? ` (${S(s.en)})` : '');
    if (S(s.idea)) add({ head, t: s.idea, set: (v) => { s.idea = v; }, del: () => { s.idea = ''; } });
    list(s, 'pts', head);
    if (S(s.key)) add({ head, t: s.key, set: (v) => { s.key = v; }, del: () => { s.key = ''; } });
    if (s.table) grid(s.table, head);
  });
  function grid(tb, head) {
    const hd = A(tb.head).map(S);
    A(tb.rows).forEach((r) => A(r).forEach((c, i) => { if (i && S(c).length > 3) add({ head: [head, hd[i]].filter(Boolean).join(' › '), h: S(r[0]), t: c, row: r, set: (v) => { r[i] = v; }, del: () => { r[i] = '—'; }, end: () => { const full = (x) => A(x).slice(1).filter((y) => S(y) && S(y) !== '—').length, two = tb.rows.filter((x) => full(x) > 1); tb.rows = two.length > 2 ? two : tb.rows.filter((x) => full(x));   /* a row with one side filled compares nothing */ } }); }));
  }
  if (mode === 'table') { grid(j, S(j.title)); if (S(j.note)) add({ head: S(j.title), t: j.note, set: (v) => { j.note = v; }, del: () => { j.note = ''; } }); }
  const drop = (key, one) => A(j[key]).forEach((x, i) => { if (x) add({ ...one(x), del: () => { j[key][i] = null; }, end: () => { j[key] = j[key].filter((y) => y != null); } }); });
  if (mode === 'cards') drop('cards', (x) => ({ head: '', h: S(x.f), t: x.b, set: (v) => { x.b = v; } }));
  if (mode === 'viva') drop('qs', (x) => ({ head: '', h: S(x.q), t: x.a, set: (v) => { x.a = v; } }));
  // a question whose answer is not proven is another question's place: never rewritten, since its options hang on it
  if (mode === 'exam') drop('qs', (x) => ({ head: '', h: S(x.q), t: `الجواب: ${S(A(x.o)[+x.a])}${S(x.e) ? ' · التفسير: ' + S(x.e) : ''}`, nofix: 1, num: false, set: () => {}, see: A(x.o).map(S).join(' | ') }));
  if (mode === 'poster') { A(j.secs).forEach((s) => s && list(s, 'pts', S(s.h))); list(j, 'key', S(j.title)); }
  if (mode === 'pcase' && S(j.plan)) text(j, 'plan', S(j.dx));
  if (mode === 'pcase') out.forEach((p) => { p.num = false; p.soft = 1; });   // an invented patient: only what is wrong goes
  if (mode === 'flow') A(j.nodes).forEach((n) => { if (n && n.id) add({ head: S(j.title), t: [S(n.t), S(n.s)].filter(Boolean).join(': '), nofix: 1, set: () => {}, del: () => {
    const e = A(j.edges), into = e.filter((x) => A(x)[1] === n.id), from = e.filter((x) => A(x)[0] === n.id);
    j.edges = [...e.filter((x) => A(x)[0] !== n.id && A(x)[1] !== n.id), ...into.flatMap((a) => from.map((b) => [a[0], b[1], '']))];
    j.nodes = j.nodes.filter((x) => x !== n);
  } }); });
  return out.map((p) => ({ ...p, topic }));
}

/* ---------- the code's own checks ---------- */
const near = (p) => { for (const x of [p.head, p.topic]) { const s = subsOf(x); if (s.size) return s; } return new Set(); };
// what a point is about: the substances it names and those of its slide or card, else of the whole subject
const aboutOf = (p) => new Set([...subsOf(`${p.h || ''} ${p.t}`), ...near(p)]);
// what a line is about: the ones it names, else its section's title
const lineSubs = (l) => { const s = subsOf(l.t); return s.size ? s : subsOf(l.h); };
export function sameSubject(p, ls) {
  const a = aboutOf(p), b = new Set(ls.flatMap((l) => [...lineSubs(l)]));
  return !a.size || !b.size || meet(a, b);
}
const numsIn = (s) => Array.from(digits(s).replace(/(\d),(?=\d{3}\b)/g, '$1').matchAll(/\d+(?:\.\d+)?/g)).map((m) => String(+m[0]));
// every number of the point is in the section its lines come from
function sameNumbers(p, t, ls, lines) {
  const ks = new Set(ls.map((l) => l.k));
  const have = new Set(lines.filter((l) => ks.has(l.k)).flatMap((l) => numsIn(`${l.h} ${l.t}`)));
  return numsIn(t).every((n) => have.has(n));
}
// a point whose words are those of a line about another substance, with no line as close about its own
export function moved(p, lines) {
  const a = aboutOf(p);
  if (!a.size) return false;
  const ws = Array.from(new Set(words(`${p.h || ''} ${p.t}`))).filter((w) => !subsOf(w).size);
  if (ws.length < 3) return false;
  const near1 = lines.map((l, i) => {
    // a cell's row name is in the line before it when the cell was cut
    const bag = new Set(words(`${l.t} ${i && lines[i - 1].k === l.k && !l.t.includes('|') ? lines[i - 1].t.split('|')[0] : ''}`));
    return { l, s: ws.filter((w) => bag.has(w)).length / ws.length };
  });
  const own = Math.max(0, ...near1.filter(({ l }) => { const b = lineSubs(l); return !b.size || meet(a, b); }).map((x) => x.s));
  const other = Math.max(0, ...near1.filter(({ l }) => { const b = lineSubs(l); return b.size && !meet(a, b); }).map((x) => x.s));
  return other >= 0.6 && other - own >= 0.2;
}

/* ---------- asking, and doing what it says ---------- */
const say = (p, n) => `${n}. (${[p.head, p.topic].filter(Boolean).slice(0, 2).join(' · ').slice(0, 160) || '—'}) ${p.h ? `[${p.h.slice(0, 500)}] ` : ''}${p.t.slice(0, 700)}${p.see ? ` · الخيارات: ${p.see.slice(0, 500)}` : ''}`;
export function proofPrompt(points, lines, which = points.map((_, i) => i)) {
  let at = -1; const src = [];
  lines.forEach((l, i) => { if (l.k !== at) { src.push(`\n## ${l.c ? l.c + ' · ' : ''}${l.h}`); at = l.k; } src.push(`${i + 1}. ${l.t}`); });
  return `السطور:${src.join('\n') || '\n(ما في)'}\n\nالنقاط:\n${which.map((i) => say(points[i], i + 1)).join('\n')}`;
}
// a bracket too many or too few («…}]}]}]}}», 2026-12-24: two whole slides were thrown away for it): what does not close anything open
// goes, reading stops where the object ends, and what a cut answer left open is closed
function balance(t) {
  let out = '', st = [], q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { out += c; if (c === '\\') { out += t[++i] || ''; } else if (c === '"') q = false; continue; }
    if (c === '"') q = true;
    else if (c === '{' || c === '[') st.push(c === '{' ? '}' : ']');
    else if (c === '}' || c === ']') { if (st[st.length - 1] !== c) continue; st.pop(); }
    out += c;
    if (!st.length) return out;
  }
  return q ? out : out.replace(/[,\s]+$/, '') + st.reverse().join('');
}
export function readJson(a) {
  let t = String(a || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/```(?:json)?/gi, '').trim();
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i < 0 || j <= i) return null;
  // LaTeX inside JSON: «\text» would be read as a tab and «ext», and «\%» breaks the whole answer
  t = t.slice(i, j + 1).replace(/(?<!\\)\\(?=(?:text|times|theta|tau|to|beta|bar|frac|rho|right|rightarrow|uparrow)(?![a-z])|text[a-z]+\{|[^"\\/bfnrtu])/g, '\\\\');
  try { return JSON.parse(t); } catch (e) { /* again */ }
  const t2 = t.replace(/,\s*([}\]])/g, '$1');
  for (const x of [balance(t2), t2.replace(/[\u201C\u201D]/g, '"')]) try { return JSON.parse(x); } catch (e) { /* the next */ }
  return null;
}
function verdicts(j, n, lines) {
  const v = new Map(), at = (x) => { const k = Math.floor(+x) - 1; return k >= 0 && k < n ? k : -1; };
  const ls = (l) => Array.from(new Set((Array.isArray(l) ? l : [l]).map((x) => lines[Math.floor(+x) - 1]).filter(Boolean))).slice(0, 6);
  A(j.out).forEach((x) => { const k = at(x); if (k >= 0) v.set(k, { is: 'out' }); });
  A(j.p).forEach((x) => { const k = at(A(x)[0]); if (k >= 0) v.set(k, { is: 'ok', l: ls(A(x)[1]) }); });
  A(j.fix).forEach((x) => { const k = at(x && x.n); if (k >= 0 && S(x.t)) v.set(k, { is: 'fix', l: ls(x.l), t: S(x.t).slice(0, 700) }); });
  A(j.wrong).forEach((x) => { const k = at(x); if (k >= 0) v.set(k, { is: 'wrong' }); });
  return v;
}
// ask(prompt) → the reviewer's text, or null · → { a: the JSON written again, rev: { n, cut, fix, out, by } }, or null when it is not JSON
// a correction is in the point's own language and about its size, and no row of a table (owner's cadmium deck, 2026-12-22: Arabic lines in English slides)
const AR = /[\u0600-\u06FF]/;
export const sameShape = (was, now) => AR.test(was) === AR.test(now) && (was.includes('|') || !now.includes('|')) && now.length <= Math.max(140, was.length * 2.2);
const stem5 = (t) => new Set(words(t).filter((w) => w.length > 2).map((w) => w.replace(/(?:ing|ed|s)$/, '').slice(0, 5)));
export const selfSame = (t) => { const m = S(t).match(/^(.{4,80}?)\s(?:suggests?|means?|indicates?|is called|refers to|يعني|بتعني|بيعني|بيدل على|بتدل على)\s(.{3,80}?)[.؟!]?$/i); if (!m) return false; const a = stem5(m[1]), b = stem5(m[2]); return b.size > 0 && [...b].every((w) => a.has(w)); };
// the abbreviations of an exam's right answer and its reason that are neither in its question nor its options have to be in a line it stands on, or beside it
const saysTerms = (p, l, lines) => {
  const at = l.map((n) => lines[n - 1]).filter(Boolean), src = lines.filter((x) => at.some((y) => y.k === x.k)).map((x) => `${x.h} ${x.t}`).join('\n').toLowerCase(), given = `${p.h} ${p.see || ''}`.toLowerCase();
  return (S(p.t).match(/\b[A-Z][A-Z0-9]{1,5}\b|\bnitric oxide\b/g) || []).every((w) => given.includes(w.toLowerCase()) || new RegExp(`\\b${w.toLowerCase()}\\b`).test(src) || (/^(?:NO|nitric oxide)$/.test(w) && /nitric oxide|\bno\b[ -]?(?:release|donor|mediated)/.test(src)));
};
// «severe CKD, which agent is recommended? Rivaroxaban»: a drug picked for a patient of a special group has a source that gives it to that group (exam, 2026-12-29)
export const unfit = (p, secs) => {
  const gs = groupsOf(p.h), right = S((p.t.match(/^الجواب: (.*?)(?: · التفسير: |$)/) || [])[1]);
  if (!gs.length || !subsOf(right).size || asksAvoid(p.h) || /contraindicat|avoid|worsen|teratogen|harm|toxic|ممنوع|تجنب|يضر|بيضر/i.test(p.h)) return false;
  // the drug and the patient within three lines of a source, or under a title on him, and not to forbid it
  return !secs.some((d) => { const ls = String(d.t).split('\n'); return ls.some((l, i) => meet(subsOf(l), subsOf(right)) && !/avoid|contraindicat|not recommended|ممنوع|تجنب|ما بينعطى/i.test(l) && speaksOf([d.h, d.en, ...ls.slice(Math.max(0, i - 2), i + 1)].join('\n'), gs)); });
};
export async function prove(mode, raw, { secs, extra = [], topic = '', lang = '', ask }) {
  const j = readJson(raw);
  if (!j) return null;
  const pts = pointsOf(mode, j, topic);
  if (!pts.length) return { a: JSON.stringify(j), rev: { n: 0 } };
  const lines = linesOf(secs, extra, pts.map((p) => `${p.h || ''} ${p.t}`).join(' '));
  let v = new Map(), by = 0;
  // Arabic in a card asked for in English: the reviewer writes it in English, or it goes
  const toEn = new Set(lang === 'en' ? pts.map((p, i) => (!p.nofix && AR.test(p.t) ? i : -1)).filter((i) => i >= 0) : []);
  const raw1 = new Set(toEn);   // a correction that is the source's line pasted in: asked for again, then left out
  const alien = new Set(), slides = mode === 'deckfill' ? A(j.slides).filter(Boolean) : [], off = new Set();
  const offQ = slides.length ? `\n\n${OFF_SYS}${topic ? `\nوكمان "alien":[أرقام النقاط من القائمة اللي فوق اللي بتحكي عن دوا تاني ما إله علاقة بموضوع العرض («${topic}»)، حتى لو صحيحة]، أو []. الدوا البديل أو المتداخل أو اللي بيتقارن معه إله علاقة.` : ''}\nالسلايدات:\n${slides.map((s, i) => `${i + 1}. ${S(s.t)}: ${A(s.pts || s.points).map((x) => S(x && (x.h || x.t || x))).join('، ').slice(0, 300)}`).join('\n')}` : '';
  // a summary, cards, a poster, a table: a point on another drug than the subject's (ciprofloxacin with theophylline, in one on paracetamol poisoning; 2026-12-28)
  const alienQ = !slides.length && topic && mode !== 'pcase' && mode !== 'exam' ? `\n\nوزيد لنفس الـ JSON "alien":[أرقام النقاط اللي بتحكي عن دوا أو مادة ما إلها علاقة بموضوع الطلب («${topic}»)، حتى لو صحيحة]، أو []. علاج الموضوع، والـ antidote، والدوا المتداخل معه أو اللي بيتقارن معه إلهم علاقة.` : '';
  if (lines.length) for (let k = 0; k < 2; k++) {
    const left = pts.map((_, i) => i).filter((i) => !v.has(i));
    // the second time only when the reviewer left a good part out (a reply cut short)
    if (!left.length || (k && left.length < pts.length * 0.15 && !raw1.size)) break;
    const got = readJson(await ask(proofPrompt(pts, lines, left) + (k ? '' : offQ + alienQ) + (left.some((i) => toEn.has(i)) ? `\n\nالعرض بالإنجليزي وهاي النقاط مكتوبة عربي: ${left.filter((i) => toEn.has(i)).map((i) => i + 1).join('، ')}. حتى لو مثبتة، رجّع كل وحدة منها بـ fix مع سطورها، وt بالإنجليزي.` : '')));
    // «Metformin is contraindicated below eGFR 30» in a deck on β-blockers (2026-12-25); the code sees that its drugs are not the topic's
    if (got && !k) A(got.alien).forEach((x) => { const i = Math.floor(+x) - 1, p = pts[i], ds = p && subsOf(p.t); if (p && ds.size && !meet(ds, subsOf(topic))) alien.add(i); });
    if (got && !k) A(got.off).forEach((x) => { const y = slides[Math.floor(+x) - 1]; if (y) off.add(y); });
    if (got) { by = 1; verdicts(got, pts.length, lines).forEach((x, i) => { if (!left.includes(i)) return; if (toEn.has(i) ? x.is === 'ok' || (x.is === 'fix' && (AR.test(x.t) || x.t.includes('|'))) : x.is === 'fix' && !sameShape(pts[i].t, x.t)) raw1.add(i); else v.set(i, x); }); }
  }
  // the code's word on each: proven only when its lines are about the same substance and hold its numbers
  // a correction is of that point: «Hypoglycemia» became «occurs frequently with sulfonylureas» in a deck on insulin, and «Cellular uptake»
  // a line on secretion (2026-12-24). Another substance in the subject's place, or not a word of the point or its title, is another point
  const top = subsOf(topic), wordsOf = (t) => new Set(words(t).filter((w) => w.length > 3 && !words(topic).includes(w)).map((w) => w.slice(0, 5)));
  const strays = (p, t) => { if (!p.h || AR.test(p.t) !== AR.test(t)) return false; const now = subsOf(t), was = subsOf(`${p.h} ${p.t}`), a = wordsOf(p.t), b = wordsOf(t); return (top.size > 0 && now.size > 0 && !meet(now, top) && !meet(now, was)) || (a.size > 1 && ![...a, ...wordsOf(p.h)].some((w) => b.has(w))); };
  v.forEach((x, i) => { if (x.is === 'fix') { const h = pts[i].h, m = h && x.t.match(/^\[([^\]]+)\]\s*[:：]?\s*/); if (m && m[1].trim() === h) x.t = x.t.slice(m[0].length); if (strays(pts[i], x.t)) x.is = 'wrong'; } });
  const st = pts.map((p, i) => {
    if (alien.has(i)) return { is: 'no' };
    if (mode === 'exam' && unfit(p, secs)) return { is: 'no' };   // also when nobody was free to review
    const x = v.get(i);
    if (!x) return raw1.has(i) || moved(p, lines) ? { is: 'no' } : { is: 'unseen' };
    // «MIC creeping up suggests MIC creep» says nothing · an exam's reason names a mechanism its lines never do (carvedilol «releases NO», 2026-12-27)
    if (selfSame(x.is === 'fix' ? x.t : p.t)) return { is: 'no' };
    if (mode === 'exam' && x.is === 'ok' && !saysTerms(p, x.l, lines)) return { is: 'no' };
    if (x.is === 'ok') return x.l.length && sameSubject(p, x.l) && (!p.num || sameNumbers(p, `${p.t}`, x.l, lines)) && !moved(p, lines) ? x : { is: 'no' };
    if (x.is === 'fix') { const q = { ...p, t: x.t }; return !p.nofix && x.l.length && sameSubject(q, x.l) && sameNumbers(q, x.t, x.l, lines) && !moved(q, lines) ? x : { is: 'no' }; }
    if (x.is === 'out') return moved(p, lines) ? { is: 'no' } : x;
    return { is: 'no' };
  });
  const good = st.filter((x) => x.is === 'ok' || x.is === 'fix').length;
  // the subject is in the notes or the file when a part of the card is proven from them; if not, all of it is from outside
  const has = extra.some((x) => x && x.t) || good >= Math.max(1, pts.length * 0.15);
  const rev = { n: pts.length, cut: 0, fix: 0, out: 0, by };
  const used = new Map(), ends = new Set();
  pts.forEach((p, i) => {
    const x = st[i];
    if (x.l && (x.is === 'ok' || x.is === 'fix') && p.slide) { const u = used.get(p.slide) || new Set(); x.l.forEach((l) => { if (!l.own) u.add(l.k + 1); }); used.set(p.slide, u); }
    if (x.l && (x.is === 'ok' || x.is === 'fix') && p.row) used.set(p.row, new Set([...(used.get(p.row) || []), ...x.l.filter((l) => !l.own).map((l) => l.k + 1)]));
    if (x.is === 'fix') { p.set(x.t); rev.fix++; return; }
    if (x.is === 'ok' || x.is === 'unseen') { if (x.is === 'unseen') rev.un = (rev.un || 0) + 1; return; }
    if (x.is === 'out' && (!has || p.soft)) { rev.out++; return; }
    p.del(); rev.cut++; if (p.end) ends.add(p.end);
  });
  ends.forEach((f) => f());
  // a slide's sources are the ones its points were proven from
  if (by && mode === 'deckfill') A(j.slides).forEach((s) => { if (s) s.src = []; });   // one with nothing proven names no source
  if (mode === 'table') j.rsrc = A(j.rows).map((r) => Array.from(used.get(r) || []).sort((a, b) => a - b).slice(0, 3));   // each row's own sources
  else used.forEach((u, s) => { if (u.size && !Array.isArray(s)) s.src = Array.from(u).sort((a, b) => a - b); });
  // a slide on the classes or the examples that speaks of one drug alone («Furosemide… Lasix… tablets», 2026-12-25) is written again
  if (by) slides.forEach((x) => { const ds = subsOf(A(x.pts || x.points).map((y) => (y ? `${S(y.h)} ${S(y.t || y)}` : '')).join('\n')); if (/classif|\btypes\b|examples|generations|تصنيف|أنواع|انواع|أمثلة/i.test(S(x.t)) && ds.size === 1 && A(x.pts || x.points).length > 1) off.add(x); });
  if (mode === 'deckfill') { if (off.size) { rev.off = off.size; rev.cut += off.size; } j.slides = A(j.slides).filter((s) => s && !off.has(s) && A(s.pts || s.points).length); }
  /* a section of another drug, or all of it from passages that never name the subject: «Ciprofloxacin + Theophylline» and «taking samples» in a summary on
     paracetamol poisoning (exam, 2026-12-29) */
  if (mode === 'sum' && top.size && !extra.length) {
    const names = (s) => subsOf(`${S(s.h)} ${S(s.en)}`), headOf = (s) => S(s.h) + (S(s.en) ? ` (${S(s.en)})` : ''), from = new Map();
    pts.forEach((p, i) => { const x = st[i]; if (x.l && (x.is === 'ok' || x.is === 'fix')) from.set(p.head, [...(from.get(p.head) || []), ...x.l.map((l) => l.k)]); });
    /* a point that opens with another drug and never names the subject is that drug's («Mefenamic acid للألم…» in a summary on paracetamol poisoning), and a
       section where the subject is never spoken of alone goes with it; the subject's treatment, interactions and comparisons name others rightly */
    const REL = /ترياق|علاج|تداخل|مقارن|بديل|بدل|antidote|treat|manag|interact|compar|versus|\bvs\b|alternativ/i, begins = (t) => { const d = subsOf(S(t).split(' ').slice(0, 4).join(' ')); return d.size && !meet(d, top); };
    A(j.secs).forEach((s) => {
      if (!s || REL.test(headOf(s))) return;
      const mine = A(s.pts).some((x) => { const d = subsOf(S(x)); return meet(d, top) && !begins(x); }), own = A(s.pts).filter((x) => REL.test(S(x)) || !begins(x) || meet(subsOf(S(x)), top));
      if (own.length < A(s.pts).length) s.pts = mine || meet(subsOf(headOf(s)), top) ? own : [];
    });
    j.secs = A(j.secs).filter((s) => s && (A(s.pts).length || (s.table && A(s.table.rows).length)));
    const named = (k) => secs[k] && meet(subsOf(`${secs[k].h || ''} ${secs[k].en || ''} ${secs[k].t}`), top), left = A(j.secs).filter((s) => { if (!s) return false; const n = names(s), ks = from.get(headOf(s)) || []; const body = A(s.pts).map(S).join(' '), ds = subsOf(`${headOf(s)} ${body}`);
      // its passage names the subject once, and the section speaks of others only (NSAIDs, fenamates); the subject's treatment and antidote may name other drugs
      const others = A(s.pts).filter((x) => { const d = subsOf(S(x)); return d.size && !meet(d, top); }).length, else1 = !meet(n, top) && !/ترياق|علاج|antidote|treat|manag/i.test(`${headOf(s)} ${body}`) && (others * 2 > A(s.pts).length || (ds.size > 1 && !meet(ds, top)));
      return !else1 && !(n.size && !meet(n, top)) && !(ks.length && !ks.some(named)); });
    if (left.length > 1) j.secs = left;
  }
  if (mode === 'sum') j.secs = A(j.secs).filter((s) => s && (A(s.pts).length || (s.table && A(s.table.rows).length)));
  if (mode === 'poster') j.secs = A(j.secs).filter((s) => s && A(s.pts).length);
  // nothing proven is left of it
  if (rev.cut && !pointsOf(mode, j, topic).length) rev.none = 1;
  return { a: JSON.stringify(j), rev };
}

/* What a table or a poster came back without (exam, 2026-12-29): the thiazides' column with no example and no use, a poster on the management of asthma
   with no drug in it. → { find: what to look for, ask, put(j2) } or null; asked for once more, and proven like the rest */
const empty = (c) => !S(c) || /^[—–-]+$/.test(S(c));
export function gapsOf(mode, j, topic) {
  if (mode === 'table') {
    const hd = A(j.head).map(S), rows = A(j.rows).filter((r) => A(r).slice(1).some((c) => !empty(c))), at = rows.flatMap((r) => hd.map((h, c) => ({ r, c })).filter((x) => x.c && empty(r[x.c])));
    if (hd.length < 3 || at.length < 2) return null;
    const cols = [...new Set(at.map((x) => x.c))];
    return { find: cols.map((c) => `${hd[c]} ${at.filter((x) => x.c === c).map((x) => S(x.r[0])).join(' ')}`),
      ask: `جدول المقارنة «${S(j.title)}» فيه خانات فاضية. عبّي الفاضي بس، من المقاطع، بنفس لغة الجدول وبقصر باقي الخانات. اللي مش بالمقاطع اكتبه «—».\n${cols.map((c) => `- «${hd[c]}»: ${at.filter((x) => x.c === c).map((x) => `«${S(x.r[0])}»`).join('، ')}`).join('\n')}\nالصيغة: {"title":"...","head":${JSON.stringify(hd)},"rows":[["اسم الناحية زي ما هو","...", "..."]]}، والخانات اللي مش مطلوبة اتركها "".`,
      put: (k) => { let n = 0; A(k && k.rows).forEach((r) => { const to = rows.find((x) => S(x[0]) === S(A(r)[0])); if (!to) return; const was = n; hd.forEach((_, c) => { if (c && empty(to[c]) && !empty(r[c])) { to[c] = S(r[c]); n++; } }); const i = A(j.rows).indexOf(to), src = A(A(k.rsrc)[A(k.rows).indexOf(r)]); if (n > was && src.length && Array.isArray(j.rsrc)) j.rsrc[i] = Array.from(new Set([...A(j.rsrc[i]), ...src])).slice(0, 4); }); return n; } };
  }
  if (mode === 'poster' && /manag|treat|therap|علاج|تدبير/i.test(topic) && subsOf(A(j.secs).map((s) => A(s && s.pts).join(' ')).join(' ')).size < 2) return { find: [`${topic} drugs first line stepwise`],
    ask: `بوستر «${S(j.title)}» عن علاج، وما فيه ولا دوا. اكتب قسم واحد زيادة عن الأدوية: أسماؤها ومتى بينستعمل كل واحد، 3–5 نقاط قصيرة من المقاطع، بنفس لغة البوستر.\nالصيغة: {"title":"...","secs":[{"h":"...","pts":["..."]}],"key":[],"refs":[]}`,
    put: (k) => { const s = A(k && k.secs).find((x) => x && subsOf(A(x.pts).join(' ')).size); if (!s) return 0; const at = j.secs.findIndex((x) => /conclu|خلاص|خاتم/i.test(S(x && x.h))); j.secs.splice(at < 0 ? j.secs.length : at, 0, s); return 1; } };
  return null;
}
