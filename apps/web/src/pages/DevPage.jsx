import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate } from 'react-router-dom';
import { PencilRuler, Pencil, Eye, EyeOff, Upload, Trash2, Hammer, Megaphone, ToggleLeft, History, FileQuestion, BookMarked, ChevronLeft, KeyRound, Gamepad2, FileText, PanelsTopLeft, BarChart3 } from 'lucide-react';
import { useTw, setEditing, setPreview, twEdit, discardTweaks, publishTweaks, TwIcon } from '@/lib/tweaks';
import { listChallenges, discardChallenge } from '@/lib/devchal';

/* «لوحة المطورين» (owner, 2026-12-13: «اللوحة خليها تبين بالقائمة ولما تنفتح تنفتح صفحة جديدة، وخلي الزر اللي تحت مكانه»).
   The same tools as the dock (components/DevLayer.jsx), on a page of their own at /dev, opened from the side menu:
   «وضع التعديل» and the drafts view, the drafts with «انشر» (owner) and «تجاهل», «ابني تحدي» and the challenges built,
   the banner, the sections, the log, the question corrections and the site's rules. The sheets are the dock's own
   (opened with twEdit). Developers and the owner only. Styles: .pd-dv-* in index.css. */

const ERR = { admin: 'النشر لصاحب الموقع بس.', net: 'ما زبط، تأكد من النت وجرّب كمان مرة.' };
const errText = (e) => ERR[(e && e.code) || 'net'] || ERR.net;

