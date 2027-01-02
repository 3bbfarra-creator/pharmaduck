import React, { Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { useChickState } from '@/hooks/useChickState';
import { inventoryService } from '@/services/inventoryService';
import EditableText from './EditableText';
import { Home, Library, Trophy, Star, Pill, LayoutDashboard, Pencil, Gamepad2, BookOpen, Calculator, Bird, Medal, Smartphone, Bell, UserRound, GraduationCap, ShieldCheck, PencilRuler, FileSearch, Instagram } from 'lucide-react';
import { useFavCount } from './FileCard';
import { drTitle, saveGender } from '@/lib/gender';
import { BookLogo, ArrowBack } from './PdUi';
import InstallButton from './InstallButton';
import { usePush, usePushNews, pushAvailable, openPushPanel } from '@/lib/push';
import PushPanel from './PushPanel';
import PushPrompt from './PushPrompt';
import ProgressTransfer from './ProgressTransfer';
import { photoUrl } from '@/lib/leaderboard';
import { isFresh } from '@/lib/fresh';
import { useAccount, startAccountSync, accountsShown, useIsAdmin } from '@/lib/account';
import MegaDuckGate, { megaDuckOpen } from './MegaDuckGate';
import { useTw, tweakCard, orderList, flagOn, editProps, twEdit, TwIcon } from '@/lib/tweaks';
import { dailyOn } from '@/lib/dailyDrug';
import { useLiveChallenges, linkOf } from '@/lib/devchal';
import { isMenuGrp, placeOf } from '@/lib/builder/xpPlace';
import { onQuack, useBackClose } from '@/lib/backClose';

// the «which progress do you keep?» sheet is rare, so its code (the whole account panel) loads only when asked (2026-12-05)
const AccountChooserLazy = React.lazy(() => import('./AccountPanel').then((m) => ({ default: m.AccountChooser })));
function AccountChooser() {
  const [first, setFirst] = useState(null);
  useEffect(() => {
    if (first) return undefined;
    const on = (e) => setFirst(e.detail);
    window.addEventListener('pd:acct-choose', on);
    return () => window.removeEventListener('pd:acct-choose', on);
  }, [first]);
  return first ? <Suspense fallback={null}><AccountChooserLazy initial={first} /></Suspense> : null;
}

/* Header (redesign 2026-11-18, approved prototype): a bar along the top with the logo, the main pages as pill
   links (desktop), the «ثبّت التطبيق» icon when the browser can install it, and the menu button. It hides while
   scrolling down and comes back when scrolling up. The slide-in menu keeps the greeting and دكتور/دكتورة. */

const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
const GAME_PATHS = ['/games', '/drug-of-the-day', '/interaction-or-safe', '/busy-pharmacy'];

const MoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M17 12h.01M12 12h.01M7 12h.01" /></svg>
);

// granules that fly out of the capsule when the bottom bar opens again: gx = how far across (× 30% of the screen), gy = up (px)
const BAR_GRAINS = [
  [1.25, -14, 0, '#a3e635'], [0.55, -14, 0.03, '#34d399'], [-0.55, -14, 0.06, '#a3e635'], [-1.25, -14, 0.09, '#34d399'], [0, -36, 0.02, '#FDE68A'],
  [0.9, -48, 0.05, '#34d399'], [-0.9, -48, 0.08, '#a3e635'], [0.3, -58, 0.04, '#a3e635'], [-0.3, -58, 0.07, '#34d399'], [0, -72, 0.1, '#a3e635'],
];

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
);

const greeting = (t, language, name, gender) => {
  const h = new Date().getHours();
  const key = h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'noon' : h >= 17 && h < 22 ? 'evening' : 'night';
  const dr = drTitle(gender, name, language);
  return [String(t(`pd.menu.${key}`)).replace('{dr}', dr), t(`pd.menu.${key}Sub`)];
};
const readName = () => { try { return (localStorage.getItem('pdx_name') || '').trim(); } catch { return ''; } };

