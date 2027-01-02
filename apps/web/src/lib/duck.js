/* «اسأل البطة» (2026-12-20): searches the site's «شرح» (/duck/search.json, made by tools/build-duck-index.mjs) for a
   student's question and sends the ids of the best sections with it to the worker (workers/transfer/src/duck.js), which
   reads those sections from the site's files and has the AI answer from them only. BM25 over Arabic + English words:
   Arabic is folded (no tashkeel, أإآ→ا، ة→ه، ى→ي, «ال» and a leading و/ب/ل/ف dropped) so «المستقبلات» finds «مستقبلات»;
   English is lower-cased and loses a plural s (the same as workers/transfer/src/duckText.js: keep them alike). A section of
   the challenge the student is on counts a little more. Uploaded challenges come from the worker's /duck/extra (ids
   'u:<slug>:<n>'); the Drive library is searched by the worker itself. */
import { kiloModel, kiloWrite } from './duckKilo.js';
import { deviceId } from '@/lib/leaderboard';
import { currentAccount } from '@/lib/account';
import { heard } from '@/lib/utils';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
export const duckAvailable = !!URL_BASE;

const STOP = new Set(('شو ما هو هي هاد هاي هدا هذا هذه في من على عن الى إلى او أو و ثم لما ليش كيف وين ايش إيش يعني بين مع كل بس اذا إذا ' +
  'لو انو إنو انه إنه شي اشي كان بيكون بدي صح غلط خطا صحيح العبارات التاليه اختر الجواب ' +
  'the a an of in on to and or is are was what why how which does do for with by vs between true false correct incorrect following all none above except statement choose answer').split(' ').map(fold));

function fold(w) {
  w = w.replace(/[\u064B-\u0652\u0640]/g, '');
  const aa = /^آ/.test(w);   // «آلية» starts with آ, not with the article «ال»
  w = w.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  if (/[\u0600-\u06FF]/.test(w) && !aa) {
    if (w.length > 4 && /^[وبلفك]ال/.test(w)) w = w.slice(3);
    else if (w.length > 3 && w.startsWith('ال')) w = w.slice(2);
    if (w.length > 4 && /(ات|ين|ون)$/.test(w)) w = w.slice(0, -2);
  } else {
    w = w.toLowerCase();
    if (w.length > 4 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  }
  return w;
}
// «β-blockers» and «beta blockers» are the same words; a lone letter is dropped below, so the notes on them were never found.
// Here only: the worker's copy also makes the library's stored index, which a change would have to load again whole
const GREEK = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', κ: 'kappa' };
// one drug under two names, or in Arabic letters: a deck on «paracetamol toxicity» never met the notes on it, which say acetaminophen
const NAMES1 = [['paracetamol', 'acetaminophen|\\p{L}{0,3}(?:باراسيتامول|بنادول)'], ['norepinephrine', 'noradrenaline'], ['epinephrine', 'adrenaline'], ['salbutamol', 'albuterol'], ['furosemide', 'frusemide'], ['rifampicin', 'rifampin'], ['meperidine', 'pethidine'], ['cyclosporine', 'c[iy]closporine?'],
  ['isoproterenol', 'isoprenaline'], ['glyburide', 'glibenclamide'], ['levothyroxine', 'thyroxine'], ['torsemide', 'torasemide']].map(([k, re]) => [k, new RegExp(`(?<!\\p{L})(?:${re})(?!\\p{L})`, 'giu')]);
export const words = (s) => NAMES1.reduce((t, [k, re]) => t.replace(re, k), String(s || '')).replace(/[αβγδκ]/g, (c) => ` ${GREEK[c]} `).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(fold).filter((w) => w.length > 1 && !STOP.has(w));

let idx = null;
let loading = null, began = 0;
/* The sections' file is 1.6 MB, and every question waited for it with no limit: on a slow line «عم بشتغل عليه» stayed for minutes, and one
   download that stopped halfway held every later question until the page was opened again (owner's phone, 2027-01-01). Now it starts when
   the chat opens, behind everything else, and is dropped when nothing of it arrives for 15 s, so the next question starts it again. */
const QUIET_MS = 15000;
async function bigJson(url) {
  const c = new AbortController(), parts = []; let tm;
  const alive = () => { clearTimeout(tm); tm = setTimeout(() => c.abort(), QUIET_MS); };
  alive();
  try {
    const r = await fetch(url, { signal: c.signal, priority: 'low' });
    if (!r.ok || !r.body) throw new Error('index');
    for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); alive(); heard(); }
    return JSON.parse(await new Blob(parts).text());
  } finally { clearTimeout(tm); }
}
const within = (p, ms) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('late')), ms); })]).finally(() => clearTimeout(t)); };
async function load() {
  if (idx) return idx;
  if (!loading) {
    const extra = URL_BASE
      ? within(fetch(URL_BASE + '/duck/extra', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
        .then((r) => (r.ok ? r.json() : { docs: [] })).then((j) => (Array.isArray(j.docs) ? j.docs : [])), QUIET_MS).catch(() => [])
      : Promise.resolve([]);
    began = Date.now();
    loading = Promise.all([bigJson('/duck/search.json'), extra]).then(([base, more]) => {
      const docs = [...base, ...more];
      const df = new Map();
      const toks = docs.map((d) => {
        // title words count twice: a section named after the thing asked is usually the right one
        const t = [...words(`${d.h} ${d.en} ${d.c}`), ...words(`${d.h} ${d.en}`), ...words(d.t)];
        const tf = new Map();
        t.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1));
        tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1));
        return { tf, len: t.length };
      });
      const avg = toks.reduce((a, x) => a + x.len, 0) / Math.max(1, toks.length);
      idx = { docs, toks, df, avg };
      return idx;
    }).catch((e) => { loading = null; throw e; });
  }
  return loading;
}

