import React, { useState } from 'react';
import { BookOpen, Lock } from 'lucide-react';
import { CHARACTERS, WEAPONS, MONSTERS, BOSSES, WAVE_MODIFIERS, UPGRADE_DEFS, RARITY_INFO, RARITY_ORDER, getMonsterStage, getStageName, STAGES, getCharacter, getWeapon } from '../data/gameData.js';
import { ScreenShell } from './shared.jsx';
import { COMBOS } from '../data/combos.js';
import { STAGE_FACTS } from '../data/stageFacts.js';

const TABS = [
  { id: 'characters', label: 'الشخصيات', items: CHARACTERS, unlockedKey: 'characters' },
  { id: 'weapons', label: 'الأسلحة', items: WEAPONS, unlockedKey: 'weapons' },
  { id: 'monsters', label: 'الوحوش', items: MONSTERS, unlockedKey: 'monsters' },
  { id: 'bosses', label: 'الزعماء', items: BOSSES, unlockedKey: 'bosses' },
  { id: 'modifiers', label: 'المعدِّلات', items: WAVE_MODIFIERS, unlockedKey: 'modifiers' },
  { id: 'upgrades', label: 'الترقيات', items: UPGRADE_DEFS, unlockedKey: 'upgrades' },
  { id: 'rules', label: 'قوانين المراحل' },
  { id: 'activity', label: 'النشاط' },
];

