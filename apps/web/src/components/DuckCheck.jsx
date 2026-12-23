import React, { useState } from 'react';
import { Bot, LoaderCircle, CircleCheck, CircleX, CircleMinus, CircleAlert } from 'lucide-react';
import { twPost } from '@/lib/tweaks';

/* «موديلات البطة» on /dev (owner, 2026-12-20: «ضيف الفحص للوحة المطورين»): asks the worker's /duck/check, which sends
   one tiny question to every provider of the duck's chain (workers/transfer/src/duck.js CHAIN) and returns whether it
   answered, how fast, and today's use against its cap. One check costs one request per provider. */

const NAME = { gemini: 'Gemini Flash-Lite', mistral: 'Mistral Saba', gemini2: 'Gemini Flash', gemma: 'Gemma 4 26B (Google)', gemma4: 'Gemma 4 31B (Google)', hydrogen: 'Gemini 4 Hydrogen', gemini36: 'Gemini 3.6 Flash', gemini3p: 'Gemini 3 Flash Preview', gemini31: 'Gemini 3.1 Flash-Lite', particle: 'Kilo · Particle-1', kilo: 'Kilo · INTELLECT-4 / Solar', glyph: 'Kilo · Glyph Cluster', beam: 'Kilo · Beam', glmv: 'Z.ai · GLM-4.6V (صور)', vaaya: 'DeepSeek V4.1 Flash (Vaaya)', clod: 'Gemma 4 31B (CLōD)', helium: 'Gemini Helium', zai: 'Z.ai · GLM Flash', cerebras: 'Cerebras', groq: 'Groq · GPT-OSS 20B', groq2: 'Groq · GPT-OSS 120B', qwen: 'Groq · Qwen 3', llama4: 'Groq (4)', sambanova: 'SambaNova · DeepSeek', sambanova2: 'SambaNova · Qwen', ollama: 'Ollama Cloud', openrouter: 'OpenRouter · GLM', openrouter2: 'OpenRouter · INTELLECT-4', cf: 'Cloudflare · Llama 3.3', cf2: 'Cloudflare · Qwen', cf3: 'Cloudflare · Llama 4' };
const SVC = { reads: 'قراءات قاعدة البيانات اليوم', route: 'الموجّه الذكي', route2: 'الموجّه · Gemini (لما الصغير مش متأكد)', 'web-google': 'بحث الإنترنت · Google', 'web-tavily': 'بحث الإنترنت · Tavily (اختياري)', 'web-free': 'بحث الإنترنت · Wikipedia وEurope PMC', pubmed: 'الدراسات · PubMed', europepmc: 'الدراسات · Europe PMC', crossref: 'فحص العناوين · Crossref', openalex: 'الدراسات · OpenAlex (اختياري)' };
const STATE = {
  ok: ['شغّال', CircleCheck, 'ok'],
  nokey: ['ما في مفتاح', CircleMinus, 'off'],
  full: ['خلص يومه', CircleAlert, 'warn'],
  busy: ['مزحوم عندهم، بيجرّب غيره', CircleAlert, 'warn'],
  empty: ['رد فاضي', CircleAlert, 'warn'],
  error: ['ما زبط', CircleX, 'bad'],
  nomodel: ['الموديل مش متوفر', CircleX, 'bad'],
};

export default function DuckCheck() {
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState(null);
  const [svc, setSvc] = useState([]);
  const [err, setErr] = useState('');
  // in parts, because one call to the worker may ask only so many models (CHECK_N in duck.js); each part shows as it comes
  const run = async () => {
    setBusy(true); setErr(''); setRows(null); setSvc([]);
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
        twPost('/duck/check', { svc: 1 }).then((r) => setSvc(r.svc || [])).catch(fail),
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
                  {r.code && <code className="pd-dkm-err" dir="ltr">{r.code}</code>}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