export const warmNotes = () => { load().catch(() => {}); };   // the chat opened: here before the first question

export async function searchNotes(q, route = '', n = 4) {
  const { docs, toks, df, avg } = await load();
  const qs = Array.from(new Set(words(q)));
  if (!qs.length) return [];
  const N = docs.length, k1 = 1.2, b = 0.75;
  const here = route.split('?')[0];
  const scored = [];
  toks.forEach(({ tf, len }, i) => {
    let s = 0;
    for (const w of qs) {
      const f = tf.get(w);
      if (!f) continue;
      const idf = Math.log(1 + (N - df.get(w) + 0.5) / (df.get(w) + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * (len / avg)));
    }
    if (s > 0) {
      const r = docs[i].r;
      if (here && (here === r || here.startsWith(r + '/') || r.startsWith(here + '/'))) s *= 1.35;
      scored.push([s, i]);
    }
  });
  scored.sort((a, z) => z[0] - a[0]);
  const top = scored.length ? scored[0][0] : 0;
  return scored.filter(([s]) => s >= top * 0.35).slice(0, n).map(([, i]) => docs[i]);
}

// a wide topic («β-lactam antibiotics», «anticoagulants»): sections of every chapter that covers it, not the nearest few, which came all from one
// (owner, 2026-12-27). The words its best sections share (its drugs) find the chapters that go by them; then each chapter gives one section a turn
const PLAIN = /^(?:drugs?|antibiotics?|agents?|therapy|treatment|patients?|disease|effects?|used|with|from|into|that|this|also|other|more|than|dose|acute|chronic|high|after|before|oral|classification|mechanism|general)$/;
export async function broad(topic, n = 12) {
  const { docs, toks, df, avg } = await load(), N = docs.length;
  const idf = (w) => Math.log(1 + (N - (df.get(w) || 0) + 0.5) / ((df.get(w) || 0) + 0.5));
  const score = (i, ws) => ws.reduce((a, w) => { const f = toks[i].tf.get(w); return f ? a + idf(w) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (toks[i].len / avg))) : a; }, 0);
  const all = Array.from(new Set(words(topic))), own = all.filter((w) => !PLAIN.test(w)), ws = own.length ? own : all;
  // the chapter that goes by its name («Antidiabetics» for diabetes), and the drug chapter it is in: whole, and first
  const stem = (w) => w.slice(0, Math.max(5, w.length - 2)), titled = (d) => d.c && ws.every((w) => words(`${d.c} ${d.ce}`).some((x) => (w.length > 5 ? x.includes(stem(w)) : x === w)));
  const home = docs.filter((d) => titled(d)), homes = new Set(home.map((d) => `${d.r}|${d.c}`));
  const near = [...docs.map((d, i) => [homes.has(`${d.r}|${d.c}`) ? 99 : 0, i]).filter(([x]) => x).slice(0, 8), ...docs.map((d, i) => [ws.filter((w) => toks[i].tf.has(w)).length >= Math.ceil(ws.length * 0.6) ? score(i, ws) : 0, i]).filter(([x]) => x > 0).sort((x, z) => z[0] - x[0]).slice(0, 12)].slice(0, 12);
  if (!near.length) return [];
  const sum = new Map();
  near.forEach(([, i]) => toks[i].tf.forEach((f, w) => { if (/^[a-z][a-z-]{4,}$/.test(w) && !PLAIN.test(w) && !ws.includes(w) && df.get(w) < N / 25) { const x = sum.get(w) || [0, 0]; sum.set(w, [x[0] + 1, x[1] + Math.min(f, 4) * idf(w)]); } }));
  const kin = Array.from(sum).filter(([, x]) => x[0] >= Math.min(3, Math.max(2, near.length / 3))).sort((a, z) => z[1][0] * z[1][1] - a[1][0] * a[1][1]).slice(0, 6).map(([w]) => w);
  const at = new Map();
  docs.forEach((d, i) => { const x = score(i, ws) + (d.c ? score(i, kin) * 0.5 : 0); if (x > 0) { const k = `${d.r}|${d.c}`; (at.get(k) || at.set(k, []).get(k)).push([x, d]); } });
  if (!at.size) return home.slice(0, n);
  const chs = Array.from(at.values()).map((l) => l.sort((a, z) => z[0] - a[0])).map((l) => [l.slice(0, 4).reduce((a, x) => a + x[0], 0) * (l[0][1].c ? 1 : 0.4), l]).sort((a, z) => z[0] - a[0]);
  const good = chs.filter(([x]) => x >= chs[0][0] * 0.3).slice(0, 6), out = home.slice(0, Math.ceil(n / 2));
  const rx = good.map(([, l]) => l[0][1]).find((d) => d.r === '/challenge');
  const turn = (r) => good.forEach(([, l]) => { if (l[r] && out.length < n && l[r][0] >= l[0][0] * 0.25 && !out.includes(l[r][1])) out.push(l[r][1]); });
  turn(0);
  if (rx && !home.some((d) => d.r === rx.r)) out.push(...docs.filter((d) => d.r === rx.r && d.c === rx.c && !out.includes(d)).slice(0, Math.max(0, n - out.length)));
  for (let r = 1; out.length < n && r < 6; r++) turn(r);
  return out;
}

// hist: the chat's earlier turns [{ q, a }]; a short follow-up («وليش؟») is searched together with the question before it
/* The student's own free Gemini key (owner, 2026-12-22; components/DuckKey.jsx): on this device only. «token» in its name keeps it out
   of «حسابي» and «نقل تقدمي» (SKIP in progressTransfer.js). The worker uses it for the request it comes with and stores nothing. */
