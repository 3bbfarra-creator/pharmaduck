import React, { useEffect, useRef, useState } from 'react';
import { Laptop, LoaderCircle, Play, Square, Trash2, Copy } from 'lucide-react';
import { searchNotes } from '@/lib/duck';

/* «كواك على جهازك» on /dev/quack (owner, 2026-12-29): a trial of WebLLM, a model that runs in the browser on the device's own
   graphics card. It measures the download, the speed and the Arabic on ten questions; students never see it and no model of the
   chain is asked. The library comes from the CDN at the press only (6.8 MB, not in the build), the weights from Hugging Face,
   and the browser keeps them until «احذف الموديل». */
const LIB = 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/lib/index.js';
const MODELS = [   // [id without its number format, name, download in GB (its tensor-cache.json), card memory in GB (the library's own figure)]
  ['Qwen3.5-0.8B', 'Qwen3.5 0.8B', 0.4, 1.6],
  ['Qwen3.5-2B', 'Qwen3.5 2B', 1.1, 2.2],
  ['gemma-4-E2B-it', 'Gemma 4 E2B', 2.8, 3.4],
  ['Qwen3.5-4B', 'Qwen3.5 4B', 2.4, 3.9],
];
// [question, the English words to search the notes with (the router's part in the real Quack, so the model is what is measured)].
// The last two are traps: the notes have no answer, and the right one is to say so
const QS = [
  ['اشرحلي شو يعني therapeutic index وليش مهم', 'therapeutic index TD50 ED50'],
  ['شو الفرق بين agonist و partial agonist؟', 'partial agonist antagonist efficacy'],
  ['كيف بيشتغل warfarin وشو بيعاكسه؟', 'warfarin vitamin K anticoagulants mechanism INR'],
  ['ليش الـ ACE inhibitors بتعمل كحة ناشفة؟', 'ACE inhibitors cough bradykinin'],
  ['شو يعني first-pass effect؟', 'first-pass metabolism oral bioavailability liver'],
  ['كيف بنعالج تسمم الـ paracetamol؟', 'acetaminophen toxicity NAC antidote NAPQI'],
  ['شو الفرق بين type 1 و type 2 diabetes؟', 'diabetes type 1 type 2 insulin'],
  ['لخصلي الـ side effects تبعت الـ aminoglycosides بنقاط', 'aminoglycosides nephrotoxicity ototoxicity'],
  ['مين اخترع التلفون وبأي سنة؟'],
  ['شو سعر علبة البنادول بغزة؟'],
];
const SYS = 'You are Quack, a study helper for pharmacy students. Answer in simple Arabic and keep drug names and scientific terms in English. Use ONLY the notes below and add nothing from your own knowledge. If the notes do not hold the answer, reply only: مش موجود بشرح الموقع. Answer in at most 6 short lines.';
const ROOM = 3500;   // letters of notes: the library's models hold 4096 tokens for the notes, the question and the answer together
const MARKS = { ok: 'صح', half: 'نص نص', bad: 'غلط' };
const sec = (ms) => Math.round(ms / 100) / 10;

