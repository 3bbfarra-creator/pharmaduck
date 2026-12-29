/* «حسابي» (2026-11-29): the site's own accounts (workers/transfer/src/account.js) and keeping each account's progress
   the same on every device.
   - The progress is the same pack as «نقل تقدمي» (src/lib/progressTransfer.js: every game's localStorage, never
     sign-in data or caches), minus a few things that belong to one device (SKIP_DEVICE).
   - Every save on the server has a version number. A device remembers the version and the fingerprint (hash) of the
     progress it last sent or took (SYNC_KEY). It sends only when its progress changed, and only on top of the version
     it knows: an old device can't write over newer progress (the server answers 409).
   - When the account has newer progress and this device has nothing new, the device takes it and reloads. When both
     changed, the student chooses (event 'pd:acct-choose', shown by components/AccountPanel.jsx).
   Keys used here contain "auth"/"session", so «نقل تقدمي» and the account pack never carry them. */
import { useSyncExternalStore, useState, useEffect } from 'react';
import { snapshot, encode, decode, applyProgress, summary } from '@/lib/progressTransfer';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
const SESSION_KEY = 'pd_auth_session';   // {token, name, email, emailOk}
const SYNC_KEY = 'pd_auth_sync';         // {ver, hash, at}
const BASE_KEY = 'pd_auth_base';         // the last progress this device and the account agreed on (encoded), for merging
const RELOAD_KEY = 'pd_auth_reloaded';   // sessionStorage: don't reload twice in a row
const SKIP_DEVICE = /^pd_xp_rem$|^jamid_|^pdx_push|^pdx_install|^game_orientation$|^balanceEditorData$|^lastGameStats$|^pd_duck_(understand|eval|nudge)$/;
const EVERY = 45000;                     // look for changes to send every 45 s (and when the page is hidden)
const ASK = 5 * 60000;                   // ask whether another device sent something, when there is nothing to send

export const accountsAvailable = !!URL_BASE;

/* Trial before everyone sees it (2026-11-29, owner's request): «حسابي» shows in the menu only on devices that opened
   the site once with ?acct=on (?acct=off hides it again), or that are already signed in. To show it to everyone,
   set ACCOUNTS_FOR_ALL to true. */
const ACCOUNTS_FOR_ALL = true;   // open to everyone (2026-11-30, owner)
const TRIAL_KEY = 'pd_auth_trial';
export function accountsShown() {
  if (!URL_BASE) return false;
  if (ACCOUNTS_FOR_ALL || import.meta.env.VITE_TEST_SITE) return true;   // the test site (staging.yml) shows it to everyone
  try {
    const q = new URLSearchParams(window.location.search).get('acct');
    if (q === 'on') localStorage.setItem(TRIAL_KEY, '1');
    if (q === 'off') localStorage.removeItem(TRIAL_KEY);
    return localStorage.getItem(TRIAL_KEY) === '1' || !!localStorage.getItem(SESSION_KEY);
  } catch (e) { return false; }
}

// ---------- small helpers ----------
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const write = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } };
const fail = (code, status = 0, extra = {}) => Object.assign(new Error(code), { code, status, ...extra });

async function post(path, body, keepalive = false) {
  if (!URL_BASE) throw fail('net');
  let r;
  try {
    r = await fetch(URL_BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive });
  } catch (e) { throw fail('net'); }
  let j = null;
  try { j = await r.json(); } catch (e) { /* not JSON */ }
  if (!r.ok) throw fail((j && j.error) || 'net', r.status, j || {});
  return j || {};
}

// the progress this device would keep on the account
export function accountSnapshot() {
  const o = snapshot();
  Object.keys(o).forEach((k) => { if (SKIP_DEVICE.test(k)) delete o[k]; });
  return o;
}
// a short fingerprint of the progress (FNV-1a over the sorted items)
function fingerprint(o) {
  const s = JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36) + ':' + s.length;
}
export const hasProgress = (o, g) => summary(o, g).length > 0;