const GKEY = 'pd_duck_gkey_token';
const WITH_KEY = /^\/duck\/(ask|see|use|verify|route|pfind|pget|review)$/;
const FOR_ACCT = /^\/duck\/(ask|see|review|route|mem|verify)$/;
export const myKey = () => { try { return localStorage.getItem(GKEY) || ''; } catch { return ''; } };
export const setKey = (k) => {
  try { if (k) localStorage.setItem(GKEY, k); else localStorage.removeItem(GKEY); } catch { /* storage blocked */ }
  // the meter: a new key's own count is asked for; without one it is the site's again, at once
  if (k) { if (use) put({ ...use, still: 1 }); loadUse(); } else if (use) put({ ...use, own: undefined, still: 1 });
};
/* Where the student's day stands, for the meter (components/DuckMeter.jsx): the worker's useOf(), which comes with every answer; null = not
   known, so no number is shown. still: it was only read again, nothing was asked just now. */
let use = null;
export const dayUse = () => use;
const put = (u, more = {}) => { use = u; window.dispatchEvent(new CustomEvent('pd:duck-use', { detail: more })); };
/* no account and no key: Quack asks for an account first (owner, 2026-12-29). The server decides, by its own limit for guests (`max`);
   before its answer comes he is taken for one */
export const isGuest = () => !(currentAccount() || {}).token && !myKey() && !(use && (use.free || use.max));
let reads = 0;
export async function loadUse() {
  const n = ++reads;
  try { await post('/duck/use', { id: deviceId(), token: (currentAccount() || {}).token || undefined }); } catch { if (n === reads) put(null); }
}
// 'ok' (and kept), 'bad', 'region', 'busy' or 'net'
export async function tryKey(k) {
  let s;
  try { s = (await post('/duck/key', { gkey: k, id: deviceId(), token: (currentAccount() || {}).token || undefined })).state; } catch (e) { s = e.code === 'net' ? 'net' : 'busy'; }
  if (s === 'ok') setKey(k);
  return s;
}
// an answer that comes as it is written (the worker's duckDraft.js): one JSON a line, { d } more words or { t } the text anew, and { s, r } last
async function readLive(r, onText, alive) {
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = '', text = '';
  for (;;) {
    const { done, value } = await rd.read();
    if (done) throw new Error('cut');
    alive(LIVE_MS); heard();
    buf += dec.decode(value, { stream: true });
    const ls = buf.split('\n'); buf = ls.pop();
    for (const l of ls) {
      const j = JSON.parse(l);
      if (j.s) return { ok: j.s < 400, j: j.r || {} };
      if (j.hb) continue;   // still at it (duckDraft.js)
      if (j.p) { if (onText.stage) onText.stage(j.p); continue; }   // where a long one is (a research)
      text = j.d ? text + j.d : j.t; onText(text);
    }
  }
}
/* No question waits for ever (2027-01-01). A live answer says every 8 s that the worker is still at it: 40 s with nothing is a line that died.
   The rest have the time their work takes, and a picture or a file the time to go up too (a slow line: about 15 KB a second). */
const LIVE_MS = 40000;
const waitFor = (path, body, raw) => (path === '/duck/ask' ? (body.live ? LIVE_MS : 150000) : path === '/duck/route' ? 30000 : 90000) + Math.min(120000, Math.round(raw.length / 15));
export async function post(path, body, onText = () => {}) {
  if (!URL_BASE) { const e = new Error('net'); e.code = 'net'; throw e; }
  if (use && FOR_ACCT.test(path) && !body.exam && isGuest()) { const e = new Error('guest'); e.code = 'guest'; throw e; }   // the server would say the same
  let r;
  const t0 = Date.now();
  const gkey = WITH_KEY.test(path) && !body.exam ? myKey() : '';
  const raw = JSON.stringify({ ...body, ...(gkey ? { gkey } : {}), ...(body.live ? { hb: 1 } : {}) }), ctl = new AbortController();
  let tm, late = false;
  const alive = (ms) => { clearTimeout(tm); tm = setTimeout(() => { late = true; ctl.abort(); }, ms); };
  const lost = () => { clearTimeout(tm); const e = new Error(late ? 'slow' : 'net'); e.code = late ? 'slow' : 'net'; return e; };
  alive(waitFor(path, body, raw));
  try { r = await fetch(URL_BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: raw, signal: ctl.signal }); heard(); }
  catch {
    // a line that broke at once (2 of 6 in his trial, 2026-12-30, each while a new version went up): asked once more before he is told to check his internet
    clearTimeout(tm);
    if (Date.now() - t0 < 3000 && !onText.again) { await new Promise((k) => { setTimeout(k, 1200); }); return post(path, body, Object.assign((x) => onText(x), { again: 1, stage: onText.stage })); }
    throw lost();
  }
  let j, ok = r.ok;
  if (/ndjson/.test(r.headers.get('Content-Type') || '')) {
    alive(LIVE_MS);
    try { ({ ok, j } = await readLive(r, onText, alive)); clearTimeout(tm); } catch { throw lost(); }
  } else {
    j = await r.json().catch(() => null); clearTimeout(tm);
    if (!j && late) throw lost();
    // Cloudflare's own error page in place of an answer (3 of 20 on 2026-12-24, never twice for the same question): asked once more
    if (!j && r.status >= 500 && !onText.again) return post(path, body, Object.assign((x) => onText(x), { again: 1, stage: onText.stage }));
    j = j || {};
  }
  if (j.own === 'bad') setKey('');   // Google refuses it now (deleted, or stopped)
  // not one asked before he signed in or linked a key: it is another count
  if (j.use && ((currentAccount() || {}).token || '') === (body.token || '') && (j.use.free || j.own === 'bad' || !!j.use.own === !!myKey())) {
    put(path === '/duck/use' ? { ...j.use, still: 1 } : j.use, { bad: j.own === 'bad', full: !ok && j.use.max > 0 && ['limit', 'guest', 'ownout'].includes(j.error) && j.use.used >= j.use.max });
  } else if (j.own === 'bad') put(use, { bad: true });   // the router's step says it too, with no count
  if (!ok) { const e = new Error(j.error || 'busy'); e.code = j.error || 'busy'; e.ran = j.ran; e.all = j.all; throw e; }
  return j;
}
/* «وقّف» (owner, 2026-12-27): the page stops waiting at once, and the worker, told which request (`rid`), gives the question back when it ends.
   nap() is a tool's rest between two tries, which a stop ends too. */
