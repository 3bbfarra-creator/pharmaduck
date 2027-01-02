import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { PencilRuler, Hammer, Pencil, X, EyeOff, Eye, RotateCcw, History, Search, GripVertical, ChevronUp, ChevronDown, Megaphone, ToggleLeft, Upload, Trash2, FileQuestion, KeyRound, PanelsTopLeft, Gamepad2, FileText } from 'lucide-react';
import { ArrowFwd } from '@/components/PdUi';
import { ICON_CHOICES, iconName } from '@/lib/lineIcons.js';
import { dataLoaded as hasData } from '@/lib/fixes.js';
import { openBuilt } from '@/lib/builtFix.js';
import { pickElement, ownText, patchOf, domTarget, norm, domRepass } from '@/lib/domtweaks.js';
import { SECTION_DEFAULTS, useTw, setTweak, tweakLog, undoTweak, setEditing, setPreview, discardTweaks, publishTweaks, TwIcon, flagOn } from '@/lib/tweaks.js';
import { realPath } from '@/lib/devchal';

/* «وضع التعديل» (owner, 2026-12-13): everything a developer sees, in one place (rendered once in App.jsx).
   - the dock (bottom corner, developers only): «وضع التعديل» on/off, the drafts with «انشر» (owner) and «تجاهل», the log
     with «رجّع», the announcement bar, the section switches and the question corrections;
   - the editors any part of the site opens with twEdit(spec) (lib/tweaks.js):
       {kind:'card', target, orig:{icon,title,sub}, fields?:['icon','title','sub','hidden'], label}
       {kind:'text', target, orig:{title}, label, multi?}
       {kind:'order', target:'ord:<list>', items:[{key,title}], groups?:{target:'grp:<list>', list:[{id,label}], of:{key:id}}, label}
       {kind:'q', …} is handled by components/QuestionFix.jsx.
   Every change is a draft until the owner publishes it. Styles: .pd-tw-* and .pd-dock* in index.css. */

export const SECTIONS = [   // «إظهار أقسام كاملة»: the sections a switch can show or hide (default = the site's own)
  { name: 'hosp', label: 'مستشفى البطة', note: 'اللعبة وصفحتها /duck-hospital' },
  { name: 'trip', label: 'رحلة حبّة', note: 'اللعبة وصفحتها /pill-journey (مرحلة الكبد بس)' },
  { name: 'ecg', label: 'مختبر تخطيط القلب', note: 'الصفحة /ecg وبطاقتها، والأبواب إلها من باقي الموقع' },
  { name: 'daily', label: 'دواء اليوم', note: 'الصفحة /daily-drug وزرها بالرئيسية، ولعبة «دواء اليوم» القديمة بيصير اسمها «خمّن الدواء»' },
  { name: 'members', label: 'أعضاء الموقع', note: 'الصفحة /members وزرها بالرئيسية' },
  { name: 'grad', label: 'مشروع التخرج', note: 'زر الرئيسية وعنصر القائمة' },
  { name: 'ny', label: 'رأس السنة', note: 'الطاقية وزينة الكبسولات والكونفيتي، بتختفي لحالها أول 4/1' },
  { name: 'egg', label: 'بيضة الرئيسية', note: 'البيضة وعدّادها، بتختفي لحالها أول 4/1' },
  { name: 'eggwait', label: 'البيضة: احجز دورك', note: 'بعد 6 المسا، طول ما كواك مخفي: بتفقس على «احجز دورك». لما يظهر للكل بتصير «اسأل كواك» لحالها' },
];