// ---------- who is signed in (React components subscribe) ----------
let me = read(SESSION_KEY);
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());
function setMe(v) {
  me = v; write(SESSION_KEY, v); emit();
  if (v) { try { localStorage.setItem('pd_auth_was', '1'); } catch (e) { /* storage blocked */ } }   // «حسابي» opens on «دخول» next time
  // (2026-11-30, owner's choice) signed in: the account name is the name the site greets with (pdx_name)
  if (v && v.name) {
    try {
      if (localStorage.getItem('pdx_name') !== v.name) {
        localStorage.setItem('pdx_name', v.name);
        window.dispatchEvent(new CustomEvent('pd:name', { detail: v.name }));
      }
    } catch (e) { /* storage blocked */ }
  }
}
// on load: an older session kept a different name
if (me && me.name) setTimeout(() => setMe(me), 0);
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const useAccount = () => useSyncExternalStore(subscribe, () => me, () => null);
export const currentAccount = () => me;
let status = { state: 'idle', at: 0 };   // idle | syncing | ok | offline (a new object on every change, so React sees it)
const setStatus = (state) => { if (state !== status.state) { status = { state, at: state === 'ok' ? Date.now() : status.at }; emit(); } };
export const useSyncState = () => useSyncExternalStore(subscribe, () => status, () => status);

const lbSend = () => { try { window.dispatchEvent(new Event('pd:lb-name')); } catch (e) { /* ignore */ } };   // leaderboard name/picture
function keepSession(r) {
  setMe({ token: r.token, name: r.name, email: r.email || '', emailOk: !!r.emailOk, avatar: r.avatar || '' });
  lbSend();
}
function signedOut() {
  setMe(null); write(SYNC_KEY, null); write(BASE_KEY, null); setStatus('idle');
}

// ---------- the progress on the server ----------
async function sendNow(base, o = accountSnapshot()) {
  const data = await encode(o);
  const r = await post('/acct/save', { token: me.token, data, base });
  write(SYNC_KEY, { ver: r.ver, hash: fingerprint(o), at: Date.now() });
  write(BASE_KEY, data);
  return r.ver;
}
// signing in from a chat of «اسأل البطة»: that chat (a proposal's card…) stays beside the account's own
function keepChat(o) {
  try {
    const id = sessionStorage.getItem('pd_acct_chat'); sessionStorage.removeItem('pd_acct_chat');
    const c = id && JSON.parse(localStorage.getItem('pd_duck_chats') || '[]').find((x) => x.id === id), l = JSON.parse(o.pd_duck_chats || '[]');
    if (c && !l.some((x) => x.id === id)) o.pd_duck_chats = JSON.stringify([c, ...l]);
  } catch (e) { /* the account's chats as they are */ }
}
async function takeAccount(srv) {
  const o = await decode(srv.data);
  keepChat(o);
  await applyProgress(o);
  write(SYNC_KEY, { ver: srv.ver, hash: fingerprint(accountSnapshot()), at: Date.now() });
  write(BASE_KEY, srv.data);
  try { sessionStorage.setItem(RELOAD_KEY, String(Date.now())); } catch (e) { /* ignore */ }
  window.location.reload();
}
// what the account holds, for the «which one to keep» question
async function loadAccount() {
  const srv = await post('/acct/load', { token: me.token });
  let o = null;
  if (srv.data) { try { o = await decode(srv.data); } catch (e) { o = null; } }
  return { ...srv, o };
}

let choosing = false;
function askWhich(srv, reason) {
  if (choosing) return;
  choosing = true;
  window.dispatchEvent(new CustomEvent('pd:acct-choose', { detail: { device: accountSnapshot(), account: srv.o, ver: srv.ver, reason } }));
}
// the student's answer: 'account' = take the account's progress here, 'device' = put this device's progress on the account
export async function resolveChoice(which, ver) {
  choosing = false;
  if (which === 'account') { const srv = await post('/acct/load', { token: me.token }); if (srv.data) return takeAccount(srv); }
  await sendNow(ver);
  setStatus('ok');
  return null;
}
export const cancelChoice = () => { choosing = false; };

// right after signing in / signing up
async function afterSignIn() {
  write(SYNC_KEY, null);
  const srv = await loadAccount();
  const local = accountSnapshot();
  if (!srv.data || !srv.o) { await sendNow(srv.ver, local); setStatus('ok'); return 'sent'; }
  if (fingerprint(srv.o) === fingerprint(local)) { write(SYNC_KEY, { ver: srv.ver, hash: fingerprint(local), at: Date.now() }); write(BASE_KEY, srv.data); setStatus('ok'); return 'same'; }
  const { TX } = await import('@/lib/accountText');
  if (!hasProgress(local, TX.ar.g)) { await takeAccount(srv); return 'taken'; }
  askWhich(srv, 'signin');
  return 'ask';
}

/* The account has a newer version, but it holds this device's own progress (2026-11-30): the save sent while leaving
   the page whose answer never came back, or the same progress anyway. Then there is nothing to choose: take its
   version number and send what changed since. The question «أي تقدم بدك تكمل فيه؟» kept coming up for this. */
