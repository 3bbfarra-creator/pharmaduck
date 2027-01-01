import { twPost } from '@/lib/tweaks';
import { devRun } from '@/lib/devRun';
import { askDuck, seePic } from '@/lib/duck';
import { hintOf } from '@/lib/duckHint';
import { questionsFor } from '@/lib/xpDoors';
import { molQuestions, molPic } from '@/lib/molPic';

/* The run of «امتحن Quack» (components/DuckEval.jsx draws it), in the background: lib/devRun.js. Each question goes the way a
   student's does (owner, 2026-12-23: «خليه يمتحنه زي كإنه طالب بيبعت أسئلة واكيد الموديلات بتتبدل لحالها»): the router, the search, whichever
   model answers, the review. The worker's `ran` says what each model did with it.
   res: { at, beat, n, want: { subj, n }, log: [{ q, right, got, r: 'ok' | 'bad' | 'none' | 'err', by, ms, st (ms of each part), ran, why, a }], all, qs, end }
   qs (the questions) is kept until the run is whole, so one that was cut goes on with the very same questions. */
export const NAME = { solar: 'Solar Pro 4 (Upstage)', vgoss: 'GPT-OSS 120B (Vercel)', vggem: 'Gemma 4 26B (Vercel)', gemini: 'Gemini Flash-Lite', mistral: 'Mistral Saba', gemini2: 'Gemini Flash', gemma: 'Gemma 4 26B (Google)', gemma4: 'Gemma 4 31B (Google)', hydrogen: 'Gemini 4 Hydrogen', gemini36: 'Gemini 3.6 Flash', gemini3p: 'Gemini 3 Flash Preview', gemini31: 'Gemini 3.1 Flash-Lite', particle: 'Kilo · Particle-1', kilo: 'Kilo · INTELLECT-4', glyph: 'Kilo · Glyph Cluster', beam: 'Kilo · Beam', glmv: 'Z.ai · GLM-4.6V (صور)', clod: 'Gemma 4 31B (CLōD)', requesty: 'Gemma 4 31B (Requesty)', kado: 'Kado · DeepSeek V4.1', helium: 'Gemini Helium', zai: 'Z.ai · GLM Flash', cerebras: 'Cerebras', groq: 'Groq · GPT-OSS 20B', groq2: 'Groq · GPT-OSS 120B', qwen: 'Groq · Qwen 3', llama4: 'Groq (4)', sambanova: 'SambaNova · DeepSeek', sambanova2: 'SambaNova · Qwen', ollama: 'Ollama Cloud', openrouter: 'OpenRouter · GLM', openrouter2: 'OpenRouter · INTELLECT-4', cf: 'Cloudflare · Llama 3.3', cf2: 'Cloudflare · Qwen', cf3: 'Cloudflare · Llama 4' };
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

// one question, as DuckChatPage's send() does it
async function send(q, T) {
  const text = textOf(q), t0 = Date.now();
  let ran = [], opt = {}, img = null;
  let route = 0;
  if (q.mol) {
    img = await molPic(q.mol);
    const s = await seePic(img, 1);
    ran = s.ran || [];
    opt = { seen: s.text, img: s.fig || !s.text ? img : undefined };
  } else {
    let r = null;
    try { r = (await twPost('/duck/rtest', { q: text, hint: hintOf(text) || undefined })).out; } catch { /* the chat then asks as it is */ }
    route = Date.now() - t0;
    if (T.stopped()) return null;
    if (r && (r.say || r.ask)) return { a: r.say || r.ask, by: 'duck', ran, ms: Date.now() - t0, note: 'رد عليه كإنه مش سؤال' };
    const s = r && r.steps && r.steps.length === 1 ? r.steps[0] : null;
    if (s && s.do === 'answer') opt = { mean: s.mean, parts: s.find, hard: s.hard, study: s.study, check: s.teach };
    else if (r && r.steps && r.sure === 2) return { a: '', by: 'duck', ran, ms: Date.now() - t0, note: `فهمه طلب أداة (${r.steps.map((x) => x.do).join('، ')})` };
  }
  const x = await askDuck(text, '', [], { ...opt, exam: 1 });
  return { ...x, ran: [...ran, ...(x.ran || [])], ms: Date.now() - t0, st: { route, ...x.ms } };
}

