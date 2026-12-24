import React, { useLayoutEffect, useRef } from 'react';
import { Play, Lock, Check } from 'lucide-react';
import { STAGES, getBoss, stageWaves } from '../data/gameData.js';
import { dailyOf, dayKey, endlessOpen, DAILY_COINS } from '../daily.js';
import { WORLD_NAMES } from '../data/stagesNew.js';
import { ScreenShell } from './shared.jsx';
import { play } from '@/lib/anim.js';

/* the stage just opened: its grey cover goes, its colour comes through and the lock falls */
function Unlock({ accent }) {
  const grey = useRef(null), tint = useRef(null), lock = useRef(null);
  useLayoutEffect(() => {
    grey.current.parentElement.scrollIntoView({ block: 'center' });
    play(grey.current, [{ opacity: 1 }, { opacity: 0 }], 450, 480, 'ease', { fill: 'both' });
    play(tint.current, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 0.55, transform: 'none', offset: 0.5 }, { opacity: 0, transform: 'none' }], 500, 430);
    play(lock.current, [{ transform: 'none', opacity: 1 }, { transform: 'rotate(-14deg)', opacity: 1, offset: 0.2 }, { transform: 'rotate(12deg)', opacity: 1, offset: 0.4 }, { transform: 'translateY(150px) rotate(70deg)', opacity: 0 }], 600, 250, 'cubic-bezier(.5,0,.9,.6)', { fill: 'both' });
  }, []);
  // without the motion they are not there at all: opacity 0 is their real state
  return (
    <span aria-hidden="true" className="absolute inset-0 pointer-events-none flex items-center justify-center">
      <i ref={grey} className="absolute inset-0 bg-card" style={{ opacity: 0 }} />
      <i ref={tint} className="absolute inset-0 rounded-2xl" style={{ background: accent, opacity: 0 }} />
      <span ref={lock} className="relative text-muted-foreground" style={{ opacity: 0 }}><Lock size={44} /></span>
    </span>
  );
}