const going = new Map();
const stopErr = () => { const e = new Error('stopped'); e.code = 'stopped'; return e; };
const newRid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export const counted = (path, body, on) => new Promise((ok, no) => {
  const rid = newRid();
  going.set(rid, no);
  post(path, { ...body, rid }, on && Object.assign((x) => { if (going.has(rid)) on(x); }, { stage: (p) => { if (going.has(rid) && on.stage) on.stage(p); } }))
    .then(ok, (e) => { if (e.code === 'slow') post('/duck/stop', { id: deviceId(), rids: [rid] }).catch(() => {}); no(e); }).finally(() => going.delete(rid));
});
export const nap = (ms) => new Promise((ok, no) => { const k = 'nap' + newRid(); going.set(k, no); setTimeout(() => { going.delete(k); ok(); }, ms); });
export function stopAsk() {
  const rids = Array.from(going.keys()).filter((k) => !k.startsWith('nap'));
  going.forEach((no) => no(stopErr())); going.clear();
  if (rids.length) post('/duck/stop', { id: deviceId(), rids }).catch(() => {});
}
/* questions Quack answered at night (duckReady.js in the worker): offered while a student types, and their answer is free */
let ready = null;
export function readyQs() {
  if (!ready) ready = post('/duck/ready', {}).then((r) => (r.q || []).map((q, k) => ({ q, i: (r.i || [])[k], w: words(q) })), () => { ready = null; return []; });
  return ready;
}
// every word typed is in the question; the last one may be half written
export function matchReady(list, text, n = 3) {
  const ws = words(text);
  if (!ws.some((w) => w.length > 2) || text.length > 90) return [];
  return list.filter((x) => ws.every((w, k) => x.w.some((y) => y === w || (k === ws.length - 1 && y.startsWith(w))))).slice(0, n).map((x) => x.q);
}
// under an answer: prepared questions on the sections it stands on · at the start: some of the page's challenge he came from, else any
export const readyOn = (list, ids, not = []) => list.filter((x) => ids.includes(x.i) && !not.includes(x.q)).slice(0, 3).map((x) => x.q);
export async function readyStart(list, route = '') {
  const here = route.split('?')[0];
  let l = list;
  if (here && here !== '/') try { const { docs } = await load(), mine = list.filter((x) => docs[x.i] && docs[x.i].r === here); if (mine.length > 2) l = mine; } catch { /* any */ }
  return Array.from({ length: Math.min(3, l.length) }, (_, k) => l[Math.floor(((k + Math.random()) * l.length) / 3)].q);
}
/* may this visitor use Quack (the owner's switch on /dev/quack, workers/transfer/src/duckUse.js)? { open, to }: `to` is who it is open to (dev, some, all).
   Asked again after two minutes, so «إظهار للكل» and hiding him reach a page that is already open (owner, 2027-01-01) */
const OPEN_MS = 120000;
export async function duckDoor(ms = OPEN_MS) {
  const token = (currentAccount() || {}).token || '', k = 'pd_duck_open', me = token.slice(-8);
  const was = doorNow();
  if (was && Date.now() - was.at < ms) return was;
  const { open, to = 'dev' } = await post('/duck/open', { token: token || undefined }), v = { me, open: !!open, to, at: Date.now() };
  try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* asked again */ }
  return v;
}
// what was said last, of this account; null before the first answer
export function doorNow() { try { const v = JSON.parse(sessionStorage.getItem('pd_duck_open') || 'null'); return v && v.at && v.me === ((currentAccount() || {}).token || '').slice(-8) ? v : null; } catch { return null; } }
export const duckOpen = async () => (await duckDoor()).open;
// what a student's picture says: { text, fig } (the worker's /duck/see)
export const seePic = (img, exam) => post('/duck/see', { img, exam, id: deviceId(), token: (currentAccount() || {}).token || undefined });

export const withNo = (a, no) => (!no || new RegExp(`^[\\s*]*${no}[.)]\\s`).test(a) ? a : `${no}. ${a.trim().replace(/^(\s*)\d{1,3}[.)]\s/gm, '$1- ')}`);
// an answer's numbered blocks by their numbers, with the check of each line (chk.lines) kept beside its line
export function inOrder(r) {
  const ks = (r.chk && r.chk.lines) || [], bs = [{ n: 0, l: [] }];
  r.a.split('\n').forEach((t, i) => { const m = t.match(/^[\s*]*(\d{1,3})[.)]\s/); if (m) bs.push({ n: +m[1], l: [] }); bs[bs.length - 1].l.push([t, ks[i] || '']); });
  const l = bs.sort((a, b) => a.n - b.n).flatMap((b) => b.l);
  r.a = l.map((x) => x[0]).join('\n');
  if (r.chk) r.chk.lines = l.map((x) => x[1]);
}

