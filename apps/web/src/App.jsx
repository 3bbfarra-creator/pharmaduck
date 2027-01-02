import React, { Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Route, Routes, BrowserRouter as Router, useLocation, useNavigate, useParams, Navigate } from 'react-router-dom';
import { isSlugPath } from '@/lib/shareSlugs';
import { Toaster, toast } from 'sonner';
import { watchReminders } from '@/lib/xpReminders';
import { Helmet } from 'react-helmet';
import ScrollToTop from './components/ScrollToTop.jsx';
import HomePage, { ThemeToggle } from './pages/HomePage.jsx';
import Header from './components/Header.jsx';
import { initGlassTabs } from './lib/glassTabs.js';
import { LazyMotion, MotionConfig } from 'framer-motion';
import { isLowPower, subscribeLowPower } from './lib/power.js';
import { startLeaderboardSync } from './lib/leaderboard.js';
import { startMembersSync } from './lib/members.js';
import { useTw, tweakCard, orderList, flagOn, twEdit, twNow, editProps, twText, SECTION_DEFAULTS } from './lib/tweaks.js';
import { dailyOn } from './lib/dailyDrug.js';
import DevLayer from './components/DevLayer.jsx';
import QuestionFix from './components/QuestionFix.jsx';
import { applyFixes } from './lib/fixes.js';
import { setDomTweaks } from './lib/domtweaks.js';
import { startDevTexts } from './lib/devCodes.js';
startDevTexts();   // the developers' new texts of «أن تكون صيدلياً» (ftx: tweaks) join TEXT_DATABASE
import { useLiveChallenges, linkOf } from './lib/devchal.js';
import { accountsAvailable, gameNet } from '@/lib/account';   // «فريق التشخيص» in «مستشفى البطة» (already in the bundle through Header)
import { PdAmbient, Words, DuckSteps, BookLogo, Fold } from './components/PdUi.jsx';
import NewYear from './components/NewYear.jsx';
import { play, POP, whenSeen } from '@/lib/anim';
import Footer from './components/Footer.jsx';
import { FavoritesPanel, NewFilesPanel } from './components/FileCard.jsx';
import { LanguageProvider, useLanguage } from './hooks/useLanguage.jsx';
import ChallengeLoading, { afterIntro } from './components/ChallengeLoading.jsx';
import { useOnline } from './lib/utils';
import { WifiOff, Lock, Trophy, Gamepad2, Bird, FlaskConical, FileText, Check, X, Pill } from 'lucide-react';
import { isFresh } from '@/lib/fresh';
import { lineIcon } from '@/lib/lineIcons';   // emoji -> thin line icons (2026-12-01)   // «جديد» badges: 2 days after `added`
// framer-motion's features load after the first paint (LazyMotion in PowerMotion below)
const loadMotion = () => import('./lib/motionFeatures.js').then((r) => r.default);
// Lazy load the game to optimize initial bundle size (isolated, loaded only when opened)
const MegaDuckPharmaPage = React.lazy(() => import('./pages/game/MegaDuckPharmaPage.jsx'));
// pages most visits never open load only when opened (2026-11-17: smaller first download)
const DashboardPage = React.lazy(() => import('./pages/DashboardPage.jsx'));
const FunPage = React.lazy(() => import('./pages/FunPage.jsx'));
// «دليل الأدوية» (2026-11-25): the page and its data (src/data/drugs.json) load only when /drugs opens
const DailyDrugPage = React.lazy(() => import('./pages/DailyDrugPage.jsx'));
const DrugsPage = React.lazy(() => import('./pages/DrugsPage.jsx'));
const LeaderboardPage = React.lazy(() => import('./pages/LeaderboardPage.jsx'));
const MembersPage = React.lazy(() => import('./pages/MembersPage.jsx'));
const CustomPage = React.lazy(() => import('./components/CustomPage.jsx'));
const GameEngine = React.lazy(() => import('./components/GameEngine.jsx'));
const ExtractPage = React.lazy(() => import('./pages/ExtractPage.jsx'));
const PdfSearchPage = React.lazy(() => import('./pages/PdfSearchPage.jsx'));   // «خلّي الـ PDF بيبحث» (2026-12-14): for everyone   // «استخرج النصوص» (2026-12-14): slides and exams to text
const ChalUploadPage = React.lazy(() => import('./pages/ChalUploadPage.jsx'));   // «ارفع تحدي من برّا الموقع» (2026-12-14): built in the site's challenge format
const XPageUploadPage = React.lazy(() => import('./pages/XPageUploadPage.jsx'));   // «صفحة من برّا» (2026-12-14): a page made outside the site, linked to the student's account
const XPage = React.lazy(() => import('./components/XPage.jsx'));
import AttachedGames from './components/AttachedGames.jsx';   // «لعبة جوّا تحدي» (2026-12-14): «ألعاب إضافية» in a challenge's tab bar   // «صانع الألعاب» (2026-12-13): a game made at /dev/games
const DuckAsk = React.lazy(() => import('./components/DuckAsk.jsx'));   // «اسأل البطة» (2026-12-20)
import QuackStage, { QuackHold } from './components/QuackStage.jsx';   // «اسأل البطة» as a chat page (/ask-duck), and how it opens
const GameMakerPage = React.lazy(() => import('./pages/GameMakerPage.jsx'));
const DevPage = React.lazy(() => import('./pages/DevPage.jsx'));
const QuackToolsPage = React.lazy(() => import('./pages/QuackToolsPage.jsx'));   // «أدوات Quack» (2026-12-23)
const MegaStatsPage = React.lazy(() => import('./pages/MegaStatsPage.jsx'));   // «صعوبة Mega Duck» (2026-12-19), developers only
const DevCodesPage = React.lazy(() => import('./pages/DevCodesPage.jsx'));   // «الأكواد والنصوص» (2026-12-13), developers only   // «لوحة المطورين» (2026-12-13), from the side menu   // «ابني تحدي» (2026-12-13), developers only
const CustomChallenge = React.lazy(() => import('./components/CustomChallenge.jsx'));   // «أعضاء الموقع» (2026-12-13)
const SubjectChallenge = React.lazy(() => import('./components/SubjectChallenge.jsx'));   // an upload in the pathophysiology format (2026-12-14)
// «مساعد مشروع التخرج» (2026-12-03): step-by-step helper for review projects; published 2026-12-06 (SHOW_GUIDE)
const ReviewGuidePage = React.lazy(() => import('./pages/ReviewGuidePage.jsx'));
const SHOW_GUIDE = true;   // published on pharmaduck.com 2026-12-06 (owner's request)
const AccountPage = React.lazy(() => import('./pages/AccountPage.jsx'));
const AdminPage = React.lazy(() => import('./pages/AdminPage.jsx'));   // «لوحة الأدمن», the owner only (2026-12-05)   // «حسابي» (2026-11-30)
const DoseCalculator = React.lazy(() => import('./components/DoseCalculator.jsx'));
// (2026-11-27) the drug guide lives in a home page tab now; old /drugs links (and ?q=) open that tab
function DrugsToHome() {
  const loc = useLocation();
  const q = new URLSearchParams(loc.search);
  q.set('tab', 'drugs');
  return <Navigate to={`/?${q}`} replace />;
}
const PageLoading = () => (
  <div className="min-h-[70vh] pt-28 pb-16 flex items-center justify-center">
    <DuckSteps label="جاري التحميل" />
  </div>
);

/* Pharma Challenge (تحدي الفارما): a boss-battle revision game for Pharma 1, 2 and 3 with a short lesson for
   every chapter. The game is plain JavaScript in /public/challenge (question bank, lessons, game window),
   loaded only when this page opens, so the rest of the site stays as light as before. */

let loading = null;
/* the shared look of every challenge's «شرح» (public/challenge/notes-blocks.js, 2026-12-04): loaded before a challenge's data */
const NB_V = '20270102a';   // 20270102a: المشاهد جوّا مقطع متحرك · 20261224d: حركات القوالب زي الارتفاكت بالزبط · 20261224c: 62 مشهد جديد · 20261224b: حركات القوالب والمشاهد الجديدة · 20261224a: اسم مرجع فيه رقم PMC · 20261223a: اسم المرجع بدل «slides» · 20261222b: زر «شوف التخطيط» · 20261222a: نصوص المشاهد بتتنسخ · 20261216a: تحدي تصميم الدواء ومشاهده · a (2026-12-15): وسم «من المراجع» بدون «ش»
// «ريش الاحتفال» (2026-12-06): cheer.js comes with the shared files of every challenge; it never holds a challenge up
let cheerLoading = null;
const loadCheer = () => { if (!cheerLoading && !window.pdCheer) cheerLoading = loadScript('/challenge/cheer.js?v=20261224b').catch(() => { cheerLoading = null; }); };
const loadNotes = () => { loadCheer(); return loadScript(`/challenge/notes-blocks.js?v=${NB_V}`); };
if (typeof window !== 'undefined') window.pdLoadNotes = loadNotes;   // «ابني تحدي»: the builder's preview shows the notes like the real page
const loadScript = (src) => new Promise((resolve, reject) => {
  const s = document.createElement('script');
  s.src = src; s.async = false;
  // «صحّح سؤال أو شرح» (2026-12-13): the developers' corrections reach a challenge's data before the challenge reads it
  s.onload = () => { try { applyFixes(twNow()); } catch (e) { /* never holds a challenge up */ } resolve(); };
  s.onerror = () => reject(new Error(`failed: ${src}`));
  document.head.appendChild(s);
});
if (typeof window !== 'undefined') window.pdLoadScript = loadScript;   // «صفحة من برّا» (lib/xpDoors.js) loads the question banks the same way
const loadChallenge = () => {
  if (window.pdGame) return Promise.resolve(window.pdGame);
  if (!loading) {
    const v = '20261224c';
    // the shared notes format first, then all 3 download at the same time; async=false keeps them running in this order
    loading = loadNotes().then(() => Promise.all(['qbank', 'lessons', 'game'].map((f) => loadScript(`/challenge/${f}.js?v=${v}`))))
      .then(() => window.pdGame)
      .catch((e) => { loading = null; throw e; });
  }
  return loading;
};

const ChallengePage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    window.pdToast = (msg) => toast(msg);
    window.pdGameOnClose = () => { if (alive) navigate('/challenges'); };
    afterIntro(loadChallenge()).then((game) => {
      if (!alive || !game) return;
      const q = new URLSearchParams(location.search);
      const play = (q.get('play') || '').split('.');
      if (q.get('exam')) game.exam();
      else if (play.length === 3 && game.play) game.play(play[0], play[1], +play[2]);
      else if (q.get('c') && game.course) game.course(q.get('c'));
      else game.open();
    }).catch(() => { if (alive) setFailed(true); });
    return () => {
      alive = false;
      window.pdGameOnClose = null;
      if (window.pdGame) window.pdGame.close();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Helmet><title>{`${t('pd.menu.challenge')} | ${t('home.mainTitle')}`}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/')}>{t('pd.challenge.back')}</button>
            </div>
          </>
        ) : (
          <>
            <ChallengeLoading kind="pharma" name={t('pd.menu.challenge')} text={t('pd.challenge.loading')} />
          </>
        )}
      </div>
    </>
  );
};

/* Anatomy Challenge 1 & 2: one plain JS file in public/challenge (data + UI), opened like the Pharma Challenge */
let anatLoading = null;
const loadAnatomy = () => {
  if (window.pdAnat) return Promise.resolve(window.pdAnat);
  if (!anatLoading) {
    anatLoading = loadNotes().then(() => loadScript('/challenge/anatomy.js?v=20261224c')).then(() => window.pdAnat).catch((e) => { anatLoading = null; throw e; });
  }
  return anatLoading;
};

/* 2026-12-07 (owner's request): one «تحدي الأناتومي» card; /anatomy alone is the chooser between the two parts (like
   العضوية), and /anatomy?c=ap1 | ap2 opens a part. Closing a part comes back to the chooser. */
const AnatomyPage = () => {
  const location = useLocation();
  const q0 = new URLSearchParams(location.search);
  if (!q0.get('c') && !q0.get('play')) return <AnatomyHub />;
  return <AnatomyPart />;
};
const AnatomyPart = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  const anatKind = new URLSearchParams(location.search).get('c') === 'ap2' ? 'ap2' : 'ap1';
  const anatName = t(anatKind === 'ap2' ? 'pd.anat.name2' : 'pd.anat.name1');
  useEffect(() => {
    let alive = true;
    window.pdAnatOnClose = () => { if (alive) navigate('/anatomy'); };
    const q = new URLSearchParams(location.search);
    const c = q.get('c');
    const play = (q.get('play') || '').split('.');
    afterIntro(loadAnatomy()).then((a) => {
      if (alive && a) a.open({ course: c === 'ap1' || c === 'ap2' ? c : undefined, play: play.length === 2 ? play : undefined });
    }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdAnatOnClose = null; if (window.pdAnat) window.pdAnat.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.anat.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <>
            <ChallengeLoading kind={anatKind} name={anatName} text={t('pd.anat.loading')} />
          </>
        )}
      </div>
    </>
  );
};

/* Botany Challenge (2026-11-25): plain JS in public/challenge (engine + data); small WebP pictures load on demand from
   /challenge/botany/. Two tabs: the stages (?tab=play) and the 100-question quiz (?tab=quiz) */
let botLoading = null;
const loadBotany = () => {
  if (window.pdBot) return Promise.resolve(window.pdBot);
  if (!botLoading) {
    botLoading = loadNotes().then(() => loadScript('/challenge/botany-data.js?v=20261224c'))
      .then(() => loadScript('/challenge/botany-dard.js?v=20261201a'))   // «امتحان دردونة» (2026-11-30)
      .then(() => loadScript('/challenge/botany.js?v=20261217a'))
      .then(() => window.pdBot)
      .catch((e) => { botLoading = null; throw e; });
  }
  return botLoading;
};

const BotanyPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    window.pdBotOnClose = () => { if (alive) navigate('/challenges'); };
    const q = new URLSearchParams(location.search);
    const play = (q.get('play') || '').split('.');
    afterIntro(loadBotany()).then((b) => {
      if (alive && b) b.open({ tab: q.get('tab') || '', play: play.length === 2 ? play : undefined });
    }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdBotOnClose = null; if (window.pdBot) window.pdBot.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.bot.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <>
            <ChallengeLoading kind="bot" name={t('pd.bot.name')} text={t('pd.bot.loading')} />
          </>
        )}
      </div>
    </>
  );
};

/* Research Methodology Challenge (2026-11-26): a copy of the Botany engine (public/challenge/research.js) with its data
   (research-data.js): chapter stages (?tab=play) and the past-exam questions (?tab=quiz) */
let resLoading = null;
const loadResearch = () => {
  if (window.pdRes) return Promise.resolve(window.pdRes);
  if (!resLoading) {
    resLoading = loadNotes().then(() => loadScript('/challenge/research-data.js?v=20261224c'))
      .then(() => loadScript('/challenge/research.js?v=20261207p'))
      .then(() => window.pdRes)
      .catch((e) => { resLoading = null; throw e; });
  }
  return resLoading;
};

const ResearchPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    window.pdResOnClose = () => { if (alive) navigate('/challenges'); };
    const q = new URLSearchParams(location.search);
    const play = (q.get('play') || '').split('.');
    afterIntro(loadResearch()).then((r) => {
      if (alive && r) r.open({ tab: q.get('tab') || '', play: play.length === 2 ? play : undefined });
    }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdResOnClose = null; if (window.pdRes) window.pdRes.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.res.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <>
            <ChallengeLoading kind="res" name={t('pd.res.name')} text={t('pd.res.loading')} />
          </>
        )}
      </div>
    </>
  );
};

/* Microbiology Challenge (2026-11-26): a copy of the research engine (public/challenge/micro.js) with its data
   (micro-data.js): chapter stages (?tab=play) and the past-exam questions (?tab=quiz) */
let micLoading = null;
const loadMicro = () => {
  if (window.pdMic) return Promise.resolve(window.pdMic);
  if (!micLoading) {
    micLoading = loadNotes().then(() => loadScript('/challenge/micro-data.js?v=20261226a'))
      .then(() => loadScript('/challenge/micro.js?v=20261207p'))
      .then(() => window.pdMic)
      .catch((e) => { micLoading = null; throw e; });
  }
  return micLoading;
};

const MicroPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    window.pdMicOnClose = () => { if (alive) navigate('/challenges'); };
    const q = new URLSearchParams(location.search);
    const play = (q.get('play') || '').split('.');
    afterIntro(loadMicro()).then((m) => {
      if (alive && m) m.open({ tab: q.get('tab') || '', play: play.length === 2 ? play : undefined });
    }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdMicOnClose = null; if (window.pdMic) window.pdMic.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.mic.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <>
            <ChallengeLoading kind="mic" name={t('pd.mic.name')} text={t('pd.mic.loading')} />
          </>
        )}
      </div>
    </>
  );
};

/* Pathology Challenge (2026-11-30): a copy of the microbiology engine (public/challenge/patho.js) with its data
   (patho-data.js): chapter stages (?tab=play) and the past-exam questions (?tab=quiz) */
let patLoading = null;
const loadPatho = () => {
  if (window.pdPat) return Promise.resolve(window.pdPat);
  if (!patLoading) {
    patLoading = loadNotes().then(() => loadScript('/challenge/patho-data.js?v=20261224c'))
      .then(() => loadScript('/challenge/patho.js?v=20261217a'))
      .then(() => window.pdPat)
      .catch((e) => { patLoading = null; throw e; });
  }
  return patLoading;
};

const PathoPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    window.pdPatOnClose = () => { if (alive) navigate('/challenges'); };
    const q = new URLSearchParams(location.search);
    const play = (q.get('play') || '').split('.');
    afterIntro(loadPatho()).then((m) => {
      if (alive && m) m.open({ tab: q.get('tab') || '', play: play.length === 2 ? play : undefined });
    }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdPatOnClose = null; if (window.pdPat) window.pdPat.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.pat.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <>
            <ChallengeLoading kind="pat" name={t('pd.pat.name')} text={t('pd.pat.loading')} />
          </>
        )}
      </div>
    </>
  );
};

/* تحدي الصيدلانيات (2026-12-04): three parts on the same engine design, each a copy of the pathology engine with its own data
   and «تدريبات» games: part 1 = ceutics-data.js + ceutics-lab.js + ceutics.js (window.pdCeu), part 2 = ceutics2-data.js +
   (2026-12-04: parts 1 and 2 also load ceutics-forms.js, the «المجسمات 3D» viewer; three.js comes from /vendor/three/ when it opens)
   ceutics2-lab.js + ceutics2.js (window.pdCeu2), part 3 = ceutics3-data.js + ceutics3-lab.js + ceutics3.js (window.pdCeu3).
   /pharmaceutics is the chooser (ChemHub), /pharmaceutics/1, /2 and /3 the parts.
   Tabs: ?tab=play (stages), ?tab=quiz (past questions), ?tab=lab (games). Published 2026-12-04 (SHOW_CEU). */
