// Where Workers AI's free 10,000 neurons a day go, by what Quack asked for (owner, 2026-12-24). Cloudflare's own counter tells the models apart,
// not the jobs. counted() is around every env.AI.run of Quack and saveNeurons() writes one row a request, after the reply is out:
// duck_ai, one row a day: v = { q: students' questions, '<job>': { n requests, i and o tokens, u neurons, e requests whose tokens are a guess,
// f failed } }, a job of the developers' tools and of the deploy with «dev_» before it.
// The neurons are the ones Cloudflare says with its reply (`usage.neurons`, `meta.neurons`); only without them, by its prices:
// published neurons per million tokens, [in, out] (developers.cloudflare.com/workers-ai/platform/pricing, 2026-12-24)
const PRICE = { '@cf/meta/llama-3.1-8b-instruct-fast': [4119, 34868], '@cf/zai-org/glm-4.7-flash': [5500, 36400], '@cf/mistralai/mistral-small-3.1-24b-instruct': [31876, 50488], '@cf/baai/bge-m3': [1075, 0], '@cf/baai/bge-reranker-base': [283, 0] };
export const FREE_DAY = 10000;
// the day's neurons are used up: nobody waits for Workers AI until its midnight (UTC), tried again every 15 minutes in case Cloudflare says otherwise
export const cf = { till: 0 };
export const cfOut = () => cf.till > Date.now();
/* The day's last KEEP neurons are for the search by meaning (bge-m3, under 0.1 a question, which nobody else serves): from there on
   reading a message goes to Vercel, as if the day were over (owner, 2026-12-26). The day's row is read again every 5 minutes, every minute once 7 of
   the 10 thousand are gone, behind the request; what this worker spends in between is added. The row is this worker's alone, the 10,000 the whole
   account's: the owner's scripts and another worker are not in it. */
export const KEEP = 300;
export const used = { day: '', n: 0, d: 0, at: 0 };   // d: Vercel's writing and reviewing, in millionths of a dollar (duckVercel.js writeLeft)
const today = () => new Date().toISOString().slice(0, 10);
export const cfLow = () => used.day === today() && used.n >= FREE_DAY - KEEP;
export function startNeurons(env) {
  const d = today(), now = Date.now();
  if (used.day !== d) Object.assign(used, { day: d, n: 0, d: 0, at: 0 });
  if (now - used.at < (used.n > FREE_DAY * 0.7 ? 60000 : 300000)) return;
  used.at = now;
  const p = env.DB.prepare('SELECT v FROM duck_ai WHERE day = ?').bind(d).first().then((r) => { if (!r || used.day !== d) return; const v = JSON.parse(r.v); used.n = Math.max(used.n, Object.values(v).reduce((n, x) => n + ((x && x.u) || 0), 0)); used.d = Math.max(used.d, ['vercel_write', 'dev_vercel_write'].reduce((n, k) => n + ((v[k] || {}).d || 0), 0)); }).catch(() => {});
  if (env.LATER) env.LATER(p);
}
// a guess: some 4 Latin letters a token and 2 Arabic ones
const guess = (s) => { const ar = (s.match(/[\u0600-\u06FF]/g) || []).length; return Math.ceil(ar / 2 + (s.length - ar) / 4); };

