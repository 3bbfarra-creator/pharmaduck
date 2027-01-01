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
//   8. (owner, 2026-12-22: «نخليه يفهم طبيعة الرسالة بدون ما يحتاج جمل محفوظة») no list of phrases: a message with nothing to
//      answer yet (help wanted but no question sent, lost, worried, a greeting, thanks) comes back as { say, quick }, a reply
//      written by the model for that message, free; and `how`, the way the student wants to be helped (hints only, step by
//      step, in English…), which the chat keeps and sends with every question after it;
//   9. `hint`: the browser's keyword rules see a tool where the small model sees a question, so Gemini decides. `sure: 2` tells
//      the browser the reading is confirmed, and its keyword rules stay out.
//  10. (owner, 2026-12-22, «حامل» read as a carrier in a question about a pregnant woman) every step says what the message
//      `means`, one plain English sentence. A question about a patient or a dose is always confirmed by Gemini, and only a
//      confirmed meaning is sent back (`mean`): the chat hands it to /duck/ask, which searches and answers by it.
//  11. (owner, 2026-12-22: «خلي كواك جاهز لأي رد، مش ضروري يدور بشرح الموقع الا اذا كان سؤال») a message that is not a study
//      question is answered from the conversation, never searched: `say` for a short reply, or the tool `talk` for a longer
//      one (what we said, the last answer shorter or translated, a letter). For `answer` it also says what the search needs:
//      `find` (one English search line per part of the question), `hard` (it needs reasoning: a stronger model) and `teach`
//      (an explanation: a small question follows it) and `cmp` (how things differ: «اعرضه كجدول» under the answer). `mem` is the chat's hidden memory (duckMind.js).
//      `study`: it found a study question to copy (`asks`), so the answer keeps its sources and checks whatever mark the
//      answering model puts on it (duck.js, 2026-12-22).
//  12. what it could not read, and messages that say it misunderstood (`again`), go to «شو ما فهم» (`miss`, duckMind.js).
// POST /duck/route { q, h: [{ q, a }], cards: [{ ref, say }], id }
//   → { steps: [{ do, topic, n }] } | { ask, opts: [{ t, do, topic }] } | { none: 1 }
// It costs no question of the day (counted apart, ROUTE_DAY per device) and is kept a day per message and context.
import { cfOut, counted } from './duckNeurons.js';
import { VG_JOBS, vercelSmall, vercelTurn } from './duckVercel.js';
import { store } from './duckStore.js';
import { asksOf, optionsOf, pageOf } from './duckParts.js';
import { caseOf, riskyOf } from './duckTrust.js';
import { subsOf } from './duckNames.js';
import { termsOf } from './duckSame.js';
import { setSay, spell } from './duckSay.js';

