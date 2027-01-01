import { counted, searchNotes } from '@/lib/duck';
import { deviceId } from '@/lib/leaderboard';
import { currentAccount } from '@/lib/account';

/* «راجعلي ملفي» (owner, 2026-12-25: «تقترح عليه شو يسوي وتقله اذا ملفه جاهز ولا لأ»): the student's file is cut into passages, each read for
   mistakes by the worker (workers/transfer/src/duckReview.js), then looked at as a whole, and its references are looked up. What code can
   tell is told by code: which page, a citation with no reference, a year to come, and the verdict itself (verdictOf).
   d = { id, name, lang, slide, st: 'set' | 'run' | 'done', n: passages, bad, next, kind, refs: { all, ok, skip, err }, miss: [labels], unrev: some findings had no second model, lone: one model alone read some of it } */
export const PART = 7000, PARTS_MAX = 16;
const ASK_AR = /راجع|دق[ّ]?ق|صح[ّ]?حل|قي[ّ]?مل|(?:فيه|فيها|عنده?|لاقي|طلع|شوف)[^\n]{0,25}(?:أ|ا)?(?:غلاط|خطاء|غلط)|صح (?:و|أو|او|أم|ام) ?(?:ل[أا]|لا|غلط|خط[أا])|جاهز|شو ر[أا]يك|[أا]عطيني ملاحظات|زابط|بيزبط ولا/;
const WORK = /ملف|بحث|بروبوزال|بروبوزل|مقترح|تقرير|ريبورت|واجب|وظيف|مشروع|ملخص|شغل|حل[يّ]|سلايد|عرض|رسال|كتابت|نص|(?:^|\s)هاد|(?:^|\s)ه?ال/;
const ASK_EN = /\b(?:review|check|proof ?read|correct|critique|evaluate|grade|assess)\b[^\n]{0,20}\b(?:my|this|the|it|attached)\b|\b(?:any|find|for|has|have) (?:the )?(?:mistakes?|errors?)\b|\b(?:is|are) (?:it|this|my [\w ]{2,30}|the \w+) (?:right|correct|ready|ok|good)\b|\bready to (?:submit|hand in)\b/i;
// a question on one thing in the file («السؤال التالت صح ولا غلط؟»), or a chapter to revise, is not this
const NOT = /سؤال|شابتر|فصل|محاضر|امتحان|للامتحان|لخص|ترجم|اشرح|\b(?:question|chapter|lecture|exam|summari[sz]e|translate|explain)\b/i;
export const reviewAsk = (q) => !NOT.test(q) && ((ASK_AR.test(q) && WORK.test(q)) || ASK_EN.test(q));
export const newReview = (q, a) => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: a.n || '', lang: /[\u0600-\u06FF]/.test(q) ? 'ar' : 'en', slide: /\.pptx$/i.test(a.n || ''), st: 'set' });