const CEU_V = '20261229';
const CEU_PARTS = {
  1: { files: ['ceutics-data', 'ceutics-forms', 'ceutics-lab', 'ceutics'], g: 'pdCeu', hook: 'pdCeuOnClose', tk: 'pd.ceu.p1' },
  2: { files: ['ceutics2-data', 'ceutics-forms', 'ceutics2-lab', 'ceutics2'], g: 'pdCeu2', hook: 'pdCeu2OnClose', tk: 'pd.ceu.p2' },
  3: { files: ['ceutics3-data', 'ceutics3-lab', 'ceutics3'], g: 'pdCeu3', hook: 'pdCeu3OnClose', tk: 'pd.ceu.p3' }
};
const ceuLoading = {};
const loadCeutics = (part) => {
  const cfg = CEU_PARTS[part];
  if (window[cfg.g]) return Promise.resolve(window[cfg.g]);
  if (!ceuLoading[part]) {
    ceuLoading[part] = cfg.files.reduce((pr, f) => pr.then(() => loadScript(`/challenge/${f}.js?v=${CEU_V}`)), loadNotes())
      .then(() => window[cfg.g])
      .catch((e) => { ceuLoading[part] = null; throw e; });
  }
  return ceuLoading[part];
};

const CeuticsPage = ({ part }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  const cfg = CEU_PARTS[part];
  useEffect(() => {
    let alive = true;
    window[cfg.hook] = () => { if (alive) navigate('/pharmaceutics'); };
    const q = new URLSearchParams(location.search);
    const play = (q.get('play') || '').split('.');
    const tab = q.get('tab');
    afterIntro(loadCeutics(part)).then((m) => {
      if (alive && m) m.open({ tab: tab || '', play: play.length === 2 ? play : undefined });
    }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window[cfg.hook] = null; if (window[cfg.g]) window[cfg.g].close(); };
  }, [location.search, part]);
  return (
    <>
      <Helmet><title>{t('pd.ceu.title') + ' · ' + t(cfg.tk) + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <>
            <ChallengeLoading kind="ceu" name={t('pd.ceu.name')} text={t('pd.ceu.loading')} />
          </>
        )}
      </div>
    </>
  );
};

/* تحدي الكيمياء الحيوية (2026-12-05): two parts on the same engine, each with its own data and «تدريبات» games.
   Part 1 = الكيمياء الحيوية (1): biochem-data.js (12 chapters of Biochemistry I), biochem-figs.js (the lesson figures, SVG),
   biochem-lab.js and biochem.js (window.pdBio). Part 2 = الكيمياء الحيوية (2), third year: biochem2-data.js (12 chapters
   of Biochemistry II: glucose, glycogen, minor pathways, cholesterol and lipoproteins, liver, kidney and MI tests),
   biochem2-lab.js and biochem2.js (window.pdBio2). /biochem is the chooser (ChemHub); old /biochem?tab=… links go to part 1.
   ?tab=play|quiz|lab, ?play=ch.level. Published on pharmaduck.com 2026-12-06 (SHOW_BIO). */
const BIO_V = '20261224c';
const BIO_PARTS = {
  1: { files: ['biochem-data', 'biochem-figs', 'biochem-lab', 'biochem'], g: 'pdBio', hook: 'pdBioOnClose', tk: 'pd.bio.p1' },
  2: { files: ['biochem2-data', 'biochem2-lab', 'biochem2'], g: 'pdBio2', hook: 'pdBio2OnClose', tk: 'pd.bio.p2' }
};
const bioLoading = {};
const loadBiochem = (part) => {
  const cfg = BIO_PARTS[part];
  if (window[cfg.g]) return Promise.resolve(window[cfg.g]);
  if (!bioLoading[part]) {
    bioLoading[part] = cfg.files.reduce((pr, f) => pr.then(() => loadScript(`/challenge/${f}.js?v=${BIO_V}`)), loadNotes())
      .then(() => window[cfg.g])
      .catch((e) => { bioLoading[part] = null; throw e; });
  }
  return bioLoading[part];
};

const BiochemPage = ({ part }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  const cfg = BIO_PARTS[part];
  useEffect(() => {
    let alive = true;
    window[cfg.hook] = () => { if (alive) navigate('/biochem'); };
    const q = new URLSearchParams(location.search);
    const play = (q.get('play') || '').split('.');
    const tab = q.get('tab');
    afterIntro(loadBiochem(part)).then((m) => {
      if (alive && m) m.open({ tab: tab || '', play: play.length === 2 ? play : undefined });
    }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window[cfg.hook] = null; if (window[cfg.g]) window[cfg.g].close(); };
  }, [location.search, part]);
  return (
    <>
      <Helmet><title>{t('pd.bio.title') + ' · ' + t(cfg.tk) + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <>
            <ChallengeLoading kind="bio" name={t('pd.bio.name')} text={t('pd.bio.loading')} />
          </>
        )}
      </div>
    </>
  );
};

/* الفيزيولوجيا المرضية (2026-12-03): نفس محرّك تحديات المواد، بالثيم تبع الموقع. التبويبات: «الشرح» (pathophys-data.js،
   شرح المحاضرات التمانية من شرائح BPHD 4327)، «الأسئلة» (pathophys-qbank.js، 4 مراحل لكل محاضرة وامتحان تجريبي 25 سؤال)،
   و«طبّق معلوماتك» (سبع ألعاب: pathophys-lab.js وبياناتها pathophys-games.js). المحرّك pathophys.js (window.pdPhys).
   ?tab=learn|play|lab ، ?play=ch.level ، ?lesson=ch. مخفيّة عن الموقع المنشور لحد ما تخلص (SHOW_PHYS). */
const PHYS_V = '20261224a';
const PHYS_FILES = ['pathophys-data', 'pathophys-qbank', 'pathophys-games', 'pathophys-lab', 'pathophys-figs', 'pathophys'];
let physLoading = null;
const loadPhys = () => {
  if (window.pdPhys) return Promise.resolve(window.pdPhys);
  if (!physLoading) {
    physLoading = PHYS_FILES.reduce((pr, f) => pr.then(() => loadScript(`/challenge/${f}.js?v=${PHYS_V}`)), loadNotes())
      .then(() => window.pdPhys)
      .catch((e) => { physLoading = null; throw e; });
  }
  return physLoading;
};

const PhysPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    window.pdPhysOnClose = () => { if (alive) navigate('/challenges'); };
    const q = new URLSearchParams(location.search);
    const play = (q.get('play') || '').split('.');
    afterIntro(loadPhys()).then((m) => { if (alive && m) m.open({ tab: q.get('tab') || '', play: play.length === 2 ? play : undefined, lesson: q.get('lesson') || '' }); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdPhysOnClose = null; if (window.pdPhys) window.pdPhys.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.phys.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <>
            <ChallengeLoading kind="phys" name={t('pd.phys.name')} text={t('pd.phys.loading')} />
          </>
        )}
      </div>
    </>
  );
};

/* علم الوراثة الجزيئي (2026-12-06): نفس محرّك فسيولوجية الأمراض (genetics.js، window.pdGen). التبويبات: «الشرح»
   (genetics-data.js، 12 شابتر مع مشاهد متحركة)، «أسئلة سابقة» (كل الأسئلة بتبويب واحد بلا مراحل: الميد
   والفاينل 2026 genetics-past.js، وأسئلة كل شابتر genetics-qbank.js)، و«طبّق معلوماتك» (genetics-lab.js وبياناتها genetics-games.js). ?tab=learn|past|lab ، ?play=ch (أسئلة الشابتر) ،
   ?lesson=ch. منشور على pharmaduck.com من 2026-12-06 (SHOW_GEN). */
const GEN_V = '20261223a';
const GEN_FILES = ['genetics-data', 'genetics-qbank', 'genetics-past', 'genetics-games', 'genetics-lab', 'genetics'];
let genLoading = null;
const loadGen = () => {
  if (window.pdGen) return Promise.resolve(window.pdGen);
  if (!genLoading) {
    genLoading = GEN_FILES.reduce((pr, f) => pr.then(() => loadScript(`/challenge/${f}.js?v=${GEN_V}`)), loadNotes())
      .then(() => window.pdGen)
      .catch((e) => { genLoading = null; throw e; });
  }
  return genLoading;
};

const GenPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    window.pdGenOnClose = () => { if (alive) navigate('/challenges'); };
    const q = new URLSearchParams(location.search);
    const play = (q.get('play') || '').split('.');
    afterIntro(loadGen()).then((m) => { if (alive && m) m.open({ tab: q.get('tab') || '', play: play.length === 2 ? play : undefined, lesson: q.get('lesson') || '' }); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdGenOnClose = null; if (window.pdGen) window.pdGen.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.gen.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <ChallengeLoading kind="gen" name={t('pd.gen.name')} text={t('pd.gen.loading')} />
        )}
      </div>
    </>
  );
};

/* العلاجيات الدوائية «مستشفى البطة» (2026-12-08): نفس محرّك الوراثة (pharmacotherapy.js، window.pdRx). التبويبات: «الأقسام»
   (pharmacotherapy-data.js: 9 شابترات = 9 أقسام بالمستشفى، مع مشاهد متحركة جديدة بكل قسم)، «المناوبة»
   (pharmacotherapy-lab.js وبياناتها pharmacotherapy-games.js: المناوبة، ممنوع!، السلالم، مُركّب المقالي، …)،
   و«الأسئلة» (فاينل أكتوبر 2026 pharmacotherapy-past.js، وبنك pharmacotherapy-qbank.js بأسلوب Lippincott وDiPiro).
   ?tab=learn|lab|past ، ?play=ch (أسئلة القسم) ، ?lesson=ch. على الموقع التجريبي وبالتطوير بس لحد ما صاحب الموقع يقول «انشر» (SHOW_RX). */
const RX_V = '20270102a';   // 20270102a: جرعة oseltamivir مع ضعف الكلى، السلايد والنشرة · 20261226a: إشعاع الـ CT وتغيير القسطرة حسب المرجع · 20261224a: COPD مع arrhythmia · 20261222a: باب لمختبر تخطيط القلب · 2026-12-15: شرح «من المراجع» للحالات اللي مش بالسلايدات · old: '20261211a';   // a (2026-12-11): «🏥 راجع علاج مرضى القسم» and the rank «صيدلي مقيم»; b: «الطوارئ مزحومة» moved to the «مستشفى البطة» game (/duck-hospital); c: its card in the lab removed; d: a lesson's «🏥 عالج مرضى القسم»; e: «يعني شو؟» (فيوكروموسيتوما، Conn) بتقييم مريض الضغط
const RX_FILES = ['pharmacotherapy-data', 'pharmacotherapy-qbank', 'pharmacotherapy-past', 'pharmacotherapy-games', 'pharmacotherapy-lab', 'pharmacotherapy'];
let rxLoading = null;
const loadRx = () => {
  if (window.pdRx) return Promise.resolve(window.pdRx);
  if (!rxLoading) {
    rxLoading = RX_FILES.reduce((pr, f) => pr.then(() => loadScript(`/challenge/${f}.js?v=${RX_V}`)), loadNotes())
      .then(() => window.pdRx)
      .catch((e) => { rxLoading = null; throw e; });
  }
  return rxLoading;
};

const RxPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    const q = new URLSearchParams(location.search);
    /* 2026-12-08: «مستشفى البطة» opens a lesson here (?lesson=chd&sec=3&from=hosp); closing it goes back to that ward.
       pdRxGo/pdRxHosp let the lesson's «🏥 عالج مرضى القسم» open the game, only where the game is shown */
    const hospOn = flagOn(twNow(), 'hosp', SHOW_HOSP);   // «الأقسام» switch (2026-12-13)
    const fromHosp = hospOn && q.get('from') === 'hosp';
    window.pdRxOnClose = () => { if (alive) navigate(fromHosp ? `/duck-hospital?ward=${encodeURIComponent(q.get('lesson') || '')}` : '/challenges'); };
    window.pdRxGo = (to) => navigate(to);
    window.pdRxHosp = hospOn;
    const play = (q.get('play') || '').split('.');
    afterIntro(loadRx()).then((m) => { if (alive && m) m.open({ tab: q.get('tab') || '', play: play.length === 2 ? play : undefined, lesson: q.get('lesson') || '', sec: q.get('sec') || '' }); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdRxOnClose = null; window.pdRxGo = null; if (window.pdRx) window.pdRx.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.rx.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <ChallengeLoading kind="rx" name={t('pd.rx.name')} text={t('pd.rx.loading')} />
        )}
      </div>
    </>
  );
};

/* علم السموم «مركز السموم» (2026-12-11): نفس محرّك العلاجيات (tox.js، window.pdTox). التبويبات: «الغرف»
   (tox-data.js: 13 شابتر = 13 غرفة بمركز السموم، مع مشاهد متحركة)، «المركز» (tox-lab.js وبياناتها tox-games.js:
   «مركز السموم» الجديدة، ممنوع!، رتّب الآلية، المقالي، …)، و«الأسئلة» (أربع امتحانات سابقة tox-past.js،
   وبنك tox-qbank.js بأسلوب Casarett & Doull وGoldfrank).
   ?tab=learn|lab|past ، ?play=ch ، ?lesson=ch. منشور على pharmaduck.com من 2026-12-12 (SHOW_TOX). */
const TOX_V = '20261224d';   // 20261224d: الـ immunoassay فحص مبدئي · 20261224c: مشهد الجرعة والاستجابة · 20261223b: أسماء المراجع · 20261223a: باب تسمم Digoxin · 20261222a: باب لمختبر تخطيط القلب · 20261212e: خط مركز السموم ما بيسأل عن إشي المتصل حكاه · 20261212d: لعبة «خط مركز السموم» · 20261212a: مراجعة التحدي — أدوار الصيدلي بمركز السموم، ترتيب خيارات الامتحانات، وزيادات علمية
const TOX_FILES = ['tox-data', 'tox-qbank', 'tox-past', 'tox-games', 'tox-lab', 'tox'];
let toxLoading = null;
const loadTox = () => {
  if (window.pdTox) return Promise.resolve(window.pdTox);
  if (!toxLoading) {
    toxLoading = TOX_FILES.reduce((pr, f) => pr.then(() => loadScript(`/challenge/${f}.js?v=${TOX_V}`)), loadNotes())
      .then(() => window.pdTox)
      .catch((e) => { toxLoading = null; throw e; });
  }
  return toxLoading;
};

const ToxPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    window.pdToxOnClose = () => { if (alive) navigate('/challenges'); };
    const q = new URLSearchParams(location.search);
    const play = (q.get('play') || '').split('.');
    afterIntro(loadTox()).then((m) => { if (alive && m) m.open({ tab: q.get('tab') || '', play: play.length === 2 ? play : undefined, lesson: q.get('lesson') || '' }); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdToxOnClose = null; if (window.pdTox) window.pdTox.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.tox.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <ChallengeLoading kind="tox" name={t('pd.tox.name')} text={t('pd.tox.loading')} />
        )}
      </div>
    </>
  );
};

/* «مختبر تخطيط القلب» (2026-12-22): /ecg — ecg-core.js (محرّك الرسم window.pdEcg)، ecg-data.js، ecg-lab.js (الألعاب)، ecg.js (الصفحة window.pdEcgPage).
   ?tab=learn|cases|read ، ?case=hypok ، ?lesson=qt ، &from=<صفحة من ECG_FROM> (زر الرجوع بيرجع إلها). خلف مفتاح القسم ecg (SHOW_ECG). */
const ECG_V = '20261223e';
const ECG_FILES = ['ecg-core', 'ecg-data', 'ecg-lab', 'ecg'];
const ECG_FROM = ['/challenges', '/pharmacotherapy?lesson=chd', '/pathophys?lesson=cvs', '/toxicology?lesson=metals', '/toxicology?lesson=extra', '/drugs', '/duck-hospital'];
// «شريط حقيقي»: صاحب الموقع اختار الشرائط يوم 2026-12-23 (ok بـ scripts/ecg-real-picks.mjs)
const SHOW_ECG_REAL = true;
if (SHOW_ECG_REAL && typeof window !== 'undefined') window.pdEcgReal = () => loadScript(`/challenge/ecg-real.js?v=${ECG_V}`);
let ecgLoading = null;
const loadEcg = () => {
  if (window.pdEcgPage) return Promise.resolve(window.pdEcgPage);
  if (!ecgLoading) {
    ecgLoading = ECG_FILES.reduce((pr, f) => pr.then(() => loadScript(`/challenge/${f}.js?v=${ECG_V}`)), loadNotes())
      .then(() => window.pdEcgPage)
      .catch((e) => { ecgLoading = null; throw e; });
  }
  return ecgLoading;
};

const EcgPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    const q = new URLSearchParams(location.search);
    const from = ECG_FROM.includes(q.get('from')) ? q.get('from') : '';
    window.pdEcgOnClose = () => { if (alive) navigate(from || '/challenges'); };
    afterIntro(loadEcg()).then((m) => { if (alive && m) m.open({ tab: q.get('tab') || '', case: q.get('case') || '', lesson: q.get('lesson') || '', back: !!from }); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdEcgOnClose = null; if (window.pdEcgPage) window.pdEcgPage.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.ecg.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <ChallengeLoading kind="ecg" name={t('pd.ecg.name')} text={t('pd.ecg.loading')} />
        )}
      </div>
    </>
  );
};

/* تصميم الدواء «مختبر الاكتشاف» (2026-12-16): نفس محرّك السموم (dd.js، window.pdDd). التبويبات: «المحطات» (dd-data.js:
   8 محطات من سلايدات المادة، مع مشاهد متحركة scenes/dd*.js)، «المختبر» (dd-lab.js وبياناتها dd-games.js: ورشة ليبينسكي،
   بيزبط ولا لأ؟، المقالي، …)، و«الأسئلة» (أسئلة سنوات dd-past.js، وبنك dd-qbank.js).
   ?tab=learn|lab|past ، ?play=ch ، ?lesson=ch. منشور على pharmaduck.com من 2026-12-16 (SHOW_DD). */
const DD_V = '20261216a';   // 20261216a: أول نسخة
const DD_FILES = ['dd-data', 'dd-qbank', 'dd-past', 'dd-games', 'dd-lab', 'dd'];
let ddLoading = null;
const loadDd = () => {
  if (window.pdDd) return Promise.resolve(window.pdDd);
  if (!ddLoading) {
    ddLoading = DD_FILES.reduce((pr, f) => pr.then(() => loadScript(`/challenge/${f}.js?v=${DD_V}`)), loadNotes())
      .then(() => window.pdDd)
      .catch((e) => { ddLoading = null; throw e; });
  }
  return ddLoading;
};

const DdPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    window.pdDdOnClose = () => { if (alive) navigate('/challenges'); };
    const q = new URLSearchParams(location.search);
    const play = (q.get('play') || '').split('.');
    afterIntro(loadDd()).then((m) => { if (alive && m) m.open({ tab: q.get('tab') || '', play: play.length === 2 ? play : undefined, lesson: q.get('lesson') || '' }); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; window.pdDdOnClose = null; if (window.pdDd) window.pdDd.close(); };
  }, [location.search]);
  return (
    <>
      <Helmet><title>{t('pd.dd.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <ChallengeLoading kind="dd" name={t('pd.dd.name')} text={t('pd.dd.loading')} />
        )}
      </div>
    </>
  );
};

/* الكيمياء الدوائية (2026-12-01): 3D molecule viewer on a plain canvas (public/challenge/medchem.js) with its data (medchem-data.js,
   made by scripts/pack-molecules.py from PubChem SDF files). */