export default function CodexScreen({ save, onBack }) {
  const [tab, setTab] = useState('characters');
  const current = TABS.find(t => t.id === tab);
  const codex = save.codexUnlocked || {};

  const tabProgress = (() => {
    const map = {
      characters: { got: (codex.characters || []).length, total: CHARACTERS.length },
      weapons: { got: (codex.weapons || []).length, total: WEAPONS.length },
      monsters: { got: (codex.monsters || []).length, total: MONSTERS.length },
      bosses: { got: (codex.bosses || []).length, total: BOSSES.length },
      modifiers: { got: (save.encounteredModifiers || []).length, total: WAVE_MODIFIERS.length },
      upgrades: { got: (codex.upgrades || []).length, total: UPGRADE_DEFS.length },
    };
    return map[tab] || null;
  })();

  return (
    <ScreenShell title="الموسوعة" icon={<BookOpen size={24} />} onBack={onBack} coins={save.coins}>
      <div className="grid grid-cols-4 sm:flex sm:flex-wrap gap-1.5 sm:gap-2 mb-3">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-1 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-colors ${tab === t.id ? 'bg-primary text-primary-foreground' : 'bg-card/60 text-foreground border border-border'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tabProgress && (
        <div className="mb-4 flex items-center gap-3 bg-card/80 border border-primary/40 rounded-2xl px-4 py-2 shadow-[0_0_15px_rgba(234,179,8,0.2)]">
          <span className="text-xs font-bold text-primary whitespace-nowrap">التقدم</span>
          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-yellow-600 to-yellow-300 rounded-full transition-all"
              style={{ width: `${tabProgress.total > 0 ? Math.round((tabProgress.got / tabProgress.total) * 100) : 0}%` }} />
          </div>
          <span className="text-xs font-black gold-gradient-text whitespace-nowrap">{tabProgress.got}/{tabProgress.total}</span>
        </div>
      )}

      {tab === 'activity' ? (
        <ActivityTab save={save} />
      ) : tab === 'rules' ? (
        <RulesTab save={save} />
      ) : tab === 'modifiers' ? (
        <ModifiersGrid save={save} />
      ) : tab === 'upgrades' ? (
        <UpgradesGrid save={save} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {current.items.map(item => {
            const unlocked = (codex[current.unlockedKey] || []).includes(item.id);
            const played = tab === 'characters' && (codex.charactersPlayed || []).includes(item.id);
            const used = tab === 'weapons' && (codex.weaponsUsed || []).includes(item.id);
            return (
              <div key={item.id} className={`rounded-2xl border-2 p-3 ${unlocked ? 'border-border bg-card/60' : 'border-dashed border-border bg-card/20 opacity-60'}`}>
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <span className="text-4xl">{unlocked ? (item.emoji || item.icon || '❓') : <Lock className="text-muted-foreground" size={28} />}</span>
                  <span className="font-bold text-sm text-foreground">{unlocked ? (item.name || item.id) : '???'}</span>
                  {tab === 'monsters' && (() => { const sid = getMonsterStage(item.id); return sid ? <span className="text-[9px] text-primary/70 font-bold">📍 {getStageName(sid)}</span> : null; })()}
                  {tab === 'monsters' && unlocked && <span className="text-[9px] text-green-400 font-bold">☠ {save.monsterKills?.[item.id] || 0} قتل</span>}
                  {unlocked && item.desc && <span className="text-[10px] text-muted-foreground leading-tight">{item.desc}</span>}
                  {unlocked && item.hateComment && (
                    <span className="text-[10px] text-red-400/80 italic mt-1 leading-tight">😤 {item.hateComment}</span>
                  )}
                  {unlocked && item.passiveDesc && (
                    <span className="text-[10px] text-green-400/80 leading-tight">✨ {item.passiveDesc}</span>
                  )}
                  {unlocked && item.ability && item.ability.id && item.ability.id !== 'locked' && item.ability.id !== 'none' && (
                    <span className="text-[10px] text-primary/70 leading-tight">{item.ability.icon} {item.ability.name}</span>
                  )}
                  {unlocked && item.behavior && (
                    <span className="text-[10px] text-primary/70">سلوك: {behaviorLabel(item.behavior)}</span>
                  )}
                  {played && <span className="text-[9px] text-green-400 font-bold">✓ لُعبت</span>}
                  {used && <span className="text-[9px] text-green-400 font-bold">✓ استُخدم</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ScreenShell>
  );
}

function UpgradesGrid({ save }) {
  const obtained = save.codexUnlocked?.upgrades || [];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
      {UPGRADE_DEFS.map(up => {
        const unlocked = obtained.includes(up.id);
        return (
          <div key={up.id} className={`rounded-2xl border-2 p-4 ${unlocked ? 'border-primary/40 bg-card/60' : 'border-dashed border-border bg-card/20 opacity-60'}`}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{unlocked ? up.icon : '🔒'}</span>
              <span className="font-bold text-sm text-foreground">{unlocked ? up.name : '???'}</span>
            </div>
            {unlocked ? (
              <div className="space-y-1">
                {RARITY_ORDER.map(r => {
                  const v = up.variants[r];
                  if (!v) return null;
                  return (
                    <div key={r} className="flex items-center gap-2 text-[11px]">
                      <span className="font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap" style={{ color: RARITY_INFO[r].color, border: `1px solid ${RARITY_INFO[r].color}` }}>{RARITY_INFO[r].label}</span>
                      <span className="text-muted-foreground">{v.desc}</span>
                    </div>
                  );
                })}
                <div className="text-[10px] text-primary/70 mt-1">المدة: دائم لباقي المرحلة</div>
              </div>
            ) : (
              <span className="text-[10px] text-muted-foreground">احصل عليها مرة واحدة لاكتشافها</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ModifiersGrid({ save }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
      {WAVE_MODIFIERS.map(item => {
        const encountered = (save.encounteredModifiers || []).includes(item.id);
        const unlocked = encountered && !item.locked;
        return (
          <div key={item.id} className={`rounded-2xl border-2 p-4 ${unlocked ? 'border-amber-500/50 bg-card/60' : 'border-dashed border-border bg-card/20 opacity-70'}`}>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <span className="text-4xl">{unlocked ? item.icon : <Lock className="text-muted-foreground" size={28} />}</span>
              <span className="font-bold text-sm text-foreground">{unlocked ? item.name : (item.locked ? 'مقفل' : 'غير مكتشف')}</span>
              {unlocked && <span className="text-[11px] text-muted-foreground leading-relaxed">{item.desc}</span>}
              {!unlocked && !item.locked && <span className="text-[10px] text-muted-foreground">قابل هذا المعدِّل في الموجات لاكتشافه</span>}
              {item.locked && <span className="text-[10px] text-muted-foreground">قريباً في تحديث قادم</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ActivityTab({ save }) {
  const codex = save.codexUnlocked || {};
  const items = codex.itemsCollected || [];
  const stats = [
    { label: 'شخصيات لُعبت', value: (codex.charactersPlayed || []).length, icon: '🎮' },
    { label: 'أسلحة استُخدمت', value: (codex.weaponsUsed || []).length, icon: '⚔️' },
    { label: 'وحوش هُزمت', value: (codex.monsters || []).length, icon: '💀' },
    { label: 'زعماء هُزموا', value: (codex.bosses || []).length, icon: '👑' },
    { label: 'ترقيات اكتُشفت', value: (codex.upgrades || []).length, icon: '⬆️' },
    { label: 'معدِّلات وُاجهت', value: (save.encounteredModifiers || []).length, icon: '🌀' },
  ];
  const itemCats = [
    { key: 'boon', label: 'التحسين', icon: '✨' },
    { key: 'capsule', label: 'كبسولات', icon: '🔮' },
    { key: 'tube', label: 'أنابيب', icon: '🧬' },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {stats.map(s => (
          <div key={s.label} className="bg-card/60 border border-border rounded-2xl p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="text-2xl font-black text-primary">{s.value}</div>
            <div className="text-[11px] text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="bg-card/60 border border-border rounded-2xl p-4">
        <h3 className="font-bold text-foreground mb-2 text-sm">📦 العناصر المجمّعة</h3>
        <div className="flex gap-3 flex-wrap">
          {itemCats.map(c => (
            <div key={c.key} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm ${items.includes(c.key) ? 'bg-primary/15 text-primary font-bold' : 'bg-muted/40 text-muted-foreground'}`}>
              <span>{c.icon}</span> {c.label} {items.includes(c.key) ? '✓' : '—'}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function behaviorLabel(b) {
  return ({ melee: 'اشتباك', ranged: 'بعيد المدى', charge: 'اقتحام', split: 'انقسام', heal: 'شفاء', explode: 'انفجار', zigzag: 'حركة متعرّجة', phase: 'تلاشٍ', teleport: 'انتقال فوري', summon: 'استدعاء', leech: 'امتصاص حياة', web: 'نشر الشِباك', tank: 'دبّابة', mimic: 'تمويه', shield: 'درع أمامي', stomp: 'دوسّ', pull: 'جذب', clone: 'استنساخ', burrow: 'حفر', sniper: 'قنّاص', spread: 'انتشار', orbit: 'مدار', laser: 'ليزر' })[b] || b;
}

// «قوانين المراحل» (2026-12-19): every stage you opened from 21 on, with its rule and its idea, then the combos
function RulesTab({ save }) {
  const open = STAGES.filter(st => st.id > 20 && save.unlockedStages.includes(st.id));
  return (
    <div className="space-y-2" dir="rtl">
      {!open.length && <p className="text-sm text-muted-foreground text-center py-6">القوانين بتبين هون من المرحلة 21. كمّل!</p>}
      {open.map(st => (
        <div key={st.id} className="rounded-xl border border-border bg-card/60 p-3">
          <div className="font-black text-sm" style={{ color: st.accent }}>{st.id}. {st.name}</div>
          <div className="text-xs text-foreground/90 leading-relaxed mt-0.5">{st.desc}</div>
          {STAGE_FACTS[st.id] && save.unlockedStages.includes(st.id + 1) && <div className="text-[11px] text-sky-400 leading-relaxed mt-1">💡 {STAGE_FACTS[st.id]}</div>}
        </div>
      ))}
      <h3 className="font-black text-primary pt-3">🤝 التركيبات</h3>
      <p className="text-[11px] text-muted-foreground">شخصية مع سلاحها بتاخد زيادة صغيرة من أول المرحلة.</p>
      {COMBOS.map(cb => {
        const c = getCharacter(cb.c), w = getWeapon(cb.w);
        const known = (save.ownedCharacters || []).includes(cb.c) && (save.ownedWeapons || []).includes(cb.w);
        return (
          <div key={cb.c + cb.w} className={`rounded-xl border border-border bg-card/60 p-2 flex items-center gap-2 ${known ? '' : 'opacity-50'}`}>
            <span className="text-xl">{known ? c?.emoji : '❔'}</span><span className="text-xl">{known ? w?.icon : '❔'}</span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold">{known ? cb.name : '؟؟؟'}</div>
              <div className="text-[11px] text-muted-foreground">{known ? `${c?.name} + ${w?.name} · ${cb.desc}` : 'افتح الشخصية وسلاحها لتعرفها'}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
