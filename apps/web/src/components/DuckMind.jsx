import React, { useEffect, useRef, useState } from 'react';
import { Brain, CircleHelp, LoaderCircle, RotateCcw, Square, Check, X } from 'lucide-react';
import { twPost } from '@/lib/tweaks';
import { EXAM, mark } from '@/lib/duckUnderstand';
import { toolAsk, webAsk } from '@/lib/duckTools';
import { deckAsk } from '@/lib/duckDeck';
import { propAsk } from '@/lib/duckProp';

/* Quack's understanding on /dev (owner, 2026-12-22: «سوي 3و4…»): «امتحان الفهم» sends the messages of lib/duckUnderstand.js to
   the router and shows how many it read right, next to the run before it, so a change is measured; «شو ما فهم» lists the
   messages it did not understand (worker src/duckMind.js: no names, accounts or devices). A developer says what one meant,
   and it joins the exam. */
const NAMES = { say: 'رد عادي (مش سؤال)', talk: 'رد من المحادثة', answer: 'سؤال', ask: 'سأل الطالب', chapter: 'شرح شابتر', web: 'بحث بالإنترنت', exam: 'امتحان', cards: 'بطاقات', sum: 'ملخص', table: 'جدول', flow: 'مخطط', poster: 'بوستر', deck: 'برزنتيشن', report: 'بحث', prop: 'بروبوزال', plan: 'خطة دراسة', patient: 'مريض افتراضي', viva: 'مناقشة', soap: 'حالة SOAP', calc: 'حساب', ddi: 'تداخلات', hot: 'المهم للامتحان', mnemo: 'طريقة حفظ', convert: 'تحويل ملف', edit: 'تعديل', none: 'ما فهم' };
const nameOf = (k) => String(k).split('+').map((x) => NAMES[x] || x).join(' ثم ');
const KEY = 'pd_duck_understand';
const pct = (r) => (r && r.done ? Math.round((100 * r.ok) / r.done) : 0);

