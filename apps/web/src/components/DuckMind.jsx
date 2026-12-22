import React, { useEffect, useState } from 'react';
import { Brain, CircleHelp, Play, LoaderCircle, RotateCcw, Square, Check, X } from 'lucide-react';
import { twPost } from '@/lib/tweaks';
import { EXAM } from '@/lib/duckUnderstand';
import { useExam, startExam, stopExam, openExam, canGoOn } from '@/lib/duckExam';

/* Quack's understanding on /dev (owner, 2026-12-22: «سوي 3و4…»): «امتحان الفهم» sends the messages of lib/duckUnderstand.js to
   the router and shows how many it read right, next to the run before it, so a change is measured; «شو ما فهم» lists the
   messages it did not understand (worker src/duckMind.js: no names, accounts or devices). A developer says what one meant,
   and it joins the exam. */
const NAMES = { say: 'رد عادي (مش سؤال)', talk: 'رد من المحادثة', answer: 'سؤال', ask: 'سأل الطالب', chapter: 'شرح شابتر', web: 'بحث بالإنترنت', exam: 'امتحان', cards: 'بطاقات', sum: 'ملخص', table: 'جدول', flow: 'مخطط', poster: 'بوستر', deck: 'برزنتيشن', report: 'بحث', prop: 'بروبوزال', plan: 'خطة دراسة', patient: 'مريض افتراضي', viva: 'مناقشة', soap: 'حالة SOAP', calc: 'حساب', ddi: 'تداخلات', hot: 'المهم للامتحان', mnemo: 'طريقة حفظ', convert: 'تحويل ملف', edit: 'تعديل', none: 'ما فهم' };
const nameOf = (k) => String(k).split('+').map((x) => NAMES[x] || x).join(' ثم ');
const pct = (r) => (r && r.done ? Math.round((100 * r.ok) / r.done) : 0);

export function DuckUnderstand() {
  const { res, busy, other } = useExam();
  const [pick, setPick] = useState(null);
  const small = pick ?? !!(busy && res && res.small);
  // the run itself lives in lib/duckExam.js: it goes on while this page is closed, and picks up where it was cut
  useEffect(() => { openExam(); }, []);
  const more = !busy && !other && canGoOn(res);
  const p = pct(res);
  return (
    <section className="pd-dv-card">
      <h2><Brain size={18} /> امتحان الفهم</h2>
      <p className="pd-dv-dim">{EXAM.length} رسالة زي ما بيكتبها الطلاب، ومع كل وحدة شو المفروض يفهم Quack منها. شغّله قبل وبعد أي تعديل عشان تعرف تحسّن ولا تراجع. «زي الطالب» بياخد 6 لـ 12 دقيقة ومن حصة Gemini اليومية، فالأحسن مرة باليوم. بيضل شغال وإنت بصفحات الموقع التانية، ولو سكّرت الموقع بيكمّل من نفس الرسالة لما ترجع لهون.</p>
      <div className="pd-dke-opts"><div>
        <button type="button" disabled={!!busy} className={small ? '' : 'on'} onClick={() => setPick(false)}>زي الطالب</button>
        <button type="button" disabled={!!busy} className={small ? 'on' : ''} onClick={() => setPick(true)}>الموديل الصغير لحاله</button>
      </div></div>
      {busy
        ? <button type="button" className="pd-dv-go" onClick={stopExam}><Square size={16} /> وقّف · {busy} <LoaderCircle size={16} className="pd-dk-spin" /></button>
        : other ? <p className="pd-dv-dim">الامتحان شغال بتبويب تاني من الموقع.</p>
        : <>
            {more && <button type="button" className="pd-dv-go" onClick={() => { setPick(null); startExam(res.small, true); }}><Play size={16} /> كمّل من وين وقف ({res.seen.length} من {res.all})</button>}{' '}
            <button type="button" className="pd-dv-go" onClick={() => startExam(small)}><Brain size={16} /> {more ? 'من الأول' : 'ابدأ امتحان الفهم'}</button>
          </>}
      {res && (
        <div className="pd-dkm">
          <div className={'pd-dkm-row ' + (p >= 85 ? 'ok' : p >= 70 ? 'warn' : 'bad')}>
            <span className="pd-dkm-name"><b>فهم {res.ok} من {res.done}</b><small style={{ whiteSpace: 'normal' }}>{new Date(res.at).toLocaleString('ar')} · {res.small ? 'الموديل الصغير لحاله' : `زي الطالب · Gemini أكّد ${res.smart}${res.alone ? ` · ما رد على ${res.alone}` : ''}`}{res.err ? ` · ما رد ${res.err}` : ''}</small></span>
            <span className="pd-dkm-st"><b>{p}%</b>{res.was && <small>المرة اللي قبل {pct(res.was)}%</small>}</span>
            {!res.small && res.alone > res.done / 10 && <p className="pd-dv-dim">Gemini كان مزحوم أو خلصت حصته، فـ{res.alone} رسالة انحكم عليها من الموديل الصغير لحاله. النتيجة الأدق بتطلع لما يرجع.</p>}
            {res.wrong.length > 0 && (
              <ol className="pd-dke-wrong">
                {res.wrong.map((w) => <li key={w.q}><b dir="auto">{w.q}</b><small>المفروض: {w.want.split(' ').map(nameOf).join(' أو ')} · فهمها: {nameOf(w.got)}{w.as ? <> (<bdi>{w.as}</bdi>)</> : null}{w.smart ? ' · Gemini أكّدها' : w.why ? <> · ما تأكدت: <bdi>{w.why}</bdi></> : ' · الموديل الصغير لحاله'}</small></li>)}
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