// the bottom bar's buttons as emoji of the line set, so «وضع التعديل» can show which drawing they have now
const NAV_ICON = { challenges: '🏆', fun: '💊', games: '🎮' };
const Header = ({ onHomeClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, language, setLanguage, gender } = useLanguage();
  const [chickVisible, setChickVisible, trackAction] = useChickState();
  const [open, setOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false); // «نقل تقدمي»: move game progress between the browser and the installed app
  const [gateOpen, setGateOpen] = useState(false); // Mega Duck from the menu: conditions + quick steps (2026-11-26)
  const [scrolled, setScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [barMin, setBarMin] = useState(false); // phones: the bottom bar folds into a small capsule while scrolling down
  const [unfold, setUnfold] = useState(false); // the capsule cracks open and its granules become the icons
  const minRef = useRef(false);
  const unfoldTimer = useRef(0);
  const foldBar = useCallback(() => { minRef.current = true; setBarMin(true); setUnfold(false); }, []);
  const openBar = useCallback(() => {
    if (minRef.current) { setUnfold(true); clearTimeout(unfoldTimer.current); unfoldTimer.current = setTimeout(() => setUnfold(false), 1300); }
    minRef.current = false; setBarMin(false);
  }, []);
  const [name, setName] = useState(readName);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const favCount = useFavCount();
  const acct = useAccount();
  const isAdmin = useIsAdmin();   // «لوحة الأدمن» in the menu (2026-12-06)
  const [acctShown] = useState(accountsShown);
  // (2026-11-30) signed in: the account's picture is the menu button (top bar and «المزيد»), it opens the same menu
  const meAv = acct ? (photoUrl(acct.avatar)
    ? <img className="pd-me-av" src={photoUrl(acct.avatar)} alt="" />
    : <span className="pd-me-av" aria-hidden="true" data-fe-keep={acct.avatar ? '' : undefined}>{acct.avatar || [...acct.name][0]}</span>) : null;   // trial: only with ?acct=on for now (src/lib/account.js)
  useEffect(() => { startAccountSync(); }, []);   // «حسابي»: keeps a signed-in account's progress the same on every device

  const inGame = location.pathname.startsWith('/mega-duck');
  const path = location.pathname;
  const quack = onQuack(path);   // Quack's chat has a header of its own (owner, 2026-12-23): only the side menu stays, opened from its ⋯
  useBackClose(open, () => setOpen(false));
  useBackClose(moveOpen, () => setMoveOpen(false));
  useBackClose(gateOpen, () => setGateOpen(false));

  useEffect(() => {
    // the top bar shows only at the top of the page; it slides away once the page is scrolled
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y < 80 || y < last - 6) setNavHidden(false); else if (y > last + 6) setNavHidden(true);
      if (y < 40) openBar(); else if (y > 140 && y > last + 6) foldBar();
      if (Math.abs(y - last) > 6) last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); minRef.current = false; setBarMin(false); }, [path]);
  // Mega Duck hides the top bar; its hub has a button that opens the site menu through this event
  useEffect(() => { const o = () => setOpen(true); window.addEventListener('pd:menu', o); return () => window.removeEventListener('pd:menu', o); }, []);

  // «🔔 فعّل الإشعارات» (2026-11-28): in the menu, hidden where the browser can't do push
  const pushState = usePush();
  const { unread: pushUnread } = usePushNews();

  // bottom bar on phones (2026-11-19): every page except the challenges, Mega Duck and Quack's chat (its own bar sits there)
  const showBar = !inGame && !quack && !['/challenges', '/challenge', '/anatomy', '/botany', '/research', '/micro', '/pathology', '/pharmaceutics', '/pharmaceutics/1', '/pharmaceutics/2', '/medchem', '/organic', '/grad-project'].includes(path);
  useEffect(() => {
    document.body.classList.toggle('pd-bnav-on', showBar);
    return () => document.body.classList.remove('pd-bnav-on');
  }, [showBar]);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    if (!open) { window.dispatchEvent(new Event('pd:duck-wake')); return undefined; }   // the home ducks stop behind the menu
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    const onName = (e) => setName(String(e.detail || ''));
    window.addEventListener('pd:name', onName);
    return () => window.removeEventListener('pd:name', onName);
  }, []);

  const saveName = (e) => {
    e.preventDefault();
    const n = draft.trim().replace(/\s+/g, ' ').slice(0, 24);
    try { if (n) localStorage.setItem('pdx_name', n); else localStorage.removeItem('pdx_name'); } catch { /* storage may be blocked */ }
    setName(n); setEditing(false);
    window.dispatchEvent(new CustomEvent('pd:name', { detail: n }));
  };

  const goHome = (e) => {
    inventoryService.trackAction('summaries_icon_clicks', 1);
    if (onHomeClick) onHomeClick(e);
    window.dispatchEvent(new Event('pd:home'));
    setOpen(false);
  };

  const toggleChick = () => {
    setChickVisible(!chickVisible);
    if (trackAction) trackAction('chick_toggle', 1);
  };

  const toggleLang = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
    inventoryService.trackAction('lang_switch', 1);
  };

  const openFavs = () => { setOpen(false); window.dispatchEvent(new Event('pd:favs')); };

  const goBrowse = useCallback(() => {
    setOpen(false);
    const jump = () => { const el = document.getElementById('pd-journey'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    if (path !== '/') { navigate('/'); setTimeout(jump, 450); } else jump();
  }, [path, navigate]);

  const openChallenge = () => { setOpen(false); navigate('/challenges'); };

  // phones (2026-11-19): no menu button on top (the bottom bar has «المزيد»); off the home page a back button takes its place
  const sp = new URLSearchParams(location.search);
  const atHome = path === '/' && !['p', 'y', 'sm', 's', 'c'].some((k) => sp.get(k));
  const goBack = () => {
    // 2026-12-11 (owner): on «التحديات» the arrow goes to the home page, not back into the challenge just closed
    if (path === '/challenges') { navigate('/'); return; }
    if ((window.history.state?.idx || 0) > 0) { navigate(-1); return; } // a step back inside the site
    const p = (sp.get('p') || '').split('.').filter(Boolean);   // opened straight from a link: go up one level
    navigate(path === '/' && p.length > 1 ? `/?p=${p.slice(0, -1).join('.')}` : '/');
  };

  const [hello, helloSub] = greeting(t, language, name, gender);

  // one list drives both the rail and the menu
  // «الألعاب» (2026-11-19): takes the place of المفضلة in the top links (desktop) and the bottom bar (phones); المفضلة stays in «المزيد»
  // «وضع التعديل» (2026-12-13): menu items (menu:<key>) and bottom-bar buttons (nav:<key>) take a developer's icon, name,
  // line, hiding and order (ord:menu); in «وضع التعديل» a tap opens the editor instead
  const { tw, editing: twEditing, dev: isDev } = useTw();
  // «صفحة من برّا» (2026-12-14): a published outside page whose developer chose «بالقائمة» (grp 'pgm') gets its own line
  const xpages = (useLiveChallenges() || []).filter((m) => isMenuGrp(m.grp) && /^x-/.test(m.slug || ''));
  // each goes where its developer put it (XP_PLACES in lib/builder/xpage.js: right after one of these lines, or first or last)
  const xpItems = xpages.map((m) => ({ key: 'xp-' + m.slug, at: ((p) => (p[0] === 'top' ? 'top' : p[0] === 'end' ? 'bottom' : p[1]))(placeOf(m.grp)), icon: m.icon, twIcon: m.icon, label: m.title, tip: m.title, sub: m.sub || m.en || '', to: linkOf(m), current: path === linkOf(m) || path === '/c/' + m.slug }));
  const placeXp = (list) => {
    const out = list.slice();
    xpItems.forEach((x) => {
      if (x.at === 'top') { let i = 0; while (i < out.length && out[i].at === 'top') i += 1; out.splice(i, 0, x); return; }
      let i = out.findIndex((it) => it.key === x.at);
      if (i < 0 || x.at === 'bottom') { out.push(x); return; }
      i += 1; while (i < out.length && out[i].at === x.at) i += 1;
      out.splice(i, 0, x);
    });
    return out;
  };
  const items0 = [
    { key: 'home', icon: '🏠', Icon: Home, label: <EditableText contentKey="header_nav_home" defaultText={t('common.home') || 'Home'} />, tip: t('common.home'), sub: t('pd.menu.homeSub'), to: '/', onClick: goHome, current: path === '/' && !['drugs', 'dose'].includes(sp.get('tab')) },
    // «دليل الأدوية» (2026-11-25): in the top links (desktop) and right under الرئيسية in the menu; on phones it is in «المزيد»
    { key: 'drugs', icon: '📖', Icon: BookOpen, label: t('pd.drugs.menu'), tip: t('pd.drugs.menu'), sub: t('pd.drugs.menuSub'), to: '/?tab=drugs', current: path === '/drugs' || (path === '/' && sp.get('tab') === 'drugs') },
    // «حساب الجرعات» (2026-11-27): the home page's third tab
    { key: 'dose', icon: '🧮', Icon: Calculator, label: language === 'en' ? 'Dose calculator' : 'حساب الجرعات', tip: language === 'en' ? 'Dose calculator' : 'حساب الجرعات', sub: language === 'en' ? "Children's syrup doses by age and weight" : 'جرعات شراب الأطفال حسب العمر والوزن', to: '/?tab=dose', current: path === '/' && sp.get('tab') === 'dose' },
    { key: 'browse', icon: '📚', Icon: Library, label: t('pd.menu.browse'), tip: t('pd.menu.browse'), sub: t('pd.menu.browseSub'), onClick: goBrowse },
    { key: 'favs', icon: '⭐', Icon: Star, label: t('pd.fav.title'), tip: t('pd.fav.title'), sub: favCount ? `${favCount} ${t('pd.fav.saved')}` : t('pd.fav.menuSub'), onClick: openFavs, count: favCount },
    { key: 'challenges', icon: '🏆', Icon: Trophy, label: t('pd.menu.challenges'), tip: t('pd.menu.challenges'), sub: t('pd.menu.challengesSub'), onClick: openChallenge, current: ['/challenges', '/challenge', '/anatomy', '/botany', '/research', '/micro', '/pathology', '/pharmaceutics', '/pharmaceutics/1', '/pharmaceutics/2'].includes(path) },
    // «مساعد مشروع التخرج» (2026-12-03): test site only for now
    ...(flagOn(tw, 'grad', true) ? [{ key: 'grad', icon: '🎓', Icon: GraduationCap, label: language === 'en' ? 'Graduation project' : 'مشروع التخرج', tip: language === 'en' ? 'Graduation project helper' : 'مساعد مشروع التخرج', sub: language === 'en' ? 'Your review, step by step' : 'مراجعتك خطوة بخطوة', to: '/grad-project', current: path === '/grad-project' }] : []),
    // «خلّي الـ PDF بيبحث» (owner, 2026-12-14: «هاي الاداة هتكون للكل»): a scanned PDF back with a hidden text layer
    { key: 'pdfsearch', icon: '🔎', Icon: FileSearch, label: language === 'en' ? 'Searchable PDF' : 'خلّي الـ PDF بيبحث', tip: language === 'en' ? 'Make a scanned PDF searchable' : 'خلّي الـ PDF الممسوح بيبحث', sub: language === 'en' ? 'Scanned file in, searchable file out' : 'ملف ممسوح بيرجعلك فيه بحث ونسخ', to: '/pdf-search', current: path === '/pdf-search', added: '2026-12-14' },
    { key: 'games', icon: '🎮', Icon: Gamepad2, label: language === 'en' ? 'Games' : 'الألعاب', tip: language === 'en' ? 'Games' : 'الألعاب', sub: language === 'en' ? 'Daily drug puzzle and more' : dailyOn(tw) ? 'خمّن الدواء وألعاب صيدلة جديدة' : 'دواء اليوم وألعاب صيدلة جديدة', to: '/games', current: GAME_PATHS.includes(path) },
    { key: 'fun', icon: '💊', Icon: Pill, label: <EditableText contentKey="header_nav_fun" defaultText={t('common.fun') || 'Fun'} />, tip: t('common.fun'), sub: t('pd.menu.funSub'), to: '/fun', current: path === '/fun' },
    // 2026-11-26: Mega Duck (same conditions as the giant-duck button; the sheet explains them) and the leaderboard
    { key: 'mega', icon: '🦆', Icon: Bird, label: 'Mega Duck', tip: 'Mega Duck', sub: language === 'en' ? 'The big duck game' : 'لعبة البطة العملاقة', onClick: () => { setOpen(false); if (megaDuckOpen()) navigate('/mega-duck'); else setGateOpen(true); }, current: path.startsWith('/mega-duck') },
    { key: 'lb', icon: '🥇', Icon: Medal, label: language === 'en' ? 'Leaderboard' : 'المتصدرين', tip: language === 'en' ? 'Leaderboard' : 'المتصدرين', sub: language === 'en' ? 'Mega Duck and the pharmacist game' : 'Mega Duck وأن تكون صيدلياً', to: '/leaderboard', current: path === '/leaderboard' },
    { key: 'dash', icon: '🎛️', Icon: LayoutDashboard, label: <EditableText contentKey="header_nav_dashboard" defaultText={t('common.dashboard') || 'Dashboard'} />, tip: t('common.dashboard'), sub: t('pd.menu.dashSub'), to: '/dashboard', current: path === '/dashboard' },
    // «حسابي» (2026-11-29): the site's own accounts, progress saved on every device
    ...(!acctShown ? [] : [{
      key: 'acct', icon: '👤', Icon: UserRound, onClick: () => { setOpen(false); navigate('/account'); },   // the «حسابي» page (2026-11-30)
      label: language === 'en' ? 'My account' : 'حسابي', tip: language === 'en' ? 'My account' : 'حسابي',
      sub: acct ? (language === 'en' ? `Signed in as ${acct.name}` : `داخل باسم ${acct.name}`) : (language === 'en' ? 'Your progress on all your devices' : 'تقدمك محفوظ على كل أجهزتك'),
      added: '2026-11-30',   // «جديد» for 2 days (src/lib/fresh.js)
    }]),
    // «لوحة المطورين» (owner, 2026-12-13): the developers and the owner only; a page of its own (/dev)
    ...(!isDev ? [] : [{
      key: 'dev', icon: '📐', Icon: PencilRuler, to: '/dev', current: path === '/dev',
      label: language === 'en' ? 'Developers' : 'لوحة المطورين', tip: language === 'en' ? 'Developers' : 'لوحة المطورين',
      sub: language === 'en' ? 'Edit mode, drafts, build a challenge' : 'وضع التعديل، المسودات، ابني تحدي',
    }]),
    // «لوحة الأدمن» (2026-12-06): the owner's session only (useIsAdmin asks the worker)
    ...(!isAdmin ? [] : [{
      key: 'admin', icon: '🛡️', Icon: ShieldCheck, to: '/admin', current: path === '/admin',
      label: language === 'en' ? 'Admin' : 'لوحة الأدمن', tip: language === 'en' ? 'Admin' : 'لوحة الأدمن',
      sub: language === 'en' ? 'Numbers, questions, notifications, students' : 'الأرقام، الأسئلة، الإشعارات، الطلاب',
    }]),
    { key: 'move', icon: '📲', Icon: Smartphone, label: language === 'en' ? 'Move my progress' : 'نقل تقدمي', tip: language === 'en' ? 'Move my progress' : 'نقل تقدمي', sub: language === 'en' ? 'Browser ⇄ app, all game progress' : 'بين المتصفح والتطبيق، تقدم كل الألعاب', onClick: () => { setOpen(false); setMoveOpen(true); } },
    // «🔔 الإشعارات»: opens the list (PushPanel); the sub line says whether they are on, the count is the unread ones
    ...(!pushAvailable ? [] : [{
      key: 'push', icon: '🔔', Icon: Bell, onClick: () => { setOpen(false); openPushPanel(); },
      label: t('pd.push.title'), tip: t('pd.push.title'),
      sub: pushUnread ? String(t('pd.push.unread')).replace('{n}', pushUnread) : t(pushState === 'on' ? 'pd.push.statusOn' : 'pd.push.listSub'),
      count: pushUnread,
    }]),
  ];

  const plain = (x) => (typeof x === 'string' ? x : '');
  // «لوحة الأدمن» stays out of «وضع التعديل» (owner, 2026-12-13): nobody can rename, hide or move the owner's way in
  const LOCKED = ['admin', 'dev'];
  const items = items0.map((it) => {
    if (LOCKED.includes(it.key)) return it;
    const tv = tweakCard(tw['menu:' + it.key], { title: plain(it.tip), sub: plain(it.sub), icon: '' });
    if (!tv.tweaked) return it;
    return { ...it, hidden: tv.hidden, ...(tv.icon ? { twIcon: tv.icon } : {}), ...(tw['menu:' + it.key].title ? { label: tv.title, tip: tv.title } : {}), ...(tw['menu:' + it.key].sub ? { sub: tv.sub } : {}) };
  }).filter((it) => twEditing || !it.hidden);
  const editMenu = (it) => () => {
    const o = items0.find((x) => x.key === it.key) || it;
    return { kind: 'card', target: 'menu:' + it.key, label: plain(o.tip), orig: { title: plain(o.tip), sub: plain(o.sub), icon: o.icon } };
  };
  // already in the top bar (desktop) / bottom bar (phones)
  // (on tablets, 769-1080px, neither bar is visible, so those stay; CSS hides them elsewhere)
  // (2026-12-13, owner) الإشعارات، دليل الأدوية، حساب الجرعات ومشروع التخرج are out of the menu (their pages and the
  // home tabs stay; دليل الأدوية keeps its top link on desktop)
  const MENU_HIDE = ['browse', 'push', 'drugs', 'dose', 'grad'];
  // (2026-12-13, owner's order) حسابي, then لوحة المطورين, then لوحة الأدمن, always on top (a developer's order can't move
  // them); then لوحة التحكم and the rest in the order above
  const MENU_PIN = ['acct', 'dev', 'admin'];
  const MENU_FIRST = ['dash'];
  const MENU_DUP = ['home', 'challenges', 'games', 'fun'];
  const menuItem = (it, i) => {
    const common = { className: `sm-item mm-in${MENU_DUP.includes(it.key) ? ' mm-dup' : ''}`, style: { '--i': i + 1 }, 'aria-current': it.current ? 'page' : undefined };
    const inner = (
      <>
        <span className="mm-ic" aria-hidden="true">{it.twIcon ? <TwIcon e={it.twIcon} size={20} /> : it.Icon ? <it.Icon size={20} strokeWidth={2.1} /> : it.icon}</span>
        <span className="sm-tx"><b>{it.label}</b><small>{it.sub}</small></span>
        {isFresh(it.added) && <span className="mm-badge">{t('pd.new')}</span>}
        {it.count ? <span className="mm-count">{it.count}</span> : null}
      </>
    );
    return it.to
      ? <Link key={it.key} to={it.to} onClick={(e) => { if (it.onClick) it.onClick(e); setOpen(false); }} {...common} {...editProps(twEditing && !LOCKED.includes(it.key), editMenu(it))} data-tw-off={it.hidden ? '' : undefined}>{inner}</Link>
      : <button key={it.key} type="button" onClick={it.onClick} {...common} {...editProps(twEditing && !LOCKED.includes(it.key), editMenu(it))} data-tw-off={it.hidden ? '' : undefined}>{inner}</button>;
  };

  return (
    <div className="pd">
      <header className={`pd-top${scrolled ? ' scrolled' : ''}${navHidden && !open ? ' hide' : ''}`} style={inGame || quack ? { display: 'none' } : undefined} aria-label={t('pd.menu.main')}>
        <Link to="/" onClick={goHome} className="pd-top-brand" aria-label={t('home.mainTitle')}>
          <span className="pd-logo"><BookLogo /></span>
          <span className="pd-top-name"><EditableText contentKey="header_mainTitle" defaultText={t('home.mainTitle') || 'Portal'} /></span>
        </Link>
        {!inGame && (
          <nav className="pd-top-links" aria-label={t('pd.menu.pages')}>
            {['home', 'challenges', 'fun', 'games', 'drugs'].map((k) => items.find((it) => it.key === k)).filter(Boolean).map((it) => {
              const cls = `pd-top-link${it.current ? ' on' : ''}`;
              const inner = <>{it.twIcon ? <TwIcon e={it.twIcon} size={16} /> : it.Icon ? <it.Icon size={16} strokeWidth={2} aria-hidden="true" /> : null}{it.tip}{it.count ? <b>{it.count}</b> : null}</>;
              return it.to
                ? <Link key={it.key} to={it.to} onClick={it.onClick} className={cls} aria-current={it.current ? 'page' : undefined}>{inner}</Link>
                : <button key={it.key} type="button" onClick={it.onClick} className={cls} aria-current={it.current ? 'page' : undefined}>{inner}</button>;
            })}
          </nav>
        )}
        <span className="pd-top-sp" />
        {/* the site's Instagram, beside the chick (owner, 2027-01-02); the line under it hides on phones when the bar is full */}
        <a className="pd-top-ig" href="https://www.instagram.com/pharmaduck7" target="_blank" rel="noopener noreferrer" aria-label={language === 'en' ? 'Follow us on Instagram' : 'تابعونا عالأنستا'}>
          <Instagram size={22} strokeWidth={2} aria-hidden="true" />
          <span>{language === 'en' ? 'Follow us' : 'تابعونا عالأنستا'}</span>
        </a>
        {/* the chick's show/hide button, across from the site's name (owner, 2026-12-16); the menu keeps its own */}
        <button type="button" className={`pd-top-ic pd-top-chick${chickVisible ? '' : ' off'}`} data-no-fe onClick={toggleChick} aria-pressed={chickVisible} aria-label={chickVisible ? (language === 'en' ? 'Hide the chick' : 'خبّي الكتكوت') : (language === 'en' ? 'Show the chick' : 'رجّع الكتكوت')} title={chickVisible ? (language === 'en' ? 'Hide the chick' : 'خبّي الكتكوت') : (language === 'en' ? 'Show the chick' : 'رجّع الكتكوت')}>
          {/* the 3D hatching chick, as in the owner's picture (2026-12-16); same image as the floating chick */}
          <img className="pd-top-chick-img" src="https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/1f423.webp" alt="" aria-hidden="true" width={28} height={28} draggable={false} />
        </button>
        <InstallButton />
        {!atHome && (
          <button type="button" className="pd-top-ic pd-top-back" onClick={goBack} aria-label={language === 'en' ? 'Back' : 'رجوع'}>
            <ArrowBack size={20} />
          </button>
        )}
        <button type="button" className={`pd-top-ic pd-top-menu${meAv ? ' pd-top-me' : ''}`} onClick={() => setOpen(true)} aria-label={t('pd.menu.open')} aria-expanded={open} aria-controls="pd-side-menu">
          {meAv || <MenuIcon />}
        </button>
      </header>

      <div className={`side-back${open ? ' open' : ''}`} aria-hidden="true" onClick={() => setOpen(false)} />
      <aside id="pd-side-menu" className={`side-menu${open ? ' open' : ''}`} aria-hidden={!open} aria-label={t('pd.menu.title')}>
        <div className="sm-head mm-in">
          {/* signed in to «حسابي»: the account's picture instead of the duck, and it opens the account page (2026-11-30) */}
          {acct || acctShown ? (
            <button type="button" data-fe-keep={acct && acct.avatar && !photoUrl(acct.avatar) ? '' : undefined} className={`mm-duck${acct && acct.avatar ? ' mm-me' : ''}`} onClick={() => { setOpen(false); navigate('/account'); }}
              aria-label={language === 'en' ? 'My account' : 'حسابي'}>
              {acct && photoUrl(acct.avatar) ? <img src={photoUrl(acct.avatar)} alt="" /> : ((acct && acct.avatar) || '🦆')}
            </button>
          ) : <span className="mm-duck" aria-hidden="true">🦆</span>}
          {editing ? (
            <form className="sm-hello sm-name" onSubmit={saveName}>
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={24} placeholder={t('pd.splash.placeholder')} aria-label={t('pd.menu.editName')} />
              <button type="submit">{t('pd.menu.saveName')}</button>
            </form>
          ) : (
            <div className="sm-hello">
              <b>{hello}</b><span>{helloSub}</span>
              {acct
                ? <button type="button" className="sm-edit" onClick={() => { setOpen(false); navigate('/account'); }}><UserRound size={12} aria-hidden="true" />{language === 'en' ? 'My account' : 'حسابي'}</button>
                : <button type="button" className="sm-edit" onClick={() => { setDraft(name); setEditing(true); }}><Pencil size={12} aria-hidden="true" />{name ? t('pd.menu.editName') : t('pd.menu.addName')}</button>}
              <span className="sm-gender" role="radiogroup" aria-label={t('pd.splash.genderLabel')}>
                {['m', 'f'].map((v) => (
                  <button key={v} type="button" role="radio" aria-checked={(gender || 'm') === v} className={(gender || 'm') === v ? 'on' : ''} onClick={() => saveGender(v)}>
                    {t(v === 'm' ? 'pd.splash.male' : 'pd.splash.female')}
                  </button>
                ))}
              </span>
            </div>
          )}
          <button type="button" className="sm-close" onClick={() => setOpen(false)} aria-label={t('pd.menu.close')}><CloseIcon /></button>
        </div>
        <nav className="sm-list" aria-label={t('pd.menu.pages')}>
          {[...MENU_PIN.map((k) => items.find((it) => it.key === k)).filter(Boolean),
            ...placeXp(orderList(tw, 'menu', [...MENU_FIRST.map((k) => items.find((it) => it.key === k)).filter(Boolean), ...items.filter((it) => !MENU_FIRST.includes(it.key) && !MENU_PIN.includes(it.key))]
              .filter((it) => !MENU_HIDE.includes(it.key)), (it) => it.key))].map(menuItem)}
          {twEditing && <button type="button" className="pd-tw-order" onClick={() => twEdit({ kind: 'order', target: 'ord:menu', label: 'القائمة', items: items.filter((it) => !MENU_HIDE.includes(it.key) && !LOCKED.includes(it.key) && !MENU_PIN.includes(it.key)).map((it) => ({ key: it.key, title: plain(it.tip) })) })}>رتّب القائمة</button>}
        </nav>
        <div className="mm-tools mm-in" style={{ '--i': items.length + 1 }}>
          <button type="button" className="mm-tool" onClick={toggleChick} aria-pressed={chickVisible}><span aria-hidden="true">🐣</span><small>{chickVisible ? t('pd.menu.chickOn') : t('pd.menu.chickOff')}</small></button>
          <button type="button" className="mm-tool" onClick={toggleLang}><span className="en" aria-hidden="true">{language === 'ar' ? 'EN' : 'ع'}</span><small>{t('pd.menu.language')}</small></button>
        </div>
      </aside>
      {showBar && (
        <nav className={`pd-bnav${barMin ? ' min' : ''}${unfold ? ' unfold' : ''}`} aria-label={t('pd.menu.pages')}>
          <span className="pd-bgr" aria-hidden="true">
            {BAR_GRAINS.map(([gx, gy, d, c], i) => <i key={i} style={{ '--gx': gx, '--gy': `${gy}px`, '--d': `${d}s`, '--c': c }} />)}
          </span>
          <span className="pd-bnav-bg" aria-hidden="true">
            <i />
            <svg width="130" height="80" viewBox="0 0 130 80" preserveAspectRatio="none"><path className="f" d="M0 0 H10 C27 0 31 6 37 18 C45 35 54 41 65 41 C76 41 85 35 93 18 C99 6 103 0 120 0 H130 V80 H0 Z" /><path className="s" d="M0 .5 H10 C27 .5 31 6.5 37 18.5 C45 35.5 54 41.5 65 41.5 C76 41.5 85 35.5 93 18.5 C99 6.5 103 .5 120 .5" /></svg>
            <i />
          </span>
          <div className="pd-bnav-row">
            {[
              { k: 'more', dx: -1.25, label: language === 'en' ? 'More' : 'المزيد', icon: meAv || <MoreIcon />, on: open, act: () => setOpen(true) },
              { k: 'challenges', dx: -0.55, label: t('pd.menu.challenges'), icon: <Trophy size={20} strokeWidth={2} />, act: openChallenge },
              { k: 'gap' },
              { k: 'fun', dx: 0.55, label: language === 'en' ? 'Pharmacist' : 'صيدلي', icon: <Pill size={20} strokeWidth={2} />, on: path === '/fun' && !open, act: () => navigate('/fun') },
              { k: 'games', dx: 1.25, label: language === 'en' ? 'Games' : 'الألعاب', icon: <Gamepad2 size={20} strokeWidth={2} />, on: GAME_PATHS.includes(path) && !open, act: () => navigate('/games') },
            ].map((b) => {
              const tv = b.k === 'gap' ? null : tw['nav:' + b.k];
              if (!tv) return b;
              return { ...b, hidden: tv.hidden, label: tv.title || b.label, ...(tv.icon ? { icon: <TwIcon e={tv.icon} size={20} /> } : {}) };
            }).filter((b) => twEditing || !b.hidden).map((b) => (b.k === 'gap'
              ? <span key="gap" className="pd-bt gap" aria-hidden="true" />
              : (
                <button key={b.k} type="button" className={`pd-bt${b.on ? ' on' : ''}${b.k === 'more' && meAv ? ' me' : ''}`} style={{ '--k': b.dx }} onClick={b.act} data-tw-off={b.hidden ? '' : undefined}
                  {...editProps(twEditing && b.k !== 'more', { kind: 'card', target: 'nav:' + b.k, label: 'الشريط السفلي: ' + b.label, fields: ['icon', 'title', 'hidden'], orig: { title: b.label, icon: NAV_ICON[b.k] } })} aria-current={b.on ? 'page' : undefined} tabIndex={barMin ? -1 : undefined}>
                  <span className="ico"><span className="cap" /><span className="seam" />{b.icon}</span>
                  <span className="lb">{b.label}</span>
                  {b.count ? <span className="ct">{b.count}</span> : null}
                </button>
              )))}
          </div>
          <Link to="/" onClick={goHome} className={`pd-bfab${path === '/' && !open ? ' on' : ''}`} aria-label={t('common.home')} aria-current={path === '/' ? 'page' : undefined}>
            <span className="ring" aria-hidden="true" />
            <Home size={24} strokeWidth={2.2} aria-hidden="true" />
            <span className="lb">{t('common.home')}</span>
          </Link>
          <button type="button" className="pd-bcap" onClick={openBar} aria-label={language === 'en' ? 'Show the menu' : 'إظهار القائمة'} tabIndex={barMin ? undefined : -1}>
            <span className="lf" aria-hidden="true" /><span className="rt" aria-hidden="true" />
            <span className="seam" aria-hidden="true" />
            <span className="h" aria-hidden="true">
              {path === '/fun' ? <Pill size={16} strokeWidth={2.2} /> : <Home size={16} strokeWidth={2.2} />}
            </span>
            <span className="h" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m6 15 6-6 6 6" /></svg>
            </span>
          </button>
        </nav>
      )}
      <ProgressTransfer open={moveOpen} onClose={() => setMoveOpen(false)} />
      <AccountChooser />
      <PushPanel />
      {/* the 8-hour tips invite: opens by itself once on the home page (not on its other tabs) */}
      <PushPrompt auto={path === '/' && !new URLSearchParams(location.search).get('tab')} />
      <MegaDuckGate open={gateOpen} onClose={() => setGateOpen(false)} />
    </div>
  );
};

export default Header;