const ERR = { dev: 'هالحساب مش من المطورين.', admin: 'النشر لصاحب الموقع بس.', icon: 'الأيقونة مش من مجموعة الموقع.', big: 'التعديل كبير كثير.', session: 'انتهى دخولك، ادخل مرة ثانية.', net: 'ما زبط، تأكد من النت وجرّب كمان مرة.' };
const errText = (e) => ERR[(e && e.code) || 'net'] || ERR.net;
const when = (t) => { try { return new Date(t).toLocaleString('ar-EG', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
const labels = new Map();   // target → a name people understand (filled as editors open)
const nameOf = (t) => labels.get(t) || t;

function Sheet({ title, onClose, children, wide }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    document.body.classList.add('pd-sheet-lock');
    return () => { window.removeEventListener('keydown', k); document.body.classList.remove('pd-sheet-lock'); };
  }, [onClose]);
  return createPortal(
    <div className="pd-tw-back" onClick={onClose} role="presentation" data-no-fe="">
      <div className={`pd-tw-sheet${wide ? ' wide' : ''}`} dir="rtl" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header><b style={{ flex: 1 }}>{title}</b><button type="button" className="pd-tw-x" onClick={onClose} aria-label="إغلاق"><X size={18} /></button></header>
        {children}
      </div>
    </div>,
    document.body
  );
}

function useRun(onDone) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const run = async (fn) => {
    setBusy(true); setMsg('');
    try { await fn(); setBusy(false); if (onDone) onDone(); } catch (e) { setMsg(errText(e)); setBusy(false); }
  };
  return { busy, msg, run, setMsg };
}

/* ---------- a card, a menu item, a button: icon, name, line, hidden ---------- */
function CardEditor({ spec, tw, onClose }) {
  const f = spec.fields || ['icon', 'title', 'sub', 'hidden'];
  const o = spec.orig || {};
  const t = tw[spec.target];
  const [icon, setIcon] = useState((t && t.icon) || '');
  const [title, setTitle] = useState((t && t.title) || '');
  const [sub, setSub] = useState((t && t.sub) || '');
  const [hidden, setHidden] = useState(!!(t && t.hidden));
  const [q, setQ] = useState('');
  const { busy, msg, run } = useRun(onClose);
  const shown = icon || o.icon;
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return k ? ICON_CHOICES.filter((e) => (iconName(e) || '').toLowerCase().includes(k)) : ICON_CHOICES;
  }, [q]);
  const keep = (v, orig) => (v.trim() && v.trim() !== orig ? v.trim() : '');
  const save = () => run(() => setTweak(spec.target, {
    ...(f.includes('icon') ? { icon: icon && icon !== o.icon ? icon : '' } : {}),
    ...(f.includes('title') ? { title: keep(title, o.title || '') } : {}),
    ...(f.includes('sub') ? { sub: keep(sub, o.sub || '') } : {}),
    ...(f.includes('hidden') ? { hidden } : {}),
  }));
  return (
    <Sheet title={`تعديل: ${spec.label || o.title || ''}`} onClose={onClose}>
      <div className="pd-tw-head">
        {f.includes('icon') && <span className="pd-tw-prev"><TwIcon e={shown} size={26} fallback={<Pencil size={20} />} /></span>}
        <div style={{ flex: 1, minWidth: 0 }}>
          <b>{title.trim() || o.title}</b>
          {(sub.trim() || o.sub) && <small>{sub.trim() || o.sub}</small>}
        </div>
      </div>
      {f.includes('title') && <label className="pd-tw-f">الاسم<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={o.title} maxLength={60} /></label>}
      {f.includes('sub') && <label className="pd-tw-f">السطر تحت الاسم<input value={sub} onChange={(e) => setSub(e.target.value)} placeholder={o.sub} maxLength={160} /></label>}
      {f.includes('icon') && (
        <div className="pd-tw-f">
          <span>الأيقونة</span>
          <div className="pd-tw-search">
            <Search size={15} aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="دوّر بالإنجليزي: pill, heart, flask…" dir="auto" aria-label="دوّر على أيقونة" />
          </div>
          <div className="pd-tw-grid" role="radiogroup" aria-label="الأيقونة">
            {list.map((e) => (
              <button key={e} type="button" role="radio" aria-checked={shown === e} title={iconName(e)} className={shown === e ? 'on' : ''} onClick={() => setIcon(e)}>
                <TwIcon e={e} size={22} />
              </button>
            ))}
            {!list.length && <p className="pd-tw-none">ما في أيقونة بهالاسم</p>}
          </div>
        </div>
      )}
      {f.includes('hidden') && (
        <button type="button" className={`pd-tw-hide${hidden ? ' on' : ''}`} aria-pressed={hidden} onClick={() => setHidden(!hidden)}>
          {hidden ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
          {hidden ? 'مخفية عن الطلاب' : 'ظاهرة للطلاب'}
        </button>
      )}
      <Foot busy={busy} msg={msg} onSave={save} onReset={t ? () => run(() => setTweak(spec.target, { reset: true })) : null} />
    </Sheet>
  );
}

