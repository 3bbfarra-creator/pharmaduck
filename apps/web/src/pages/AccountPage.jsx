import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Star, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import AccountPanel from '@/components/AccountPanel';
import { useAccount, adminPost } from '@/lib/account';
import { fetchBoard } from '@/lib/leaderboard';
import { FavoritesList, useFavCount } from '@/components/FileCard';

/* «حسابي» as a page (2026-11-30, owner's request): opened from the picture at the top of the menu or the menu item.
   The account window's content (components/AccountPanel.jsx, page mode), plus the account's places on the leaderboard. */

function Ranks({ en }) {
  const [r, setR] = useState(null);
  useEffect(() => {
    let live = true;
    Promise.all([fetchBoard('md', 'all').catch(() => null), fetchBoard('texts', 'all').catch(() => null)])
      .then(([md, tx]) => { if (live) setR({ md: md && md.me, tx: tx && tx.me }); });
    return () => { live = false; };
  }, []);
  const card = (key, icon, label, me, unit) => (
    <Link key={key} to="/leaderboard" className="ac-rank">
      <small>{icon} {label}</small>
      <b>{me && me.hidden ? (en ? 'Hidden' : 'مخفي') : me && me.rank ? `#${me.rank}` : '—'}</b>
      <span>{me && me.v ? `${me.v.toLocaleString(en ? 'en' : 'ar-EG')} ${unit}` : (en ? 'Not on the board yet' : 'لسا مش باللوحة')}</span>
    </Link>
  );
  return (
    <div className="ac-ranks" aria-label={en ? 'Leaderboard' : 'المتصدرين'}>
      {card('md', '🦆', 'Mega Duck', r && r.md, en ? 'points' : 'نقطة')}
      {card('tx', '💊', en ? 'Be a Pharmacist' : 'أن تكون صيدلياً', r && r.tx, en ? 'texts' : 'نص')}
    </div>
  );
}

// «لوحة الأدمن» (2026-12-05): a row for the owner only, after the worker says this session is the admin's
function AdminLink() {
  const acct = useAccount();
  const [on, setOn] = useState(() => { try { return sessionStorage.getItem('pd_admin') === (acct && acct.name); } catch { return false; } });
  useEffect(() => {
    if (!acct) return undefined;
    let live = true;
    adminPost('me', {}).then(() => { if (live) { setOn(true); try { sessionStorage.setItem('pd_admin', acct.name); } catch { /* private mode */ } } })
      .catch((e) => { if (live && e && e.status === 404) { setOn(false); try { sessionStorage.removeItem('pd_admin'); } catch { /* private mode */ } } });
    return () => { live = false; };
  }, [acct && acct.token]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!on) return null;
  return (
    <div className="ac-favs">
      <Link to="/admin" className="ac-favs-btn" style={{ textDecoration: 'none' }}>
        <span className="mm-ic" style={{ flex: 'none' }} aria-hidden="true"><ShieldCheck size={20} strokeWidth={2.1} /></span>
        <span className="ac-favs-tx"><b>لوحة الأدمن</b><small>الأرقام، الأسئلة، الإشعارات، الطلاب</small></span>
        <span className="ac-favs-ch" aria-hidden="true">‹</span>
      </Link>
    </div>
  );
}

// «المفضلة» (2026-11-30, owner's request): tap the star row and the starred files drop down under it
function FavsDrop({ en }) {
  const [open, setOpen] = useState(false);
  const n = useFavCount();
  return (
    <div className="ac-favs">
      <button type="button" className="ac-favs-btn" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="mm-ic" style={{ flex: 'none' }} aria-hidden="true"><Star size={20} strokeWidth={2.1} /></span>{/* the same icon as «المفضلة» in the menu */}
        <span className="ac-favs-tx"><b>{en ? 'Favorites' : 'المفضلة'}</b><small>{n ? `${n} ${en ? 'saved files' : 'ملف محفوظ'}` : (en ? 'No starred files yet' : 'لسا ما في ملفات بالمفضلة')}</small></span>
        <span className={`ac-favs-ch${open ? ' on' : ''}`} aria-hidden="true">▾</span>
      </button>
      {open && <div className="ac-favs-list"><FavoritesList compact /></div>}
    </div>
  );
}

export default function AccountPage() {
  const { language } = useLanguage();
  const en = language === 'en';
  const acct = useAccount();
  const navigate = useNavigate();
  // sent here to sign in from another page (the graduation-project group, 2026-12-04): back there once signed in
  const back = (useLocation().state || {}).back;
  const wasIn = React.useRef(!!acct);
  React.useEffect(() => {
    if (acct && !wasIn.current && typeof back === 'string' && back.startsWith('/')) navigate(back, { replace: true });
    wasIn.current = !!acct;
  }, [acct]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <Helmet><title>{(en ? 'My account' : 'حسابي') + ' | PharmaDuck'}</title></Helmet>
      <AccountPanel page onClose={() => navigate(-1)} extra={acct ? <><Ranks en={en} /><FavsDrop en={en} /><AdminLink /></> : null} />
    </>
  );
}
