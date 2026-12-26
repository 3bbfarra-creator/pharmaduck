// Vercel AI Gateway, Cloudflare's stand-in for the router and the passage pick (owner, 2026-12-26: «لما تخلص استهلاك cloudflare يحول
// على استهلاك المزود التاني»). Only when Workers AI's free day is used up (cfOut(), error 4006): the same request, the same small model
// family (Llama 3.1 8B, the router's prompt was measured on it), at Vercel. Its free tier is $5 of credit every 30 days, for its
// free-tier models only; nothing here buys credit or turns on auto top-up (owner). With no credit, or any other refusal, it rests and
// the old way goes on (Gemma for what is unsure, then the keyword rules in the browser).
//   Key: the worker's secret AI_GATEWAY_API_KEY, set by the owner on Cloudflare (never in the repository, never in chat).
//   Model: AI_GATEWAY_MODEL, else meta/llama-3.1-8b: on the free tier (its page, 2026-12-26), served only by Amazon Bedrock, whose
//   entry says no training on prompts and zero data retention. `only: ['bedrock']` keeps it there if another provider is added.
//   Its price, $0.22 a million tokens in and out (2026-12-26), counts the dollars of a request that comes back without them.
// Each request is a row of the day's count (duckNeurons.js) as job «vercel_<job>», with no neurons and `d`, millionths of a dollar.
export const VG_JOBS = ['route', 'best'];
const URL = 'https://ai-gateway.vercel.sh/v1';
const MODEL = 'meta/llama-3.1-8b', PRICE = 0.22;
export const vgModel = (env) => env.AI_GATEWAY_MODEL || MODEL;
// resting: no credit (402), not on the free tier or no payment method on the account (403), a wrong key (401): a few hours, the
// owner is told on /dev; a 429 is that minute. In this worker only, like cf.till
export const vg = { till: 0, why: '' };
export const vgOut = () => vg.till > Date.now();
const rest = (status, msg) => {
  const ms = status === 429 ? 60000 : [401, 402, 403].includes(status) ? 3 * 3600000 : 10 * 60000;
  vg.till = Date.now() + ms; vg.why = `${status} ${String(msg).slice(0, 140)}`;
};
const said = (j) => (((j && j.choices) || [])[0] || {}).message?.content;

// one request: the text of the reply, or a thrown error (e.slow after ms)
export async function vercelSmall(env, job, sys, text, max, ms) {
  if (!env.AI_GATEWAY_API_KEY) throw new Error('vercel: no key');
  if (vgOut()) throw new Error('vercel: resting, ' + vg.why);
  const model = vgModel(env), u = env.U, x = { job: 'vercel_' + job, model: 'vercel:' + model, i: 0, o: 0, e: 0, f: 0, u: 0, d: 0 };
  let ok;
  if (u) (u.ai = u.ai || []).push({ x, p: new Promise((r) => { ok = r; }) });
  try {
    const r = await fetch(`${URL}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.AI_GATEWAY_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: [{ role: 'system', content: sys }, { role: 'user', content: text }], max_tokens: max, temperature: 0, providerOptions: { gateway: { only: ['bedrock'] } } }),
      signal: AbortSignal.timeout(ms),
    }).catch((e) => { if (e && /timeout|abort/i.test(String(e.name || e.message))) { const s = new Error('slow'); s.slow = 1; throw s; } throw e; });
    const j = await r.json().catch(() => null);
    if (!r.ok) {
      const m = (j && j.error && (j.error.message || j.error.type)) || r.statusText;
      rest(r.status, m);
      const e = new Error(`vercel ${r.status}: ${String(m).slice(0, 140)}`); e.status = r.status; throw e;
    }
    const g = (j && j.usage) || {};
    Object.assign(x, { i: g.prompt_tokens || 0, o: g.completion_tokens || 0 });
    const usd = Number(g.cost);
    x.d = Math.round((usd >= 0 && Number.isFinite(usd) ? usd : (x.i + x.o) * PRICE / 1e6) * 1e6);
    return said(j);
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
