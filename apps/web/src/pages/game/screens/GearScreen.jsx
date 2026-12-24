import React, { useRef, useState } from 'react';
import { Backpack, Trash2, Check, Lock } from 'lucide-react';
import { CHARACTERS, WEAPONS, RARITY_INFO, TUBE_CONFIG, computeCombinedBoonEffects, BOON_SLOT_COSTS, MAX_BOON_SLOTS } from '../data/gameData.js';
import { ScreenShell, RarityBadge } from './shared.jsx';
import { toast } from 'sonner';
import { play } from '@/lib/anim.js';
import { isLowPower } from '@/lib/power';
import { BrokenTube, CapsuleOpen, Enter } from '../motionUi.jsx';

export default function GearScreen({ save, equipBoon, sellBoon, upgradeBoonSlot, onUseConsumable, crackTube, claimTube, openCapsule, onBack }) {
  const [trashMode, setTrashMode] = useState(false);
  const [openedTube, setOpenedTube] = useState(null);
  const [popped, setPopped] = useState(null);   // the capsule being opened: { n, boon, from }
  const tapped = useRef(null);                  // the tube just hit: only its new crack is drawn
  const char = CHARACTERS.find(c => c.id === save.equippedCharacter);
  const weapon = WEAPONS.find(w => w.id === save.equippedWeapon);

  const handleBoonClick = (boon) => {
    if (trashMode) {
      const gained = sellBoon(boon.id);
      toast.success(`تم بيع "${boon.name}" مقابل ${gained} 🪙`);
    } else {
      equipBoon(boon.id);
    }
  };

  const handleTubeClick = (tube, ev) => {
    tapped.current = tube.id;
    play(ev.currentTarget.querySelector('[data-tube]'), [0, -14, 12, -9, 6, 0].map(d => ({ transform: `rotate(${d}deg)` })), 260, 0, 'linear');
    if (tube.boon) { setOpenedTube({ tubeId: tube.id, boon: tube.boon }); return; }
    const r = crackTube(tube.id);
    if (r?.opened && r.boon) setOpenedTube({ tubeId: tube.id, boon: r.boon });
  };
  const handleCollectTube = () => {
    if (openedTube) { claimTube(openedTube.tubeId); setOpenedTube(null); toast.success('تم جمع التحسين!'); }
  };

  return (
    <ScreenShell title="المعدات" icon={<Backpack size={24} />} onBack={onBack} coins={save.coins}>
      {/* Equipped loadout */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div className="bg-card/80 border border-border rounded-2xl p-4 text-center">
          <div className="text-xs text-muted-foreground mb-1">الشخصية</div>
          <span className="text-4xl">{char?.emoji}</span>
          <div className="font-bold text-sm mt-1">{char?.name}</div>
        </div>
        <div className="bg-card/80 border border-border rounded-2xl p-4 text-center">
          <div className="text-xs text-muted-foreground mb-1">السلاح (ثابت)</div>
          <span className="text-4xl">{weapon?.icon}</span>
          <div className="font-bold text-sm mt-1">{weapon?.name}</div>
        </div>
        <div className="bg-card/80 border border-border rounded-2xl p-4 text-center">
          <div className="text-xs text-muted-foreground mb-1">فتحات التحسين ({save.boonSlots || 1}/{MAX_BOON_SLOTS})</div>
          <div className="flex justify-center gap-1 mt-2">
            {Array.from({ length: MAX_BOON_SLOTS }).map((_, i) => {
              const open = i < (save.boonSlots || 1);
              const boonId = save.equippedBoons[i];
              const boon = save.boons.find(b => b.id === boonId);
              if (!open) {
                return (
                  <button key={i} onClick={() => { const r = upgradeBoonSlot(); toast[r.ok ? 'success' : 'error'](r.msg); }}
                    className="w-10 h-10 rounded-lg border-2 border-dashed border-border flex items-center justify-center text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors">
                    <Lock size={16} />
                  </button>
                );
              }
              return (
                <div key={i} className="w-10 h-10 rounded-lg border-2 border-dashed border-border flex items-center justify-center text-lg"
                  style={boon ? { borderColor: RARITY_INFO[boon.rarity].color, background: `${RARITY_INFO[boon.rarity].color}22` } : {}}>
                  {boon ? '✨' : ''}
                </div>
              );
            })}
          </div>
          {(save.boonSlots || 1) < MAX_BOON_SLOTS && (
            <button onClick={() => { const r = upgradeBoonSlot(); toast[r.ok ? 'success' : 'error'](r.msg); }}
              className="mt-3 px-3 py-1.5 bg-primary/15 border border-primary/40 text-primary rounded-xl text-xs font-bold hover:bg-primary/25 transition-colors">
              فتح فتحة تحسين ({BOON_SLOT_COSTS[(save.boonSlots || 1) - 1]} 🪙)
            </button>
          )}
        </div>
      </div>

      {/* Combined total effects of equipped boons */}
      {(() => {
        const equipped = save.equippedBoons.map(id => save.boons.find(b => b.id === id)).filter(Boolean);
        const totals = computeCombinedBoonEffects(equipped);
        if (!equipped.length) return null;
        return (
          <div className="bg-card/80 border border-primary/30 rounded-2xl p-4 mb-6">
            <h3 className="font-bold text-primary text-sm mb-2 flex items-center gap-1.5">✨ إجمالي تأثيرات التحسين المجهّز</h3>
            {totals.length === 0 ? (
              <p className="text-xs text-muted-foreground">لا توجد تأثيرات صافية.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {totals.map((t, i) => (
                  <span key={i} className={`text-xs font-bold px-2 py-1 rounded-lg ${t.positive ? 'text-green-400 bg-green-500/10' : 'text-red-400 bg-red-500/10'}`}>{t.text}</span>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* Consumables */}
      <h3 className="font-bold text-foreground mb-2">🧪 المستهلكات</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
        {[
          { id: 'anxiolytics', name: 'مهدّئ القلق', icon: '💊' },
          { id: 'epinephrine', name: 'الإبينفرين', icon: '💉' },
          { id: 'adrenaline', name: 'الأدرينالين', icon: '⚡' },
          { id: 'sedative', name: 'المسكّن', icon: '🧊' },
        ].map(c => (
          <button key={c.id} onClick={() => { const r = onUseConsumable(c.id); toast[r.ok ? 'success' : 'error'](r.msg); }}
            disabled={(save.consumables[c.id] || 0) <= 0}
            className="bg-card/60 border border-border rounded-xl p-3 flex flex-col items-center gap-1 hover:bg-primary/10 transition-colors disabled:opacity-40">
            <span className="text-2xl">{c.icon}</span>
            <span className="text-xs font-bold text-foreground text-center leading-tight">{c.name}</span>
            <span className="text-[10px] text-muted-foreground">لديك: {save.consumables[c.id] || 0}</span>
            <span className="text-[10px] text-primary font-bold">استخدم</span>
          </button>
        ))}
      </div>

      {/* Medicine tubes */}
      {save.tubes && save.tubes.length > 0 && (
        <>
          <h3 className="font-bold text-foreground mb-2">🧬 أنابيب الدواء ({save.tubes.length})</h3>
          <p className="text-xs text-muted-foreground mb-3">اضغط على الأنبوب عدة مرات لكسره وكشف ما بداخله.</p>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-6">
            {save.tubes.map(tube => {
              const info = RARITY_INFO[tube.rarity];
              const cracks = tube.cracks || 0;
              return (
                <button key={tube.id} onClick={(ev) => handleTubeClick(tube, ev)}
                  className="relative rounded-xl p-3 flex flex-col items-center gap-1 hover:scale-105 transition-transform"
                  style={{ border: `2px solid ${info.color}`, background: `${info.color}22` }}>
                  <div className="relative" data-tube>
                    <span className="text-3xl">{TUBE_CONFIG.icon}</span>
                    {cracks >= 1 && <div className="absolute left-1/2 top-1/2 w-7 h-0.5 flex" style={{ transform: 'translate(-50%,-50%) rotate(22deg)' }}><Enter kind="crack" off={tapped.current !== tube.id} className="w-full h-full bg-red-500/90" style={{ transformOrigin: 'left' }} /></div>}
                    {cracks >= 2 && <div className="absolute left-1/2 top-1/2 w-7 h-0.5 flex" style={{ transform: 'translate(-50%,-50%) rotate(-38deg)' }}><Enter kind="crack" off={tapped.current !== tube.id} className="w-full h-full bg-red-500/90" style={{ transformOrigin: 'left' }} /></div>}
                    {cracks >= 3 && <div className="absolute left-1/2 top-1/2 w-7 h-0.5 flex" style={{ transform: 'translate(-50%,-50%) rotate(75deg)' }}><Enter kind="crack" off={tapped.current !== tube.id} className="w-full h-full bg-red-500/90" style={{ transformOrigin: 'left' }} /></div>}
                  </div>
                  <RarityBadge rarity={tube.rarity} />
                  <span className="text-[10px] font-bold" style={{ color: tube.boon ? '#22c55e' : '#94a3b8' }}>
                    {tube.boon ? 'مفتوح!' : `${cracks}/${TUBE_CONFIG.maxCracks}`}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Capsules — open here (inventory only) */}
      {save.capsules && save.capsules.length > 0 && (
        <>
          <h3 className="font-bold text-foreground mb-2">📦 كبسولاتك — افتحها!</h3>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-6">
            {save.capsules.map(cap => {
              const info = RARITY_INFO[cap.rarity];
              return (
                <button key={cap.id} onClick={() => {
                  const boon = openCapsule(cap.id);
                  if (boon && !isLowPower()) setPopped({ n: cap.id, boon, from: cap.rarity });
                  if (boon) toast.success(`حصلت على تحسين ${RARITY_INFO[boon.rarity].label}: "${boon.name}"`, { duration: 5000 });
                  else toast.error('فشل فتح الكبسولة');
                }}
                  className="rounded-xl p-3 flex flex-col items-center gap-1 hover:scale-105 transition-transform"
                  style={{ border: `2px solid ${info.color}`, background: `${info.color}22` }}>
                  <span className="text-2xl">🔮</span>
                  <RarityBadge rarity={cap.rarity} />
                  <span className="text-[10px] text-primary font-bold">فتح</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-foreground">مخزون التحسين ({save.boons.length})</h3>
        <button onClick={() => setTrashMode(t => !t)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold transition-colors ${trashMode ? 'bg-red-500 text-white' : 'bg-card/60 border border-border text-foreground'}`}>
          <Trash2 size={16} /> {trashMode ? 'وضع البيع (اختر تحسيناً)' : 'بيع'}
        </button>
      </div>

      {save.boons.length === 0 ? (
        <div className="text-center text-muted-foreground py-12">لا يوجد تحسين بعد. افتح كبسولات دوائية من المتجر أو ابحث عنها في الصناديق!</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {save.boons.map(boon => {
            const info = RARITY_INFO[boon.rarity];
            const equipped = save.equippedBoons.includes(boon.id);
            return (
              <button key={boon.id} onClick={() => handleBoonClick(boon)}
                className="relative rounded-xl p-2.5 text-right transition-all hover:scale-[1.02]"
                style={{ border: `2px solid ${info.color}`, background: `${info.color}1a` }}>
                <div className="flex items-center justify-between mb-1">
                  <RarityBadge rarity={boon.rarity} />
                  {equipped && <Check size={14} className="text-primary" />}
                </div>
                <div className="text-sm font-bold text-foreground leading-tight" dir="auto">{boon.name}</div>
                {boon.effects && boon.effects.length > 0 ? (
                  <div className="flex flex-col gap-0.5 mt-0.5">
                    {boon.effects.map((eff, i) => (
                      <span key={i} className={`text-[9px] font-bold ${eff.positive ? 'text-green-400' : 'text-red-400'}`}>{eff.fmt}</span>
                    ))}
                  </div>
                ) : (
                  <div className="text-[10px] text-muted-foreground mt-0.5">تحسين</div>
                )}
                {trashMode && <div className="text-[10px] text-red-400 mt-1">اضغط للبيع</div>}
              </button>
            );
          })}
        </div>
      )}

      {popped && <CapsuleOpen key={popped.n} boon={popped.boon} from={popped.from} onDone={() => setPopped(null)} />}
      {openedTube && (
        <div className="fixed inset-0 z-[300] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
          <div className="bg-card border-2 rounded-2xl p-6 max-w-sm w-full text-center" style={{ borderColor: RARITY_INFO[openedTube.boon.rarity].color }}>
            <div className="relative text-5xl mb-2 w-fit mx-auto leading-tight"><Enter kind="pop" delay={200}>✨</Enter><BrokenTube icon={TUBE_CONFIG.icon} /></div>
            <h3 className="text-xl font-black mb-1" style={{ color: RARITY_INFO[openedTube.boon.rarity].color }}>تحسين {RARITY_INFO[openedTube.boon.rarity].label}!</h3>
            <div className="font-bold text-foreground mb-3" dir="auto">{openedTube.boon.name}</div>
            <div className="space-y-1 mb-4">
              {openedTube.boon.effects && openedTube.boon.effects.map((eff, i) => (
                <div key={i} className={`text-sm font-bold ${eff.positive ? 'text-green-400' : 'text-red-400'}`}>{eff.fmt}</div>
              ))}
            </div>
            <button onClick={handleCollectTube} className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold">Nice</button>
          </div>
        </div>
      )}
    </ScreenShell>
  );
}