// opt.ids: these sections instead of a search (a chapter's step) · opt.mode: 'teach' | 'quiz' | 'deck' | 'deckfill'
// opt.find: a presentation's topic, for the worker's library search
// opt.img: a picture (data: URL) · opt.doc/docName/docCut: a file's text · opt.seen: what seePic read
// (searched together with the question, so a picture or a file finds its notes too)
// opt.mem: the chat's hidden memory · opt.parts/hard/check: what the router said of a question (duckRoute.js `find`, `hard`, `teach`) · opt.study: it found a study question
// opt.live(text): called with the answer so far while it is written; only what needs no review comes that way
// opt.mode 'talk': a reply from the conversation alone, nothing is searched
const NOTES_MS = 5000;
export async function askDuck(q, route, hist = [], opt = {}) {
  const talk = opt.mode === 'talk' || opt.mode === 'brief';   // nothing to search in the notes
  const h = hist.slice(-4).map((x) => ({ q: String(x.q).slice(0, 4000), a: String(x.a).slice(0, talk ? 4000 : 2500), p: x.p }));
  if (!URL_BASE) { const e = new Error('net'); e.code = 'net'; throw e; }
  let found = [];
  let pids;
  const extra = [opt.seen, opt.doc && opt.doc.slice(0, 1500)].filter(Boolean).join(' ');
  if (opt.ids) found = opt.ids.map((i) => ({ i }));
  else if (!talk) try {
    // «where is the explanation of emulsions on the site?»: the notes are searched for the subject alone, or «site» and «explanation» lead elsewhere (2026-12-31)
    const at = /(?:^|\s)(?:وين|فين|أين|اين|where)\s/i.test(q) && /موقع|شرح|فصل|site|chapter|explain|explanation/i.test(q) ? q.replace(/(?<!\p{L})(?:وين|فين|أين|اين|بلاقي|ألاقي|الاقي|موجود|شرح|فصل|درس|ال?موقع|بالموقع|بلاقيه|where|can|find|is|the|site|chapter|explanation|explained|of|on|in)(?!\p{L})/giu, ' ').trim() : '';
    const notes = load();
    await within(notes, Math.max(1500, NOTES_MS - (Date.now() - began)));   // not here yet: the question goes without them, and the worker finds its sections by meaning
    found = await searchNotes(at.length > 3 ? at : opt.mean ? (q.length > 80 ? q + ' ' : '') + opt.mean : extra ? q + ' ' + extra : q.length < 40 && h.length ? h[h.length - 1].q + ' ' + q : q, route, opt.mode ? 4 : 8);
    // the router's English search lines too; the worker keeps what really answers (duckMind.js). First of each, then second of each:
    // the first section of a line («severe shivering») came ninth after the whole question's eight, and was cut (2026-12-24)
    const ls = [found, ...(await Promise.all((opt.mode ? [] : opt.parts || []).map((x) => searchNotes(x, route, 4))))];
    if (opt.page) pids = ls.slice(1).map((l) => l.slice(0, 2).map((d) => d.i));   // a page: what was found for each of its questions
    found = Array.from({ length: 8 }, (_, k) => ls.map((l) => l[k])).flat().filter(Boolean);
    found = Array.from(new Map(found.map((d) => [d.i, d])).values()).slice(0, 16);
  } catch { /* no index: the duck still says it found nothing */ }
  const body = {
    q, ids: found.map((d) => d.i), route, id: deviceId(), h, mode: opt.mode || undefined, lang: opt.lang || undefined, form: opt.form || undefined, job: opt.job || undefined, redo: opt.redo || undefined, token: (currentAccount() || {}).token || undefined,
    pin: opt.ids ? 1 : undefined,   // chosen sections (a chapter's step, a tool): the worker adds no search by meaning
    fresh: opt.fresh || undefined, tap: opt.tap || undefined,   // «مش هاد قصدي»: no kept answer · a prepared question was tapped
    live: opt.live ? 1 : undefined, some: 1,   // a page: the questions solved ahead come first, and the rest are asked for here
    exam: opt.exam || undefined,   // «امتحن Quack» on /dev: developers only
    mem: opt.mem || undefined, pids, parts: opt.page ? undefined : opt.parts || undefined, hard: opt.hard || undefined, study: opt.study || undefined, check: opt.check || undefined, find: opt.find || undefined, look: opt.look || undefined, size: opt.size || undefined, how: opt.how || undefined, mean: opt.mean || undefined, img: opt.img || undefined, seen: opt.seen || undefined, doc: opt.doc || undefined, docName: opt.docName || undefined, docCut: opt.docCut || undefined,
    card: opt.card, qs: opt.qs, old: opt.old && opt.old.length ? opt.old : undefined,   // the patient's card (workers/transfer/src/duckCard.js); undefined: a tool that has no patient
  };
  // a research: its sources are gathered in a request of their own, then it is written (duckPaper.js in the worker)
  if (opt.mode === 'report' && opt.size) {
    const st = opt.stage || (() => {});
    st('src');
    const r = await counted('/duck/ask', { ...body, live: undefined, gather: 1 }); if (!r.more) return r;
    return counted('/duck/ask', { ...body, live: 1 }, Object.assign(() => {}, { stage: st }));
  }
  const km = opt.mode || opt.img || opt.doc || opt.seen || opt.page ? '' : kiloModel();   // the trial of duckKilo.js, on the test site only
  let r = await counted('/duck/ask', km ? { ...body, live: undefined, bw: 1 } : body, opt.live);
  if (r.need) {
    const w = await kiloWrite(r.need, km).catch((e) => ({ err: String(e.message || e) }));
    r = await counted('/duck/ask', w.a ? { ...body, live: undefined, bw: 1, wrote: w.a, model: km } : body, opt.live);
    if (r.a) r.a += `\n\n(${km}: ${w.a ? `${(w.ms / 1000).toFixed(1)} s` : w.err})`;
  }
  if (r.rest && !r.a) r = await counted('/duck/ask', { ...body, some: undefined }, opt.live);
  const add = async (b, no) => {   // no: the number of the one question asked for, which its answer does not carry
    const at = r.a, n = r.src.length, say = (a) => `${at}\n${withNo(a, no).replace(/\[(\d{1,2})\]/g, (_, k) => `[${+k + n}]`)}`;
    if (opt.live) opt.live(at);
    const x = await counted('/duck/ask', b, opt.live && ((t) => opt.live(say(t)))).catch(() => null);
    if (!x) { r.a += `\n${/[\u0600-\u06FF]/.test(q) ? 'باقي الأسئلة ما لحقت أجاوبها، ابعتها لحالها.' : 'I did not get to the rest of the questions: send them alone.'}`; r.next = 0; return; }
    const c = r.chk || {}, d = x.chk || {}, V = ['none', 'out', 'mixed', 'site'], lines = (k, a) => a.split('\n').map((_, i) => (k.lines || [])[i] || '');
    Object.assign(r, { a: say(x.a), src: [...r.src, ...(x.src || []).map((s) => ({ ...s, n: s.n + n }))], next: x.next, use: x.use || r.use, left: x.left === undefined ? r.left : x.left, chk: { ...c, ...d, v: c.v === d.v ? c.v : V.includes(c.v) && V.includes(d.v) ? 'mixed' : c.v === 'solved' ? d.v : c.v || d.v,
      lines: [...lines(c, at), ...lines(d, x.a)], nums: [...(c.nums || []), ...(d.nums || [])], ...(c.unrev || d.unrev ? { unrev: 1 } : {}), ...(c.dose || d.dose ? { dose: 1 } : {}) } });
  };
  // some of a page were solved ahead: the others are asked for now, and all of them end in the page's order
  let left = body;
  if (r.rest) {
    const { at, n: ns, q: text, in: where } = r.rest;
    left = { ...body, some: undefined, [where]: text, pids: pids && at.map((k) => pids[k] || []) };
    delete r.rest;
    await add(left, ns.length === 1 ? ns[0] : 0);
  }
  // more than ten questions come in batches (batchOf in the worker): the next ones are asked for here, and shown under the first as they come
  while (r.next) await add({ ...left, batch: r.next });
  if (left !== body) inOrder(r);
  return r;
}

