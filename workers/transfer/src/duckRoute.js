// Quack's smart router (owner, 2026-12-21): a small Workers AI model reads the student's message with the last turns
// and says what to do with it, in place of guessing from keywords alone:
//   1. which tool (or a plain answer, a chapter, the web…), and its topic;
//   2. a short question back when the message could mean two things ({ ask, opts });
//   3. several tools one after another («لخصلي الشابتر واعملي عليه كويز» → [sum, exam]);
//   4. the context: «اعملي عليه كويز» takes its topic from the conversation;
//   5. the keyword rules in the browser stay as the fallback: any failure here answers { none: 1 } and the chat goes on.
// POST /duck/route { q, h: [{ q, a }], id } → { steps: [{ do, topic, n }] } | { ask, opts: [{ t, do, topic }] } | { none: 1 }
// It costs no question of the day (counted apart, ROUTE_DAY per device) and is kept a day per message and context.
const ROUTE_DAY = 300;
export const DOS = {
  answer: 'a normal question or explanation from the study notes (the default)',
  chapter: 'teach a whole chapter or lecture step by step («اشرحلي الشابتر التاني»)',
  web: 'search the internet: the student asks for the web, or for news, prices, new approvals or anything after 2025 that study notes cannot have',
  exam: 'a mock exam or quiz with several questions',
  cards: 'flashcards',
  sum: 'a summary of a topic or chapter',
  table: 'a comparison table',
  flow: 'a diagram or flowchart',
  poster: 'a scientific poster',
  deck: 'a presentation / slides / PowerPoint',
  report: 'write a research paper or report about a topic',
  prop: 'a research proposal (unique title, previous studies, methodology)',
  plan: 'a study plan or schedule before an exam',
  patient: 'role-play a virtual patient to practise counselling',
  viva: 'practise a project defence or oral exam',
  soap: 'analyse a patient case (SOAP)',
  calc: 'calculate a dose, a clearance or another number',
  ddi: 'drug-drug interactions',
  hot: 'what is most important / likely in the exam for a topic',
  mnemo: 'a mnemonic or trick to memorise',
  chat: 'greetings, thanks or small talk',
};
const SYS = `You route messages of a pharmacy student to the study assistant's tools. Reply with JSON only.
Tools ("do"):
${Object.entries(DOS).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
Output one of:
{"steps":[{"do":"<tool>","topic":"<the subject, standalone>","n":<number or 0>}]}  — usually one step; two or three only when the student asks for several things in one message, in their order.
{"ask":"<one short question back, in the student's language>","opts":[{"t":"<label>","do":"<tool>","topic":"…"}]}  — only when the message truly fits two different tools and the conversation does not settle it; 2 or 3 options.
Rules: "topic" must stand alone: when the message says "it", "this", "عليه", "عنه", "هاد", "هالشي", take the topic from the conversation. Keep drug names and terms in English as written. "n" is a number of questions or cards the student gave, else 0. A plain question is "answer", never "ask".`;

const str = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
function jsonIn(a) {
  if (a && typeof a === 'object') return a;   // some models hand back the JSON already read
  const t = String(a || ''), i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i < 0 || j <= i) return null;
  try { return JSON.parse(t.slice(i, j + 1)); } catch (e) { return null; }
}
// only what the chat can do, with clean fields
export function routeOf(j) {
  if (!j || typeof j !== 'object') return null;
  const step = (x) => (x && DOS[x.do] ? { do: x.do, topic: str(x.topic, 200), n: Math.max(0, Math.min(60, Math.floor(+x.n) || 0)) } : null);
  if (typeof j.ask === 'string' && Array.isArray(j.opts)) {
    const opts = j.opts.map((o) => { const s = step(o); return s && o.t ? { ...s, t: str(o.t, 80) } : null; }).filter(Boolean).slice(0, 3);
    if (opts.length >= 2 && new Set(opts.map((o) => o.do)).size >= 2) return { ask: str(j.ask, 200), opts };
  }
  const steps = (Array.isArray(j.steps) ? j.steps : j.do ? [j] : []).map(step).filter(Boolean).slice(0, 3);
  return steps.length ? { steps } : null;
}

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 40);
}

// the small models, in order: one that Cloudflare retired or that fails gives its place to the next for 15 minutes
const SMALL = ['@cf/meta/llama-3.1-8b-instruct-fast', '@cf/qwen/qwen3-30b-a3b-fp8', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/meta/llama-3.2-3b-instruct'];
const down = new Map();
export async function think(env, text) {
  const all = Array.from(new Set([env.DUCK_ROUTE_MODEL, ...SMALL].filter(Boolean)));
  const up = all.filter((m) => !(down.get(m) > Date.now()));
  let err = null;
  for (const model of (up.length ? up : all).slice(0, 3)) {
    try {
      const r = await env.AI.run(model, { messages: [{ role: 'system', content: SYS }, { role: 'user', content: text }], max_tokens: 400, temperature: 0 });
      const a = typeof r === 'string' ? r : r && (r.response ?? (((r.choices || [])[0] || {}).message || {}).content);
      const out = routeOf(jsonIn(typeof a === 'string' ? a.replace(/<think>[\s\S]*?(<\/think>|$)/g, '') : a));
      if (out) return { out, model };
      err = new Error('unread: ' + String(a).slice(0, 80));
    } catch (e) { err = e; down.set(model, Date.now() + 15 * 60000); }
  }
  throw err || new Error('no model');
}

export async function route(body, env, now, bump) {
  const q = str(body && body.q, 600), dev = String((body && body.id) || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
  if (q.length < 2 || !dev || !env.AI) return [200, { none: 1 }];
  const h = (Array.isArray(body.h) ? body.h : []).slice(-2).map((x) => ({ q: str(x && x.q, 300), a: str(x && x.a, 300) }));
  const key = new Request('https://duck.cache/route/' + (await sha(q.toLowerCase() + '|' + h.map((x) => x.q).join('|'))));
  const hit = await caches.default.match(key);
  if (hit) return [200, await hit.json()];
  const day = new Date(now).toISOString().slice(0, 10);
  if ((await bump(env, 'r:' + dev, day, +env.DUCK_ROUTE_DAY || ROUTE_DAY)) < 0) return [200, { none: 1 }];
  const ctx = h.length ? 'Conversation so far:\n' + h.map((x) => `Student: ${x.q}\nAssistant: ${x.a}`).join('\n') + '\n\n' : '';
  let out = null, why = '';
  try { out = (await think(env, `${ctx}New message: ${q}`)).out; } catch (e) { why = String((e && e.message) || e).slice(0, 160); }
  const res = out || { none: 1, why: why || 'unread' };
  if (out) await caches.default.put(key, new Response(JSON.stringify(res), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=86400' } }));
  return [200, res];
}
