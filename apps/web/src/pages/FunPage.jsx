import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { m as motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { Backpack, Crown, Mail, Trophy, AlertTriangle, CheckCircle, XCircle, MonitorPlay, X } from 'lucide-react';
import { toast } from 'sonner';
import { inventoryService, TEXT_DATABASE, DIFFICULTY_TRANSLATION, getCollectionStats, ACHIEVEMENTS_DB } from '@/services/inventoryService.js';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import { useChickState } from '@/hooks/useChickState.js';
import { useUserProgress } from '@/hooks/useUserProgress.js';
import { GameStateProvider, useGameState } from '@/context/GameStateContext.jsx';
import { getRandomAppearanceEffect } from '@/utils/game/DuckAppearanceEffects.js';
import { getRandomDisappearanceEffect } from '@/utils/game/DuckDisappearanceEffects.js';
import AnimatedDuck from '@/components/AnimatedDuck.jsx';
import { useGameMode } from '@/lib/power.js';
import { megaIdForText } from '@/lib/megaTextUnlocks.js';
import AnimatedChick from '@/components/AnimatedChick.jsx';
import InventorySidebar from '@/components/InventorySidebar.jsx';
import TutorialButton from '@/components/TutorialButton.jsx';
import InventoryStats from '@/components/InventoryStats.jsx';
import AchievementUnlockedCard from '@/components/AchievementUnlockedCard.jsx';
import DamageTextEffect from '@/components/DamageTextEffect.jsx';
import EditableText from '@/components/EditableText.jsx';
import { redeemSharedCode } from '@/lib/sharedCodes.js';
import { redeemDevCode, ERR_TEXT as DEV_CODE_ERR } from '@/lib/devCodes.js';
import { useTweaks } from '@/lib/tweaks.js';
const LazyTermsModal = React.lazy(() => import('@/components/TermsModal.jsx'));
const LazyCertificateModal = React.lazy(() => import('@/components/CertificateModal.jsx'));
const LazyAchievementsModal = React.lazy(() => import('@/components/AchievementsModal.jsx'));
const MemoInventoryStats = React.memo(InventoryStats);
const MemoTutorialButton = React.memo(TutorialButton);
const MemoAchievementUnlockedCard = React.memo(AchievementUnlockedCard);
const MemoInventorySidebar = React.memo(InventorySidebar);
// every standard text owned at least once and the «الصيدلي الجامد» certificate collected
const isCollectionComplete = () => {
  const s = getCollectionStats(inventoryService.getOwnedTexts());
  return s.cert && s.allStandard;
};
/* a developer's code (lib/devCodes.js, made on /dev/codes): do what it says, here in «أن تكون صيدلياً» */
function applyFunActs(acts) {
  for (const a of acts || []) {
    const n = Math.max(0, Math.min(1e9, Math.floor(Number(a.n) || 0)));
    if (a.t === 'clicks' && n) inventoryService.addTotalClicks(n);
    else if (a.t === 'text' && a.id) {
      const r = inventoryService.getAchievementStats(String(a.id)).rarity;
      if (inventoryService.canAcquireText(String(a.id))) inventoryService.addOwnedText(String(a.id), r);
    } else if (a.t === 'randtext') {
      for (let i = 0; i < Math.min(n, 100); i++) { const x = inventoryService.getRandomText(); if (!x) break; inventoryService.addOwnedText(x.text, x.rarity); }
    } else if (a.t === 'alltexts') inventoryService.grantAllTexts();
    else if (a.t === 'ach') {
      const ach = ACHIEVEMENTS_DB.find((x) => x.id === a.id);
      if (ach) inventoryService.trackAction(ach.type, Math.max(ach.target, Number(inventoryService.getTrackedStats()[ach.type]) || 0), true);
    } else if (a.t === 'allach') inventoryService.grantAllAchievements();
  }
}
const getRandomTextEffect = () => {
  const colorClasses = ['text-gold-glow', 'text-green-glow', 'text-blue-glow', 'text-pink-glow'];
  const animations = ['animate-custom-bounce', 'animate-custom-pulse', 'animate-custom-shimmer'];
  const emojis = ['✨', '⭐', '💫', '🌟'];
  const messages = ['AMAZING!', 'GREAT!', 'AWESOME!', 'EXCELLENT!', 'FANTASTIC!'];
  const showMessage = Math.random() < 0.18;
  const showEmoji = Math.random() < 0.12;
  return {
    colorClass: colorClasses[Math.floor(Math.random() * colorClasses.length)],
    animationClass: animations[Math.floor(Math.random() * animations.length)],
    emoji: showEmoji ? emojis[Math.floor(Math.random() * emojis.length)] : null,
    message: showMessage ? messages[Math.floor(Math.random() * messages.length)] : null,
    damageMultiplier: 1.0 + Math.random() * 0.2
  };
};
const FunPageContent = React.memo(() => {
  const navigate = useNavigate();
  useTweaks();   // the developers' new texts (lib/devCodes.js) join the game: draw again when they change
  const {
    t
  } = useLanguage();
  const [chickVisible, setChickVisible] = useChickState();
  const {
    resetProgress
  } = useUserProgress();
  const {
    gameState,
    isLoading: isGameLoading,
    saveProgress
  } = useGameState();
  const respawnTimeoutRef = useRef(null);
  const deathAnimationTimeoutRef = useRef(null);
  const [showTerms, setShowTerms] = useState(true);
  const [maxHealth, setMaxHealth] = useState(120);
  const [currentHealth, setCurrentHealth] = useState(120);
  const [totalClicks, setTotalClicks] = useState(0);
  const [hitsThisRound, setHitsThisRound] = useState(0);
  const [ownedTexts, setOwnedTexts] = useState([]);
  const [acquiredText, setAcquiredText] = useState(null);
  const [showAcquiredText, setShowAcquiredText] = useState(false);
  const [particles, setParticles] = useState([]);
  const [isDying, setIsDying] = useState(false);
  const [deathEffect, setDeathEffect] = useState(null);
  const [appearanceEffect, setAppearanceEffect] = useState(() => getRandomAppearanceEffect());
  const [isDead, setIsDead] = useState(false);
  const [isRespawning, setIsRespawning] = useState(false);
  const [respawnCount, setRespawnCount] = useState(0);
  const [wornText, setWornText] = useState(() => {
    try {
      return localStorage.getItem('wornText') || null;
    } catch {
      return null;
    }
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [targetCategory, setTargetCategory] = useState(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [showResetTexts, setShowResetTexts] = useState(false); // all texts collected: offer to start the texts over
  const askedResetTextsRef = useRef(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [secretCode, setSecretCode] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [wordSequence, setWordSequence] = useState([]);
  const [megaDuckSequence, setMegaDuckSequence] = useState([]);
  const [showTrashBin, setShowTrashBin] = useState(false);
  const [explosionPos, setExplosionPos] = useState(null);
  const [showMegaDuckButton, setShowMegaDuckButton] = useState(false);
  const [showMegaDuckModal, setShowMegaDuckModal] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);
  const trashBinRef = useRef(null);
  const trashBinInnerRef = useRef(null);
  const {
    scrollYProgress
  } = useScroll();
  const backgroundPosition = useTransform(scrollYProgress, [0, 1], ['0% 0%', '0% 100%']);
  const pageTitle = t('fun.title') || 'Fun';
  const tutorialCards = useMemo(() => [{
    gif: 'https://horizons-cdn.hostinger.com/3fdb4dc5-213f-41ab-aa79-16e2a087466c/93cd71621dd5936d27789689b1d7037b.gif',
    text: t('tutorial.funPage.card1')
  }, {
    gif: 'https://horizons-cdn.hostinger.com/3fdb4dc5-213f-41ab-aa79-16e2a087466c/4eaa3cb9cfe90e1c76adcecd7120a464.gif',
    text: t('tutorial.funPage.card2')
  }], [t]);
  const collection = useMemo(() => getCollectionStats(ownedTexts), [ownedTexts]);   // only texts in the list, each once
  const hasImpossibleText = collection.cert;
  const hasDearStudentAchievement = useMemo(() => inventoryService.getUnlockedAchievements().includes('dear_student'), [showMegaDuckModal]);
  useEffect(() => {
    if (collection.allStandard && !hasImpossibleText && !showCertificate) {
      setShowCertificate(true);
    }
  }, [collection.allStandard, hasImpossibleText, showCertificate]);
  const handleCollectCertificate = useCallback(() => {
    const newOwned = inventoryService.addOwnedText('الصيدلي الجامد', 'Impossible');
    setOwnedTexts(newOwned);
    setShowCertificate(false);
    toast.success('تم استلام الشهادة بنجاح!');
  }, []);
  const handleResetTexts = useCallback(() => {
    const kept = inventoryService.resetTexts();
    setOwnedTexts(kept);
    if (!kept.some(x => x.text === localStorage.getItem('wornText'))) setWornText(null);
    setShowAcquiredText(false);
    setShowResetTexts(false);
    toast.success('بدأت من جديد! نصوصك اتصفّرت، وإنجازاتك وشهاداتك وعدد النقرات محفوظة');
  }, []);
  const calculateMaxHp = useCallback(stats => {
    return (stats.rarityScore * 10 + 50) * 2;
  }, []);
  useEffect(() => {
    inventoryService.checkDailyReset();
    setTotalClicks(inventoryService.getTotalClicks());
    setOwnedTexts(inventoryService.getOwnedTexts());
    return () => {
      if (respawnTimeoutRef.current) clearTimeout(respawnTimeoutRef.current);
      if (deathAnimationTimeoutRef.current) clearTimeout(deathAnimationTimeoutRef.current);
    };
  }, []);
  useEffect(() => {
    const stats = wornText ? inventoryService.getAchievementStats(wornText) : {
      rarityScore: 1,
      difficultyScore: 1
    };
    const newMaxHp = calculateMaxHp(stats);
    setMaxHealth(newMaxHp);
    setCurrentHealth(newMaxHp);
    setIsDead(false);
    setIsDying(false);
    setDeathEffect(null);
    setHitsThisRound(0);
    setShowAcquiredText(false);
    if (respawnTimeoutRef.current) clearTimeout(respawnTimeoutRef.current);
    if (deathAnimationTimeoutRef.current) clearTimeout(deathAnimationTimeoutRef.current);
    try {
      if (wornText) {
        localStorage.setItem('wornText', wornText);
      } else {
        localStorage.removeItem('wornText');
      }
      window.dispatchEvent(new Event('pd:worn'));   // the chick shows the worn text (it no longer checks every second)
    } catch (e) {
      console.error("Failed to save worn text", e);
    }
  }, [wornText, calculateMaxHp]);
  const handleCollision = useCallback(rect => {
    setShowTrashBin(false);
    setChickVisible(false);
    setExplosionPos({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    });
    setShowCodeInput(true);
    saveProgress(prev => ({
      system_override_opens_count: (prev.system_override_opens_count || 0) + 1
    }));
    inventoryService.trackAction('system_override_opens', 1);
    setTimeout(() => setExplosionPos(null), 1000);
  }, [setChickVisible, saveProgress]);
  useEffect(() => {
    if (!showTrashBin) return;
    let frameId;
    const checkCollision = () => {
      if (trashBinRef.current) {
        const chickEl = document.getElementById('animated-chick');
        if (chickEl) {
          const binRect = trashBinRef.current.getBoundingClientRect();
          const chickRect = chickEl.getBoundingClientRect();
          const chickCenterX = chickRect.left + chickRect.width / 2;
          const chickCenterY = chickRect.top + chickRect.height / 2;
          const binCenterX = binRect.left + binRect.width / 2;
          const binCenterY = binRect.top + binRect.height / 2;
          const dx = chickCenterX - binCenterX;
          const dy = chickCenterY - binCenterY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx) * (180 / Math.PI);
          if (trashBinInnerRef.current) {
            trashBinInnerRef.current.style.transform = `rotate(${angle + 90}deg)`;
          }
          if (distance < 80) {
            handleCollision(binRect);
            return;
          }
        }
      }
      frameId = requestAnimationFrame(checkCollision);
    };
    frameId = requestAnimationFrame(checkCollision);
    return () => cancelAnimationFrame(frameId);
  }, [showTrashBin, handleCollision]);
  const handleAgreeTerms = useCallback(() => setShowTerms(false), []);
  const handleDeclineTerms = useCallback(() => navigate(-1), [navigate]);
  const removeParticle = useCallback(id => {
    setParticles(prev => prev.filter(p => p.id !== id));
  }, []);
  const handleResetGame = useCallback(async () => {
    if (!window.confirm('هل أنت متأكد من رغبتك في إعادة ضبط التقدم؟ سيتم حذف جميع البيانات.')) {
      return;
    }
    if (respawnTimeoutRef.current) clearTimeout(respawnTimeoutRef.current);
    if (deathAnimationTimeoutRef.current) clearTimeout(deathAnimationTimeoutRef.current);
    await resetProgress();
    setTotalClicks(0);
    setRespawnCount(0);
    setHitsThisRound(0);
    setIsDead(false);
    setIsDying(false);
    setDeathEffect(null);
    setIsRespawning(false);
    setShowAcquiredText(false);
    setOwnedTexts([]);
    setWornText(null);
    setShowCodeInput(false);
    setShowMegaDuckButton(false);
    setMegaDuckSequence([]);
    const stats = {
      rarityScore: 1,
      difficultyScore: 1
    };
    const newMaxHp = calculateMaxHp(stats);
    setMaxHealth(newMaxHp);
    setCurrentHealth(newMaxHp);
    setAppearanceEffect(getRandomAppearanceEffect());
    toast.success('تم إعادة ضبط التقدم بنجاح');
  }, [calculateMaxHp, resetProgress]);
  const triggerTrashBin = useCallback(() => {
    if (!showTrashBin && !showCodeInput) {
      setShowTrashBin(true);
      toast.success('🗑️ A mysterious trash bin appeared!', {
        duration: 3000
      });
      setTimeout(() => setShowTrashBin(false), 10000);
    }
  }, [showTrashBin, showCodeInput]);
  const handleWordClick = useCallback((e, word) => {
    const colors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6'];
    e.currentTarget.style.color = colors[Math.floor(Math.random() * colors.length)];
    setTimeout(() => {
      if (e.target) e.target.style.color = '';
    }, 300);
    saveProgress(prev => ({
      button_clicks_count: (prev.button_clicks_count || 0) + 1
    }));
    inventoryService.trackAction('button_clicks', 1);
    const w = word.replace(/[.,]/g, '').trim().toLowerCase();
    setMegaDuckSequence(prev => {
      const nextSeq = [...prev, w].slice(-5);
      if (nextSeq.join(',') === ['تكون', 'تكون', 'هو', 'هو', 'تكون'].join(',')) {
        setShowMegaDuckButton(prevBtn => {
          if (!prevBtn) {
            toast.success('تم فتح زر البطة العملاقة!');
            saveProgress(state => ({
              mega_duck_opens_count: (state.mega_duck_opens_count || 0) + 1
            }));
            inventoryService.trackAction('mega_duck_opens', 1);
          }
          return true;
        });
        return [];
      }
      return nextSeq;
    });
    let mappedWord = w;
    if (w.includes('صيدلي') || w.includes('pharmacist')) mappedWord = 'pharmacist';
    if (w === 'ان' || w === 'أن' || w === 'is' || w === 'to') mappedWord = 'is';
    setWordSequence(prev => {
      const nextSeq = [...prev, mappedWord].slice(-5);
      if (nextSeq.join(',') === ['pharmacist', 'pharmacist', 'is', 'pharmacist', 'pharmacist'].join(',')) {
        triggerTrashBin();
        return [];
      }
      return nextSeq;
    });
  }, [triggerTrashBin, saveProgress]);
  const handleCodeSubmit = useCallback(e => {
    e.preventDefault();
    const code = secretCode.trim().toUpperCase();
    if (inventoryService.isCodeActivated(code)) {
      toast.error('تم تفعيل هذا الكود مسبقاً');
      setSecretCode('');
      return;
    }
    if (code === 'PAPERPLANE') {
      inventoryService.trackAction('summaries_icon_clicks', 1000, true);
      inventoryService.activateCode(code);
      toast.success(t('fun.codeAccepted') || 'تم تفعيل الكود بنجاح!');
    } else if (code === 'GIMMEALL 1') {
      const newOwned = inventoryService.grantAllTexts();
      setOwnedTexts(newOwned);
      inventoryService.activateCode(code);
      toast.success('تم فتح جميع النصوص بنجاح!');
    } else if (code === 'SCRAPE DOON 2') {
      inventoryService.grantAllAchievements();
      inventoryService.activateCode(code);
      toast.success('تم فتح جميع الإنجازات بنجاح!');
    } else if (code === 'I JUST WANT TO PLAY MAN') {
      inventoryService.addOwnedText('used ai in exam', 'Impossible');
      inventoryService.addOwnedText('عليك تسديد ( 90 ) دينار', 'Uncommon');
      setOwnedTexts(inventoryService.getOwnedTexts());
      inventoryService.activateCode(code);
      toast.success('تم منح النصين بنجاح!');
    } else if (code === 'ABFEVLIVD77') {
      // Unlocks ONLY 'بيست تيكنيشن ايفير ليفد' achievement
      inventoryService.trackAction('summaries_icon_clicks', 1000, true);
      inventoryService.activateCode(code);
      toast.success(t('fun.codeAccepted') || 'تم تفعيل الكود بنجاح!');
    } else if (code === 'SHRTNMR77') {
      // Unlocks ONLY 'متنمر' achievement
      inventoryService.trackAction('chick_catch', 60, true);
      inventoryService.activateCode(code);
      toast.success(t('fun.codeAccepted') || 'تم تفعيل الكود بنجاح!');
    } else if (code) {
      // not a code of this game: maybe a one-time code for everybody (the first device to send it takes it)
      setSecretCode('');
      const wait = toast.loading('بتأكد من الكود…');
      redeemSharedCode(code).then((res) => {
        toast.dismiss(wait);
        if (res.clicks) {
          setTotalClicks(inventoryService.addTotalClicks(res.clicks));
          inventoryService.activateCode(code);
          toast.success(`🎉 مبروك! إنت أول واحد — أخدت ${res.clicks.toLocaleString('en-US')} نقرة`);
        } else if (res.error === 'used' || res.error === 'mine') {
          toast.error(res.error === 'mine' ? 'تم تفعيل هذا الكود مسبقاً' : 'الكود مستخدم — سبقك حدا وأخده 😅');
        } else if (res.error === 'net') {
          toast.error('ما قدرت أتأكد من الكود — تأكد من النت وجرّب كمان مرة');
        } else {
          // not a one-time code either: maybe one a developer made (/dev/codes)
          const wait2 = toast.loading('بتأكد من الكود…');
          redeemDevCode(code, 'fun').then((d) => {
            toast.dismiss(wait2);
            if (d.acts) {
              applyFunActs(d.acts);
              setOwnedTexts(inventoryService.getOwnedTexts());
              setTotalClicks(inventoryService.getTotalClicks());
              if (!d.dev) inventoryService.activateCode(code);
              toast.success((d.msg || t('fun.codeAccepted') || 'تم تفعيل الكود بنجاح!') + (d.dev ? ' (تجربة مطوّر: ما انحسب)' : ''));
            } else toast.error(DEV_CODE_ERR[d.error] || t('fun.invalidCode') || 'كود غير صحيح');
          });
        }
      });
      return;
    } else {
      toast.error(t('fun.invalidCode') || 'كود غير صحيح');
    }
    setSecretCode('');
  }, [secretCode, t]);
  const handleClick = useCallback(e => {
    if (isDead || isDying || showTerms || isRespawning) return;
    const newClicks = inventoryService.incrementTotalClicks();
    setTotalClicks(newClicks);
    setHitsThisRound(prev => prev + 1);
    const stats = wornText ? inventoryService.getAchievementStats(wornText) : {
      rarityScore: 1,
      difficultyScore: 1
    };
    const baseDamage = 15 + stats.rarityScore * 4 + stats.difficultyScore * 2;
    let finalDamage = baseDamage * 0.3;
    let effect = null;
    if (Math.random() < 0.4) {
      effect = getRandomTextEffect();
      finalDamage *= effect.damageMultiplier;
    }
    const isCrit = Math.random() < 0.15;
    if (isCrit) finalDamage *= 2;
    const newHp = Math.max(0, currentHealth - finalDamage);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2 + (Math.random() * 40 - 20);
    const y = rect.bottom - 20;
    const particleId = Date.now() + Math.random();
    setParticles(prev => [...prev, {
      id: particleId,
      x,
      y,
      damage: finalDamage.toFixed(1),
      isCrit,
      effect
    }]);
    setTimeout(() => removeParticle(particleId), 1500);
    setCurrentHealth(newHp);
    if (newHp <= 0.01) {
      setIsDying(true);
      setCurrentHealth(0);
      setDeathEffect(getRandomDisappearanceEffect());
      if (respawnTimeoutRef.current) clearTimeout(respawnTimeoutRef.current);
      if (deathAnimationTimeoutRef.current) clearTimeout(deathAnimationTimeoutRef.current);
      const result = inventoryService.getRandomText();
      if (result) {
        const {
          text,
          rarity
        } = result;
        if (inventoryService.canAcquireText(text)) {
          const newOwned = inventoryService.incrementTextCount(text, rarity);
          setOwnedTexts(newOwned);
          // Mega Duck link: the first copy of these texts opens the character / weapon of the same name there
          if (megaIdForText(text) && newOwned.filter(o => o.text === text).length === 1) {
            setTimeout(() => toast.success(`🦆 فتحت «${text}» بلعبة Mega Duck!`, { duration: 6000 }), 900);
          }
          setAcquiredText({
            text,
            rarity
          });
          setShowAcquiredText(true);
        } else {
          toast.error(t('fun.textAlreadyMaxed'));
        }
      } else {
        toast.success(t('fun.maxTextsReached'));
      }
      // start-over offer: once every standard text was collected at least once (certificate taken) or every text is at
      // its 5-copy cap. Shown only here, after a duck dies, while taps are ignored until the respawn (2026-11-26)
      if (!askedResetTextsRef.current && !showCertificate && (!result || isCollectionComplete())) {
        askedResetTextsRef.current = true; // ask once per visit; the inventory's reset stays available
        setTimeout(() => setShowResetTexts(true), 1600);
      }
      deathAnimationTimeoutRef.current = setTimeout(() => {
        setIsDying(false);
        setIsDead(true);
        setDeathEffect(null);
      }, 1500);
      respawnTimeoutRef.current = setTimeout(() => {
        const baseMaxHp = calculateMaxHp(stats);
        const variance = baseMaxHp * (Math.random() * 0.2 - 0.1);
        const nextHp = Math.round(baseMaxHp + variance);
        setMaxHealth(nextHp);
        setCurrentHealth(nextHp);
        setHitsThisRound(0);
        setIsDead(false);
        setShowAcquiredText(false);
        setRespawnCount(prev => prev + 1);
        setAppearanceEffect(getRandomAppearanceEffect());
        setIsRespawning(true);
        setTimeout(() => setIsRespawning(false), 600);
      }, 3500);
    }
  }, [isDead, isDying, showTerms, isRespawning, currentHealth, wornText, t, calculateMaxHp, removeParticle, showCertificate]);
  const healthPercentage = Math.max(0, Math.min(100, currentHealth / maxHealth * 100));
  return <>
      <Helmet>
        <title>{pageTitle}</title>
      </Helmet>

      <MemoAchievementUnlockedCard />

      {showResetTexts && <div className="fixed inset-0 z-[300] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl" role="dialog" aria-modal="true" aria-labelledby="rt-title">
        <div className="max-w-md w-full bg-card border border-border/50 rounded-3xl p-6 shadow-2xl text-center">
          <div className="text-5xl mb-3" aria-hidden="true">🏆</div>
          <h2 id="rt-title" className="text-xl md:text-2xl font-bold text-card-foreground mb-2">جمعت كل النصوص!</h2>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-5">تحب تصفّر النصوص وتبدأ من جديد؟ عدد النقرات ما رح يتأثر، وبتضل محتفظ بإنجازاتك وشهادتينك.</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={handleResetTexts} className="flex-1 py-3 rounded-xl font-bold bg-primary text-primary-foreground hover:opacity-90 transition-opacity">نعم، ابدأ من جديد</button>
            <button type="button" onClick={() => setShowResetTexts(false)} className="flex-1 py-3 rounded-xl font-bold bg-secondary text-secondary-foreground hover:opacity-90 transition-opacity">لا، خليني</button>
          </div>
        </div>
      </div>}
      <React.Suspense fallback={null}>
        <LazyTermsModal isOpen={showTerms} onAgree={handleAgreeTerms} onDecline={handleDeclineTerms} />
        <LazyCertificateModal isOpen={showCertificate} onClose={() => setShowCertificate(false)} onCollect={handleCollectCertificate} isCollected={hasImpossibleText} />
        <LazyAchievementsModal isOpen={showAchievements} onClose={() => setShowAchievements(false)} />
      </React.Suspense>

      <AnimatePresence>
        {showMegaDuckModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm contain-layout">
            <motion.div initial={{
          opacity: 0,
          scale: 0.95
        }} animate={{
          opacity: 1,
          scale: 1
        }} exit={{
          opacity: 0,
          scale: 0.95
        }} className="bg-card border border-border/50 rounded-3xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden gpu-accel">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/30">
                  <AlertTriangle className="text-red-500 w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  <EditableText contentKey="fun_mega_duck_req_title" defaultText="متطلبات البطة العملاقة" />
                </h3>
                <p className="text-muted-foreground text-sm">
                  <EditableText contentKey="fun_mega_duck_req_desc" defaultText="يجب استيفاء جميع الشروط لفتح البوابة السرية" />
                </p>
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl border border-border/50">
                  <span className="font-semibold text-foreground">
                    <EditableText contentKey="fun_pharmacy_cert" defaultText="شهادة الصيدلة" />
                  </span>
                  {hasImpossibleText ? <CheckCircle className="text-green-500 w-6 h-6" /> : <XCircle className="text-muted-foreground/50 w-6 h-6" />}
                </div>
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl border border-border/50">
                  <span className="font-semibold text-foreground">
                    <EditableText contentKey="fun_dear_student_ach" defaultText="إنجاز &quot;عزيزي الطالب&quot;" />
                  </span>
                  {hasDearStudentAchievement ? <CheckCircle className="text-green-500 w-6 h-6" /> : <XCircle className="text-muted-foreground/50 w-6 h-6" />}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <AnimatePresence>
                  {hasImpossibleText && hasDearStudentAchievement && <motion.button initial={{
                opacity: 0,
                height: 0
              }} animate={{
                opacity: 1,
                height: 'auto'
              }} onClick={() => {
                if (isGameLoading) {
                  toast.error('جاري تحميل بيانات اللعبة...');
                  return;
                }
                if (!gameState || !gameState.selected_character) {
                  toast.error('اللعبة غير متاحة حالياً');
                  return;
                }
                navigate('/mega-duck');
              }} className="w-full py-3.5 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-transform active:scale-95 shadow-lg shadow-primary/20 gpu-accel">
                      <EditableText contentKey="fun_find_job_btn" defaultText="ابحث عن عمل" />
                    </motion.button>}
                </AnimatePresence>
                <button onClick={() => setShowMegaDuckModal(false)} className="w-full py-3.5 bg-secondary text-secondary-foreground font-semibold rounded-xl hover:bg-secondary/80 transition-colors">
                  <EditableText contentKey="fun_close_btn" defaultText="إغلاق" />
                </button>
              </div>
            </motion.div>
          </div>}
      </AnimatePresence>

      <MemoInventorySidebar isOpen={isSidebarOpen} onClose={() => {
      setIsSidebarOpen(false);
      setTargetCategory(null);
    }} ownedTexts={ownedTexts} wornText={wornText} onSelectText={setWornText} onResetGame={handleResetGame} targetCategory={targetCategory} onViewCertificate={() => setShowCertificate(true)} onOpenAchievements={() => setShowAchievements(true)} />

      <motion.div className="fixed inset-0 z-[-1] opacity-60 pointer-events-none" style={{
      backgroundPosition,
      backgroundImage: 'linear-gradient(180deg, #1a1a1a 0%, #4a3500 25%, #1a1a1a 50%, #2a1f00 75%, #1a1a1a 100%)',
      backgroundSize: '100% 400%'
    }} />

      <AnimatePresence>
        {showTrashBin && <motion.div ref={trashBinRef} initial={{
        opacity: 0,
        x: -50
      }} animate={{
        opacity: 1,
        x: 0,
        y: [0, -15, 0]
      }} exit={{
        opacity: 0,
        scale: 0
      }} transition={{
        y: {
          repeat: Infinity,
          duration: 2,
          ease: "easeInOut"
        }
      }} className="fixed left-4 md:left-12 top-1/2 -translate-y-1/2 z-50 text-5xl md:text-7xl pointer-events-none drop-shadow-2xl gpu-accel">
            <div ref={trashBinInnerRef} className="transition-transform duration-75 origin-center">🗑️</div>
          </motion.div>}
      </AnimatePresence>

      <AnimatePresence>
        {explosionPos && <motion.div initial={{
        scale: 0.5,
        opacity: 1
      }} animate={{
        scale: 4,
        opacity: 0
      }} exit={{
        opacity: 0
      }} transition={{
        duration: 0.6,
        ease: "easeOut"
      }} className="fixed z-[9999] pointer-events-none text-7xl md:text-9xl origin-center gpu-accel" style={{
        left: explosionPos.x - 50,
        top: explosionPos.y - 50
      }}>
            💥
          </motion.div>}
      </AnimatePresence>

      <div className="min-h-[100vh] flex flex-col items-center pt-24 md:pt-32 pb-20 px-4 relative overflow-hidden select-none" onCopy={e => e.preventDefault()} onContextMenu={e => e.preventDefault()} style={{
      WebkitUserSelect: 'none',
      userSelect: 'none'
    }}>
        <div className="pd-fun-tools absolute top-20 md:top-24 right-4 md:right-8 z-40 flex flex-col items-end gap-3">
          <motion.button initial={{
          opacity: 0,
          y: -20
        }} animate={{
          opacity: 1,
          y: 0
        }} onClick={() => setIsSidebarOpen(true)} title={t('fun.inventory') || 'Inventory'} className="flex items-center justify-center w-11 h-11 bg-card/80 backdrop-blur-md border border-primary/30 rounded-full text-primary hover:bg-primary/10 hover:scale-105 transition-all shadow-lg shadow-primary/10 gpu-accel">
            <Backpack size={20} />
            <span className="sr-only">
              <EditableText contentKey="fun_inventory_btn" defaultText={t('fun.inventory') || 'Inventory'} />
            </span>
          </motion.button>

          <motion.button initial={{
          opacity: 0,
          y: -20
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: 0.05
        }} onClick={() => setShowAchievements(true)} title="الإنجازات" className="flex items-center justify-center w-11 h-11 bg-card/80 backdrop-blur-md border border-yellow-500/30 rounded-full text-yellow-500 hover:bg-yellow-500/10 hover:scale-105 transition-all shadow-lg shadow-yellow-500/10 gpu-accel">
            <Trophy size={20} />
            <span className="sr-only">
              <EditableText contentKey="fun_achievements_btn" defaultText="الإنجازات" />
            </span>
          </motion.button>

          <AnimatePresence>
            {showMegaDuckButton && <motion.button initial={{
            opacity: 0,
            x: 20
          }} animate={{
            opacity: 1,
            x: 0
          }} exit={{
            opacity: 0,
            x: 20
          }} onClick={() => setShowMegaDuckModal(true)} title="Mega Duck" className="flex items-center justify-center w-11 h-11 bg-red-500/90 backdrop-blur-md border border-red-500/50 rounded-full text-white hover:bg-red-500 hover:scale-105 transition-all shadow-lg shadow-red-500/20 gpu-accel">
                <AlertTriangle size={20} />
                <span className="sr-only">
                  <EditableText contentKey="fun_mega_duck_btn" defaultText="Mega Duck" />
                </span>
              </motion.button>}
          </AnimatePresence>
          
          <motion.div initial={{
          opacity: 0,
          y: -20
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: 0.1
        }} className="flex items-center gap-2 gpu-accel">
            <motion.button initial={{
            opacity: 0,
            x: 20
          }} animate={{
            opacity: 1,
            x: 0
          }} onClick={() => setShowEmbed(true)} className="flex items-center justify-center w-11 h-11 bg-card/80 backdrop-blur-md border border-primary/30 rounded-full text-primary hover:bg-primary/10 hover:scale-105 transition-all shadow-lg shadow-primary/10 gpu-accel" title="عرض المورد" aria-label="عرض المورد"><MonitorPlay size={20} /></motion.button>
            <MemoTutorialButton tutorialCards={tutorialCards} className="bg-card/80 backdrop-blur-md border border-primary/30 shadow-lg shadow-primary/10" />
          </motion.div>
        </div>

        <motion.div initial={{
        opacity: 0,
        y: -20
      }} animate={{
        opacity: 1,
        y: 0
      }} className="text-center z-10 mb-8 md:mb-12 mt-8 md:mt-0 gpu-accel">
          <div className="text-sm md:text-base text-muted-foreground font-bold mb-2 tracking-wider">
            <EditableText contentKey="fun_total_clicks" defaultText={t('fun.totalClicks') || 'Total Clicks'} />
          </div>
          <div className="text-5xl md:text-8xl font-black gold-gradient-text drop-shadow-2xl">
            {totalClicks.toLocaleString()}
          </div>
        </motion.div>

        <motion.div initial={{
        opacity: 0,
        scale: 0.9
      }} animate={{
        opacity: 1,
        scale: 1
      }} className="max-w-2xl w-full bg-card/80 backdrop-blur-md border border-border/50 rounded-3xl p-6 md:p-12 text-center shadow-2xl relative overflow-hidden mb-8 contain-layout gpu-accel">
          <div className="w-full max-w-md mx-auto mb-6 bg-muted rounded-full h-6 md:h-8 overflow-hidden border border-border/50 relative shadow-inner">
            <motion.div className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-primary gpu-accel" initial={{
            width: '100%'
          }} animate={{
            width: `${healthPercentage}%`
          }} transition={{
            type: 'spring',
            bounce: 0.2,
            duration: 0.5
          }} />
            <div className="absolute inset-0 flex items-center justify-center text-xs md:text-sm font-black text-white drop-shadow-md tracking-wider">
              {Math.ceil(currentHealth)} / {maxHealth} HP
            </div>
          </div>

          <div className="flex justify-center gap-4 mb-6 md:mb-8">
            <span className="inline-block px-4 py-1.5 bg-card/50 border border-border/50 rounded-full text-sm font-bold text-muted-foreground">
              <EditableText contentKey="fun_current_hits" defaultText={t('fun.currentHits') || 'Current Hits'} /> <span className="text-primary">{hitsThisRound}</span>
            </span>
            {respawnCount > 0 && <span className="inline-block px-4 py-1.5 bg-primary/10 border border-primary/30 rounded-full text-sm font-bold text-primary">
                <EditableText contentKey="fun_respawns" defaultText={t('fun.respawns') || 'Respawns'} /> {respawnCount}
              </span>}
          </div>

          <AnimatePresence mode="wait">
            {wornText && <motion.div key="worn-text" initial={{
            opacity: 0,
            y: -10,
            scale: 0.95
          }} animate={{
            opacity: 1,
            y: 0,
            scale: 1
          }} exit={{
            opacity: 0,
            y: -10,
            scale: 0.95
          }} className="text-center mb-8 md:mb-10 -mt-2 flex flex-col items-center gap-3 gpu-accel">
                <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-full text-sm md:text-base font-bold text-primary shadow-[0_0_15px_rgba(234,179,8,0.15)]">
                  <Crown size={16} className="text-primary" />
                  <span>
                    <EditableText contentKey="fun_wearing" defaultText={t('fun.wearing') || 'Wearing'} />
                  </span>
                  <span className="text-card-foreground">{wornText}</span>
                </span>
                <span className="text-xs font-medium text-muted-foreground bg-card/50 px-4 py-1.5 rounded-full border border-border/50 shadow-sm">
                  <EditableText contentKey="fun_rarity" defaultText={t('fun.rarity') || 'Rarity'} /> <span className="text-primary">{TEXT_DATABASE[inventoryService.getAchievementStats(wornText).rarity]?.label || t('fun.commonRarity')}</span> | 
                  <EditableText contentKey="fun_difficulty" defaultText={t('fun.difficulty') || 'Difficulty'} /> <span className="text-primary">{DIFFICULTY_TRANSLATION[inventoryService.getAchievementStats(wornText).difficulty]}</span>
                </span>
              </motion.div>}
          </AnimatePresence>
          
          <div className="relative inline-block min-h-[160px] flex items-center justify-center w-full">
            <AnimatePresence mode="wait">
              {isDead ? <motion.div key="cooldown-text" initial={{
              opacity: 0,
              scale: 0.8
            }} animate={{
              opacity: 1,
              scale: 1
            }} exit={{
              opacity: 0,
              scale: 0.8
            }} className="text-2xl md:text-4xl font-black text-primary drop-shadow-[0_0_15px_rgba(234,179,8,0.5)] mb-8 md:mb-12 select-none gpu-accel">
                  <EditableText contentKey="fun_duck_respawning" defaultText={t('fun.duckRespawning') || 'Duck Respawning'} />
                </motion.div> : <motion.div key="duck-wrapper" animate={{
              y: [0, -10, 0]
            }} transition={{
              repeat: Infinity,
              duration: 2,
              ease: "easeInOut"
            }} className="gpu-accel">
                  <motion.button key="duck" onClick={handleClick} whileHover={!isRespawning && !isDying ? {
                scale: 1.05
              } : {}} whileTap={!isRespawning && !isDying ? {
                scale: 0.95
              } : {}} initial={appearanceEffect.initial} animate={isDying && deathEffect ? deathEffect.animate : appearanceEffect.animate} transition={isDying && deathEffect ? deathEffect.transition : appearanceEffect.transition} className="text-7xl sm:text-8xl md:text-9xl mb-8 md:mb-12 cursor-sword relative z-10 inline-block select-none touch-manipulation emoji-display gpu-accel" disabled={showTerms || isRespawning || isDying} style={{
                transform: "none"
              }}>🦆<br /></motion.button>
                </motion.div>}
            </AnimatePresence>
          </div>

          <div className="relative z-10 min-h-[120px] md:min-h-[140px] flex flex-col items-center justify-center">
            <h2 className="text-xl md:text-3xl font-bold text-card-foreground mb-4 flex flex-wrap justify-center gap-2" dir="auto">
              {(t('fun.beingPharmacistIs') || 'أن تكون صيدلياً هو أن تكون').split(' ').map((word, i) => <motion.span key={i} onClick={e => handleWordClick(e, word)} whileTap={{
              scale: 1.2
            }} className="cursor-pointer transition-colors inline-block select-none gpu-accel">
                  {word}
                </motion.span>)}
            </h2>
            <AnimatePresence mode="wait">
              {showAcquiredText && acquiredText && <motion.div key="acquired" initial={{
              opacity: 0,
              y: 20,
              scale: 0.9
            }} animate={{
              opacity: 1,
              y: 0,
              scale: 1
            }} exit={{
              opacity: 0,
              y: -20,
              scale: 0.9
            }} className={`text-base md:text-xl font-black text-center px-4 md:px-6 py-3 md:py-4 rounded-2xl border ${TEXT_DATABASE[acquiredText.rarity].bg} ${TEXT_DATABASE[acquiredText.rarity].border} ${TEXT_DATABASE[acquiredText.rarity].color} shadow-lg w-full gpu-accel`}>
                  {acquiredText.text}
                </motion.div>}
            </AnimatePresence>
          </div>
        </motion.div>

        <div className="w-full">
          <MemoInventoryStats ownedCount={collection.owned} totalCount={collection.total} />
          {/* leaderboard (2026-11-26) */}
          <button type="button" onClick={() => navigate('/leaderboard?game=pharm')} className="w-full max-w-2xl mx-auto -mt-2 mb-2 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 font-black text-sm transition-transform active:scale-[0.98]" style={{ borderColor: '#B45309', background: '#2A1F00', color: '#FBBF24' }}>
            <span aria-hidden="true">🏆</span><span>أشطر الصيادلة · ترتيب الدفعة</span>
          </button>
        </div>

        {showCodeInput && <motion.div initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} className="mt-12 max-w-2xl w-full bg-card/80 backdrop-blur-md border border-border/50 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden gpu-accel">
            <div className="absolute inset-0 bg-primary/5 z-0 pointer-events-none"></div>
            <div className="relative z-10">
              <h3 className="text-xl font-bold text-center mb-6 text-primary uppercase tracking-widest flex items-center justify-center gap-3">
                <span>⚠️</span> SYSTEM OVERRIDE <span>⚠️</span>
              </h3>
              <form onSubmit={handleCodeSubmit} className="flex flex-col sm:flex-row justify-center items-center gap-3 max-w-md mx-auto">
                <input type="text" value={secretCode} onChange={e => setSecretCode(e.target.value)} placeholder="ENTER OVERRIDE CODE..." className="bg-background/80 backdrop-blur border-2 border-border focus:border-primary rounded-xl px-4 py-3 text-sm outline-none w-full text-center font-mono uppercase font-bold tracking-widest shadow-inner transition-colors" />
                <button type="submit" className="w-full sm:w-auto bg-primary text-primary-foreground px-8 py-3 rounded-xl font-black text-sm hover:bg-primary/90 transition-transform active:scale-95 shadow-lg shadow-primary/20 gpu-accel">
                  EXECUTE
                </button>
              </form>
            </div>
          </motion.div>}

        <motion.div initial={{
        opacity: 0,
        y: 20
      }} whileInView={{
        opacity: 1,
        y: 0
      }} viewport={{
        once: true
      }} transition={{
        duration: 0.5,
        delay: 0.2
      }} className="mt-12 max-w-2xl w-full bg-card/80 backdrop-blur-md border border-border/50 rounded-3xl p-6 md:p-8 text-center shadow-xl gpu-accel">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-primary/10 text-primary rounded-2xl">
              <Mail size={28} />
            </div>
          </div>
          <h3 className="text-xl font-bold text-card-foreground mb-3">
            <EditableText contentKey="fun_contact_us" defaultText={t('fun.contactUs') || 'Contact Us'} />
          </h3>
          <p className="text-muted-foreground mb-6 text-sm md:text-base leading-relaxed">
            <EditableText contentKey="fun_contact_desc" defaultText={t('fun.contactDesc') || 'For support...'} />
          </p>
          <a href="mailto:team@pharmaduck.com" className="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 text-primary hover:bg-primary/20 transition-colors rounded-xl font-bold text-sm md:text-base">team@pharmaduck.com</a>
        </motion.div>

      </div>

      <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
        {particles.map(p => <DamageTextEffect key={p.id} particle={p} />)}
      </div>
      
      <AnimatedChick isVisible={chickVisible} keepInGame />

      {showEmbed && <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
        <div className="bg-card border border-primary/40 rounded-2xl p-3 max-w-3xl w-full relative shadow-[0_0_30px_rgba(234,179,8,0.2)]">
          <button onClick={() => setShowEmbed(false)} className="absolute -top-3 -left-3 z-10 w-9 h-9 bg-card border border-primary/40 rounded-full flex items-center justify-center text-foreground hover:bg-primary/15 transition-all">
            <X size={18} />
          </button>
          <div className="w-full aspect-video rounded-xl overflow-hidden bg-black">
            <iframe src="https://drive.google.com/file/d/1USshVIcYhT0XYLm4hJxQ-2rtmCQAYKsR/preview" title="مورد مضمن" className="w-full h-full" allow="autoplay" allowFullScreen frameBorder="0" />
          </div>
        </div>
      </div>}
    </>;
});
FunPageContent.displayName = 'FunPageContent';
const FunPage = () => {
  useGameMode();   // battery: only the game runs (src/lib/power.js)
  useEffect(() => () => window.dispatchEvent(new Event('pd:lb-send')), []);   // leaving: the leaderboard gets the new texts
  return <GameStateProvider>
      <FunPageContent />
    </GameStateProvider>;
};
export default FunPage;