import React, { useState } from 'react';
import { Users, Check } from 'lucide-react';
import { CHARACTERS, RARITY_INFO } from '../data/gameData.js';
import { ScreenShell, PrimaryButton } from './shared.jsx';
import { toast } from 'sonner';
import { buyFx } from '../motion.js';

export default function CharactersScreen({ save, buyCharacter, equipCharacter, onBack }) {
  const [selected, setSelected] = useState(save.equippedCharacter);

  return (
    <ScreenShell title="الشخصيات" icon={<Users size={26} />} onBack={onBack} coins={save.coins}>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {CHARACTERS.map(c => {
          const owned = save.ownedCharacters.includes(c.id);
          const equipped = save.equippedCharacter === c.id;
          const stress = save.stress[c.id] || 0;
          const fallen = c.canStress && stress >= 1;
          const isSel = selected === c.id;
          return (
            <div key={c.id} onClick={() => setSelected(c.id)}
              className={`relative rounded-2xl border-2 p-3 ${!owned && !c.locked ? 'pb-9' : ''} cursor-pointer transition-all ${isSel ? 'border-primary bg-primary/10' : 'border-border bg-card/60'} ${c.locked ? 'opacity-60' : ''}`}>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <span data-md-item={c.id} className={`inline-block text-4xl ${fallen ? 'grayscale opacity-50' : ''}`}>{c.locked ? '🔒' : c.emoji}</span>
                <span className="font-bold text-sm text-foreground">{c.name}</span>
                {c.locked ? (
                  <span className="text-[10px] text-muted-foreground">قريباً</span>
                ) : (
                  <>
                    <span className="text-[10px] text-muted-foreground leading-tight line-clamp-2">{c.desc}</span>
                    <div className="text-[10px] text-primary/80 mt-0.5">قدرة: {c.ability.name}</div>
                    {c.canStress && (
                      <div className="w-full mt-1">
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-red-500" style={{ width: `${stress * 100}%` }} />
                        </div>
                        <span className="text-[9px] text-muted-foreground">إرهاق {Math.round(stress * 100)}%</span>
                      </div>
                    )}
                    {!c.canStress && <span className="text-[9px] text-green-400">لا تُصاب بالإرهاق</span>}
                  </>
                )}
              </div>
              {equipped && <Check className="absolute top-2 left-2 text-primary" size={16} />}
              {fallen && <span className="absolute top-2 right-2 text-[9px] bg-red-500 text-white px-1 rounded">سقطت</span>}
              {!owned && !c.locked && (
                c.unlockStage ? (
                  <span className="absolute bottom-2 left-2 text-[10px] font-bold bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                    مرحلة {c.unlockStage}
                  </span>
                ) : c.secretCode ? (
                  <span className="absolute bottom-2 left-2 text-[10px] font-bold bg-purple-600 text-white px-2 py-0.5 rounded-full">
                    كود سري
                  </span>
                ) : (
                  <span className="absolute bottom-2 left-2 text-[10px] font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full shadow">
                    {c.price} 🪙
                  </span>
                )
              )}
            </div>
          );
        })}
      </div>

      {selected && (() => {
        const c = CHARACTERS.find(x => x.id === selected);
        if (!c || c.locked) return null;
        const owned = save.ownedCharacters.includes(c.id);
        const equipped = save.equippedCharacter === c.id;
        const fallen = c.canStress && (save.stress[c.id] || 0) >= 1;
        return (
          <div className="mt-6 bg-card/80 border border-border rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <span data-md-item={c.id} className="inline-block text-4xl">{c.emoji}</span>
              <div>
                <h3 className="font-black text-lg text-foreground">{c.name}</h3>
                <p className="text-xs text-muted-foreground">{c.desc}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs mb-3">
              <Stat label="الصحة" value={c.stats.hp} />
              <Stat label="الضرر" value={c.stats.dmg} />
              <Stat label="سرعة الحركة" value={c.stats.mspeed} />
              <Stat label="سرعة الهجوم" value={c.stats.aspeed} />
            </div>
            <div className="text-xs space-y-1 mb-4">
              <div className="text-primary font-bold">⚔️ {c.attackName}</div>
              <div className="text-muted-foreground">{c.attackDesc}</div>
              <div className="text-primary font-bold mt-2">{c.ability.icon} {c.ability.name}</div>
              <div className="text-muted-foreground">{c.ability.desc}</div>
              {c.passiveDesc && (
                <>
                  <div className="text-green-400 font-bold mt-2">✨ سلبية</div>
                  <div className="text-muted-foreground">{c.passiveDesc}</div>
                </>
              )}
            </div>
            {!owned && c.textUnlock && (
              <p className="text-xs text-amber-500 font-bold mb-2 text-center">🔓 أو اجمع نص «{c.textUnlock}» بلعبة أن تكون صيدلياً</p>
            )}
            {owned ? (
              equipped ? (
                <PrimaryButton disabled>مجهّزة حالياً</PrimaryButton>
              ) : (
                <PrimaryButton onClick={() => { equipCharacter(c.id); toast.success('تم تجهيز ' + c.name); }}>تجهيز</PrimaryButton>
              )
            ) : c.unlockStage ? (
              <PrimaryButton disabled>أكمل المرحلة {c.unlockStage} لفتحها</PrimaryButton>
            ) : c.secretCode ? (
              <PrimaryButton disabled>{c.codeAfter ? `كود سري — بيبين بعد المرحلة ${c.codeAfter}` : 'متاح عبر كود سري'}</PrimaryButton>
            ) : (
              <PrimaryButton disabled={fallen && false} onClick={(ev) => {
                const r = buyCharacter(c.id);
                if (r.ok) buyFx(c.id, ev.currentTarget);
                toast[r.ok ? 'success' : 'error'](r.msg);
              }}>شراء ({c.price} 🪙)</PrimaryButton>
            )}
            {fallen && <p className="text-xs text-red-400 mt-2 text-center">الشخصية سقطت من الإرهاق! استخدم الإبينفرين من المتجر لإحيائها.</p>}
          </div>
        );
      })()}
    </ScreenShell>
  );
}

function Stat({ label, value }) {
  return (
    <div className="flex justify-between bg-muted/40 rounded-lg px-2 py-1">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-bold text-foreground">{value}</span>
    </div>
  );
}
