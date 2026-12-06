// «ابعت السؤال» (2026-12-05): a question the graduation-project helper had no ready answer for, sent without a name so
// the owner sees what students really ask and can add the answers.
//   POST /rg/ask   {q, step, part, type}                → {ok: true}   from the site (origin checked in index.js)
//   POST /rg/asks  Authorization: Bearer <PUSH_ADMIN_TOKEN> → {items}  for the owner (rg-questions.yml workflow)
// Nothing about the student is kept: no account, no address. The sender's IP is only hashed for a few minutes'
// limit (10 questions an hour) and the hash is not stored with the question.
const clip = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);

async function hashIp(req) {
  const ip = req.headers.get('CF-Connecting-IP') || '';
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rg|' + ip + '|' + new Date().toISOString().slice(0, 13)));
  return [...new Uint8Array(h)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function rgAsk(req, env, body, now) {
  const q = clip(body && body.q, 400);
  if (q.length < 3) return [400, { error: 'bad' }];
  const hour = await hashIp(req);
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM rg_ask_limit WHERE hour = ?').bind(hour).first();
  if (n && n.n >= 10) return [429, { error: 'slow' }];
  await env.DB.prepare('INSERT INTO rg_ask_limit (hour, at) VALUES (?, ?)').bind(hour, now).run();
  await env.DB.prepare('DELETE FROM rg_ask_limit WHERE at < ?').bind(now - 2 * 3600 * 1000).run();
  await env.DB.prepare('INSERT INTO rg_ask (q, step, part, type, at) VALUES (?, ?, ?, ?, ?)')
    .bind(q, clip(body.step, 40), clip(body.part, 80), clip(body.type, 10), now).run();
  return [200, { ok: true }];
}

export async function rgAsks(req, env) {
  const auth = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!env.PUSH_ADMIN_TOKEN || auth !== env.PUSH_ADMIN_TOKEN) return [401, { error: 'auth' }];
  const r = await env.DB.prepare('SELECT q, step, part, type, at FROM rg_ask ORDER BY at DESC LIMIT 300').all();
  return [200, { items: r.results || [] }];
}
