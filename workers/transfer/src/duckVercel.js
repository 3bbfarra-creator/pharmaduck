// Vercel AI Gateway, Cloudflare's stand-in for the router and the passage pick (owner, 2026-12-26: «لما تخلص استهلاك cloudflare يحول
// على استهلاك المزود التاني»). Only when Workers AI's free day is used up (cfOut(), error 4006): the same request, at Vercel. Its free tier is $5 of credit every 30 days, for its
// free-tier models only. NEVER buy AI Gateway credit or turn on auto top-up, in code or by hand (owner, 2026-12-26: «لما يخلص رصيد ال5
// خلاص يستنى الريسيت الشهري»): this file calls only chat/completions and the free read of /v1/credits. Once the $5 is used up (402),
// Quack stops asking Vercel until the month's free credit comes back: duck_meta «vercel_out» says so to every worker, and only
// /v1/credits, which costs nothing, is read again every 6 hours to see the credit back. Meanwhile, and after any other refusal, the
// old way goes on (Gemma for what is unsure, then the keyword rules in the browser).
//   Key: AI_GATEWAY_API_KEY, the owner's GitHub secret, put on the test worker by staging.yml (never in the repository, never in chat).
//   Models (owner, 2026-12-26: «غيره لأرخص»): Amazon Nova Micro first, Llama 3.1 8B when Nova is busy. Both are free-tier models on
//   Amazon Bedrock, whose entries say no training on prompts and zero data retention (`ONLY` keeps them there). «امتحان الفهم» at
//   Vercel (test/vercel-exam.mjs, 21 messages): Nova Micro 18 right, 0.7 s; Llama 17, 0.8 s; Mistral Nemo 13, 2.3 s (cheapest, left out).
//   The free tier allows only a few requests a minute a model (a 429 «limit of 5 req»): the next model, then the old way.
//   AI_GATEWAY_MODEL (the exam) asks that model alone. Prices per million tokens [in, out] (2026-12-26) count the dollars of a
//   request that comes back without them.
// Each request is a row of the day's count (duckNeurons.js) as job «vercel_<job>», with no neurons and `d`, millionths of a dollar.
import { cfLow, cfOut, used } from './duckNeurons.js';
export const VG_JOBS = ['route', 'best'];
const URL = 'https://ai-gateway.vercel.sh/v1';
const MODELS = ['amazon/nova-micro', 'meta/llama-3.1-8b'], PRICE = { 'amazon/nova-micro': [0.035, 0.14], 'meta/llama-3.1-8b': [0.22, 0.22], 'mistral/mistral-nemo': [0.029, 0.03] };
// the provider each known model is kept on (the one its catalog entry says trains on nothing); another model goes where Vercel sends it
const ONLY = { 'meta/llama-3.1-8b': ['bedrock'], 'mistral/mistral-nemo': ['deepinfra'], 'amazon/nova-micro': ['bedrock'] };
// who picks the passages: rerankers, on the free tier too, 5 requests a minute each, no training on what they get. On 84 questions (owner, 2026-12-26;
// the notes' answer among what was picked, of 94): rerank-3 74, 2.5-lite 72, 3-lite 69, Nova 68, Cloudflare's reranker 69, the search's own order 65.
// Never a paid-only one here (cohere/rerank-v5-fast): its 402 would read as «the $5 is used up»
const RANKERS = ['voyage/rerank-3', 'voyage/rerank-2.5-lite', 'voyage/rerank-3-lite'];
Object.assign(PRICE, { 'voyage/rerank-3': [0.05, 0], 'voyage/rerank-2.5-lite': [0.02, 0], 'voyage/rerank-3-lite': [0.02, 0] });
const modelsOf = (env) => (env.AI_GATEWAY_MODEL ? [env.AI_GATEWAY_MODEL] : MODELS);
export const vgModel = (env) => modelsOf(env)[0];
// resting, in this worker only: not on the free tier or no payment method on the account (403), a wrong key (401): 3 hours, the owner
// is told on /dev; a 429 is that minute. `spent`: when the month's $5 was found used up (402), kept in D1 for every worker
export const vg = { till: 0, why: '', spent: 0, read: 0, rest: {} };   // rest: model → till, so a model being tried does not stop the one in use
const SPENT = 'vercel_out', LOOK = 6 * 3600000;
const rest = (model, status, msg) => {
  const ms = status === 429 ? 60000 : [401, 403].includes(status) ? 3 * 3600000 : 10 * 60000;
  vg.rest[model] = Date.now() + ms; vg.why = `${status} ${String(msg).slice(0, 240)}`;
  if (status === 401) vg.till = vg.rest[model];   // a wrong key stops every model
};
// the month's credit used up: noted once, so no worker asks again until /v1/credits shows it back
async function spentNow(env, msg) {
  vg.spent = Date.now(); vg.read = Date.now(); vg.look = Date.now(); vg.why = `402 ${String(msg).slice(0, 140)}`;
  try { await env.DB.prepare('INSERT OR REPLACE INTO duck_meta (k, v) VALUES (?, ?)').bind(SPENT, JSON.stringify({ at: vg.spent, why: vg.why })).run(); } catch (e) { /* this worker still knows */ }
}
// read D1 at most every 10 minutes; while spent, the free credit read at most every 6 hours decides whether to go on
async function spentStill(env) {
  if (env.DB && Date.now() - vg.read > 600000) {
    vg.read = Date.now();
    try { const r = await env.DB.prepare('SELECT v FROM duck_meta WHERE k = ?').bind(SPENT).first(); const j = r && JSON.parse(r.v); vg.spent = j ? j.at : 0; if (j) vg.why = j.why; vg.look = vg.look || 0; } catch (e) { /* as it was */ }
  }
  if (!vg.spent) return false;
  if (Date.now() - (vg.look || vg.spent) < LOOK) return true;
  vg.look = Date.now();
  const c = await vercelCredits(env);
  if (!(c.balance > 0)) return true;
  vg.spent = 0; vg.why = '';
  try { await env.DB.prepare('DELETE FROM duck_meta WHERE k = ?').bind(SPENT).run(); } catch (e) { /* the next look clears it */ }
  return false;
}
export const vgOut = () => vg.till > Date.now() || vg.spent > 0;
export const vgSpent = () => vg.spent;
// Vercel's turn: Cloudflare's day is over, or down to the last neurons, which are the search's (duckNeurons.js KEEP)
// the owner's stop (2026-12-28): with DUCK_VERCEL `off` (staging.yml) the worker acts as if it had no key, so nothing of the $5 goes before Quack is published
export const vercelOff = (env) => (env.DUCK_VERCEL === 'off' ? Object.assign(Object.create(env), { AI_GATEWAY_API_KEY: '' }) : env);
export const vercelTurn = (env) => !!env.AI_GATEWAY_API_KEY && !(vg.till > Date.now()) && (cfOut() || !!env.CF_OFF || (cfLow() && !vg.spent));
const said = (j) => (((j && j.choices) || [])[0] || {}).message?.content;

