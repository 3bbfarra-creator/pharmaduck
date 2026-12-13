import React, { useState, useCallback, useEffect } from 'react';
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
import { getCharacter, getWeapon } from './data/gameData.js';
import { toast } from 'sonner';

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
    setActiveStage(stageId);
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
    if (result.cleared) {
      game.clearStage(activeStage);
      toast.success(`تمت إضافة ${result.coinsEarned} عملة! تم فتح المرحلة التالية!`);
    } else if (result.coinsEarned > 0) {
      toast.success(`تمت إضافة ${result.coinsEarned} عملة.`);
    }
    setActiveStage(null);
    setScreen('hub');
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
      />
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
      return <StageSelect save={game.save} onPlay={launchStage} onBack={back} />;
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
