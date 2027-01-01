import React, { useState } from 'react';
import { Flag, LoaderCircle, Check, X, RotateCcw } from 'lucide-react';
import { twPost } from '@/lib/tweaks';

/* «أخطاء Quack» on /dev (owner, 2026-12-21, step 7 of «كيف ممكن نخليه مضمون»): what students reported with «بلّغ عن غلط».
   A developer writes the right answer; it goes in duck_fix (workers/transfer/src/duckTrust.js), and from then on the same
   question (the same words, whatever the punctuation) gets that answer, marked «مصحّح من فريق الموقع», before the cache
   and without asking a model. «شيل التصحيح» takes it back. */

const when = (at) => new Date(at).toLocaleString('ar', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function DuckReports() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [fix, setFix] = useState({});   // report id → the text being written
  const load = () => {
    setBusy(true); setErr('');
    twPost('/duck/reports').then(setData).catch((e) => setErr(e.code === 'dev' ? 'هالحساب مش من المطورين.' : 'ما زبط، تأكد من النت.')).finally(() => setBusy(false));
  };
  const act = async (body) => { setBusy(true); try { await twPost('/duck/fix', body); load(); } catch { setErr('ما انحفظ.'); setBusy(false); } };
  const fresh = data ? data.reports.filter((r) => r.state === 'new') : [];
  return (
    <section className="pd-dv-card">
      <h2><Flag size={18} /> أخطاء «Quack»</h2>
      <p className="pd-dv-dim">اللي بلّغ عنه الطلاب. اكتب الجواب الصح واحفظه: نفس السؤال بيوصله جوابك لكل الطلاب، عليه «مصحّح من فريق الموقع»، وبدون ما يسأل موديل.</p>
      <button type="button" className="pd-dv-go" disabled={busy} onClick={load}>{busy ? <LoaderCircle size={16} className="pd-dk-spin" /> : <RotateCcw size={16} />} {data ? 'حدّث' : 'افتح البلاغات'}</button>
      {err && <p className="pd-dv-dim">{err}</p>}
      {data && (
        <>
          <p className="pd-dv-dim">{fresh.length} بلاغ جديد · {data.fixes.length} تصحيح شغّال</p>
          <div className="pd-dkm">
            {data.reports.map((r) => (
              <div key={r.id} className={'pd-dkr ' + r.state}>
                <small>{when(r.at)} · {r.by || '؟'}{r.mode ? ' · ' + r.mode : ''}{r.state !== 'new' ? ' · ' + (r.state === 'fixed' ? 'انصلح' : 'انشال') : ''}</small>
                <b dir="auto">{r.q}</b>
                <p dir="auto" className="pd-dkr-note">{r.note}</p>
                <details><summary>جواب Quack</summary><p dir="auto" className="pd-dkr-a">{r.a}</p></details>
                {r.state === 'new' && (
                  <>
                    <textarea dir="auto" rows={4} placeholder="الجواب الصح (بنفس شكل جواب Quack: نقاط، و[1] إذا من الشرح)" value={fix[r.id] ?? ''} onChange={(e) => setFix({ ...fix, [r.id]: e.target.value })} />
                    <div className="pd-dkr-acts">
                      <button type="button" className="go" disabled={busy || !(fix[r.id] || '').trim()} onClick={() => act({ rid: r.id, a: fix[r.id] })}><Check size={14} /> احفظ التصحيح</button>
                      <button type="button" disabled={busy} onClick={() => setFix({ ...fix, [r.id]: r.a })}>انسخ جواب Quack وعدّله</button>
                      <button type="button" disabled={busy} onClick={() => act({ rid: r.id, drop: 1 })}><X size={14} /> الجواب صح، شيل البلاغ</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
          {data.fixes.length > 0 && (
            <>
              <h3 className="pd-dkr-h">التصحيحات الشغّالة</h3>
              <div className="pd-dkm">
                {data.fixes.map((f) => (
                  <div key={f.k} className="pd-dkr fixed">
                    <small>{when(f.at)}{f.who ? ' · ' + f.who : ''}</small>
                    <b dir="auto">{f.q}</b>
                    <details><summary>الجواب المصحّح</summary><p dir="auto" className="pd-dkr-a">{f.a}</p></details>
                    <div className="pd-dkr-acts"><button type="button" disabled={busy} onClick={() => act({ unfix: f.k })}><X size={14} /> شيل التصحيح</button></div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