// one request: the text of the reply, or a thrown error (e.slow after ms). A model busy this minute (429) hands over to the next
export const vercelSmall = (env, job, sys, text, max, ms) => first(env, modelsOf(env), async (model) => said(await one(env, job, model, 'chat/completions', { messages: [{ role: 'system', content: sys }, { role: 'user', content: text }], max_tokens: max, temperature: 0, ...(ONLY[model] ? { providerOptions: { gateway: { only: ONLY[model] } } } : {}) }, ms)));
// the passages' scores for a question, in their order
export const vercelRank = (env, job, query, documents, ms) => first(env, RANKERS, async (model) => {
  const j = await one(env, job, model, 'rerank', { query, documents, top_n: documents.length }, ms), v = Array(documents.length).fill(0);
  if (!Array.isArray(j && j.results) || !j.results.length) throw new Error('vercel: no scores');
  j.results.forEach((x) => { v[x.index] = +x.relevance_score || 0; });
  return v;
});
/* Writing and reviewing answers (owner, 2026-12-26: «نوصل حد vercel ونستفيد منه»): two entries of duck.js CHAIN, vgoss (GPT-OSS 120B when Groq's
   45 a day are gone) and vggem (Gemma 4 26B when Google is slow), on hosts that train on nothing and keep nothing. WRITE_DAY dollars a day for
   both, the last quarter for risky questions: 30 days of it leave half a dollar of the $5 for the router and the passages.
   shortcut: the day's dollars are read every 5 minutes (duckNeurons.js used), so a rush may pass them by a few cents; the entries' own caps stop it */
