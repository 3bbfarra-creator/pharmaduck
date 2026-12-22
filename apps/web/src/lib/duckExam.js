import { useSyncExternalStore } from 'react';
import { twPost } from '@/lib/tweaks';
import { EXAM, mark } from '@/lib/duckUnderstand';
import { toolAsk, webAsk } from '@/lib/duckTools';
import { deckAsk } from '@/lib/duckDeck';
import { propAsk } from '@/lib/duckProp';

/* The run of «امتحان الفهم» (components/DuckMind.jsx draws it). Owner, 2026-12-22: «خليه يفحص بالخلفية عشان اذا طلعت ورجعت يكون
   مكمل مش اختفى الفحص»: it lives here, outside the page, so leaving /dev for another page of the site does not stop it, and it
   is saved after every message, so a closed or reloaded site goes on from the same message when /dev opens again. */
export const KEY = 'pd_duck_understand';
const FRESH = 2 * 3600000;   // a cut run younger than this goes on by itself; an older one waits for «كمّل»
// res: { at, beat, small, ok, done, all, err, smart, alone, wrong, was, seen: [messages finished], end: 'done' | 'stop' | 'fail' | undefined }
let S = { res: null, busy: '', other: false };
let stop = false, running = false, read = false;
const subs = new Set();
const set = (x) => { S = { ...S, ...x }; subs.forEach((f) => f()); };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
const save = (r) => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* full */ } };
const sub = (f) => { subs.add(f); return () => subs.delete(f); };
export const useExam = () => useSyncExternalStore(sub, () => S);
// a run cut in the middle (results saved before 2026-12-22 have no `seen` and are whole)
export const canGoOn = (r) => !!(r && r.seen && r.end !== 'done' && r.seen.length < r.all);
const full = (r) => r && (r.end ? r.end === 'done' : r.done === r.all);

const wait = async (ms) => { const to = Date.now() + ms; while (!stop && Date.now() < to) await new Promise((ok) => setTimeout(ok, Math.min(500, ms))); };
// a phone that slept or lost its signal fails the request under way: asked again before it counts as an error
async function post(body) {
  for (let k = 0; ; k++) {
    try { return await twPost('/duck/rtest', body); } catch (e) { if (k >= 2 || stop) throw e; await wait(4000); }
  }
}

async function run(small, more) {
  let list = EXAM;
  // the messages developers marked in «شو ما فهم»
  try { const m = await twPost('/duck/missed', {}); list = [...EXAM, ...m.rows.filter((x) => x.want).map((x) => [x.q, x.want, x.prev ? { h: [{ q: x.prev, a: '…' }] } : {}])]; } catch { /* the fixed ones */ }
  const old = S.res;
  const r = more ? { ...old, end: undefined }
    : { at: Date.now(), small, ok: 0, done: 0, err: 0, smart: 0, alone: 0, wrong: [], seen: [], was: old && old.small === small && full(old) ? { ok: old.ok, done: old.done } : old && old.was };
  const seen = new Set(r.seen);
  list = list.filter((x) => !seen.has(x[0]));
  r.all = seen.size + list.length;
  const keep = () => { r.beat = Date.now(); const c = { ...r, wrong: [...r.wrong], seen: [...r.seen] }; save(c); set({ res: c }); };
  keep();
  for (const row of list) {
    if (stop) break;
    const at = `${r.seen.length + 1} من ${r.all}`;
    set({ busy: at });
    const o = row[2] || {};
    // the keyword rules' hint goes with it, as in the chat
    const hint = propAsk(row[0]) ? 'prop' : deckAsk(row[0]) ? 'deck' : webAsk(row[0]) ? 'web' : toolAsk(row[0]) || '';
    const body = { q: row[0], h: o.h, cards: o.cards, hint: hint || undefined, small: r.small || undefined };
    let used = true;
    try {
      let x = await post(body);
      // the exam asks Gemini far faster than students do: when a minute's limit is reached, wait and ask once more
      if (x.need && !x.smart && /a min|busy|no reply/.test(x.why || '')) {
        set({ busy: `${at} · بستنى Gemini` });
        await wait(45000);
        if (stop) break;   // this message is asked again when the run goes on
        x = await post(body);
      }
      used = !!x.need;
      if (x.need && !x.smart) r.alone++;
      const k = mark(row, x.out);
      r.done++; if (x.smart) r.smart++;
      if (k.ok) r.ok++; else r.wrong.push({ q: row[0], want: row[1], got: k.got, first: x.first, smart: x.smart, why: x.need && !x.smart ? x.why || '؟' : '' });
    } catch {
      if (stop) break;
      r.err++;
      if (r.err >= 3 && !r.done) { r.end = 'fail'; break; }
    }
    r.seen.push(row[0]);
    keep();
    // Google's free limit is so many a minute
    if (!r.small && used) await wait(3500);
  }
  r.end = r.end || (r.seen.length >= r.all ? 'done' : 'stop');
  keep();
}

export async function startExam(small, more = false) {
  if (running) return;
  running = true; stop = false;
  set({ busy: '…', other: false });
  // one run at a time: with the site open in two tabs the second only watches the first
  const go = (lock) => (lock ? run(small, more) : set({ other: true }));
  try {
    if (navigator.locks) await navigator.locks.request(KEY, { ifAvailable: true }, go); else await go(true);
  } finally { running = false; set({ busy: '' }); }
}
export const stopExam = () => { stop = true; };
// when the card opens: the last result, and a run that was cut goes on
export function openExam() {
  if (!read) {
    read = true;
    set({ res: load() });
    window.addEventListener('storage', (e) => { if (e.key === KEY && !running) { const r = load(); set({ res: r, other: S.other && canGoOn(r) && !r.end }); } });
  }
  const r = S.res;
  if (!running && canGoOn(r) && !r.end && Date.now() - r.beat < FRESH) startExam(r.small, true);
}
