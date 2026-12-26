// Vercel AI Gateway as Cloudflare's stand-in (src/duckVercel.js, owner 2026-12-26), with scripted models (no key, no network):
//   node workers/transfer/test/vercel.mjs
// 1 Cloudflare answers: Vercel is never asked. 2 Cloudflare's day is over (4006): the same request goes to Vercel, the day is
// remembered, and the next call skips Cloudflare. 3 A job outside route/best is not sent. 4 No credit (402): Vercel rests and the
// call fails as before (the keyword rules). 5 The day's row counts Vercel's requests in dollars, with no neurons.
import assert from 'node:assert/strict';

let calls = [], vgSays = () => ({ status: 200, body: { choices: [{ message: { content: '{"do":"quiz","topic":"beta blockers","n":10}' } }], usage: { prompt_tokens: 2400, completion_tokens: 30 } } });
globalThis.fetch = async (u, o = {}) => {
  u = String(u); calls.push(u);
  if (u === 'https://ai-gateway.vercel.sh/v1/chat/completions') {
    const b = JSON.parse(o.body);
    assert.equal(b.model, 'meta/llama-3.1-8b'); assert.deepEqual(b.providerOptions, { gateway: { only: ['bedrock'] } });
    assert.match(o.headers.Authorization, /^Bearer test-key$/);
    const r = vgSays(b);
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { 'content-type': 'application/json' } });
  }
  throw new Error('no network here: ' + u);
};
const { aiSmall } = await import('../src/duckRoute.js');
const { cf } = await import('../src/duckNeurons.js');
const { vg } = await import('../src/duckVercel.js');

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
assert.equal(x.u, 0); assert.equal(x.i, 2400); assert.equal(x.d, Math.round(2430 * 0.22));
// 4
vgSays = () => ({ status: 402, body: { error: { message: 'Insufficient funds', type: 'insufficient_funds' } } });
await assert.rejects(aiSmall(envOf(), 'sys', 'x', { job: 'route', read }), /vercel 402/);
assert.ok(vg.till > Date.now()); const n = calls.length;
await assert.rejects(aiSmall(envOf(), 'sys', 'x', { job: 'route', read }));
assert.equal(calls.length, n, 'resting: Vercel is not asked again');
// CF_OFF, the developers' check: Cloudflare is not asked even on a fresh day
cf.till = 0; vg.till = 0; vgSays = () => ({ status: 200, body: { choices: [{ message: { content: '{"do":"quiz"}' } }], usage: {} } });
const c0 = cfRuns; cfSays = () => ({ response: '{"do":"quiz"}' });
r = await aiSmall({ ...envOf(), CF_OFF: 1 }, 'sys', 'x', { job: 'route', read });
assert.equal(r.model, 'vercel'); assert.equal(cfRuns, c0);
console.log('vercel: 6 checks passed');