/* «اشرحلي شابتر» (owner, 2026-12-20: «شرح شابتر معين بيطلبه الطالب»): a chapter is every section of the index with the
   same route and chapter title, in the file's order. chapterAsk() says whether a message asks for a whole chapter and
   which one: { pick: chapter } when it is clear, { list: [chapters] } to choose from, { subjects: [names] } when even the
   subject is unknown. The chat then teaches it in steps (stepsOf: one or two sections each), each step an ordinary
   /duck/ask with those sections' ids and mode 'teach' (or 'quiz' for «اختبرني»). */
const CHAP_RE = /(اشرح|إشرح|شرح|علمني|علّمني|درسني|درّسني|فهمني|فهّمني|ذاكر|راجع|explain|teach|walk me through|go through|revise)[\s\S]{0,40}(شابتر|شباتر|تشابتر|فصل|الفصل|محاضر[ةه]|lecture|chapter|\bch\b|\bch\.|unit|وحد[ةه])/i;
const ORD = { الاول: 1, الأول: 1, اول: 1, التاني: 2, الثاني: 2, التالت: 3, الثالث: 3, الرابع: 4, الخامس: 5, السادس: 6, السابع: 7, التامن: 8, الثامن: 8, التاسع: 9, العاشر: 10,
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10 };
const CHAP_STOP = new Set(['اشرح', 'اشرحلي', 'شرح', 'لخص', 'لخصلي', 'ملخص', 'علمني', 'درسني', 'فهمني', 'ذاكر', 'راجع', 'شابتر', 'شباتر', 'تشابتر', 'فصل', 'محاضره',
  'رقم', 'كامل', 'كله', 'كلها', 'مادة', 'ماده', 'امتحان', 'اختبار', 'اختبرني', 'تجريبي', 'كويز', 'بطاقات', 'فلاش', 'كاردز', 'جدول', 'مقارنه', 'مخطط', 'بوستر', 'مناقشه',
  'exam', 'quiz', 'test', 'mock', 'flashcards', 'cards', 'summary', 'table', 'poster', 'diagram', 'flowchart', 'explain', 'summarize', 'summarise', 'teach', 'me', 'chapter', 'ch', 'lecture', 'unit', 'whole', 'walk', 'through', 'go', 'revise',
  ...Object.keys(ORD)].map(fold));

export async function chapters() {
  const { docs } = await load();
  const out = [], at = new Map();
  docs.forEach((d) => {
    if (!d.c) return;
    const k = d.r + '|' + d.c;
    if (!at.has(k)) { at.set(k, out.length); out.push({ s: d.s, r: d.r, c: d.c, ce: d.ce || '', ids: [], hs: [], ls: [], en: [] }); }
    const ch = out[at.get(k)];
    ch.ids.push(d.i); ch.hs.push(d.h); ch.ls.push((d.t || '').length); if (d.en) ch.en.push(d.en);
  });
  return out;
}