export default function DevPage() {
  const st = useTw();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [built, setBuilt] = useState(null);
  const loadBuilt = () => listChallenges().then(setBuilt).catch(() => setBuilt({ live: [], draft: [] }));
  useEffect(() => { if (st.dev) loadBuilt(); }, [st.dev]);
  if (!st.dev) return <Navigate to="/" replace />;
  const drafts = Object.entries(st.draft || {});
  /* games, outside pages and challenges saved as drafts are listed here too (owner, 2026-12-17: «حفظتها كمسودة، مش المفروض
     تظهر بالمسودات؟»): each opens in the tool it was made in, where it is changed and published */
  const chDrafts = (built && built.draft) || [];
  const chKind = (m) => {
    const slug = m.slug || '';
    if (/^x-/.test(slug)) return ['صفحة من برّا', `/dev/upload/page?open=${slug}`];
    if (/^g-/.test(slug)) return m.grp === 'pgx' ? ['لعبة جوّا تحدي', `/dev/upload/game?open=${slug}`] : ['لعبة', `/dev/games?open=${slug}`];
    if (/^u-/.test(slug)) return ['تحدي من برّا', `/dev/upload/challenge?open=${slug}`];
    return [/^pg/.test(m.grp || '') ? 'صفحة' : 'تحدي', `/c/${slug}?draft=1`];
  };
  const nDrafts = drafts.length + chDrafts.length;
  const run = async (fn, ok) => { setBusy(true); setMsg(null); try { const r = await fn(); setMsg(['ok', typeof ok === 'function' ? ok(r) : ok]); } catch (e) { setMsg(['bad', errText(e)]); } setBusy(false); };
  const Tool = ({ icon: I, title, sub, onClick, to }) => {
    const inner = <><span className="ic"><I size={20} /></span><span className="tx"><b>{title}</b><small>{sub}</small></span><ChevronLeft size={18} className="ch" /></>;
    return to ? <Link className="pd-dv-tool" to={to}>{inner}</Link> : <button type="button" className="pd-dv-tool" onClick={onClick}>{inner}</button>;
  };
  return (
    <div className="pd-dv" dir="rtl">
      <Helmet><title>لوحة المطورين | PharmaDuck</title></Helmet>
      <header className="pd-dv-top">
        <span className="pd-dv-logo"><PencilRuler size={24} /></span>
        <div><h1>لوحة المطورين</h1><p>{st.admin ? 'إنت صاحب الموقع: بتعدّل وبتنشر.' : 'بتعدّل كمسودات، وصاحب الموقع بينشر.'}</p></div>
      </header>

      <section className="pd-dv-card">
        <div className="pd-dv-sw">
          <div><b><Pencil size={16} /> وضع التعديل</b><small>بيحط إطار على كل إشي بينعدّل بالموقع، واكبس على أي نص بأي صفحة لتعدّله.</small></div>
          <button type="button" className={`pd-tw-sw${st.editing ? ' on' : ''}`} role="switch" aria-checked={st.editing} aria-label="وضع التعديل" onClick={() => setEditing(!st.editing)}><i /></button>
        </div>
        <div className="pd-dv-sw">
          <div><b>{st.preview ? <Eye size={16} /> : <EyeOff size={16} />} شوف المسودات</b><small>{st.preview ? 'بتشوف الموقع مع تعديلاتك اللي لسا ما انتشرت.' : 'بتشوف الموقع متل الطلاب بالزبط.'}</small></div>
          <button type="button" className={`pd-tw-sw${st.preview ? ' on' : ''}`} role="switch" aria-checked={st.preview} aria-label="شوف المسودات" onClick={() => setPreview(!st.preview)}><i /></button>
        </div>
        {st.editing && <Link className="pd-dv-go" to="/">روح للموقع وعدّل ←</Link>}
      </section>

      <section className="pd-dv-card">
        <h2><Upload size={18} /> المسودات <span className="n">{nDrafts}</span></h2>
        {!nDrafts && <p className="pd-dv-dim">{built ? 'ما في مسودات. كل إشي منشور.' : 'عم نجيب المسودات…'}</p>}
        {chDrafts.length > 0 && (
          <ul className="pd-dv-list">
            {chDrafts.map((m) => { const [kind, to] = chKind(m); return (
              <li key={m.slug}>
                {m.icon ? <TwIcon e={m.icon} size={18} /> : null}
                <Link className="tx" to={to}><b dir="auto">{m.title || m.slug}</b><small>{kind} · مسودة{m.en ? ` · ${m.en}` : ''} · افتحها {st.admin ? 'لتعدّلها أو تنشرها' : 'لتعدّلها'}</small></Link>
                <button type="button" className="pd-bd-ic" disabled={busy} onClick={() => { if (window.confirm(`تمسح مسودة «${m.title || m.slug}»؟`)) run(() => discardChallenge(m.slug).then(loadBuilt), 'انشالت المسودة.'); }} aria-label="امسح المسودة"><Trash2 size={15} /></button>
              </li>
            ); })}
          </ul>
        )}
        {drafts.length > 0 && (
          <>
            <ul className="pd-dv-list">
              {drafts.map(([k, d]) => (
                <li key={k}>
                  {d.icon ? <TwIcon e={d.icon} size={18} /> : null}
                  <span className="tx"><b dir="auto">{k.startsWith('code:') ? `كود: ${d.title}` : k.startsWith('ftx:') ? `نص: ${(d.data && d.data.text) || ''}` : d.title || (d.data && d.data.text) || k}</b><small dir="ltr">{k}{d.gone ? ' · رجوع للأصل' : d.hidden ? ' · مخفي' : ''}</small></span>
                  <button type="button" className="pd-bd-ic" disabled={busy} onClick={() => run(() => discardTweaks(k), 'انشالت المسودة.')} aria-label="تجاهل"><Trash2 size={15} /></button>
                </li>
              ))}
            </ul>
            <div className="pd-dv-row">
              {st.admin
                ? <button type="button" className="pd-dv-go" disabled={busy} onClick={() => run(() => publishTweaks(), (n) => `✓ انتشر ${n} تعديل`)}><Upload size={16} /> انشر على الموقع</button>
                : <p className="pd-dv-dim">صاحب الموقع بينشرها.</p>}
              <button type="button" className="pd-dv-ghost" disabled={busy} onClick={() => { if (window.confirm('تتجاهل كل المسودات؟')) run(() => discardTweaks(), 'انشالت كل المسودات.'); }}>تجاهل الكل</button>
            </div>
          </>
        )}
        {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</p>}
      </section>

      <section className="pd-dv-card">
        <h2><Hammer size={18} /> التحديات والصفحات</h2>
        <Tool icon={Hammer} title="ارفع تحدي من برّا الموقع" sub="تحدي كامل عملته بـ HTML (شرح وأسئلة): الموقع بيفحصه وبيحطه كرت بالسنة اللي بتختارها" to="/dev/upload/challenge" />
        <Tool icon={FileText} title="استخرج النصوص" sub="سلايدات وامتحانات (PDF، PowerPoint، Word، صور) لنص مع رقم كل شريحة، ومعه «برومبت التحدي» بملف واحد" to="/dev/extract" />
        <Tool icon={Gamepad2} title="لعبة جوّا تحدي" sub="لعبة HTML لمادة معيّنة: بتطلع بزر «ألعاب +» بتبويبات هالتحدي" to="/dev/upload/game" />
        <Tool icon={PanelsTopLeft} title="صفحة من برّا" sub="صفحة عملتها برّا الموقع (مؤقت دراسة، قنوات يوتيوب، أي فكرة): الموقع بيلبّسها شكله وبيربطها بحساب الطالب" to="/dev/upload/page" />
        {/* drafts built here (games, pages, challenges) are listed under «المسودات» above (owner, 2026-12-17); published ones leave
            the panel (owner, 2026-12-14) and are opened from their own tool's list («منشورة») */}
      </section>

      <section className="pd-dv-card">
        <h2><KeyRound size={18} /> الألعاب</h2>
        <Tool icon={Gamepad2} title="صانع الألعاب" sub="لعبة جديدة لقسم الألعاب من 6 محرّكات جاهزة (كاونتر الصيدلية، ضد الوقت، المحقق، مختبر التحضير، رحلة الدواء، مواجهة)، أو لعبة عملتها بـ HTML برّا الموقع" to="/dev/games" />
        <Tool icon={BookMarked} title="قوانين الألعاب من برّا الموقع" sub="لعبة عملتها بـ HTML برّا الموقع: شو لازم تمشي عليه عشان الموقع يقبلها، والقالب" to="/dev/games?rules=1" />
        <Tool icon={BarChart3} title="صعوبة Mega Duck" sub="كل مرحلة: كم انلعبت، كم فازوا، ووين خسروا" to="/dev/megaduck" />
        <Tool icon={KeyRound} title="الأكواد والنصوص" sub="اصنع كود لـ«أن تكون صيدلياً» أو Mega Duck وحدد شو بيعطي، وزيد نصوص جديدة" to="/dev/codes" />
      </section>

      <section className="pd-dv-card">
        <h2>أدوات</h2>
        <Tool icon={Megaphone} title="شريط الإعلان" sub="نص ورابط وتاريخ بيختفي بعده" onClick={() => twEdit({ kind: 'banner' })} />
        <Tool icon={ToggleLeft} title="الأقسام" sub="مستشفى البطة، أعضاء الموقع، مشروع التخرج" onClick={() => twEdit({ kind: 'flags' })} />
        <Tool icon={FileQuestion} title="صحّح سؤال أو شرح" sub="افتح التحدي، وبوضع التعديل اكبس على السؤال نفسه" onClick={() => twEdit({ kind: 'qfix' })} />
        <Tool icon={History} title="سجل التعديلات" sub="مين عدّل شو وإيمتى، مع «رجّع»" onClick={() => twEdit({ kind: 'log' })} />
      </section>
      <p className="pd-dv-dim" style={{ textAlign: 'center' }}>الزر العايم تحت بالزاوية بيضل موجود بكل الصفحات لنفس الأدوات.</p>
    </div>
  );
}