/* 2026-12-01: medchem.js is one engine for both chemistry pages (window.pdChem.get('med' | 'org')); each page loads its own
   data files first. الكيمياء العضوية = organic-data.js (60 molecules) + organic-quiz.js + organic-notes.js + organic-past.js.
   Each subject waits for its own files: medchem.js may already be there from the other page (it only builds once, see its guard).
   2026-12-01: organic chemistry is two pages, /organic/1 and /organic/2 (organic2-data.js 61 molecules + organic2-quiz.js + organic2-notes.js + organic2-past.js);
   /organic is the chooser between them (OrganicHub). */
const CHEM_V = '20261229a';
const CHEM_FILES = {
  med: ['medchem-data', 'medchem-quiz', 'medchem-notes', 'medchem-past', 'medchem-train'],
  /* 2026-12-02: الكيمياء الطبية (2). medchem2-data.js = 180 drugs with their PubChem 2D drawings (molecules/medchem2/2d) and R/S.
     176 of the 3D models were made by RDKit from those drawings (only 2D records were sent; the viewer says so for each one).
     medchem2-train.js = its R/S list and its own مختبر SAR (adrenergic, cholinergic, antihistamines, opioids, NSAIDs). */
  med2: ['medchem2-data', 'medchem2-quiz', 'medchem2-notes', 'medchem2-past', 'medchem2-train'],
  /* 2026-12-03: الكيمياء الطبية (3). medchem3-train.js = قائمة الـ R/S ومختبر SAR الخاص فيه (المهدّئات، مضادات
     الذهان، مضادات التشنّج، المنبّهات، مضادات الفيروسات، مضادات الأورام). */
  med3: ['medchem3-data', 'medchem3-quiz', 'medchem3-notes', 'medchem3-past', 'medchem3-train'],
  org: ['organic-data', 'organic-quiz', 'organic-notes', 'organic-past', 'organic-train'],
  org2: ['organic2-data', 'organic2-quiz', 'organic2-notes', 'organic2-past', 'organic2-train'],
  /* 2026-12-07: «تسمية IUPAC», a tab of the organic card (/organic/iupac), from the owner's «IUPAC MASTER» file, corrected, in
     Arabic and cut to the organic courses (scripts/pack-iupac.py; every name checked with OPSIN). chem-names.js = its eight
     games, iupac-extra.js = the naming steps of الورشة, المجموعات الوظيفية and الحركات. */
  org3: ['organic3-data', 'organic3-quiz', 'organic3-notes', 'organic3-past', 'organic3-train', 'chem-names', 'iupac-extra']
};
const chemLoading = {};
const loadChem = (id) => {
  if (!chemLoading[id]) {
    chemLoading[id] = CHEM_FILES[id].concat(['mol2d', 'chem-bridge', 'chem-train', 'medchem'])   // notes-blocks.js (loadNotes) draws the notes (2026-12-04); chem-train.js before the engine: it adds the «تدريب» tab
      .reduce((p, f) => p.then(() => loadScript(`/challenge/${f}.js?v=${CHEM_V}`)), loadNotes())
      .then(() => window.pdChem.get(id))
      .catch((e) => { chemLoading[id] = null; throw e; });
  }
  return chemLoading[id];
};
const loadMedchem = () => loadChem('med');

/* the exam pictures of organic part 2 (48 small WebP, ~300 KB) and of medicinal chemistry part 2 (21 WebP, ~110 KB):
   fetched once in the background so a whole exam works offline (the service worker keeps /challenge/ files it has seen).
   Skipped offline and in Save-Data mode. */
const picsWarm = {};
const warmPics = (key, list) => {
  if (picsWarm[key] || !navigator.onLine || (navigator.connection && navigator.connection.saveData)) return;
  picsWarm[key] = true;
  setTimeout(() => {
    const pics = [...new Set((list() || []).map((q) => q.pic).filter(Boolean))];
    pics.reduce((p, u) => p.then(() => fetch(u).catch(() => {})), Promise.resolve());
  }, 4000);
};
/* 2026-12-01: الكيمياء الطبية is still being finished, so it is on the test site (VITE_TEST_SITE) and in dev only. On pharmaduck.com
   its card is hidden, /medchem goes to /challenges, and the organic pages show no links to it (window.pdChemNoMed, read by medchem.js
   and chem-train.js). To publish it: make SHOW_MED true. */
// 2026-12-03: published (owner's request) — all three parts on pharmaduck.com
const SHOW_MED = true;
/* 2026-12-03: الصيدلانيات was on the test site only; published on pharmaduck.com 2026-12-04 (owner's request), all three parts. */
const SHOW_CEU = true;
/* 2026-12-04: فسيولوجية الأمراض منشورة على pharmaduck.com (طلب صاحب الموقع). */
const SHOW_PHYS = true;
/* 2026-12-06: تحدي الكيمياء الحيوية (الجزئين) منشور على pharmaduck.com (طلب صاحب الموقع). */
const SHOW_BIO = true;
/* 2026-12-06: علم الوراثة الجزيئي منشور على pharmaduck.com (طلب صاحب الموقع). */
const SHOW_GEN = true;
/* 2026-12-08: العلاجيات الدوائية منشورة على pharmaduck.com (طلب صاحب الموقع). */
const SHOW_RX = true;   // العلاجيات الدوائية: نشر 2026-12-08 (طلب صاحب الموقع)
/* 2026-12-12: علم السموم منشور على pharmaduck.com (طلب صاحب الموقع). */
const SHOW_TOX = true;   // علم السموم: نشر 2026-12-12 (طلب صاحب الموقع)
const SHOW_DD = true;   // تصميم الدواء: نشر 2026-12-16 (طلب صاحب الموقع)
/* 2026-12-08: لعبة «مستشفى البطة» (/duck-hospital) — test site and dev only until the owner says «انشر» (he published the challenge, not the game); then make it true. */
const SHOW_HOSP = !!(import.meta.env.VITE_TEST_SITE || import.meta.env.DEV);
/* «رحلة حبّة» (/pill-journey, 2027-01-02): a playable first stage on the test site only, until the owner says «انشر» for it */
const SHOW_TRIP = !!(import.meta.env.VITE_TEST_SITE || import.meta.env.DEV);
/* «دواء اليوم» (/daily-drug). The game «دواء اليوم» is called «خمّن الدواء» wherever this is on. */
const SHOW_DAILY_DRUG = true;   // نشر 2026-12-27 (طلب صاحب الموقع)
const SHOW_ECG = true;   // مختبر تخطيط القلب: نشر 2026-12-24 (طلب صاحب الموقع)
// «اسأل البطة» (2026-12-20). On the site since 2027-01-01 (owner: «انشر كواك يبين بس للمطورين والادمن»); who sees him is the switch on /dev/quack
// (lib/duck.js duckOpen): while it is off, his button, his page and the egg's door are not there for anyone but the admin and the developers
const SHOW_DUCK = true;
const Hold = SHOW_DUCK ? QuackHold : React.Fragment;   // no stage, nothing to hold
// «الأقسام» in «وضع التعديل» (2026-12-13): a developer can switch these on or off; these are the build's own values
// «أعضاء الموقع» (2026-12-13): published on pharmaduck.com the same day (owner); «الأقسام» can still switch it off
const SHOW_MEMBERS = true;
Object.assign(SECTION_DEFAULTS, { hosp: SHOW_HOSP, trip: SHOW_TRIP, daily: SHOW_DAILY_DRUG, ecg: SHOW_ECG, members: SHOW_MEMBERS, grad: SHOW_GUIDE, ny: true, egg: true });
// the doors to /ecg in the notes (notes-blocks.js) and the hospital show only while the section is on
if (typeof window !== 'undefined') window.pdEcgOn = () => flagOn(twNow(), 'ecg', SHOW_ECG);
if (typeof window !== 'undefined') window.pdDailyOn = () => dailyOn();
// «ابني تحدي» (2026-12-13): a challenge built on the site, run by the shared engine; ?draft=1 shows a developer's draft.
// A page made with the old «أضف شي جديد» (ch.kind 'page'; its editor went on 2026-12-14) is still drawn by components/CustomPage.jsx
function CustomChallengePage() {
  const { slug } = useParams();
  const location = useLocation();
  const draft = new URLSearchParams(location.search).get('draft') === '1';
  const [st, setSt] = useState({ loading: true });
  useEffect(() => {
    let live = true;
    setSt({ loading: true });
    import('./lib/devchal.js').then((m) => m.getChallenge(slug, draft)).then((j) => { if (live) setSt({ ch: j.ch }); }).catch(() => { if (live) setSt({ none: true }); });
    return () => { live = false; };
  }, [slug, draft]);
  /* «صحّح سؤال» on an uploaded challenge (2026-12-19): the open one is registered for components/QuestionFix.jsx (lib/builtFix.js),
     and a fix saved there reloads it (the trial copy changes; a draft-only fix shows with ?draft=1) */
  const shown = st.ch;
  useEffect(() => {
    if (!shown || shown.kind === 'game' || shown.kind === 'xpage' || shown.kind === 'page') return undefined;
    let off = false;
    import('./lib/builtFix.js').then((m) => { if (!off) m.setOpenBuilt(shown.slug || slug, shown); });
    const again = (e) => { if (e.detail && e.detail.slug === (shown.slug || slug)) import('./lib/devchal.js').then((m) => m.getChallenge(slug, draft)).then((j) => setSt({ ch: j.ch })).catch(() => {}); };
    window.addEventListener('pd:built-saved', again);
    return () => { off = true; window.removeEventListener('pd:built-saved', again); import('./lib/builtFix.js').then((m) => m.setOpenBuilt(null)); };
  }, [shown, slug, draft]);
  if (st.loading) return <PageLoading />;
  if (st.none) return <Navigate to="/challenges" replace />;
  return (
    <>
      <Helmet><title>{st.ch.title + ' | PharmaDuck'}</title></Helmet>
      <Suspense fallback={<PageLoading />}>{st.ch.kind === 'game' ? <GameEngine game={st.ch} /> : st.ch.kind === 'xpage' ? <XPage ch={st.ch} /> : st.ch.kind === 'page' ? <CustomPage page={st.ch} loadNotes={loadNotes} /> : st.ch.kind === 'subject' ? <SubjectChallenge ch={st.ch} loadNotes={loadNotes} /> : <CustomChallenge ch={st.ch} loadNotes={loadNotes} />}</Suspense>
    </>
  );
}
// «صانع الألعاب»: each engine with its own example, on the test site only (/ge-demo/<engine>), to try the players
function GameDemo() {
  const { engine } = useParams();
  const [g, setG] = useState(null);
  // «الشكل» و«الإضافات» (2026-12-14) can be tried here too: ?theme=night&btn=pill&font=lg&add=levels,boss,streak,hint,board
  useEffect(() => { import('./lib/builder/engines.js').then((m) => {
    const x = m.newGame(engine), q = new URLSearchParams(window.location.search);
    x.title = 'تجربة: ' + m.engineOf(engine).name;
    x.look = { ...x.look, ...['theme', 'btn', 'font', 'hex', 'heroName', 'bg', 'hero', 'dim'].reduce((o, k) => (q.get(k) ? { ...o, [k]: q.get(k) } : o), {}), ...(q.get('sound') ? { sound: true } : {}) };
    (q.get('add') || '').split(',').filter(Boolean).forEach((k) => { x.add[k] = k === 'hint' ? 3 : true; });
    setG(x);
  }); }, [engine]);
  return g ? <Suspense fallback={<PageLoading />}><GameEngine game={g} preview /></Suspense> : <PageLoading />;
}
// «مقطع الشرح المتحرك» (2027-01-02): a sample on the test site only (/clip-demo/<id>, public/challenge/clip.js)
const CLIP_V = '20270102a';
function ClipDemo() {
  const { id } = useParams();
  const box = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true, c = null;
    const get = (ready, src) => (ready() ? Promise.resolve() : loadScript(src));
    get(() => window.pdNotes, `/challenge/notes-blocks.js?v=${NB_V}`)
      .then(() => get(() => window.pdScenes, `/challenge/scenes.js?v=${NB_V}`))
      .then(() => get(() => window.pdClip, `/challenge/clip.js?v=${CLIP_V}`))
      .then(() => get(() => window.pdClip.has(id), `/challenge/clips/${encodeURIComponent(id)}.js?v=${CLIP_V}`))
      .then(() => { if (live) c = window.pdClip.mount(box.current, id); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; if (c) c.stop(); };
  }, [id]);
  return <div className="pt-24 pb-28 px-3">{failed ? <p className="text-center text-lg">ما فتح المقطع. حدّث الصفحة.</p> : <div ref={box} />}</div>;
}
// the corrections again whenever the published changes (or a developer's drafts) arrive or change
function FixesSync() {
  const { tw } = useTw();
  useEffect(() => { try { applyFixes(tw); } catch (e) { /* ignore */ } }, [tw]);
  return null;
}
// «عدّل أي إشي» (2026-12-13): every visitor's page gets the published dom: changes, on every route
function DomPatcher() {
  const { tw } = useTw();
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => { window.pdNavigate = navigate; }, [navigate]);
  useEffect(() => { try { setDomTweaks(tw); } catch (e) { /* never breaks a page */ } }, [tw, location.pathname]);
  return null;
}
// a page behind a section switch: while the switch is off (and the developer isn't looking at drafts) it goes to `to`
function FlagGate({ name, dflt, to, children }) {
  const { tw } = useTw();
  return flagOn(tw, name, dflt) ? children : <Navigate to={to} replace />;
}
/* 2026-12-07: العضوية (3): التسمية — test site and dev only until the owner says «انشر»; then make it true. */
const SHOW_ORG3 = true;   // تسمية IUPAC: نشر 2026-12-07
if (typeof window !== 'undefined') { window.pdChemNoMed = !SHOW_MED; window.pdChemNoOrg3 = !SHOW_ORG3; }
const CHEM_PAGES = {
  /* 2026-12-02: الكيمياء الطبية is two pages as well, /medchem/1 and /medchem/2; /medchem is the chooser (MedchemHub) */
  med: { path: '/medchem/1', hook: 'pdMedOnClose', tk: 'pd.med1', back: '/medchem' },
  med2: { path: '/medchem/2', hook: 'pdMed2OnClose', tk: 'pd.med2', back: '/medchem' },
  med3: { path: '/medchem/3', hook: 'pdMed3OnClose', tk: 'pd.med3', back: '/medchem' },
  org: { path: '/organic/1', hook: 'pdOrgOnClose', tk: 'pd.org1', back: '/organic' },
  org2: { path: '/organic/2', hook: 'pdOrg2OnClose', tk: 'pd.org2', back: '/organic' },
  org3: { path: '/organic/iupac', hook: 'pdOrg3OnClose', tk: 'pd.org3', back: '/organic' }
};
const ChemPage = ({ subj }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  const cfg = CHEM_PAGES[subj];
  useEffect(() => {
    let alive = true;
    window[cfg.hook] = () => { if (alive) navigate(cfg.back); };
    // «ارجع لشرحها بالعضوية» / «شوف تطبيقها بالطبية»: switch page, open the chapter
    window.pdChemGo = (s, ch) => { const c = CHEM_PAGES[s]; if (c && (s.slice(0, 3) !== 'med' || SHOW_MED) && (s !== 'org3' || SHOW_ORG3)) navigate(`${c.path}?ch=${encodeURIComponent(ch || '')}`); };
    const q = new URLSearchParams(location.search);
    afterIntro(loadChem(subj)).then((m) => {
      if (alive && m) m.open({ mol: q.get('mol') || undefined, sec: q.get('sec') || undefined, ch: q.get('ch') || undefined });
      if (subj === 'org2') warmPics('org2', () => window.PD_ORG2_PAST);
      if (subj === 'org3') warmPics('org3', () => window.PD_ORG3_PAST);
      if (subj === 'med2') warmPics('med2', () => window.PD_MED2_PAST);
    }).catch(() => { if (alive) setFailed(true); });
    return () => {
      alive = false; window[cfg.hook] = null;
      const m = window.pdChem && window.pdChem.get(subj);
      if (m && m.isOpen()) m.close();
    };
  }, [location.search, subj]);
  return (
    <>
      <Helmet><title>{t(cfg.tk + '.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 flex flex-col items-center justify-center gap-5 text-center px-4">
        {failed ? (
          <>
            <p className="text-lg text-muted-foreground">{t('pd.challenge.failed')}</p>
            <div className="flex gap-3">
              <button className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold" onClick={() => window.location.reload()}>{t('common.retry')}</button>
              <button className="px-5 py-2.5 rounded-full border border-border" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
            </div>
          </>
        ) : (
          <>
            <ChallengeLoading kind={subj.startsWith('med') ? 'med' : 'org'} name={t(cfg.tk + '.title')} text={t(cfg.tk + '.loading')} />
          </>
        )}
      </div>
    </>
  );
};
const MedchemPage = () => <ChemPage subj="med" />;
const Medchem2Page = () => <ChemPage subj="med2" />;
const Medchem3Page = () => <ChemPage subj="med3" />;
const OrganicPage = () => <ChemPage subj="org" />;
const Organic2Page = () => <ChemPage subj="org2" />;
const Organic3Page = () => <ChemPage subj="org3" />;
/* /organic and /medchem: choose part 1 or part 2. Old links (/organic?ch=… , /medchem?ch=…) belong to part 1, so they go there. */
const ChemHub = ({ base, tk, n = 2, to, extra }) => {   // to (2026-12-07): the parts' own links, when they are not base/1, base/2 (الأناتومي)
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => { if (location.search && !to) navigate(`${base}/1` + location.search, { replace: true }); }, [location.search, base]);
  /* 2026-12-03: a third part (الكيمياء الطبية 3). With three parts the desktop grid is three columns
     so they stay on one row; the phone layout is rows under each other either way, so it does not change. */
  const parts = [
    { to: `${base}/1`, n: '1', name: t(tk + '.p1'), sub: t(tk + '.p1sub'), c: '#4f8df7' },
    { to: `${base}/2`, n: '2', name: t(tk + '.p2'), sub: t(tk + '.p2sub'), c: '#9b6bf2' },
    { to: `${base}/3`, n: '3', name: t(tk + '.p3'), sub: t(tk + '.p3sub'), c: '#f59e0b' }
  ].slice(0, n).map((p, i) => (to && to[i] ? { ...p, to: to[i] } : p));
  // «وضع التعديل» (2026-12-13): a part's name and line (part:<page>.<n>), hiding it, and the page's title (txt:)
  const { tw, editing } = useTw();
  const pk = (p) => `part:${base.replace(/\W/g, '')}.${p.n}`;
  const shownParts = parts.map((p) => ({ ...tweakCard(tw[pk(p)], { title: p.name, sub: p.sub }), p })).filter((x) => editing || !x.hidden);
  const tTitle = twText(tw, tk + '.title', t(tk + '.title')), tPick = twText(tw, tk + '.pick', t(tk + '.pick'));
  return (
    <>
      <Helmet><title>{t(tk + '.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="min-h-[70vh] pt-28 pb-16 px-4 flex flex-col items-center gap-6">
        <div className="text-center">
          <h1 className="text-2xl md:text-3xl font-bold" {...editProps(editing, { kind: 'text', target: 'txt:' + tk + '.title', label: 'عنوان الصفحة', orig: { title: t(tk + '.title') } })}>{tTitle}</h1>
          <p className="mt-2 text-muted-foreground" {...editProps(editing, { kind: 'text', target: 'txt:' + tk + '.pick', label: 'السطر تحت العنوان', orig: { title: t(tk + '.pick') } })}>{tPick}</p>
        </div>
        {/* 2026-12-02: on a phone each part is a full-width row (number tile · name · one line · chevron); from sm up it is
            the two-column grid as before. One colour per part. */}
        <div className={`flex flex-col gap-3 w-full sm:grid sm:gap-4 ${n > 2 ? 'max-w-4xl sm:grid-cols-3' : 'max-w-2xl sm:grid-cols-2'}`}>
          {shownParts.map(({ p, title: pName, sub: pSub, hidden: pOff }) => (
            <button key={p.to} type="button" onClick={() => navigate(p.to)} style={{ '--c': p.c }} data-tw-off={pOff ? '' : undefined}
              {...editProps(editing, { kind: 'card', target: pk(p), label: p.name, fields: ['title', 'sub', 'hidden'], orig: { title: p.name, sub: p.sub } })}
              className="flex items-center gap-[14px] min-h-[80px] rounded-[20px] border border-border bg-card/60 p-4 text-start transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:flex-col sm:items-start sm:gap-0 sm:min-h-0 sm:rounded-2xl sm:p-5">
              <span className="flex-none flex h-[52px] w-[52px] items-center justify-center rounded-[14px] text-2xl font-black sm:h-auto sm:w-auto sm:rounded-none sm:bg-transparent sm:text-4xl"
                style={{ color: 'var(--c)', backgroundColor: 'color-mix(in srgb, var(--c) 18%, transparent)' }}>{p.n}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-[3px] sm:mt-2 sm:gap-1">
                <span className="text-[17px] font-bold sm:text-lg">{pName}</span>
                <span className="truncate text-[13px] leading-relaxed text-muted-foreground sm:whitespace-normal sm:text-sm">{pSub}</span>
              </span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                className="flex-none text-muted-foreground rtl:rotate-0 ltr:-scale-x-100 sm:hidden"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
          ))}
        </div>
        {extra && (
          <button type="button" onClick={() => navigate(extra.to)}
            className="flex w-full max-w-2xl items-center gap-[14px] rounded-[20px] border border-dashed border-border bg-card/40 p-4 text-start transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <span className="flex-none flex h-[52px] w-[52px] items-center justify-center rounded-[14px] text-[13px] font-black tracking-tight"
              style={{ color: '#f59e0b', backgroundColor: 'color-mix(in srgb, #f59e0b 18%, transparent)' }} dir="ltr">IUPAC</span>
            <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <span className="text-[17px] font-bold">{t(extra.name)}</span>
              <span className="truncate text-[13px] leading-relaxed text-muted-foreground sm:whitespace-normal">{t(extra.sub)}</span>
            </span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
              className="flex-none text-muted-foreground rtl:rotate-0 ltr:-scale-x-100"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
        )}
        <button type="button" className="text-sm text-muted-foreground underline underline-offset-4" onClick={() => navigate('/challenges')}>{t('pd.anat.all')}</button>
      </div>
    </>
  );
};
/* 2026-12-07: «تسمية IUPAC» is a tab under the two parts, not a third part */
const OrganicHub = () => <ChemHub base="/organic" tk="pd.org" extra={SHOW_ORG3 ? { to: '/organic/iupac', name: 'pd.org.iupac', sub: 'pd.org.iupacSub' } : null} />;
const AnatomyHub = () => <ChemHub base="/anatomy" tk="pd.anat" to={['/anatomy?c=ap1', '/anatomy?c=ap2']} />;
const MedchemHub = () => <ChemHub base="/medchem" tk="pd.med" n={3} />;
const CeuticsHub = () => <ChemHub base="/pharmaceutics" tk="pd.ceu" n={3} />;
const BiochemHub = () => <ChemHub base="/biochem" tk="pd.bio" />;

/* Mini games (2026-11-19): each lives in /public/games/<id>.js with its data in /games/<id>-data.js,
   opens as a full-screen layer and works offline (sw.js keeps the files). */
const miniLoading = {};
/* data files of each mini game, loaded in this order (a new batch of drugs = one more name here + in sw.js) */
const MINI_DATA = {
  dod: ['dod-data', 'dod-data-1b', 'dod-data-2'],
  ddi: ['ddi-data', 'ddi-data-2', 'ddi-data-3', 'ddi-cyp-data'],   // ddi-cyp-data (2026-11-28): «دليل CYP», only this game needs it
  trip: ['trip-data', 'trip-gut','trip-blood','trip-kidney','trip-pill','trip-swim','trip-journey'],   // «رحلة حبّة» (2027-01-02)
  /* «مستشفى البطة» (2026-12-08): the nine wards of العلاجيات الدوائية + «الطوارئ مزحومة» (moved here from the challenge) */
  hospital: ['/challenge/ecg-core', '/challenge/ecg-data', 'hospital-data', 'hospital-data-2', 'hospital-er-data', 'hospital-dx-data', 'hospital-tox-data', 'hospital-tox', 'hospital-y5-cp', 'hospital-y5-abx', 'hospital-y5-im2', 'hospital-y5-cs1', 'hospital-y5-psy', 'hospital-y5-peds', 'hospital-y5-cs2', 'hospital-y5-derm', 'hospital-y5-onc', 'hospital-y5'],   // -2: more patients so rounds vary; -dx: قسم التشخيص; -tox (2026-12-12): «☠️ قسم السموم» and its engine; -y5-* (2026-12-14): one ward per 5th-year subject (data files before hospital-y5, the engine)
  rush: ['ddi-data', 'ddi-data-2', 'rush-data', 'rush-style', 'rush-shop', 'rush-sci-data', 'rush-pro-data', 'rush-pro-data-2', 'rush-guide-data', 'rush-dose-data', 'rush-pro', 'rush-intro', 'rush-extra-style', 'rush-extra'],   // the pharmacy uses the interaction pairs too; rush-guide-data (2026-11-28) = the drug guide's brands for «الصيدلي الجامد»
};
const miniFiles = {};   // a data file shared by two games loads once
/* 2026-12-03: a file that never answers (a stuck service worker) used to leave the page spinning for ever, with no way
   to tell what went wrong. Now every file is tracked, the whole load gives up after MINI_TIMEOUT, and the page says which
   file did not arrive, so the message is something the player can report. */
const MINI_TIMEOUT = 20000;
const loadMini = (id) => {
  if (window.pdMini && window.pdMini[id]) return Promise.resolve(window.pdMini[id]);
  if (!miniLoading[id]) {
    const v = '20270102o';   // m: رحلة حبّة، رسم الكبد · i: رحلة حبّة، التوازن والوقت الإضافي · c: رحلة حبّة، المعدة والأمعاء · b: رحلة حبّة، «+ حبة جديدة» · 2027-01-02 a: رحلة حبّة · 2026-12-27 b: خمّن الدواء · a: تداخلات · 2026-12-24 c: أنبوب الدم زي الارتفاكت · a: أنبوب المستوى بفاحص الدواءين · 2026-12-22 a: شريط تخطيط القلب بمستشفى البطة · 2026-12-17 a: أصوات الطوارئ أخف عالنت الضعيف، أسئلة المريض للمريض نفسه، أقسام المستشفى سوا · 2026-12-16 a: أصوات الطوارئ بتنزل أول ما تبلّش المناوبة (التليفون كان بيضل على hospital.js القديم لأن الرقم ما تغيّر) · 2026-12-15 a: «اقرأ الشرح» بيلاقي القسم دايماً · bumped 2026-12-12 (f: الصيدلية المزحومة بتبعت تقدّمها لما تسكّر; e: أزرار تداخل ولا آمن زي السحب; d: line icons بدوا اليوم وتداخل ولا آمن، والصيدلية المزحومة بتضل 3D; c: line icons بدل الإيموجي بالمستشفى; b: «سنة خامسة؟» وتسمّم جماعي بقسم السموم; a: «☠️ قسم السموم» بمستشفى البطة); 2026-12-11 (a: «مستشفى البطة» roles: the pharmacist suggests to the team, صيدلية الطوارئ, اجتماع الفريق الطبي, real ward names); 2026-12-08 (h: «مستشفى البطة», i: its diagnosis ward, j: lessons, second chances, more patients, k: «📘 يعني شو؟», l: ER questions, doctor calls, shift report) so every player gets fresh game files
    const files = (MINI_DATA[id] || [`${id}-data`]).concat(id);   // the game's own file loads last
    const state = files.map((f) => ({ f, ok: false }));
    // every file downloads at the same time (not one after another); async=false still runs them in this order
    const all = files.map((f, i) => {
      const shared = f !== id;
      let p = shared && miniFiles[f];
      if (!p) {
        p = loadScript(f[0] === '/' ? `${f}.js?v=${ECG_V}` : `/games/${f}.js?v=${v}`).catch((e) => { if (shared) miniFiles[f] = null; throw e; });
        if (shared) miniFiles[f] = p;
      }
      return p.then((r) => { state[i].ok = true; return r; });
    });
    const late = () => state.filter((x) => !x.ok).map((x) => x.f + '.js').join('، ') || '—';
    const stuck = new Promise((_, reject) => setTimeout(() => reject(new Error('ما وصل: ' + late())), MINI_TIMEOUT));
    miniLoading[id] = Promise.race([Promise.all(all), stuck])
      .then(() => (window.pdMini || {})[id] || Promise.reject(new Error(`نزلت الملفات بس ${id}.js ما سجّل اللعبة`)))
      .catch((e) => { miniLoading[id] = null; throw e; });
  }
  return miniLoading[id];
};
const MiniGamePage = ({ id }) => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [failed, setFailed] = useState(null);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    let alive = true;
    // game-only mode (src/lib/power.js): while the game is open everything behind it stops and the page under it is hidden
    // «آثار البطة» walks for a moment, then the game opens (owner, 2026-12-07: the swords intro is for the challenges only)
    afterIntro(loadMini(id), 900).then((g) => {
      if (!alive || !g) return;
      setOpened(true);
      // «مستشفى البطة» plays its diagnosis ward with a team: it gets «حسابي» (lib/account.js gameNet) and a way to sign in
      // test: on the test site the game shows a «🧪 افتح كل الأقسام» switch so the owner can try every ward without the stars
      // go/nbv/rxv (2026-12-08): «مستشفى البطة» shows the challenge's lesson (its notes and data files, same versions) and can open the challenge
      g.open({ onClose: () => navigate('/games'), net: id === 'hospital' && accountsAvailable ? { ...gameNet, signIn: () => navigate('/account') } : null, test: !!import.meta.env.VITE_TEST_SITE,
        go: (to) => navigate(to), nbv: NB_V, rxv: RX_V, toxv: TOX_V });
      window.pdPause = true; document.body.classList.add('pdm-lock');
    }).catch((e) => { if (alive) setFailed((e && e.message) || 'خطأ'); });
    return () => {
      alive = false; if (window.pdMini && window.pdMini[id]) window.pdMini[id].close();
      window.pdPause = false; document.body.classList.remove('pdm-lock');
    };
  }, [id, navigate]);
  return (
    <div className="pd pd-page" style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
      {failed ? (
        <div style={{ maxWidth: 440, padding: 16 }}>
          <p>ما قدرنا نفتح اللعبة. افتح الموقع مرة وإنت متصل بالنت، وبعدها بتشتغل بدون نت.</p>
          <p style={{ marginTop: 10, fontSize: 12, opacity: 0.75, direction: 'ltr', wordBreak: 'break-word' }}>{id}: {failed}</p>
          <button type="button" onClick={() => window.location.reload()} style={{ marginTop: 12, padding: '8px 18px', borderRadius: 12, border: '1px solid rgba(110,231,183,.35)', background: 'rgba(52,211,153,.14)', color: 'inherit', cursor: 'pointer' }}>جرّب كمان مرة</button>
        </div>
      ) : opened ? null : <DuckSteps label={language === 'en' ? 'Loading' : 'جاري التحميل'} />}
    </div>
  );
};