// the request itself, noted in env.U when there is one. What came too late for the student is noted too: it is paid for all the same
export function counted(env, job, model, body, read = () => '') {
  if (cfOut()) return Promise.reject(new Error('4006: the free allocation of the day is used up'));
  const p = env.AI.run(model, body), u = env.U;
  p.catch((e) => { if (/^(?:\S*error: )?4006|free allocation/i.test(String((e && e.message) || e))) cf.till = Math.min(Date.now() + 15 * 60000, (Math.floor(Date.now() / 864e5) + 1) * 864e5); });
  if (!u) return p;
  const inn = guess(body.text ? body.text.join(' ') : body.contexts ? body.contexts.map((c) => `${body.query} ${c.text}`).join(' ') : body.messages.map((m) => m.content).join(' ')), x = { job, model, i: inn, o: 0, e: 1, f: 0 };
  (u.ai = u.ai || []).push({ x, p: p.then((r) => {
    const g = r && r.usage, t = r && r.meta;   // bge-m3 says it in `meta`
    if (body.contexts && g && g.neurons > 0) Object.assign(x, { i: g.cost_metric_value_1 || x.i, e: 0, u: g.neurons });   // so does the reranker, in `usage`
    else if (t && t.neurons > 0) Object.assign(x, { i: t.cost_metric_value_1 || x.i, e: 0, u: t.neurons });
    else if (g && g.prompt_tokens > 0) Object.assign(x, { i: g.prompt_tokens, o: g.completion_tokens || 0, e: 0, u: g.neurons }); else x.o = guess(String(read(r) || ''));
  }, () => Object.assign(x, { i: 0, e: 0, f: 1 })) });
  return p;
}
const cost = (x) => { if (x.u >= 0) return x.u; const [a, b] = PRICE[x.model] || PRICE['@cf/meta/llama-3.1-8b-instruct-fast']; return (x.i * a + x.o * b) / 1e6; };

async function write(env, now, dev, ask) {
  const l = env.U.ai || [], end = Date.now() + 20000;
  // waitUntil() lasts 30 s: a model still silent by then is counted by its guess. One may start while others are waited for
  for (let n = -1; n < l.length && Date.now() < end;) {
    n = l.length;
    let tm; await Promise.race([Promise.all(l.map((y) => y.p)), new Promise((ok) => { tm = setTimeout(ok, end - Date.now()); })]); clearTimeout(tm);
  }
  const by = {}, vals = [new Date(now).toISOString().slice(0, 10)];
  // a Vercel row (duckVercel.js) has no neurons and `d`, its millionths of a dollar
  used.n += l.reduce((n, { x }) => n + cost(x), 0); used.d += l.reduce((n, { x }) => n + (x.job === 'vercel_write' ? x.d : 0), 0);
  l.forEach(({ x }) => { const b = by[(dev ? 'dev_' : '') + x.job] ||= { n: 0, i: 0, o: 0, u: 0, e: 0, f: 0, ...('d' in x ? { d: 0 } : {}) }; b.n++; b.u += cost(x); ['i', 'o', 'e', 'f', ...('d' in x ? ['d'] : [])].forEach((k) => { b[k] += x[k] || 0; }); });
  // a json_set() for each job, since D1 takes 32 arguments a function; the names in it are the code's own
  const sets = Object.entries(by).map(([job, b]) => Object.entries(b).map(([k, v]) => [`$.${job}.${k}`, vals.push(v)]));
  if (ask) sets.push([['$.q', vals.push(1)]]);
  const sql = (old) => sets.reduce((s, g) => `json_set(${s}, ${g.map(([k, n]) => `'${k}', ${old ? `COALESCE(json_extract(v, '${k}'), 0) + ` : ''}?${n}`).join(', ')})`, old ? 'v' : "'{}'");
  await env.DB.prepare(`INSERT INTO duck_ai (day, v) VALUES (?1, ${sql(0)}) ON CONFLICT (day) DO UPDATE SET v = ${sql(1)}`).bind(...vals).run();
}
// ask: this request answered a student's question
export function saveNeurons(env, now, ask) {
  if (!(env.U.ai || []).length && !ask) return;
  const p = write(env, now, !env.U.kind || env.U.kind === 'dev', ask).catch(() => {});   // the count is not worth an answer
  if (env.LATER) env.LATER(p);
}
// the last week for «افحص الموديلات», the newest first
export const neurons = (env) => env.DB.prepare('SELECT day, v FROM duck_ai ORDER BY day DESC LIMIT 7').all().then((r) => (r.results || []).map((x) => ({ day: x.day, ...JSON.parse(x.v) })), () => []);
