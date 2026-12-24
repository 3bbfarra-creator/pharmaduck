// What Quack uses of the free models, and who goes first when little is left (owner, 2026-12-23: «الاستهلاك قبل النشر»).
// env.U belongs to one request: { kind, risk, m: models asked, s: strong ones of them }. duck() makes it, take() reads it before every
// model, saveUse() writes it down once at the end, in duck_use (`day` is UTC's, a Google model's is Pacific's):
//   #q:<kind> requests of students · #m:<kind> models asked for them · #k:<how> answered with no model (word, mean, tap)
//   #s strong models asked for a question · #ok answers a strong model wrote and another read
//   !x:<model> when it ran out (minutes since 1970) · !n:<model> how many it had answered by then · !dev:, !night: their own share
import { riskyOf } from './duckTrust.js';
import { accountOf } from './account.js';
import { devOf } from './tweaks.js';

export const LATE = new Set(['prop', 'paper', 'deck', 'exam', 'card']);   // what can wait: proposals, papers, decks, exams and the other cards
export const STRONG_IDS = ['gemini2', 'gemini36', 'gemini3p', 'hydrogen', 'helium', 'groq2', 'openrouter', 'openrouter2', 'zai'];
// how much of a model's day each may reach. The last quarter is for doses, pregnancy, allergy and the like; what can wait stops at half
const PART = { risk: 1, now: 0.75, late: 0.5, night: 0.2 };
const CARD_MODE = { deck: 'deck', deckfill: 'deck', exam: 'exam', ptitle: 'prop', pwrite: 'prop', calcx: 'ask' };
export function kindOf(path, b, json) {
  const mode = (b && b.mode) || '';
  if (path === '/duck/eval' || path === '/duck/rtest' || path === '/duck/check' || (b && b.exam)) return 'dev';
  if (/^\/duck\/p(find|get|check)$/.test(path)) return 'prop';
  if (path === '/duck/see') return 'pic';
  if (path === '/duck/route' || path === '/duck/mem') return 'route';
  if (path === '/duck/verify') return 'ask';
  if (path !== '/duck/ask') return '';
  return CARD_MODE[mode] || (mode === 'report' && b.size ? 'paper' : json(mode) ? 'card' : 'ask');
}
export const withUse = (env, path, body, json) => {
  const kind = kindOf(path, body, json);
  return Object.assign(Object.create(env), { U: { kind, risk: ['ask', 'route'].includes(kind) && riskyOf('', String((body && body.q) || '')), m: 0, s: 0 } });
};

// one more for `who` when it is under `max`; what is refused is not counted, or it would eat the share kept for the risky ones
async function up(env, who, day, max) {
  if (max < 1) return 0;
  const r = await env.DB.prepare('INSERT INTO duck_use (who, day, n) VALUES (?, ?, 1) ON CONFLICT (who, day) DO UPDATE SET n = n + 1 WHERE n < ? RETURNING n').bind(who, day, max).first();
  return r && r.n <= max ? r.n : 0;
}
// what a model really gave before it said «that is all», the most of the last week: our cap may be more than the provider gives
let real = null, realDay = '';
async function realOf(env, id) {
  const day = new Date().toISOString().slice(0, 10);
  if (realDay !== day) {
    realDay = day; real = new Map();
    try {
      const r = await env.DB.prepare("SELECT who, MAX(n) AS n FROM duck_use WHERE who >= '!n:' AND who < '!n;' AND day >= ? GROUP BY who").bind(new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10)).all();
      (r.results || []).forEach((x) => real.set(x.who.slice(3), x.n));
    } catch (e) { /* the caps */ }
  }
  return real.get(id) || 0;
}
const ran = (env, id, day) => env.DB.prepare('INSERT OR IGNORE INTO duck_use (who, day, n) VALUES (?, ?, ?)').bind('!x:' + id, day, Math.floor(Date.now() / 60000));
// may this request ask this model? Counted when it may
export async function take(env, m, day, cap0) {
  if (env.DRAIN && env.DRAIN.has(m.id)) { await env.DB.prepare('SELECT n FROM duck_use WHERE who = ? AND day = ?').bind('*' + m.id, day).first(); return false; }   // TEMPORARY: as if its day were over
  const u = env.U || {}, cap = Math.floor(cap0 * (+env.DUCK_SHARE || 1)), night = !!env.NIGHT, dev = u.kind === 'dev';
  const own = night ? PART.night : dev ? +env.DUCK_DEV_SHARE || 1 : 1;
  if (own < 1 && !(await up(env, (night ? '!night:' : '!dev:') + m.id, day, Math.max(1, Math.floor(cap * own))))) return false;
  let top = cap;
  if (night) top = cap * (env.SHARE || 0.8);
  else if (!u.risk) { const r = await realOf(env, m.id); top = (r >= cap * 0.3 ? Math.min(cap, r) : cap) * (LATE.has(u.kind) ? PART.late : PART.now); }
  const n = await up(env, '*' + m.id, day, Math.max(1, Math.floor(top)));
  if (!n) return false;
  if (n === cap) await ran(env, m.id, day).run();
  u.m++;
  if (STRONG_IDS.includes(m.id)) u.s++;
  return true;
}
// the provider says the day is over: when, after how many, and nobody asks it again today
export async function out(env, id, day, quota) {
  const put = env.DB.prepare('INSERT OR REPLACE INTO duck_use (who, day, n) VALUES (?, ?, ?)').bind('*' + id, day, 1e6);
  if (!quota) { await put.run(); return; }
  await env.DB.batch([ran(env, id, day), env.DB.prepare("INSERT OR IGNORE INTO duck_use (who, day, n) SELECT '!n:' || substr(who, 2), day, n FROM duck_use WHERE who = ? AND day = ? AND n < 1000000").bind('*' + id, day), put]);
}
export async function saveUse(env, r, now) {
  const u = env.U, j = (r && r[1]) || {}, add = {};
  if (!u || !u.kind) return;
  const ok = r && r[0] === 200;
  if (ok) add['#q:' + (u.how ? 'ask' : u.kind)] = 1;   // a message answered in the router's place is a question
  if (u.m) add['#m:' + u.kind] = u.m;
  if (u.how) add['#k:' + u.how] = 1;
  if (u.kind === 'ask') { if (u.s) add['#s'] = u.s; if (ok && !j.cached && STRONG_IDS.includes(j.by) && j.chk && j.chk.ver) add['#ok'] = 1; }
  const l = Object.entries(add);
  if (!l.length) return;
  const day = new Date(now).toISOString().slice(0, 10);
  try { await env.DB.batch(l.map(([k, n]) => env.DB.prepare('INSERT INTO duck_use (who, day, n) VALUES (?, ?, ?) ON CONFLICT (who, day) DO UPDATE SET n = n + excluded.n').bind(k, day, n))); } catch (e) { /* the count is not worth an answer */ }
}

