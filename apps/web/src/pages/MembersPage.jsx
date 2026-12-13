import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Code2, BadgeCheck, Users, Search, UserPlus, X } from 'lucide-react';
import { fetchMembers, membersReady } from '@/lib/members.js';
import { photoUrl } from '@/lib/leaderboard.js';
import { useAccount, useIsAdmin, adminPost } from '@/lib/account';

/* «أعضاء الموقع» (owner, 2026-12-13): three groups — المطورين (usernames listed in workers/transfer/src/members.js
   DEVS), الصيادلة الجامدين (every other «حسابي» account) and باقي الأعضاء (students without an account who typed a name).
   «سوي حساب» opens «حسابي» straight on «حساب جديد» (/account?new=1). Styles: .pd-mem in index.css. */

const SHOW = 60;   // names shown per group before «اعرض الكل»
const fmt = (n) => Number(n || 0).toLocaleString('en-US');
const key = (s) => String(s || '').toLowerCase().replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[\s_.\-]+/g, '');

function Face({ m, big }) {
  const pic = photoUrl(m.avatar);
  return (
    <span className={`pd-mem-face${big ? ' big' : ''}`} aria-hidden="true">
      {pic ? <img src={pic} alt="" loading="lazy" />
        : m.avatar ? <span data-fe-keep="">{m.avatar}</span>
          : <b>{[...(m.name || '؟')][0]}</b>}
    </span>
  );
}

// a developer's name breaks only between words (never at the - of «Al-Farra»)
const Words = ({ name }) => String(name).split(' ').map((w, i) => <React.Fragment key={i}>{i ? ' ' : ''}<span className="pd-mem-w">{w}</span></React.Fragment>);

// the first developer's name (owner, 2026-12-13): a small gold crown, tilted, sitting on its last letter
function Crowned({ name }) {
  const ch = [...String(name)];
  const last = ch.pop() || '';
  return (
    <span dir="auto" className="pd-mem-crowned">{ch.join('')}<span className="pd-mem-cl">{last}
      <svg className="pd-mem-crown" viewBox="0 0 30 22" aria-label="تاج" role="img">
        <path d="M2 20 L4 6 L10.5 12 L15 2 L19.5 12 L26 6 L28 20 Z" fill="url(#pdCrownG)" stroke="#a16207" strokeWidth="1.2" strokeLinejoin="round" />
        <circle cx="4" cy="6" r="1.8" fill="#fde68a" /><circle cx="15" cy="2.6" r="1.9" fill="#fde68a" /><circle cx="26" cy="6" r="1.8" fill="#fde68a" />
        <defs><linearGradient id="pdCrownG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde047" /><stop offset="1" stopColor="#ca8a04" /></linearGradient></defs>
      </svg>
    </span></span>
  );
}

function Group({ id, Icon, title, count, note, children, more }) {
  return (
    <section className="pd-mem-g" data-g={id} aria-labelledby={`mem-${id}`}>
      <header>
        <span className="pd-mem-ic"><Icon size={19} strokeWidth={2.1} aria-hidden="true" /></span>
        <h2 id={`mem-${id}`}>{title}</h2>
        <span className="pd-mem-n">{fmt(count)}</span>
      </header>
      {note}
      {children}
      {more}
    </section>
  );
}

