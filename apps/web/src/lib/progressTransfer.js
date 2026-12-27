
/* «نقل تقدمي» helpers (2026-11-20). The installed app and the browser keep separate saves on many phones (always on
   iPhone), so the progress of every game on this device (localStorage, never sign-in data or site caches) is packed
   into a code and unpacked on the other side.
   - Short code (6 letters, needs internet): the packed progress waits on our Cloudflare Worker for 30 minutes and is
     given back once (workers/transfer, D1 table "transfers" that nobody can list). Its address is VITE_TRANSFER_URL.
   - Long code (works offline): the packed progress itself, "PD1." + base64url(deflate-raw(JSON)) or "PD0." without compression. */

// never moved: sign-in data, the import backup, and site caches (the summaries list, "new file" marks, anything huge)
const SKIP = /auth|token|session|password|pocketbase|cache|^pdx_backup_import$|^jamid_summaries_data$|^pd_seen_files$/i;
const BIG = 900000;   // per saved item: «أن تكون صيدلياً» keeps big text lists (fix 2026-11-20, was 60000)
export const BACKUP = 'pdx_backup_import';
export const skip = (k) => SKIP.test(k);

const b64 = (bytes) => { let s = ''; bytes.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = (s) => { const t = atob(s.replace(/-/g, '+').replace(/_/g, '/')); const a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; };
const pipe = async (bytes, Stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw'))).arrayBuffer());

export function snapshot() {
  const o = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); const v = k && localStorage.getItem(k);
      if (k && !SKIP.test(k) && v != null && v.length < BIG) o[k] = v;
    }
  } catch (e) { /* storage blocked */ }
  return o;
}
export async function encode(o) {
  const raw = new TextEncoder().encode(JSON.stringify(o));
  if (typeof CompressionStream !== 'undefined') { try { return 'PD1.' + b64(await pipe(raw, CompressionStream)); } catch (e) { /* fall back below */ } }
  return 'PD0.' + b64(raw);
}
export async function decode(code) {
  const c = (code || '').replace(/\s+/g, '');
  const m = /^PD([01])\.([A-Za-z0-9_-]+)$/.exec(c);
  if (!m) throw new Error('bad');
  let bytes = unb64(m[2]);
  if (m[1] === '1') bytes = typeof DecompressionStream !== 'undefined' ? await pipe(bytes, DecompressionStream) : (await import('fflate')).inflateSync(bytes);   // fflate loads only on old iPhones (iOS < 16.4)   // same raw deflate, opened by fflate on old iPhones
  const o = JSON.parse(new TextDecoder().decode(bytes));
  if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('bad');
  return o;
}