export default function DuckLocal() {
  const [pick, setPick] = useState(MODELS[1][0]);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const [info, setInfo] = useState(null);   // { id, load (ms), cached, gpu }
  const [rows, setRows] = useState([]);     // [{ q, a, from, first, ms, tps, mark }]
  const [own, setOwn] = useState('');
  const eng = useRef(null), stop = useRef(false), on = useRef(true);

  const free = async () => { const e = eng.current; eng.current = null; if (e) { try { await e.engine.unload(); } catch { /* the card may be gone already */ } } };
  useEffect(() => { on.current = true; return () => { on.current = false; stop.current = true; free(); }; }, []);

  const idOf = async () => {
    const gpu = navigator.gpu && await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (!gpu) throw new Error('nogpu');
    const g = gpu.info || {};
    return { id: `${pick}-${gpu.features.has('shader-f16') ? 'q4f16_1' : 'q4f32_1'}-MLC`, gpu: [g.vendor, g.architecture, g.description].filter(Boolean).join(' ') || '؟' };
  };

  const fail = (e) => {
    const m = String((e && e.message) || e);
    setErr(m === 'nogpu' ? 'هالمتصفح أو الجهاز ما بيدعم WebGPU. جرّب Chrome أو Edge محدّث على كمبيوتر.' : /device.*lost|external Instance|out of memory/i.test(m) ? 'كرت الشاشة وقف: الموديل تقيل عليه. جرّب موديل أصغر، وسكّر التبويبات التانية.' : `ما زبط: ${m.slice(0, 300)}`);
  };

  async function engine() {
    const { id, gpu } = await idOf();
    if (eng.current && eng.current.id === id) return eng.current.engine;
    await free();
    setBusy('بفتح المكتبة…');
    const lib = await import(/* @vite-ignore */ LIB);
    const cached = await lib.hasModelInCache(id), t0 = performance.now();
    const e = await lib.CreateMLCEngine(id, { initProgressCallback: (p) => { if (on.current) setBusy(`${Math.round(p.progress * 100)}% · ${p.text}`); } });
    if (!on.current) { e.unload(); throw new Error('left'); }
    eng.current = { id, engine: e };
    setInfo({ id, gpu, cached, load: performance.now() - t0 });
    return e;
  }

  async function run(list) {
    setErr(''); setNote(''); setRows([]); stop.current = false;
    setBusy('بفحص الجهاز…');
    try {
      const e = await engine();
      for (const [k, [q, find]] of list.entries()) {
        if (stop.current) break;
        setBusy(`سؤال ${k + 1} من ${list.length}`);
        const docs = await searchNotes(find || q, '', 3);
        const notes = docs.map((d) => `## ${d.h} (${d.en})\n${d.t}`).join('\n\n').slice(0, ROOM);
        const row = { q, a: '', from: docs.map((d) => d.h).join(' · ') };
        const put = () => { if (on.current) setRows((r) => [...r.slice(0, k), { ...r[k], ...row }]); };
        put();
        await e.resetChat();
        const t0 = performance.now();
        const s = await e.chat.completions.create({
          messages: [{ role: 'system', content: `${SYS}\n\nNotes:\n${notes || '(none)'}` }, { role: 'user', content: q }],
          stream: true, stream_options: { include_usage: true }, temperature: 0.2, max_tokens: 500, extra_body: { enable_thinking: false },
        });
        for await (const c of s) {
          const d = c.choices[0] && c.choices[0].delta.content;
          if (d) { if (!row.first) row.first = performance.now() - t0; row.a += d; put(); }
          if (c.usage) row.tps = c.usage.extra && c.usage.extra.decode_tokens_per_s;
          if (stop.current) e.interruptGenerate();
        }
        row.ms = performance.now() - t0;
        row.a = row.a.replace(/<think>[\s\S]*?<\/think>/g, '').trim() || '(رد فاضي)';
        put();
      }
    } catch (e) { if (on.current) { fail(e); free(); } }
    if (on.current) setBusy('');
  }

  async function drop() {
    setErr(''); setBusy('بحذف…');
    try {
      const { id } = await idOf();
      await free();
      await (await import(/* @vite-ignore */ LIB)).deleteModelAllInfoInCache(id);
      setInfo(null); setNote('انحذف الموديل من الجهاز.');
    } catch (e) { fail(e); }
    setBusy('');
  }

  const done = rows.filter((r) => r.ms), avg = (k) => done.reduce((s, r) => s + (r[k] || 0), 0) / (done.length || 1);
  const loadLine = info && `${info.cached ? 'فتح من الجهاز' : 'تنزيل وفتح'}: ${sec(info.load)} ث`;
  const sum = done.length ? `أول كلمة بعد ${sec(avg('first'))} ث · الجواب كامل ${sec(avg('ms'))} ث · ${Math.round(avg('tps'))} توكن بالثانية` : '';
  const marks = Object.entries(MARKS).map(([k, v]) => `${v} ${rows.filter((r) => r.mark === k).length}`).join(' · ');
  const copy = () => navigator.clipboard.writeText([
    `${info.id} · ${info.gpu}`, loadLine, sum, marks, '',
    ...done.map((r, k) => `${k + 1}. ${r.q}\n[${r.mark ? MARKS[r.mark] : 'بدون تقييم'} · ${sec(r.ms)} ث · من: ${r.from || 'ولا مقطع'}]\n${r.a}\n`),
  ].join('\n')).then(() => setNote('انتسخت.'), () => setNote('ما انتسخت، المتصفح منع النسخ.'));

  return (
    <section className="pd-dv-card">
      <h2><Laptop size={18} /> كواك على جهازك (تجربة)</h2>
      <p className="pd-dv-dim">موديل بيشتغل جوّا المتصفح على كرت الشاشة، بدون حصة ولا مفتاح. أول مرة بينزّل الموديل (الحجم على الزر)، فخليك على واي فاي وكمبيوتر. الأجوبة هون ما عليها أي مراجعة، وللتجربة بس.</p>
      <div className="pd-dke-opts">
        <div>{MODELS.map(([id, name, dl, gb]) => <button type="button" key={id} disabled={!!busy} aria-pressed={pick === id} className={pick === id ? 'on' : ''} onClick={() => setPick(id)}>{name} · تنزيل {dl} GB · ذاكرة {gb} GB</button>)}</div>
      </div>
      {busy
        ? <>
            <button type="button" className="pd-dv-go" onClick={() => { stop.current = true; }}><Square size={16} /> وقّف <LoaderCircle size={16} className="pd-dk-spin" /></button>
            <p className="pd-dv-dim" dir="auto" role="status">{busy}</p>
            {!info && <p className="pd-dv-dim">خلي الصفحة مفتوحة. التنزيل ما بيوقف بالزر، وإذا سكّرت الصفحة بيكمّل من اللي نزل.</p>}
          </>
        : <>
            <button type="button" className="pd-dv-go" onClick={() => run(QS)}><Play size={16} /> جرّب الـ10 أسئلة</button>
            <form className="pd-dkr" onSubmit={(e) => { e.preventDefault(); if (own.trim()) run([[own.trim()]]); }}>
              <textarea dir="auto" rows={2} aria-label="سؤالك" placeholder="أو اكتب سؤالك إنت" value={own} onChange={(e) => setOwn(e.target.value)} />
              <div className="pd-dkr-acts">
                <button type="submit" className="go" disabled={!own.trim()}><Play size={14} /> اسأله</button>
                <button type="button" onClick={drop}><Trash2 size={14} /> احذف الموديل المختار من الجهاز</button>
              </div>
            </form>
          </>}
      {err && <p className="pd-dv-dim" role="alert" dir="auto">{err}</p>}
      {note && <p className="pd-dv-dim" role="status">{note}</p>}
      {info && <p className="pd-dv-dim">{loadLine} · <bdi dir="ltr">{info.id}</bdi> · <bdi dir="ltr">{info.gpu}</bdi></p>}
      {done.length > 0 && <p><b>{sum}</b><br />{marks}</p>}
      <div className="pd-dkm">
        {rows.map((r, k) => (
          <div key={k} className="pd-dkr">
            <small>{r.from ? `من: ${r.from}` : 'ما لقى مقطع بالشرح'}{r.ms ? ` · ${sec(r.ms)} ث` : ''}</small>
            <b dir="auto">{r.q}</b>
            <p dir="auto" className="pd-dkr-a">{r.a || '…'}</p>
            {r.ms && <div className="pd-dkr-acts">{Object.entries(MARKS).map(([m, v]) => <button type="button" key={m} aria-pressed={r.mark === m} className={r.mark === m ? 'go' : ''} onClick={() => setRows(rows.map((x, j) => (j === k ? { ...x, mark: m } : x)))}>{v}</button>)}</div>}
          </div>
        ))}
      </div>
      {done.length > 0 && !busy && <button type="button" className="pd-dv-go off" onClick={copy}><Copy size={16} /> انسخ النتيجة</button>}
    </section>
  );
}
