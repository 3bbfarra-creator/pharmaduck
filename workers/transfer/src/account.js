// «حسابي» (2026-11-29): the site's own accounts (username + password, no Google), and each account's saved progress.
// Owner's choices: username of 2+ characters in any language; email is optional and only used to send a code when the
// password is forgotten; without an email the student gets a recovery code instead.
//
//   POST /acct/signup   {name, password, email?, id: device} → {token, name, email, emailOk, recovery?, mail?}
//   POST /acct/login    {name (or email), password}     → {token, name, email, emailOk, ver}
//   POST /acct/me       {token}                          → {name, email, emailOk, ver, saved}
//   POST /acct/logout   {token}
//   POST /acct/save     {token, data: "PD1.…", base}     → {ver}            409 {error:'newer', ver} when base is old
//   POST /acct/load     {token}                          → {data, ver}
//   POST /acct/email    {token, email}                   → {mail}           sets/changes the email and sends a code
//   POST /acct/email/confirm {token, code}               → {emailOk: true}
//   POST /acct/recovery {token}                          → {recovery}       a new recovery code (the old one stops working)
//   POST /acct/rename   {token, name, password}         → {name}           a new username (2026-12-13)
//   POST /acct/password {token, old, password}
//   POST /acct/delete   {token, password}
//   POST /acct/reset/start  {who}                        → {ok}             who = username or email; code sent if the email is confirmed
//   POST /acct/reset/finish {who, code, password}        → {token, name, …}
//   POST /acct/recover  {name, recovery, password}       → {token, name, …, recovery}
//
// Passwords and codes are never stored as they are: passwords as PBKDF2-SHA256 (salted), session tokens / recovery
// codes / email codes as SHA-256. Wrong tries are counted per username and per network (auth_tries).

import { groupForget } from './group.js';
import { hxForget } from './hxteam.js';

const ITER = 30000;               // PBKDF2 rounds; the Workers free plan allows ~10 ms CPU per request. Stored in each hash.
const SESSION_IDLE = 180 * 864e5; // a session unused for 180 days ends
const CODE_TTL = 15 * 60 * 1000;  // email codes live 15 minutes, 5 tries
const MAX_SAVE = 1900000;         // D1 keeps up to 2 MB in one row
const REC_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

// ---------- names ----------
// shown as typed; compared by a key so «Ahmad_Ali», «ahmad ali» and «أحمد» / «احمد» can't be two different people
export function nameKey(s) {
  return String(s || '').normalize('NFC').toLowerCase()
    .replace(/[ً-ْٰـ]/g, '')       // harakat, dagger alif, tatweel
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[\s_.\-]+/g, '');
}
export function cleanName(s) {
  const n = String(s || '').normalize('NFC').trim().replace(/\s+/g, ' ');
  const len = Array.from(n).length;
  if (len < 2 || len > 24) return null;
  if (!/^[\p{L}\p{M}\p{N}_. -]+$/u.test(n)) return null;
  if (nameKey(n).length < 2) return null;
  return n;
}
const cleanEmail = (s) => {
  const e = String(s || '').trim().toLowerCase();
  return e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : null;
};
const okPassword = (p) => typeof p === 'string' && p.length >= 6 && p.length <= 128;

// ---------- crypto ----------
const enc = new TextEncoder();
const b64u = (bytes) => { let s = ''; bytes.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = (s) => { const t = atob(s.replace(/-/g, '+').replace(/_/g, '/')); const a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; };
const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
async function sha(s) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));
  return Array.from(h, (b) => b.toString(16).padStart(2, '0')).join('');
}
async function pbkdf2(password, salt, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256));
}
async function hashPassword(password) {
  const salt = rand(16);
  return `pbkdf2$${ITER}$${b64u(salt)}$${b64u(await pbkdf2(password, salt, ITER))}`;
}
async function checkPassword(password, stored) {
  const [kind, iter, salt, hash] = String(stored || '').split('$');
  if (kind !== 'pbkdf2' || !hash) return false;
  const got = b64u(await pbkdf2(password, unb64u(salt), Number(iter)));
  let diff = got.length ^ hash.length;
  for (let i = 0; i < Math.min(got.length, hash.length); i++) diff |= got.charCodeAt(i) ^ hash.charCodeAt(i);
  return diff === 0;
}
const newToken = () => b64u(rand(32));
function newRecovery() {   // XXXX-XXXX-XXXX, easy to read and type
  const b = rand(12); let s = '';
  b.forEach((x, i) => { s += REC_ABC[x % REC_ABC.length]; if (i % 4 === 3 && i < 11) s += '-'; });
  return s;
}
const recKey = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const sixDigits = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');

