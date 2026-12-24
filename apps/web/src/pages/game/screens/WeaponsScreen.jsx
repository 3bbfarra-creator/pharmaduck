import React, { useState } from 'react';
import { Sword, Check } from 'lucide-react';
import { WEAPONS } from '../data/gameData.js';
import { ScreenShell, PrimaryButton } from './shared.jsx';
import { toast } from 'sonner';
import { buyFx } from '../motion.js';

export default function WeaponsScreen({ save, buyWeapon, equipWeapon, onBack }) {
  const [selected, setSelected] = useState(save.equippedWeapon);

  return (
    <ScreenShell title="الأسلحة" icon={<Sword size={24} />} onBack={onBack} coins={save.coins}>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {WEAPONS.map(w => {
          const owned = save.ownedWeapons.includes(w.id);
          const equipped = save.equippedWeapon === w.id;
          const isSel = selected === w.id;
          return (
            <div key={w.id} onClick={() => setSelected(w.id)}
              className={`relative rounded-2xl border-2 p-3 ${!owned && !w.locked ? 'pb-9' : ''} cursor-pointer transition-all ${isSel ? 'border-primary bg-primary/10' : 'border-border bg-card/60'} ${w.locked ? 'opacity-60' : ''}`}>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <span data-md-item={w.id} className="inline-block text-4xl">{w.locked ? '🔒' : w.icon}</span>
                <span className="font-bold text-sm text-foreground">{w.name}</span>
                {w.locked ? (
                  <span className="text-[10px] text-muted-foreground">قريباً</span>
                ) : (
                  <span className="text-[10px] text-muted-foreground leading-tight line-clamp-3">{w.desc}</span>
                )}
              </div>
              {equipped && <Check className="absolute top-2 left-2 text-primary" size={16} />}
              {!owned && !w.locked && (
                w.unlockStage ? (
                  <span className="absolute bottom-2 left-2 text-[10px] font-bold bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                    مرحلة {w.unlockStage}
                  </span>
                ) : w.secretCode ? (
                  <span className="absolute bottom-2 left-2 text-[10px] font-bold bg-purple-600 text-white px-2 py-0.5 rounded-full">
                    كود سري
                  </span>
                ) : (
                  <span className="absolute bottom-2 left-2 text-[10px] font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full shadow">
                    {w.price} 🪙
                  </span>
                )
              )}
            </div>
          );
        })}
      </div>

      {selected && (() => {
        const w = WEAPONS.find(x => x.id === selected);
        if (!w || w.locked) return null;
        const owned = save.ownedWeapons.includes(w.id);
        const equipped = save.equippedWeapon === w.id;
        return (
          <div className="mt-6 bg-card/80 border border-border rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <span data-md-item={w.id} className="inline-block text-4xl">{w.icon}</span>
              <div>
                <h3 className="font-black text-lg text-foreground">{w.name}</h3>
                <p className="text-xs text-muted-foreground">{w.desc}</p>
              </div>
            </div>
            {!owned && w.textUnlock && (
              <p className="text-xs text-amber-500 font-bold mb-2 text-center">🔓 أو اجمع نص «{w.textUnlock}» بلعبة أن تكون صيدلياً</p>
            )}
            {owned ? (
              equipped ? <PrimaryButton disabled>مجهّز حالياً</PrimaryButton>
              : <PrimaryButton onClick={() => { equipWeapon(w.id); toast.success('تم تجهيز ' + w.name); }}>تجهيز</PrimaryButton>
            ) : w.unlockStage ? (
              <PrimaryButton disabled>أكمل المرحلة {w.unlockStage} لفتحه</PrimaryButton>
            ) : w.secretCode ? (
              <PrimaryButton disabled>{w.codeAfter ? `كود سري — بيبين بعد المرحلة ${w.codeAfter}` : 'متاح عبر كود سري'}</PrimaryButton>
            ) : (
              <PrimaryButton onClick={(ev) => { const r = buyWeapon(w.id); if (r.ok) buyFx(w.id, ev.currentTarget); toast[r.ok ? 'success' : 'error'](r.msg); }}>
                شراء ({w.price} 🪙)
              </PrimaryButton>
            )}
          </div>
        );
      })()}
    </ScreenShell>
  );
}
