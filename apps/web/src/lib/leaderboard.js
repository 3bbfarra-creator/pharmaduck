/* Leaderboard (2026-11-26): Mega Duck and «أن تكون صيدلياً», this week and all time.
   The scores live on each device (localStorage), so the device sends what it has to the same Cloudflare Worker as the
   short transfer codes (workers/transfer, routes /lb/submit and /lb/top). It sends absolute values, so a device that
   played offline is counted the next time it is online, and the first visit after this update sends the progress the
   student already had. Nothing is sent for a device that never played either game.
   Storage keys read here belong to the games and are only read. The one new key is pdx_lb_id (a random device id). */
import { getCollectionStats, TEXT_DATABASE } from '@/services/inventoryService.js';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
export const leaderboardReady = !!URL_BASE;

const RARITY_RANK = ['Common', 'Uncommon', 'Rare', 'Unique', 'Epic', 'Legendary', 'Impossible'];
const read = (k, fallback) => { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } };
const readRaw = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };

export function deviceId() {
  try {
    let id = localStorage.getItem('pdx_lb_id');
    if (!id || !/^[a-z0-9]{16,40}$/.test(id)) {
      const a = crypto.getRandomValues(new Uint8Array(12));
      id = Array.from(a, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 24);
      localStorage.setItem('pdx_lb_id', id);
    }
    return id;
  } catch { return ''; }
}

/* What a save from before `lbStage` counts (useGameSave.js takes it once, then clearStage() goes on from there).
   `code`: a code opened stages in this save. Such a player keeps the stage the board already gave him (it counted to 20). */
export function megaPast(save) {
  const unlocked = save.unlockedStages || [];
  const fw = save.farthestWave || {};
  const bosses = (save.codexUnlocked && save.codexUnlocked.bosses) || [];
  // stages 1–20 have 10 waves, 21–70 have 7 (stageWaves() in gameData.js, not imported: it is not in the first download)
  const open = (s) => unlocked.includes(s + 1), done = (s) => (fw[s] || 0) >= (s > 20 ? 7 : 10);
  let code = (save.cheatCodesUsed || []).includes('GIVEMEALL7772');
  for (let s = 20; s < 70; s++) if (open(s) && !done(s)) code = true;   // the next stage is open, this one was never finished
  let stage = 0;
  for (let s = 1; s <= (code ? 20 : 70); s++) {
    if (done(s) && (open(s) || ((s === 20 || s === 70) && bosses.includes('b' + s)))) stage = s;
  }
  return { stage, code };
}

