// Vercel AI Gateway as Cloudflare's stand-in (src/duckVercel.js, owner 2026-12-26), with scripted models (no key, no network):
//   node workers/transfer/test/vercel.mjs
// 1 Cloudflare answers: Vercel is never asked. 2 Cloudflare's day is over (4006): the same request goes to Vercel, the day is
// remembered, and the next call skips Cloudflare. 3 A job outside route/best is not sent. 4 No credit (402): Vercel rests and the
// call fails as before (the keyword rules) until /v1/credits shows the month's credit back. 5 The day's row counts Vercel's requests in dollars, with no neurons.
import assert from 'node:assert/strict';

let credit = 0, calls = [], vgSays = () => ({ status: 200, body: { choices: [{ message: { content: '{"do":"quiz","topic":"beta blockers","n":10}' } }], usage: { prompt_tokens: 2400, completion_tokens: 30 } } });
globalThis.fetch = async (u, o = {}) => {
  u = String(u); calls.push(u);
  if (u === 'https://ai-gateway.vercel.sh/v1/credits') return new Response(JSON.stringify({ balance: String(credit), total_used: '5' }), { headers: { 'content-type': 'application/json' } });
  if (u === 'https://ai-gateway.vercel.sh/v1/chat/completions') {
    const b = JSON.parse(o.body);
    assert.ok(['amazon/nova-micro', 'meta/llama-3.1-8b'].includes(b.model)); assert.deepEqual(b.providerOptions, { gateway: { only: ['bedrock'] } });
    assert.match(o.headers.Authorization, /^Bearer test-key$/);
    const r = vgSays(b);
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { 'content-type': 'application/json' } });
  }
  throw new Error('no network here: ' + u);
};
const { aiSmall } = await import('../src/duckRoute.js');
const { cf } = await import('../src/duckNeurons.js');
const { vg, vercelOff } = await import('../src/duckVercel.js');

let cfRuns = 0, cfSays = () => ({ response: '{"do":"quiz"}' });
const envOf = () => ({ AI_GATEWAY_API_KEY: 'test-key', U: { kind: 'route' }, AI: { run: async () => { cfRuns++; const r = cfSays(); if (r instanceof Error) throw r; return r; } } });
const read = (a) => (a && /"do"/.test(a) ? a : null);