// the words of a chapter that few others have («warfarin», «protamine»), not «contraindicated» and «adverse», which half of them do
export async function ownWords(ch) {
  const { docs } = await load(), by = new Map(), df = new Map();
  docs.forEach((d) => { if (!d.c) return; const k = d.r + '|' + d.c; if (!by.has(k)) by.set(k, new Set()); words(`${d.h} ${d.en || ''} ${d.t}`).forEach((w) => by.get(k).add(w)); });
  by.forEach((s) => s.forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  return new Set([...(by.get(ch.r + '|' + ch.c) || [])].filter((w) => /^[a-z]{4}/.test(w) && df.get(w) <= 6));
}

export async function chapterAsk(q, route = '') {
  if (!CHAP_RE.test(q)) return null;
  return findChapter(q, route);
}
// which chapter a message names (Quack's tools use it without the «explain» words; «لخص» is the summary tool now)
async function siteChapter(q, route = '') {
  const all = await chapters();
  const qw = new Set(words(q.replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x))));
  const subjects = Array.from(new Set(all.map((c) => c.s)));
  // the subject: named in the message (all its words), else the challenge the student came from
  const named = subjects.filter((s) => { const w = words(s); return w.length && w.every((x) => qw.has(x)); });
  const here = route.split('?')[0];
  const onRoute = all.filter((c) => here && here !== '/' && (here === c.r || here.startsWith(c.r + '/')));
  let pool = named.length ? all.filter((c) => named.includes(c.s)) : onRoute.length ? onRoute : all;
  const oneSubj = new Set(pool.map((c) => c.s)).size === 1;
  // «شابتر 3», «الفصل التالت», «chapter 2»
  const num = (() => {
    // «شابتر الفصل الثالث»: the first of them that is a number
    for (const m of q.replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).matchAll(/(?:شابتر|فصل|الفصل|محاضر[ةه]|chapter|ch\.?|lecture|unit)\s*(?:رقم\s*)?#?\s*(?=(\d{1,2}|[^\s\d]+))/gi)) { const n = /^\d+$/.test(m[1]) ? +m[1] : ORD[m[1].toLowerCase()] || 0; if (n) return n; }
    return 0;
  })();
  if (num && oneSubj && pool[num - 1] && (named.length || !Array.from(qw).some((w) => !CHAP_STOP.has(w) && !/^\d+$/.test(w)))) return { pick: pool[num - 1], sure: 1 };
  // the chapter's name: the most of the message's own words in its title (and its sections' titles, counting less)
  const ask = Array.from(qw).filter((w) => !CHAP_STOP.has(w) && !named.some((s) => words(s).includes(w)));
  if (ask.length) {
    const scored = pool.map((c) => {
      const tw = new Set(words(c.c + ' ' + c.ce)), hw = new Set(words(c.hs.join(' ') + ' ' + c.en.join(' ')));
      const part = (h) => ask.filter((w) => h.has(w)).length / ask.length, one = c.hs.concat(c.en).reduce((m, h) => Math.max(m, part(new Set(words(h)))), 0);
      return [ask.reduce((a, w) => a + (tw.has(w) ? 2 : hw.has(w) ? 0.5 : 0), 0), c, part(tw) >= 0.6 ? 1 : one >= 0.6 ? 0.5 : 0];
    }).filter(([s]) => s > 0).sort((a, z) => z[0] - a[0]);
    if (scored.length) {
      const top = scored[0][0];
      const best = scored.filter(([s]) => s === top);
      // sure: 1 = most of what he asked for is its title, 0.5 = a section's; one word of it is neither («sampling methods» is not «Methods of sterilization»)
      const sure = Math.max(...best.map((x) => x[2]));
      if (best.length === 1 && top >= 2) return { pick: best[0][1], sure, ask, num };
      return { list: scored.filter(([s]) => s >= top * 0.6).slice(0, 8).map(([, c]) => c), sure, ask, num };
    }
  }
  if (oneSubj) return { list: pool, sure: ask.length ? 0 : 1, ask, num };
  return { subjects, ask, num };
}

/* The Drive library's slides by subject and lecture (owner, 2026-12-31: «بس بيشرح المواد اللي الها تحديات»; the worker's
   src/duckShelf.js): what the notes of the challenges do not have. A chapter of it is { s, r: the file's link, c, at }, and its
   pieces come when it is opened. {} when there is no connection. */
const shelves = new Map();
export function shelf(b) {
  const k = JSON.stringify(b);
  if (!shelves.has(k)) { const p = post('/duck/shelf', b).catch(() => { shelves.delete(k); return {}; }); shelves.set(k, p); if (shelves.size > 60) shelves.delete(shelves.keys().next().value); }
  return shelves.get(k);
}
// a chapter as a list or a card keeps it
export const placeOf = (c) => ({ s: c.s, r: c.r, c: c.c, ...(c.at ? { at: c.at } : {}) });
// a chapter kept in the chat, whole again: { ids, hs, ls }; { list } for a course that is one file; null when it is gone
// all: every piece of it, also of a course that is one file (a tool); else such a course comes as its list of chapters
export async function wholeOf(ch, all = false) {
  if (!ch) return null;
  if (!ch.at) return (await chapters()).find((x) => x.r === ch.r && x.c === ch.c) || null;
  const x = await shelf({ at: ch.at, ...(all ? { all: 1 } : {}) });
  return x.list ? { list: x.list } : x.ids && x.ids.length ? { ...placeOf(ch), ids: x.ids, hs: x.ids.map((_, k) => [x.hs[k], x.ps[k]].filter(Boolean).join(' · ')), ts: x.hs, ps: x.ps, ls: x.ls, en: [] } : null;
}
export const subjName = (s) => String(s).split(' · ').pop().replace(/\s+/g, ' ').trim();