export default function MembersPage() {
  const acct = useAccount();
  const [st, setSt] = useState({ loading: true });
  const [q, setQ] = useState('');
  const [all, setAll] = useState({});
  const [reload, setReload] = useState(0);
  // «أضف مطوّر» (owner, 2026-12-13): the owner types a «حسابي» username (or its shown name) and it joins «المطورين»:
  // listed here, and «وضع التعديل» opens for it. One the owner added has a ✕ to take it off; the fixed ones don't.
  const isAdmin = useIsAdmin();
  const [devOpen, setDevOpen] = useState(false);
  const [devName, setDevName] = useState('');
  const [devMsg, setDevMsg] = useState('');
  const [devBusy, setDevBusy] = useState(false);
  const addDev = async (e) => {
    e.preventDefault();
    const n = devName.trim();
    if (!n || devBusy) return;
    setDevBusy(true); setDevMsg('');
    try {
      const r = await adminPost('devs/add', { name: n });
      setDevMsg(r.already ? 'هاد مطوّر من قبل' : r.acct ? `صار ${r.name} مطوّر` : `انضاف «${r.name}». ما إله حساب لسا، بيصير مطوّر أول ما يسوي حساب بهالاسم`);
      setDevName('');
      setReload((x) => x + 1);
    } catch { setDevMsg('ما زبطت، جرّب كمان مرة'); }
    setDevBusy(false);
  };
  const delDev = async (m) => {
    if (!window.confirm(`تشيل ${m.name} من المطورين؟`)) return;
    try { await adminPost('devs/del', { k: m.added }); setReload((x) => x + 1); } catch { setDevMsg('ما زبطت، جرّب كمان مرة'); }
  };
  // (owner, 2026-12-13) «بدك تصير عضو؟ اكتب اسمك»: the same name as the one in the menu (pdx_name); lib/members.js sends it
  const readName = () => { try { return (localStorage.getItem('pdx_name') || '').trim(); } catch { return ''; } };
  const [myName, setMyName] = useState(readName);
  const [nameOpen, setNameOpen] = useState(false);
  const [draft, setDraft] = useState('');
  useEffect(() => {
    const on = (e) => setMyName(String((e && e.detail) || readName()));
    window.addEventListener('pd:name', on);
    return () => window.removeEventListener('pd:name', on);
  }, []);
  const saveName = (e) => {
    e.preventDefault();
    const n = draft.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!n) return;
    try { localStorage.setItem('pdx_name', n); } catch { /* storage blocked */ }
    setMyName(n); setNameOpen(false);
    window.dispatchEvent(new CustomEvent('pd:name', { detail: n }));   // the menu greets with it, and it is sent (lib/members.js)
    setTimeout(() => setReload((x) => x + 1), 1500);                    // then the list shows it
  };

  useEffect(() => {
    let live = true;
    setSt({ loading: true });
    fetchMembers().then((d) => { if (live) setSt({ d }); }).catch(() => { if (live) setSt({ error: true }); });
    return () => { live = false; };
  }, [reload]);

  const d = st.d;
  const k = key(q);
  const f = useMemo(() => {
    const has = (n) => !k || key(n).includes(k);
    return d ? {
      devs: (d.devs || []).filter((m) => has(m.name)),
      accts: (d.accts || []).filter((m) => has(m.name)),
      guests: (d.guests || []).filter((n) => has(n)),
    } : null;
  }, [d, k]);
  const total = d ? (d.devs || []).length + (d.accts || []).length + (d.guests || []).length : 0;
  const cut = (g, list) => (all[g] || k ? list : list.slice(0, SHOW));
  const moreBtn = (g, list) => (!all[g] && !k && list.length > SHOW
    ? <button type="button" className="pd-mem-more" onClick={() => setAll((a) => ({ ...a, [g]: true }))}>اعرض الكل ({fmt(list.length)})</button> : null);
  const empty = (txt) => <p className="pd-mem-empty">{k ? 'ما في حدا بهالاسم هون' : txt}</p>;

  return (
    <div dir="rtl" className="pd-mem">
      <Helmet><title>أعضاء الموقع | PharmaDuck</title></Helmet>
      <div className="pd-mem-in">
        <div className="pd-mem-top">
          <h1>أعضاء الموقع</h1>
          <p>{d ? `${fmt(total)} عضو بيدرسوا مع البطة` : 'كل اللي بيدرسوا مع البطة'}</p>
          {d && (
            <p className="pd-mem-join">
              {d.visitors > 0 && <span>إجمالي الزائرين <b>{fmt(d.visitors)}</b></span>}
              {!acct && !myName && (
                <span>بدك تصير عضو؟{' '}
                  <button type="button" onClick={() => { setDraft(''); setNameOpen(true); }}>اكتب اسمك</button> أو <Link to="/account?new=1">سوي حساب</Link>
                </span>
              )}
            </p>
          )}
          {nameOpen && (
            <form className="pd-mem-name" onSubmit={saveName}>
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={24} placeholder="اسمك" aria-label="اسمك" dir="auto" />
              <button type="submit" disabled={!draft.trim()}>احفظ</button>
              <button type="button" className="x" onClick={() => setNameOpen(false)} aria-label="إلغاء">✕</button>
            </form>
          )}
        </div>

        {d && total > 12 && (
          <label className="pd-mem-search">
            <Search size={17} aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="دوّر على اسم" aria-label="دوّر على اسم" />
          </label>
        )}

        {st.loading && <div className="pd-mem-load" aria-live="polite">لحظة…</div>}
        {(st.error || !membersReady) && (
          <div className="pd-mem-load">
            ما قدرنا نجيب القائمة، تأكد من النت.
            {membersReady && <button type="button" className="pd-mem-more" onClick={() => setReload((n) => n + 1)}>جرّب كمان مرة</button>}
          </div>
        )}

        {f && (
          <>
            <Group id="dev" Icon={Code2} title="المطورين" count={(d.devs || []).length}>
              {f.devs.length ? (
                <div className="pd-mem-devs">
                  {f.devs.map((m, i) => (
                    <div key={i} className="pd-mem-dev"><Face m={m} big /><span className="pd-mem-nm">{m.crown ? <Crowned name={m.name} /> : <Words name={m.name} />}</span><small>مطوّر</small>
                      {isAdmin && m.added && <button type="button" className="pd-mem-devx" onClick={() => delDev(m)} aria-label={`شيل ${m.name} من المطورين`}><X size={13} /></button>}
                    </div>
                  ))}
                </div>
              ) : empty('قريباً')}
              {isAdmin && !k && (devOpen ? (
                <form className="pd-mem-name pd-mem-adddev" onSubmit={addDev}>
                  <input autoFocus value={devName} onChange={(e) => setDevName(e.target.value)} maxLength={40} placeholder="اسم المستخدم بـ«حسابي»" aria-label="اسم المستخدم" dir="auto" />
                  <button type="submit" disabled={!devName.trim() || devBusy}>{devBusy ? '…' : 'أضف'}</button>
                  <button type="button" className="x" onClick={() => { setDevOpen(false); setDevMsg(''); }} aria-label="إلغاء">✕</button>
                </form>
              ) : (
                <button type="button" className="pd-mem-more pd-mem-adddev-btn" onClick={() => setDevOpen(true)}><UserPlus size={15} aria-hidden="true" /> أضف مطوّر</button>
              ))}
              {isAdmin && devMsg && <p className="pd-mem-devmsg" aria-live="polite">{devMsg}</p>}
            </Group>

            <Group id="ph" Icon={BadgeCheck} title="الصيادلة الجامدين" count={(d.accts || []).length}
              note={acct
                ? <p className="pd-mem-cta in"><BadgeCheck size={16} aria-hidden="true" /> إنت واحد منهم</p>
                : <p className="pd-mem-cta">بدك تكون صيدلي جامد؟ <Link to="/account?new=1"><UserPlus size={15} aria-hidden="true" /> سوي حساب</Link></p>}
              more={moreBtn('ph', f.accts)}>
              {f.accts.length ? (
                <ul className="pd-mem-list">
                  {cut('ph', f.accts).map((m, i) => (
                    <li key={i}><Face m={m} /><span className="pd-mem-nm">{m.name}</span><BadgeCheck className="pd-mem-ok" size={15} aria-label="حساب" /></li>
                  ))}
                </ul>
              ) : empty('لسا ما في حدا، كون الأول')}
            </Group>

            <Group id="gu" Icon={Users} title="باقي الأعضاء" count={(d.guests || []).length} more={moreBtn('gu', f.guests)}>
              {f.guests.length ? (
                <ul className="pd-mem-pills">
                  {cut('gu', f.guests).map((n, i) => <li key={i}>{n}</li>)}
                </ul>
              ) : empty('لسا ما في أسماء')}
              {/* (owner, 2026-12-13) the visitors whose device never gave a name, so the whole count shows */}
              {!k && d.anon > 0 && <p className="pd-mem-anon">وفي كمان <b>{fmt(d.anon)}</b> زائر لسا ما كتبوا اسمهم</p>}
            </Group>

            <p className="pd-mem-foot">باقي الأعضاء = اللي كاتبين اسمهم بالموقع بدون حساب</p>
          </>
        )}
      </div>
    </div>
  );
}
