import React, { useState, useCallback, useEffect, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { useGameMode } from '@/lib/power.js';
import { X } from 'lucide-react';
import MainHub from './MainHub.jsx';
import GameStage from './GameStage.jsx';
import StageSelect from './screens/StageSelect.jsx';
import CharactersScreen from './screens/CharactersScreen.jsx';
import WeaponsScreen from './screens/WeaponsScreen.jsx';
import CodexScreen from './screens/CodexScreen.jsx';
import GearScreen from './screens/GearScreen.jsx';
import ShopScreen from './screens/ShopScreen.jsx';
import OptionsScreen from './screens/OptionsScreen.jsx';
import { useGameSave, takeTextUnlocks } from './useGameSave.js';
import { getCharacter, getStage, getWeapon } from './data/gameData.js';
import { toast } from 'sonner';
import { sendMegaRun } from '@/lib/leaderboard.js';
import { dailyOf, ENDLESS_STAGE } from './daily.js';
import { play } from '@/lib/anim.js';
import { isLowPower } from '@/lib/power';
import { CodeText } from './motionUi.jsx';

// the message arrives from the side it was sent from
const arrive = (el) => play(el, [{ transform: 'translate(30px,18px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320);

export default function MegaDuckPharmaPage() {
  useGameMode();   // battery: only the game runs (src/lib/power.js)
  const navigate = useNavigate();
  const game = useGameSave();
  // characters / weapons opened by texts collected in «أن تكون صيدلياً» since the last visit
  useEffect(() => {
    const names = [...new Set(takeTextUnlocks())];
    if (names.length) toast.success('🔓 فتحت من «أن تكون صيدلياً»: ' + names.join('، '), { duration: 6000 });
  }, []);
  const [screen, setScreen] = useState('hub'); // hub | stageSelect | playing | characters | weapons | codex | gear | shop | options | tutorial
  const [activeStage, setActiveStage] = useState(null);
  const [playMode, setPlayMode] = useState(null);   // null | { mode: 'daily', twist2, key } | { mode: 'endless' } (2026-12-19)
  const [codeReveal, setCodeReveal] = useState(null);   // 40 | 60: the secret code shows after that stage (2026-12-19)

  const [typing, setTyping] = useState(false);          // «يكتب الآن…» for a second before the message of stage 40
  useLayoutEffect(() => {
    if (codeReveal !== 40 || isLowPower()) return undefined;
    setTyping(true);
    const t = setTimeout(() => setTyping(false), 1000);
    return () => { clearTimeout(t); setTyping(false); };
  }, [codeReveal]);
  const [fresh, setFresh] = useState(null);             // the stage just opened: the list shows its lock falling

  const exitToSite = useCallback(() => navigate('/'), [navigate]);

  const startPlay = useCallback(() => {
    // check fallen character
    const char = getCharacter(game.save.equippedCharacter);
    if (char?.canStress && (game.save.stress[char.id] || 0) >= 1) {
      toast.error('أنت مرهق جداً! خذ قسطاً من الراحة أو زر المتجر لاستخدام الإبينفرين.');
      return;
    }
    setScreen('stageSelect');
  }, [game.save]);

  const launchStage = useCallback((stageId) => {
    setPlayMode(null); setFresh(null);
    setActiveStage(stageId);
    setScreen('playing');
  }, []);
  const launchMode = useCallback((mode) => {
    setFresh(null);
    if (mode === 'daily') { const d = dailyOf(); setPlayMode({ mode, twist2: d.twist2, key: d.key }); setActiveStage(d.stageId); }
    else { setPlayMode({ mode: 'endless' }); setActiveStage(ENDLESS_STAGE); }
    setScreen('playing');
  }, []);

  const handleResult = useCallback((result) => {
    // apply boons & capsules collected
    if (result.boons && result.boons.length) {
      result.boons.forEach(b => game.addBoon(b.rarity));
    }
    // capsules collected -> convert to boons immediately (already rolled as boons in stage)
    // apply coins, codex, stress, stage unlock, farthest wave & encountered modifiers
    setTimeout(() => window.dispatchEvent(new Event('pd:lb-send')), 1500);   // leaderboard: send the new progress
    if (result.mode) {   // «تحدي اليوم» / «بلا نهاية»: codex and coins as usual, no stage unlock, no per-stage records
      game.applyStageResult({ ...result, stageId: null, cleared: false, coinsEarned: result.coinsEarned || 0 });
      game.applyModeResult({ mode: result.mode, key: result.dailyKey, wave: result.farthestWave, cleared: result.cleared });
      if (result.mode === 'daily' && result.cleared) toast.success(game.save.daily?.key === result.dailyKey && game.save.daily?.won ? 'فزت بتحدي اليوم مرة ثانية 💪' : '📅 فزت بتحدي اليوم! +600 🪙');
      else if (result.mode === 'endless') toast.success(`♾️ وصلت للموجة ${result.farthestWave}${result.farthestWave > (game.save.endless?.best || 0) ? ' — رقم قياسي جديد!' : ''}`);
      setActiveStage(null); setPlayMode(null); setScreen('hub');
      return;
    }
    sendMegaRun({ stage: result.stageId ?? activeStage, wave: result.farthestWave, won: result.cleared });   // difficulty, per stage
    game.applyStageResult({
      coinsEarned: result.coinsEarned || 0,
      killedMonsters: result.killedMonsters || [],
      killedBoss: result.killedBoss,
      cleared: result.cleared,
      charId: result.charId,
      weaponId: result.weaponId,
      stageId: result.stageId ?? activeStage,
      farthestWave: result.farthestWave,
      encounteredModifiers: result.encounteredModifiers || [],
      tubes: result.tubes || [],
      gainedUpgrades: result.gainedUpgrades || [],
      masteryGained: result.masteryGained || 0,
      killCounts: result.killCounts || {},
    });
    const opened = result.cleared && getStage(activeStage + 1) && !game.save.unlockedStages.includes(activeStage + 1) ? activeStage + 1 : null;
    if (result.cleared) {
      game.clearStage(activeStage);
      toast.success(`تمت إضافة ${result.coinsEarned} عملة! تم فتح المرحلة التالية!`);
      if (activeStage === 40 && !game.save.ownedWeapons.includes('golden_whats')) setCodeReveal(40);
      if (activeStage === 60 && !game.save.ownedCharacters.includes('jamed')) setCodeReveal(60);
    } else if (result.coinsEarned > 0) {
      toast.success(`تمت إضافة ${result.coinsEarned} عملة.`);
    }
    setActiveStage(null); setFresh(opened);
    setScreen(opened ? 'stageSelect' : 'hub');
  }, [game, activeStage]);

  // ---- Playing (full-screen game) ----
  if (screen === 'playing' && activeStage) {
    const char = getCharacter(game.save.equippedCharacter);
    const weapon = getWeapon(game.save.equippedWeapon);
    const equippedBoons = game.save.equippedBoons.map(id => game.save.boons.find(b => b.id === id)).filter(Boolean);
    return (
      <GameStage
        stageId={activeStage}
        characterId={game.save.equippedCharacter}
        weaponId={game.save.equippedWeapon}
        equippedBoons={equippedBoons}
        activeBuffs={game.save.activeBuffs}
        masteryLevel={Math.min(100, game.save.mastery || 0)}
        onResult={handleResult}
        onExit={exitToSite}
        mode={playMode?.mode || null}
        twist2={playMode?.twist2 || null}
        dailyKey={playMode?.key || null}
      />
    );
  }

  // ---- the secret code after stage 40 / 60 ----
  if (codeReveal && screen !== 'playing') {
    const whats = codeReveal === 40;
    const code = whats ? 'GOLDENWHATS40' : 'JAMED60';
    const copy = () => { try { navigator.clipboard?.writeText(code); toast.success('انسخ الكود ✓'); } catch { /* the code is on screen anyway */ } };
    return (
      <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
        <div className={`max-w-sm w-full rounded-3xl p-6 relative border-2 ${whats ? 'bg-[#0b2a1f] border-amber-400' : 'bg-stone-900 border-stone-400'}`}>
          <button onClick={() => setCodeReveal(null)} className="absolute top-3 left-3 p-1 text-white/60 hover:text-white" aria-label="إغلاق"><X size={18} /></button>
          {whats ? (
            <>
              <div className="text-xs text-amber-200/80 mb-2 text-center">📲 رسالة من رقم مش محفوظ</div>
              {typing ? <div className="text-sm text-emerald-300 h-[150px] flex items-center justify-center animate-pulse">يكتب الآن…</div> : (
              <div className="bg-[#005c4b] text-white rounded-2xl rounded-tl-sm p-4 shadow-lg mb-3" ref={arrive}>
                <p className="text-sm leading-relaxed">مبروك المرحلة 40 🎉 هاد كود «الواتس الذهبي»، لا تبعته للقروب:</p>
                <button onClick={copy} className="mt-3 w-full font-mono text-xl font-black tracking-widest text-amber-300 bg-black/30 rounded-xl py-2" dir="ltr"><CodeText code={code} /></button>
                <div className="text-[10px] text-white/60 text-left mt-1" dir="ltr">✓✓ 23:59</div>
              </div>
              )}
            </>
          ) : (
            <>
              <div className="text-6xl text-center mb-2">🗿</div>
              <p className="text-sm text-stone-200 text-center leading-relaxed mb-3">خلّصت المرحلة 60. الصيدلي الجامد طالع فيك وما رمش. حكالك كلمة وحدة:</p>
              <button onClick={copy} className="w-full font-mono text-2xl font-black tracking-widest text-stone-100 bg-stone-700 rounded-xl py-3 mb-3" dir="ltr"><CodeText code={code} /></button>
            </>
          )}
          <p className="text-xs text-white/70 text-center mb-3">اكتبه بـ«الخيارات» (⚙️ فوق بالشاشة الرئيسية)</p>
          <button onClick={() => { setCodeReveal(null); setScreen('options'); }} className="w-full rounded-xl py-2.5 font-bold bg-primary text-primary-foreground">افتح الخيارات</button>
        </div>
      </div>
    );
  }

  // ---- Tutorial popup ----
  if (screen === 'tutorial') {
    return (
      <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
        <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full relative">
          <button onClick={() => setScreen('hub')} className="absolute top-3 left-3 p-1 text-muted-foreground hover:text-foreground"><X size={18} /></button>
          <h2 className="text-2xl font-bold text-primary mb-4 text-center">ملاحظات اللاعب</h2>
          <ul className="text-sm text-foreground/90 space-y-2 leading-relaxed">
            <li>🦆 أنت بطة صيدلي تواجه 10 موجات في كل مرحلة، ثم الزعيم في الموجة العاشرة.</li>
            <li>🌊 كل موجة 60 ثانية قتال ثم موجة قوية، تليها 20 ثانية لجمع الغنائم والاستعداد.</li>
            <li>📈 الوحوش تزداد 5% في كل موجة، والزعيم يرث كل تعزيزات الموجات.</li>
            <li>🌀 بعض الموجات لها معدِّلات خاصة (تجمّد، نار، رعد...) تختفي في الموجة التالية.</li>
            <li>💎 اجمع الخبرة لترتقِ — الترقيات تستمر عبر كل موجات المرحلة.</li>
            <li>🎯 لا تهاجم إلا الأهداف القريبة، والجواهر تُسحب من مدى قريب قابل للزيادة.</li>
            <li>🔮 الكبسولات الدوائية تمنحك تحسيناً تجهّزه في المعدات (تبدأ بفتحة واحدة ويمكنك فتح المزيد مقابل العملات).</li>
            <li>🛡️ استخدم قدرة شخصيتك بالمسافة (Space) أو النقر المزدوج.</li>
            <li>💀 الإرهاق يزيد 30% كل جولة للشخصيات المشتراة (عدا فارما داك).</li>
          </ul>
          <button onClick={() => setScreen('hub')} className="w-full mt-5 py-3 bg-primary text-primary-foreground rounded-xl font-bold">حسناً</button>
        </div>
      </div>
    );
  }

  // ---- Menu screens ----
  const back = () => setScreen('hub');
  switch (screen) {
    case 'characters':
      return <CharactersScreen save={game.save} buyCharacter={game.buyCharacter} equipCharacter={game.equipCharacter} onBack={back} />;
    case 'weapons':
      return <WeaponsScreen save={game.save} buyWeapon={game.buyWeapon} equipWeapon={game.equipWeapon} onBack={back} />;
    case 'codex':
      return <CodexScreen save={game.save} onBack={back} />;
    case 'gear':
      return <GearScreen save={game.save} equipBoon={game.equipBoon} sellBoon={game.sellBoon} upgradeBoonSlot={game.upgradeBoonSlot} onUseConsumable={game.useConsumable} crackTube={game.crackTube} claimTube={game.claimTube} openCapsule={game.openCapsule} onBack={back} />;
    case 'shop':
      return <ShopScreen save={game.save} buyCapsule={game.buyCapsule} buyConsumable={game.buyConsumable} openCapsule={game.openCapsule} onBack={back} />;
    case 'options':
      return <OptionsScreen applyCheatCode={game.useCheatCode} applyDevActs={game.applyDevActs} resetGame={game.resetGame} onBack={back} coins={game.save.coins} />;
    case 'stageSelect':
      return <StageSelect save={game.save} fresh={fresh} onPlay={launchStage} onPlayMode={launchMode} onBack={() => { setFresh(null); back(); }} />;
    default:
      return (
        <>
          <Helmet>
            <title>Mega Duck: Pharmaduck Edition</title>
            <meta name="description" content="Mega Duck: Pharmaduck Edition — لعبة بقاء مراحلية مع شخصيات وأسلحة وزعماء وكبسولات دوائية." />
          </Helmet>
          <MainHub save={game.save} onNavigate={setScreen} onStartPlay={startPlay} />
        </>
      );
  }
}