export function DuckUnderstand() {
  const [small, setSmall] = useState(false);
  const [busy, setBusy] = useState('');
  const [res, setRes] = useState(null);   // { at, small, ok, done, all, err, wrong: [{ q, want, got, first }], was }
  const stop = useRef(false);
  useEffect(() => { try { setRes(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { /* none */ } return () => { stop.current = true; }; }, []);
  const go = async () => {
    stop.current = false;
    setBusy('…');
    let list = EXAM;
    // the messages developers marked in «شو ما فهم»
    try { const m = await twPost('/duck/missed', {}); list = [...EXAM, ...m.rows.filter((x) => x.want).map((x) => [x.q, x.want, x.prev ? { h: [{ q: x.prev, a: '…' }] } : {}])]; } catch { /* the fixed ones */ }
    const r = { at: Date.now(), small, ok: 0, done: 0, all: list.length, err: 0, smart: 0, alone: 0, wrong: [], was: res && res.small === small && res.done === res.all ? { ok: res.ok, done: res.done } : res && res.was };
    for (const row of list) {
      if (stop.current) break;
      setBusy(`${r.done + r.err + 1} من ${list.length}`);
      const o = row[2] || {};
      // the keyword rules' hint goes with it, as in the chat
      const hint = propAsk(row[0]) ? 'prop' : deckAsk(row[0]) ? 'deck' : webAsk(row[0]) ? 'web' : toolAsk(row[0]) || '';
      const ask1 = () => twPost('/duck/rtest', { q: row[0], h: o.h, cards: o.cards, hint: hint || undefined, small: small || undefined });
      const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
      let used = true;
      try {
        let x = await ask1();
        // the exam asks Gemini far faster than students do: when a minute's limit is reached, wait and ask once more
        if (x.need && !x.smart && /a min|busy|no reply/.test(x.why || '') && !stop.current) { setBusy(`${r.done + r.err + 1} من ${list.length} · بستنى Gemini`); await wait(45000); x = await ask1(); }
        used = !!x.need;
        if (x.need && !x.smart) r.alone++;
        const k = mark(row, x.out);
        r.done++; if (x.smart) r.smart++;
        if (k.ok) r.ok++; else r.wrong.push({ q: row[0], want: row[1], got: k.got, first: x.first, smart: x.smart, why: x.need && !x.smart ? x.why || '؟' : '' });
      } catch { r.err++; if (r.err > 5 && !r.done) break; }
      setRes({ ...r });
      // Google's free limit is so many a minute
      if (!small && used && !stop.current) await wait(3500);
    }
    try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* full */ }
    setBusy('');
  };
  const p = pct(res);
  return (
    <section className="pd-dv-card">
      <h2><Brain size={18} /> امتحان الفهم</h2>
      <p className="pd-dv-dim">{EXAM.length} رسالة زي ما بيكتبها الطلاب، ومع كل وحدة شو المفروض يفهم Quack منها. شغّله قبل وبعد أي تعديل عشان تعرف تحسّن ولا تراجع. «زي الطالب» بياخد 6 لـ 12 دقيقة ومن حصة Gemini اليومية، فالأحسن مرة باليوم.</p>
      <div className="pd-dke-opts"><div>
        <button type="button" className={small ? '' : 'on'} onClick={() => setSmall(false)}>زي الطالب</button>
        <button type="button" className={small ? 'on' : ''} onClick={() => setSmall(true)}>الموديل الصغير لحاله</button>
      </div></div>
      {busy
        ? <button type="button" className="pd-dv-go" onClick={() => { stop.current = true; }}><Square size={16} /> وقّف · {busy} <LoaderCircle size={16} className="pd-dk-spin" /></button>
        : <button type="button" className="pd-dv-go" onClick={go}><Brain size={16} /> ابدأ امتحان الفهم</button>}
      {res && (
        <div className="pd-dkm">
          <div className={'pd-dkm-row ' + (p >= 85 ? 'ok' : p >= 70 ? 'warn' : 'bad')}>
            <span className="pd-dkm-name"><b>فهم {res.ok} من {res.done}</b><small>{new Date(res.at).toLocaleString('ar')} · {res.small ? 'الموديل الصغير لحاله' : `زي الطالب · Gemini أكّد ${res.smart}${res.alone ? ` · ما رد على ${res.alone}` : ''}`}{res.err ? ` · ما رد ${res.err}` : ''}</small></span>
            <span className="pd-dkm-st"><b>{p}%</b>{res.was && <small>المرة اللي قبل {pct(res.was)}%</small>}</span>
            {res.wrong.length > 0 && (
              <ol className="pd-dke-wrong">
                {res.wrong.map((w) => <li key={w.q}><b dir="auto">{w.q}</b><small>المفروض: {w.want.split(' ').map(nameOf).join(' أو ')} · فهمها: {nameOf(w.got)}{w.smart ? ' · Gemini أكّدها' : ''}{w.why ? <span dir="ltr"> · Gemini: {w.why}</span> : null}</small></li>)}
              </ol>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

const WHAT = { lost: 'ما قدر يقراها', guess: 'خمّن ومش متأكد', again: 'الطالب حكى إنه فهمه غلط أو عاد طلبه', off: 'جاوب على معنى تاني وانصلح' };
export function DuckMissed() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const load = async (body) => {
    setBusy(true); setErr('');
    try { if (body) await twPost('/duck/missed', body); setData(await twPost('/duck/missed', {})); } catch { setErr('ما زبط، تأكد من النت.'); }
    setBusy(false);
  };
  return (
    <section className="pd-dv-card">
      <h2><CircleHelp size={18} /> شو ما فهم Quack</h2>
      <p className="pd-dv-dim">الرسائل اللي ما فهمها، بدون اسم ولا حساب. اختار شو كان قصد الطالب، وبتنضاف لامتحان الفهم. اللي ما حدا بيراجعها بتنمحي بعد 45 يوم.</p>
      <button type="button" className="pd-dv-go" disabled={busy} onClick={() => load()}>{busy ? <LoaderCircle size={16} className="pd-dk-spin" /> : <RotateCcw size={16} />} {data ? 'حدّث' : 'افتح القائمة'}</button>
      {err && <p className="pd-dv-dim">{err}</p>}
      {data && !data.rows.length && <p className="pd-dv-dim">ولا رسالة لهلأ.</p>}
      {data && (
        <div className="pd-dkm">
          {data.rows.map((r) => (
            <div key={r.id} className={'pd-dkr' + (r.want ? ' fixed' : '')}>
              <small>{new Date(r.at).toLocaleDateString('ar', { day: 'numeric', month: 'short' })} · {WHAT[r.what] || r.what}{r.n > 1 ? ` · تكررت ${r.n}` : ''}</small>
              <b dir="auto">{r.q}</b>
              {r.prev && <small dir="auto">قبلها: {r.prev}</small>}
              {r.did && r.what !== 'lost' && <small dir="auto">فهمها: {r.what === 'off' ? r.did : nameOf(r.did.split(':')[0])}</small>}
              <div className="pd-dkr-acts">
                {r.want ? <span><Check size={14} /> بالامتحان: {nameOf(r.want)}</span> : (
                  <select disabled={busy} value="" onChange={(e) => load({ mid: r.id, want: e.target.value })} aria-label="شو كان قصده؟">
                    <option value="">شو كان قصده؟</option>
                    {['say', ...data.dos].map((k) => <option key={k} value={k}>{nameOf(k)}</option>)}
                  </select>
                )}
                <button type="button" disabled={busy} onClick={() => load({ mid: r.id, drop: 1 })}><X size={14} /> شيلها</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