const WRITE_DAY = 0.15;
Object.assign(ONLY, { 'openai/gpt-oss-120b': ['baseten', 'bedrock'], 'google/gemma-4-26b-a4b-it': ['parasail', 'vertex'] });
Object.assign(PRICE, { 'openai/gpt-oss-120b': [0.1, 0.5], 'google/gemma-4-26b-a4b-it': [0.13, 0.4] });
export async function writeOpen(env, model) {
  const u = env.U || {}, day = (+env.DUCK_VERCEL_DAY || WRITE_DAY) * (u.risk ? 1 : 0.75);
  return ['ask', 'dev'].includes(u.kind) && used.d < day * 1e6 && !(vg.till > Date.now()) && !((vg.rest[model] || 0) > Date.now()) && !(await spentStill(env));
}
// GPT-OSS thinks inside max_tokens: 800 more, or a review comes back cut
export const vercelWrite = (env, model, sys, prompt, max, ms) => first(env, [model], async () => said(await one(env, 'write', model, 'chat/completions', { messages: [{ role: 'system', content: sys }, { role: 'user', content: prompt }], max_tokens: max + (/gpt-oss/.test(model) ? 800 : 0), temperature: 0.2, providerOptions: { gateway: { only: ONLY[model] } } }, ms)));
async function first(env, models, ask) {
  if (!env.AI_GATEWAY_API_KEY) throw new Error('vercel: no key');
  if (vg.till > Date.now() || (await spentStill(env))) throw new Error('vercel: resting, ' + vg.why);
  const up = models.filter((m) => !((vg.rest[m] || 0) > Date.now()));
  if (!up.length) throw new Error('vercel: resting, ' + vg.why);
  let err;
  for (const model of up) {
    try { return await ask(model); } catch (e) { err = e; if (e.status !== 429) break; }
  }
  throw err;
}
async function one(env, job, model, path, body, ms) {
  const u = env.U, x = { job: 'vercel_' + job, model: 'vercel:' + model, i: 0, o: 0, e: 0, f: 0, u: 0, d: 0 };
  let ok;
  if (u) (u.ai = u.ai || []).push({ x, p: new Promise((r) => { ok = r; }) });
  try {
    const r = await fetch(`${URL}/${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.AI_GATEWAY_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, ...body }),
      signal: AbortSignal.timeout(ms),
    }).catch((e) => { if (e && /timeout|abort/i.test(String(e.name || e.message))) { const s = new Error('slow'); s.slow = 1; throw s; } throw e; });
    const j = await r.json().catch(() => null);
    if (!r.ok) {
      const m = (j && j.error && (j.error.message || j.error.type)) || r.statusText;
      if (r.status === 402) await spentNow(env, m); else rest(model, r.status, m);
      const e = new Error(`vercel ${r.status}: ${String(m).slice(0, 240)}`); e.status = r.status; throw e;
    }
    // a reranker counts its tokens in `meta` and says its dollars in `provider_metadata`
    const g = (j && j.usage) || {}, bill = ((j && j.meta) || {}).billed_units || {};
    Object.assign(x, { i: g.prompt_tokens || bill.input_tokens || 0, o: g.completion_tokens || 0 });
    const usd = Number(g.cost ?? (((j && j.provider_metadata) || {}).gateway || {}).cost);
    const [pi, po] = PRICE[model] || PRICE['meta/llama-3.1-8b'];
    x.d = Math.round((usd >= 0 && Number.isFinite(usd) ? usd : (x.i * pi + x.o * po) / 1e6) * 1e6);
    return j;
  } catch (e) { x.f = 1; throw e; } finally { if (ok) ok(); }
}

// the team's credit, for /dev: { balance, used } in dollars, or { error }
export async function vercelCredits(env) {
  if (!env.AI_GATEWAY_API_KEY) return { error: 'nokey' };
  try {
    const r = await fetch(`${URL}/credits`, { headers: { Authorization: `Bearer ${env.AI_GATEWAY_API_KEY}` }, signal: AbortSignal.timeout(8000) });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j) return { error: `${r.status}` };
    return { balance: +j.balance || 0, used: +j.total_used || 0 };
  } catch (e) { return { error: String((e && e.message) || e).slice(0, 80) }; }
}