/* ---------- who may use Quack: developers, the first accounts to come, or everyone ---------- */
let open = null, openAt = 0;
const seat = new Map();   // token → until: let in a few minutes ago
async function setting(env) {
  if (open && Date.now() - openAt < 30000) return open;
  let v = null;
  try { const r = await env.DB.prepare("SELECT v FROM duck_open WHERE k = '!'").first(); v = r && r.v ? JSON.parse(r.v) : null; } catch (e) { /* no table yet */ }
  open = v || { to: env.DUCK_OPEN || 'dev', n: 0 }; openAt = Date.now();
  return open;
}
export async function mayUse(env, token, now) {
  const s = await setting(env);
  if (s.to === 'all') return true;
  if (!token) return false;
  if ((seat.get(token) || 0) > now) return true;
  let ok = false;
  try {
    if (await devOf(env, token, now)) ok = true;
    else if (s.to === 'some') {
      const a = await accountOf(env, token, now);
      // the first `n` accounts that come get a seat and keep it
      if (a) {
        await env.DB.prepare("INSERT OR IGNORE INTO duck_open (k, v) SELECT ?, ? WHERE (SELECT COUNT(*) FROM duck_open WHERE k >= 'a:' AND k < 'a;') < ?").bind('a:' + a.id, String(now), s.n).run();
        ok = !!(await env.DB.prepare('SELECT v FROM duck_open WHERE k = ?').bind('a:' + a.id).first());
      }
    }
  } catch (e) { ok = false; }
  if (ok) seat.set(token, now + 300000);
  return ok;
}
export async function openTo(env, to, n) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_open (k TEXT PRIMARY KEY, v TEXT NOT NULL)').run();
  await env.DB.prepare("INSERT OR REPLACE INTO duck_open (k, v) VALUES ('!', ?)").bind(JSON.stringify({ to, n })).run();
  open = { to, n }; openAt = Date.now(); seat.clear();
}

/* ---------- «استهلاك Quack» on /dev ---------- */
export async function usage(env, now, models, secs) {
  const day = new Date(now).toISOString().slice(0, 10), from = new Date(now - 6 * 864e5).toISOString().slice(0, 10);
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a).all().then((r) => r.results || [], () => []);
  const [a, b, rd, seats] = await Promise.all([
    q("SELECT who, day, n FROM duck_use WHERE who >= '!' AND who < '$' AND day >= ?", from), q("SELECT who, day, n FROM duck_use WHERE who >= '*' AND who < '+' AND day >= ?", from),
    q("SELECT SUM(k >= 'sec:' AND k < 'sec;') AS secs, SUM(v IS NOT NULL) AS qs FROM duck_ready WHERE 1 = ?", 1), q("SELECT COUNT(*) AS n FROM duck_open WHERE k >= 'a:' AND k < ?", 'a;')]);
  const real = {};
  a.filter((x) => x.who.startsWith('!n:')).forEach((x) => { const id = x.who.slice(3); real[id] = Math.max(real[id] || 0, x.n); });
  const sum = (k) => a.reduce((s, x) => s + (x.who === k ? x.n : 0), 0), days = models.map((m) => ({ ...m, strong: STRONG_IDS.includes(m.id), real: real[m.id] || 0 }));
  // strong models' day over how many of them one reviewed answer took this week
  const day1 = days.filter((m) => m.strong).reduce((s, m) => s + (m.real ? Math.min(m.real, m.cap) : m.cap), 0), ok = sum('#ok'), per = ok ? sum('#s') / ok : 0;
  return { day, rows: [...a.filter((x) => !x.who.startsWith('!r')), ...b], models: days, strong: { day: day1, ok, per, n: per ? Math.floor(day1 / per) : 0 },
    ready: { all: secs, done: +((rd[0] || {}).secs || 0), qs: +((rd[0] || {}).qs || 0) }, open: { ...(await setting(env)), seats: +((seats[0] || {}).n || 0) } };
}