const ROUTE_DAY = 300, OWN_MS = 2500;
export const DOS = {
  answer: 'a normal question or explanation from the study notes (the default whenever knowledge of any subject is needed)',
  talk: 'write a text for the student that needs no study fact from outside this conversation: a recap of what was said, your last answer again in another form (length, wording, language, layout), an answer to a comment or objection about it, a letter or message, advice on studying or motivation',
  chapter: 'teach a whole chapter or lecture step by step («اشرحلي الشابتر التاني»)',
  web: 'search the internet: always when the student says to look on the internet, and for news, prices, new approvals or anything after 2025 that study notes cannot have',
  exam: 'a mock exam or quiz with several questions',
  cards: 'flashcards (question on one side, answer on the other); only when the student wants flashcards, not for points, notes or a way to memorise',
  sum: 'a summary of a topic or chapter, or of a text the student pasted (shorter, its main points). Add "own":true when it is the pasted text itself, in this message or the one before it, that is to be summed up, and not a topic',
  table: 'a comparison table, only when the message itself asks for the result as a table; wanting to know how things differ, or which is better, is "answer"',
  flow: 'a diagram or flowchart',
  poster: 'a scientific poster',
  deck: 'a presentation / slides / PowerPoint',
  report: 'write a research paper or report (بحث، تقرير) about any topic, comparisons included, short or long',
  prop: 'a research proposal (unique title, previous studies, methodology)',
  plan: 'a study plan or schedule before an exam',
  patient: 'you play a patient and the student talks to you, to practise; it needs no topic',
  viva: 'practise a project defence or oral exam',
  soap: 'analyse a patient case (SOAP)',
  calc: 'work out a number (a dose, a clearance…) from values the student gives; whether a drug suits a patient is "answer" and not this',
  ddi: 'drug-drug interactions',
  hot: 'what is most important / likely in the exam for a topic',
  mnemo: 'a mnemonic, trick or easy way to memorise or remember something',
  review: 'check a piece of work of the student\'s own (a proposal, research, report, homework, CV, any file or pasted text) for mistakes, judge it, or say whether it is right, good or ready to hand in. Only for work that exists already; a question about what a file says is "answer", and revising a chapter is not this',
  convert: 'the same file in another format, nothing written again: a file the student sends, or the paper, summary or slides already made in this chat ("as Word", "I want it PDF", "turn my PDF into Word"). Needs "to": docx, pdf, pptx, jpg, png or txt. Only when the message itself asks to change the format: an attached file is no such request, and wanting to know what is in it is "answer"',
};
const SYS = `You route messages of a university student (pharmacy first, any other university subject too) to the study assistant's tools. The student writes Palestinian Arabic, English or both, often with typos. First work out the nature of the message from its meaning and the conversation, never from single words: what does this student want to happen next, and do you already have what is needed for it? Reply with JSON only.
Tools ("do"):
${Object.entries(DOS).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
Stopped for now: sum, table, exam and soap. Asked for by name they are still those steps, but when he asks what you can do, do not offer them.
Decide in this order and stop at the first that fits:
1. The student names something to be made or done now (a tool above): that tool. A wish about the manner of all your coming replies, with no subject given in the message itself, makes nothing now, even when its verb is the name of a tool: that is "say" with "how" (4), and the subject talked about before is not taken for it. What they ask for decides, not the words of its topic: a paper about the differences between things is still a paper, a way to remember a list is still a mnemonic. Count what they ask for: every separate thing is a step of its own, so a message that joins two requests has two steps. "patient", "viva" and "convert" are right even with no topic or file yet; the tool asks for it.
2. The message, however short and even with no verb, puts a drug, disease, test or study term in front of you and wants to know something about it: "answer" ("ddi" when it is about taking drugs together). Two drugs side by side ask whether they go together. A question that follows your last answer and asks why, how or what about something is "answer" too, even when the answer touched on it.
3. The student waits for a text from you that needs no new fact: "talk". Asking for your last answer in another form, or for what was said earlier, is always this, since the reply is that text itself. So is a message that says your last answer was not clear to them or was too hard: tell it again an easier way at once, and never ask which part they mean.
4. Everything else: "say". A request for help that announces questions, homework or a subject without giving them has nothing in it to answer yet: "say", never "answer". So is a message that only sets how you should help from now on, with "how".
Output one of:
{"steps":[{"do":"<tool>","topic":"<the subject, standalone>","n":<number or 0>,"asks":"<only for answer: the study question itself, copied from the message, or completed from the conversation; empty when no actual question was given>","find":["<only for answer: English search words, drug names and scientific terms for the question; one entry for each separate part of it, 1 to 4>"],"hard":<only for answer: true when it takes reasoning over several facts: a patient case, a comparison with conditions, a difficult MCQ>,"teach":<only for answer: true when the student wants a concept or mechanism explained, false for an MCQ, true/false, a definition or a quick fact>,"cmp":<only for answer: true when it asks how two or more named things differ or compare>,"tbl":"<only for table: the word or words of the message that ask for a table, copied; empty when it only asks how things differ>","means":"<what the student means, one full plain sentence in English>"}],"sure":<true, or false when you had to guess>}  — usually one step; two or three only when the student asks for several things in one message, in their order.
{"ask":"<one short question back, in the student's language>","opts":[{"t":"<label>","do":"<tool>","topic":"…"}]}  — only when the message truly fits two different tools and the conversation does not settle it; 2 or 3 options.
{"say":"<your reply to the student>","quick":["<short reply the student may tap>"],"sure":true}  — when there is nothing to answer or make yet: they want help but have not sent the question or the subject, they are lost or worried, they answer something you asked and still have to send the material, or it is a greeting, thanks, small talk, a joke, how they feel, a reaction to your answer ("got it", "wow", "no way") or anything else that asks for no knowledge. Be ready for any message. Write the reply yourself for this very message, in the student's language and dialect (simple Palestinian Arabic for Arabic), warm and natural, at most two short sentences: take in what they said and ask for the one thing you need next. They can type the question, or attach a picture or a file. Palestinian words and grammar, never Egyptian ones: a negated verb is the separate word «ما» before the plain verb, never one word that opens with «م» and closes with «ش»; «مش» stands only before a noun or an adjective. Every sentence is short, whole and clear when read alone: it ends where its thought ends, and no second thought is hung on it without a full stop. "quick": 0 to 3 useful choices. A tap sends the words as the student's own message to you, so each is written as the student speaking to you: a request to you is an order in the second person («…لي»), what the student has or wants is in the first person, and it is never what you would do for them in your own voice. Never state a study fact, a dose or an answer in "say", never use it to promise a text the student is waiting for (that is "talk"), and never promise what the tools cannot do. If a real question or a clear request is there, use steps and not "say".
When the message is about something that is neither study nor you, this conversation or how the student feels (sport, politics, celebrities, shopping, the weather, gossip…), it is "say" with "off":true and no "quick"; do not comment on the subject.
You may add to any of them, an "answer" included, "how":"<one short instruction in Arabic>" when the message sets or changes the way the student wants to be helped from now on (hints without the answer, step by step, short, in English…), or "how":"normal" when they go back to normal answers. A message may do both, set the way and ask a question: then give the step of the question and "how" together. Leave it out otherwise. Add "again":true when the message says you misunderstood, or repeats the request before it in other words because the reply missed it; then read what they really wanted from both messages.
A message that only asks for what was just made in another file format is always "convert", never a new report and never "edit". In a "report" step add "who" and "num" when the student gives the name and the university number to put on the file, and "size": "s" when a short or brief one is wanted, "l" when a long or detailed one is.
Read every word by its sense in the whole sentence: a word with several senses (everyday and scientific, or the same spelling in the dialect) takes the one that fits who and what the sentence is about, and "means" says that sense outright.
Rules: "topic" must stand alone: when the message says "it", "this", "عليه", "عنه", "هاد", "هالشي", take the topic from the conversation; when that word could stand for more than one thing named before, "topic" and "means" name every one of them and never pick one. Keep drug names and terms in English as written. "n" is a number of questions or cards the student gave, else 0. A plain question is "answer", never "ask". Anything that needs a fact you would have to look up is "answer", never "talk" or "say"; a message that needs no fact is never "answer".`;
// added only when the chat has cards
const EDIT = `
Tool "edit": change a card that is already in the chat, listed under "Cards" (c1 is the newest). Use it when the message changes something that exists: more or fewer of it, another language, remove, rename, reorder, add a part, simpler, shorter, harder. A new thing, or the same tool about another topic beside the old one, is that tool and not "edit". A question about the content is "answer".
{"steps":[{"do":"edit","card":"c1", …only the fields that change… }],"sure":true}
Fields: "set":{setting:value} (only the settings and values listed for that card; a total and not a difference: 10 questions and "زيد 5" is n 15), "hide":["s8"] (remove or hide these parts), "back":["s3"] (bring hidden parts back), "rename":{"s2":"new title"}, "add":["title of a new part"], "move":{"s3":1} (part to its new position), "redo":["s4"] (write these parts again), "off":["notes"] and "on":["notes"] (the switches listed for the card), "note":"…" (anything else they want changed, one clear instruction in Arabic).
Parts are the labels listed for the card; "the last slide" is the label of the last one listed.
Examples: "خليهم 20 سؤال" → {"steps":[{"do":"edit","card":"c1","set":{"n":20}}],"sure":true}; "غيّرها للعربي" → {"steps":[{"do":"edit","card":"c1","set":{"lang":"ar"}}],"sure":true}; "خلي الأسئلة أصعب" → {"steps":[{"do":"edit","card":"c1","note":"خلي الأسئلة أصعب"}],"sure":true}`;

