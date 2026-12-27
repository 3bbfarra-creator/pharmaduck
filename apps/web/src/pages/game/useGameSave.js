import { useState, useCallback, useEffect, useRef } from 'react';
import { CHARACTERS, WEAPONS, STAGES, MONSTERS, BOSSES, WAVE_MODIFIERS, UPGRADE_DEFS, RARITY_ORDER, BOON_NAMES, STRESS_PER_ROUND, generateBoonEffects, TUBE_CONFIG, BOON_SLOT_COSTS, MAX_BOON_SLOTS, stageWaves } from './data/gameData.js';
import { ownedPharmacistTexts } from '@/lib/megaTextUnlocks.js';
import { inventoryService } from '@/services/inventoryService.js';
import { DAILY_COINS } from './daily.js';
import { twIsDev, useTw } from '@/lib/tweaks';
import { megaPast } from '@/lib/leaderboard.js';

// Map character id -> Fun-page achievement track type
const CHAR_EQUIP_TRACK = {
  chinese_lad: 'mega_equip_chinese_lad',
  pharma_meal: 'mega_equip_pharma_meal',
  z_yuan: 'mega_equip_z_yuan',
  pharma_horse: 'mega_equip_pharma_horse',
  pharma_crybaby: 'mega_equip_pharma_crybaby',
  pharma_otter: 'mega_equip_pharma_otter',
  back_row: 'mega_equip_back_row',
};
// Map weapon id -> Fun-page achievement track type
const WEAPON_EQUIP_TRACK = {
  butterfly: 'mega_equip_butterfly',
  book: 'mega_equip_book',
  coffee_diet: 'mega_equip_coffee_diet',
  shush: 'mega_equip_shush',
};
// the two secret codes of stages 21–68 (2026-12-19): each opens one item, and only after its stage is cleared
const STAGE_CODES = {
  GOLDENWHATS40: { kind: 'weapon', id: 'golden_whats', after: 40, track: 'mega_code_whats', msg: 'وصلتك رسالة ذهبية! 📲 «الواتس الذهبي» صار إلك' },
  JAMED60: { kind: 'character', id: 'jamed', after: 60, track: 'mega_code_jamed', msg: '🗿 «الصيدلي الجامد» انضم. ما رمش.' },
};

// Recompute how many characters are currently fallen (stress >= 1)
function countFallenCharacters(stressMap) {
  let n = 0;
  for (const c of CHARACTERS) {
    if (c.canStress && (stressMap[c.id] || 0) >= 1) n++;
  }
  return n;
}
// Recompute how many legendary boons are currently equipped
function countLegendaryEquipped(equippedBoons, boons) {
  let n = 0;
  for (const id of equippedBoons) {
    const b = boons.find(x => x.id === id);
    if (b && b.rarity === 'legendary') n++;
  }
  return n;
}

const SAVE_KEY = 'mega_duck_save_v1';

// names opened by «أن تكون صيدلياً» texts in the last load; the page shows them once (takeTextUnlocks)
const textUnlockedNow = [];
export function takeTextUnlocks() { return textUnlockedNow.splice(0); }

