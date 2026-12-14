/* «مؤقت الدراسة» for the Study Tracker pages that developers make as «صفحة من برّا» (owner, 2026-12-14: «فكرة المؤقت هو بس
   لللفكرة اللي حكيتلك عنها study tracker مش لكل شي بالموقع»). It lives only inside those pages (pd.timer, components/XPage.jsx):
   no bar or timer anywhere else on the site. It is a start time kept in pd_study, which goes with the student's account
   (lib/account.js syncs every saved item) and «نقل تقدمي», so the session carries on when the student comes back to the
   tracker, on any device; a session with a length is counted up to its length.
   pd_study = { run: {sub, name, start, mins, from} | null, total: minutes studied, by: {sub: minutes}, days: {YYYY-MM-DD: minutes},
                hours: whole hours already given as an achievement }
   Every full hour of study (finished sessions and the running one) is an achievement: 'pd:study-hour', a card in the tracker. */
import { useSyncExternalStore } from 'react';

export const STUDY_KEY = 'pd_study';
const MAX_MIN = 12 * 60;   // one session counts 12 hours at most (a timer left on overnight)
const EV = 'pd:study';
const empty = () => ({ run: null, total: 0, by: {}, days: {}, hours: 0 });

let cache = null, raw = null;
export function readStudy() {
  let r = null;
  try { r = localStorage.getItem(STUDY_KEY); } catch { /* blocked */ }
  if (r === raw && cache) return cache;
  raw = r;
  let s = null;
  try { s = JSON.parse(r || 'null'); } catch { s = null; }
  cache = s && typeof s === 'object' ? { ...empty(), ...s } : empty();
  return cache;
}
function write(s) {
  try { localStorage.setItem(STUDY_KEY, JSON.stringify(s)); } catch { /* full */ }
  try { window.dispatchEvent(new Event(EV)); } catch { /* old browser */ }
}
const day = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// seconds since the running session started (0 when none), and seconds left when it has a length
export const elapsed = (s, now = Date.now()) => (s.run ? Math.max(0, Math.floor((now - s.run.start) / 1000)) : 0);
export const left = (s, now = Date.now()) => (s.run && s.run.mins ? Math.max(0, s.run.mins * 60 - elapsed(s, now)) : null);
const runMin = (s, now) => (s.run ? Math.min(elapsed(s, now) / 60, s.run.mins || MAX_MIN, MAX_MIN) : 0);
export const studiedMin = (s, now = Date.now()) => s.total + runMin(s, now);

// a full hour reached → an achievement (once per hour)
function hourCheck(s, now) {
  const h = Math.floor(studiedMin(s, now) / 60);
  if (h <= (s.hours || 0)) return s;
  const n = { ...s, hours: h };
  try { window.dispatchEvent(new CustomEvent('pd:study-hour', { detail: { hours: h } })); } catch { /* */ }
  return n;
}

export function startStudy({ sub, name, mins, from } = {}) {
  let s = readStudy();
  if (s.run) s = endRun(s, Date.now());
  const m = Math.round(+mins || 0);
  s = { ...s, run: { sub: String(sub || '').slice(0, 40), name: String(name || sub || 'دراسة').slice(0, 60), start: Date.now(), mins: m > 0 && m <= MAX_MIN ? m : 0, from: String(from || '').slice(0, 120) } };
  write(s);
  return s;
}
function endRun(s, now) {
  if (!s.run) return s;
  const m = Math.round(runMin(s, now) * 10) / 10, k = s.run.sub || 'other', d = day(s.run.start);
  const days = { ...s.days, [d]: Math.round(((s.days[d] || 0) + m) * 10) / 10 };
  // keep the last 120 days
  Object.keys(days).sort().slice(0, -120).forEach((x) => { delete days[x]; });
  return hourCheck({ ...s, run: null, total: Math.round((s.total + m) * 10) / 10, by: { ...s.by, [k]: Math.round(((s.by[k] || 0) + m) * 10) / 10 }, days }, now);
}
export function stopStudy() {
  const s = readStudy();
  if (!s.run) return s;
  const n = endRun(s, Date.now());
  write(n);
  return n;
}
// once a second while a tracker page is open (components/XPage.jsx), and when it opens: ends a session that reached its length, gives the hour achievements
export function tickStudy() {
  const s = readStudy(), now = Date.now();
  if (!s.run) return { s, done: false };
  if (s.run.mins && left(s, now) === 0) { const n = endRun(s, s.run.start + s.run.mins * 60000); write(n); return { s: n, done: s.run }; }
  const n = hourCheck(s, now);
  if (n !== s) write(n);
  return { s: n, done: false };
}

const subscribe = (f) => {
  const on = (e) => { if (!e || e.type === EV || !e.key || e.key === STUDY_KEY) f(); };
  window.addEventListener(EV, on);
  window.addEventListener('storage', on);
  return () => { window.removeEventListener(EV, on); window.removeEventListener('storage', on); };
};
export const useStudy = () => useSyncExternalStore(subscribe, readStudy, readStudy);

// what a page from outside sees (pd.timer.state)
export const publicStudy = (s, now = Date.now()) => ({
  running: !!s.run, sub: s.run ? s.run.sub : '', name: s.run ? s.run.name : '', mins: s.run ? s.run.mins : 0,
  start: s.run ? s.run.start : 0, elapsed: elapsed(s, now), left: left(s, now),
  total: Math.round(studiedMin(s, now) * 10) / 10, by: s.by, days: s.days, hours: s.hours || 0,
});
export const clock = (sec) => { const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), x = sec % 60; return (h ? `${h}:${String(m).padStart(2, '0')}` : String(m).padStart(2, '0')) + ':' + String(x).padStart(2, '0'); };