function Foot({ busy, msg, onSave, onReset, saveLabel = 'احفظ كمسودة' }) {
  return (
    <>
      {msg && <p className="pd-tw-msg">{msg}</p>}
      <div className="pd-tw-btns">
        <button type="button" className="pd-tw-save" disabled={busy} onClick={onSave}>{busy ? 'لحظة…' : saveLabel}</button>
        {onReset && <button type="button" className="pd-tw-ghost" disabled={busy} onClick={onReset}><RotateCcw size={15} aria-hidden="true" /> رجّع الأصل</button>}
      </div>
      <p className="pd-tw-note">بيبيّن للمطورين بس لحد ما صاحب الموقع ينشره.</p>
    </>
  );
}

/* ---------- anything on any page: its text, an icon, hiding it, something new next to it ---------- */
function IconPick({ value, onPick }) {
  const [q, setQ] = useState('');
  const list = useMemo(() => { const k = q.trim().toLowerCase(); return k ? ICON_CHOICES.filter((e) => (iconName(e) || '').toLowerCase().includes(k)) : ICON_CHOICES; }, [q]);
  return (
    <>
      <div className="pd-tw-search"><Search size={15} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="دوّر بالإنجليزي: star, pill, heart…" dir="auto" aria-label="دوّر على أيقونة" /></div>
      <div className="pd-tw-grid sm" role="radiogroup">
        <button type="button" role="radio" aria-checked={!value} className={!value ? 'on' : ''} onClick={() => onPick('')}><X size={16} /></button>
        {list.map((e) => <button key={e} type="button" role="radio" aria-checked={value === e} title={iconName(e)} className={value === e ? 'on' : ''} onClick={() => onPick(e)}><TwIcon e={e} size={20} /></button>)}
      </div>
    </>
  );
}
function DomEditor({ spec, tw, onClose, onFix }) {
  const [all, setAll] = useState(spec.route === '*');
  const target = domTarget(all ? '*' : spec.route, spec.tag, spec.text);
  const t = tw[target] || {};
  const d = t.data || {};
  const [text, setText] = useState(t.title || spec.text);
  const [icon, setIcon] = useState(t.icon || '');
  const [mode, setMode] = useState(d.mode || 'before');
  const [hidden, setHidden] = useState(!!t.hidden);
  const [add, setAdd] = useState(d.add || { icon: '', text: '', link: '' });
  const [tab, setTab] = useState('text');
  const { busy, msg, run, setMsg } = useRun(onClose);
  const save = () => {
    const l = (add.link || '').trim();
    if (l && !/^(\/[^\s]*|https:\/\/[^\s]+)$/.test(l)) { setMsg('الرابط لازم يبدأ بـ / (صفحة بالموقع) أو https://'); return; }
    run(async () => {
      if (all !== (spec.route === '*') && tw[domTarget(spec.route, spec.tag, spec.text)]) await setTweak(domTarget(spec.route, spec.tag, spec.text), { reset: true });
      await setTweak(target, { title: norm(text) === norm(spec.text) ? '' : text.trim(), icon, hidden,
        data: { route: all ? '*' : spec.route, tag: spec.tag, text: spec.text, mode, add: add.text || add.icon ? { icon: add.icon, text: add.text.trim(), link: l } : null } });
      domRepass();
    });
  };
  labels.set(target, spec.text.slice(0, 40));
  return (
    <Sheet title="عدّل هالإشي" onClose={onClose}>
      <p className="pd-tw-was"><small>النص الأصلي:</small> {spec.text}</p>
      <div className="pd-tw-seg">{[['text', 'النص'], ['icon', 'أيقونة'], ['add', 'أضف جنبه']].map(([k, l]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'text' && <label className="pd-tw-f">النص الجديد<textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} dir="auto" /></label>}
      {tab === 'icon' && (
        <div className="pd-tw-f">
          {spec.hasIcon && <div className="pd-tw-seg">{[['before', 'قبل النص'], ['replace', 'بدل الأيقونة اللي فيه']].map(([k, l]) => <button key={k} type="button" className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>{l}</button>)}</div>}
          <IconPick value={icon} onPick={setIcon} />
        </div>
      )}
      {tab === 'add' && (
        <div className="pd-tw-f">
          <span>إشي جديد بيبيّن بعده مباشرة (أيقونة، كلمة، أو رابط)</span>
          <input value={add.text} onChange={(e) => setAdd({ ...add, text: e.target.value })} placeholder="النص (اختياري)" dir="auto" maxLength={80} />
          <input value={add.link} onChange={(e) => setAdd({ ...add, link: e.target.value })} placeholder="رابط (اختياري): /toxicology أو https://…" dir="ltr" />
          <IconPick value={add.icon} onPick={(e) => setAdd({ ...add, icon: e })} />
        </div>
      )}
      <button type="button" className={`pd-tw-hide${hidden ? ' on' : ''}`} aria-pressed={hidden} onClick={() => setHidden(!hidden)}>
        {hidden ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}{hidden ? 'مخفي عن الطلاب' : 'ظاهر للطلاب'}
      </button>
      <label className="pd-tw-check"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> بكل صفحات الموقع (مش بس {spec.route === '*' ? 'هون' : spec.route})</label>
      {spec.q && <button type="button" className="pd-tw-ghost" onClick={() => onFix(spec.q)}><FileQuestion size={15} /> هاد سؤال أو شرح؟ صحّحه بالبيانات</button>}
      <Foot busy={busy} msg={msg} onSave={save} onReset={tw[target] ? () => run(async () => { await setTweak(target, { reset: true }); domRepass(); }) : null} />
    </Sheet>
  );
}

/* ---------- a text on a page ---------- */
function TextEditor({ spec, tw, onClose }) {
  const o = spec.orig || {};
  const t = tw[spec.target];
  const [v, setV] = useState((t && t.title) || o.title || '');
  const { busy, msg, run } = useRun(onClose);
  return (
    <Sheet title={`تعديل نص: ${spec.label || ''}`} onClose={onClose}>
      <label className="pd-tw-f">النص
        <textarea value={v} onChange={(e) => setV(e.target.value)} rows={spec.multi ? 6 : 3} dir="auto" />
      </label>
      {o.title && <p className="pd-tw-was"><small>الأصل:</small> {o.title}</p>}
      <Foot busy={busy} msg={msg} onSave={() => run(() => setTweak(spec.target, { title: v.trim() === (o.title || '').trim() ? '' : v.trim() }))}
        onReset={t ? () => run(() => setTweak(spec.target, { reset: true })) : null} />
    </Sheet>
  );
}

/* ---------- the order of a list (drag, or the arrows), and which year a challenge sits in ---------- */
function OrderEditor({ spec, onClose }) {
  const g = spec.groups;
  const start = useMemo(() => {
    if (!g) return spec.items.map((it) => ({ t: 'i', key: it.key, title: it.title }));
    const rows = [];
    for (const grp of g.list) {
      rows.push({ t: 'g', id: grp.id, title: grp.label });
      for (const it of spec.items) if ((g.of[it.key] || g.list[g.list.length - 1].id) === grp.id) rows.push({ t: 'i', key: it.key, title: it.title });
    }
    return rows;
  }, [spec, g]);
  const [rows, setRows] = useState(start);
  const [drag, setDrag] = useState(null);   // the key being dragged
  const box = useRef(null);
  const { busy, msg, run } = useRun(onClose);
  const move = (from, to) => setRows((r) => {
    if (to < (g ? 1 : 0) || to >= r.length || from === to) return r;
    const n = r.slice(); const [x] = n.splice(from, 1); n.splice(to, 0, x); return n;
  });
  const onDown = (e, key) => { e.preventDefault(); setDrag(key); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ok */ } };
  const onMove = (e) => {
    if (!drag || !box.current) return;
    const els = [...box.current.querySelectorAll('[data-row]')];
    const from = rows.findIndex((r) => r.key === drag);
    let to = from;
    els.forEach((el, i) => { const b = el.getBoundingClientRect(); if (e.clientY > b.top + b.height / 2) to = i >= from ? i : i + 1; });
    if (e.clientY < (els[0] && els[0].getBoundingClientRect().top + 8)) to = g ? 1 : 0;
    to = Math.min(Math.max(to, g ? 1 : 0), rows.length - 1);
    if (to !== from) move(from, to);
  };
  const save = () => run(async () => {
    const order = rows.filter((r) => r.t === 'i').map((r) => r.key);
    await setTweak(spec.target, { data: order });
    if (g) {
      const of = {}; let cur = null;
      for (const r of rows) { if (r.t === 'g') cur = r.id; else of[r.key] = cur; }
      await setTweak(g.target, { data: of });
    }
  });
  return (
    <Sheet title={`رتّب: ${spec.label || ''}`} onClose={onClose}>
      <p className="pd-tw-help">اسحب من المقبض <GripVertical size={14} aria-hidden="true" style={{ verticalAlign: 'middle' }} /> أو استعمل الأسهم.{g ? ' سحب تحدي لتحت عنوان سنة ثانية بينقله إلها.' : ''}</p>
      <ul className="pd-tw-ord" ref={box} onPointerMove={onMove} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}>
        {rows.map((r, i) => (r.t === 'g'
          ? <li key={'g' + r.id} className="g" data-row="">{r.title}</li>
          : (
            <li key={r.key} data-row="" className={drag === r.key ? 'drag' : ''}>
              <span className="h" onPointerDown={(e) => onDown(e, r.key)} aria-hidden="true"><GripVertical size={18} /></span>
              <span className="t">{r.title}</span>
              <button type="button" onClick={() => move(i, i - 1)} aria-label={`طلّع ${r.title}`}><ChevronUp size={16} /></button>
              <button type="button" onClick={() => move(i, i + 1)} aria-label={`نزّل ${r.title}`}><ChevronDown size={16} /></button>
            </li>
          )))}
      </ul>
      <Foot busy={busy} msg={msg} onSave={save} onReset={() => run(async () => { await setTweak(spec.target, { reset: true }); if (g) await setTweak(g.target, { reset: true }); })} />
    </Sheet>
  );
}

