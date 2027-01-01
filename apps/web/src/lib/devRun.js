import { useSyncExternalStore } from 'react';

/* A long check on /dev that goes on in the background (owner, 2026-12-22: «خليه يفحص بالخلفية عشان اذا طلعت ورجعت يكون مكمل مش
   اختفى الفحص»), used by «امتحان الفهم» (duckExam.js) and «امتحن Quack» (duckEvalRun.js). The run lives here, outside the page,
   so leaving /dev for another page of the site does not stop it; its result is saved after every step, so a closed or
   reloaded site goes on from the same step when the card opens again; and only one tab runs it.
   work(old, opts, T): old = the cut run to go on with, or null for a new one (opts from start()). It calls T.keep(result) after
   each step, T.busy(text), T.wait(ms), T.retry(fn), and checks T.stopped(). It sets result.end: 'done' | 'stop' | 'fail';
   a result with no end was cut. left(result): is there anything left to do? */
const FRESH = 2 * 3600000;   // a cut run younger than this goes on by itself; an older one waits for «كمّل»
export function devRun({ key, work, left }) {
  let S = { res: null, busy: '', other: false };
  let stop = false, running = false, read = false;
  const subs = new Set();
  const set = (x) => { S = { ...S, ...x }; subs.forEach((f) => f()); };
  const load = () => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };
  const sub = (f) => { subs.add(f); return () => subs.delete(f); };
  const canGoOn = (r) => !!(r && r.end !== 'done' && left(r));
  const wait = async (ms) => { const to = Date.now() + ms; while (!stop && Date.now() < to) await new Promise((ok) => setTimeout(ok, Math.min(500, ms))); };
  const T = {
    wait,
    stopped: () => stop,
    busy: (busy) => set({ busy }),
    prev: () => S.res,
    keep: (r) => {
      r.beat = Date.now();
      const text = JSON.stringify(r);
      try { localStorage.setItem(key, text); } catch { /* full */ }
      set({ res: JSON.parse(text) });
    },
    // a phone that slept or lost its signal fails the request under way: asked again before it counts as an error
    retry: async (fn) => { for (let k = 0; ; k++) { try { return await fn(); } catch (e) { if (k >= 2 || stop) throw e; await wait(4000); } } },
  };
  async function start(opts, more = false) {
    if (running) return;
    running = true; stop = false;
    set({ busy: '…', other: false });
    // with the site open in two tabs the second only watches the first
    const go = (lock) => (lock ? work(more ? { ...S.res, end: undefined } : null, opts, T) : set({ other: true }));
    try {
      if (navigator.locks) await navigator.locks.request(key, { ifAvailable: true }, go); else await go(true);
    } finally { running = false; set({ busy: '' }); }
  }
  // when the card opens: the last result, and a run that was cut goes on
  function open() {
    if (!read) {
      read = true;
      set({ res: load() });
      window.addEventListener('storage', (e) => { if (e.key === key && !running) { const r = load(); set({ res: r, other: S.other && canGoOn(r) && !r.end }); } });
    }
    const r = S.res;
    if (!running && canGoOn(r) && !r.end && Date.now() - r.beat < FRESH) start(null, true);
  }
  return { use: () => useSyncExternalStore(sub, () => S), start, stop: () => { stop = true; }, open, canGoOn };
}