async function ownVersion(srv, sync, local) {
  if (!srv || !srv.o) return false;
  const sh = fingerprint(srv.o), lh = fingerprint(local);
  if (sh !== lh && sh !== sync.hash && sh !== sync.pending) return false;
  write(SYNC_KEY, { ver: srv.ver, hash: sh, at: Date.now() });
  if (srv.data) write(BASE_KEY, srv.data);
  if (lh !== sh) await sendNow(srv.ver, local);
  setStatus('ok');
  return true;
}

/* Both this device and the account changed since they last agreed (2026-11-30). Before, the student had to pick one
   («أي تقدم بدك تكمل فيه؟»), and that came up for nothing (a challenge opened on the phone, a page on the laptop).
   Now the two are merged item by item against the last copy both had (BASE_KEY): what changed on one side only is
   kept; when both changed the same saved item, a JSON object is merged field by field, numbers keep the higher
   value (stars, XP, stages), lists keep everything from both, and anything else keeps this device's value. The
   result is saved here and on the account, and the page reloads once if the account brought something new. */
const parseJ = (v) => { if (typeof v !== 'string') return undefined; try { return JSON.parse(v); } catch (e) { return undefined; } };
const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
function mergeVal(b, sv, lv) {
  if (same(sv, lv)) return lv;
  if (sv === undefined) return lv;
  if (lv === undefined) return sv;
  if (b !== undefined && same(lv, b)) return sv;
  if (b !== undefined && same(sv, b)) return lv;
  if (typeof sv === 'number' && typeof lv === 'number') return Math.max(sv, lv);
  if (Array.isArray(sv) && Array.isArray(lv)) {
    const seen = new Set(lv.map((x) => JSON.stringify(x)));
    return lv.concat(sv.filter((x) => !seen.has(JSON.stringify(x))));
  }
  if (isObj(sv) && isObj(lv)) {
    const out = {};
    new Set(Object.keys(lv).concat(Object.keys(sv))).forEach((k) => { out[k] = mergeVal(isObj(b) ? b[k] : undefined, sv[k], lv[k]); });
    return out;
  }
  return lv;
}
export function mergeProgress(base, srv, loc) {
  const out = {};
  new Set(Object.keys(loc).concat(Object.keys(srv))).forEach((k) => {
    const b = base ? base[k] : undefined, sv = srv[k], lv = loc[k];
    if (sv === lv || sv === undefined) { out[k] = lv; return; }
    if (lv === undefined) { out[k] = sv; return; }
    if (b !== undefined && lv === b) { out[k] = sv; return; }
    if (b !== undefined && sv === b) { out[k] = lv; return; }
    const ps = parseJ(sv), pl = parseJ(lv);
    if (ps !== undefined && pl !== undefined && typeof ps === typeof pl && ps !== null && pl !== null && (typeof pl === 'object' || typeof pl === 'number')) {
      const m = mergeVal(parseJ(b), ps, pl);
      out[k] = typeof m === 'number' ? String(m) : JSON.stringify(m);
    } else out[k] = lv;
  });
  return out;
}
async function mergeWith(srv, local) {
  let base = null;
  try { const d = read(BASE_KEY); if (d) base = await decode(d); } catch (e) { base = null; }
  const merged = mergeProgress(base, srv.o, local);
  const brought = fingerprint(merged) !== fingerprint(local);
  if (brought) await applyProgress(merged);
  await sendNow(srv.ver, merged);
  setStatus('ok');
  if (brought) {
    let recent = 0; try { recent = +sessionStorage.getItem(RELOAD_KEY) || 0; } catch (e) { /* ignore */ }
    if (Date.now() - recent > 15000) { try { sessionStorage.setItem(RELOAD_KEY, String(Date.now())); } catch (e) { /* ignore */ } window.location.reload(); }
  }
}

