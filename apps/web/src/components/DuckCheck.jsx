import React, { useState } from 'react';
import { Bot, LoaderCircle, CircleCheck, CircleX, CircleMinus, CircleAlert } from 'lucide-react';
import { twPost } from '@/lib/tweaks';
import { NAME } from '@/lib/duckEvalRun';

/* «موديلات البطة» on /dev (owner, 2026-12-20: «ضيف الفحص للوحة المطورين»): asks the worker's /duck/check, which sends
   one tiny question to every provider of the duck's chain (workers/transfer/src/duck.js CHAIN) and returns whether it
   answered, how fast, and today's use against its cap. One check costs one request per provider. */

const SVC = { reads: 'قراءات قاعدة البيانات اليوم', route: 'الموجّه الذكي', route2: 'الموجّه · Gemini (لما الصغير مش متأكد)', vercel: 'الموجّه · Vercel (لما تخلص حصة Cloudflare)', 'web-google': 'بحث الإنترنت · Google', 'web-tavily': 'بحث الإنترنت · Tavily (اختياري)', 'web-free': 'بحث الإنترنت · Wikipedia وEurope PMC', pubmed: 'الدراسات · PubMed', europepmc: 'الدراسات · Europe PMC', crossref: 'فحص العناوين · Crossref', openalex: 'الدراسات · OpenAlex (اختياري)' };
const STATE = {
  ok: ['شغّال', CircleCheck, 'ok'],
  nokey: ['ما في مفتاح', CircleMinus, 'off'],
  off: ['موقوف لحد النشر', CircleMinus, 'off'],
  full: ['خلص يومه', CircleAlert, 'warn'],
  spent: ['خلص رصيد الشهر', CircleAlert, 'warn'],
  busy: ['مزحوم عندهم، بيجرّب غيره', CircleAlert, 'warn'],
  empty: ['رد فاضي', CircleAlert, 'warn'],
  error: ['ما زبط', CircleX, 'bad'],
  nomodel: ['الموديل مش متوفر', CircleX, 'bad'],
};