// added only when he sent a picture or a file earlier in the chat (owner, 2026-12-23: the questions after the first were answered without it)
const ATT = `
A picture or a file the student sent earlier in this chat is named before the message. Its text is not here, but the tools can be given it. Add "att" to every step: true when the message is about what is in it, whether it says so, points back to something in it, or goes on with the subject that came from it; false when the message is about something else, even in the same field. With true, "asks" is the question itself, and never answer or ask back for want of the file: "say" is not for a question about it.`;

const PASTED = /\[a text the student pasted/;
const TO = ['docx', 'pdf', 'pptx', 'jpg', 'png', 'txt'];
const str = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
export function jsonIn(a) {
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
  const out = readOf(j, refs);
  if (out && typeof j.how === 'string' && str(j.how, 160)) out.how = str(j.how, 160);
  if (out && j.again === true) out.again = true;
  // nothing to do with study: the reply is the site's own, with no choices about the subject (owner, 2026-12-22)
  if (out && out.say && j.off === true) { out.off = true; out.quick = []; }
  // an «answer» in which it found no question; not sent to the browser
  const st = Array.isArray(j && j.steps) ? j.steps[0] : j;
  if (out && out.steps && out.steps[0].do === 'answer' && !str(st && st.asks, 200)) Object.defineProperty(out, 'blank', { value: true });
  return out;
}
// what the search and the writer of an answer need to know about the question
function wantsOf(x) {
  const find = Array.from(new Set((Array.isArray(x.find) ? x.find : [x.find]).map((y) => (typeof y === 'string' ? str(y, 160) : '')).filter((y) => y.length > 2))).slice(0, 4);
  return { ...(str(x.asks, 200) ? { study: 1 } : {}), ...(find.length ? { find } : {}), ...(x.hard === true ? { hard: 1 } : {}), ...(x.teach === true ? { teach: 1 } : {}), ...(x.cmp === true ? { cmp: 1 } : {}) };
}
function readOf(j, refs) {
  if (!j || typeof j !== 'object') return null;
  if (typeof j.say === 'string' && str(j.say, 5) && !(Array.isArray(j.steps) && j.steps.length)) {
    return { say: String(j.say).trim().slice(0, 400), quick: (Array.isArray(j.quick) ? j.quick : []).map((x) => str(x, 60)).filter(Boolean).slice(0, 3) };
  }
  const step = (x) => (x && x.do === 'edit' ? editOf(x, refs) : x && Object.hasOwn(DOS, x.do) ? { do: x.do, topic: str(x.topic, 200), n: Math.max(0, Math.min(60, Math.floor(+x.n) || 0)), ...(str(x.means, 300) ? { mean: str(x.means, 300) } : {}), ...(x.do === 'answer' ? wantsOf(x) : {}), ...(typeof x.att === 'boolean' ? { att: x.att } : {}),
    ...(x.do === 'convert' && TO.includes(str(x.to, 5).toLowerCase()) ? { to: str(x.to, 5).toLowerCase() } : {}), ...(x.do === 'report' && str(x.who, 100) ? { who: str(x.who, 100) } : {}), ...(x.do === 'report' && str(x.num, 30) ? { num: str(x.num, 30) } : {}), ...(x.do === 'report' && ['s', 'l'].includes(x.size) ? { size: x.size } : {}), ...(x.do === 'table' && str(x.tbl, 60) ? { tbl: 1 } : {}), ...(x.do === 'sum' && x.own === true ? { own: 1 } : {}) } : null);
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
const SMALL = ['@cf/meta/llama-3.1-8b-instruct-fast', '@cf/zai-org/glm-4.7-flash', '@cf/mistralai/mistral-small-3.1-24b-instruct'];
const down = new Map();
const said = (r) => (typeof r === 'string' ? r : r && (r.response ?? (((r.choices || [])[0] || {}).message || {}).content));
// one request to a small model: read(text) → the result, or null when it can't be used and the next model is asked.
// env.SPARE(job, sys, text, max, ms): Google's Gemma, for the jobs in SPARED when Cloudflare answers none of them (owner, 2026-12-26)
const SPARED = ['webq', 'allergy', 'left', 'hint'];
// opt: job: its name in the day's count (duckNeurons.js) · max tokens · ms before giving up on a model · tries: how many may be slow or unreadable;
// one that fails at once takes none of them, so the only try of best() is not lost on a retired model
// env.CF_OFF: the developers' check, as if Cloudflare's day were over. Who answered goes in env.U.by[job]: 'cf', 'vercel' or 'gemma'
export async function aiSmall(env, sys, text, { job, max = 500, ms = 8000, tries = 3, read }) {
  if (!env.AI && !env.CF_OFF) throw new Error('no AI');
  const by = (w) => { if (env.U) (env.U.by ||= {})[job] = w; };
  const clean = (a) => read(typeof a === 'string' ? a.replace(/<think>[\s\S]*?(<\/think>|$)/g, '') : a);
  const all = Array.from(new Set([env.DUCK_ROUTE_MODEL, ...SMALL].filter(Boolean)));
  const up = all.filter((m) => !(down.get(m) > Date.now()));
  let err = null; const vercel = () => VG_JOBS.includes(job) && vercelTurn(env);
  for (const model of up.length ? up : all) {
    if (tries-- < 1 || cfOut() || env.CF_OFF || vercel()) break;
    try {
      let tm;
      const r = await Promise.race([
        // GLM thinks unless told not to, and its thoughts would use up `max`
        counted(env, job, model, { messages: [{ role: 'system', content: sys }, { role: 'user', content: text }], max_tokens: max, temperature: 0, ...(/glm/.test(model) ? { chat_template_kwargs: { enable_thinking: false } } : {}) }, said),
        new Promise((_, no) => { tm = setTimeout(() => { const e = new Error('slow'); e.slow = 1; no(e); }, ms); }),
      ]).finally(() => clearTimeout(tm));
      const a = said(r);
      const out = clean(a);
      if (out == null) { err = new Error('unread: ' + String(a).slice(0, 80)); continue; }
      by('cf');
      return { out, model };
    } catch (e) { err = e; if (!e.slow && !cfOut()) { down.set(model, Date.now() + 15 * 60000); tries++; } }
  }
  // Cloudflare's free day is over, or nearly: the same request at Vercel AI Gateway (duckVercel.js; owner, 2026-12-26), for the router and the passage pick
  if (vercel()) {
    try {
      const out = clean(await vercelSmall(env, job, sys, text, max, ms));
      if (out != null) { by('vercel'); return { out, model: 'vercel' }; }
      err = new Error('vercel unread');
    } catch (e) { err = e; }
  }
  if (env.SPARE && SPARED.includes(job) && !(err && err.slow)) {   // after a slow one the student has waited enough
    const a = await env.SPARE(job, sys, text, max, ms), out = a ? clean(a) : null;
    if (out != null) { by('gemma'); return { out, model: 'gemma' }; }
  }
  throw err || new Error('no model');
}
const sysOf = (refs, att) => SYS + (refs.length ? EDIT : '') + (att ? ATT : '');
export async function think(env, text, refs = [], att = false) {
  const { out: { out, sure }, model } = await aiSmall(env, sysOf(refs, att), text, { job: 'route', max: 600, read: (a) => {
    const j = jsonIn(a), o = routeOf(j, refs);
    if (!o) return null;
    // an «answer» in which it found no question is a guess too
    return { out: o, sure: String(j.sure) !== 'false' && !o.blank };
  } });
  return { out, model, sure };
}

// the same question to Gemini Flash-Lite; null when it can't (no key, its share is used, an error)
export async function thinkSmart(smart, text, refs = [], att = false) {
  try { const a = await smart(sysOf(refs, att), text); return a ? routeOf(jsonIn(a), refs) : null; } catch (e) { return null; }
}

// one of these for a message that has nothing to do with study, always in Palestinian Arabic (English for an English message)
const OFF = ['هاي برّا شغلي، أنا للدراسة بس. ابعتلي أي سؤال من موادك.', 'ما إلي بهالمواضيع، أنا بطة دراسة. شو عندك من المادة؟', 'أنا للدراسة بس. إذا في إشي مش واضح بموادك ابعته وبنحله سوا.'];
const offSay = (q) => (/[\u0600-\u06FF]/.test(q) ? OFF[Array.from(q).reduce((s, c) => (s * 31 + c.codePointAt(0)) % 9973, 7) % OFF.length] : 'That is outside what I do: I am here for studying only. Send me any question from your courses.');

// the small model's reading with nothing to back it
const MORE = /(^|\s)و[^\s\d]{3,}|بعدين|كمان|\b(and|then|also)\b/i;
// a second thing asked to be made, joined to the first: the small model dropped it («explain warfarin and write me questions on it», 2026-12-30)
const JOINED = /(?:^|\s)و\s?(?:ا?عمل|سو|[اأ]?عطي|حضر|جهز|لخص|اختبر|[اأ]?متحن|ارسم|[اأ]?كتب|اشرح|بدي|كمان)|(?:بعدين|بعدها)\s|\b(?:and|then|also)\s+(?:then\s+|also\s+)?(?:make|quiz|test|give|draw|write|summari[sz]e|prepare|create|explain)\b/iu;
// the same with no verb, after something to be made («a table of statins, and flashcards»); two such things in a question are only its words
const JOINED_N = /(?:^|\s)و\s?(?:ال)?(?:بطاق|فلاش|كروت|بوستر|ملصق|جدول|كويز|امتحان|اختبار|[اأ]سئل|ملخص|تلخيص|برزنت|سلايد|بحث|تقرير|مخطط|خريط)|\s(?:and|then|plus|&)\s+(?:a |an |some )?(?:quiz|exam|test|flash ?cards?|cards|poster|table|summary|slides|presentation|report|diagram|questions)\b/iu;
const joinAt = (steps, q) => { const k = q.search(JOINED); return k >= 0 ? k : ['answer', 'talk'].includes(steps[0].do) ? -1 : q.search(JOINED_N); };
function aloneOf(steps, hint, q) {
  if (steps.length === 1 && joinAt(steps, q) >= 0) return true;
  if (steps.some((x) => x.do !== 'answer')) return !steps.some((x) => x.do === hint) || (steps.length === 1 && MORE.test(q));
  return !!hint || !/[a-z]{3}/i.test(q);
}

/* One plain study question, as far as code can tell: no model is asked what it is (owner, 2026-12-24). Only the first of a chat, with choices, or
   true/false, or a question word and an English term, and nothing in it that asks for a thing to be made, for a way of being helped, or about a patient. */
const TF = /true\s*(?:or|\/)\s*false|صح\s*(?:و|أو|او|ولا|\/)\s*(?:ال)?(?:غلط|خط)/i, WH = /^(?:طيب\s+|يعني\s+)?(?:شو|ليش|لماذا|كيف|وين|متى|[إا]يمتى|مين|ما\s+(?:هو|هي|الفرق)|what|why|how|when|which|where|explain|define)(?![\p{L}])/iu;
const MAKE = /(?:^|\s)(?:[أا]عمل|سو[ّي]|جه[ّ]?ز|حض[ّ]?ر|[أا]?كتب|لخ[ّ]?ص|حو[ّ]?ل|ترجم|[إا]?رسم|صم[ّ]?م|[إا]?ختبر|[إا]?متحن|[أا]?بعت|دو[ّ]?ر|[إا]?بحث|[إا]?حسب|[أا]?حفظ|[أا]?تذكر|تلميح|لم[ّ]?ح|بدي|ساعد|خلي)|كويز|امتحان|ملخص|جدول|بوستر|مخطط|خطة|برزنت|بحث|بروبوزال|\b(?:make|create|write|generate|prepare|draw|design|summar\w*|translate|convert|quiz|exam|flashcards?|table|slides?|presentation|deck|report|proposal|poster|plan|calculate|remember|memori\w*|mnemonic|hints?|help|search|step by step|from now)\b/iu;
export function sureOf(q, b = {}) {
  if (b.old || b.file || b.att || b.how || b.hint || b.mem || (Array.isArray(b.h) && b.h.length) || (Array.isArray(b.cards) && b.cards.length)) return null;
  const mcq = optionsOf(q).length > 2;
  if (q.length > (mcq ? 900 : 200) || riskyOf('', q) || caseOf(q) || asksOf(q).length > 1 || MAKE.test(q) || (!mcq && !TF.test(q) && !(WH.test(q) && /[a-z]{4}/i.test(q) && (subsOf(q).size > 0 || termsOf(q).asks.includes('1'))))) return null;
  return { do: 'answer', topic: '', n: 0, study: 1, ...(mcq && q.length > 260 ? { hard: 1 } : {}), ...(/فرق|قارن|differ|compar|\bvs\b/i.test(q) && !mcq ? { cmp: 1 } : {}), ...(/^(?:ليش|كيف|why|how|explain)/i.test(q) ? { teach: 1 } : {}) };
}

// miss({ q, prev, what, did }): «شو ما فهم» · opt.exam: a developer's «امتحان الفهم», read afresh, uncounted and unlogged · opt.free(): the owner, no daily limit
export async function route(body, env, now, bump, smart, miss, opt = {}) {
  // of a long pasted text, its two ends: the request is in one of them
  const q0 = str(body && body.q, 12000), q = q0.length > 4000 ? `${q0.slice(0, 2800)} … ${q0.slice(-1100)}` : q0, dev = String((body && body.id) || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
  if (q.length < 2 || !dev) return [200, { none: 1 }];
  // a page of questions and nothing else is to be answered: no model is asked (owner, 2026-12-24: one read it as «make an exam»)
  const page = body.file ? { head: '', items: [] } : pageOf(body.q);
  if (page.items.length && !page.head && !opt.exam) return [200, { steps: [{ do: 'answer', topic: '', n: 0, study: 1, ...(body.att ? { att: false } : {}) }], sure: 2 }];
  const one = opt.exam ? null : sureOf(String(body.q).trim(), body);
  if (one) return [200, { steps: [one], sure: 2 }];
  // a page sent before stays whole, or «the last one» in it is not seen
  const h = (Array.isArray(body.h) ? body.h : []).slice(-2).map((x) => { const p = pageOf(x && x.q).items.length; const w = p ? 0 : str(x && x.q, 12000).split(' ').length; return { q: str(x && x.q, p ? 4000 : 300) + (w >= 35 ? ` … [a text the student pasted, ${w} words]` : ''), a: str(x && x.a, p ? 1500 : 300) }; });
  const cards = (Array.isArray(body.cards) ? body.cards : []).slice(0, 3).map((x) => ({ ref: str(x && x.ref, 3), say: str(x && x.say, 1200) })).filter((x) => /^c\d$/.test(x.ref) && x.say);
  const refs = cards.map((x) => x.ref);
  const mem = str(body.mem, 1500), how = str(body.how, 160), hint = str(body.hint, 20), file = str(body.file, 5).replace(/[^a-z]/g, '');
  const a0 = body.att && typeof body.att === 'object' ? body.att : null, att = a0 ? { k: a0.k === 'img' ? 'picture' : 'file', n: str(a0.n, 120), head: str(a0.head, 300), hits: (Array.isArray(a0.hits) ? a0.hits : []).slice(0, 8).map((x) => str(x, 40)).join(', ') } : null;
  const key = new Request('https://duck.cache/route/' + (await sha('v25|' + (att ? `${att.k} ${att.n} ${att.head} ${att.hits}|` : '') + mem + '|' + file + '|' + how + '|' + hint + '|' + q.toLowerCase() + '|' + h.map((x) => x.q + '>' + x.a).join('|') + '|' + cards.map((x) => x.ref + x.say).join('|'))));
  const hit = opt.exam ? null : await store.match(key);
  if (hit) return [200, await hit.json()];
  const day = new Date(now).toISOString().slice(0, 10);
  if (!opt.exam && (await bump(env, 'r:' + dev, day, +env.DUCK_ROUTE_DAY || ROUTE_DAY)) < 0 && !(opt.free && (await opt.free()))) return [200, { none: 1 }];
  const text = (att ? `Earlier in this chat the student sent a ${att.k}: «${att.n}»${att.head ? `, which begins: ${att.head}` : ''}${att.hits ? `\nWords of the new message that are in it: ${att.hits}` : ''}\n\n` : '') + (mem ? `Earlier in this chat (memory):\n${mem}\n\n` : '') + (h.length ? 'Conversation so far:\n' + h.map((x) => `Student: ${x.q}\nAssistant: ${x.a}`).join('\n') + '\n\n' : '')
    + (how ? `How the student asked to be helped, in force until changed: ${how}\nIf the new message ends or changes this, even in one sentence before a question, you must give "how" ("normal" to end it).\n\n` : '')
    + (cards.length ? 'Cards:\n' + cards.map((x) => `${x.ref} = ${x.say}`).join('\n') + '\n\n' : '') + (file ? `The student attached a file with this message (${file}).\n` : '') + `New message: ${q}`;
  let out = null, sure = false, why = '', first = null, own = false, need = false;
  // the key he linked reads it first, and Cloudflare is not asked; silent for OWN_MS, the small model starts beside it, then the usual way (owner, 2026-12-26)
  const mine = smart && smart.mine ? thinkSmart(smart.mine, text, refs, !!att) : null, his = mine && await Promise.race([mine, new Promise((ok) => { setTimeout(ok, OWN_MS, null); })]);
  // the better model is asked beside the small one, not after it, where the rules below ask it whatever the small one says (owner, 2026-12-24)
  const early = !!his || !!smart && !file && (riskyOf('', q) || !!how || !!att || (!hint && !/[a-z]{3}/i.test(q)));
  const better = () => { const s = thinkSmart(smart, text, refs, !!att); return mine ? Promise.any([mine, s].map((p) => p.then((x) => x || Promise.reject(new Error('none'))))).catch(() => null) : s; };
  const small = his ? null : think(env, text, refs, !!att).catch((e) => { why = String((e && e.message) || e).slice(0, 160); return null; });
  const b0 = his || (early ? await better() : null);
  // the small one's reading is only needed when the better one gave none
  const r0 = b0 && !opt.exam ? null : await small;
  if (r0) { out = first = r0.out; sure = own = r0.sure; } else out = b0;
  // The small model alone is believed only where something else agrees with it (owner's exam, 2026-12-22: Gemini had none of the
  // 14 mistakes; 8 were the small model's, sure of itself): a tool the keyword rules see too, in a message that asks for one
  // thing, or a question with an English term in it. A question all in Arabic it also has to translate for the search
  // the small model is weak at changing a card, and at seeing that a short message after one is about it
  // and at writing a reply in Arabic
  // and at a word with two senses: a question about a patient or a dose is confirmed
  if (out && (riskyOf('', q) || out.ask || out.say || out.again || (out.steps && out.steps[0].do === 'talk') || (out.steps && aloneOf(out.steps, hint, q)) || out.steps.some((x) => x.do === 'edit') || (cards.length && q.split(' ').length <= 12 && out.steps[0].do === 'answer'))) sure = false;
  // the way he wants to be helped is in force or changing: missed, every later answer is wrong (owner, 2026-12-22)
  if (out && (how || out.how)) sure = false;
  // is it about what he sent? Taken wrong, the answer comes from nowhere, or from the wrong place
  if (out && att) sure = false;
  if (early || page.items.length) sure = false;
  // «لخصها» after a pasted text: that text, or a topic of the notes?
  if (out && out.steps && out.steps.some((x) => x.do === 'sum' && !x.own) && h.some((x) => PASTED.test(x.q))) sure = false;
  // with a file attached the chat only asks whether it is a conversion: no second opinion on the rest
  if (!sure && smart && !(file && out && out.steps && out.steps[0].do !== 'convert')) {
    need = true;
    const b = early ? b0 : await better();
    if (b) {
      out = { ...b, sure: 2 }; sure = true;
      // both found no question in it: answered from the conversation, which still turns to the notes when a fact is needed
      if (b.blank && b.steps.length === 1) out.steps = [{ do: 'talk', topic: b.steps[0].topic, n: 0, ...(b.steps[0].mean ? { mean: b.steps[0].mean } : {}) }];
    }
  }
  // nobody free to confirm, and one of two joined requests went missing: each half is read alone, the second with the first before it
  const at = !sure && out && out.steps && out.steps.length === 1 && !file ? joinAt(out.steps, q) : -1;
  if (at > 3) {
    const a = q.slice(0, at), b = q.slice(at).trim(), one = (t) => think(env, t, refs, !!att).then((r) => (r.out.steps || [])[0], () => null);
    const [x, y] = await Promise.all([one(text.slice(0, text.length - q.length) + a), one(`Conversation so far:\nStudent: ${a}\nAssistant: Done.\n\nNew message: ${b}`)]);
    if (x && y && x.do !== y.do) out.steps = [x, { ...y, topic: x.topic || y.topic }];
  }
  // «عن شو بيحكي الملف» opened the conversion card (owner, 2026-12-22): the small model alone takes an attached file for a
  // request to convert it. A message that names a format is read in the browser before this (convAsk), so nothing is lost
  if (out && out.steps && out.sure !== 2 && out.steps.some((x) => x.do === 'convert')) {
    const rest = out.steps.filter((x) => x.do !== 'convert');
    out.steps = rest.length ? rest : [{ do: 'answer', topic: out.steps[0].topic, n: 0 }];
  }
  // a calculation needs a number to work with
  const nums = /[0-9٠-٩]/.test(q + h.map((x) => x.q).join(' ')) || hint === 'calc';
  if (out && out.steps) out.steps = out.steps.map((x) => {
    const s = x.do === 'calc' && !nums ? { ...x, do: 'answer' } : { ...x };
    // «شو الفرق بين …» opened the table card (owner, 2026-12-22): a table nobody asked for in words is a question. The small
    // model alone copies any words as the ones that ask, so without Gemini the message has to name a table
    if (s.do === 'table' && hint !== 'table' && !/جدول|جداول|\btables?\b/i.test(q) && !(out.sure === 2 && s.tbl)) Object.assign(s, { do: 'answer', cmp: 1, study: 1 });
    delete s.tbl;
    // «cream and ointment, the difference in two sentences» came back as a research paper after a minute (everyday round, 2026-12-31): a paper is for who asks for one
    if (s.do === 'report' && hint !== 'report' && !/بحث|أبحاث|ابحاث|تقرير|ورق[ةه]|مقال|دراس[ةه]|واجب|وظيف[ةه]|تكليف|صفح(?:ة|ه|ات|تين)|\b(?:reports?|papers?|research|essays?|reviews?|assignments?|articles?|pages?|homework)\b/i.test(q)) { delete s.size; Object.assign(s, { do: 'answer', study: 1 }); }
    // a short question about a patient became a whole SOAP note, with the drug he is allergic to in its plan (2026-12-27): the note is for who asks for it
    if (s.do === 'soap' && hint !== 'soap' && !/soap|سوب|(?:حل|حلل|تحليل|analy|solve|work ?up)\S*\s.{0,20}(?:حال|case)|case (?:analysis|study|note)/i.test(q)) Object.assign(s, { do: 'answer', study: 1 });
    if (out.sure !== 2) delete s.mean;
    // nobody free to say it: the text he has just pasted, when his message names none of the topic («لخصها بنقاط»)
    if (s.do === 'sum' && !s.own && out.sure !== 2 && h.length && PASTED.test(h[h.length - 1].q) && !(s.topic.toLowerCase().match(/[\p{L}\d]{4,}/gu) || []).some((w) => !/^(?:text|about|paragraph|passage)$/.test(w) && q.toLowerCase().includes(w))) s.own = 1;
    // a guess with nothing in it that looks like a question does not overrule the writer's [دردشة]
    if (!sure && !/[?؟]|[a-z]{3}/i.test(q)) delete s.study;
    // a word it may have misread must not steer the search of a question about a patient or a dose
    if (out.sure !== 2 && riskyOf('', q)) delete s.find;
    return s;
  });
  if (out && out.off) out.say = offSay(q);
  // «I do not get it, make it simpler» after an answer came back with «shall we take an example?» and nothing else (exam, 2026-12-31): the last answer is said again
  if (out && out.say && !out.how && !out.off && h.length && /بس[ّ]?ط|مش فاهم|ما فهمت|ما وصلت|simpl(?:er|ify)|(?:don'?t|didn'?t) (?:get|understand)/i.test(q)) { delete out.say; delete out.quick; out.steps = [{ do: 'talk', topic: '', n: 0, mean: 'The student wants the last answer said again, whole, in simpler words with an example' }]; }
  // only the way he wants to be helped: the site's own words; any other reply is checked for slips of spelling
  else if (out && out.say && out.how) { out.say = setSay(out.how, q); out.quick = []; }
  else if (out && out.say) { out.say = spell(out.say, q); out.quick = out.quick.map((x) => spell(x, q)); }
  if (out && out.ask) { out.ask = spell(out.ask, q); out.opts.forEach((o) => { o.t = spell(o.t, q); }); }
  const did = (x) => (!x ? '' : x.say ? 'say' : x.ask ? 'ask' : x.steps.map((y) => `${y.do}${y.topic ? ': ' + y.topic : ''}`).join(' + '));
  if (opt.exam) return [200, { out, first: did(first), smart: !!(out && out.sure === 2), need, why: why || (opt.why || []).join(' · '), wait: (opt.why || {}).wait }];
  // with a file only «is it a conversion?» was asked, so nothing is learned from it
  if (miss && !file) {
    const prev = h.length ? h[h.length - 1].q : '';
    if (!out) await miss({ q, prev, what: 'lost', did: why });
    else if (out.again) await miss({ q, prev, what: 'again', did: did(out) });
    else if (!sure && !own) await miss({ q, prev, what: 'guess', did: did(out) });
  }
  const res = out || { none: 1, why: why || 'unread' };
  // a guess nobody confirmed is not kept
  if (out && sure) await store.put(key, new Response(JSON.stringify(res), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=86400' } }));
  // own: his key read it, said for the times developers see; never in what is kept
  return [200, his ? { ...res, own: 1 } : res];
}