// one round: take newer progress from the account, or send this device's changes
// timer: with nothing to send, the account is asked only every ASK (the worker's free 100,000 requests a day; owner, 2026-12-24)
let busy = false, asked = 0;
export async function syncNow({ leaving = false, timer = false } = {}) {
  if (!me || busy || choosing) return;
  busy = true;
  try {
    const sync = read(SYNC_KEY);
    if (!sync) { await afterSignIn(); return; }
    const local = accountSnapshot();
    const changed = fingerprint(local) !== sync.hash;
    if (leaving) {   // the page is going away: send if it fits a keepalive request, never wait for an answer
      if (changed) {
        const data = await encode(local);
        if (data.length < 60000) {
          // the answer often never arrives (the phone froze the page to open a file): remember what was sent, so on
          // return the newer version on the account is known to be this device's own (2026-11-30)
          write(SYNC_KEY, { ...sync, pending: fingerprint(local) });
          post('/acct/save', { token: me.token, data, base: sync.ver }, true).then((r) => write(SYNC_KEY, { ver: r.ver, hash: fingerprint(local), at: Date.now() })).catch(() => {});
        }
      }
      return;
    }
    if (timer && !changed && Date.now() - asked < ASK) return;
    setStatus('syncing');
    const info = await post('/acct/me', { token: me.token });
    asked = Date.now();
    if (info.name !== me.name || info.emailOk !== me.emailOk || info.email !== me.email || (info.avatar || '') !== (me.avatar || '')) setMe({ ...me, name: info.name, email: info.email, emailOk: info.emailOk, avatar: info.avatar || '' });
    if (info.ver > sync.ver) {
      const srv = await loadAccount();
      if (await ownVersion(srv, sync, local)) return;
      if (!changed) {
        let recent = 0; try { recent = +sessionStorage.getItem(RELOAD_KEY) || 0; } catch (e) { /* ignore */ }
        if (Date.now() - recent > 15000) { await takeAccount(srv); return; }
      }
      if (srv.o) await mergeWith(srv, local); else askWhich(srv, 'both');
      return;
    }
    if (changed) {
      try { await sendNow(sync.ver, local); } catch (e) {
        if (e.status === 409) { const srv = await loadAccount(); if (!(await ownVersion(srv, sync, local))) { if (srv.o) await mergeWith(srv, local); else askWhich(srv, 'both'); } return; }
        throw e;
      }
    }
    setStatus('ok');
  } catch (e) {
    asked = 0;   // tried again at the next tick
    if (e.status === 401) signedOut();   // the session ended (password changed elsewhere, account deleted)
    else setStatus('offline');
  } finally { busy = false; }
}

let started = false;
export function startAccountSync() {
  if (started || !URL_BASE) return;
  started = true;
  const tick = (o) => { if (document.visibilityState === 'visible') syncNow(o); };
  setTimeout(tick, 1500);
  setInterval(() => tick({ timer: true }), EVERY);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') syncNow({ leaving: true }); else tick(); });
  window.addEventListener('online', () => tick());
}

// ---------- account actions (components/AccountPanel.jsx) ----------
async function firstSync() {   // like syncNow's first round, but right away and never twice at once
  if (busy) return 'later';
  busy = true;
  try { return await afterSignIn(); } catch (e) { return 'later'; } finally { busy = false; }
}
export async function signUp({ name, password, email }) {
  const { deviceId } = await import('@/lib/leaderboard');   // one account a device
  const r = await post('/acct/signup', { name, password, email: email || undefined, id: deviceId() });
  keepSession(r);
  return { ...r, next: await firstSync() };   // a new account is empty: this device's progress goes up, no reload
}
export async function signIn({ name, password }) {
  const r = await post('/acct/login', { name, password });
  keepSession(r);
  return { ...r, next: await firstSync() };
}
export async function signOut() {
  try { await syncNow(); } catch (e) { /* send what we can first */ }
  try { if (me) await post('/acct/logout', { token: me.token }); } catch (e) { /* the session ends anyway */ }
  signedOut();   // the progress stays on this device
}
export const startReset = (who) => post('/acct/reset/start', { who });
export async function finishReset({ who, code, password }) {
  const r = await post('/acct/reset/finish', { who, code, password });
  keepSession(r); write(SYNC_KEY, null);
  return r;   // the panel calls syncNow() when it closes (taking the account's progress may reload the page)
}
export async function recoverWithCode({ name, recovery, password }) {
  const r = await post('/acct/recover', { name, recovery, password });
  keepSession(r); write(SYNC_KEY, null);
  return r;   // the new recovery code is shown first; syncNow() runs after «حفظته»
}
// profile picture (2026-11-29): shown by the name on the leaderboard. Same list in workers/transfer/src/account.js.
export const AVATARS = ['🦆', '🐥', '🐣', '🦉', '🦊', '🐱', '🐶', '🐼', '🐨', '🐸', '🐵', '🦁', '🐯', '🐰', '🐻', '🐧', '🦄', '🐢', '💊', '🧪', '🩺', '🧬', '🔬', '🧑‍⚕️'];
export async function setAvatar(avatar) {
  const r = await post('/acct/profile', { token: me.token, avatar });
  setMe({ ...me, avatar: r.avatar || '' });
  lbSend();
}
// own photo (2026-11-30): cut to a square, shrunk to 160×160 here, so only a few KB go to the server
async function shrinkPhoto(file) {
  if (!file || !/^image\//.test(file.type || 'image/')) throw fail('photo');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(fail('photo')); i.src = url; });
    const S = 160, k = Math.min(img.naturalWidth, img.naturalHeight);
    if (!k) throw fail('photo');
    const c = document.createElement('canvas'); c.width = S; c.height = S;
    c.getContext('2d').drawImage(img, (img.naturalWidth - k) / 2, (img.naturalHeight - k) / 2, k, k, 0, 0, S, S);
    let d = c.toDataURL('image/webp', 0.82);
    if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', 0.85);   // browsers that can't make WebP
    return d;
  } finally { URL.revokeObjectURL(url); }
}
// a File (shrunk here) or a data URL already framed by components/PhotoCrop.jsx
export async function uploadPhoto(file) {
  const data = typeof file === 'string' ? file : await shrinkPhoto(file);
  const r = await post('/acct/photo', { token: me.token, data });
  setMe({ ...me, avatar: r.avatar || '' });
  lbSend();
}
export async function setEmail(email) {
  const r = await post('/acct/email', { token: me.token, email });
  setMe({ ...me, email: String(email).trim().toLowerCase(), emailOk: false });
  return r;
}
export async function confirmEmail(code) {
  await post('/acct/email/confirm', { token: me.token, code });
  setMe({ ...me, emailOk: true });
}
// «لوحة الأدمن» (2026-12-05): the owner's page (pages/AdminPage.jsx). The worker answers only the owner's session.
export const adminPost = (path, body) => post('/admin/' + path, { ...body, token: me && me.token });
/* the plain-JS games that play together (2026-12-08: «فريق التشخيص» of «مستشفى البطة», /hx/* in the worker) get this:
   they post with the signed-in account's token, and see only its name and picture, never the token itself */