function defaultSave() {
  return {
    coins: 0,
    unlockedStages: [1],
    ownedCharacters: ['pharma_duck'],
    equippedCharacter: 'pharma_duck',
    ownedWeapons: ['feathers'],
    equippedWeapon: 'feathers',
    boons: [],            // [{ id, name, rarity }]
    equippedBoons: [],    // [boonId, ...] up to boonSlots
    boonSlots: 1,          // number of equipped-boon slots (start 1, max 3, upgradeable with coins)
    capsules: [],         // [{ id, rarity }]
    tubes: [],            // [{ id, rarity, cracks, boon? }] — medicine tubes
    consumables: { anxiolytics: 0, adrenaline: 0, sedative: 0, epinephrine: 0 },
    activeBuffs: { adrenaline: false, sedative: false }, // apply to next stage then clear
    stress: {},            // { characterId: 0..1 }
    lastStressReset: null, // ISO date string (day)
    farthestWave: {},      // { [stageId]: highestWaveReached }
    encounteredModifiers: [], // [modifierId, ...] — unlocked in codex
    codexUnlocked: {
      characters: ['pharma_duck'],
      weapons: ['feathers'],
      monsters: [],
      bosses: [],
      upgrades: [],          // upgrade ids obtained at least once
      charactersPlayed: [],   // character ids used in a stage
      weaponsUsed: [],        // weapon ids used in a stage
      itemsCollected: [],     // categories: 'boon' | 'capsule' | 'tube'
    },
    cheatCodesUsed: [],
    lbStage: 0,            // the stage the leaderboard counts (2026-12-27)
    codeStages: false,     // a code opened stages: from then on only the stage right after lbStage adds to it
    stats: { totalKills: 0, stagesCleared: 0 },
    monsterKills: {},
    mastery: 0, // persistent Mastery level — stacks across all stages, grants +0.4% damage per level
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};   // a first visit still gets the «أن تكون صيدلياً» link below
    const merged = { ...defaultSave(), ...parsed,
      consumables: { ...defaultSave().consumables, ...(parsed.consumables || {}) },
      activeBuffs: { ...defaultSave().activeBuffs, ...(parsed.activeBuffs || {}) },
      stress: { ...(parsed.stress || {}) },
      tubes: parsed.tubes || [],
      boonSlots: Math.min(MAX_BOON_SLOTS, Math.max(1, parsed.boonSlots || 1)),
      codexUnlocked: { ...defaultSave().codexUnlocked, ...(parsed.codexUnlocked || {}) },
      mastery: Math.min(100, Math.max(0, parsed.mastery || 0)),
    };
    if (parsed.lbStage == null) { const past = megaPast(merged); merged.lbStage = past.stage; merged.codeStages = past.code; }
    // Validate equipped character — default to Pharma Duck if missing/invalid/locked
    const char = CHARACTERS.find(c => c.id === merged.equippedCharacter);
    if (!char || char.locked || !merged.ownedCharacters.includes(merged.equippedCharacter)) {
      merged.equippedCharacter = 'pharma_duck';
      if (!merged.ownedCharacters.includes('pharma_duck')) merged.ownedCharacters = ['pharma_duck', ...merged.ownedCharacters];
    }
    // Validate equipped weapon — default to Feather if missing/invalid/locked
    const weapon = WEAPONS.find(w => w.id === merged.equippedWeapon);
    if (!weapon || weapon.locked || !merged.ownedWeapons.includes(merged.equippedWeapon)) {
      merged.equippedWeapon = 'feathers';
      if (!merged.ownedWeapons.includes('feathers')) merged.ownedWeapons = ['feathers', ...merged.ownedWeapons];
    }
    // 2026-11-26: stages 11–20 arrived. A player who already beat the stage-10 boss gets stage 11 open
    // (before, clearing stage 10 could not open a stage past the last one)
    if ((merged.codexUnlocked.bosses || []).includes('b10') && !merged.unlockedStages.includes(11)) {
      merged.unlockedStages = [...merged.unlockedStages, 11];
    }
    // the same for stage 21 (2026-12-27): stage 20 was the last one until 2026-12-19
    if ((merged.codexUnlocked.bosses || []).includes('b20') && (merged.farthestWave[20] || 0) >= 10 && !merged.unlockedStages.includes(21)) {
      merged.unlockedStages = [...merged.unlockedStages, 21];
    }
    // «أن تكون صيدلياً» link: a collected text opens the Mega Duck character / weapon of the same name
    const texts = ownedPharmacistTexts();
    const newChars = CHARACTERS.filter(c => c.textUnlock && texts.has(c.textUnlock) && !merged.ownedCharacters.includes(c.id));
    const newWeapons = WEAPONS.filter(w => w.textUnlock && texts.has(w.textUnlock) && !merged.ownedWeapons.includes(w.id));
    if (newChars.length || newWeapons.length) {
      merged.ownedCharacters = [...merged.ownedCharacters, ...newChars.map(c => c.id)];
      merged.ownedWeapons = [...merged.ownedWeapons, ...newWeapons.map(w => w.id)];
      merged.codexUnlocked = {
        ...merged.codexUnlocked,
        characters: [...new Set([...(merged.codexUnlocked.characters || []), ...newChars.map(c => c.id)])],
        weapons: [...new Set([...(merged.codexUnlocked.weapons || []), ...newWeapons.map(w => w.id)])],
      };
      textUnlockedNow.push(...newChars.map(c => c.emoji + ' ' + c.name), ...newWeapons.map(w => w.icon + ' ' + w.name));
    }
    // Sanitize equipped boons (drop ids that no longer exist, respect slot count)
    merged.equippedBoons = (merged.equippedBoons || []).filter(id => merged.boons.find(b => b.id === id)).slice(0, merged.boonSlots || 1);
    return merged;
  } catch {
    return defaultSave();
  }
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

let boonIdCounter = 1;
function newBoonId() {
  return `boon_${Date.now()}_${boonIdCounter++}_${Math.floor(Math.random() * 1000)}`;
}
let capsuleIdCounter = 1;
function newCapsuleId() {
  return `cap_${Date.now()}_${capsuleIdCounter++}_${Math.floor(Math.random() * 1000)}`;
}

