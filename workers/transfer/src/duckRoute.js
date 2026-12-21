// Quack's smart router (owner, 2026-12-21): a small Workers AI model reads the student's message with the last turns
// and says what to do with it, in place of guessing from keywords alone:
//   1. which tool (or a plain answer, a chapter, the web…), and its topic;
//   2. a short question back when the message could mean two things ({ ask, opts });
//   3. several tools one after another («لخصلي الشابتر واعملي عليه كويز» → [sum, exam]);
//   4. the context: «اعملي عليه كويز» takes its topic from the conversation;
//   5. the keyword rules in the browser stay as the fallback: any failure here answers { none: 1 } and the chat goes on.
//   6. (owner, 2026-12-21: «ما بينفع نسويه يفهم أي شي؟» → «اعمل 1 و 2 و 3») when the small model fails, says it guessed
//      ("sure": false), wants to ask back, or the message may change a card, Gemini Flash-Lite decides (`smart`, given by
//      duck.js: at most DUCK_ROUTE_SMART_DAY a day, so the answers keep their share of its free day);
//   7. `cards` are the last cards of the chat, described by the browser (apps/web/src/lib/duckEdit.js): a message that
//      changes one comes back as { do: 'edit', card, set, hide, … }, which the browser checks and applies.
// POST /duck/route { q, h: [{ q, a }], cards: [{ ref, say }], id }
//   → { steps: [{ do, topic, n }] } | { ask, opts: [{ t, do, topic }] } | { none: 1 }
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
const SYS = `You route messages of a university student (pharmacy first, any other university subject too) to the study assistant's tools. The student writes Palestinian Arabic, English or both, often with typos. Work out what they mean. Reply with JSON only.
Tools ("do"):
${Object.entries(DOS).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
Output one of:
{"steps":[{"do":"<tool>","topic":"<the subject, standalone>","n":<number or 0>}],"sure":<true, or false when you had to guess>}  — usually one step; two or three only when the student asks for several things in one message, in their order.
{"ask":"<one short question back, in the student's language>","opts":[{"t":"<label>","do":"<tool>","topic":"…"}]}  — only when the message truly fits two different tools and the conversation does not settle it; 2 or 3 options.
Rules: "topic" must stand alone: when the message says "it", "this", "عليه", "عنه", "هاد", "هالشي", take the topic from the conversation. Keep drug names and terms in English as written. "n" is a number of questions or cards the student gave, else 0. A plain question is "answer", never "ask".`;
// added only when the chat has cards
const EDIT = `
Tool "edit": change a card that is already in the chat, listed under "Cards" (c1 is the newest). Use it when the message changes something that exists: more or fewer of it, another language, remove, rename, reorder, add a part, simpler, shorter, harder. A new thing, or the same tool about another topic beside the old one, is that tool and not "edit". A question about the content is "answer".
{"steps":[{"do":"edit","card":"c1", …only the fields that change… }],"sure":true}
Fields: "set":{setting:value} (only the settings and values listed for that card; a total and not a difference: 10 questions and "زيد 5" is n 15), "hide":["s8"] (remove or hide these parts), "back":["s3"] (bring hidden parts back), "rename":{"s2":"new title"}, "add":["title of a new part"], "move":{"s3":1} (part to its new position), "redo":["s4"] (write these parts again), "off":["notes"] and "on":["notes"] (the switches listed for the card), "note":"…" (anything else they want changed, one clear instruction in Arabic).
Parts are the labels listed for the card; "the last slide" is the label of the last one listed.
Examples: "خليهم 20 سؤال" → {"steps":[{"do":"edit","card":"c1","set":{"n":20}}],"sure":true}; "غيّرها للعربي" → {"steps":[{"do":"edit","card":"c1","set":{"lang":"ar"}}],"sure":true}; "خلي الأسئلة أصعب" → {"steps":[{"do":"edit","card":"c1","note":"خلي الأسئلة أصعب"}],"sure":true}`;

