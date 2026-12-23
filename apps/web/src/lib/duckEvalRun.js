import { twPost } from '@/lib/tweaks';
import { devRun } from '@/lib/devRun';
import { searchNotes } from '@/lib/duck';
import { questionsFor } from '@/lib/xpDoors';
import { molQuestions, molPic } from '@/lib/molPic';

/* The run of «امتحن Quack» (components/DuckEval.jsx draws it), in the background: lib/devRun.js.
   res: { at, beat, n, want: { subj, n, models }, rows: { id: { ok, bad, none, err, ms, wrong, k: questions finished, stop } }, qs, ids, end }
   qs and ids (the questions, and the notes found for each) are kept until the run is whole, so one that was cut goes on
   with the very same questions. */
export const MODELS = [['gemini', 'Gemini Flash-Lite'], ['gemini2', 'Gemini Flash'], ['gemini36', 'Gemini 3.6 Flash'], ['gemini3p', 'Gemini 3 Flash'], ['hydrogen', 'Gemini 4 Hydrogen'], ['helium', 'Gemini Helium'], ['gemma', 'Gemma 4 26B'], ['gemma4', 'Gemma 4 31B'], ['qwen', 'Groq · Qwen 3'], ['openrouter', 'OpenRouter · GLM'], ['openrouter2', 'OpenRouter · INTELLECT-4'], ['groq', 'Groq · GPT-OSS 20B'], ['groq2', 'Groq · GPT-OSS'], ['cf', 'Cloudflare · Llama'], ['cf2', 'Cloudflare (2)'], ['gemini31', 'Gemini 3.1 Flash-Lite'], ['particle', 'Kilo · Particle-1'], ['kilo', 'Kilo'], ['glyph', 'Kilo · Glyph Cluster'], ['beam', 'Kilo · Beam'], ['glmv', 'Z.ai · GLM-4.6V'], ['vaaya', 'DeepSeek V4.1 Flash (Vaaya)'], ['clod', 'Gemma 4 31B (CLōD)']];
const L = 'abcdefgh';

// a fixed shuffle, so every model and every run gets the same questions
function pickSome(all, n, seed = 7) {
  const a = all.slice();
  let x = seed;
  for (let k = a.length - 1; k > 0; k--) { x = (x * 1103515245 + 12345) % 2147483648; const j = x % (k + 1); [a[k], a[j]] = [a[j], a[k]]; }
  return a.slice(0, n);
}
const textOf = (q) => `${q.q}\n${q.o.map((o, k) => `${L[k]}) ${o}`).join('\n')}`;
// the letter Quack chose (owner, 2026-12-21: too many «ما حسم»): «الجواب: b», «الجواب الصحيح هو (ب)», «Correct answer: C»;
// for True/False «✅ صح» / «❌ غلط»; else the option whose text the first line (then the first three) names, the longest
// one when one option's text holds another's ("Propranolol" in "Propranolol and atenolol")
const AR = 'أبجدهوزح';
const TF = { t: /^(true|t|صح|صحيح|correct)$/i, f: /^(false|f|غلط|خطأ|خطا|wrong|incorrect)$/i };
export function letterOf(a, q) {
  const s = String(a || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/\*\*/g, '').trim();
  const m = s.match(/(?:الجواب|الإجابة|الاجابة|answer)(?:\s+(?:الصح|الصحيح|الصحيحة|الصحيحه|النهائي|هو|هي|is|correct|final))*\s*[:：-]?\s*(?:هو|هي|is)?\s*[(\[]?([a-h]|[أبجدهوزح])(?=[)\].:،,\s]|$)/i);
  if (m) { const x = m[1].toLowerCase(); return L.includes(x) ? L.indexOf(x) : AR.indexOf(x); }
  const first = s.split('\n').find((x) => x.trim()) || '';
  const tf = [q.o.findIndex((o) => TF.t.test(String(o).trim())), q.o.findIndex((o) => TF.f.test(String(o).trim()))];
  if (q.o.length === 2 && tf[0] >= 0 && tf[1] >= 0) {
    if (/✅|^\s*(?:الجواب\s*[:：]?\s*)?(صح|صحيح|true)\b/i.test(first)) return tf[0];
    if (/❌|^\s*(?:الجواب\s*[:：]?\s*)?(غلط|خطأ|خطا|false)\b/i.test(first)) return tf[1];
  }
  const lead = first.match(/^\s*[(\[]?([a-h])[)\].]\s/i);
  if (lead) return L.indexOf(lead[1].toLowerCase());
  const named = (text) => {
    const t = text.toLowerCase();
    const hits = q.o.map((o, k) => [k, String(o).toLowerCase().trim()]).filter(([, o]) => o.length > 2 && t.includes(o));
    if (!hits.length) return -1;
    const top = Math.max(...hits.map(([, o]) => o.length));
    const best = hits.filter(([, o]) => o.length === top);
    // the longest named option wins only when every shorter hit is a part of it
    return best.length === 1 && hits.every(([, o]) => best[0][1].includes(o)) ? best[0][0] : -1;
  };
  const one = named(first);
  return one >= 0 ? one : named(s.split('\n').slice(0, 3).join(' '));
}