export default function StageSelect({ save, fresh, onPlay, onPlayMode, onBack }) {
  // every stage shows, the ones not reached yet locked (owner, 2026-12-19: «خلي المراحل ظاهرة للكل بس مقفلة لحد ما يوصلوها»)
  const visibleStages = STAGES;
  // «كمّل من وين وصلت»: the furthest stage opened, on top, so nobody scrolls down to it (owner, 2026-12-19)
  const here = STAGES.filter(st => save.unlockedStages.includes(st.id)).pop() || STAGES[0];
  const hereDone = save.unlockedStages.includes(here.id + 1) || (here.id === STAGES.length && save.endless?.open);
  return (
    <ScreenShell title="اختر المرحلة" icon={<Play size={24} />} onBack={onBack} coins={save.coins}>
      <p className="text-xs text-muted-foreground mb-3">كل مرحلة بتفتح اللي بعدها. {STAGES.length} مرحلة.</p>
      <button onClick={() => onPlay(here.id)} className="w-full text-right mb-4 rounded-2xl border-2 border-primary bg-primary/15 p-3 flex items-center gap-3 hover:bg-primary/25 transition-colors" style={{ boxShadow: `inset 0 0 30px ${here.accent || '#eab308'}33` }}>
        <span className="w-12 h-12 shrink-0 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-black text-lg">{here.id}</span>
        <span className="flex-1 min-w-0">
          <span className="block text-[11px] font-bold text-primary">{hereDone ? '🏁 خلّصت كل المراحل! العبها كمان مرة' : '▶ كمّل من وين وصلت'}</span>
          <span className="block font-black text-foreground truncate">{here.name}</span>
          {(save.farthestWave?.[here.id] || 0) > 0 && <span className="block text-[10px] text-sky-400">أبعد موجة: {save.farthestWave[here.id]}/{stageWaves(here.id)}</span>}
        </span>
        <Play className="text-primary shrink-0" size={22} />
      </button>
      {/* «تحدي اليوم» after stage 20, «بلا نهاية» after stage 70 (2026-12-19) */}
      {(save.unlockedStages.includes(21) || endlessOpen(save)) && onPlayMode && (() => {
        const d = dailyOf();
        const won = save.daily?.key === dayKey() && save.daily?.won;
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {save.unlockedStages.includes(21) && (
              <button onClick={() => onPlayMode('daily')} className="text-right rounded-2xl border-2 border-amber-400/60 bg-amber-500/10 p-3 hover:bg-amber-500/20 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-amber-300">📅 تحدي اليوم</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${won ? 'text-green-400 bg-green-500/10' : 'text-yellow-300 bg-yellow-500/10'}`}>{won ? '✓ أخذت مكافأة اليوم' : `+${DAILY_COINS} 🪙`}</span>
                </div>
                <div className="text-sm font-bold text-foreground mt-1">{d.stage.name}{d.from ? ` + قانون «${d.from.name}»` : ''}</div>
                <div className="text-[11px] text-muted-foreground">مرحلة بقانونين، ونفس التحدي لكل الطلاب اليوم.</div>
              </button>
            )}
            {endlessOpen(save) && (
              <button onClick={() => onPlayMode('endless')} className="text-right rounded-2xl border-2 border-fuchsia-400/60 bg-fuchsia-500/10 p-3 hover:bg-fuchsia-500/20 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-fuchsia-300">♾️ بلا نهاية</span>
                  {(save.endless?.best || 0) > 0 && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-sky-300 bg-sky-500/10">أبعد موجة: {save.endless.best}</span>}
                </div>
                <div className="text-sm font-bold text-foreground mt-1">موجات ما بتخلص، وزعيم كل 5 موجات</div>
                <div className="text-[11px] text-muted-foreground">لحد وين بتوصل؟</div>
              </button>
            )}
          </div>
        );
      })()}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {visibleStages.map(stage => {
          const unlocked = save.unlockedStages.includes(stage.id);
          const cleared = save.unlockedStages.includes(stage.id + 1);
          const boss = getBoss(stage.bossId);
          // stages 21–68 come in worlds of six (2026-12-19): a heading before each world's first stage
          const worldHead = stage.world != null && (stage.id - 21) % 6 === 0;
          return (
            <React.Fragment key={stage.id}>
            {worldHead && (
              <div className="sm:col-span-2 mt-3 flex items-center gap-2 text-sm font-black" style={{ color: stage.accent }}>
                <span className="h-px flex-1 opacity-40" style={{ background: stage.accent }} />
                العالم {stage.world}: {WORLD_NAMES[stage.world - 1]}
                <span className="h-px flex-1 opacity-40" style={{ background: stage.accent }} />
              </div>
            )}
            <div
              className={`relative rounded-2xl border-2 p-4 overflow-hidden transition-all ${unlocked ? 'border-primary/50 bg-card/70 cursor-pointer hover:border-primary hover:scale-[1.01]' : 'border-border bg-card/30 opacity-70'}`}
              style={unlocked ? { boxShadow: `inset 0 0 30px ${stage.accent}22` } : {}}
              onClick={() => unlocked && onPlay(stage.id)}>
              {fresh === stage.id && unlocked && <Unlock accent={stage.accent} />}
              {unlocked ? (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-muted-foreground">مرحلة {stage.id}</span>
                    <div className="flex items-center gap-2">
                      {(save.farthestWave?.[stage.id] || 0) > 0 && (
                        <span className="text-[10px] font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded-full">أبعد موجة: {save.farthestWave[stage.id]}/{stageWaves(stage.id)}</span>
                      )}
                      {cleared && <Check className="text-green-400" size={16} />}
                    </div>
                  </div>
                  <h3 className="font-black text-lg text-foreground mb-1">{stage.name}</h3>
                  <p className="text-xs text-muted-foreground mb-2 leading-tight">{stage.desc}</p>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-red-400">الزعيم: {boss.emoji} {boss.name}</span>
                  </div>
                  <div className="mt-3">
                    <span className="text-[10px] text-primary/70">{stage.monsters.length} أنواع أعداء • {stageWaves(stage.id)} موجات</span>
                  </div>
                  <div className="mt-3 text-center py-2 bg-primary text-primary-foreground rounded-xl font-bold text-sm">▶ ابدأ</div>
                </>
              ) : (
                <div className="flex items-center gap-3 min-h-[64px]">
                  <Lock className="text-muted-foreground shrink-0" size={24} />
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-muted-foreground">مرحلة {stage.id} · مقفلة</span>
                    <span className="block font-black text-foreground/70 truncate">{stage.name}</span>
                    <span className="block text-[10px] text-muted-foreground">خلّص المرحلة {stage.id - 1} لتفتحها</span>
                  </div>
                </div>
              )}
            </div>
            </React.Fragment>
          );
        })}
      </div>
    </ScreenShell>
  );
}