// 1
let env = envOf(), r = await aiSmall(env, 'sys', 'New message: x', { job: 'route', read });
assert.notEqual(r.model, 'vercel'); assert.equal(env.U.by.route, 'cf'); assert.equal(calls.length, 0);
// 2
cfSays = () => new Error('4006: you have used up your daily free allocation of 10,000 neurons');
env = envOf(); r = await aiSmall(env, 'sys', 'New message: x', { job: 'route', read });
assert.equal(r.model, 'vercel'); assert.equal(env.U.by.route, 'vercel'); assert.ok(cf.till > Date.now(), 'the used-up day is remembered');
const before = cfRuns; env = envOf(); r = await aiSmall(env, 'sys', 'New message: y', { job: 'best', read });
assert.equal(r.model, 'vercel'); assert.equal(cfRuns, before, 'Cloudflare is not asked again until its day comes back');
// 3
await assert.rejects(aiSmall(envOf(), 'sys', 'x', { job: 'notes', read }));
// 5 (before 4 rests it): one row a request, with its dollars
env = envOf(); await aiSmall(env, 'sys', 'x', { job: 'route', read });
await Promise.all(env.U.ai.map((y) => y.p));
const x = env.U.ai.find((y) => y.x.job === 'vercel_route').x;
assert.equal(x.u, 0); assert.equal(x.i, 2400); assert.equal(x.d, Math.round(2400 * 0.035 + 30 * 0.14)); assert.equal(x.model, 'vercel:amazon/nova-micro');
// Nova busy this minute (429): Llama answers the same request
const ok1 = vgSays; let asked = [];
vgSays = (b) => { asked.push(b.model); return b.model === 'amazon/nova-micro' ? { status: 429, body: { error: { message: 'Rate limit exceeded for amazon/nova-micro on bedrock: limit of 5 req', type: 'rate_limit_exceeded' } } } : ok1(b); };
r = await aiSmall(envOf(), 'sys', 'x', { job: 'route', read });
assert.equal(r.model, 'vercel'); assert.deepEqual(asked, ['amazon/nova-micro', 'meta/llama-3.1-8b']);
asked = []; await aiSmall(envOf(), 'sys', 'x', { job: 'route', read }); assert.deepEqual(asked, ['meta/llama-3.1-8b'], 'the busy one rests its minute');
vgSays = ok1; vg.rest = {};
// 4
vgSays = () => ({ status: 402, body: { error: { message: 'Insufficient funds', type: 'insufficient_funds' } } });
await assert.rejects(aiSmall(envOf(), 'sys', 'x', { job: 'route', read }), /vercel 402/);
assert.ok(vg.spent > 0, 'the month is used up'); let n = calls.length;
await assert.rejects(aiSmall(envOf(), 'sys', 'x', { job: 'route', read }));
assert.equal(calls.length, n, 'used up: Vercel is not asked again, not even its credit');
// six hours on, only the free credit read; still 0: still out, no request to a model
vg.look = Date.now() - 7 * 3600000; vgSays = () => ({ status: 200, body: { choices: [{ message: { content: '{"do":"quiz"}' } }], usage: {} } });
await assert.rejects(aiSmall(envOf(), 'sys', 'x', { job: 'route', read }));
assert.deepEqual(calls.slice(n), ['https://ai-gateway.vercel.sh/v1/credits']); n = calls.length;
// the month's credit back: Vercel answers again
vg.look = Date.now() - 7 * 3600000; credit = 5;
r = await aiSmall(envOf(), 'sys', 'x', { job: 'route', read });
assert.equal(r.model, 'vercel'); assert.equal(vg.spent, 0);
assert.ok(!calls.some((c) => /top-?up|purchase|buy|billing/i.test(c)), 'nothing but chat and the credit read');
// CF_OFF, the developers' check: Cloudflare is not asked even on a fresh day
cf.till = 0; vg.till = 0; vg.rest = {};
const c0 = cfRuns; cfSays = () => ({ response: '{"do":"quiz"}' });
r = await aiSmall({ ...envOf(), CF_OFF: 1 }, 'sys', 'x', { job: 'route', read });
assert.equal(r.model, 'vercel'); assert.equal(cfRuns, c0);
// The day's last neurons are the search's (KEEP): from 9,700 on the router and the passages are Vercel's, the search by meaning Cloudflare's
const { used, cfLow, startNeurons, counted } = await import('../src/duckNeurons.js'), { best } = await import('../src/duckMind.js');
const day = new Date().toISOString().slice(0, 10), DB = (n) => ({ prepare: () => ({ bind: () => ({ first: async () => ({ v: JSON.stringify({ q: 900, route: { n: 1, u: n - 100 }, best: { n: 1, u: 100 } }) }) }) }) });
const cands = [{ i: 1, h: 'a', t: 'one' }, { i: 2, h: 'b', t: 'two' }, { i: 3, h: 'c', t: 'three' }, { i: 'l1', k: 'drive', h: 'd', t: 'four' }];
const at = async (n) => { Object.assign(used, { day: '', n: 0, at: 0 }); let p; startNeurons({ DB: DB(n), LATER: (x) => { p = x; } }); await p; };
let models = [], busy = [];
const f0 = globalThis.fetch;
globalThis.fetch = async (u, o) => {
  if (!String(u).endsWith('/v1/rerank')) return f0(u, o);
  const b = JSON.parse(o.body); models.push(b.model);
  if (busy.includes(b.model)) return new Response(JSON.stringify({ error: { message: 'limit of 5 requests per minute' } }), { status: 429 });
  return new Response(JSON.stringify({ results: [{ index: 3, relevance_score: 0.9 }, { index: 1, relevance_score: 0.8 }, { index: 0, relevance_score: 0.1 }, { index: 2, relevance_score: 0.1 }], meta: { billed_units: { input_tokens: 2500 } }, provider_metadata: { gateway: { cost: '0.000125' } } }), { status: 200 });
};
const rank = () => ({ response: [{ id: 2, score: 0.9 }, { id: 0, score: 0.5 }] });
await at(9600); assert.ok(!cfLow()); cfSays = rank; env = envOf(); await best(env, 'q', [], cands, 2, 'en'); assert.deepEqual(models, []); assert.equal(env.U.by.best, 'cf');
await at(9750); assert.ok(cfLow()); const c1 = cfRuns;
env = envOf(); assert.deepEqual((await best(env, 'q', [], cands, 2, 'en')).sort(), [0, 3]); assert.equal(cfRuns, c1); assert.deepEqual(models, ['voyage/rerank-3']); assert.equal(env.U.by.best, 'vercel');
assert.equal(env.U.ai[0].x.d, 125); assert.equal(env.U.ai[0].x.i, 2500); assert.equal(env.U.ai[0].x.u, 0);
r = await aiSmall(envOf(), 'sys', 'x', { job: 'route', read }); assert.equal(r.model, 'vercel'); assert.equal(cfRuns, c1, 'the router leaves the last neurons');
await counted(envOf(), 'search', '@cf/baai/bge-m3', { text: ['x'] }); assert.equal(cfRuns, c1 + 1, 'the search still has them');
// an Arabic question: one request, with the question as told in English; a busy reranker hands over; all busy: Cloudflare's
busy = ['voyage/rerank-3']; models = []; await best(envOf(), 'mean in English', ['line one', 'line two'], cands, 2, 'ar'); assert.deepEqual(models, ['voyage/rerank-3', 'voyage/rerank-2.5-lite']);
vg.rest = {}; busy = ['voyage/rerank-3', 'voyage/rerank-2.5-lite', 'voyage/rerank-3-lite']; env = envOf(); cfSays = rank; assert.ok((await best(env, 'q', [], cands, 2, 'en')).includes(2)); assert.equal(env.U.by.best, 'cf');
// no key, or the month's credit used up: Cloudflare to the end, as before
cfSays = () => ({ response: '{"do":"quiz"}' }); vg.rest = {};
r = await aiSmall({ ...envOf(), AI_GATEWAY_API_KEY: '' }, 'sys', 'x', { job: 'route', read }); assert.notEqual(r.model, 'vercel');
vg.spent = Date.now(); vg.look = Date.now(); r = await aiSmall(envOf(), 'sys', 'x', { job: 'route', read }); assert.notEqual(r.model, 'vercel'); vg.spent = 0;
// the owner's stop: no request at all, with Cloudflare out too, and nothing changed without it
models = []; r = await aiSmall({ ...vercelOff({ DUCK_VERCEL: 'off', AI_GATEWAY_API_KEY: 'k' }), AI: envOf().AI, U: { kind: 'route' }, CF_OFF: 1 }, 'sys', 'x', { job: 'route', read }).catch(() => ({})); assert.notEqual(r.model, 'vercel'); assert.equal(models.length, 0);
assert.equal(vercelOff({ DUCK_VERCEL: 'off', AI_GATEWAY_API_KEY: 'k' }).AI_GATEWAY_API_KEY, ''); assert.equal(vercelOff({ AI_GATEWAY_API_KEY: 'k' }).AI_GATEWAY_API_KEY, 'k');
console.log('vercel: 18 checks passed');