// 6 letters/digits typed by hand (spaces and dashes are fine)
export const shortCode = (s) => { const c = (s || '').toUpperCase().replace(/[\s-]/g, ''); return /^[A-Z0-9]{6}$/.test(c) ? c : null; };
const TRANSFER_URL = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
const fail = (message, status = 0) => Object.assign(new Error(message), { status });
async function post(path, body) {
  if (!TRANSFER_URL) throw fail('net');
  let r;
  try {
    r = await fetch(TRANSFER_URL + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch (e) { throw fail('net'); }
  let j = null;
  try { j = await r.json(); } catch (e) { /* not JSON */ }
  if (!r.ok) throw fail((j && j.error) || 'net', r.status);
  return j || {};
}
export async function makeShort(long) {
  const r = await post('/transfer', { data: long });
  return r.code;
}
export async function redeemShort(code) {
  try { const r = await post('/transfer/redeem', { code }); return r.data; } catch (e) {
    throw new Error(e.status === 404 ? 'gone' : 'net');
  }
}

/* Applying a code (fix 2026-11-23). The undo backup used to be one more localStorage item, but localStorage holds
   only ~5 MB per site: big progress (backup + new progress side by side) went over it and the import failed.
   The backup now lives in IndexedDB (much more room); an old localStorage backup is still read and then removed. */
const IDB = 'pd_transfer', STORE = 'kv';
function idb(mode, fn) {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('idb')); return; }
    const req = indexedDB.open(IDB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      let r;
      try {
        const tx = db.transaction(STORE, mode);
        r = fn(tx.objectStore(STORE));
        tx.oncomplete = () => { db.close(); resolve(r && r.result); };
        tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
      } catch (e) { db.close(); reject(e); }
    };
  });
}
export async function readBackup() {
  try { const v = await idb('readonly', (s) => s.get(BACKUP)); if (v && typeof v === 'object') return v; } catch (e) { /* no IndexedDB */ }
  try { const s = localStorage.getItem(BACKUP); return s ? JSON.parse(s) : null; } catch (e) { return null; }
}
async function saveBackup(o) {
  try {
    await idb('readwrite', (s) => s.put(o, BACKUP));
    try { localStorage.removeItem(BACKUP); } catch (e) { /* storage blocked */ }   // an old backup here only takes space
    return true;
  } catch (e) { /* no IndexedDB: try the old place */ }
  try { localStorage.setItem(BACKUP, JSON.stringify(o)); return true; } catch (e) { return false; }
}
async function dropBackup() {
  try { await idb('readwrite', (s) => s.delete(BACKUP)); } catch (e) { /* no IndexedDB */ }
  try { localStorage.removeItem(BACKUP); } catch (e) { /* storage blocked */ }
}
// replace one item: if the new value does not fit next to the old one, free the old one first
const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { localStorage.removeItem(k); localStorage.setItem(k, v); } };
function restore(old) {
  Object.keys(snapshot()).forEach((k) => { if (!(k in old)) localStorage.removeItem(k); });
  Object.keys(old).forEach((k) => put(k, old[k]));
}
// throws Error('full') when this device has no room; then everything is put back as it was
export async function applyProgress(incoming) {
  const before = snapshot();
  const saved = await saveBackup(before);   // no backup (very rare) = no undo button; the user was already warned
  try {
    Object.keys(incoming).forEach((k) => { if (!skip(k) && typeof incoming[k] === 'string') put(k, incoming[k]); });
  } catch (e) {
    try { restore(before); } catch (e2) { /* nothing more to do */ }
    if (saved) await dropBackup();
    throw new Error('full');
  }
}
/* «دواء اليوم»: a code keeps the days answered on this device too, so moving between two devices never shortens the streak
   (the same day on both: the code's answer) */
export function keepMyDays(incoming) {
  const k = 'pd_daily_drug', read = (v) => { try { return JSON.parse(v) || {}; } catch { return {}; } };
  if (typeof incoming[k] !== 'string') return incoming;
  const a = read(localStorage.getItem(k)), b = read(incoming[k]);
  return { ...incoming, [k]: JSON.stringify({ d: { ...a.d, ...b.d }, p: { ...a.p, ...b.p } }) };
}
export async function undoProgress() {
  const old = await readBackup();
  if (!old) return false;
  restore(old);
  await dropBackup();
  return true;
}

// a few lines that say whose progress this is
export function summary(o, g) {
  const j = (k) => { try { return JSON.parse(o[k]); } catch (e) { return null; } };
  const out = [];
  const pdg = j('pdg_stats'); if (pdg && pdg.xp) out.push(g.pdg(pdg.xp));
  const mega = j('mega_duck_save_v1'); if (mega) out.push(g.mega(Array.isArray(mega.unlockedStages) ? mega.unlockedStages.length : 1, mega.coins || 0));
  const ot = j('ownedTexts'), clicks = parseInt(o.totalClicks || '0', 10), texts = Array.isArray(ot) ? new Set(ot.map((x) => (x && typeof x === 'object' ? (x.id ?? x.text ?? JSON.stringify(x)) : x))).size : (ot && typeof ot === 'object' ? Object.keys(ot).length : 0); if (clicks || texts) out.push(g.fun(clicks, texts));
  const rush = j('pd_rush'); if (rush && (rush.day > 1 || rush.w)) out.push(g.rush(rush.day || 1, rush.w || 0));
  const dod = j('pd_dod_stats'); if (dod && dod.played) out.push(g.dod(dod.played));
  const ddi = j('pd_ddi'); if (ddi && ddi.best) out.push(g.ddi(ddi.best));
  return out;
}
