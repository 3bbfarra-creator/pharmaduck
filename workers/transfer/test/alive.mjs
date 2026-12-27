// who really answers now: every entry of the chain asked one tiny question at its provider, past our own «day used» mark, with what the provider
// says of its limits. node test/alive.mjs, in GitHub Actions (quack-exam.yml)
const DB = { prepare: () => { const o = { bind: () => o, first: async () => ({ n: 1 }), run: async () => ({}), all: async () => ({ results: [] }) }; return o; }, batch: async () => [] };
globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
const net = globalThis.fetch, said = [];
globalThis.fetch = async (u, o = {}) => {
  const r = await net(u, o);
  if (!o.body) return r;
  const t = await r.text(), h = Array.from(r.headers).filter(([k]) => /ratelimit|retry/.test(k)).map(([k, v]) => `${k.replace('x-ratelimit-', '')}=${v}`).join(' ');
  said.push(`${new URL(u).host} ${(String(o.body).match(/"model":"([^"]+)/) || String(u).match(/models\/([^:]+)/) || [])[1]} ${r.status} ${h} ${r.ok ? '' : t.replace(/\s+/g, ' ').replace(/org_\w+/g, 'org').slice(0, 420)}`);
  return new Response(t, { status: r.status, headers: r.headers });
};
const D = await import('../src/duck.js'), env = { ...process.env, DB, U: { kind: 'dev' } }, day = new Date().toISOString().slice(0, 10);
for (const id of ['groq', 'groq2', 'qwen', 'gemini', 'gemini2', 'gemini31', 'gemini36', 'gemini3p', 'hydrogen', 'helium', 'gemma', 'gemma4', 'zai', 'openrouter', 'openrouter2', 'particle', 'kilo', 'glyph', 'beam']) {
  said.length = 0;
  const r = await Promise.race([D.evalOne(env, day, id, 'Name one loop diuretic. One word.'), new Promise((ok) => setTimeout(() => ok({ err: 'silent 20 s' }), 20000))]);
  console.log(`${id}: ${r.a ? `ANSWERS in ${r.ms} ms: ${r.a.slice(0, 30)}` : r.err + ' ' + (r.msg || '')}\n   ${said.join('\n   ')}`);
}
process.exit();