/* ---------- the announcement bar ---------- */
function BannerEditor({ tw, onClose }) {
  const t = tw['banner:main'];
  const d = (t && t.data) || {};
  const [text, setText] = useState((t && t.title) || '');
  const [link, setLink] = useState(d.link || '');
  const [until, setUntil] = useState(d.until || '');
  const [sub, setSub] = useState(d.sub || '');
  const { busy, msg, run, setMsg } = useRun(onClose);
  const save = () => {
    const l = link.trim();
    if (l && !/^(\/[^\s]*|https:\/\/[^\s]+)$/.test(l)) { setMsg('الرابط لازم يبدأ بـ / (صفحة بالموقع) أو https://'); return; }
    run(() => setTweak('banner:main', { title: text.trim(), hidden: !text.trim(), data: { sub: sub.trim(), link: l, until, v: Date.now() } }));
  };
  return (
    <Sheet title="شريط الإعلان" onClose={onClose}>
      <p className="pd-tw-help">بيطلع بالصفحة الرئيسية تحت الآية، بنفس شكل شريط الإعلانات القديم.</p>
      <label className="pd-tw-f">نص الإعلان<textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} dir="auto" maxLength={120} placeholder="مثلاً: نزل تحدي علم السموم" /></label>
      <label className="pd-tw-f">سطر صغير تحته (اختياري)<input value={sub} onChange={(e) => setSub(e.target.value)} dir="auto" maxLength={160} placeholder="حلّ أسئلة السنوات وشوف الشرح" /></label>
      <label className="pd-tw-f">رابط (اختياري)<input value={link} onChange={(e) => setLink(e.target.value)} dir="ltr" placeholder="/toxicology" /></label>
      <label className="pd-tw-f">بيختفي بعد (اختياري)<input type="date" value={until} onChange={(e) => setUntil(e.target.value)} dir="ltr" /></label>
      <Foot busy={busy} msg={msg} onSave={save} onReset={t ? () => run(() => setTweak('banner:main', { reset: true })) : null} />
    </Sheet>
  );
}