// Workers AI's free day by what Quack asked for (workers/transfer/src/duckNeurons.js, owner, 2026-12-24)
const JOB = { route: 'الراوتر', best: 'اختيار المقاطع (best)', allergy: 'قراءة الحساسية', webq: 'صياغة بحث النت', left: 'الأجزاء الناقصة', hint: 'فحص التلميحات', mem: 'الذاكرة', mean: 'البحث بالمعنى', same: 'السؤال المكرر', notes: 'فهرسة الشرح' };
// Vercel's rows (vercel_route, vercel_best) have no neurons: their own line, in dollars (`d`, millionths)
const jobsOf = (d, dev) => Object.entries(d).filter(([k, x]) => x && x.n && k.startsWith('dev_') === dev && !/vercel_/.test(k)).map(([k, x]) => [k.replace('dev_', ''), x]).sort((a, b) => b[1].u - a[1].u);
const vercelOf = (d) => Object.entries(d).filter(([k, x]) => x && x.n && /vercel_/.test(k)).reduce((a, [, x]) => ({ n: a.n + x.n, f: a.f + (x.f || 0), d: a.d + (x.d || 0) }), { n: 0, f: 0, d: 0 });
const sum = (l, k) => l.reduce((a, [, x]) => a + (x[k] || 0), 0), num = (n, d = 0) => n.toLocaleString('en', { maximumFractionDigits: d });
function Neurons({ days, free }) {
  const [at, setAt] = useState(0);
  const d = days[at];
  if (!d) return <p className="pd-dv-dim">عدّاد الـ neurons: لسا ما في طلبات مسجلة.</p>;
  const st = jobsOf(d, false), dev = jobsOf(d, true), u = sum(st, 'u'), per = d.q ? u / d.q : 0, vc = vercelOf(d);
  return (
    <>
      <p className="pd-dv-dim">وين بتروح حصة Workers AI (‏{num(free)} neuron باليوم)</p>
      <div className="pd-dv-row">{days.map((x, k) => <button type="button" key={x.day} className={'pd-dv-go' + (k === at ? '' : ' off')} aria-pressed={k === at} onClick={() => setAt(k)}><span dir="ltr">{x.day.slice(5)}</span></button>)}</div>
      <p className="pd-dv-dim">{num(u + sum(dev, 'u'))} neuron من {num(free)}{per ? ` · ${num(d.q)} سؤال طالب · لكل سؤال ${num(sum(st, 'n') / d.q, 1)} طلب و${num(per, 1)} neuron · الحصة بتكفي حوالي ${num(Math.floor(free / per))} سؤال` : ' · لسا ما في أسئلة طلاب'}</p>
      <div className="pd-dkm">
        {[...st, ...(dev.length ? [['dev', { n: sum(dev, 'n'), i: sum(dev, 'i'), o: sum(dev, 'o'), u: sum(dev, 'u'), e: sum(dev, 'e'), f: sum(dev, 'f') }]] : [])].map(([k, x]) => (
          <div key={k} className="pd-dkm-row">
            <span className="pd-dkm-name"><b>{k === 'dev' ? 'تجارب المطورين والنشر' : JOB[k] || k}</b><small>{num(x.i)} توكن داخل · {num(x.o)} طالع{x.e ? ` · ${x.e >= x.n - (x.f || 0) ? 'تقدير' : `${num(x.e)} منهم تقدير`}` : ''}</small></span>
            <span className="pd-dkm-st"><b>{num(x.u, 1)} neuron</b><small>{num(x.n)} طلب{x.f ? ` · فشل ${num(x.f)}` : ''}</small></span>
          </div>
        ))}
      </div>
      {vc.n > 0 && <p className="pd-dv-dim">Vercel بهاليوم: {num(vc.n)} طلب{vc.f ? ` · فشل ${num(vc.f)}` : ''} · ${num(vc.d / 1e6, 4)}</p>}
      <p className="pd-dv-dim">التوكنز والـ neurons من رد Cloudflare نفسه. اللي مكتوب عليه «تقدير» ما رجع معه عدد، فانحسب من طول النص وسعر الموديل.</p>
    </>
  );
}

