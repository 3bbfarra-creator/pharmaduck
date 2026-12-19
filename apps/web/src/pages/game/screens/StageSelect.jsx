import React from 'react';
import { Play, Lock, Check } from 'lucide-react';
import { STAGES, getBoss } from '../data/gameData.js';
import { WORLD_NAMES } from '../data/stagesNew.js';
import { ScreenShell } from './shared.jsx';

export default function StageSelect({ save, onPlay, onBack }) {
  const maxUnlocked = Math.max(...save.unlockedStages);
  // Show unlocked stages + the next locked one as a teaser (hides how many remain)
  const visibleStages = STAGES.filter(s => s.id <= maxUnlocked + 1);
  return (
    <ScreenShell title="اختر المرحلة" icon={<Play size={24} />} onBack={onBack} coins={save.coins}>
      <p className="text-xs text-muted-foreground mb-4">كل مرحلة تفتح التي تليها فقط. لا تعرف كم تبقّى!</p>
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
              {unlocked ? (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-muted-foreground">مرحلة {stage.id}</span>
                    <div className="flex items-center gap-2">
                      {(save.farthestWave?.[stage.id] || 0) > 0 && (
                        <span className="text-[10px] font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded-full">أبعد موجة: {save.farthestWave[stage.id]}/10</span>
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
                    <span className="text-[10px] text-primary/70">{stage.monsters.length} أنواع أعداء • 10 موجات</span>
                  </div>
                  <div className="mt-3 text-center py-2 bg-primary text-primary-foreground rounded-xl font-bold text-sm">▶ ابدأ</div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[120px] gap-2">
                  <Lock className="text-muted-foreground" size={28} />
                  <span className="text-sm text-muted-foreground font-bold">مقفلة</span>
                  <span className="text-[10px] text-muted-foreground">أكمل المرحلة السابقة لفتحها</span>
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