async function work(cut, want, T) {
  let r = cut;
  if (!r) {
    T.busy('بجمع الأسئلة…');
    const all = [];
    for (const s of want.subj) { try { (await (s === 'draw' ? molQuestions() : questionsFor(s))).forEach((q) => { if (q.o.length <= 8 && q.q.length < 900) all.push(q); }); } catch { /* skip */ } }
    const qs = pickSome(all, want.n).map(({ q, o, a, mol }) => ({ q, o, a, ...(mol ? { mol } : {}) }));
    if (!qs.length || T.stopped()) return;
    r = { at: Date.now(), n: qs.length, want, log: [], qs };
  }
  T.keep(r);
  while (!T.stopped() && r.log.length < r.n) {
    const q = r.qs[r.log.length], row = { q: q.q, right: q.o[q.a] };
    T.busy(`سؤال ${r.log.length + 1} من ${r.n}`);
    let x = null;
    for (let k = 0; !x; k++) {
      try { x = await send(q, T); break; } catch (e) {
        if (T.stopped()) break;   // this question is asked again when the run goes on
        // a phone that slept or lost its signal: asked again. «Busy» is what a student would see, so it counts
        if (e.code === 'net' && k < 2) { await T.wait(4000); continue; }
        x = { err: e.code || 'busy', ran: e.ran || [], all: e.all };
      }
    }
    if (!x || (T.stopped() && !x.a)) break;
    if (x.all) r.all = x.all;
    const real = !!NAME[x.by], got = x.err ? -1 : letterOf(x.a, q);
    Object.assign(row, { by: real ? x.by : '', ms: x.ms || 0, ...(x.st ? { st: x.st } : {}), ran: (x.ran || []).map(({ id, r: s, msg }) => ({ id, r: s, ...(s === 'err' && msg ? { msg } : {}) })), ...(x.note ? { note: x.note } : {}) });
    // no model wrote it (all were out: the notes word for word, or «busy»)
    row.r = x.err || (!real && !x.note && !x.none) ? 'err' : got === q.a ? 'ok' : got < 0 ? 'none' : 'bad';
    if (['bad', 'none'].includes(row.r)) {
      Object.assign(row, { got: got >= 0 ? q.o[got] : '', a: String(x.a).slice(0, 600) });
      // why it was wrong, as a model of another provider sees it (worker duck.js whyWrong)
      if (real && !q.mol) try { row.why = (await twPost('/duck/eval', { q: textOf(q), ids: (x.src || []).map((d) => d.i).filter((i) => typeof i === 'number'), m: x.by, right: q.o[q.a], a: String(x.a).slice(0, 1500) })).cause || ''; } catch { row.why = ''; /* nobody could say */ }
    }
    r.log.push(row);
    T.keep(r);
  }
  r.end = r.log.length < r.n ? 'stop' : 'done';
  if (r.end === 'done') delete r.qs;
  T.keep(r);
}

/* Each model over the whole run: { id, ok, bad, none: what its answers were, help: read a picture or reviewed, no: { reason: times }, msg }.
   A model busy at first that then answered the same question counts as answering it. */
export function byModel(log) {
  const M = {}, of = (id) => M[id] || (M[id] = { id, ok: 0, bad: 0, none: 0, help: 0, no: {} });
  for (const x of log) {
    if (x.by) of(x.by)[x.r]++;
    for (const id of new Set(x.ran.map((y) => y.id))) {
      const mine = x.ran.filter((y) => y.id === id);
      if (mine.some((y) => y.r === 'ok')) { if (id !== x.by) of(id).help++; continue; }
      if (id === x.by) continue;
      const last = mine[mine.length - 1], m = of(id);
      m.no[last.r] = (m.no[last.r] || 0) + 1;
      if (last.msg) m.msg = last.msg;
    }
  }
  return Object.values(M).map((m) => ({ ...m, n: m.ok + m.bad + m.none }));
}
// results from before 2026-12-23 were per model and have no `log`
const X = devRun({ key: 'pd_duck_eval', work, left: (r) => !!(r.qs && r.log) && r.log.length < r.n });
export const { use: useEval, start: startEval, stop: stopEval, open: openEval, canGoOn } = X;
