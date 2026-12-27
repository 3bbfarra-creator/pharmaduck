import { useEffect, useState } from 'react';
import { flagOn, twNow, SECTION_DEFAULTS } from '@/lib/tweaks';

/* «دواء اليوم» (/daily-drug, 2026-12-27): one drug a day to read, and one question on it. Data in public/daily, written by
   scripts/build-daily-drug.py: index.json = { v, start, cats, d: [[id, name, Arabic, group]…] }, one row a day from `start`, and
   <n>.json = the full cards of rows n*50 … n*50+49, so a day loads one small file.
   Saves: pd_daily_drug = { d: { 'YYYY-MM-DD': 'id|picked|1 or 0' }, p: { id: 1 or 0 } } (d: the day's own answers, p: training on past
   days). An answer is one string, so «حسابي» joining two devices never mixes the pick of one with the result of the other. */
const KEY = 'pd_daily_drug';
export const PACK = 50;

// while the section is off, the site keeps its old names and the home page its old counter
export const dailyOn = (tw = twNow()) => flagOn(tw, 'daily', SECTION_DEFAULTS.daily);

/* ---------- days: 'YYYY-MM-DD' in the student's own time zone ---------- */
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dayDate = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = dayDate(k); d.setDate(d.getDate() + n); return dayKey(d); };
const utc = (k) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export const daysFrom = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);

// today, and again when midnight passes with the page open (or the phone wakes up on a new day)
export function useToday() {
  const [today, set] = useState(dayKey);
  useEffect(() => {
    const on = () => set(dayKey());
    const h = setInterval(on, 20000);
    document.addEventListener('visibilitychange', on);
    return () => { clearInterval(h); document.removeEventListener('visibilitychange', on); };
  }, []);
  return today;
}

/* ---------- data ---------- */
let index = null;
const packs = {};
const getJson = async (url, init) => { const r = await fetch(url, init); if (!r.ok) throw new Error(url); return r.json(); };
export function loadIndex() {
  if (!index) index = getJson('/daily/index.json', { cache: 'no-cache' }).catch((e) => { index = null; throw e; });
  return index;
}
export function useDailyIndex(on = true) {
  const [st, set] = useState({ x: null, failed: false });
  useEffect(() => {
    if (!on) return undefined;
    let alive = true;
    loadIndex().then((x) => alive && set({ x, failed: false }), () => alive && set({ x: null, failed: true }));
    return () => { alive = false; };
  }, [on]);
  return st;
}
/* the row of a day. After the last row the list starts again.
   shortcut: rows added after the list has started again would change those days; write the repeated days into the list first
   (scripts/build-daily-drug.py refuses otherwise) */
export const rowOf = (x, day) => Math.max(0, daysFrom(x.start, day)) % x.d.length;
export const drugOf = (x, day) => x.d[rowOf(x, day)];
export function loadDrug(x, day) {
  const row = rowOf(x, day), n = Math.floor(row / PACK);
  if (!packs[n]) packs[n] = getJson(`/daily/${n}.json?v=${x.v}`).catch((e) => { packs[n] = null; throw e; });
  return packs[n].then((list) => list[row % PACK]);
}

/* ---------- the student's answers ---------- */
export function readDaily() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch { /* blocked or broken */ }
  return { d: (s && s.d) || {}, p: (s && s.p) || {} };
}
const write = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked */ } return s; };
export const answerOf = (s, day) => { const m = /^(.+)\|(\d)\|([01])$/.exec(s.d[day] || ''); return m && { id: m[1], pick: +m[2], ok: m[3] === '1' }; };
// one answer a day: the first one stays
export function saveAnswer(day, id, pick, ok) {
  const s = readDaily();
  if (!s.d[day]) s.d[day] = `${id}|${pick}|${ok ? 1 : 0}`;
  return write(s);
}
export function savePractice(id, ok) { const s = readDaily(); s.p[id] = ok ? 1 : 0; return write(s); }

export function streakOf(s, today) {
  let k = s.d[today] ? today : addDays(today, -1), n = 0;
  while (s.d[k]) { n += 1; k = addDays(k, -1); }
  return n;
}
export function statsOf(s) {
  const days = Object.keys(s.d).sort();
  let best = 0, run = 0;
  days.forEach((k, i) => { run = i && daysFrom(days[i - 1], k) === 1 ? run + 1 : 1; best = Math.max(best, run); });
  return { n: days.length, best, right: days.filter((k) => s.d[k].endsWith('|1')).length };
}