/* One look for every card on «التحديات» and «الألعاب» (2026-12-01, owner's request): the site's green, the same as the
   «ابدأ الدراسة» button, instead of a colour per challenge or game. */
const HUB_LOOK = { c: '#6ee7b7', bd: 'rgba(110,231,183,.3)', bg: 'var(--pd-bg-2)', btn: 'var(--pd-cta)' };   // calm look (2026-12-12): solid, no gradients

/* «الألعاب» (2026-11-19): the quick pharmacy games, apart from the long challenges. Same cards as the challenges hub.
   A new game = one more entry in GAMES (route + MINI_DATA + sw.js as for dod). */
const GAMES = [
  { k: 'dod', icon: '🔤', to: '/drug-of-the-day', title: 'دواء اليوم', titleEn: 'Drug of the day', sub: 'احزر اسم دواء اليوم بـ 6 محاولات · دواء جديد كل يوم', subEn: 'Guess today’s drug in 6 tries · a new drug every day',
    c: '#f9a8d4', bd: 'rgba(249,168,212,.3)', bg: 'linear-gradient(160deg, rgba(244,114,182,.14), rgba(8,14,11,.6))', btn: '#f9a8d4' },
  { k: 'ddi', icon: '⚡', to: '/interaction-or-safe', title: 'تداخل ولا آمن؟', titleEn: 'Interaction or safe?', sub: 'اسحب يمين إذا في تداخل ويسار إذا آمنين · 60 ثانية', subEn: 'Swipe right for an interaction, left if safe · 60 seconds',
    c: '#fdba74', bd: 'rgba(253,186,116,.3)', bg: 'linear-gradient(160deg, rgba(251,146,60,.14), rgba(8,14,11,.6))', btn: 'linear-gradient(135deg, #fb923c, #facc15)' },
  { k: 'rush', icon: '🏪', to: '/busy-pharmacy', title: 'الصيدلية مزحومة', titleEn: 'Busy pharmacy', sub: 'اصرف الوصفات الصح وارفض الغلط · يوم شغل 5 دقايق ومتجر', subEn: 'Fill the right prescriptions, refuse the wrong ones · 5-minute day and a shop',
    c: '#7dd3fc', bd: 'rgba(125,211,252,.3)', bg: 'linear-gradient(160deg, rgba(56,189,248,.14), rgba(8,14,11,.6))', btn: 'linear-gradient(135deg, #38bdf8, #a3e635)' },
  /* «مستشفى البطة» (2026-12-08): on the test site until the owner says «انشر» (SHOW_HOSP) */
  { flag: 'trip', flagDefault: SHOW_TRIP, k: 'trip', icon: '💊', to: '/pill-journey', added: '2027-01-02', title: 'رحلة حبّة', titleEn: 'A pill’s journey', sub: 'إنت الدوا: من المكبس للكلية، خمس مراحل', subEn: 'You are the drug: five stages, from the tablet press to the kidney' },
  { flag: 'hosp', flagDefault: SHOW_HOSP, k: 'hosp', icon: '🩺', to: '/duck-hospital', added: '2026-12-08', y5note: true, title: 'مستشفى البطة', titleEn: 'Duck Hospital', sub: 'أقسام العلاجيات والطوارئ، وتشخيص مع فريق', subEn: 'The pharmacotherapy wards, the ER, and diagnosis with a team' },
];
const ICON_PLAY = {   // each game's icon does what its game does
  dod: [{ transform: 'rotateX(0)' }, { transform: 'rotateX(180deg)' }, { transform: 'rotateX(360deg)' }],                                                              // the letter tile turns
  ddi: [{ transform: 'none' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(7px) scale(1.15)' }, { transform: 'none' }],   // the bolt strikes
  rush: [0, -9, 8, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),                                                                                         // the shop is pushed around
  hosp: [1, 1.2, 1, 1.14, 1].map((x) => ({ transform: `scale(${x})` })),                                                                                                // the heart beats
  any: [{ transform: 'none' }, { transform: 'scale(1.25) rotate(-8deg)' }, { transform: 'none' }],
};
const GamesPage = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const en = language === 'en';
  const dodDone = (() => { const s = readHub('pd_dod_stats'); return s && s.played ? (en ? `Played ${s.played} · streak ${s.streak || 0}` : `لعبت ${s.played} · سلسلة ${s.streak || 0}`) : null; })();
  const ddiBest = (() => { const s = readHub('pd_ddi'); return s && s.plays ? (en ? `Best ${s.best} points` : `أعلى نتيجة ${s.best} نقطة`) : null; })();
  const rushInfo = (() => { const s = readHub('pd_rush'); return s && s.best ? (en ? `Day ${s.day} · ${s.w} ₪` : `اليوم ${s.day} · معك ${s.w} ₪`) : null; })();
  const tripInfo = (() => { const s = readHub('pd_trip'); const n = Object.values((s && s.best) || {}).reduce((a, b) => a + ((b && b.s) || 0), 0); return n ? (en ? `★ ${n} of 45` : `★ ${n} من 45`) : null; })();   // five stages, three patients each, three stars
  const hospInfo = (() => { const s = readHub('pd_hosp'); return s && s.n ? (en ? `${s.stars || 0} stars · reputation ${s.rep || 0}` : `⭐ ${s.stars || 0} · سمعة المستشفى ${s.rep || 0}`) : null; })();
  // «وضع التعديل» (2026-12-13): a developer's icon/name/hide changes and order; a section switch can hide a game
  const { tw, editing } = useTw();
  const GF = { title: ['title', 'titleEn'], sub: ['sub', 'subEn'] };
  const built = useLiveChallenges();   // «أضف شي جديد» (2026-12-13): a developer's page set to show here ('pgg')
  const shownGames = [...GAMES.filter((g) => !g.flag || flagOn(tw, g.flag, g.flagDefault)).map((g) => (g.k === 'dod' && dailyOn(tw) ? { ...g, title: 'خمّن الدواء', titleEn: 'Guess the drug', sub: 'احزر اسم الدواء بـ 6 محاولات · دواء جديد كل يوم' } : g)),
    ...built.filter((m) => m.grp === 'pgg').map((m) => ({ k: 'pg-' + m.slug, icon: m.icon || '🎮', to: linkOf(m), title: m.title, titleEn: m.en || m.title, sub: m.en || '', subEn: m.en || '', page: true }))];
  const games = orderList(tw, 'game', shownGames.map((g) => tweakCard(tw['game:' + g.k], g, GF))).filter((g) => editing || !g.hidden);
  const editGame = (g) => twEdit({ kind: 'card', target: 'game:' + g.k, label: g.title, orig: { icon: g.icon, title: g.title, sub: g.sub } });
  // «ابدأ» on «مستشفى البطة» (owner, 2026-12-14): a notice first that the game is for 5th year and above
  const [y5Note, setY5Note] = useState(null);
  useEffect(() => {
    if (!y5Note) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setY5Note(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [y5Note]);
  // «أيقونة اللعبة بتلعب قبل ما تفوت» (2026-12-24): the game's files start loading at the tap; a second tap goes in at once
  const going = useRef('');
  const start = (g, e) => {
    if (g.y5note) { play(e.currentTarget.closest('.pd-hub-card').querySelector('.pd-hub-ic'), ICON_PLAY.hosp, 800); setY5Note(g); return; }
    const mini = { dod: 'dod', ddi: 'ddi', rush: 'rush', trip: 'trip' }[g.k];
    if (mini) loadMini(mini).catch(() => {});   // the game's own page reports a file that did not come
    const a = going.current !== g.k && play(e.currentTarget.closest('.pd-hub-card').querySelector('.pd-hub-ic'), ICON_PLAY[g.k] || ICON_PLAY.any, { dod: 700, ddi: 460, hosp: 800 }[g.k] || 420);
    going.current = g.k;
    if (a) a.finished.then(() => navigate(g.to), () => {}); else navigate(g.to);
  };
  const line = (g) => (g.k === 'dod' && dodDone) || (g.k === 'ddi' && ddiBest) || (g.k === 'rush' && rushInfo) || (g.k === 'trip' && tripInfo) || (g.k === 'hosp' && hospInfo) || (en ? g.subEn : g.sub)
  return (
    <>
      <Helmet><title>{(en ? 'Games' : 'الألعاب') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="pd pd-page pd-hub2">
        <h1 className="pd-h1 gold" {...editProps(editing, { kind: 'text', target: 'txt:games.title', label: 'عنوان الألعاب', orig: { title: 'الألعاب' } })}><Words parts={[{ text: en ? 'Games' : twText(tw, 'games.title', 'الألعاب') }]} start={0.12} /></h1>
        <p className="pd-sub fd" style={{ animationDelay: '.35s' }} {...editProps(editing, { kind: 'text', target: 'txt:games.sub', label: 'السطر تحت عنوان الألعاب', orig: { title: 'ألعاب صيدلة سريعة، كم دقيقة باليوم.' } })}>{en ? 'Quick pharmacy games, a few minutes a day.' : twText(tw, 'games.sub', 'ألعاب صيدلة سريعة، كم دقيقة باليوم.')}</p>
        {editing && <button type="button" className="pd-tw-order" onClick={() => twEdit({ kind: 'order', target: 'ord:game', label: 'الألعاب', items: games.map((g) => ({ key: g.k, title: g.title })) })}>رتّب الألعاب</button>}
        <div className="pd-hub-grid">
          {games.map((g, i) => (
            <article key={g.k} className={`pd-hub-card cd${g.hidden ? ' pd-tw-off' : ''}`} style={{ animationDelay: `${0.45 + i * 0.1}s`, borderColor: HUB_LOOK.bd, background: HUB_LOOK.bg }}>
              <div className="pd-hub-top">
                <div className="pd-hub-tx">
                  <b>{en ? g.titleEn : g.title}{isFresh(g.added) && <span className="pd-hub-new">{t('pd.new')}</span>}</b>
                  <small>{line(g)}</small>
                </div>
                <span className="pd-hub-ic game" aria-hidden="true">{g.icon}</span>
              </div>
              <div className="pd-hub-btns">
                {editing
                  ? <button type="button" className="pd-hub-go" style={{ background: HUB_LOOK.btn }} onClick={() => editGame(shownGames.find((x) => x.k === g.k))}>عدّل البطاقة</button>
                  : <button type="button" className="pd-hub-go" style={{ background: HUB_LOOK.btn }} onClick={(e) => start(shownGames.find((x) => x.k === g.k) || g, e)}>▶ {t('pd.hub.play')}</button>}
              </div>
            </article>
          ))}
        </div>
        {y5Note && (
          <div className="pd-y5note" role="dialog" aria-modal="true" aria-labelledby="pd-y5note-t">
            <div className="pd-y5note-dim" onClick={() => setY5Note(null)} />
            <div className="pd-y5note-box">
              <b id="pd-y5note-t">{en ? 'Heads-up' : 'تنويه'}</b>
              <p>{en ? 'Duck Hospital is for 5th-year students and above: its cases come from the 5th-year courses.' : 'لعبة مستشفى البطة لطلاب السنة الخامسة فما فوق، لأن حالاتها من مواد السنة الخامسة.'}</p>
              <div className="pd-y5note-btns">
                <button type="button" className="pd-hub-go" style={{ background: HUB_LOOK.btn }} autoFocus onClick={() => { const to = y5Note.to; setY5Note(null); navigate(to); }}>▶ {en ? 'Continue' : 'كمّل للعبة'}</button>
                <button type="button" className="pd-hub-ghost" onClick={() => setY5Note(null)}>{en ? 'Back' : 'رجوع'}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

/* Challenges hub: the rail icon and the home banner lead here */
/* progress on the hub (2026-11-17): the games write a summary (pdq_hub for anatomy, pdg_hub for pharma) with the
   stars per course and the next level to play; old pharma players without a summary still see their rank */
/* بطاقة «جرّب المختبر» فوق بصفحة التحديات (2026-12-27). __ECG_CARD__ بينحسب وقت الـ build من ملفات المختبر نفسها (vite.config.js):
   ids أرقام الحالات، beat نبضة طبيعية وحدة من ecg-core.js، w عرضها. فما بينزل ولا ملف من المختبر عشان البطاقة. */
/* global __ECG_CARD__ */
const EcgStrip = () => {
  const ref = useRef(null);
  useEffect(() => whenSeen(ref.current, () => play(ref.current.firstChild, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 2200, 0, 'linear')), []);
  return (
    <div className="pd-hub-ecg" ref={ref} aria-hidden="true">
      <svg width="100%" height="56"><defs><pattern id="pdEcgBeat" width={__ECG_CARD__.w} height="56" patternUnits="userSpaceOnUse"><path d={__ECG_CARD__.beat} /></pattern></defs><rect width="100%" height="56" fill="url(#pdEcgBeat)" /></svg>
    </div>
  );
};
// التقدم من حفظ المختبر (pd_ecg بـ ecg.js): الحالة خلصت إذا خلصت خطوتها بـ«ابدأ هون» أو انجاوبت صح بالألعاب
const ecgProgress = () => {
  const s = readHub('pd_ecg') || {}, acc = s.acc || {}, steps = (s.start && s.start.done) || [], all = __ECG_CARD__.ids;
  return { n: all.filter((id) => steps.includes('c:' + id) || (acc[id] && acc[id][0] > 0)).length, all: all.length,
    started: !!(steps.length || (s.les || []).length || Object.keys(acc).length || Object.keys(s.best || {}).length) };
};
const readHub = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const ChallengesPage = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const en = language === 'en';
  const [hubFold, setHubFold] = useState(() => { try { const f = JSON.parse(localStorage.getItem('pd_hub_fold') || '[]'); return Array.isArray(f) ? f : []; } catch (e) { return []; } });
  const [hubSheet, setHubSheet] = useState(null);
  // «وضع التعديل» (2026-12-13): a developer's icon/name/hide changes, the order and which year a challenge sits in
  const { tw, editing } = useTw();
  const built = useLiveChallenges();   // «ابني تحدي» (2026-12-13): challenges built on the site
  const aHub = readHub('pdq_hub'), pHub = readHub('pdg_hub'), bHub = readHub('pdb_hub'), rHub = readHub('pdr_hub'), mHub = readHub('pdm_hub'), tHub = readHub('pdp_hub');
  const anatomy = (() => {   // the two parts together; «كمّل» = the next level of the part played last (pdq_hub.next)
    const cs = (aHub && aHub.courses) || {};
    const s = ['ap1', 'ap2'].reduce((a, c) => a + ((cs[c] && cs[c].s) || 0), 0);
    if (!s) return null;
    const max = ['ap1', 'ap2'].reduce((a, c) => a + ((cs[c] && cs[c].max) || 0), 0) || 1;
    const nx = aHub.next;
    return { s, max, next: nx, cont: nx ? () => navigate(`/anatomy?c=${nx.c}&play=${nx.ch}.${nx.l}`) : null, map: () => navigate('/anatomy'), mapLabel: t('pd.hub.map') };
  })();
  const pharma = (() => {
    if (pHub && pHub.courses) {
      const list = Object.values(pHub.courses);
      const s = list.reduce((a, x) => a + (x.s || 0), 0), max = list.reduce((a, x) => a + (x.max || 0), 0);
      if (s) return { s, max, next: pHub.next, cont: pHub.next ? () => navigate(`/challenge?play=${pHub.next.c}.${pHub.next.ch}.${pHub.next.l}`) : null, rank: `${pHub.ric || ''} ${pHub.rank || ''} · ${pHub.xp || 0} XP` };
    }
    const ch = challengeInfo(en);
    return ch ? { line: ch.line, pct: ch.pct } : null;
  })();
  const botany = (() => {
    const co = bHub && bHub.courses && bHub.courses.bot;
    if (!co || !co.s) return null;
    return { s: co.s, max: co.max, next: co.next, cont: co.next ? () => navigate(`/botany?play=${co.next.ch}.${co.next.l}`) : null, map: () => navigate('/botany?tab=play'), mapLabel: t('pd.hub.map') };
  })();
  const research = (() => {
    const co = rHub && rHub.courses && rHub.courses.res;
    if (!co || !co.s) return null;
    return { s: co.s, max: co.max, next: co.next, cont: co.next ? () => navigate(`/research?play=${co.next.ch}.${co.next.l}`) : null, map: () => navigate('/research?tab=play'), mapLabel: t('pd.hub.map') };
  })();
  const bRank = bHub && bHub.xp ? `${bHub.ric || ''} ${bHub.rank || ''} · ${bHub.xp} XP` : null;
  const aRank = aHub && aHub.xp ? `${aHub.ric || ''} ${aHub.rank || ''} · ${aHub.xp} XP` : null;
  const rRank = rHub && rHub.xp ? `${rHub.ric || ''} ${rHub.rank || ''} · ${rHub.xp} XP` : null;
  const micro = (() => {
    const co = mHub && mHub.courses && mHub.courses.mic;
    if (!co || !co.s) return null;
    return { s: co.s, max: co.max, next: co.next, cont: co.next ? () => navigate(`/micro?play=${co.next.ch}.${co.next.l}`) : null, map: () => navigate('/micro?tab=play'), mapLabel: t('pd.hub.map') };
  })();
  const mRank = mHub && mHub.xp ? `${mHub.ric || ''} ${mHub.rank || ''} · ${mHub.xp} XP` : null;
  const patho = (() => {
    const co = tHub && tHub.courses && tHub.courses.pat;
    if (!co || !co.s) return null;
    return { s: co.s, max: co.max, next: co.next, cont: co.next ? () => navigate(`/pathology?play=${co.next.ch}.${co.next.l}`) : null, map: () => navigate('/pathology?tab=play'), mapLabel: t('pd.hub.map') };
  })();
  const tRank = tHub && tHub.xp ? `${tHub.ric || ''} ${tHub.rank || ''} · ${tHub.xp} XP` : null;
  // الفيزيولوجيا المرضية (2026-12-03): نفس شكل بطاقة الباثولوجي، من pdph_hub
  const phHub = readHub('pdph_hub');
  const phys = (() => {
    const co = phHub && phHub.courses && phHub.courses.phys;
    if (!co || !co.s) return null;
    return { s: co.s, max: co.max, next: co.next, cont: co.next ? () => navigate(`/pathophys?play=${co.next.ch}.${co.next.l}`) : null, map: () => navigate('/pathophys?tab=play'), mapLabel: t('pd.hub.map') };
  })();
  const phRank = phHub && phHub.xp ? `${phHub.ric || ''} ${phHub.rank || ''} · ${phHub.xp} XP` : null;
  // علم الوراثة الجزيئي (2026-12-06): نفس شكل بطاقة الفسيولوجيا المرضية، من pdgn_hub
  const gnHub = readHub('pdgn_hub');
  const genetics = (() => {
    const co = gnHub && gnHub.courses && gnHub.courses.gen;
    if (!co || !co.s) return null;
    return { s: co.s, max: co.max, next: co.next, cont: co.next ? () => navigate(`/genetics?play=${co.next.ch}.${co.next.l}`) : null, map: () => navigate('/genetics?tab=play'), mapLabel: t('pd.hub.map') };
  })();
  const gnRank = gnHub && gnHub.xp ? `${gnHub.ric || ''} ${gnHub.rank || ''} · ${gnHub.xp} XP` : null;
  // العلاجيات الدوائية (2026-12-08): نفس شكل بطاقة الوراثة، من pdrx_hub
  const rxHub = readHub('pdrx_hub');
  const pharmacotherapy = (() => {
    const co = rxHub && rxHub.courses && rxHub.courses.rx;
    if (!co || !co.s) return null;
    return { s: co.s, max: co.max, next: co.next, cont: null, map: () => navigate('/pharmacotherapy?tab=lab'), mapLabel: t('pd.rx.map') };
  })();
  const rxRank = rxHub && rxHub.xp ? `${rxHub.ric || ''} ${rxHub.rank || ''} · ${rxHub.xp} XP` : null;
  // علم السموم (2026-12-11): نفس شكل بطاقة العلاجيات، من pdtox_hub
  const toxHub = readHub('pdtox_hub');
  const toxicology = (() => {
    const co = toxHub && toxHub.courses && toxHub.courses.tox;
    if (!co || !co.s) return null;
    return { s: co.s, max: co.max, next: co.next, cont: null, map: () => navigate('/toxicology?tab=lab'), mapLabel: t('pd.tox.map') };
  })();
  const toxRank = toxHub && toxHub.xp ? `${toxHub.ric || ''} ${toxHub.rank || ''} · ${toxHub.xp} XP` : null;
  // تصميم الدواء (2026-12-16): نفس شكل بطاقة السموم، من pddd_hub
  const ddHub = readHub('pddd_hub');
  const drugDesign = (() => {
    const co = ddHub && ddHub.courses && ddHub.courses.dd;
    if (!co || !co.s) return null;
    return { s: co.s, max: co.max, next: co.next, cont: null, map: () => navigate('/drug-design?tab=lab'), mapLabel: t('pd.dd.map') };
  })();
  const ddRank = ddHub && ddHub.xp ? `${ddHub.ric || ''} ${ddHub.rank || ''} · ${ddHub.xp} XP` : null;
  // تحدي الكيمياء الحيوية (2026-12-05): two parts, like الصيدلانيات — stars added together, «كمّل» opens the part played last
  const bcHubs = [[1, readHub('pdbc_hub'), 'bio1'], [2, readHub('pdbc2_hub'), 'bio2']].map(([n, h, c]) => ({ n, h, co: h && h.courses && h.courses[c] }));
  const biochem = (() => {
    const on = bcHubs.filter((x) => x.co && x.co.s);
    if (!on.length) return null;
    const lastP = on.slice().sort((a, b) => (b.h.t || 0) - (a.h.t || 0))[0];
    const s = on.reduce((a, x) => a + x.co.s, 0), max = bcHubs.reduce((a, x) => a + ((x.co && x.co.max) || 0), 0) || 1;
    const nx = lastP.co.next;
    return { s, max, next: nx, cont: nx ? () => navigate(`/biochem/${lastP.n}?play=${nx.ch}.${nx.l}`) : null, map: () => navigate('/biochem'), mapLabel: t('pd.hub.map') };
  })();
  const bcLast = bcHubs.filter((x) => x.h && x.h.xp).sort((a, b) => (b.h.t || 0) - (a.h.t || 0))[0];
  const bcRank = bcLast ? `${bcLast.h.ric || ''} ${bcLast.h.rank || ''} · ${bcLast.h.xp} XP` : null;
  // تحدي الصيدلانيات: the two parts' stars added together; «كمّل» opens the part that was played last
  const uHubs = [[1, readHub('pdu_hub'), 'ceu'], [2, readHub('pdu2_hub'), 'ceu2'], [3, readHub('pdu3_hub'), 'ceu3']].map(([n, h, c]) => ({ n, h, co: h && h.courses && h.courses[c] }));
  const ceutics = (() => {
    const on = uHubs.filter((x) => x.co && x.co.s);
    if (!on.length) return null;
    const lastP = on.slice().sort((a, b) => (b.h.t || 0) - (a.h.t || 0))[0];
    const s = on.reduce((a, x) => a + x.co.s, 0), max = uHubs.reduce((a, x) => a + ((x.co && x.co.max) || 0), 0) || 1;
    const nx = lastP.co.next;
    return { s, max, next: nx, cont: nx ? () => navigate(`/pharmaceutics/${lastP.n}?play=${nx.ch}.${nx.l}`) : null, map: () => navigate('/pharmaceutics'), mapLabel: t('pd.hub.map') };
  })();
  const uLast = uHubs.filter((x) => x.h && x.h.xp).sort((a, b) => (b.h.t || 0) - (a.h.t || 0))[0];
  const uRank = uLast ? `${uLast.h.ric || ''} ${uLast.h.rank || ''} · ${uLast.h.xp} XP` : null;
  // تحدي الفارما first (2026-11-26), then the chemistry pages (2026-12-01), then the others
  const rawItems = [
    { k: 'pharma', icon: '💊', bg: 'linear-gradient(135deg,#123a2b,#0a2018)', title: t('pd.menu.challenge'), sub: t('pd.hub.pharmaSub'), go: () => navigate('/challenge'), exam: () => navigate('/challenge?exam=1'), p: pharma && pharma.s ? { ...pharma, map: () => navigate('/challenge'), mapLabel: t('pd.hub.mapPharma') } : null, old: pharma && !pharma.s ? pharma : null },
    // 2026-12-01: the two chemistry challenges right under تحدي الفارما (الطبية: test site only, see SHOW_MED)
    { k: 'org', icon: '⚗️', added: '2026-12-01', noRing: true, bg: 'linear-gradient(135deg,#2a2440,#141024)', title: t('pd.org.name'), sub: t(SHOW_ORG3 ? 'pd.org.sub3' : 'pd.org.sub'), go: () => navigate('/organic') },
    ...(SHOW_MED ? [{ k: 'med', icon: '🧪', added: '2026-12-01', noRing: true, bg: 'linear-gradient(135deg,#12303a,#0a1a20)', title: t('pd.med.name'), sub: t('pd.med.sub'), go: () => navigate('/medchem') }] : []),
    // 2026-12-07 (owner's request): أناتومي 1 و2 بطاقة وحدة، والجزء بينختار بـ /anatomy
    { k: 'anat', icon: '🫀', bg: 'linear-gradient(135deg,#3a1220,#200a12)', title: t('pd.anat.name'), sub: t('pd.anat.sub'), go: () => navigate('/anatomy'), p: anatomy, rank: aRank },
    { k: 'bot', icon: '🌿', bg: 'linear-gradient(135deg,#123a1c,#0a2010)', title: t('pd.bot.name'), sub: t('pd.bot.sub'), go: () => navigate('/botany'), quiz: () => navigate('/botany?tab=quiz'), quizLabel: t('pd.bot.quiz'), p: botany, rank: bRank },
    { k: 'res', icon: '📊', bg: 'linear-gradient(135deg,#1e1a3a,#100d20)', title: t('pd.res.name'), sub: t('pd.res.sub'), go: () => navigate('/research'), quiz: () => navigate('/research?tab=quiz'), quizLabel: t('pd.res.quiz'), p: research, rank: rRank },
    { k: 'mic', icon: '🦠', bg: 'linear-gradient(135deg,#123038,#0a1c20)', title: t('pd.mic.name'), sub: t('pd.mic.sub'), go: () => navigate('/micro'), quiz: () => navigate('/micro?tab=quiz'), quizLabel: t('pd.mic.quiz'), p: micro, rank: mRank },
    ...(SHOW_CEU ? [{ k: 'ceu', icon: '🧴', added: '2026-12-04', bg: 'linear-gradient(135deg,#123a36,#0a201e)', title: t('pd.ceu.name'), sub: t('pd.ceu.sub'), go: () => navigate('/pharmaceutics'), p: ceutics, rank: uRank }] : []),
    { k: 'pat', icon: '🔬', added: '2026-11-30', bg: 'linear-gradient(135deg,#3a1228,#200a16)', title: t('pd.pat.name'), sub: t('pd.pat.sub'), go: () => navigate('/pathology'), quiz: () => navigate('/pathology?tab=quiz'), quizLabel: t('pd.pat.quiz'), p: patho, rank: tRank },
    // 2026-12-03: الفيزيولوجيا المرضية — نسخة تجريبية لحد ما يخلص بنك الأسئلة والملخّصات (SHOW_PHYS)
    ...(SHOW_PHYS ? [{ k: 'phys', icon: '🩺', added: '2026-12-04', bg: 'linear-gradient(135deg,#0d3328,#071c16)', title: t('pd.phys.name'), sub: t('pd.phys.sub'), go: () => navigate('/pathophys'), quiz: () => navigate('/pathophys?tab=play'), quizLabel: t('pd.phys.quiz'), p: phys, rank: phRank }] : []),
    ...(SHOW_GEN ? [{ k: 'gen', icon: '🌀', added: '2026-12-06', bg: 'linear-gradient(135deg,#2b1f45,#140f24)', title: t('pd.gen.name'), sub: t('pd.gen.sub'), go: () => navigate('/genetics'), quiz: () => navigate('/genetics?tab=past'), quizLabel: t('pd.gen.quiz'), p: genetics, rank: gnRank }] : []),
    ...(SHOW_TOX ? [{ k: 'tox', icon: '💀', added: '2026-12-11', bg: 'linear-gradient(135deg,#3a1030,#1d0716)', title: t('pd.tox.name'), sub: t('pd.tox.sub'), go: () => navigate('/toxicology'), quiz: () => navigate('/toxicology?tab=past'), quizLabel: t('pd.tox.quiz'), p: toxicology, rank: toxRank }] : []),
    ...(SHOW_DD ? [{ k: 'dd', icon: '🎯', added: '2026-12-16', bg: 'linear-gradient(135deg,#1a2a4a,#0b1426)', title: t('pd.dd.name'), sub: t('pd.dd.sub'), go: () => navigate('/drug-design'), quiz: () => navigate('/drug-design?tab=past'), quizLabel: t('pd.dd.quiz'), p: drugDesign, rank: ddRank }] : []),
    ...(SHOW_RX ? [{ k: 'rx', icon: '💉', added: '2026-12-08', bg: 'linear-gradient(135deg,#0f3a3a,#071f1f)', title: t('pd.rx.name'), sub: t('pd.rx.sub'), go: () => navigate('/pharmacotherapy'), quiz: () => navigate('/pharmacotherapy?tab=past'), quizLabel: t('pd.rx.quiz'), p: pharmacotherapy, rank: rxRank }] : []),
    // المختبر إله بطاقته فوق جنب «كمّل من وين وقفت» (2026-12-27)، مش مع بطاقات السنين
    ...(flagOn(tw, 'ecg', SHOW_ECG) ? [{ k: 'ecg', icon: '▶', title: t('pd.ecg.name'), sub: t('pd.ecg.sub').replace('{n}', __ECG_CARD__.ids.length) }] : []),
    ...(SHOW_BIO ? [{ k: 'bio', icon: '🧬', added: '2026-12-05', bg: 'linear-gradient(135deg,#1c2f3a,#0d1a20)', title: t('pd.bio.name'), sub: t('pd.bio.sub'), go: () => navigate('/biochem'), p: biochem, rank: bcRank }] : []),
  ];
  // «ابني تحدي»: their cards, in the year the developer chose
  const ccGrp = {};
  // «أضف شي جديد» pages: 'pgy12' / 'pgy34' / 'pgy5' show in that year; 'pgg' (the games page) and 'pgl' (link only) don't
  built.filter((m) => !/^pg/.test(m.grp || '') || /^pgy/.test(m.grp)).forEach((m) => { ccGrp['cc-' + m.slug] = /^pgy/.test(m.grp) ? m.grp.slice(2) : m.grp; rawItems.push({ k: 'cc-' + m.slug, icon: m.icon || '📘', noRing: true, bg: '', title: m.title, sub: m.en, go: () => navigate(linkOf(m)) }); });
  // a hidden card stays out for students; in «وضع التعديل» it shows, faded, so it can be brought back
  const items = rawItems.map((it) => tweakCard(tw['ch:' + it.k], it)).filter((it) => editing || !it.hidden);
  const editCh = (k) => { const o = rawItems.find((it) => it.k === k); twEdit({ kind: 'card', target: 'ch:' + k, label: o.title, orig: { icon: o.icon, title: o.title, sub: o.sub } }); };
  /* 2026-12-03 (owner's choice, mockup «١ + ٢»): «كمّل من وين وقفت» strip on top with the challenges that have progress,
     then one section per study year with small tiles (two per row on a phone). A tile opens a bottom sheet holding the
     full card (buttons, exam, map). Sections fold, and the folded ones are remembered (pd_hub_fold).
     To move a challenge, move its key between the lists below. */
  const GROUPS = [
    // owner's grouping (2026-12-03): years 1–2 first, then years 3–4; tiles follow the order of each list
    ['y12', t('pd.hub.gY12'), ['org', 'bio', 'mic', 'res', 'anat', 'bot']],
    ['y34', t('pd.hub.gY34'), ['pharma', 'ceu', 'med', 'pat', 'phys', 'gen']],
    ['y5', t('pd.hub.gY5'), ['rx', 'tox', 'dd']],   // 2026-12-08 (owner): العلاجيات الدوائية in its own «السنة الخامسة» section; علم السموم معها 2026-12-11; تصميم الدواء 2026-12-16
    ['more', t('pd.hub.gMore'), []]
  ];
  // a challenge missing from every list lands in «more» (the last group)
  const grpMap = (tw['grp:ch'] && tw['grp:ch'].data) || {};   // a developer moved a challenge to another year
  const groupOf = (k) => (grpMap[k] && GROUPS.some((g) => g[0] === grpMap[k]) ? grpMap[k] : ccGrp[k] && GROUPS.some((g) => g[0] === ccGrp[k]) ? ccGrp[k] : (GROUPS.find((g) => g[2].includes(k)) || GROUPS[GROUPS.length - 1])[0]);
  const orderCh = () => twEdit({ kind: 'order', target: 'ord:ch', label: 'التحديات', items: GROUPS.flatMap(([g]) => listOf(g)).map((it) => ({ key: it.k, title: it.title })),
    groups: { target: 'grp:ch', list: GROUPS.map(([id, label]) => ({ id, label })), of: Object.fromEntries(items.map((it) => [it.k, groupOf(it.k)])) } });
  function listOf(g, keys = GROUPS.find((x) => x[0] === g)[2]) {
    return orderList(tw, 'ch', items.filter((it) => it.k !== 'ecg' && groupOf(it.k) === g).sort((a, b) => keys.indexOf(a.k) - keys.indexOf(b.k)));
  }
  const started = items.filter((it) => it.p && it.p.s);
  const pctOf = (it) => (it.p ? Math.round((it.p.s / Math.max(1, it.p.max)) * 100) : it.old ? it.old.pct || 0 : 0);
  const toggleFold = (g) => setHubFold((f) => {
    const n = f.includes(g) ? f.filter((x) => x !== g) : f.concat(g);
    try { localStorage.setItem('pd_hub_fold', JSON.stringify(n)); } catch (e) { /* storage blocked */ }
    return n;
  });
  const sheetIt = items.find((it) => it.k === hubSheet);
  useEffect(() => {
    if (!sheetIt) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setHubSheet(null); };
    document.body.classList.add('pd-sheet-lock');
    window.addEventListener('keydown', onKey);
    return () => { document.body.classList.remove('pd-sheet-lock'); window.removeEventListener('keydown', onKey); };
  }, [sheetIt]);
  const ring = (pct, size) => (
    <div className="pd-ring" style={{ width: size, height: size }} role="progressbar" aria-label={t('pd.hub.progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="4.5" />
        <circle className="rg" cx="20" cy="20" r="16" fill="none" stroke={HUB_LOOK.c} strokeWidth="4.5" strokeLinecap="round" strokeDasharray="100.5" style={{ strokeDashoffset: 100.5 * (1 - Math.max(pct, 2) / 100) }} />
      </svg>
      <b dir="ltr">{pct}%</b>
    </div>
  );
  const card = (it, i) => {
    const L = HUB_LOOK;   // was LOOK[it.k], a colour per challenge
    const pct = pctOf(it);
    return (
      <article key={it.k} className="pd-hub-card cd" data-kind={it.k} data-name={it.title} data-icon={it.icon} style={{ animationDelay: `${0.05 + i * 0.1}s`, borderColor: L.bd, background: L.bg }}>
        <div className="pd-hub-top">
          {!it.noRing && ring(pct, 64)}
          <div className="pd-hub-tx">
            <b>{it.title}{isFresh(it.added) && <span className="pd-hub-new">{t('pd.new')}</span>}</b>
            <small>{it.p ? <>⭐ <span dir="ltr">{it.p.s}/{it.p.max}</span>{(it.p.rank || it.rank) ? <> · {it.p.rank || it.rank}</> : null}</> : it.old ? it.old.line : it.sub}</small>
          </div>
          <span className="pd-hub-ic" aria-hidden="true">{it.icon}</span>
        </div>
        {it.p && (
          <small className="pd-hub-next" style={{ color: L.c }}>
            {it.p.cont ? `${t('pd.r3.next')}: ${it.p.next.label}` : t('pd.hub.done')}
          </small>
        )}
        <div className="pd-hub-btns">
          {it.p && it.p.cont
            ? <button type="button" className="pd-hub-go" style={{ background: L.btn }} onClick={it.p.cont}>▶ {t('pd.hub.cont')}</button>
            : !it.p && <button type="button" className="pd-hub-go" style={{ background: L.btn }} onClick={it.go}>▶ {t('pd.hub.play')}</button>}
          {it.p && <button type="button" className="pd-hub-ghost" onClick={it.p.map}>{it.p.mapLabel}</button>}
          {it.exam && <button type="button" className="pd-hub-ghost" onClick={it.exam}>📝 {t('pd.hub.exam')}</button>}
          {it.quiz && <button type="button" className="pd-hub-ghost" onClick={it.quiz}>📝 {it.quizLabel}</button>}
        </div>
      </article>
    );
  };
  const tile = (it, i) => {
    const pct = pctOf(it);
    return (
      <button key={it.k} type="button" className={`pd-hub-card pd-hub-tile cd${it.hidden ? ' pd-tw-off' : ''}${editing ? ' pd-tw-edc' : ''}`} style={{ animationDelay: `${0.4 + i * 0.05}s`, borderColor: HUB_LOOK.bd, background: HUB_LOOK.bg }} onClick={() => (editing ? editCh(it.k) : setHubSheet(it.k))} aria-haspopup="dialog">
        {it.noRing ? <span className="pd-hub-tic" aria-hidden="true">{it.icon}</span> : ring(pct, 42)}
        <span className="pd-hub-ttx">
          <b>{it.title}</b>
          <small>{isFresh(it.added) ? <span className="pd-hub-new">{t('pd.new')}</span> : it.p ? <>⭐ <span dir="ltr">{it.p.s}</span></> : t('pd.hub.notYet')}</small>
        </span>
      </button>
    );
  };
  const cont = started.length > 0 && !editing && (
    <section key="cont" className="pd-hub-sec fd" style={{ animationDelay: '.4s' }}>
      <h2 className="pd-hub-h">{t('pd.hub.gCont')}</h2>
      <div className="pd-hub-strip">
        {started.map((it) => (
          <div key={it.k} className="pd-hub-card pd-hub-cc" style={{ borderColor: HUB_LOOK.bd, background: HUB_LOOK.bg }}>
            <div className="pd-hub-cct">
              {ring(pctOf(it), 46)}
              <b>{it.title}</b>
            </div>
            <small>{it.p.cont ? it.p.next.label : t('pd.hub.done')}</small>
            <button type="button" className="pd-hub-go" style={{ background: HUB_LOOK.btn }} onClick={it.p.cont || it.p.map}>▶ {it.p.cont ? t('pd.hub.cont') : it.p.mapLabel}</button>
          </div>
        ))}
      </div>
    </section>
  );
  const labIt = items.find((it) => it.k === 'ecg'), eg = ecgProgress(), egAll = eg.n === eg.all;
  const labBtn = t(egAll ? 'pd.ecg.again' : eg.started ? 'pd.hub.cont' : 'pd.ecg.enter');
  const lab = labIt && (
    <section key="ecg" className="pd-hub-sec fd" style={{ animationDelay: '.4s' }}>
      <h2 className="pd-hub-h" {...editProps(editing, { kind: 'text', target: 'txt:pd.ecg.try', label: 'عنوان بطاقة المختبر', orig: { title: t('pd.ecg.try') } })}>{twText(tw, 'pd.ecg.try', t('pd.ecg.try'))}</h2>
      <div className="pd-hub-strip">
        <div className={`pd-hub-card pd-hub-cc pd-hub-lab${labIt.hidden ? ' pd-tw-off' : ''}`} style={{ borderColor: HUB_LOOK.bd, background: HUB_LOOK.bg }}>
          <EcgStrip />
          <b>{labIt.title}</b>
          <small>{egAll ? t('pd.ecg.all') : eg.started ? t('pd.ecg.some').replace('{n}', eg.n).replace('{all}', eg.all) : labIt.sub}</small>
          {/* المختبر بيحفظ آخر تبويب بس، و /ecg لحاله بيفتح عليه */}
          {editing
            ? <button type="button" className="pd-hub-ghost pd-tw-edc" onClick={() => editCh('ecg')}>عدّل البطاقة</button>
            : <button type="button" className="pd-hub-ghost" aria-label={`${labBtn}: ${labIt.title}`} onClick={() => navigate(egAll ? '/ecg?tab=cases' : eg.started ? '/ecg' : '/ecg?tab=learn')}>{labIt.icon} {labBtn}</button>}
        </div>
      </div>
    </section>
  );
  const TOP = [{ k: 'cont', title: t('pd.hub.gCont'), el: cont }, { k: 'ecg', title: t('pd.ecg.name'), el: lab }];
  return (
    <>
      <Helmet><title>{t('pd.hub.title') + ' | ' + t('home.mainTitle')}</title></Helmet>
      <div className="pd pd-page pd-hub2">
        <h1 className="pd-h1 gold" {...editProps(editing, { kind: 'text', target: 'txt:pd.hub.title', label: 'عنوان التحديات', orig: { title: t('pd.hub.title') } })}><Words parts={[{ text: twText(tw, 'pd.hub.title', t('pd.hub.title')) }]} start={0.12} /></h1>
        <p className="pd-sub fd" style={{ animationDelay: '.35s' }} {...editProps(editing, { kind: 'text', target: 'txt:pd.r3.hubSub', label: 'السطر تحت عنوان التحديات', orig: { title: t('pd.r3.hubSub') } })}>{twText(tw, 'pd.r3.hubSub', t('pd.r3.hubSub'))}</p>
        {editing && <button type="button" className="pd-tw-order" onClick={orderCh}>رتّب التحديات وانقلها بين السنوات</button>}
        {editing && lab && <button type="button" className="pd-tw-order" onClick={() => twEdit({ kind: 'order', target: 'ord:hubtop', label: 'أول الصفحة', items: orderList(tw, 'hubtop', TOP).map((x) => ({ key: x.k, title: x.title })) })}>رتّب «كمّل» والمختبر</button>}
        <div className={cont && lab && started.length === 1 ? 'pd-hub-two' : undefined}>{orderList(tw, 'hubtop', TOP).map((x) => x.el)}</div>
        {GROUPS.map(([g, label]) => {
          const keys = GROUPS.find((x) => x[0] === g)[2];
          const list = listOf(g, keys);
          if (!list.length) return null;
          const open = !hubFold.includes(g);
          return (
            <section key={g} className="pd-hub-sec">
              <h2 className="pd-hub-h">
                <button type="button" className="pd-hub-fold" aria-expanded={open} onClick={() => toggleFold(g)}>
                  <span>{label}</span><span className="n" dir="ltr">{list.length}</span><span className={'chev' + (open ? ' on' : '')} aria-hidden="true" />
                </button>
              </h2>
              <Fold open={open}><div className="pd-hub-tiles">{list.map((it, i) => tile(it, i))}</div></Fold>
            </section>
          );
        })}
      </div>
      {/* the sheet goes to <body> (portal): inside the page it sat under the footer, which painted over it */}
      {sheetIt && createPortal(
        <div className="pd pd-sheet-root" dir={en ? 'ltr' : 'rtl'} role="dialog" aria-modal="true" aria-label={sheetIt.title}>
          <div className="pd-sheet-dim" onClick={() => setHubSheet(null)} />
          <div className="pd-sheet pd-hub-sheet">
            <span className="pd-sheet-grip" aria-hidden="true" />
            {card(sheetIt, 0)}
            <button type="button" className="pd-hub-ghost" onClick={() => setHubSheet(null)}>{t('pd.hub.close')}</button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};


/* Fluent 3D emoji: every emoji on the site is drawn as the same 3D image on every device (Windows, Android, iPhone),
   so new emoji like 🪺 or 🫀 never show up as empty boxes. React keeps owning its text nodes: each one is only shortened
   in place, and the images are inserted right after it (and removed again when React changes or removes that text).
   Skipped inside the Mega Duck game, inputs, editable text and anything marked data-no-fe.
   (2026-12-01, owner's request) Everywhere else on the site the emoji became thin line icons (src/lib/lineIcons.js):
   the 3D images stay only on «أن تكون صيدلياً» (/fun), Mega Duck, «الصيدلية المزحومة» and inside [data-fe-keep] (the
   students' avatar pictures, the duck that walks on the pages). An emoji with no line icon is simply left out; © ® ™ stay plain text. */
// 2026-12-12 (owner): «مستشفى البطة», «دواء اليوم» and «تداخل ولا آمن؟» left this list: their emoji are line icons like the rest
// of the site (the walking duck keeps its 3D picture through data-fe-keep). «الصيدلية المزحومة» stays 3D on purpose. Anything new uses line icons.
const FE_KEEP_ROUTE = /^\/(fun|mega-duck|busy-pharmacy)(\/|$)/;
const FE_PLAIN = /^[©®™](?:️)?$/;
const FE_BASE = 'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/';
const FE_MAP = {"🍽":"1f37d-fe0f","✋":"270b","✨":"2728","⭐":"2b50","💫":"1f4ab","🌟":"1f31f","💖":"1f496","💥":"1f4a5","🐣":"1f423","❤":"2764-fe0f","💢":"1f4a2","🌀":"1f300","‼":"203c-fe0f","🥚":"1f95a","🦆":"1f986","💨":"1f4a8","🏠":"1f3e0","📚":"1f4da","⚔":"2694-fe0f","💊":"1f48a","🎛":"1f39b-fe0f","🪺":"1faba","🍗":"1f357","🥲":"1f972","📁":"1f4c1","🏆":"1f3c6","💾":"1f4be","©":"a9-fe0f","☀":"2600-fe0f","🌤":"1f324-fe0f","🌆":"1f306","🌙":"1f319","😴":"1f634","🍞":"1f35e","🎉":"1f389","🎓":"1f393","🗑":"1f5d1-fe0f","⚠":"26a0-fe0f","💦":"1f4a6","💧":"1f4a7","📖":"1f4d6","📝":"1f4dd","🩺":"1fa7a","🧪":"1f9ea","📘":"1f4d8","❓":"2753","👑":"1f451","🦠":"1f9a0","🪶":"1fab6","💎":"1f48e","🪙":"1fa99","🧲":"1f9f2","🔮":"1f52e","⚡":"26a1","🧊":"1f9ca","🐌":"1f40c","💉":"1f489","🔴":"1f534","🐥":"1f425","🛡":"1f6e1-fe0f","❄":"2744-fe0f","⚗":"2697-fe0f","🎯":"1f3af","⏸":"23f8-fe0f","🏇":"1f3c7","🍳":"1f373","🩸":"1fa78","☠":"2620-fe0f","🕸":"1f578-fe0f","☄":"2604-fe0f","💣":"1f4a3","🛢":"1f6e2-fe0f","🎁":"1f381","🕳":"1f573-fe0f","🔒":"1f512","🛠":"1f6e0-fe0f","🌊":"1f30a","🧬":"1f9ec","⏳":"23f3","💀":"1f480","💔":"1f494","♾":"267e-fe0f","📈":"1f4c8","🐤":"1f424","🦦":"1f9a6","⛄":"26c4","🥺":"1f97a","👨‍🔬":"1f468-200d-1f52c","👩‍🔬":"1f469-200d-1f52c","👲":"1f472","👨‍🎤":"1f468-200d-1f3a4","🐎":"1f40e","🥙":"1f959","🧛🏻‍♂":"1f9db-1f3fb-200d-2642-fe0f","🐉":"1f409","👉":"1f449","👈":"1f448","⏭":"23ed-fe0f","👮":"1f46e","📕":"1f4d5","🦋":"1f98b","⚽":"26bd","🐟":"1f41f","🌪":"1f32a-fe0f","🧱":"1f9f1","🫛":"1fadb","🐀":"1f400","🦇":"1f987","🧟":"1f9df","🐂":"1f402","🫧":"1fae7","👼":"1f47c","👻":"1f47b","🧙":"1f9d9","🌫":"1f32b-fe0f","🦴":"1f9b4","⚰":"26b0-fe0f","🍄":"1f344","🏹":"1f3f9","🌿":"1f33f","🌱":"1f331","🌸":"1f338","🪨":"1faa8","🔹":"1f539","👁":"1f441-fe0f","🔷":"1f537","🔸":"1f538","🪞":"1fa9e","🪲":"1fab2","⚙":"2699-fe0f","🚿":"1f6bf","🦾":"1f9be","🪦":"1faa6","⚱":"26b1-fe0f","🏺":"1f3fa","⛓":"26d3-fe0f","🦔":"1f994","🔺":"1f53a","🔵":"1f535","🧫":"1f9eb","🤢":"1f922","🐍":"1f40d","☁":"2601-fe0f","🌵":"1f335","🟢":"1f7e2","👹":"1f479","🔥":"1f525","🐲":"1f432","🌋":"1f30b","🦅":"1f985","🥾":"1f97e","🚀":"1f680","🔬":"1f52c","🧴":"1f9f4","♻":"267b-fe0f","🩹":"1fa79","⏱":"23f1-fe0f","💰":"1f4b0","🤤":"1f924","📸":"1f4f8","😶":"1f636","🐸":"1f438","👀":"1f440","😤":"1f624","🕊":"1f54a-fe0f","📍":"1f4cd","🎮":"1f3ae","⬆":"2b06-fe0f","📦":"1f4e6","▶":"25b6-fe0f","🫠":"1fae0","😶‍🌫":"1f636-200d-1f32b-fe0f","🫀":"1fac0","🧠":"1f9e0","💗":"1f497","🧈":"1f9c8","🚰":"1f6b0","🌧":"1f327-fe0f","🌺":"1f33a","🫁":"1fac1","☕":"2615","👾":"1f47e","🦀":"1f980","🍬":"1f36c","⛰":"26f0-fe0f","🗂":"1f5c2-fe0f","🎒":"1f392","🥼":"1f97c","🔊":"1f50a","🔇":"1f507","🔁":"1f501","📊":"1f4ca","🚩":"1f6a9","💡":"1f4a1","✂":"2702-fe0f","👏":"1f44f","✔":"2714-fe0f","😵":"1f635","🔄":"1f504","👍":"1f44d","📩":"1f4e9","📋":"1f4cb","💪":"1f4aa","😅":"1f605","🪄":"1fa84","🐙":"1f419","🪐":"1fa90","🤝":"1f91d","💯":"1f4af","🌹":"1f339","💙":"1f499","📞":"1f4de","🌻":"1f33b","⚕":"2695-fe0f","♥":"2665-fe0f","🧸":"1f9f8","✅":"2705","👩‍🌾":"1f469-200d-1f33e","🐫":"1f42b","♟":"265f-fe0f","🖊":"1f58a-fe0f","✖":"2716-fe0f","🖋":"1f58b-fe0f","✉":"2709-fe0f","🕯":"1f56f-fe0f","🗄":"1f5c4-fe0f","🖥":"1f5a5-fe0f","⚖":"2696-fe0f","🎞":"1f39e-fe0f","⌨":"2328-fe0f","🌡":"1f321-fe0f","🗣":"1f5e3-fe0f","🛏":"1f6cf-fe0f","↩":"21a9-fe0f","👨‍⚕":"1f468-200d-2695-fe0f","🧑‍⚕":"1f9d1-200d-2695-fe0f","🙍‍♀":"1f64d-200d-2640-fe0f","🙍‍♂":"1f64d-200d-2642-fe0f","🗳":"1f5f3-fe0f","🌬":"1f32c-fe0f"};
const FE_RE = /(?:\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?)*|[#*0-9]️⃣)/gu;
const FE_SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|TITLE|NOSCRIPT|CANVAS|svg|text|tspan|textPath)$/;
const feFile = (e) => FE_MAP[e.replace(/️/g, '')] || [...e].map((c) => c.codePointAt(0).toString(16)).filter((x) => x !== 'fe0f').join('-');
// the Mega Duck game draws its emoji on a canvas: it asks for the same 3D image address here
if (typeof window !== 'undefined') window.__feSrc = (e) => `${FE_BASE}${feFile(e)}.webp`;

function useFluentEmoji() {
  useEffect(() => {
    const extras = new WeakMap();   // React's text node -> images/text we inserted after it
    const mine = new WeakSet();     // nodes we created
    const wrote = new WeakMap();    // React's text node -> the shortened value we wrote into it
    let busy = false;
    const off = () => false;   // Mega Duck too (2026-11-19): same 3D emoji as the rest of the site
    const skipEl = (el) => !el || FE_SKIP.test(el.nodeName) || !!el.closest('[data-no-fe],[contenteditable="true"],#jDuck');
    const clear = (t) => { const list = extras.get(t); if (list) { list.forEach((n) => n.remove()); extras.delete(t); } };
    const make = (e, host) => {
      if (!FE_KEEP_ROUTE.test(window.location.pathname) && !(host && host.closest('[data-fe-keep],#animated-chick'))) {
        const svg = lineIcon(e);
        const n = document.createElement('span');
        n.className = 'pdi-w'; n.setAttribute('aria-hidden', 'true'); n.dataset.e = e;   // which emoji it was (cheer.js finds 🏆 by it)
        if (svg) n.innerHTML = svg;
        mine.add(n);
        return n;
      }
      const img = document.createElement('img');
      img.className = 'fe'; img.alt = e; img.draggable = false; img.decoding = 'async';
      // 2026-12-12: some images keep U+FE0F in their file name (🛏️ is 1f6cf-fe0f, 👨‍⚕️ ends in -fe0f), so a missing
      // image tries those two spellings before the emoji falls back to plain text (owner: «كل الايموجيات fluent 3D»)
      const f0 = feFile(e), tries = [f0, f0.replace(/^([0-9a-f]+)/, '$1-fe0f'), f0 + '-fe0f'].filter((x, i, a) => a.indexOf(x) === i && !(i && f0.includes('fe0f')));
      let k = 0;
      img.src = `${FE_BASE}${tries[0]}.webp`;
      img.onerror = () => {
        if (++k < tries.length) { img.src = `${FE_BASE}${tries[k]}.webp`; return; }
        const tx = document.createTextNode(e); mine.add(tx); img.replaceWith(tx);
      };
      mine.add(img);
      return img;
    };
    const doText = (t) => {
      if (mine.has(t) || !t.parentNode || skipEl(t.parentElement)) return;
      const v = t.nodeValue;
      FE_RE.lastIndex = 0;
      if (!v || !FE_RE.test(v)) return;
      FE_RE.lastIndex = 0;
      const parts = []; let last = 0, m;
      while ((m = FE_RE.exec(v))) {
        if (FE_PLAIN.test(m[0])) continue;   // © ® ™ stay text
        parts.push(v.slice(last, m.index), m[0]); last = m.index + m[0].length;
      }
      parts.push(v.slice(last));
      if (parts.length < 2) return;
      busy = true;
      try {
        clear(t);
        t.nodeValue = parts[0]; wrote.set(t, parts[0]);
        const added = []; let ref = t;
        for (let i = 1; i < parts.length; i++) {
          let n;
          if (i % 2) n = make(parts[i], t.parentElement);
          else { if (!parts[i]) continue; n = document.createTextNode(parts[i]); mine.add(n); }
          ref.after(n); ref = n; added.push(n);
        }
        extras.set(t, added);
      } catch (e) { window.__feErr = String(e); } finally { busy = false; }
    };
    const walk = (root) => {
      if (root.nodeType === 3) { doText(root); return; }
      if (root.nodeType !== 1 || skipEl(root)) return;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const list = []; while (w.nextNode()) list.push(w.currentNode);
      list.forEach(doText);
    };
    const mo = new MutationObserver((muts) => {
      if (busy || off()) return;
      for (const mu of muts) {
        if (mu.type === 'characterData') {
          const t = mu.target;
          if (mine.has(t) || wrote.get(t) === t.nodeValue) continue;   // our own write, not React's
          clear(t);   // React changed this text: drop the old images and draw the new ones
          doText(t);
        } else {
          mu.removedNodes.forEach((n) => { if (n.nodeType === 3 && !mine.has(n)) clear(n); });
          mu.addedNodes.forEach((n) => { if (!mine.has(n)) walk(n); });
        }
      }
    });
    if (!off()) walk(document.body);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    const onRoute = () => { if (!off()) walk(document.body); };
    window.addEventListener('popstate', onRoute);
    return () => { mo.disconnect(); window.removeEventListener('popstate', onRoute); };
  }, []);
}

// the start screen shows once per visit, and only when the visit starts on the home page
try { if (window.location.pathname !== '/') sessionStorage.setItem('pdx_splash_seen', '1'); } catch (e) { /* storage may be blocked */ }
// docked bar + rail from the very first paint (the Header keeps it in sync afterwards)
try { if (!window.location.pathname.startsWith('/mega-duck')) document.body.classList.add('pd-rail-on'); } catch (e) { /* no DOM */ }

/* Offline mode (approved design, 2026-11-17):
   1. OfflineHome   — replaces the home page while there is no internet: only what works offline.
   2. OfflineLayer  — a thin banner inside the games, the "this file needs internet" window,
                      and a small "internet is back" notice. Rendered once in App. */
const TXT = {
  ar: {
    chip: 'بدون إنترنت',
    title: (n) => `النت فاصل؟ ولا يهمك يا ${(() => { try { return localStorage.getItem('pdx_gender') === 'f' ? 'دكتورة' : 'دكتور'; } catch (e) { return 'دكتور'; } })()}${n ? ` ${n}` : ''}`,
    sub: 'هاي الأشياء شغالة معك بدون نت',
    challenges: 'التحديات', challengesSub: 'كل التحديات المنشورة شغالة بدون نت، مع الشرح والصور',
    resume: (n) => `كمّل: ${n}`, resumeSub: (s, m) => `${s} من ${m} نجمة`, resumeNo: 'كمّل من وين وقفت', cont: 'كمّل',
    games: 'الألعاب', gamesSub: 'دواء اليوم · تداخل ولا آمن؟ · الصيدلية مزحومة',
    daily: 'دواء اليوم', dailySub: 'بطاقة دواء وسؤال واحد باليوم',
    mega: 'Mega Duck', megaNew: 'ابدأ المغامرة', megaProg: (s, c) => `فاتح ${s} من 10 مراحل · ${c} عملة`,
    fun: 'أن تكون صيدلياً', funSub: 'كل شي شغال إلا العداد المشترك',
    tabs: 'شو بدك تفتح؟', tabDrugs: 'دليل الأدوية', tabDose: 'حساب الجرعات', tabPlay: 'الألعاب والتحديات',
    doseNeed: 'حاسبة الجرعات بتشتغل بدون نت بس إذا فتحتها مرة وإنت متصل.',
    drugsNeed: 'دليل الأدوية بيشتغل بدون نت بس إذا فتحته مرة وإنت متصل. ارجع إله لما يرجع النت.',
    play: 'العب', open: 'افتح',
    later: 'بترجع لما يرجع النت', laterItems: ['الملخصات وملفات PDF', 'المفضلة', 'البحث'],
    banner: 'بدون إنترنت، شغال من النسخة المحفوظة',
    needTitle: 'هاد الملف بده إنترنت',
    needText: 'ملفات الـ PDF محفوظة على Google Drive، فبتفتح بس لما يرجع النت.',
    needPlay: 'كمّل بالتحديات لحد ما يرجع', ok: 'تمام',
    back: 'رجع النت، الملخصات رجعت', close: 'إغلاق',
  },
  en: {
    chip: 'Offline',
    title: (n) => `No internet? No problem, Dr${n ? ` ${n}` : ''}`,
    sub: 'These work without internet',
    challenges: 'Challenges', challengesSub: 'Every published challenge works offline, with its lessons and pictures',
    resume: (n) => `Continue: ${n}`, resumeSub: (s, m) => `${s} of ${m} stars`, resumeNo: 'Continue where you left off', cont: 'Continue',
    games: 'Games', gamesSub: 'Drug of the day · Interaction or safe? · Busy pharmacy',
    daily: 'Drug of the day', dailySub: 'One drug card and one question a day',
    mega: 'Mega Duck', megaNew: 'Start the adventure', megaProg: (s, c) => `${s} of 10 stages unlocked · ${c} coins`,
    fun: 'Being a Pharmacist', funSub: 'Everything works except the shared counter',
    tabs: 'What do you want to open?', tabDrugs: 'Drug guide', tabDose: 'Dose calculator', tabPlay: 'Games & challenges',
    doseNeed: 'The dose calculator works offline only after it has been opened once while online.',
    drugsNeed: 'The drug guide works offline only after it has been opened once while online. Come back to it when the internet is back.',
    play: 'Play', open: 'Open',
    later: 'Back when the internet is back', laterItems: ['Summaries and PDF files', 'Favorites', 'Search'],
    banner: 'Offline, running from the saved copy',
    needTitle: 'This file needs internet',
    needText: 'PDF files are kept on Google Drive, so they open only when the internet is back.',
    needPlay: 'Play the challenges until then', ok: 'OK',
    back: 'Internet is back, summaries are back', close: 'Close',
  },
};
const useTxt = () => { const { language } = useLanguage(); return TXT[language === 'en' ? 'en' : 'ar']; };

const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const readName = () => { try { return (localStorage.getItem('pdx_name') || '').trim(); } catch (e) { return ''; } };

// same ranks as /public/challenge/game.js
const RANKS = [[0, 'طالب صيدلة', 'Pharmacy student', '🎒'], [300, 'متدرب', 'Trainee', '🥼'], [1000, 'صيدلي', 'Pharmacist', '💊'], [2500, 'صيدلي سريري', 'Clinical pharmacist', '🩺'], [5000, 'بروفيسور الصيدلة', 'Pharmacy professor', '🎓']];

function challengeInfo(en) {
  const stats = read('pdg_stats', null);
  const xp = stats && stats.xp ? stats.xp : 0;
  if (!xp) return null;
  let i = 0; RANKS.forEach((r, k) => { if (xp >= r[0]) i = k; });
  const r = RANKS[i], nx = RANKS[i + 1];
  const pct = nx ? Math.round(((xp - r[0]) / (nx[0] - r[0])) * 100) : 100;
  return { line: `${r[3]} ${en ? r[2] : r[1]} · ${xp} XP`, pct };
}
function megaInfo() {
  const s = read('mega_duck_save_v1', null);
  if (!s) return null;
  return { stages: Array.isArray(s.unlockedStages) ? s.unlockedStages.length : 1, coins: s.coins || 0 };
}
/* «كمّل من وين وقفت» (2026-12-17, owner's pick): the challenge played last, from the summary each challenge saves for
   /challenges (pd…_hub, with its time `t`). [page, name key, emoji, [hub, courses (null = all)]…]. A new challenge with
   a hub goes here too. */
const LAST_CH = [
  ['/challenge', 'pd.menu.challenge', '💊', [['pdg_hub', null]]],
  ['/anatomy', 'pd.anat.name', '🫀', [['pdq_hub', ['ap1', 'ap2']]]],
  ['/botany', 'pd.bot.name', '🌿', [['pdb_hub', ['bot']]]],
  ['/research', 'pd.res.name', '📊', [['pdr_hub', ['res']]]],
  ['/micro', 'pd.mic.name', '🦠', [['pdm_hub', ['mic']]]],
  ['/pathology', 'pd.pat.name', '🔬', [['pdp_hub', ['pat']]]],
  ['/pathophys', 'pd.phys.name', '🩺', [['pdph_hub', ['phys']]]],
  ['/genetics', 'pd.gen.name', '🌀', [['pdgn_hub', ['gen']]]],
  ['/toxicology', 'pd.tox.name', '💀', [['pdtox_hub', ['tox']]]],
  ['/drug-design', 'pd.dd.name', '🎯', [['pddd_hub', ['dd']]]],
  ['/pharmacotherapy', 'pd.rx.name', '💉', [['pdrx_hub', ['rx']]]],
  ['/biochem', 'pd.bio.name', '🧬', [['pdbc_hub', ['bio1']], ['pdbc2_hub', ['bio2']]]],
  ['/pharmaceutics', 'pd.ceu.name', '🧴', [['pdu_hub', ['ceu']], ['pdu2_hub', ['ceu2']], ['pdu3_hub', ['ceu3']]]],
];
function lastChallenge() {
  let best = null;
  LAST_CH.forEach(([path, name, icon, hubs]) => {
    let t = 0, s = 0, max = 0;
    hubs.forEach(([k, cs]) => {
      const h = read(k, null);
      if (!h || !h.courses) return;
      Object.entries(h.courses).forEach(([c, v]) => { if (v && (!cs || cs.includes(c))) { s += v.s || 0; max += v.max || 0; } });
      t = Math.max(t, h.t || 0);
    });
    if (s && (!best || t > best.t)) best = { path, name, icon, s, max: Math.max(max, s), t };
  });
  return best;
}

// a glass row like the subject rows (redesign 2026-11-18); `i` staggers it in
function Card({ icon, title, sub, pct, action, onClick, i = 0 }) {
  return (
    <div className="pd-row pd-off-card cd" style={{ animationDelay: `${(0.5 + i * 0.08).toFixed(2)}s` }}>
      <span className="pd-off-ic" aria-hidden="true">{icon}</span>
      <div className="pd-off-tx">
        <b>{title}</b>
        <small>{sub}</small>
        {pct != null && <div className="pd-off-bar"><i style={{ width: `${pct}%` }} /></div>}
      </div>
      <button type="button" className="pd-off-go" onClick={onClick}>{action}</button>
    </div>
  );
}

function OfflineHome() {
  const { tw } = useTw();
  const tx = useTxt();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [name] = useState(readName);
  const last = lastChallenge();
  const mg = megaInfo();
  // 2026-12-17 (owner's pick): the games and challenges open first; they are the part that is always saved
  const [tab, setTab] = useState('play');
  // if the internet comes back later this visit, do not pop the welcome screen in the middle of it
  useEffect(() => { try { sessionStorage.setItem('pdx_splash_seen', '1'); } catch (e) { /* storage may be blocked */ } }, []);

  // same look as the rest of the site (2026-11-18): the green light shows through, the title rises word by word,
  // glass rows come in one after another; nothing here needs the internet
  return (
    <div className="pd pd-offline-home">
      <div className="pd-off-wrap">
        <div className="pd-off-head">
          <div className="pd-off-top">
            <span className="pd-off-chip fd" style={{ animationDelay: '.05s' }}><WifiOff size={14} aria-hidden="true" />{tx.chip}</span>
            <ThemeToggle />
          </div>
          {/* the site's bird (2026-12-17), in the theme's colour, in place of the duck picture */}
          <span className="pd-off-logo fd" style={{ animationDelay: '.15s' }} aria-hidden="true"><BookLogo size={56} /></span>
          <h1 className="pd-h1 pd-off-title"><Words parts={[{ text: tx.title(name) }]} start={0.2} step={0.08} /></h1>
          <p className="pd-sub fd" style={{ animationDelay: '.45s' }}>{tx.sub}</p>
        </div>
        {/* tabs (2026-11-25): the drug guide and what already worked offline · (2026-11-27) + the dose calculator · (2026-12-17) games first */}
        <div className="pd-off-tabs fd" role="tablist" aria-label={tx.tabs} style={{ animationDelay: '.5s' }}>
          {[['play', tx.tabPlay], ['drugs', tx.tabDrugs], ['dose', tx.tabDose]].map(([k, label]) => (
            <button key={k} type="button" role="tab" id={`pd-off-tab-${k}`} aria-selected={tab === k} aria-controls={`pd-off-panel-${k}`}
              className={`pd-top-link${tab === k ? ' on' : ''}`} onClick={() => setTab(k)}>{label}</button>
          ))}
        </div>
      </div>
      {tab === 'drugs' ? (
        <div role="tabpanel" id="pd-off-panel-drugs" aria-labelledby="pd-off-tab-drugs" className="pd-off-panel">
          <ChunkGate fallback={<p className="pd-off-need">{tx.drugsNeed}</p>}>
            <Suspense fallback={<PageLoading />}><DrugsPage embedded /></Suspense>
          </ChunkGate>
        </div>
      ) : tab === 'dose' ? (
        <div role="tabpanel" id="pd-off-panel-dose" aria-labelledby="pd-off-tab-dose" className="pd-off-panel pd-hpanel pd-hpanel-dose">
          <ChunkGate fallback={<p className="pd-off-need">{tx.doseNeed}</p>}>
            <Suspense fallback={<PageLoading />}><DoseCalculator /></Suspense>
          </ChunkGate>
        </div>
      ) : (
      <div role="tabpanel" id="pd-off-panel-play" aria-labelledby="pd-off-tab-play" className="pd-off-wrap pd-off-panel">
        <div className="pd-rows">
          {/* 2026-12-17 (owner's pick): the challenge played last, then ONE card for all the challenges (it opens /challenges,
              which is saved for offline with every challenge), then the games */}
          {last && <Card i={0} icon={last.icon} title={tx.resume(t(last.name))} sub={tx.resumeSub(last.s, last.max)} pct={Math.round((last.s / last.max) * 100)} action={tx.cont} onClick={() => navigate(last.path)} />}
          <Card i={1} icon={<Trophy />} title={tx.challenges} sub={tx.challengesSub} action={tx.open} onClick={() => navigate('/challenges')} />
          {/* the games list (/games) works offline too (2026-11-20) */}
          <Card i={2} icon={<Gamepad2 />} title={tx.games} sub={dailyOn(tw) ? tx.gamesSub.replace('دواء اليوم', 'خمّن الدواء').replace('Drug of the day', 'Guess the drug') : tx.gamesSub} action={tx.open} onClick={() => navigate('/games')} />
          {dailyOn(tw) && <Card i={2} icon={<Pill />} title={tx.daily} sub={tx.dailySub} action={tx.open} onClick={() => navigate('/daily-drug')} />}
          <Card i={3} icon={<Bird />} title={tx.mega} sub={mg ? tx.megaProg(mg.stages, mg.coins) : tx.megaNew} action={tx.play} onClick={() => navigate('/mega-duck')} />
          <Card i={4} icon={<FlaskConical />} title={tx.fun} sub={tx.funSub} action={tx.open} onClick={() => navigate('/fun')} />
        </div>
        <div className="pd-off-later cd" style={{ animationDelay: '.9s' }}>
          <b><Lock size={14} aria-hidden="true" />{tx.later}</b>
          <div>{tx.laterItems.map((x) => <span key={x}>{x}</span>)}</div>
        </div>
      </div>
      )}
    </div>
  );
}

// the drug guide chunk is cached by sw.js only after a first online visit; if it is missing, say so instead of crashing
class ChunkGate extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { /* shown as the fallback text */ }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/* The side-rail lane (body.pd-rail-on) must follow the route, not only the first page load:
   going Home -> /mega-duck by link kept the lane, which left a blank strip beside the game hub. */
function RailLane() {
  useEffect(() => { initGlassTabs(); }, []);
  const { pathname } = useLocation();
  useEffect(() => {
    document.body.classList.toggle('pd-rail-on', !pathname.startsWith('/mega-duck'));
  }, [pathname]);
  return null;
}

function OfflineLayer() {
  const tx = useTxt();
  const online = useOnline();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [need, setNeed] = useState(false);
  const [back, setBack] = useState(false);
  const [hidden, setHidden] = useState(() => { try { return sessionStorage.getItem('pdx_offline_banner') === '0'; } catch (e) { return false; } });
  const was = useRef(online);

  // "internet is back" notice (only after having been offline)
  useEffect(() => {
    if (online && !was.current) { setBack(true); setNeed(false); const t = setTimeout(() => setBack(false), 3500); was.current = online; return () => clearTimeout(t); }
    was.current = online;
    return undefined;
  }, [online]);

  // "this file needs internet": from needsNetwork(), and from any outside link clicked while offline
  useEffect(() => {
    const onNeed = () => setNeed(true);
    const onClick = (e) => {
      if (online) return;
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      let u; try { u = new URL(a.href, location.href); } catch (err) { return; }
      if (u.origin !== location.origin && /^https?:$/.test(u.protocol)) { e.preventDefault(); e.stopPropagation(); setNeed(true); }
    };
    window.addEventListener('pd:needs-net', onNeed);
    document.addEventListener('click', onClick, true);
    return () => { window.removeEventListener('pd:needs-net', onNeed); document.removeEventListener('click', onClick, true); };
  }, [online]);

  const closeBanner = () => { setHidden(true); try { sessionStorage.setItem('pdx_offline_banner', '0'); } catch (e) { /* storage may be blocked */ } };
  const showBanner = !online && !hidden && pathname !== '/';

  return (
    <>
      {/* 2026-12-17: the banner, the window and the notice take the theme's colours (pd-offx-* in index.css) */}
      {showBanner && (
        <div className="pd-over pd-offx-banner" role="status">
          <span><WifiOff size={15} aria-hidden="true" />{tx.banner}</span>
          <button type="button" aria-label={tx.close} onClick={closeBanner}><X size={16} aria-hidden="true" /></button>
        </div>
      )}
      {need && !online && (
        <div className="pd-over pd-offx-dim" onClick={() => setNeed(false)}>
          <div role="dialog" aria-modal="true" className="pd-offx-dlg" onClick={(e) => e.stopPropagation()}>
            <span className="pd-offx-dlg-ic" aria-hidden="true"><FileText size={34} /></span>
            <h3>{tx.needTitle}</h3>
            <p>{tx.needText}</p>
            <button type="button" className="pd-offx-pri" onClick={() => { setNeed(false); navigate('/challenges'); }}>{tx.needPlay}</button>
            <button type="button" className="pd-offx-sec" onClick={() => setNeed(false)}>{tx.ok}</button>
          </div>
        </div>
      )}
      {back && (
        <div className="pd-over pd-offx-back" role="status"><Check size={16} aria-hidden="true" />{tx.back}</div>
      )}
    </>
  );
}

// no internet: the home page shows only what works offline (games); the normal page comes back by itself
const HomeRoute = () => (useOnline() ? <HomePage /> : <OfflineHome />);
// a share link (pharmaduck.com/year4.sem1.pathophysiology) opens that place on the home page
const ShareLink = () => { const { share } = useParams(); return <Navigate to={isSlugPath(share) ? `/?p=${share}` : '/'} replace />; };

// low power (src/lib/power.js): framer-motion skips its movement and only fades
const PowerMotion = ({ children }) => {
  const low = React.useSyncExternalStore(subscribeLowPower, isLowPower, () => false);
  return <LazyMotion features={loadMotion}><MotionConfig reducedMotion={low ? 'always' : 'never'}>{children}</MotionConfig></LazyMotion>;
};

function App() {
  useFluentEmoji();
  // leaderboard: this device sends its game progress (src/lib/leaderboard.js)
  useEffect(() => { startLeaderboardSync(); startMembersSync(); }, []);
  // «صفحة من برّا»: the reminders a page set for this student (lib/xpDoors.js), due while the site is open
  useEffect(() => watchReminders((r) => toast(r.text, { description: r.title || undefined, duration: 8000 })), []);
  /* Toasts leave on time (2026-12-08, owner: «تمام، الإشعارات شغّالة» stayed too long). Sonner pauses a toast while a
     finger/mouse is on it (a phone tap leaves it "hovered" until the next tap elsewhere) and while the app is in the
     background. This checks the clock each second and dismisses any toast that has been up 1.5 s past its time. */
  useEffect(() => {
    const born = new Map();
    const id = setInterval(() => {
      const now = Date.now(), live = toast.getToasts ? toast.getToasts() : [];
      const ids = new Set();
      live.forEach((x) => {
        ids.add(x.id);
        if (!born.has(x.id)) born.set(x.id, now);
        const d = x.duration ?? 4000;
        if (d !== Infinity && x.type !== 'loading' && now - born.get(x.id) > d + 1500) toast.dismiss(x.id);
      });
      born.forEach((_, k) => { if (!ids.has(k)) born.delete(k); });
    }, 1000);
    return () => clearInterval(id);
  }, []);
  // (2026-11-26) the Horizons edit-mode check that ran every 0.5 s is gone: the site left Horizons

  return (
    <LanguageProvider>
      <PowerMotion>
      <Router>
        <Hold>
        <ScrollToTop />
        <div className="min-h-[100dvh] flex flex-col">
          <PdAmbient />
          <Header />
          <DevLayer QuestionFix={QuestionFix} />
          <FixesSync />
          <DomPatcher />
          <NewYear />
          <AttachedGames />
          {SHOW_DUCK && <Suspense fallback={null}><DuckAsk /></Suspense>}
          <Toaster 
            position="bottom-center"
            toastOptions={{
              style: {
                background: 'hsl(var(--card))',
                color: 'hsl(var(--card-foreground))',
                border: '1px solid hsl(var(--border))',
              },
            }}
          />
          <RailLane />
          <OfflineLayer />
          <FavoritesPanel />
          <NewFilesPanel />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomeRoute />} />
              <Route path="/dashboard" element={<Suspense fallback={<PageLoading />}><DashboardPage /></Suspense>} />
              <Route path="/fun" element={<Suspense fallback={<PageLoading />}><FunPage /></Suspense>} />
              <Route path="/challenge" element={<ChallengePage />} />
              <Route path="/challenges" element={<ChallengesPage />} />
              <Route path="/anatomy" element={<AnatomyPage />} />
              <Route path="/botany" element={<BotanyPage />} />
              <Route path="/research" element={<ResearchPage />} />
              <Route path="/micro" element={<MicroPage />} />
              <Route path="/pathology" element={<PathoPage />} />
              <Route path="/pharmaceutics" element={SHOW_CEU ? <CeuticsHub /> : <Navigate to="/challenges" replace />} />
              <Route path="/pharmaceutics/1" element={SHOW_CEU ? <CeuticsPage part={1} /> : <Navigate to="/challenges" replace />} />
              <Route path="/pharmaceutics/2" element={SHOW_CEU ? <CeuticsPage part={2} /> : <Navigate to="/challenges" replace />} />
              <Route path="/pharmaceutics/3" element={SHOW_CEU ? <CeuticsPage part={3} /> : <Navigate to="/challenges" replace />} />
              {SHOW_PHYS && <Route path="/pathophys" element={<PhysPage />} />}
              {SHOW_GEN && <Route path="/genetics" element={<GenPage />} />}
              {SHOW_RX && <Route path="/pharmacotherapy" element={<RxPage />} />}
              {SHOW_TOX && <Route path="/toxicology" element={<ToxPage />} />}
              <Route path="/ecg" element={<FlagGate name="ecg" dflt={SHOW_ECG} to="/challenges"><EcgPage /></FlagGate>} />
              {SHOW_DD && <Route path="/drug-design" element={<DdPage />} />}
              {SHOW_BIO && <Route path="/biochem" element={<BiochemHub />} />}
              {SHOW_BIO && <Route path="/biochem/1" element={<BiochemPage part={1} />} />}
              {SHOW_BIO && <Route path="/biochem/2" element={<BiochemPage part={2} />} />}
              <Route path="/medchem" element={SHOW_MED ? <MedchemHub /> : <Navigate to="/challenges" replace />} />
              <Route path="/medchem/1" element={SHOW_MED ? <MedchemPage /> : <Navigate to="/challenges" replace />} />
              <Route path="/medchem/2" element={SHOW_MED ? <Medchem2Page /> : <Navigate to="/challenges" replace />} />
              <Route path="/medchem/3" element={SHOW_MED ? <Medchem3Page /> : <Navigate to="/challenges" replace />} />
              <Route path="/organic" element={<OrganicHub />} />
              <Route path="/organic/1" element={<OrganicPage />} />
              <Route path="/organic/2" element={<Organic2Page />} />
              <Route path="/organic/iupac" element={SHOW_ORG3 ? <Organic3Page /> : <Navigate to="/organic" replace />} />
              <Route path="/organic/3" element={<Navigate to={SHOW_ORG3 ? '/organic/iupac' : '/organic'} replace />} />
              <Route path="/games" element={<GamesPage />} />
              <Route path="/drugs" element={<DrugsToHome />} />
              <Route path="/leaderboard" element={<Suspense fallback={<PageLoading />}><LeaderboardPage /></Suspense>} />
              <Route path="/dev" element={<Suspense fallback={<PageLoading />}><DevPage /></Suspense>} />
              {/* «ابني تحدي» was removed on the owner's request (2026-12-14); challenges now come from «صانع الألعاب» (uploaded) */}
              <Route path="/dev/build" element={<Navigate to="/dev/games" replace />} />
              <Route path="/dev/games" element={<Suspense fallback={<PageLoading />}><GameMakerPage /></Suspense>} />
              {/* (owner, 2026-12-14) uploading a whole challenge, or a game into a challenge, each on its own page */}
              <Route path="/dev/upload/page" element={<Suspense fallback={<PageLoading />}><XPageUploadPage /></Suspense>} />
              <Route path="/dev/upload/challenge" element={<Suspense fallback={<PageLoading />}><ChalUploadPage /></Suspense>} />
              <Route path="/dev/extract" element={<Suspense fallback={<PageLoading />}><ExtractPage /></Suspense>} />
              <Route path="/pdf-search" element={<Suspense fallback={<PageLoading />}><PdfSearchPage /></Suspense>} />
              <Route path="/dev/upload/game" element={<Suspense fallback={<PageLoading />}><GameMakerPage key="xg" mode="xg" /></Suspense>} />
              {import.meta.env.VITE_TEST_SITE && <Route path="/ge-demo/:engine" element={<GameDemo />} />}
              {import.meta.env.VITE_TEST_SITE && <Route path="/clip-demo/:id" element={<ClipDemo />} />}
              <Route path="/dev/codes" element={<Suspense fallback={<PageLoading />}><DevCodesPage /></Suspense>} />
              {SHOW_DUCK && <Route path="/dev/quack" element={<Suspense fallback={<PageLoading />}><QuackToolsPage /></Suspense>} />}
              <Route path="/dev/megaduck" element={<Suspense fallback={<PageLoading />}><MegaStatsPage /></Suspense>} />
              <Route path="/c/:slug" element={<CustomChallengePage />} />
              <Route path="/members" element={<FlagGate name="members" dflt={SHOW_MEMBERS} to="/"><Suspense fallback={<PageLoading />}><MembersPage /></Suspense></FlagGate>} />
              <Route path="/grad-project" element={<FlagGate name="grad" dflt={SHOW_GUIDE} to="/"><Suspense fallback={<PageLoading />}><ReviewGuidePage /></Suspense></FlagGate>} />
              <Route path="/account" element={<Suspense fallback={<PageLoading />}><AccountPage /></Suspense>} />
              <Route path="/admin" element={<Suspense fallback={<PageLoading />}><AdminPage /></Suspense>} />
              {/* «دليل الحامل» lives in the drug guide now (2026-11-28); the old address opens that tab */}
              <Route path="/pregnancy-safe" element={<Navigate to="/?tab=drugs&guide=preg" replace />} />
              <Route path="/drug-of-the-day" element={<MiniGamePage id="dod" />} />
              <Route path="/daily-drug" element={<FlagGate name="daily" dflt={SHOW_DAILY_DRUG} to="/"><Suspense fallback={<PageLoading />}><DailyDrugPage /></Suspense></FlagGate>} />
              <Route path="/interaction-or-safe" element={<MiniGamePage id="ddi" />} />
              <Route path="/busy-pharmacy" element={<MiniGamePage id="rush" />} />
              {SHOW_DUCK && <Route path="/ask-duck" element={null} />}
              <Route path="/pill-journey" element={<FlagGate name="trip" dflt={SHOW_TRIP} to="/games"><MiniGamePage id="trip" /></FlagGate>} />
              <Route path="/duck-hospital" element={<FlagGate name="hosp" dflt={SHOW_HOSP} to="/games"><MiniGamePage id="hospital" /></FlagGate>} />
              <Route path="/:share" element={<ShareLink />} />
              
              <Route path="/mega-duck/*" element={
                <Suspense fallback={
                  <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
                    <DuckSteps label="جاري التحميل" />
                  </div>
                }>
                  <MegaDuckPharmaPage />
                </Suspense>
              } />
            </Routes>
          </main>
          {SHOW_DUCK && <QuackStage loading={<PageLoading />} />}
          <Footer />
        </div>
        </Hold>
      </Router>
      </PowerMotion>
    </LanguageProvider>
  );
}

export default App;