export const gameNet = {
  post: (path, body) => post(path, { ...body, token: me && me.token }),
  me: () => (me && me.token ? { name: me.name, avatar: me.avatar || '' } : null)
};
/* Is this session the owner's? Asked once per browser session; the answer is kept under keys with "session" in their
   name, so «نقل تقدمي» never packs them. Shows «لوحة الأدمن» in the menu and on «حسابي». */
export function useIsAdmin() {
  const acct = useSyncExternalStore(subscribe, () => me, () => null);
  const tag = acct && acct.token ? String(acct.token).slice(-10) : '';
  const known = () => { try { return !!tag && localStorage.getItem('pd_admin_session') === tag; } catch { return false; } };
  const [on, setOn] = useState(known);
  useEffect(() => {
    if (!tag) { setOn(false); return undefined; }
    setOn(known());
    try { if (sessionStorage.getItem('pd_admin_session_chk') === tag) return undefined; } catch { /* private mode */ }
    let live = true;
    const keep = (yes) => {
      try {
        if (yes) localStorage.setItem('pd_admin_session', tag); else localStorage.removeItem('pd_admin_session');
        sessionStorage.setItem('pd_admin_session_chk', tag);
      } catch { /* private mode */ }
      if (live) setOn(yes);
    };
    adminPost('me', {}).then(() => keep(true)).catch((e) => { if (e && e.status === 404) keep(false); });
    return () => { live = false; };
  }, [tag]); // eslint-disable-line react-hooks/exhaustive-deps
  return on;
}
export const newRecoveryCode = () => post('/acct/recovery', { token: me.token });
export const changePassword = (old, password) => post('/acct/password', { token: me.token, old, password });
// a new username (owner, 2026-12-13): it is also the sign-in name; the site's greeting and the leaderboard follow it
export async function renameAccount(name, password) {
  const r = await post('/acct/rename', { token: me.token, name, password });
  setMe({ ...me, name: r.name });
  lbSend();
  return r.name;
}
export async function deleteAccount(password) {
  await post('/acct/delete', { token: me.token, password });
  signedOut();
}
// same rules as the server (workers/transfer/src/account.js cleanName), to explain before sending
export function nameProblem(s) {
  const n = String(s || '').normalize('NFC').trim().replace(/\s+/g, ' ');
  const len = Array.from(n).length;
  if (len < 2) return 'short';
  if (len > 24) return 'long';
  if (!/^[\p{L}\p{M}\p{N}_. -]+$/u.test(n)) return 'chars';
  return null;
}
