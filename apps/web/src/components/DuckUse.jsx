import React, { useEffect, useState } from 'react';
import { Gauge, LoaderCircle, RefreshCw, DoorOpen } from 'lucide-react';
import { useTw, twPost } from '@/lib/tweaks';
import { NAME } from '@/lib/duckEvalRun';

/* «استهلاك Quack» on /dev (owner, 2026-12-23): what each kind of request took from the models, how many questions were answered with
   no model, when each model ran out, how many a day a strong model can answer with a reviewer, how far the prepared questions are,
   and the owner's switch: who may use Quack. All from the worker's /duck/usage (workers/transfer/src/duckUse.js). */
const KIND = { ask: 'أسئلة', pic: 'قراءة صور', route: 'فهم الرسالة والذاكرة', deck: 'عروض', exam: 'امتحانات', prop: 'بروبوزالات', paper: 'أبحاث', card: 'باقي الأدوات', dev: 'تجارب المطورين' };
const clock = (min) => new Date(min * 60000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

export default function DuckUse() {
  const { admin } = useTw();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [n, setN] = useState('');
  const [door, setDoor] = useState(null);   // who he is open to, from the switch itself: it shows even when the figures below do not come
  const [sure, setSure] = useState(false);
  const turn = async (set) => {
    setBusy(true); setErr(''); setSure(false);
    try {
      const j = await twPost('/duck/open', set ? { set } : {});
      setDoor(j); setN((x) => x || String(j.n || 50));
      if (set) try { sessionStorage.removeItem('pd_duck_open'); } catch { /* asked again in two minutes */ }
    } catch (e) { setErr(e.code === 'admin' ? 'هالزر لصاحب الموقع بس.' : 'ما زبط، تأكد من النت وجرّب كمان مرة.'); }
    setBusy(false);
  };
  const run = async () => {
    setBusy(true); setErr('');
    try { setD(await twPost('/duck/usage')); } catch (e) { setErr(e.code === 'admin' ? 'هالزر لصاحب الموقع بس.' : 'ما زبط، تأكد من النت وجرّب كمان مرة.'); }
    setBusy(false);
  };
  const [solved, setSolved] = useState(0);   // the bank's and old exams' questions solved ahead: files of the site, not the worker's table
  useEffect(() => { turn().then(run); fetch('/duck/q/n.json', { cache: 'no-cache' }).then((r) => r.json()).then(setSolved, () => {}); }, []);
  const get = (who, day) => ((d.rows.find((x) => x.who === who && x.day === day) || {}).n || 0);
  // a Google model's day began at 08:00 or 07:00 UTC: its rows carry the day of the Pacific
  const pacific = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
  const of = (k) => get(k, d.day), asks = d && of('#q:ask'), kept = d ? ['word', 'mean', 'tap'].map((k) => of('#k:' + k)) : [];
  return (
    <section className="pd-dv-card">
      <h2><DoorOpen size={18} /> مين بيشوف كواك</h2>
      {door && (
        <>
          <p>{door.to === 'all' ? <><b>ظاهر للكل.</b> كل الطلاب بيشوفوه.</> : door.to === 'some' ? <><b>ظاهر لأول {door.n} حساب.</b>{d && ` دخل منهم ${d.open.seats}.`}</> : <><b>مخفي عن الطلاب.</b> بيشوفه صاحب الموقع والمطورين بس.</>}</p>
          <div className="pd-dv-row">
            {door.to !== 'all' && <button type="button" className="pd-dv-go" disabled={busy || !admin} onClick={() => (sure ? turn({ to: 'all' }) : setSure(true))}>{sure ? 'أكيد؟ اكبس كمان مرة' : 'إظهار للكل'}</button>}
            {door.to !== 'dev' && <button type="button" className={'pd-dv-go' + (door.to === 'all' ? '' : ' off')} disabled={busy || !admin} onClick={() => turn({ to: 'dev' })}>إخفاء عن الطلاب</button>}
          </div>
          <div className="pd-dv-row">
            <label className="pd-dv-dim">أو لأول <input type="number" min="1" inputMode="numeric" value={n} disabled={!admin} onChange={(e) => setN(e.target.value)} style={{ width: 80, minHeight: 44, padding: '0 10px', borderRadius: 12, background: 'transparent', color: 'inherit', border: '1px solid var(--pd-line)', font: 'inherit' }} /> حساب بس</label>
            <button type="button" className="pd-dv-go off" aria-pressed={door.to === 'some'} disabled={busy || !admin || !(+n > 0)} onClick={() => turn({ to: 'some', n: +n })}>{door.to === 'some' ? 'غيّر العدد' : 'إظهار إلهم'}</button>
          </div>
          <p className="pd-dv-dim">{admin ? 'بيوصل للطلاب خلال دقيقتين تقريباً، ومعه البيضة: بتفقس على «اسأل كواك» بس لما يكون ظاهر وبعد الساعة 6.' : 'هالزر لصاحب الموقع بس.'}</p>
        </>
      )}
      <h2><Gauge size={18} /> استهلاك «Quack»</h2>
      <div className="pd-dv-row"><button type="button" className="pd-dv-go" disabled={busy} onClick={() => run()}>{busy ? <LoaderCircle size={16} className="pd-dk-spin" /> : <RefreshCw size={16} />} حدّث</button></div>
      {err && <p className="pd-dv-dim" role="alert">{err}</p>}
      {d && (
        <>
          <h3 className="pd-dkm-h">اليوم حسب النوع</h3>
          <div className="pd-dkm">
            {Object.entries(KIND).filter(([k]) => of('#m:' + k) || of('#q:' + k)).map(([k, w]) => (
              <div key={k} className="pd-dkm-row"><span className="pd-dkm-name"><b>{w}</b></span><span className="pd-dkm-st"><b>{of('#m:' + k)} طلب موديل</b><small>{of('#q:' + k)} مرة استخدام</small></span></div>
            ))}
            {!Object.keys(KIND).some((k) => of('#m:' + k) || of('#q:' + k)) && <p className="pd-dv-dim">لسا ما في استخدام اليوم.</p>}
          </div>

          <h3 className="pd-dkm-h">انجاوب من المحفوظ</h3>
          <p className="pd-dv-dim">{kept.reduce((a, x) => a + x, 0)} سؤال: {kept[0]} بنفس الكلمات، {kept[1]} بنفس المعنى، {kept[2]} كبسوا على سؤال جاهز{asks ? ` (${Math.round((kept[2] / asks) * 100)} من كل 100 سؤال)` : ''}.</p>
          {solved > 0 && <p className="pd-dv-dim">أسئلة الامتحانات والبنك المحلولة: {solved.toLocaleString('en')}.</p>}
          <p className="pd-dv-dim">أسئلة الشرح الجاهزة: {d.ready.qs}. تجهز {d.ready.done} قسم من {d.ready.all}، ضايل {Math.max(0, d.ready.all - d.ready.done)}.</p>

          <h3 className="pd-dkm-h">كم سؤال باليوم بموديل قوي ومراجعة</h3>
          <p className="pd-dv-dim">{d.strong.n ? `حوالي ${d.strong.n}. الموديلات القوية بتعطي ${d.strong.day} طلب باليوم، وكل جواب مراجَع أخد ${d.strong.per.toFixed(1)} منها (من ${d.strong.ok} جواب آخر أسبوع).` : `الموديلات القوية بتعطي ${d.strong.day} طلب باليوم. لسا ما في أجوبة مراجَعة كفاية عشان نحسب كم سؤال.`}</p>

          <h3 className="pd-dkm-h">الموديلات اليوم</h3>
          <div className="pd-dkm">
            {d.models.map((m) => {
              const day = m.google ? pacific : d.day, end = get('!x:' + m.id, day), n0 = get('*' + m.id, day), used = n0 >= 1e6 ? get('!n:' + m.id, day) : n0;
              return (n0 || end) ? (
                <div key={m.id} className={'pd-dkm-row ' + (end || n0 >= 1e6 ? 'warn' : 'ok')}>
                  <span className="pd-dkm-name"><b>{NAME[m.id] || m.id}</b>{m.strong && <small>قوي</small>}</span>
                  <span className="pd-dkm-st"><b>{end ? `خلص الساعة ${clock(end)}` : n0 >= 1e6 ? 'مش متاح اليوم' : 'لسا فيه'}</b><small>{used} من {m.cap}{m.real ? ` · أعطى ${m.real} بأكتر يوم` : ''}</small></span>
                </div>
              ) : null;
            })}
          </div>
        </>
      )}
    </section>
  );
}