const flat = (s) => String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/[^\p{L}\p{N}]+/gu, '');
const REFS = /^\W*(?:\d+\W+)?(?:references?|bibliography|works cited|literature cited|(?:قائمة )?(?:ال)?(?:مراجع|مصادر)(?: والمراجع)?)\W*$/i;
const AFTER = /^\W*(?:appendi(?:x|ces)|annex|questionnaire|(?:ال)?ملاحق|ملحق|(?:ال)?استبي?ان)/i;
// the lines of the reference list, taken out of what is read: they are looked up instead
function split(pages) {
  const all = pages.flatMap((p, k) => String(p).split('\n').map((t) => ({ t: t.trim(), k }))).filter((x) => x.t);
  let at = -1;
  all.forEach((x, i) => { if (REFS.test(x.t) && i > all.length * 0.3) at = i; });
  if (at < 0) return { body: all, refs: [] };
  let end = all.findIndex((x, i) => i > at + 1 && AFTER.test(x.t));
  if (end < 0) end = all.length;
  return { body: [...all.slice(0, at), ...all.slice(end)], refs: all.slice(at + 1, end).map((x) => x.t) };
}
const NUM = /^\W{0,2}(\d{1,3})\W{1,3}(?=\D)/;
export function refsOf(lines) {
  const numbered = lines.filter((l) => NUM.test(l)).length >= Math.max(1, lines.length / 6), out = [];
  for (const l of lines) {
    if (/^\d{1,4}$/.test(l)) continue;   // a page number
    const m = numbered && l.match(NUM);
    if (m && +m[1] === out.length + 1) out.push(l.slice(m[0].length));
    // not numbered: a new one starts with an author after a line that has its year
    else if (!out.length || (!numbered && /^\p{Lu}[\p{L}'’-]+,?\s/u.test(l) && /(?:19|20)\d\d/.test(out[out.length - 1]) && /[.)\d]$/.test(out[out.length - 1]))) out.push(l.replace(/^[•\-*]\s*/, ''));
    else out[out.length - 1] += ' ' + l;
  }
  return { list: out.map((x) => x.trim()).filter((x) => x.length > 15), numbered };
}
export function partsOf(pages, max = PART) {
  const { body, refs } = split(pages), parts = [];
  for (const x of body) for (let t = x.t; t; t = t.slice(max)) {
    const l = t.slice(0, max), p = parts[parts.length - 1];
    if (p && p.t.length + l.length < max) { p.t += '\n' + l; p.b = x.k; } else parts.push({ t: l, a: x.k, b: x.k });
  }
  // a last crumb goes with the one before it
  if (parts.length > 1 && parts[parts.length - 1].t.length < 500) { const p = parts.pop(), o = parts[parts.length - 1]; o.t += '\n' + p.t; o.b = p.b; }
  return { parts, heads: body.map((x) => x.t).filter((t) => t.length < 80 && !/[.,;:،؛]$/.test(t) && /\p{L}{3}/u.test(t)).concat(refs.length ? ['References'] : []).join('\n').slice(0, 4000), ...(refs.length ? refsOf(refs) : { list: [], numbered: false }), text: body.map((x) => x.t).join('\n') };
}
// [3], [1,4], [2-5] in the text against the list: what code can tell for certain
export function citeFaults({ text, list, numbered }, en, year = new Date().getFullYear()) {
  const out = [], used = new Set();
  let first = '';
  for (const m of text.matchAll(/\[(\d{1,3}(?:\s*[-–,،]\s*\d{1,3})*)\]/g)) for (const x of m[1].split(/[,،]/)) {
    const [a, b = a] = x.split(/[-–]/).map((y) => +y);
    for (let n = a; n <= Math.min(b, a + 60); n++) { used.add(n); if (n > list.length && !first) first = m[0]; }
  }
  if (list.length && first) out.push({ s: 'big', k: 'cite', q: first, code: 1, w: en ? `The text cites ${first}, and the list has only ${list.length} references.` : `النص بيستشهد بـ ${first}، والقائمة فيها ${list.length} مراجع بس.`, f: en ? 'Add the missing reference or correct the number.' : 'زيد المرجع الناقص أو صلّح الرقم.' });
  const never = numbered && used.size ? list.map((_, i) => i + 1).filter((n) => !used.has(n)) : [];
  if (never.length) out.push({ s: 'small', k: 'cite', q: '', code: 1, w: en ? `References never cited in the text: ${never.join(', ')}.` : `مراجع بالقائمة وما انذكرت بالنص: ${never.join('، ')}.`, f: en ? 'Cite each where it was used, or take it out.' : 'اذكر كل واحد وين استعملته، أو شيله من القائمة.' });
  list.forEach((r) => {
    const y = (r.replace(/\b10\.\d{4,}\S*|https?:\S+/g, '').match(/(?<!\d)20\d\d(?!\d)/g) || []).map(Number).find((n) => n > year + 1);
    if (y) out.push({ s: 'big', k: 'cite', q: r.slice(0, 160), code: 1, w: en ? `Its year is ${y}, which has not come yet.` : `سنته ${y}، ولسا ما إجت.`, f: en ? 'Open the study and copy its real year; if you cannot find it, take it out.' : 'افتح الدراسة وانسخ سنتها الحقيقية، وإذا ما لقيتها شيل المرجع.' });
  });
  return out;
}
const REF = {
  none: ['mid', 'ما لقيته بـ Crossref ولا Europe PMC.', 'دوّر عليه بعنوانه بـ Google Scholar. إذا ما طلع، بدّله بدراسة موجودة.', 'Not found in Crossref or Europe PMC.', 'Search its title in Google Scholar. If it is not there, replace it with a study that exists.'],
  other: ['big', 'الـ DOI اللي معه لدراسة تانية: «{t}».', 'افتح الـ DOI وتأكد أي دراسة قصدك، وصلّح المرجع.', 'Its DOI belongs to another paper: "{t}".', 'Open the DOI, see which study you meant, and correct the reference.'],
  year: ['mid', 'سنة النشر المسجّلة {y}.', 'صلّح السنة بالقائمة وبالنص.', 'Its recorded year is {y}.', 'Correct the year in the list and in the text.'],
  off: ['big', 'هالدراسة مسحوبة (retracted).', 'ما تعتمد عليها، بدّلها بدراسة تانية.', 'This study was retracted.', 'Do not rely on it: use another one.'],
};
export const refFault = (ref, r, en) => {
  const x = REF[r.v]; if (!x) return null;
  const put = (s) => s.replace('{t}', (r.hit || {}).t || '').replace('{y}', (r.hit || {}).y || '');
  return { s: x[0], k: 'cite', q: ref.slice(0, 160), w: put(x[en ? 3 : 1]), f: x[en ? 4 : 2], code: 1, ...(r.v === 'none' ? { un: 1 } : {}), ...(r.hit && r.hit.url ? { url: r.hit.url } : {}) };
};
const AR = /[\u0600-\u06FF]/, RANK = { big: 0, mid: 1, small: 2 };
// two texts on the same thing: the shorter one's words are mostly in the other. One sentence may hold two different mistakes
const ws = (s) => new Set(String(s).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3));
const alike = (a, b, least = 0.4) => { const x = ws(a), y = ws(b), n = Math.min(x.size, y.size); return n > 0 && [...x].filter((w) => y.has(w)).length / n >= least; };
const bits = (q) => String(q).split(/\.{3}|…/).map(flat).filter((x) => x.length > 11);
// one mistake once, the serious first, with the page its words are on
export function merge(list, pages) {
  const P = pages.map(flat), all = P.join(''), out = [];
  const nums = (o) => new Set(`${o.q} ${o.w}`.match(/\d+(?:\.\d+)?/g) || []);
  for (const z of list) {
    // the whole of a long file is read from digests: words that are not his are not shown as his
    const x = z.q && !z.code && !all.includes(flat(z.q)) && !bits(z.q).some((b) => all.includes(b)) ? { ...z, q: '' } : z, N = nums(z);
    const a = flat(x.q), A = bits(x.q), y = out.find((o) => (x.t && o.t ? alike(x.t, o.t, 0.5) : x.t || o.t ? alike(x.q || o.q, `${x.t || o.t} ${x.t ? x.w : o.w}`, 0.6)
      : bits(o.q).some((b) => A.some((c) => c.includes(b) || b.includes(c))) && (o.code || (x.k === o.k && x.k !== 'match') || alike(x.w, o.w) || alike(x.f || '', o.f || '', 0.6) || (a === flat(o.q) && z.by !== o.by)))
      || (!x.t && !o.t && !x.q !== !o.q && [...nums(o)].filter((n) => N.has(n)).length > 1));
    const i = a && pages.length > 1 ? P.findIndex((p) => p.includes(a.slice(0, 40))) : -1, at = i >= 0 ? { at: i + 1 } : {};
    if (y) {
      if (AR.test(x.w) && !AR.test(y.w) && !y.code) Object.assign(y, { w: x.w, f: x.f });
      if (RANK[x.s] < RANK[y.s] && !x.un) y.s = x.s;
      if (x.q && !y.q && !y.t) Object.assign(y, { q: x.q, ...at });
      continue;
    }
    out.push({ ...x, ...at });
  }
  return out.sort((x, y) => RANK[x.s] - RANK[y.s] || (x.un || 0) - (y.un || 0));
}
// part: some of it was not read, so nobody can say · no: something serious · near: only things to fix or to make sure of · one: nothing found, but by one
// model alone · yes: two of them found nothing that should hold it back
export const verdictOf = (d) => (d.bad.some((x) => x.s === 'big' && !x.un) ? 'no' : (d.miss || []).length ? 'part' : d.bad.some((x) => x.s !== 'small') ? 'near' : d.lone ? 'one' : 'yes');
// for the questions after it («ليش النقطة 3 غلط؟»): the numbers are the card's
export const reviewText = (d) => (d.st !== 'done' ? '' : `[راجعت ملف «${d.name}»، النتيجة: ${verdictOf(d)}]\n${d.bad.map((x, i) => `${i + 1}. ${x.q ? `«${x.q}»: ` : x.t ? `ناقص ${x.t}: ` : ''}${x.w} الحل: ${x.f}`).join('\n')}`);

const running = new Set();
export const isRunning = (id) => running.has(id);
const wait = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
/* a: the attachment (its pictures may still be read: a.io.left). set(fn): changes the card, wherever the student is. say(k, n, all): where it stands.
   Throws { code } when the day's allowance ends before anything was read. */
export async function runReview(d, a, route, set, say) {
  if (running.has(d.id)) return;
  running.add(d.id);
  const en = d.lang === 'en', who = { id: deviceId(), token: (currentAccount() || {}).token || undefined };
  try {
    while (a.io && a.io.left) { say('pics', a.io.left); await wait(1000); }
    const f = partsOf(a.pages), ps = f.parts.slice(0, PARTS_MAX), one = ps.length === 1, L = (p) => (a.pages.length > 1 ? `${p.a + 1}${p.b > p.a ? `–${p.b + 1}` : ''}` : '');
    set((x) => ({ ...x, st: 'run' }));
    const got = [], miss = f.parts.slice(PARTS_MAX).map(L);
    let stop = null, done = 0, unrev = 0, lone = 0, whole = null;
    const send = async (b) => {
      for (let k = 0; ; k++) try { return await counted('/duck/review', { ...who, name: d.name, lang: d.lang, ...b }); } catch (e) { if (e.code !== 'busy' || k > 1) throw e; await wait(k ? 35000 : 15000); }
    };
    const part = async (p, i) => {
      if (stop) { miss.push(L(p)); return; }
      let ids = [];
      try { ids = (await searchNotes(p.t.slice(0, 2500), route, 6)).map((x) => x.i); } catch { /* no index: read without the notes */ }
      try { const r = await send({ step: 'part', doc: p.t, at: L(p), ids, more: !one }); got[i] = r; if (r.unrev) unrev = 1; } catch (e) { if (e.code !== 'busy') stop = e; miss.push(L(p)); }
      say('part', ++done, ps.length);
    };
    const end = f.list.length ? `\n[Here the file has its list of ${f.list.length} references, checked elsewhere.]` : '';
    const all = async (b) => { try { whole = await send({ step: 'whole', heads: f.heads, ...b }); if (whole.unrev) unrev = 1; } catch { miss.push('*'); } };
    const refs = { all: f.list.length, ok: 0, skip: 0, err: 0 }, rb = [];
    const look = async () => {
      const l = f.list.slice(0, 48);
      refs.err += f.list.length - l.length;
      for (let k = 0; k < l.length; k += 8) {
        const some = l.slice(k, k + 8);
        let rows = [];
        try { rows = (await send({ step: 'refs', list: some })).rows; } catch { /* counted as not looked up */ }
        some.forEach((r, i) => { const v = (rows[i] || {}).v || 'err'; if (v in refs) refs[v]++; const x = rows[i] && refFault(r, rows[i], en); if (x) rb.push(x); });
      }
    };
    say('part', 0, ps.length);
    const looking = look();
    if (one) await Promise.all([part(ps[0], 0), all({ doc: ps[0].t + end })]);
    else {
      // two at a time, as the free models allow
      const q = ps.map((p, i) => [p, i]), run = async () => { while (q.length) await part(...q.shift()); };
      await Promise.all([run(), run()]);
      if (got.some(Boolean)) { say('whole'); await all({ dig: ps.map((p, i) => (got[i] ? `[${L(p) || i + 1}] ${got[i].dig || p.t.slice(0, 500)}` : '')).filter(Boolean).join('\n\n') + end }); }
    }
    if (!got.some(Boolean) && !whole) throw stop || Object.assign(new Error('busy'), { code: 'busy' });
    // a short file is read twice as it is: as a passage and as a whole, by two models or by one
    lone = one ? !(whole && got[0] && (whole.by !== got[0].by || !whole.unrev || !got[0].unrev)) : unrev;
    say('refs'); await looking;
    const bad = merge([...((whole || {}).bad || []).map((x) => ({ ...x, by: 'whole' })), ...got.filter(Boolean).flatMap((r) => r.bad), ...citeFaults(f, en), ...rb], a.pages);
    set((x) => ({ ...x, st: 'done', bad, next: ((whole || {}).next || []).filter((s) => !bad.some((b) => alike(s, `${b.t || ''} ${b.w} ${b.f}`, 0.6))), kind: (whole || {}).kind || '', refs, miss: miss.filter(Boolean).concat(miss.some((m) => !m) ? ['*'] : []), ...(unrev ? { unrev: 1 } : {}), ...(lone ? { lone: 1 } : {}) }));
  } catch (e) { set((x) => ({ ...x, st: 'set' })); throw e; } finally { running.delete(d.id); }
}