// tool: a tool's topic. One is enough for it, so the slides come in only where the notes have nothing on it, and the best is taken
export async function findChapter(q, route = '', tool = null) {
  const f = await siteChapter(q, route);
  if (f.sure === 1 || (f.sure && tool !== null)) return f;
  const chap = CHAP_WORD.test(q), own = (x) => { const w = words(x); return w.length && !w.every((y) => CHAP_STOP.has(y)); };
  const t = (tool || q).replace(/^\s*\/\S+\s*/, '').split(/\s+/).filter(own).join(' ').slice(0, 120), ws = Array.from(new Set(words(digitsOf(t)).filter((w) => !CHAP_STOP.has(w))));
  if (!ws.length || (tool !== null && !chap && (await covered(ws)))) return f;
  const x = await shelf({ ws, t, q: q.slice(0, 200), n: f.num || undefined });
  if (tool !== null) { const c = x.all || x.pick || (x.list || [])[0]; return c ? { pick: c, sure: 1 } : f; }
  const l = x.pick ? [x.pick] : x.list || [];
  if (f.sure && l.length) return { list: [...(f.pick ? [f.pick] : f.list.slice(0, 4)), ...l.slice(0, 4)] };   // the notes have a section on it, and the slides have it too
  return l.length === 1 ? { pick: l[0], sure: 1 } : l.length ? { list: l } : f;
}
const digitsOf = (q) => q.replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x));
const CHAP_WORD = /شابتر|شباتر|تشابتر|فصل|محاضر[ةه]|وحد[ةه]|chapter|lecture|\bunit\b|\bch\b/i;
// the challenges' notes are about it: a section named by it, or three that say all of it
async function covered(ask) {
  const { docs } = await load();
  let n = 0;
  for (const d of docs) {
    const h = new Set(words(`${d.h} ${d.en || ''} ${d.c} ${d.ce || ''}`));
    if (ask.filter((w) => h.has(w)).length / ask.length >= 0.6) return true;
    if (n < 3) { const b = new Set(words(d.t || '')); if (ask.every((w) => b.has(w) || h.has(w))) n++; }
  }
  return n >= 3;
}

const stepName = (ch, ks) => {
  // a whole heading before a sentence of a book's page cut short
  const all = ks.map((k) => ch.ts[k]).filter(Boolean), full = all.filter((x) => !/[\u0600-\u06FF].*…$/.test(x));
  const t = Array.from(new Set(full.length ? full : all.slice(0, 1))).slice(0, 2).join('، '), m = ks.map((k) => String(ch.ps[k]).match(/^(\S+)\s+(\d+)(?:–(\d+))?$/)).filter(Boolean);
  const a = Math.min(...m.map((x) => +x[2])), z = Math.max(...m.map((x) => +(x[3] || x[2]))), p = m.length ? `${m[0][1]} ${a === z ? a : `${a}–${z}`}` : '';
  return t && p ? `${t} (${p})` : t || p;
};
// a chapter in steps: one section, or two short ones together
export function stepsOf(ch, max = 1800) {
  const out = [];
  // slides: up to four pieces a step, named by their titles and pages
  if (ch.at) {
    for (let k = 0, n = 0; k < ch.ids.length; k++) {
      const last = out[out.length - 1];
      if (last && last.ids.length < 4 && n + ch.ls[k] <= 4200) { last.ids.push(ch.ids[k]); last.k.push(k); n += ch.ls[k]; } else { out.push({ ids: [ch.ids[k]], k: [k] }); n = ch.ls[k]; }
    }
    return out.map(({ ids, k }) => ({ ids, hs: [stepName(ch, k)] }));
  }
  ch.ids.forEach((id, k) => {
    const last = out[out.length - 1];
    if (last && last.ids.length < 2 && last.len + ch.ls[k] <= max) { last.ids.push(id); last.hs.push(ch.hs[k]); last.len += ch.ls[k]; }
    else out.push({ ids: [id], hs: [ch.hs[k]], len: ch.ls[k] });
  });
  return out.map(({ ids, hs }) => ({ ids, hs }));
}

/* Trust (owner, 2026-12-21: «كيف ممكن نخليه مضمون لحد عالي»): a second model reads an answer against its sections
   («تحقق من الجواب», one question of the day) → { ver: { by, bad: [{ k: line, why }] } }; and «بلّغ عن غلط» goes to the
   developers (/dev «أخطاء Quack»), whose correction then answers the same question for everyone. */
export const verifyDuck = (q, a, ids, by, own = {}) => post('/duck/verify', { q, a, ids, by, ...own, id: deviceId(), token: (currentAccount() || {}).token || undefined });
export const reportDuck = (r) => post('/duck/report', { ...r, id: deviceId() });

/* The chat's memory (owner, 2026-12-22: «الملخص خليه محتفظ فيه بذاكرته بدون ما يشوف الطالب»): its older turns folded into a
   few lines by the worker (duckMind.js). Kept in the chat, sent with every message, never shown. '' when it can't. */
export const foldChat = (mem, turns) => post('/duck/mem', { mem, h: turns.map((x) => ({ q: String(x.q).slice(0, 500), a: String(x.a).slice(0, 1200) })), id: deviceId(), token: (currentAccount() || {}).token || undefined }).then((r) => String(r.mem || '')).catch(() => '');

/* The smart router (owner, 2026-12-21; worker src/duckRoute.js): what to do with a message — { steps } or { ask, opts } —
   from a small model that also reads the last turns. Free; null on any failure or after ROUTE_MS, and the chat then
   falls back to its keyword rules. */
const ROUTE_MS = 11000;   // the small model, then Gemini Flash-Lite when it is not sure
export async function routeMsg(q, hist = [], cards = [], opt = {}) {
  if (!URL_BASE) return null;
  const h = hist.slice(-2).map((x) => ({ q: String(x.q).slice(0, 4000), a: String(x.a).slice(0, 1500), p: x.p }));
  try {
    const r = await Promise.race([post('/duck/route', { q, h, mem: opt.mem || undefined, how: opt.how || undefined, hint: opt.hint || undefined, file: opt.file || undefined, att: opt.att || undefined, card: opt.card, qs: opt.qs, old: opt.old && opt.old.length ? opt.old : undefined, cards: cards.map(({ ref, say }) => ({ ref, say })), id: deviceId(), token: (currentAccount() || {}).token || undefined }), new Promise((ok) => setTimeout(() => ok(null), ROUTE_MS))]);
    return r && (r.steps || r.ask || r.say || r.same) ? r : null;
  } catch { return null; }
}
// the patient's card changed by hand: { drop: key } takes a fact off, { add: words } adds one; by code on the server, free
export const cardSet = (card, x) => post('/duck/card', { card, ...x, id: deviceId(), token: (currentAccount() || {}).token || undefined });
