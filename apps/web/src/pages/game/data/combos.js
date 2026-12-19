// «تركيبات» (2026-12-19): a character with the weapon that fits its story gets a small bonus and «تركيبة!» at the start.
// Read in GameStage (applied to the player once) and listed in the codex («قوانين المراحل»). Achievement md_combo.
export const COMBOS = [
  { c: 'pharmacy_assistant', w: 'coffee_diet', name: 'شفت الصبح', desc: '+15% سرعة هجوم · +10% سرعة', fx: { attackSpeed: 1.15, speed: 1.1 } },
  { c: 'front_row', w: 'shush', name: 'الصف الأول الهادي', desc: '+20% ضرر', fx: { damage: 1.2 } },
  { c: 'back_row', w: 'wrong_chat', name: 'مؤامرة آخر الصف', desc: '+20% سرعة هجوم', fx: { attackSpeed: 1.2 } },
  { c: 'kicked_out', w: 'party', name: 'طردوه فعمل حفلة', desc: '+15% ضرر · +10% سرعة', fx: { damage: 1.15, speed: 1.1 } },
  { c: 'library_lover', w: 'seven', name: 'سبع ساعات بالمكتبة', desc: '+10% ضربة حرجة', fx: { critChance: 0.1 } },
  { c: 'doctora', w: 'respect', name: 'احترام الدكتورة', desc: '+25% صحة', fx: { maxHp: 1.25 } },
  { c: 'jamed', w: 'man_up', name: 'جمود رجولي', desc: '+25% صحة · +10% ضرر', fx: { maxHp: 1.25, damage: 1.1 } },
  { c: 'made_in_china', w: 'stickers', name: 'ستيكرات صيني', desc: '+20% سرعة هجوم', fx: { attackSpeed: 1.2 } },
  { c: 'pharaoh', w: 'heater', name: 'شمس الفراعنة', desc: '+20% ضرر', fx: { damage: 1.2 } },
];
export const comboOf = (charId, weaponId) => COMBOS.find((x) => x.c === charId && x.w === weaponId) || null;
// critChance is added, the rest multiply
export function applyCombo(p, combo) {
  if (!combo) return;
  for (const [k, v] of Object.entries(combo.fx)) {
    if (k === 'critChance') p.critChance = (p.critChance || 0) + v;
    else if (typeof p[k] === 'number') p[k] *= v;
  }
  if (combo.fx.maxHp) p.hp = p.maxHp;
}
