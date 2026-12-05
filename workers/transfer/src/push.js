// Web Push for pharmaduck.com (2026-11-28): students opt in with «🔔 فعّل الإشعارات», Abdulrahman sends a
// notification only when he runs the "Send notification" workflow (.github/workflows/notify.yml).
//   POST /push/key          → {key}                       VAPID public key the browser subscribes with
//   POST /push/subscribe    {sub: PushSubscription JSON}   saves it (D1 table push_subs)
//   POST /push/unsubscribe  {endpoint}                     removes it
//   POST /push/list         → {items: [{id, title, body, url, sent}]}   the last 20 sent, for the 🔔 list on the site
//   POST /push/send         Authorization: Bearer <PUSH_ADMIN_TOKEN>, {title, body, url, after}
//                           sends to the next BATCH subscribers after `after`, returns {sent, gone, failed, next}
//                           (the workflow calls it again with after = next until next is null; a Worker can only
//                           make ~50 outside requests per call on the free plan)
// Encryption is RFC 8291 (aes128gcm) and the sender proof is RFC 8292 (VAPID), all with the Worker's WebCrypto,
// so the worker needs no npm packages. Secrets: VAPID_PRIVATE_KEY, PUSH_ADMIN_TOKEN (wrangler secret put).
// Nothing here identifies a student: a subscription is just an address at Google/Apple/Mozilla plus two keys.

const BATCH = 40;
// only real browser push services, so nobody can make the worker post to any address they like
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /\.push\.apple\.com$/, /\.notify\.windows\.com$/];

const enc = new TextEncoder();
export const b64u = {
  enc(buf) {
    let s = '';
    for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  dec(str) {
    const s = atob(String(str).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(str).length + 3) % 4));
    return Uint8Array.from(s, (c) => c.charCodeAt(0));
  },
};
const cat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
};
async function hmac(key, data) {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}

// RFC 8291 section 3.4: encrypt one message for one subscription. `test` lets a check pass the RFC's fixed salt and keys.
export async function encrypt(plain, uaPublicB64, authB64, test) {
  const uaPublic = b64u.dec(uaPublicB64), auth = b64u.dec(authB64);
  const as = test ? test.as : await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const salt = test ? test.salt : crypto.getRandomValues(new Uint8Array(16));
  const prkKey = await hmac(auth, ecdh);
  const ikm = await hmac(prkKey, cat(enc.encode('WebPush: info\0'), uaPublic, asPublic, new Uint8Array([1])));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, enc.encode('Content-Encoding: aes128gcm\0\x01'))).slice(0, 16);
  const nonce = (await hmac(prk, enc.encode('Content-Encoding: nonce\0\x01'))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const data = typeof plain === 'string' ? enc.encode(plain) : plain;
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(data, new Uint8Array([2]))));
  // header: salt, record size 4096, key id length 65, the server's one-time public key
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), asPublic, ct);
}