const OUT = ['full', 'nokey', 'nomodel', 'busy', 'blind'];   // no use asking this model again now
export const nameOf = (id) => (MODELS.find((m) => m[0] === id) || [id, id])[1];
const whole = (r, id) => { const x = r.rows[id]; return !!x && (!!x.stop || x.k >= r.n); };
// a model that was only busy, or out for its day, can be finished later («كمّل»)
const LATER = ['full', 'busy'];
const more = (r) => r.want.models.some((id) => { const x = r.rows[id]; return !x || (x.k < r.n && (!x.stop || LATER.includes(x.stop))); });
// a busy model steps aside and the others go on (owner, 2026-12-23: «بيضلهم يعطوا وقت كبير عشان مزحومين»). The run waits only when
// every model left is busy, this long in all; then they stop, and «كمّل» finishes them
const WAIT_ALL = 5 * 60000;

async function work(cut, want, T) {
  let r = cut;
  if (!r) {
    T.busy('بجمع الأسئلة…');
    const all = [];
    for (const s of want.subj) { try { (await (s === 'draw' ? molQuestions() : questionsFor(s))).forEach((q) => { if (q.o.length <= 8 && q.q.length < 900) all.push(q); }); } catch { /* skip */ } }
    const qs = pickSome(all, want.n).map(({ q, o, a, mol }) => ({ q, o, a, ...(mol ? { mol } : {}) }));
    if (!qs.length || T.stopped()) return;
    const ids = [];
    for (const q of qs) { if (q.mol) { ids.push([]); continue; } let f = []; try { f = await searchNotes(q.q + ' ' + q.o.join(' '), '', 8); } catch { /* none */ } ids.push(f.map((d) => d.i).filter((x) => typeof x === 'number')); }
    if (T.stopped()) return;
    r = { at: Date.now(), n: qs.length, want, rows: {}, qs, ids };
  }
  for (const x of Object.values(r.rows)) if (LATER.includes(x.stop)) delete x.stop;
  T.keep(r);
  const back = {};   // id → when a busy model may be asked again
  let waited = 0;
  while (!T.stopped()) {
    const left = r.want.models.filter((m) => !whole(r, m));
    if (!left.length) break;
    const id = left.find((m) => !(back[m] > Date.now()));
    if (!id) {
      const ms = Math.min(...left.map((m) => back[m])) - Date.now() + 500;
      if (waited + ms > WAIT_ALL) { left.forEach((m) => { r.rows[m].stop = 'busy'; }); break; }
      T.busy(`${left.map(nameOf).join('، ')}: مزحوم، بستنى ${Math.ceil(ms / 1000)} ث`);
      waited += ms;
      await T.wait(ms);
      continue;
    }
    const row = r.rows[id] || (r.rows[id] = { ok: 0, bad: 0, none: 0, err: 0, ms: 0, wrong: [], k: 0 });
    const q = r.qs[row.k];
    T.busy(`${nameOf(id)}: ${row.k + 1} من ${r.n}`);
    let x = null;
    try { const img = q.mol ? await molPic(q.mol) : undefined; x = await T.retry(() => twPost('/duck/eval', { q: textOf(q), ids: r.ids[row.k], m: id, img })); } catch (e) {
      if (T.stopped()) break;   // this question is asked again when the run goes on
      x = { err: e.code || 'net' };
    }
    if (x.err === 'busy' && x.wait > 0 && x.wait <= WAIT_ALL) { back[id] = Date.now() + x.wait; continue; }
    if (OUT.includes(x.err)) { row.stop = x.err; T.keep(r); continue; }   // this question is still to be asked
    if (x.err) { row.err++; row.msg = x.msg || x.err; } else {
      row.ms += x.ms || 0;
      const got = letterOf(x.a, q);
      if (got === q.a) row.ok++;
      else {
        if (got < 0) row.none++; else row.bad++;
        // why it was wrong, as a model of another provider sees it (worker duck.js whyWrong)
        let why;
        if (!q.mol) try { why = (await twPost('/duck/eval', { q: textOf(q), ids: r.ids[row.k], m: id, right: q.o[q.a], a: String(x.a).slice(0, 1500) })).cause || ''; } catch { why = ''; /* nobody could say */ }
        row.wrong.push({ why, q: q.q, right: q.o[q.a], got: got >= 0 ? q.o[got] : '', a: String(x.a).slice(0, 600) }); }
    }
    row.k++;
    T.keep(r);
  }
  r.end = more(r) ? 'stop' : 'done';
  if (r.end === 'done') { delete r.qs; delete r.ids; }
  T.keep(r);
}
// results saved before 2026-12-22 have no `qs` and are whole
const X = devRun({ key: 'pd_duck_eval', work, left: (r) => !!(r.qs && r.want) && more(r) });
export const { use: useEval, start: startEval, stop: stopEval, open: openEval, canGoOn } = X;
