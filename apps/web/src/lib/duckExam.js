import { twPost } from '@/lib/tweaks';
import { devRun } from '@/lib/devRun';
import { EXAM, mark } from '@/lib/duckUnderstand';
import { toolAsk, webAsk } from '@/lib/duckTools';
import { deckAsk } from '@/lib/duckDeck';
import { propAsk } from '@/lib/duckProp';

/* The run of «امتحان الفهم» (components/DuckMind.jsx draws it), in the background: lib/devRun.js.
   res: { at, beat, small, ok, done, all, err, smart, alone, wrong, was, seen: [messages finished], end } */
const full = (r) => r && (r.end ? r.end === 'done' : r.done === r.all);

async function work(cut, small, T) {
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
    const hint = propAsk(row[0]) ? 'prop' : deckAsk(row[0]) ? 'deck' : webAsk(row[0]) ? 'web' : toolAsk(row[0]) || '';
    const ask = () => T.retry(() => twPost('/duck/rtest', { q: row[0], h: o.h, cards: o.cards, hint: hint || undefined, small: r.small || undefined }));
    let used = true;
    try {
      let x = await ask();
      // the exam asks Gemini far faster than students do: when a minute's limit is reached, wait and ask once more
      if (x.need && !x.smart && /a min|busy|no reply/.test(x.why || '')) {
        T.busy(`${at} · بستنى Gemini`);
        await T.wait(45000);
        if (T.stopped()) break;   // this message is asked again when the run goes on
        x = await ask();
      }
      used = !!x.need;
      if (x.need && !x.smart) r.alone++;
      const k = mark(row, x.out);
      r.done++; if (x.smart) r.smart++;
      if (k.ok) r.ok++; else r.wrong.push({ q: row[0], want: row[1], got: k.got, first: x.first, smart: x.smart, why: x.need && !x.smart ? x.why || '؟' : '' });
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