// RFC 8292: a short signed token that proves the message comes from the owner of the VAPID key
async function vapidHeader(endpoint, env) {
  const pub = b64u.dec(env.VAPID_PUBLIC_KEY);
  const jwk = { kty: 'EC', crv: 'P-256', d: env.VAPID_PRIVATE_KEY, x: b64u.enc(pub.slice(1, 33)), y: b64u.enc(pub.slice(33, 65)) };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const head = b64u.enc(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64u.enc(enc.encode(JSON.stringify({
    aud: new URL(endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: env.VAPID_SUBJECT || 'https://pharmaduck.com',
  })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head + '.' + claims));
  return `vapid t=${head}.${claims}.${b64u.enc(sig)}, k=${env.VAPID_PUBLIC_KEY}`;
}

function okEndpoint(e) {
  try {
    const u = new URL(e);
    return u.protocol === 'https:' && e.length < 1000 && PUSH_HOSTS.some((r) => r.test(u.hostname));
  } catch (err) { return false; }
}

// timing-safe compare for the admin token
function same(a, b) {
  const x = enc.encode(String(a)), y = enc.encode(String(b));
  if (x.length !== y.length || !x.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

export async function pushPublic(path, body, env, now) {
  if (path === '/push/key') {
    return env.VAPID_PUBLIC_KEY ? [200, { key: env.VAPID_PUBLIC_KEY }] : [503, { error: 'off' }];
  }
  if (path === '/push/list') {
    const { results } = await env.DB.prepare('SELECT id, title, body, url, sent FROM push_log ORDER BY id DESC LIMIT 20').all();
    return [200, { items: results }];
  }
  if (path === '/push/subscribe') {
    const s = body && body.sub, k = s && s.keys;
    if (!s || !k || !okEndpoint(String(s.endpoint || ''))) return [400, { error: 'bad' }];
    const p256dh = String(k.p256dh || ''), auth = String(k.auth || '');
    if (!/^[A-Za-z0-9_-]{80,100}$/.test(p256dh) || !/^[A-Za-z0-9_-]{16,32}$/.test(auth)) return [400, { error: 'bad' }];
    await env.DB.prepare('INSERT INTO push_subs (endpoint, p256dh, auth, created) VALUES (?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth')
      .bind(s.endpoint, p256dh, auth, now).run();
    return [200, { ok: true }];
  }
  if (path === '/push/unsubscribe') {
    const e = String((body && body.endpoint) || '');
    if (!okEndpoint(e)) return [400, { error: 'bad' }];
    await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(e).run();
    return [200, { ok: true }];
  }
  return null;
}

export async function pushSend(req, env, doFetch = fetch) {
  const auth = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!env.PUSH_ADMIN_TOKEN || !same(auth, env.PUSH_ADMIN_TOKEN)) return [401, { error: 'auth' }];
  if (!env.VAPID_PRIVATE_KEY || !env.VAPID_PUBLIC_KEY) return [503, { error: 'keys' }];
  let body;
  try { body = await req.json(); } catch (e) { return [400, { error: 'bad' }]; }
  return sendBatch(body, env, doFetch);
}

// one batch of one message: the first call (no `after`) also keeps it for the 🔔 list
export async function sendBatch(body, env, doFetch = fetch) {
  const title = String(body.title || '').trim().slice(0, 80);
  const text = String(body.body || '').trim().slice(0, 240);
  // only a page of this site, never another address
  const url = /^\/[^/\\]/.test(String(body.url || '')) || body.url === '/' ? String(body.url).slice(0, 200) : '/';
  if (!title) return [400, { error: 'title' }];
  const after = String(body.after || '');
  // the first call of a send keeps the message for the 🔔 list (later calls are the same message, next batch)
  let id = body.id ? Number(body.id) : null;
  if (!after) id = (await env.DB.prepare('INSERT INTO push_log (title, body, url, sent) VALUES (?, ?, ?, ?) RETURNING id').bind(title, text, url, Date.now()).first()).id;
  const msg = JSON.stringify({ id, title, body: text, url, tag: String(body.tag || 'pd-news').slice(0, 40) });

  const { results } = await env.DB.prepare('SELECT endpoint, p256dh, auth FROM push_subs WHERE endpoint > ? ORDER BY endpoint LIMIT ?')
    .bind(after, BATCH).all();
  let sent = 0, gone = 0, failed = 0;
  await Promise.all(results.map(async (s) => {
    try {
      const r = await doFetch(s.endpoint, {
        method: 'POST',
        headers: {
          Authorization: await vapidHeader(s.endpoint, env),
          'Content-Encoding': 'aes128gcm',
          'Content-Type': 'application/octet-stream',
          TTL: '86400',          // keep trying for a day if the phone is off
          Urgency: 'normal',
        },
        body: await encrypt(msg, s.p256dh, s.auth),
      });
      if (r.status === 404 || r.status === 410) {   // the student turned it off or uninstalled: forget the address
        gone++;
        await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(s.endpoint).run();
      } else if (r.ok) sent++;
      else failed++;
    } catch (e) { failed++; }
  }));
  const next = results.length === BATCH ? results[results.length - 1].endpoint : null;
  const total = after ? undefined : (await env.DB.prepare('SELECT COUNT(*) AS n FROM push_subs').first()).n + gone;
  return [200, { id, sent, gone, failed, next, total }];
}

/* The pharmacy tip twice a day (2026-11-30, moved here from GitHub, whose schedule ran up to 1.5 h late):
   a Cloudflare cron wakes the worker every minute (wrangler.toml). At 10:30 and 18:30 Palestine time (summer time
   included) it starts the tip of that 12-hour slot (same order as scripts/push-tip.mjs); each minute then sends one
   batch of 40 until everyone has it, so the free plan's ~50 outside requests per run are never passed.
   Table push_job (schema.sql) remembers where a send is; its slot is unique, so a tip never goes out twice. */
const TIP_TIMES = ['10:30', '18:30'];
const SLOT = 12 * 3600e3;
const palTime = (t) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Hebron', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(t));

export async function pushCron(env, now, tips, doFetch = fetch) {
  if (!env.VAPID_PRIVATE_KEY || !env.VAPID_PUBLIC_KEY || !tips || !tips.length) return null;
  const hm = palTime(now);
  // start it in the first 20 minutes after the time, in case Cloudflare skipped a minute
  const due = TIP_TIMES.some((x) => { const [h, m] = x.split(':').map(Number); const [h2, m2] = hm.split(':').map(Number); const d = (h2 * 60 + m2) - (h * 60 + m); return d >= 0 && d < 20; });
  if (due) {
    const slot = Math.floor(now / SLOT);
    const [title, body, url] = tips[((slot % tips.length) + tips.length) % tips.length];
    await env.DB.prepare("INSERT OR IGNORE INTO push_job (slot, title, body, url, tag, after, started) VALUES (?, ?, ?, ?, 'pd-tip', '', ?)")
      .bind(slot, title, body, url, now).run();
  }
  const job = await env.DB.prepare('SELECT * FROM push_job WHERE done = 0 ORDER BY slot LIMIT 1').first();
  if (!job) return null;
  if (now - job.started > 6 * 3600e3) {   // something kept failing: give up rather than send a morning tip at night
    await env.DB.prepare('UPDATE push_job SET done = 1 WHERE slot = ?').bind(job.slot).run();
    return null;
  }
  const [, r] = await sendBatch({ title: job.title, body: job.body, url: job.url, tag: job.tag, after: job.after, id: job.log_id }, env, doFetch);
  await env.DB.prepare('UPDATE push_job SET after = ?, log_id = ?, sent = sent + ?, gone = gone + ?, failed = failed + ?, done = ? WHERE slot = ?')
    .bind(r.next || '', r.id, r.sent, r.gone, r.failed, r.next ? 0 : 1, job.slot).run();
  return r;
}