// ---------- limits ----------
// true while under max tries in the window; every call counts one try
export async function allow(env, key, max, windowMs, now) {
  const row = await env.DB.prepare('SELECT n, since FROM auth_tries WHERE k = ?').bind(key).first();
  if (!row || now - row.since > windowMs) {
    await env.DB.prepare('INSERT OR REPLACE INTO auth_tries (k, n, since) VALUES (?, 1, ?)').bind(key, now).run();
    return true;
  }
  if (row.n >= max) return false;
  await env.DB.prepare('UPDATE auth_tries SET n = n + 1 WHERE k = ?').bind(key).run();
  return true;
}
const clearTries = (env, key) => env.DB.prepare('DELETE FROM auth_tries WHERE k = ?').bind(key).run();

// ---------- email (Resend) ----------
const mailOn = (env) => !!env.RESEND_API_KEY;
// (2026-11-29) Gmail put the first codes in spam although SPF/DKIM/DMARC all pass (a new sending domain has no
// reputation yet). What helps from our side: a normal sender address (not "noreply"), a complete HTML page with its
// language, a matching plain-text part, and the code in the subject like big sites do.
async function sendMail(env, to, subject, code, lead) {
  if (!mailOn(env)) return false;
  const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;padding:24px 12px;background:#f3faf6;font-family:Tahoma,Arial,sans-serif;color:#0b2a1c">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;background:#ffffff;border-radius:16px;border:1px solid #d7ece1">
<tr><td style="padding:22px 22px 8px;font-size:18px;font-weight:700">فارما دك · PharmaDuck</td></tr>
<tr><td style="padding:4px 22px;font-size:15px;line-height:1.8">${lead}</td></tr>
<tr><td style="padding:12px 22px"><div style="font-size:30px;font-weight:700;letter-spacing:6px;direction:ltr;text-align:center;background:#ecfdf5;border-radius:12px;padding:12px">${code}</div></td></tr>
<tr><td style="padding:4px 22px 20px;font-size:13px;line-height:1.7;color:#4b5f55">الكود بيخلص بعد 15 دقيقة. إذا ما طلبته أنت، تجاهل هالإيميل وما حدا بيقدر يدخل حسابك بدونه.</td></tr>
</table>
<p style="font-size:12px;color:#6b7f75;margin:14px 0 0">pharmaduck.com</p>
</td></tr></table></body></html>`;
  const text = `فارما دك · PharmaDuck\n\n${lead}\n\n${code}\n\nالكود بيخلص بعد 15 دقيقة. إذا ما طلبته أنت، تجاهل هالإيميل.\n\npharmaduck.com`;
  const msg = { from: env.MAIL_FROM || 'PharmaDuck <team@pharmaduck.com>', to: [to], subject, html, text };
  if (env.MAIL_REPLY_TO) msg.reply_to = env.MAIL_REPLY_TO;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(msg),
    });
    return r.ok;
  } catch (e) { return false; }
}
async function sendCode(env, account, kind, email, now) {
  const code = sixDigits();
  await env.DB.prepare('INSERT OR REPLACE INTO auth_codes (account, kind, code_hash, created, tries) VALUES (?, ?, ?, ?, 0)')
    .bind(account, kind, await sha(`${account}:${kind}:${code}`), now).run();
  const lead = kind === 'confirm' ? 'هاد كود تأكيد إيميلك على فارما دك:' : 'هاد كود تغيير كلمة السر لحسابك على فارما دك:';
  return sendMail(env, email, `${code} كود ${kind === 'confirm' ? 'تأكيد إيميلك' : 'تغيير كلمة السر'} على فارما دك`, code, lead);
}
async function useCode(env, account, kind, code, now) {
  const row = await env.DB.prepare('SELECT code_hash, created, tries FROM auth_codes WHERE account = ? AND kind = ?').bind(account, kind).first();
  if (!row || now - row.created > CODE_TTL || row.tries >= 5) return false;
  if (row.code_hash !== await sha(`${account}:${kind}:${String(code || '').replace(/\D/g, '')}`)) {
    await env.DB.prepare('UPDATE auth_codes SET tries = tries + 1 WHERE account = ? AND kind = ?').bind(account, kind).run();
    return false;
  }
  await env.DB.prepare('DELETE FROM auth_codes WHERE account = ? AND kind = ?').bind(account, kind).run();
  return true;
}

// ---------- sessions ----------
async function startSession(env, accountId, now) {
  const token = newToken();
  await env.DB.prepare('INSERT INTO sessions (token_hash, account, created, seen) VALUES (?, ?, ?, ?)').bind(await sha(token), accountId, now, now).run();
  return token;
}
async function who(env, token, now) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 100) return null;
  const th = await sha(token);
  const s = await env.DB.prepare('SELECT account, seen FROM sessions WHERE token_hash = ?').bind(th).first();
  if (!s) return null;
  if (now - s.seen > SESSION_IDLE) { await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(th).run(); return null; }
  if (now - s.seen > 864e5) await env.DB.prepare('UPDATE sessions SET seen = ? WHERE token_hash = ?').bind(now, th).run();
  const a = await env.DB.prepare('SELECT * FROM accounts WHERE id = ?').bind(s.account).first();
  return a ? { a: await withAvatar(env, a), th } : null;
}
// profile picture (2026-11-29): one of these, shown by the name on the leaderboard. Same list in apps/web/src/lib/account.js.
export const AVATARS = ['🦆', '🐥', '🐣', '🦉', '🦊', '🐱', '🐶', '🐼', '🐨', '🐸', '🐵', '🦁', '🐯', '🐰', '🐻', '🐧', '🦄', '🐢', '💊', '🧪', '🩺', '🧬', '🔬', '🧑‍⚕️'];
async function withAvatar(env, a) {
  if (a && a.avatar === undefined) {
    const p = await env.DB.prepare('SELECT avatar FROM acct_profile WHERE account = ?').bind(a.id).first();
    a.avatar = (p && p.avatar) || '';
  }
  return a;
}
const pub = (a) => ({ name: a.display, email: a.email || '', emailOk: !!a.email_ok, ver: a.save_ver || 0, saved: a.save_at || 0, avatar: a.avatar || '' });
// own photos (2026-11-30, owner's choice): a small picture the student uploads (the site shrinks it to 160×160 first).
// Kept in D1 (acct_photo), served at GET /acct/pic/<pid>; the account's avatar is then "img:<pid>" (a new pid on every
// upload, so old copies in caches don't matter). Only real JPEG / PNG / WebP files up to 60 KB.
// The owner can remove one with the «Remove a profile photo» workflow (POST /acct/admin/photo-off, admin token).
const PHOTO_MAX = 60000;
function photoBytes(dataUrl) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m || m[2].length > PHOTO_MAX * 1.37) return null;
  let bin;
  try { bin = atob(m[2]); } catch (e) { return null; }
  if (bin.length > PHOTO_MAX || bin.length < 100) return null;
  const at = (i) => bin.charCodeAt(i);
  const real = m[1] === 'jpeg' ? at(0) === 0xff && at(1) === 0xd8 && at(2) === 0xff
    : m[1] === 'png' ? bin.slice(1, 4) === 'PNG'
    : bin.slice(0, 4) === 'RIFF' && bin.slice(8, 12) === 'WEBP';
  return real ? { mime: `image/${m[1]}`, b64: m[2] } : null;
}
export async function accountPic(pid, env) {
  const row = await env.DB.prepare('SELECT mime, data FROM acct_photo WHERE pid = ?').bind(pid).first();
  if (!row) return new Response('', { status: 404, headers: { 'Cache-Control': 'public, max-age=300' } });
  const bin = atob(row.data); const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Response(bytes, { headers: {
    'Content-Type': row.mime, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'", 'Cross-Origin-Resource-Policy': 'cross-origin',
  } });
}
export async function removePhoto(env, accountId) {
  await env.DB.prepare('DELETE FROM acct_photo WHERE account = ?').bind(accountId).run();
  await env.DB.prepare("UPDATE acct_profile SET avatar = '' WHERE account = ? AND avatar LIKE 'img:%'").bind(accountId).run();
  await env.DB.prepare("UPDATE lb_names SET avatar = '' WHERE account = ? AND avatar LIKE 'img:%'").bind(accountId).run();
}
// the owner removes a photo (GitHub workflow «Remove a profile photo»): {name}
export async function photoOff(req, env) {
  const auth = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!env.PUSH_ADMIN_TOKEN || auth !== env.PUSH_ADMIN_TOKEN) return [401, { error: 'auth' }];
  let body; try { body = await req.json(); } catch (e) { return [400, { error: 'bad' }]; }
  const a = await env.DB.prepare('SELECT id, display FROM accounts WHERE uname = ?').bind(nameKey(body.name)).first();
  if (!a) return [404, { error: 'none' }];
  await removePhoto(env, a.id);
  return [200, { ok: true, name: a.display }];
}

// the leaderboard (src/leaderboard.js) asks who sent the scores, to show the account's name and picture
export async function accountOf(env, token, now) {
  const s = await who(env, token, now);
  return s ? s.a : null;
}
const byWho = (env, w) => {   // username or email
  const e = cleanEmail(w);
  return e ? env.DB.prepare('SELECT * FROM accounts WHERE email = ?').bind(e).first()
    : env.DB.prepare('SELECT * FROM accounts WHERE uname = ?').bind(nameKey(w)).first();
};

/* One account a device and SIGN_DAY new ones a day from one network (owner, 2026-12-29), so a new account is no way round Quack's limit.
   A network is often a whole university's, so it is never held to one. IPv6 is counted by its /64, which is one home. */
const SIGN_DAY = 2, DAY = 864e5;
const netOf = (ip) => (ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip);
async function signupStop(env, dev, net, now) {
  // lb_names: a device that already plays under an account
  if (dev && await env.DB.prepare('SELECT 1 FROM acct_dev WHERE dev = ? UNION SELECT 1 FROM lb_names WHERE id = ?').bind(dev, dev).first()) return 'device';
  const r = await env.DB.prepare('SELECT n, since FROM auth_tries WHERE k = ?').bind(`signday:${net}`).first();
  return r && r.n >= SIGN_DAY && now - r.since <= DAY ? 'netDay' : '';
}

// ---------- routes ----------
export async function account(path, body, env, now, ip) {
  const b = body || {};

  if (path === '/acct/signup') {
    const name = cleanName(b.name);
    if (!name) return [400, { error: 'name' }];
    if (!okPassword(b.password)) return [400, { error: 'password' }];
    const email = b.email ? cleanEmail(b.email) : null;
    if (b.email && !email) return [400, { error: 'email' }];
    if (!(await allow(env, `signup:${ip}`, 8, 3600e3, now))) return [429, { error: 'slow' }];
    if (await env.DB.prepare('SELECT 1 FROM accounts WHERE uname = ?').bind(nameKey(name)).first()) return [409, { error: 'taken' }];
    if (email && await env.DB.prepare('SELECT 1 FROM accounts WHERE email = ?').bind(email).first()) return [409, { error: 'emailTaken' }];
    const dev = /^[a-z0-9]{16,40}$/.test(b.id || '') ? b.id : '', net = netOf(ip), stop = await signupStop(env, dev, net, now);
    if (stop) return [429, { error: stop }];
    const id = b64u(rand(12));
    try {
      await env.DB.prepare('INSERT INTO accounts (id, uname, display, pw, email, email_ok, created, save_ver) VALUES (?, ?, ?, ?, ?, 0, ?, 0)')
        .bind(id, nameKey(name), name, await hashPassword(b.password), email, now).run();
    } catch (e) { return [409, { error: 'taken' }]; }   // two sign-ups with the same name at the same moment
    await allow(env, `signday:${net}`, SIGN_DAY, DAY, now);
    if (dev) await env.DB.prepare('INSERT OR IGNORE INTO acct_dev (dev, account) VALUES (?, ?)').bind(dev, id).run();
    const mail = email ? await sendCode(env, id, 'confirm', email, now) : false;
    // a recovery code when there is no email, or when the email code could not be sent
    let recovery = null;
    if (!mail) {
      recovery = newRecovery();
      await env.DB.prepare('UPDATE accounts SET recovery = ? WHERE id = ?').bind(await sha(recKey(recovery)), id).run();
    }
    const token = await startSession(env, id, now);
    return [200, { token, name, email: email || '', emailOk: false, ver: 0, recovery, mail }];
  }

  if (path === '/acct/login') {
    const w = String(b.name || '').trim();
    if (!w || typeof b.password !== 'string') return [400, { error: 'bad' }];
    const k = `login:${cleanEmail(w) || nameKey(w)}`;
    if (!(await allow(env, `loginip:${ip}`, 40, 15 * 60e3, now))) return [429, { error: 'slow' }];
    if (!(await allow(env, k, 10, 15 * 60e3, now))) return [429, { error: 'slow' }];
    const a = await byWho(env, w);
    // (2026-11-30) say which one is wrong: new students typed a new name in «دخول» and only read "wrong password".
    // Sign-up already tells whether a name is taken, so this reveals nothing new.
    if (!a) return [401, { error: 'nouser' }];
    if (!(await checkPassword(b.password, a.pw))) return [401, { error: 'wrongpw' }];
    await clearTries(env, k);
    return [200, { token: await startSession(env, a.id, now), ...pub(await withAvatar(env, a)) }];
  }

  if (path === '/acct/reset/start') {
    if (!mailOn(env)) return [503, { error: 'mail' }];
    if (!(await allow(env, `resetip:${ip}`, 10, 3600e3, now))) return [429, { error: 'slow' }];
    const a = await byWho(env, String(b.who || '').trim());
    // the answer is the same whether the account exists or not, so nobody can test which names/emails are here
    if (a && a.email && a.email_ok && await allow(env, `reset:${a.id}`, 3, 3600e3, now)) await sendCode(env, a.id, 'reset', a.email, now);
    return [200, { ok: true }];
  }

  if (path === '/acct/reset/finish') {
    if (!okPassword(b.password)) return [400, { error: 'password' }];
    const a = await byWho(env, String(b.who || '').trim());
    if (!a || !(await useCode(env, a.id, 'reset', b.code, now))) return [400, { error: 'code' }];
    await env.DB.prepare('UPDATE accounts SET pw = ? WHERE id = ?').bind(await hashPassword(b.password), a.id).run();
    await env.DB.prepare('DELETE FROM sessions WHERE account = ?').bind(a.id).run();   // signed out everywhere else
    return [200, { token: await startSession(env, a.id, now), ...pub(await withAvatar(env, a)) }];
  }

  if (path === '/acct/recover') {
    if (!okPassword(b.password)) return [400, { error: 'password' }];
    const k = `recover:${nameKey(b.name)}`;
    if (!(await allow(env, k, 8, 15 * 60e3, now)) || !(await allow(env, `loginip:${ip}`, 40, 15 * 60e3, now))) return [429, { error: 'slow' }];
    const a = await env.DB.prepare('SELECT * FROM accounts WHERE uname = ?').bind(nameKey(b.name)).first();
    if (!a || !a.recovery || a.recovery !== await sha(recKey(b.recovery))) return [401, { error: 'wrong' }];
    const recovery = newRecovery();   // a used recovery code is replaced by a new one
    await env.DB.prepare('UPDATE accounts SET pw = ?, recovery = ? WHERE id = ?').bind(await hashPassword(b.password), await sha(recKey(recovery)), a.id).run();
    await env.DB.prepare('DELETE FROM sessions WHERE account = ?').bind(a.id).run();
    await clearTries(env, k);
    return [200, { token: await startSession(env, a.id, now), ...pub(await withAvatar(env, a)), recovery }];
  }

  // everything below needs a signed-in session
  const s = await who(env, b.token, now);
  if (!s) return [401, { error: 'session' }];
  const a = s.a;

  if (path === '/acct/me') return [200, pub(a)];

  if (path === '/acct/photo') {
    const ph = photoBytes(b.data);
    if (!ph) return [400, { error: 'photo' }];
    if (!(await allow(env, `photo:${a.id}`, 10, 3600e3, now))) return [429, { error: 'slow' }];
    const pid = b64u(rand(12)), avatar = `img:${pid}`;
    await env.DB.prepare('INSERT INTO acct_photo (account, pid, mime, data, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(account) DO UPDATE SET pid = excluded.pid, mime = excluded.mime, data = excluded.data, at = excluded.at')
      .bind(a.id, pid, ph.mime, ph.b64, now).run();
    await env.DB.prepare('INSERT INTO acct_profile (account, avatar) VALUES (?, ?) ON CONFLICT(account) DO UPDATE SET avatar = excluded.avatar').bind(a.id, avatar).run();
    await env.DB.prepare('UPDATE lb_names SET avatar = ? WHERE account = ?').bind(avatar, a.id).run();
    return [200, { avatar }];
  }

  if (path === '/acct/profile') {
    const avatar = String(b.avatar || '');
    if (avatar && !AVATARS.includes(avatar)) return [400, { error: 'bad' }];
    await env.DB.prepare('DELETE FROM acct_photo WHERE account = ?').bind(a.id).run();   // a listed picture (or none) replaces the photo
    await env.DB.prepare('INSERT INTO acct_profile (account, avatar) VALUES (?, ?) ON CONFLICT(account) DO UPDATE SET avatar = excluded.avatar').bind(a.id, avatar).run();
    await env.DB.prepare('UPDATE lb_names SET avatar = ? WHERE account = ?').bind(avatar, a.id).run();   // the leaderboard shows it right away
    return [200, { avatar }];
  }

  if (path === '/acct/logout') {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(s.th).run();
    return [200, { ok: true }];
  }

  if (path === '/acct/save') {
    const data = String(b.data || '');
    if (data.length > MAX_SAVE || !/^PD[01]\.[A-Za-z0-9_-]+$/.test(data)) return [400, { error: 'bad' }];
    // only on top of the version this device last saw: an old device can't write over newer progress
    const r = await env.DB.prepare('UPDATE accounts SET save = ?, save_ver = save_ver + 1, save_at = ? WHERE id = ? AND save_ver = ? RETURNING save_ver')
      .bind(data, now, a.id, Number(b.base) || 0).first();
    if (!r) {
      const cur = await env.DB.prepare('SELECT save_ver FROM accounts WHERE id = ?').bind(a.id).first();
      return [409, { error: 'newer', ver: cur ? cur.save_ver : 0 }];
    }
    return [200, { ver: r.save_ver }];
  }

  if (path === '/acct/load') {
    const r = await env.DB.prepare('SELECT save, save_ver, save_at FROM accounts WHERE id = ?').bind(a.id).first();
    return [200, { data: (r && r.save) || '', ver: (r && r.save_ver) || 0, saved: (r && r.save_at) || 0 }];
  }

  if (path === '/acct/email') {
    const email = cleanEmail(b.email);
    if (!email) return [400, { error: 'email' }];
    if (!mailOn(env)) return [503, { error: 'mail' }];
    if (!(await allow(env, `mail:${a.id}`, 5, 3600e3, now))) return [429, { error: 'slow' }];
    const other = await env.DB.prepare('SELECT id FROM accounts WHERE email = ?').bind(email).first();
    if (other && other.id !== a.id) return [409, { error: 'emailTaken' }];
    if (email !== a.email || a.email_ok) await env.DB.prepare('UPDATE accounts SET email = ?, email_ok = 0 WHERE id = ?').bind(email, a.id).run();
    return [200, { mail: await sendCode(env, a.id, 'confirm', email, now) }];
  }

  if (path === '/acct/email/confirm') {
    if (!a.email) return [400, { error: 'email' }];
    if (!(await useCode(env, a.id, 'confirm', b.code, now))) return [400, { error: 'code' }];
    await env.DB.prepare('UPDATE accounts SET email_ok = 1 WHERE id = ?').bind(a.id).run();
    return [200, { emailOk: true }];
  }

  if (path === '/acct/recovery') {
    const recovery = newRecovery();
    await env.DB.prepare('UPDATE accounts SET recovery = ? WHERE id = ?').bind(await sha(recKey(recovery)), a.id).run();
    return [200, { recovery }];
  }

  // (owner, 2026-12-13) a new username: it is also the name the account signs in with, so it must be free, and the
  // current password is asked like for a new password. The leaderboard row takes the new name right away.
  if (path === '/acct/rename') {
    const name = cleanName(b.name);
    if (!name) return [400, { error: 'name' }];
    if (!(await allow(env, `login:${a.uname}`, 10, 15 * 60e3, now))) return [429, { error: 'slow' }];
    if (!(await checkPassword(String(b.password || ''), a.pw))) return [401, { error: 'wrongpw' }];
    if (!(await allow(env, `rename:${a.id}`, 5, 864e5, now))) return [429, { error: 'slowName' }];
    const key = nameKey(name);
    if (key !== a.uname && await env.DB.prepare('SELECT 1 FROM accounts WHERE uname = ? AND id != ?').bind(key, a.id).first()) return [409, { error: 'taken' }];
    try {
      await env.DB.prepare('UPDATE accounts SET uname = ?, display = ? WHERE id = ?').bind(key, name, a.id).run();
    } catch (e) { return [409, { error: 'taken' }]; }   // someone took it at the same moment
    await env.DB.prepare('UPDATE lb_names SET name = ? WHERE account = ?').bind(name, a.id).run();
    await clearTries(env, `login:${a.uname}`);
    return [200, { name }];
  }

  if (path === '/acct/password') {
    if (!okPassword(b.password)) return [400, { error: 'password' }];
    if (!(await allow(env, `login:${a.uname}`, 10, 15 * 60e3, now))) return [429, { error: 'slow' }];
    if (!(await checkPassword(String(b.old || ''), a.pw))) return [401, { error: 'wrong' }];
    await env.DB.prepare('UPDATE accounts SET pw = ? WHERE id = ?').bind(await hashPassword(b.password), a.id).run();
    await env.DB.prepare('DELETE FROM sessions WHERE account = ? AND token_hash != ?').bind(a.id, s.th).run();   // other devices sign in again
    await clearTries(env, `login:${a.uname}`);
    return [200, { ok: true }];
  }

  if (path === '/acct/delete') {
    if (!(await allow(env, `login:${a.uname}`, 10, 15 * 60e3, now))) return [429, { error: 'slow' }];
    if (!(await checkPassword(String(b.password || ''), a.pw))) return [401, { error: 'wrong' }];
    await env.DB.prepare('DELETE FROM sessions WHERE account = ?').bind(a.id).run();
    await env.DB.prepare('DELETE FROM auth_codes WHERE account = ?').bind(a.id).run();
    await env.DB.prepare('DELETE FROM acct_profile WHERE account = ?').bind(a.id).run();
    await env.DB.prepare('DELETE FROM acct_photo WHERE account = ?').bind(a.id).run();
    await env.DB.prepare('DELETE FROM acct_dev WHERE account = ?').bind(a.id).run();
    await env.DB.prepare('DELETE FROM lb_names WHERE account = ?').bind(a.id).run();   // the scores stay, under the name the device had
    await groupForget(env, a.id).catch(() => null);   // leaves its graduation-project groups (src/group.js)
    await hxForget(env, a.id).catch(() => null);   // and its «فريق التشخيص» rooms (src/hxteam.js)
    await env.DB.prepare('DELETE FROM accounts WHERE id = ?').bind(a.id).run();
    return [200, { ok: true }];
  }

  return null;
}