// Mega Duck points = monsters defeated + 1000 for each stage really cleared (boss beaten, not opened by a code)
export function megaStats(save) {
  if (!save || typeof save !== 'object') return null;
  const kills = Object.values(save.monsterKills || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  const stage = save.lbStage ?? megaPast(save).stage;
  return { score: kills + stage * 1000, stage, kills, charId: save.equippedCharacter || '' };
}

export function pharmacistStats() {
  const owned = read('ownedTexts', []);
  const texts = getCollectionStats(Array.isArray(owned) ? owned : []).owned;
  const clicks = parseInt(readRaw('totalClicks') || '0', 10) || 0;
  const ach = (read('unlocked_achievements', []) || []).length;
  let best = -1;
  for (const o of Array.isArray(owned) ? owned : []) {
    const r = RARITY_RANK.indexOf(o && o.rarity);
    if (r > best) best = r;
  }
  const rare = best >= 0 ? (TEXT_DATABASE[RARITY_RANK[best]] || {}).label || '' : '';
  // texts collected this week (2026-12-01): a text counts if its first copy here is from this week (Saturday 00:00
  // Palestine time, the same week as the worker), so starting the texts over doesn't hide the new ones
  const WEEK = 7 * 24 * 3600e3, SHIFT = 2 * 3600e3 - 2 * 24 * 3600e3;
  const twk = Math.floor((Date.now() + SHIFT) / WEEK), start = twk * WEEK - SHIFT;
  const first = new Map();
  for (const o of Array.isArray(owned) ? owned : []) {
    if (!o || typeof o.text !== 'string') continue;
    const at = Number(o.timestamp) || 0;
    if (!first.has(o.text) || at < first.get(o.text)) first.set(o.text, at);
  }
  const fresh = (Array.isArray(owned) ? owned : []).filter((o) => o && first.get(o.text) >= start);
  const tw = fresh.length ? getCollectionStats(fresh).owned : 0;
  return { texts, clicks, ach, rare, tw, twk };
}

// an account's own photo (avatar "img:<pid>", 2026-11-30) is served by the worker
export const photoUrl = (avatar) => (URL_BASE && typeof avatar === 'string' && avatar.startsWith('img:') ? `${URL_BASE}/acct/pic/${encodeURIComponent(avatar.slice(4))}` : '');

/* «إخفاء تقدمي» (2026-12-05, owner): this device's choice, sent with every submit; the server keeps the scores but
   leaves a hidden student off the board (workers/transfer/src/leaderboard.js). Key pdx_lb_hide = '1'. */
export const lbHidden = () => readRaw('pdx_lb_hide') === '1';
export function setLbHidden(on) { try { if (on) localStorage.setItem('pdx_lb_hide', '1'); else localStorage.removeItem('pdx_lb_hide'); } catch { /* private mode */ } }

// signed in to «حسابي» (src/lib/account.js): the board shows the account's name and picture, one row per account
const authToken = () => { try { return (JSON.parse(localStorage.getItem('pd_auth_session') || 'null') || {}).token || ''; } catch { return ''; } };

let lastSent = 0;
export async function submitScores(charLabel, force = false) {
  if (!URL_BASE) return;
  const now = Date.now();
  if (now - lastSent < 20000 && !force) return;   // the server also ignores repeats within 15 s (scores; names update anyway)
  const md = megaStats(read('mega_duck_save_v1', null));
  const ph = pharmacistStats();
  // «الصيدلية مزحومة» (2026-12-06): for «لوحة الأدمن» only; public/games/rush.js saves pd_rush, its notebook pd_rush_x
  const rs = read('pd_rush', null), rx = read('pd_rush_x', null);
  const rush = rs && (rs.day > 1 || rs.w) ? { day: rs.day || 1, w: rs.w || 0, best: rs.best || 0, notes: rx && Array.isArray(rx.notes) ? rx.notes.length : 0,
    name: String((rs.look && (rs.look.name || rs.look.sign)) || '').slice(0, 40) } : undefined;
  // «مستشفى البطة» (2026-12-08): for «لوحة الأدمن» only; public/games/hospital.js saves pd_hosp
  const hs = read('pd_hosp', null);
  const hosp = hs && (hs.n || hs.rep) ? { stars: hs.stars || 0, rep: hs.rep || 0, n: hs.n || 0, er: hs.erBest || 0,
    dx: hs.dx && typeof hs.dx === 'object' ? Object.values(hs.dx).filter((v) => v === 1).length : 0 } : undefined;
  if ((!md || (!md.score && !md.stage)) && !ph.texts && !ph.clicks && !rush && !hosp) return;   // never played: stay off the board
  const id = deviceId();
  if (!id) return;
  lastSent = now;
  const token = authToken();
  const body = {
    id, name: readRaw('pdx_name').trim(), gender: readRaw('pdx_gender'), token: token || undefined, hide: lbHidden(),
    md: md ? { score: md.score, stage: md.stage, char: charLabel ? charLabel(md.charId) : md.charId } : {},
    ph, rush, hosp,
  };
  try {
    await fetch(`${URL_BASE}/lb/submit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true });
  } catch { /* offline: the next visit sends it */ }
}

// offset (2026-12-03): «اعرض أكثر» asks for the next 20 (0, 20, 40 …)
export async function fetchBoard(board, period, offset = 0) {
  if (!URL_BASE) throw new Error('off');
  const r = await fetch(`${URL_BASE}/lb/top`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ board, period, offset: offset || undefined, id: deviceId(), token: authToken() || undefined }) });
  if (!r.ok) throw new Error('lb ' + r.status);
  return r.json();
}

/* Site visits for «لوحة الأدمن» (2026-12-06, owner): one hit per browser session, with this device's random id
   (workers/transfer/src/visits.js). Nothing else is sent. */
function countVisit() {
  try { if (sessionStorage.getItem('pd_visit_session')) return; sessionStorage.setItem('pd_visit_session', '1'); } catch { return; }
  const id = deviceId();
  if (!id) return;
  fetch(`${URL_BASE}/v/hit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }), keepalive: true }).catch(() => {});
}

/* App start: send what this device has (once a few seconds after load, then when the app goes to the background).
   The character label needs the Mega Duck data, which is loaded only then (it is not in the first download). */
export function startLeaderboardSync() {
  if (!URL_BASE || typeof window === 'undefined' || window.__pdLb) return;
  window.__pdLb = true;
  const send = (force) => {
    if (!navigator.onLine) return;
    force = force === true;
    import('@/pages/game/data/gameData.js')
      .then((m) => submitScores((id) => { const c = m.getCharacter(id); return c ? `${c.emoji} ${c.name}` : ''; }, force))
      .catch(() => submitScores(undefined, force));
  };
  setTimeout(send, 6000);
  setTimeout(countVisit, 2500);
  document.addEventListener('visibilitychange', () => { if (document.hidden) send(); });
  window.addEventListener('pd:lb-send', () => send());   // a game just saved new progress
  window.addEventListener('pd:lb-name', () => send(true));   // signed in, or a new account picture: show it now
}

// Mega Duck difficulty (2026-12-19): one line per finished stage, counts only (worker src/megastats.js, page /dev/megaduck).
export function sendMegaRun({ stage, wave, won }) {
  if (!URL_BASE || !(stage > 0)) return;
  const id = deviceId();
  if (!id) return;
  try {
    fetch(URL_BASE + '/md/run', { method: 'POST', headers: { 'content-type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ id, stage, wave: wave || 0, won: !!won }) }).catch(() => {});
  } catch { /* offline: this run simply isn't counted */ }
}