const str = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
function jsonIn(a) {
  if (a && typeof a === 'object') return a;   // some models hand back the JSON already read
  const t = String(a || ''), i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i < 0 || j <= i) return null;
  try { return JSON.parse(t.slice(i, j + 1)); } catch (e) { return null; }
}
// an edit step with clean fields; the browser checks them against the card itself
const PART = /^(?:[a-z]\d{1,2}|key|refs)$/;
function editOf(x, refs) {
  const card = str(x.card, 4) || (refs.length === 1 ? refs[0] : '');
  if (!refs.includes(card)) return null;
  const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o) : []);
  const list = (a) => (Array.isArray(a) ? a : a ? [a] : []).map((y) => str(y, 200)).filter(Boolean).slice(0, 20);
  const parts = (a) => list(a).filter((y) => PART.test(y));
  const e = {
    set: Object.fromEntries(obj(x.set).filter(([k, v]) => /^[a-z]{1,8}$/i.test(k) && ['string', 'number', 'boolean'].includes(typeof v)).slice(0, 8).map(([k, v]) => [k, typeof v === 'string' ? str(v, 200) : v])),
    hide: parts(x.hide), back: parts(x.back), redo: parts(x.redo), add: list(x.add).slice(0, 5), off: list(x.off), on: list(x.on), note: str(x.note, 300),
    rename: Object.fromEntries(obj(x.rename).filter(([k, v]) => PART.test(k) && str(v, 5)).slice(0, 20).map(([k, v]) => [k, str(v, 120)])),
    move: Object.fromEntries(obj(x.move).filter(([k, v]) => PART.test(k) && +v >= 1).slice(0, 20).map(([k, v]) => [k, Math.floor(+v)])),
  };
  const out = { do: 'edit', card };
  for (const [k, v] of Object.entries(e)) if (typeof v === 'string' ? v : Array.isArray(v) ? v.length : Object.keys(v).length) out[k] = v;
  return Object.keys(out).length > 2 ? out : null;
}
// only what the chat can do, with clean fields; `refs`: the cards it may edit
export function routeOf(j, refs = []) {
  if (!j || typeof j !== 'object') return null;
  const step = (x) => (x && x.do === 'edit' ? editOf(x, refs) : x && Object.hasOwn(DOS, x.do) ? { do: x.do, topic: str(x.topic, 200), n: Math.max(0, Math.min(60, Math.floor(+x.n) || 0)) } : null);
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
export async function think(env, text, refs = []) {
  if (!env.AI) throw new Error('no AI');
  const all = Array.from(new Set([env.DUCK_ROUTE_MODEL, ...SMALL].filter(Boolean)));
  const up = all.filter((m) => !(down.get(m) > Date.now()));
  let err = null;
  for (const model of (up.length ? up : all).slice(0, 3)) {
    try {
      const r = await env.AI.run(model, { messages: [{ role: 'system', content: refs.length ? SYS + EDIT : SYS }, { role: 'user', content: text }], max_tokens: 500, temperature: 0 });
      const a = typeof r === 'string' ? r : r && (r.response ?? (((r.choices || [])[0] || {}).message || {}).content);
      const j = jsonIn(typeof a === 'string' ? a.replace(/<think>[\s\S]*?(<\/think>|$)/g, '') : a);
      const out = routeOf(j, refs);
      if (out) return { out, model, sure: String(j.sure) !== 'false' };
      err = new Error('unread: ' + String(a).slice(0, 80));
    } catch (e) { err = e; down.set(model, Date.now() + 15 * 60000); }
  }
  throw err || new Error('no model');
}

// the same question to Gemini Flash-Lite; null when it can't (no key, its share is used, an error)
export async function thinkSmart(smart, text, refs = []) {
  try { const a = await smart(refs.length ? SYS + EDIT : SYS, text); return a ? routeOf(jsonIn(a), refs) : null; } catch (e) { return null; }
}

export async function route(body, env, now, bump, smart) {
  const q = str(body && body.q, 600), dev = String((body && body.id) || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
  if (q.length < 2 || !dev) return [200, { none: 1 }];
  const h = (Array.isArray(body.h) ? body.h : []).slice(-2).map((x) => ({ q: str(x && x.q, 300), a: str(x && x.a, 300) }));
  const cards = (Array.isArray(body.cards) ? body.cards : []).slice(0, 3).map((x) => ({ ref: str(x && x.ref, 3), say: str(x && x.say, 1200) })).filter((x) => /^c\d$/.test(x.ref) && x.say);
  const refs = cards.map((x) => x.ref);
  const key = new Request('https://duck.cache/route/' + (await sha('v2|' + q.toLowerCase() + '|' + h.map((x) => x.q).join('|') + '|' + cards.map((x) => x.ref + x.say).join('|'))));
  const hit = await caches.default.match(key);
  if (hit) return [200, await hit.json()];
  const day = new Date(now).toISOString().slice(0, 10);
  if ((await bump(env, 'r:' + dev, day, +env.DUCK_ROUTE_DAY || ROUTE_DAY)) < 0) return [200, { none: 1 }];
  const text = (h.length ? 'Conversation so far:\n' + h.map((x) => `Student: ${x.q}\nAssistant: ${x.a}`).join('\n') + '\n\n' : '')
    + (cards.length ? 'Cards:\n' + cards.map((x) => `${x.ref} = ${x.say}`).join('\n') + '\n\n' : '') + `New message: ${q}`;
  let out = null, sure = false, why = '';
  try { const r = await think(env, text, refs); out = r.out; sure = r.sure; } catch (e) { why = String((e && e.message) || e).slice(0, 160); }
  // the small model is weak at changing a card, and at seeing that a short message after one is about it
  if (out && (out.ask || out.steps.some((x) => x.do === 'edit') || (cards.length && q.split(' ').length <= 12 && out.steps[0].do === 'answer'))) sure = false;
  if (!sure && smart) { const b = await thinkSmart(smart, text, refs); if (b) { out = b; sure = true; } }
  const res = out || { none: 1, why: why || 'unread' };
  // a guess nobody confirmed is not kept
  if (out && sure) await caches.default.put(key, new Response(JSON.stringify(res), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=86400' } }));
  return [200, res];
}
