import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import AccountPanel from '@/components/AccountPanel';
import { useAccount } from '@/lib/account';
import { fetchBoard } from '@/lib/leaderboard';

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
      <b>{me && me.rank ? `#${me.rank}` : '—'}</b>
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

export default function AccountPage() {
  const { language } = useLanguage();
  const en = language === 'en';
  const acct = useAccount();
  const navigate = useNavigate();
  return (
    <>
      <Helmet><title>{(en ? 'My account' : 'حسابي') + ' | PharmaDuck'}</title></Helmet>
      <AccountPanel page onClose={() => navigate(-1)} extra={acct ? <Ranks en={en} /> : null} />
    </>
  );
}