export default function DuckCheck() {
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState(null);
  const [svc, setSvc] = useState([]);
  const [ai, setAi] = useState(null);
  const [err, setErr] = useState('');
  // in parts, because one call to the worker may ask only so many models (CHECK_N in duck.js); each part shows as it comes
  const run = async () => {
    setBusy(true); setErr(''); setRows(null); setSvc([]); setAi(null);
    const fail = (e) => setErr(e.code === 'dev' ? 'هالحساب مش من المطورين.' : e.code === 'duck' ? 'صار خلل بالسيرفر، مش من النت عندك.' : 'ما زبط، تأكد من النت.');
    const got = {};
    const put = (from, j) => { got[from] = j.rows || []; setRows(Object.keys(got).sort((x, y) => x - y).flatMap((k) => got[k])); };
    try {
      const j = await twPost('/duck/check', { from: 0 });
      put(0, j);
      const rest = [];
      for (let k = j.n; j.n && k < j.all; k += j.n) rest.push(k);
      await Promise.all([
        ...rest.map((k) => twPost('/duck/check', { from: k }).then((r) => put(k, r)).catch(fail)),
        twPost('/duck/check', { svc: 1 }).then((r) => { setSvc(r.svc || []); setAi(r.ai ? r : null); }).catch(fail),
      ]);
    } catch (e) { fail(e); }
    setBusy(false);
  };
  const ok = rows ? rows.filter((r) => r.state === 'ok') : [];
  return (
    <section className="pd-dv-card">
      <h2><Bot size={18} /> موديلات «Quack»</h2>
      <p className="pd-dv-dim">بيسأل كل موديل سؤال صغير هلأ وبيحكيلك مين شغّال، وكم انستخدم من يومه. الترتيب هو ترتيب البطة: لما واحد يخلص بتنتقل للي بعده.</p>
      <button type="button" className="pd-dv-go" disabled={busy} onClick={run}>
        {busy ? <LoaderCircle size={16} className="pd-dk-spin" /> : <Bot size={16} />} افحص الموديلات
      </button>
      {err && <p className="pd-dv-dim">{err}</p>}
      {rows && (
        <>
          <p className="pd-dv-dim">شغّال {ok.length} من {rows.length} · بيكفّوا حوالي {ok.reduce((a, r) => a + Math.max(0, r.cap - r.used), 0)} جواب كمان اليوم</p>
          <div className="pd-dkm">
            {rows.map((r) => {
              const [label, Icon, tone] = STATE[r.state] || STATE.error;
              return (
                <div key={r.id} className={'pd-dkm-row ' + tone}>
                  <Icon size={18} aria-hidden="true" />
                  <span className="pd-dkm-name">
                    <b>{NAME[r.id] || r.id}</b>
                    <small dir="ltr">{r.instead || r.model}</small>
                    {r.instead && <small>بدل {r.model} (مش متوفر)</small>}
                  </span>
                  <span className="pd-dkm-st">
                    <b>{label}{r.ms ? ` · ${(r.ms / 1000).toFixed(1)} ث` : ''}</b>
                    <small>{r.used} من {r.cap} اليوم</small>
                  </span>
                  {r.back && <small className="pd-dv-dim">حد Google المجاني: {r.lim} طلب باليوم لـ {r.of || r.model}. بيرجع الساعة {new Date(r.back).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</small>}
                  {r.code && !r.back && r.state !== 'ok' && <code className="pd-dkm-err" dir="ltr">{r.code}</code>}
                  {r.has && <code className="pd-dkm-err" dir="ltr">{'عنده: ' + r.has}</code>}
                </div>
              );
            })}
          </div>
          {svc.length > 0 && <p className="pd-dv-dim">خدمات «Quack»: الموجّه، البحث بالإنترنت، وقواعد بيانات الأبحاث</p>}
          <div className="pd-dkm">
            {svc.map((r) => {
              const [label, Icon, tone] = STATE[r.state] || STATE.error;
              return (
                <div key={r.id} className={'pd-dkm-row ' + tone}>
                  <Icon size={18} aria-hidden="true" />
                  <span className="pd-dkm-name"><b>{SVC[r.id] || r.id}</b>{r.model && <small dir="ltr">{r.model}</small>}</span>
                  <span className="pd-dkm-st"><b>{label}{r.ms ? ` · ${(r.ms / 1000).toFixed(1)} ث` : ''}</b>{r.n ? <small>{r.n} نتائج</small> : r.id === 'reads' ? <small dir="ltr">{r.say}</small> : null}</span>
                  {r.spent && <small className="pd-dv-dim">خلصت الـ5 دولار يوم {new Date(r.spent).toLocaleDateString('en-GB')}. كواك ما بيسأل Vercel لحد ما يرجع رصيد الشهر المجاني، وبيشتغل بالكلمات. ما في شراء رصيد ولا شحن تلقائي.</small>}
                  {r.credits && r.credits.balance != null && <small className="pd-dv-dim">رصيد Vercel: باقي ${num(r.credits.balance, 2)} · انصرف ${num(r.credits.used, 4)} من أول ما بلّش</small>}
                  {r.credits && r.credits.error && r.state !== 'nokey' && r.state !== 'off' && <small className="pd-dv-dim">ما قدرت أقرأ رصيد Vercel ({r.credits.error})</small>}
                  {r.code && <code className="pd-dkm-err" dir="ltr">{r.code}</code>}
                </div>
              );
            })}
          </div>
          {ai && <Neurons days={ai.ai} free={ai.free} />}
        </>
      )}
    </section>
  );
}
