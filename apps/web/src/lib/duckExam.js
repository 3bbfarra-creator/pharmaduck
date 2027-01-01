import { twPost } from '@/lib/tweaks';
import { devRun } from '@/lib/devRun';
import { EXAM, mark } from '@/lib/duckUnderstand';
import { hintOf } from '@/lib/duckHint';

/* The run of «امتحان الفهم» (components/DuckMind.jsx draws it), in the background: lib/devRun.js.
   res: { at, beat, small, ok, done, all, err, smart, alone, wrong, was, seen: [messages finished], end } */
const full = (r) => r && (r.end ? r.end === 'done' : r.done === r.all);

// how long one message, and the whole run, may wait for Gemini. Owner, 2026-12-22: «طول ولحتى الان ما وصل النص، لانه بضل يقول بستنى
// Gemini»: it waited 45 s with every message even while Gemini was out for 15 minutes or for the day. Now only for a minute's
// limit, for the time the worker says is left; past that a message is read as a student would get it then
const WAIT_ONE = 65000, WAIT_ALL = 240000;

async function work(cut, small, T) {
  let waited = 0;
  let list = EXAM;
  // the messages developers marked in «شو ما فهم»
  try { const m = await twPost('/duck/missed', {}); list = [...EXAM, ...m.rows.filter((x) => x.want).map((x) => [x.q, x.want, x.prev ? { h: [{ q: x.prev, a: '…' }] } : {}])]; } catch { /* the fixed ones */ }
  const old = T.prev();
  const r = cut || { at: Date.now(), small, ok: 0, done: 0, err: 0, smart: 0, alone: 0, wrong: [], seen: [], was: old && old.small === small && full(old) ? { ok: old.ok, done: old.done } : old && old.was };
  const seen = new Set(r.seen);
  list = list.filter((x) => !seen.has(x[0]));
  r.all = seen.size + list.length;
  T.keep(r);
  for (const row of list) {
    if (T.stopped()) break;
    const at = `${r.seen.length + 1} من ${r.all}`;
    T.busy(at);
    const o = row[2] || {};
    // the keyword rules' hint goes with it, as in the chat
    const hint = hintOf(row[0]);
    const ask = () => T.retry(() => twPost('/duck/rtest', { q: row[0], h: o.h, cards: o.cards, file: o.file, hint: hint || undefined, how: o.set || undefined, small: r.small || undefined }));
    let used = true;
    try {
      let x = await ask();
      // the exam asks Gemini far faster than students do: when a minute's limit is reached, wait and ask once more
      if (x.need && !x.smart && x.wait > 0 && x.wait <= WAIT_ONE && waited + x.wait <= WAIT_ALL) {
        T.busy(`${at} · بستنى Gemini ${Math.ceil(x.wait / 1000)} ث`);
        waited += x.wait;
        await T.wait(x.wait + 1000);
        if (T.stopped()) break;   // this message is asked again when the run goes on
        x = await ask();
      }
      used = !!x.smart;   // nothing to space out while Gemini does not answer
      if (x.need && !x.smart) r.alone++;
      // an unconfirmed «answer» goes through the chat's keyword rules, so the tool they see is what the student gets
      const plain = x.out && x.out.sure !== 2 && x.out.steps && x.out.steps.length === 1 && x.out.steps[0].do === 'answer';
      const k = mark(row, plain && hint && !r.small ? { steps: [{ do: hint }] } : x.out);
      r.done++; if (x.smart) r.smart++;
      if (k.ok) r.ok++; else r.wrong.push({ q: row[0], want: row[1], got: k.got, as: ((x.out && x.out.steps) || []).map((y) => y.mean || [y.topic, ...(y.find || [])].filter(Boolean).join(' · ')).join(' + ').slice(0, 160), first: x.first, smart: x.smart, why: x.need && !x.smart ? x.why || '؟' : '' });
    } catch {
      if (T.stopped()) break;
      r.err++;
      if (r.err >= 3 && !r.done) { r.end = 'fail'; break; }
    }
    r.seen.push(row[0]);
    T.keep(r);
    // Google's free limit is so many a minute
    if (!r.small && used) await T.wait(3500);
  }
  r.end = r.end || (r.seen.length >= r.all ? 'done' : 'stop');
  T.keep(r);
}
// results saved before 2026-12-22 have no `seen` and are whole
const X = devRun({ key: 'pd_duck_understand', work, left: (r) => !!r.seen && r.seen.length < r.all });
export const { use: useExam, start: startExam, stop: stopExam, open: openExam, canGoOn } = X;