/* ---------- whole sections on or off ---------- */
function FlagsEditor({ tw, onClose }) {
  const { busy, msg, run } = useRun();
  return (
    <Sheet title="الأقسام" onClose={onClose}>
      <p className="pd-tw-help">قسم مطفي ما بيبيّن للطلاب. التغيير بيصير مسودة لحد ما ينتشر.</p>
      <ul className="pd-tw-flags">
        {SECTIONS.map((s) => {
          const dflt = !!SECTION_DEFAULTS[s.name];
          const on = flagOn(tw, s.name, dflt);
          return (
            <li key={s.name}>
              <div style={{ flex: 1 }}><b>{s.label}</b><small>{s.note}{on === dflt ? '' : ' · غيّرته عن الأصل'}</small></div>
              <button type="button" className={`pd-tw-sw${on ? ' on' : ''}`} role="switch" aria-checked={on} aria-label={s.label} disabled={busy}
                onClick={() => run(() => (!on === dflt ? setTweak('flag:' + s.name, { reset: true }) : setTweak('flag:' + s.name, { data: { on: !on } })))}><i /></button>
            </li>
          );
        })}
      </ul>
      {msg && <p className="pd-tw-msg">{msg}</p>}
    </Sheet>
  );
}

/* ---------- drafts: publish (owner) or drop ---------- */
function Drafts({ st, onClose }) {
  const { busy, msg, run, setMsg } = useRun();
  const list = Object.entries(st.draft || {});
  return (
    <Sheet title="التعديلات اللي لسا مش منشورة" onClose={onClose}>
      {!list.length && <p className="pd-tw-none">ما في مسودات. كل إشي منشور.</p>}
      <ul className="pd-tw-log">
        {list.map(([k, d]) => (
          <li key={k}>
            <div style={{ flex: 1, minWidth: 0 }}><b>{nameOf(k)}</b> <span>{d.gone ? 'رجّعها للأصل' : d.hidden ? 'إخفاء' : 'تعديل'}</span><small dir="ltr">{k}</small></div>
            <button type="button" className="pd-tw-ghost" disabled={busy} onClick={() => run(() => discardTweaks(k))} aria-label={`تجاهل ${nameOf(k)}`}><Trash2 size={15} /></button>
          </li>
        ))}
      </ul>
      {msg && <p className="pd-tw-msg">{msg}</p>}
      {list.length > 0 && (
        <div className="pd-tw-btns">
          {st.admin
            ? <button type="button" className="pd-tw-save" disabled={busy} onClick={() => run(async () => { const n = await publishTweaks(); setMsg(`✓ انتشر ${n} تعديل`); })}><Upload size={16} aria-hidden="true" /> انشر على الموقع</button>
            : <p className="pd-tw-note" style={{ flex: 1 }}>صاحب الموقع بينشرها.</p>}
          <button type="button" className="pd-tw-ghost" disabled={busy} onClick={() => run(() => discardTweaks())}>تجاهل الكل</button>
        </div>
      )}
    </Sheet>
  );
}