export function useGameSave() {
  const [save, setSave] = useState(loadSave);
  const saveRef = useRef(save);
  saveRef.current = save;

  // persist
  useEffect(() => {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
  }, [save]);

  // the owner's own save (2026-12-27, his request): he opened the stages with a code and beat stage 21, so the board
  // counts him from 21, and 22 is the next one that adds
  const { admin } = useTw();
  useEffect(() => {
    if (admin && save.codeStages && save.lbStage < 21) setSave(p => ({ ...p, lbStage: Math.max(p.lbStage, 21) }));
  }, [admin, save.codeStages, save.lbStage]);

  // (2026-11-29) the installed app and a browser tab share this save; each wrote its own copy, so an old window
  // could wipe the other's newer progress. When another window writes the save, or this one comes back to the
  // front and the save differs from what it holds, this window takes that save instead.
  useEffect(() => {
    const adopt = () => {
      let raw = null;
      try { raw = localStorage.getItem(SAVE_KEY); } catch { return; }
      if (raw && raw !== JSON.stringify(saveRef.current)) setSave(loadSave());
    };
    const onStorage = (e) => { if (e.key === SAVE_KEY && e.newValue) adopt(); };
    const onVisible = () => { if (document.visibilityState === 'visible') adopt(); };
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // «المخزن مليان»: every weapon owned
  useEffect(() => {
    if (WEAPONS.filter(w => !w.locked).every(w => save.ownedWeapons.includes(w.id))) inventoryService.trackAction('mega_all_weapons', 1, true);
  }, [save.ownedWeapons]);

  // daily stress reset
  useEffect(() => {
    const today = todayKey();
    if (save.lastStressReset !== today) {
      setSave(prev => {
        const stress = { ...(prev.stress || {}) };
        for (const k of Object.keys(stress)) stress[k] = 0;
        return { ...prev, stress, lastStressReset: today };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = useCallback((updater) => {
    setSave(prev => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      return next;
    });
  }, []);

  // ---- coins ----
  const addCoins = useCallback((amount) => {
    setSave(prev => ({ ...prev, coins: Math.max(0, prev.coins + amount) }));
  }, []);

  // ---- characters ----
  const buyCharacter = useCallback((charId) => {
    const char = CHARACTERS.find(c => c.id === charId);
    if (!char || char.locked) return { ok: false, msg: 'غير متاح' };
    if (char.unlockStage || char.secretCode) return { ok: false, msg: 'غير متاح للشراء' };
    const prev = saveRef.current;
    if (prev.ownedCharacters.includes(charId)) return { ok: false, msg: 'تمتلكها بالفعل' };
    if (prev.coins < char.price) return { ok: false, msg: 'عملات غير كافية' };
    setSave(p => ({
      ...p,
      coins: p.coins - char.price,
      ownedCharacters: [...p.ownedCharacters, charId],
      codexUnlocked: { ...p.codexUnlocked, characters: [...new Set([...p.codexUnlocked.characters, charId])] },
    }));
    return { ok: true, msg: `تم شراء ${char.name}!` };
  }, []);

  const equipCharacter = useCallback((charId) => {
    setSave(prev => {
      if (!prev.ownedCharacters.includes(charId)) return prev;
      const trackType = CHAR_EQUIP_TRACK[charId];
      if (trackType) inventoryService.trackAction(trackType, 1, true);
      return { ...prev, equippedCharacter: charId };
    });
  }, []);

  // ---- weapons ----
  const buyWeapon = useCallback((weaponId) => {
    const w = WEAPONS.find(w => w.id === weaponId);
    if (!w || w.locked) return { ok: false, msg: 'غير متاح' };
    if (w.unlockStage) return { ok: false, msg: 'يُفتح بإنهاء المرحلة ' + w.unlockStage };
    if (w.secretCode) return { ok: false, msg: 'بيفتح بكود سري' };
    const prev = saveRef.current;
    if (prev.ownedWeapons.includes(weaponId)) return { ok: false, msg: 'تمتلكه بالفعل' };
    if (prev.coins < w.price) return { ok: false, msg: 'عملات غير كافية' };
    setSave(p => ({
      ...p,
      coins: p.coins - w.price,
      ownedWeapons: [...p.ownedWeapons, weaponId],
      codexUnlocked: { ...p.codexUnlocked, weapons: [...new Set([...p.codexUnlocked.weapons, weaponId])] },
    }));
    return { ok: true, msg: `تم شراء ${w.name}!` };
  }, []);

  const equipWeapon = useCallback((weaponId) => {
    setSave(prev => {
      if (!prev.ownedWeapons.includes(weaponId)) return prev;
      const trackType = WEAPON_EQUIP_TRACK[weaponId];
      if (trackType) inventoryService.trackAction(trackType, 1, true);
      return { ...prev, equippedWeapon: weaponId };
    });
  }, []);

  // ---- boons ----
  const addBoon = useCallback((rarity) => {
    const list = BOON_NAMES[rarity];
    if (!list || list.length === 0) return null;
    const name = list[Math.floor(Math.random() * list.length)];
    const boon = { id: newBoonId(), name, rarity, effects: generateBoonEffects(rarity) };
    setSave(prev => ({
      ...prev,
      boons: [...prev.boons, boon],
      codexUnlocked: { ...prev.codexUnlocked, itemsCollected: [...new Set([...(prev.codexUnlocked.itemsCollected || []), 'boon'])] },
    }));
    return boon;
  }, []);

  const equipBoon = useCallback((boonId) => {
    setSave(prev => {
      if (!prev.boons.find(b => b.id === boonId)) return prev;
      const slots = prev.boonSlots || 1;
      let equipped = prev.equippedBoons.includes(boonId)
        ? prev.equippedBoons.filter(id => id !== boonId)
        : [...prev.equippedBoons, boonId];
      if (equipped.length > slots) equipped = equipped.slice(equipped.length - slots);
      const legCount = countLegendaryEquipped(equipped, prev.boons);
      inventoryService.trackAction('mega_legendary_boons_equipped', legCount, true);
      return { ...prev, equippedBoons: equipped };
    });
  }, []);

  // Unlock an additional boon equipment slot by spending coins (max MAX_BOON_SLOTS).
  const upgradeBoonSlot = useCallback(() => {
    const prev = saveRef.current;
    const current = prev.boonSlots || 1;
    if (current >= MAX_BOON_SLOTS) return { ok: false, msg: 'لديك الحد الأقصى من فتحات التحسين' };
    const cost = BOON_SLOT_COSTS[current - 1];
    if (prev.coins < cost) return { ok: false, msg: 'عملات غير كافية' };
    setSave(p => ({ ...p, coins: p.coins - cost, boonSlots: (p.boonSlots || 1) + 1 }));
    return { ok: true, msg: `تم فتح فتحة تحسين جديدة! (${current + 1}/${MAX_BOON_SLOTS})` };
  }, []);

  const sellBoon = useCallback((boonId) => {
    const sellValue = { common: 100, uncommon: 250, rare: 600, unique: 1500, legendary: 4000 };
    // compute the credited amount from the CURRENT state so the returned value
    // matches what actually gets added (setSave's updater runs async).
    const boon = saveRef.current.boons.find(b => b.id === boonId);
    if (!boon) return 0;
    const gained = sellValue[boon.rarity] || 100;
    setSave(prev => {
      const exists = prev.boons.find(b => b.id === boonId);
      if (!exists) return prev;
      const nextBoons = prev.boons.filter(b => b.id !== boonId);
      const nextEquipped = prev.equippedBoons.filter(id => id !== boonId);
      const legCount = countLegendaryEquipped(nextEquipped, nextBoons);
      inventoryService.trackAction('mega_legendary_boons_equipped', legCount, true);
      inventoryService.trackAction('mega_boons_sold', 1);
      return {
        ...prev,
        boons: nextBoons,
        equippedBoons: nextEquipped,
        coins: prev.coins + gained,
      };
    });
    return gained;
  }, []);

  // ---- capsules ----
  const addCapsule = useCallback((rarity) => {
    const cap = { id: newCapsuleId(), rarity };
    setSave(prev => ({
      ...prev,
      capsules: [...prev.capsules, cap],
      codexUnlocked: { ...prev.codexUnlocked, itemsCollected: [...new Set([...(prev.codexUnlocked.itemsCollected || []), 'capsule'])] },
    }));
    return cap;
  }, []);

  // read from saveRef, not inside the updater: React may run that later, and the caller was told «فشل» for a capsule that opened
  const openCapsule = useCallback((capsuleId) => {
    const cap = saveRef.current.capsules.find(c => c.id === capsuleId);
    if (!cap) return null;
    const boon = openCapsuleToBoon(cap.rarity);
    setSave(prev => (prev.capsules.some(c => c.id === capsuleId) ? {
      ...prev,
      capsules: prev.capsules.filter(c => c.id !== capsuleId),
      boons: boon ? [...prev.boons, boon] : prev.boons,
    } : prev));
    return boon;
  }, []);

  // ---- consumables ----
  const buyConsumable = useCallback((consId, price) => {
    const prev = saveRef.current;
    if (prev.coins < price) return { ok: false, msg: 'عملات غير كافية' };
    setSave(p => ({
      ...p,
      coins: p.coins - price,
      consumables: { ...p.consumables, [consId]: (p.consumables[consId] || 0) + 1 },
    }));
    return { ok: true, msg: 'تم إرسالها إلى مخزونك!' };
  }, []);

  const buyCapsule = useCallback((rarity, price) => {
    const prev = saveRef.current;
    if (prev.coins < price) return { ok: false, msg: 'عملات غير كافية' };
    const cap = { id: newCapsuleId(), rarity };
    setSave(p => ({
      ...p,
      coins: p.coins - price,
      capsules: [...p.capsules, cap],
      codexUnlocked: { ...p.codexUnlocked, itemsCollected: [...new Set([...(p.codexUnlocked.itemsCollected || []), 'capsule'])] },
    }));
    inventoryService.trackAction('mega_boons_bought', 1);
    return { ok: true, msg: 'تم شراء الكبسولة!' };
  }, []);

  const useConsumable = useCallback((consId) => {
    const prev = saveRef.current;
    if ((prev.consumables[consId] || 0) <= 0) return { ok: false, msg: 'لا توجد كميات' };
    let msg = '';
    if (consId === 'anxiolytics') msg = 'تم خفض الإرهاق 20%';
    else if (consId === 'epinephrine') msg = 'تم إحياء الشخصية!';
    else if (consId === 'adrenaline') msg = 'تفعّل الأدرينالين للجولة القادمة';
    else if (consId === 'sedative') msg = 'تفعّل المسكّن للجولة القادمة';
    setSave(p => {
      const consumables = { ...p.consumables, [consId]: p.consumables[consId] - 1 };
      let stress = p.stress;
      let activeBuffs = p.activeBuffs;
      const charId = p.equippedCharacter;
      if (consId === 'anxiolytics') {
        stress = { ...stress, [charId]: Math.max(0, (stress[charId] || 0) - 0.20) };
      } else if (consId === 'epinephrine') {
        stress = { ...stress, [charId]: 0 };
      } else if (consId === 'adrenaline') {
        activeBuffs = { ...activeBuffs, adrenaline: true };
      } else if (consId === 'sedative') {
        activeBuffs = { ...activeBuffs, sedative: true };
      }
      return { ...p, consumables, stress, activeBuffs };
    });
    // Fun-page achievement tracking
    if (consId === 'sedative') inventoryService.trackAction('mega_sedative_used', 1);
    else if (consId === 'epinephrine') inventoryService.trackAction('mega_epinephrine_used', 1);
    return { ok: true, msg };
  }, []);

  // ---- medicine tubes ----
  const addTubes = useCallback((rarities) => {
    if (!rarities || !rarities.length) return;
    setSave(prev => {
      const newTubes = rarities.map(r => ({ id: newCapsuleId(), rarity: r, cracks: 0 }));
      return {
        ...prev,
        tubes: [...(prev.tubes || []), ...newTubes],
        codexUnlocked: { ...prev.codexUnlocked, itemsCollected: [...new Set([...(prev.codexUnlocked.itemsCollected || []), 'tube'])] },
      };
    });
  }, []);

  // Crack a tube one step; generates the boon when it first opens.
  const crackTube = useCallback((tubeId) => {
    const tube = saveRef.current.tubes.find(t => t.id === tubeId);
    if (!tube) return null;
    const cracks = (tube.cracks || 0) + 1;
    const opened = cracks >= TUBE_CONFIG.maxCracks;
    let boon = tube.boon;
    if (opened && !boon) {
      const list = BOON_NAMES[tube.rarity];
      const name = list && list.length ? list[Math.floor(Math.random() * list.length)] : 'نعمة';
      boon = { id: newBoonId(), name, rarity: tube.rarity, effects: generateBoonEffects(tube.rarity) };
    }
    const result = { cracks, maxCracks: TUBE_CONFIG.maxCracks, opened, boon };
    setSave(prev => ({ ...prev, tubes: prev.tubes.map(t => (t.id === tubeId ? { ...t, cracks, boon } : t)) }));
    if (result && result.opened) inventoryService.trackAction('mega_tubes_opened', 1);
    return result;
  }, []);

  // Collect the boon from an opened tube ("Nice" button).
  const claimTube = useCallback((tubeId) => {
    let boon = null;
    setSave(prev => {
      const tube = prev.tubes.find(t => t.id === tubeId);
      if (!tube || !tube.boon) return prev;
      boon = tube.boon;
      return { ...prev, tubes: prev.tubes.filter(t => t.id !== tubeId), boons: [...prev.boons, boon] };
    });
    return boon;
  }, []);

  // ---- stress ----
  const addStress = useCallback((charId, amount) => {
    const char = CHARACTERS.find(c => c.id === charId);
    if (!char || !char.canStress) return;
    setSave(prev => {
      const stress = { ...prev.stress };
      stress[charId] = Math.min(1, (stress[charId] || 0) + amount);
      const fallen = countFallenCharacters(stress);
      inventoryService.trackAction('mega_fallen_chars', fallen, true);
      return { ...prev, stress };
    });
  }, []);

  const isFallen = useCallback((charId) => {
    const char = CHARACTERS.find(c => c.id === charId);
    if (!char || !char.canStress) return false;
    return (save.stress[charId] || 0) >= 1;
  }, [save.stress]);

  // ---- stages ----
  const unlockStage = useCallback((stageId) => {
    setSave(prev => prev.unlockedStages.includes(stageId) ? prev : {
      ...prev,
      unlockedStages: [...prev.unlockedStages, stageId],
    });
  }, []);

  const clearStage = useCallback((stageId) => {
    setSave(prev => {
      const unlockedStages = [...new Set([...prev.unlockedStages, stageId + 1])].filter(s => s <= STAGES.length);
      // auto-unlock characters tied to this stage
      const newChars = CHARACTERS.filter(c => c.unlockStage === stageId && !prev.ownedCharacters.includes(c.id)).map(c => c.id);
      // auto-unlock weapons tied to this stage
      const newWeapons = WEAPONS.filter(w => w.unlockStage === stageId && !prev.ownedWeapons.includes(w.id)).map(w => w.id);
      return {
        ...prev,
        unlockedStages,
        lbStage: !prev.codeStages || stageId === prev.lbStage + 1 ? Math.max(prev.lbStage, stageId) : prev.lbStage,
        ownedCharacters: [...prev.ownedCharacters, ...newChars],
        ownedWeapons: [...prev.ownedWeapons, ...newWeapons],
        codexUnlocked: {
          ...prev.codexUnlocked,
          characters: [...new Set([...(prev.codexUnlocked.characters || []), ...newChars])],
          weapons: [...new Set([...(prev.codexUnlocked.weapons || []), ...newWeapons])],
        },
        stats: { ...prev.stats, stagesCleared: (prev.stats.stagesCleared || 0) + 1 },
        ...(stageId >= STAGES.length ? { endless: { ...(prev.endless || {}), open: true } } : {}),   // «بلا نهاية» opens after the last stage
      };
    });
  }, []);

  // «تحدي اليوم» / «بلا نهاية» (2026-12-19): no stage unlock; the day's reward once, the best endless wave.
  // New fields of the same save object (daily: {key, won}, endless: {open, best}); the save key stays.
  const applyModeResult = useCallback(({ mode, key, wave, cleared }) => {
    setSave(prev => {
      if (mode === 'daily') {
        const d = prev.daily || {};
        if (!cleared || (d.key === key && d.won)) return { ...prev, daily: { key, won: d.key === key ? !!d.won : false } };
        inventoryService.trackAction('mega_daily_won', 1);
        return { ...prev, coins: prev.coins + DAILY_COINS, daily: { key, won: true } };
      }
      if (mode === 'endless') {
        const best = Math.max(prev.endless?.best || 0, wave || 0);
        inventoryService.trackAction('mega_endless_best', best, true);
        return { ...prev, endless: { ...(prev.endless || {}), open: true, best } };
      }
      return prev;
    });
  }, []);

  // ---- codex ----
  const unlockCodex = useCallback((category, ids) => {
    const arr = Array.isArray(ids) ? ids : [ids];
    setSave(prev => ({
      ...prev,
      codexUnlocked: {
        ...prev.codexUnlocked,
        [category]: [...new Set([...(prev.codexUnlocked[category] || []), ...arr])],
      },
    }));
  }, []);

  // ---- cheats ----
  const useCheatCode = useCallback((code) => {
    const upper = code.trim().toUpperCase();
    let result = { ok: false, msg: 'كود غير صحيح' };
    setSave(prev => {
      if (upper === 'TEST3001') {
        // repeatable — grants 9000 coins each time
        result = { ok: true, msg: 'تمت إضافة 9000 عملة!' };
        return { ...prev, coins: prev.coins + 9000 };
      }
      if (upper === 'PASSINGMARK60') {
        if (prev.cheatCodesUsed.includes('PASSINGMARK60')) { result = { ok: false, msg: 'تم استخدام هذا الكود مسبقاً' }; return prev; }
        result = { ok: true, msg: 'تمت إضافة 6000 عملة!' };
        return { ...prev, cheatCodesUsed: [...prev.cheatCodesUsed, 'PASSINGMARK60'], coins: prev.coins + 6000 };
      }
      const sc = STAGE_CODES[upper];
      if (sc) {
        const list = sc.kind === 'weapon' ? 'ownedWeapons' : 'ownedCharacters';
        const codex = sc.kind === 'weapon' ? 'weapons' : 'characters';
        if (prev[list].includes(sc.id)) { result = { ok: false, msg: 'تمتلكه بالفعل' }; return prev; }
        if (!(prev.unlockedStages || []).includes(sc.after + 1)) { result = { ok: false, msg: `هالكود بيشتغل بعد ما تخلّص المرحلة ${sc.after}` }; return prev; }
        inventoryService.trackAction(sc.track, 1, true);
        result = { ok: true, msg: sc.msg };
        return {
          ...prev,
          cheatCodesUsed: [...new Set([...prev.cheatCodesUsed, upper])],
          [list]: [...prev[list], sc.id],
          codexUnlocked: { ...prev.codexUnlocked, [codex]: [...new Set([...(prev.codexUnlocked[codex] || []), sc.id])] },
        };
      }
      if (upper === 'DAPHARMADUCK772') {
        if (prev.ownedCharacters.includes('pharma_legend')) { result = { ok: false, msg: 'تمتلك هذه الشخصية بالفعل' }; return prev; }
        result = { ok: true, msg: 'تم فتح فارما ليجند الأسطوري! 🐉' };
        return {
          ...prev,
          ownedCharacters: [...prev.ownedCharacters, 'pharma_legend'],
          codexUnlocked: { ...prev.codexUnlocked, characters: [...new Set([...(prev.codexUnlocked.characters || []), 'pharma_legend'])] },
        };
      }
      if (upper === 'REVEALALLMOD') {
        if (prev.cheatCodesUsed.includes('REVEALALLMOD')) { result = { ok: false, msg: 'تم استخدام هذا الكود مسبقاً' }; return prev; }
        result = { ok: true, msg: 'تم فتح كل مدخلات الموسوعة!' };
        return {
          ...prev,
          cheatCodesUsed: [...prev.cheatCodesUsed, 'REVEALALLMOD'],
          encounteredModifiers: [...new Set([...(prev.encounteredModifiers || []), ...WAVE_MODIFIERS.filter(m => !m.locked).map(m => m.id)])],
          codexUnlocked: {
            characters: [...new Set([...(prev.codexUnlocked.characters || []), ...CHARACTERS.map(c => c.id)])],
            weapons: [...new Set([...(prev.codexUnlocked.weapons || []), ...WEAPONS.map(w => w.id)])],
            monsters: [...new Set([...(prev.codexUnlocked.monsters || []), ...MONSTERS.map(m => m.id)])],
            bosses: [...new Set([...(prev.codexUnlocked.bosses || []), ...BOSSES.map(b => b.id)])],
            upgrades: [...new Set([...(prev.codexUnlocked.upgrades || []), ...UPGRADE_DEFS.map(u => u.id)])],
            charactersPlayed: [...new Set([...(prev.codexUnlocked.charactersPlayed || []), ...CHARACTERS.filter(c => !c.locked).map(c => c.id)])],
            weaponsUsed: [...new Set([...(prev.codexUnlocked.weaponsUsed || []), ...WEAPONS.filter(w => !w.locked).map(w => w.id)])],
            itemsCollected: [...new Set([...(prev.codexUnlocked.itemsCollected || []), 'boon', 'capsule', 'tube'])],
          },
        };
      }
      // the developers' code (owner, 2026-12-19: «اعملي كود مطورين بيفتح كل شي»; 2026-12-21: «خليه يفتح كل شي ما عدا المراحل، وخليه
      // متاح للمطورين بس»), as often as you like: any developer's or the owner's signed-in account (and local dev).
      // Opens every character and weapon (the two secret-code ones and فارما ليجند too), the whole codex, and gives 50000 coins;
      // stages and «بلا نهاية» stay as the player reached them.
      if (upper === 'DEVDUCK68' || upper === 'DEVDUCK70') {
        if (!(import.meta.env.DEV || twIsDev())) { result = { ok: false, msg: 'هاد الكود للمطورين بس — سجّل دخول بحساب مطوّر' }; return prev; }
        result = { ok: true, msg: '🛠 كود المطورين: انفتح كل شي ما عدا المراحل (+50000 عملة)' };
        const allChars = CHARACTERS.filter(c => !c.locked).map(c => c.id);
        const allWeapons = WEAPONS.filter(w => !w.locked).map(w => w.id);
        const cx = prev.codexUnlocked || {};
        const plus = (a, b) => [...new Set([...(a || []), ...b])];
        return {
          ...prev,
          coins: prev.coins + 50000,
          ownedCharacters: plus(prev.ownedCharacters, allChars),
          ownedWeapons: plus(prev.ownedWeapons, allWeapons),
          encounteredModifiers: plus(prev.encounteredModifiers, WAVE_MODIFIERS.filter(m => !m.locked).map(m => m.id)),
          codexUnlocked: {
            ...cx,
            characters: plus(cx.characters, allChars),
            weapons: plus(cx.weapons, allWeapons),
            monsters: plus(cx.monsters, MONSTERS.map(m => m.id)),
            bosses: plus(cx.bosses, BOSSES.map(b => b.id)),
            upgrades: plus(cx.upgrades, UPGRADE_DEFS.map(u => u.id)),
          },
        };
      }
      if (upper === 'GIVEMEALL7772') {
        if (prev.cheatCodesUsed.includes('GIVEMEALL7772')) { result = { ok: false, msg: 'تم استخدام هذا الكود مسبقاً' }; return prev; }
        result = { ok: true, msg: 'تم فتح كل الشخصيات والأسلحة والمراحل!' };
        const allChars = CHARACTERS.filter(c => !c.locked).map(c => c.id);
        const allWeapons = WEAPONS.filter(w => !w.locked).map(w => w.id);
        return {
          ...prev,
          cheatCodesUsed: [...prev.cheatCodesUsed, 'GIVEMEALL7772'],
          codeStages: true,
          ownedCharacters: [...new Set([...prev.ownedCharacters, ...allChars])],
          ownedWeapons: [...new Set([...prev.ownedWeapons, ...allWeapons])],
          unlockedStages: [...new Set([...prev.unlockedStages, ...STAGES.map(s => s.id)])],
          codexUnlocked: {
            ...prev.codexUnlocked,
            characters: [...new Set([...(prev.codexUnlocked.characters || []), ...allChars])],
            weapons: [...new Set([...(prev.codexUnlocked.weapons || []), ...allWeapons])],
          },
        };
      }
      return prev;
    });
    return result;
  }, []);

  // a developer's code (lib/devCodes.js, made on /dev/codes): what it gives, added to this save
  const applyDevActs = useCallback((acts) => {
    const add = (list, ids) => [...new Set([...(list || []), ...ids])];
    setSave(prev => {
      let p = { ...prev, codexUnlocked: { ...prev.codexUnlocked } };
      for (const a of acts || []) {
        const n = Math.max(0, Math.min(1e9, Math.floor(Number(a.n) || 0)));
        if (a.t === 'coins') p.coins = (p.coins || 0) + n;
        else if (a.t === 'char' && CHARACTERS.some(c => c.id === a.id)) {
          p.ownedCharacters = add(p.ownedCharacters, [a.id]);
          p.codexUnlocked.characters = add(p.codexUnlocked.characters, [a.id]);
        } else if (a.t === 'weapon' && WEAPONS.some(w => w.id === a.id)) {
          p.ownedWeapons = add(p.ownedWeapons, [a.id]);
          p.codexUnlocked.weapons = add(p.codexUnlocked.weapons, [a.id]);
        } else if (a.t === 'stage') {
          const id = Number(a.id);
          if (STAGES.some(st => st.id === id)) { p.unlockedStages = add(p.unlockedStages, [id]); p.codeStages = true; }
        } else if (a.t === 'allstages') { p.unlockedStages = add(p.unlockedStages, STAGES.map(st => st.id)); p.codeStages = true; }
        else if (a.t === 'allchars') {
          const cs = CHARACTERS.filter(c => !c.locked).map(c => c.id), ws = WEAPONS.filter(w => !w.locked).map(w => w.id);
          p.ownedCharacters = add(p.ownedCharacters, cs); p.ownedWeapons = add(p.ownedWeapons, ws);
          p.codexUnlocked.characters = add(p.codexUnlocked.characters, cs); p.codexUnlocked.weapons = add(p.codexUnlocked.weapons, ws);
        } else if (a.t === 'codex') {
          const c = p.codexUnlocked;
          p.encounteredModifiers = add(p.encounteredModifiers, WAVE_MODIFIERS.filter(m => !m.locked).map(m => m.id));
          p.codexUnlocked = { ...c,
            characters: add(c.characters, CHARACTERS.map(x => x.id)), weapons: add(c.weapons, WEAPONS.map(x => x.id)),
            monsters: add(c.monsters, MONSTERS.map(x => x.id)), bosses: add(c.bosses, BOSSES.map(x => x.id)),
            upgrades: add(c.upgrades, UPGRADE_DEFS.map(x => x.id)),
            charactersPlayed: add(c.charactersPlayed, CHARACTERS.filter(x => !x.locked).map(x => x.id)),
            weaponsUsed: add(c.weaponsUsed, WEAPONS.filter(x => !x.locked).map(x => x.id)),
            itemsCollected: add(c.itemsCollected, ['boon', 'capsule', 'tube']) };
        }
      }
      return p;
    });
  }, []);

  const resetGame = useCallback(() => {
    setSave(defaultSave());
  }, []);

  // ---- stage results (apply after a stage) ----
  const applyStageResult = useCallback(({ coinsEarned, killedMonsters = [], killedBoss = null, cleared, charId, stageId, weaponId, farthestWave, encounteredModifiers = [], tubes = [], gainedUpgrades = [], killCounts = {}, masteryGained = 0 }) => {
    // Fun-page achievement tracking: cumulative monster kills
    const totalKills = Object.values(killCounts || {}).reduce((a, b) => a + (b || 0), 0);
    if (totalKills > 0) inventoryService.trackAction('mega_monsters_killed', totalKills);
    // Stage-clear achievements
    if (cleared && stageId === 5) inventoryService.trackAction('mega_stage_5_cleared', 1, true);
    if (cleared && stageId === 8) inventoryService.trackAction('mega_stage_8_cleared', 1, true);
    if (cleared && stageId > 20) inventoryService.trackAction(`mega_stage_${stageId}_cleared`, 1, true);
    if (!cleared && stageId != null && farthestWave >= stageWaves(stageId)) inventoryService.trackAction('mega_boss_losses', 1);
    setSave(prev => {
      const next = { ...prev };
      next.coins = prev.coins + coinsEarned;
      // codex unlocks for encountered monsters
      const monsterIds = [...new Set(killedMonsters)];
      next.codexUnlocked = {
        ...prev.codexUnlocked,
        monsters: [...new Set([...(prev.codexUnlocked.monsters || []), ...monsterIds])],
      };
      // per-type defeat counts
      next.monsterKills = { ...(prev.monsterKills || {}) };
      for (const [mid, n] of Object.entries(killCounts || {})) next.monsterKills[mid] = (next.monsterKills[mid] || 0) + n;
      if (killedBoss) {
        next.codexUnlocked = {
          ...next.codexUnlocked,
          bosses: [...new Set([...(next.codexUnlocked.bosses || []), killedBoss])],
        };
      }
      // tubes collected -> inventory
      if (tubes && tubes.length) {
        const newTubes = tubes.map(r => ({ id: newCapsuleId(), rarity: r, cracks: 0 }));
        next.tubes = [...(prev.tubes || []), ...newTubes];
        next.codexUnlocked = { ...next.codexUnlocked, itemsCollected: [...new Set([...(next.codexUnlocked.itemsCollected || []), 'tube'])] };
      }
      // upgrades obtained at least once -> codex
      if (gainedUpgrades && gainedUpgrades.length) {
        next.codexUnlocked = { ...next.codexUnlocked, upgrades: [...new Set([...(next.codexUnlocked.upgrades || []), ...gainedUpgrades])] };
      }
      // characters played & weapons used
      if (charId) next.codexUnlocked = { ...next.codexUnlocked, charactersPlayed: [...new Set([...(next.codexUnlocked.charactersPlayed || []), charId])] };
      if (weaponId) next.codexUnlocked = { ...next.codexUnlocked, weaponsUsed: [...new Set([...(next.codexUnlocked.weaponsUsed || []), weaponId])] };
      if (cleared) {
        next.unlockedStages = [...new Set([...prev.unlockedStages])];
      }
      // farthest wave reached per stage
      if (stageId != null && farthestWave != null) {
        const prevFarthest = prev.farthestWave?.[stageId] || 0;
        next.farthestWave = { ...(prev.farthestWave || {}), [stageId]: Math.max(prevFarthest, farthestWave) };
      }
      // encountered modifiers -> codex unlock
      if (encounteredModifiers.length) {
        next.encounteredModifiers = [...new Set([...(prev.encounteredModifiers || []), ...encounteredModifiers])];
      }
      // stress: +30% for stressable characters after a round (win or lose)
      const char = CHARACTERS.find(c => c.id === charId);
      if (char && char.canStress) {
        const stress = { ...prev.stress };
        stress[charId] = Math.min(1, (stress[charId] || 0) + STRESS_PER_ROUND);
        next.stress = stress;
        inventoryService.trackAction('mega_fallen_chars', countFallenCharacters(stress), true);
      }
      // clear one-shot buffs
      next.activeBuffs = { adrenaline: false, sedative: false };
      // Mastery: stack total levels gained during the stage onto the persistent counter (capped at 100)
      if (masteryGained > 0) {
        next.mastery = Math.min(100, (prev.mastery || 0) + masteryGained);
        inventoryService.trackAction('mega_mastery_level', next.mastery, true);
      }
      return next;
    });
  }, []);

  return {
    save, update, saveRef,
    addCoins, buyCharacter, equipCharacter, buyWeapon, equipWeapon,
    addBoon, equipBoon, sellBoon, upgradeBoonSlot, addCapsule, openCapsule,
    buyConsumable, buyCapsule, useConsumable,
    addTubes, crackTube, claimTube,
    addStress, isFallen, unlockStage, clearStage, unlockCodex,
    useCheatCode, applyDevActs, resetGame, applyStageResult, applyModeResult,
  };
}

// Roll a boon rarity from a capsule rarity using CAPSULE_BOON_RATES
function openCapsuleToBoon(capsuleRarity) {
  const rates = {
    common:    { legendary: 0,    unique: 0.02, rare: 0.05, uncommon: 0.50, common: 0.43 },
    uncommon:  { legendary: 0,    unique: 0.05, rare: 0.20, uncommon: 0.50, common: 0.25 },
    rare:      { legendary: 0,    unique: 0.20, rare: 0.50, uncommon: 0.20, common: 0.10 },
    unique:    { legendary: 0.10, unique: 0.50, rare: 0.30, uncommon: 0.10, common: 0 },
    legendary: { legendary: 0.80, unique: 0.15, rare: 0.05, uncommon: 0,    common: 0 },
  }[capsuleRarity];
  if (!rates) return null;
  const roll = Math.random();
  let acc = 0;
  for (const r of RARITY_ORDER) {
    acc += rates[r] || 0;
    if (roll <= acc) {
      const list = BOON_NAMES[r];
      if (!list || list.length === 0) continue;
      const name = list[Math.floor(Math.random() * list.length)];
      return { id: `boon_${Date.now()}_${Math.floor(Math.random()*1e6)}`, name, rarity: r, effects: generateBoonEffects(r) };
    }
  }
  const list = BOON_NAMES[capsuleRarity] || BOON_NAMES.common;
  return { id: `boon_${Date.now()}_${Math.floor(Math.random()*1e6)}`, name: list[0], rarity: capsuleRarity, effects: generateBoonEffects(capsuleRarity) };
}