function Log({ onClose }) {
  const [st, setSt] = useState({ loading: true });
  const [busy, setBusy] = useState(0);
  const load = () => tweakLog().then((log) => setSt({ log })).catch((e) => setSt({ error: errText(e) }));
  useEffect(() => { load(); }, []);
  const say = (w) => {
    if (w.publish) return `نشر ${w.publish} تعديل`;
    if (w.discard) return 'تجاهل مسودة';
    if (w.reset) return 'رجّعها للأصل';
    const p = [];
    if (w.icon) p.push('غيّر الأيقونة');
    if (w.title) p.push(`«${String(w.title).slice(0, 40)}»`);
    if (w.sub) p.push('غيّر السطر');
    if (w.data) p.push('غيّر الترتيب أو التفاصيل');
    if (w.hidden) p.push('خبّاها'); else if (w.before && w.before.hidden) p.push('أظهرها');
    return p.join('، ') || 'تعديل';
  };
  return (
    <Sheet title="سجل التعديلات" onClose={onClose}>
      {st.loading && <p className="pd-tw-none">لحظة…</p>}
      {st.error && <p className="pd-tw-msg">{st.error}</p>}
      {st.log && !st.log.length && <p className="pd-tw-none">لسا ما في تعديلات.</p>}
      {st.log && st.log.length > 0 && (
        <ul className="pd-tw-log">
          {st.log.map((x) => (
            <li key={x.id}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{x.by}</b> <span>{say(x.what)}</span>
                <small><span dir="ltr">{x.target === '*' ? '' : nameOf(x.target)}</span> · {when(x.at)}</small>
              </div>
              {x.target !== '*' && !x.what.discard && (
                <button type="button" className="pd-tw-ghost" disabled={!!busy} onClick={async () => { setBusy(x.id); try { await undoTweak(x); await load(); } catch (e) { setSt((s) => ({ ...s, error: errText(e) })); } setBusy(0); }}>
                  {busy === x.id ? '…' : 'رجّع'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

/* ---------- the layer: dock + whichever editor is open ---------- */
export default function DevLayer({ QuestionFix }) {
  const st = useTw();
  const navigate = useNavigate();
  const [open, setOpen] = useState(null);   // a spec, or {kind:'drafts'|'log'|'banner'|'flags'|'qfix'}
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const on = (e) => { const s = e.detail || {}; if (s.target && s.label) labels.set(s.target, s.label); setOpen(s); setMenu(false); };
    window.addEventListener('pd:tw-edit', on);
    return () => window.removeEventListener('pd:tw-edit', on);
  }, []);
  /* «عدّل أي إشي» (owner, 2026-12-13): in «وضع التعديل» a tap on any text of any page opens its editor (lib/domtweaks.js);
     things with their own editor (a frame of their own, data-tw-ed) keep it. Inside a challenge the editor also offers
     «صحّح سؤال أو شرح» for that text. */
  useEffect(() => {
    if (!st.dev || !st.editing) return undefined;
    const on = (e) => {
      const t = e.target && e.target.closest ? e.target : null;
      if (!t || t.closest('.pd-dock,.pd-dock-tip,.pd-tw-back,[data-tw-ed],.pd-tw-edc,.pd-tw-order,input,textarea,select,.pd-bd-bar,.pd-dv,.pd-bd')) return;   // the developers' own pages work as usual
      const el = pickElement(t);
      if (!el) return;
      e.preventDefault(); e.stopPropagation();
      const had = patchOf(el);
      const p = had && had[1];
      const text = p ? p.data.text : ownText(el);
      setOpen({ kind: 'dom', tag: p ? p.data.tag : el.tagName.toLowerCase(), text, route: p ? p.data.route : realPath(window.location.pathname),
        hasIcon: !!el.querySelector(':scope > svg, :scope > img, :scope > .pdi'), q: QuestionFix && (hasData() || openBuilt()) ? text.slice(0, 80) : '' });
    };
    document.addEventListener('click', on, true);
    return () => document.removeEventListener('click', on, true);
  }, [st.dev, st.editing, QuestionFix]);
  if (!st.dev) return null;
  const n = Object.keys(st.draft || {}).length;
  const close = () => setOpen(null);
  const pick = (k) => { setOpen({ kind: k }); setMenu(false); };
  const kind = open && open.kind;
  return (
    <>
      <div className={`pd-dock${st.editing ? ' on' : ''}`} data-no-fe="" dir="rtl">
        {menu && (
          <div className="pd-dock-menu" role="menu">
            <button type="button" role="menuitem" onClick={() => { setEditing(!st.editing); setMenu(false); }}><Pencil size={16} />{st.editing ? 'وقّف التعديل' : 'شغّل وضع التعديل'}</button>
            <button type="button" role="menuitem" onClick={() => pick('drafts')}><Upload size={16} />المسودات{n ? <b>{n}</b> : null}</button>
            <button type="button" role="menuitem" onClick={() => { setPreview(!st.preview); setMenu(false); }}>{st.preview ? <Eye size={16} /> : <EyeOff size={16} />}{st.preview ? 'بشوف المسودات' : 'بشوف الموقع متل الطلاب'}</button>
            <button type="button" role="menuitem" onClick={() => pick('banner')}><Megaphone size={16} />شريط الإعلان</button>
            <button type="button" role="menuitem" onClick={() => pick('flags')}><ToggleLeft size={16} />الأقسام</button>
            <button type="button" role="menuitem" onClick={() => { setMenu(false); navigate('/dev'); }}><PencilRuler size={16} />لوحة المطورين</button>
            <button type="button" role="menuitem" onClick={() => { setMenu(false); navigate('/dev/upload/challenge'); }}><Hammer size={16} />ارفع تحدي</button>
            <button type="button" role="menuitem" onClick={() => { setMenu(false); navigate('/dev/upload/page'); }}><PanelsTopLeft size={16} />صفحة من برّا</button>
            <button type="button" role="menuitem" onClick={() => { setMenu(false); navigate('/dev/games'); }}><Gamepad2 size={16} />صانع الألعاب</button>
            <button type="button" role="menuitem" onClick={() => { setMenu(false); navigate('/dev/extract'); }}><FileText size={16} />استخرج النصوص</button>
            <button type="button" role="menuitem" onClick={() => { setMenu(false); navigate('/dev/codes'); }}><KeyRound size={16} />الأكواد والنصوص</button>
            {QuestionFix && <button type="button" role="menuitem" onClick={() => pick('qfix')}><FileQuestion size={16} />صحّح سؤال أو شرح</button>}
            <button type="button" role="menuitem" onClick={() => pick('log')}><History size={16} />سجل التعديلات</button>
          </div>
        )}
        <button type="button" className="pd-dock-btn" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="أدوات المطورين">
          <PencilRuler size={20} aria-hidden="true" />{n ? <span className="n">{n}</span> : null}
        </button>
      </div>
      {st.editing && <div className="pd-dock-tip" data-no-fe="">اضغط على أي إشي عليه إطار متقطّع</div>}
      {kind === 'card' && <CardEditor spec={open} tw={st.tw} onClose={close} />}
      {kind === 'dom' && <DomEditor spec={open} tw={st.tw} onClose={close} onFix={(seed) => setOpen({ kind: 'q', seed })} />}
      {kind === 'text' && <TextEditor spec={open} tw={st.tw} onClose={close} />}
      {kind === 'order' && <OrderEditor spec={open} onClose={close} />}
      {kind === 'banner' && <BannerEditor tw={st.tw} onClose={close} />}
      {kind === 'flags' && <FlagsEditor tw={st.tw} onClose={close} />}
      {kind === 'drafts' && <Drafts st={st} onClose={close} />}
      {kind === 'log' && <Log onClose={close} />}
      {(kind === 'qfix' || kind === 'q') && QuestionFix && <QuestionFix spec={open} tw={st.tw} Sheet={Sheet} Foot={Foot} useRun={useRun} onClose={close} />}
    </>
  );
}

/* the announcement bar (owner, 2026-12-15): the old home-page bar under the du'a (.pd-anat, the look of the 2026-11-25
   drug-guide bar): an icon, the text in bold, an optional line under it, «جديد», and an arrow when it has a link.
   Rendered by HomePage only; it goes away by itself after «بيختفي بعد». */
export function Banner({ newLabel = 'جديد' }) {
  const { tw } = useTw();
  const t = tw['banner:main'];
  const d = (t && t.data) || {};
  if (!t || t.hidden || !t.title) return null;
  if (d.until && new Date(d.until + 'T23:59:59') < new Date()) return null;
  const inner = (
    <>
      <span className="pd-anat-ic" aria-hidden="true"><Megaphone size={24} /></span>
      <span className="pd-anat-tx" dir="auto"><b>{t.title}</b>{d.sub ? <small>{d.sub}</small> : null}</span>
      <span className="pd-anat-new">{newLabel}</span>
      {d.link ? <ArrowFwd /> : null}
    </>
  );
  const props = { className: 'pd-anat cd', style: { animationDelay: '.55s' }, role: 'status' };
  if (!d.link) return <div {...props}>{inner}</div>;
  return d.link.startsWith('/') ? <Link to={d.link} {...props}>{inner}</Link> : <a href={d.link} target="_blank" rel="noopener noreferrer" {...props}>{inner}</a>;
}
