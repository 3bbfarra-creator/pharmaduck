/**
 * Mega Duck: Pharmaduck Edition — Game Data
 * All static, editable content: characters, weapons, stages, monsters, bosses,
 * upgrades, capsules, boons, consumables, prices. Edit values here to rebalance.
 */

import { MEGA_TEXT_UNLOCKS } from '@/lib/megaTextUnlocks.js';
import { NEW_MONSTERS, NEW_BOSSES, NEW_STAGES } from './stagesNew.js';

// ---------------- Rarity metadata ----------------
export const RARITY_ORDER = ['common', 'uncommon', 'rare', 'unique', 'legendary'];

export const RARITY_INFO = {
  common:    { label: 'عادي',      color: '#9ca3af', glow: 'rgba(156,163,175,0.5)',  boonBonus: 0.02 },
  uncommon:  { label: 'غير شائع',  color: '#22c55e', glow: 'rgba(34,197,94,0.5)',    boonBonus: 0.04 },
  rare:       { label: 'نادر',      color: '#3b82f6', glow: 'rgba(59,130,246,0.5)',   boonBonus: 0.07 },
  unique:     { label: 'فريد',      color: '#a855f7', glow: 'rgba(168,85,247,0.6)',  boonBonus: 0.12 },
  legendary:  { label: 'أسطوري',   color: '#f59e0b', glow: 'rgba(245,158,11,0.7)',  boonBonus: 0.20 },
};

// ---------------- Characters (22) ----------------
export const CHARACTERS = [
  {
    id: 'pharma_duck', name: 'فارما داك', emoji: '🦆', price: 0, locked: false,
    desc: 'البطة الصيدلي الأصيلة. متوازنة ولا تصاب بالإرهاق أبداً.',
    attackName: 'ريش فارما', attackDesc: 'سرعة الهجوم تزداد كلما كثر الأعداء حولك في نطاق ثابت.',
    stats: { hp: 100, dmg: 12, aspeed: 1.6, mspeed: 175, projSpeed: 420, projCount: 1, critChance: 0.05, critMult: 1.8, magnet: 70, regen: 0 },
    ability: { id: 'none', name: 'لا يُرهق', desc: 'لا تصاب بالإرهاق أبداً (سلبية).', cooldown: 0, duration: 0, icon: '♾️', passive: true },
    attackType: 'pharma_feathers',
    canStress: false,
    passiveId: 'no_exhaustion',
    passiveDesc: 'لا تُصاب بالإرهاق أبداً',
    hateComment: 'يكرهونك لأنك تذكّرهم بامتحان الفارماكلوجي كل صباح.',
  },
  {
    id: 'pharma_chick', name: 'فارما تشيك', emoji: '🐤', price: 5000, locked: false,
    desc: 'كتكوت سريع الحركة، ضعيف البنية لكنه ماكر.',
    attackName: 'أجنحة الدجاج', attackDesc: 'الضرر يزداد كلما قطع المقذوف مسافة أبعد (حتى 50% من المدى).',
    stats: { hp: 80, dmg: 10, aspeed: 1.4, mspeed: 210, projSpeed: 460, projCount: 1, critChance: 0.06, critMult: 1.7, magnet: 80, regen: 0 },
    ability: { id: 'chick_flow', name: 'تدفق الكتاكيت', desc: '50% سرعة 5 ثوانٍ +30% درع', cooldown: 18, duration: 5, icon: '🐥' },
    attackType: 'chicken_wings',
    canStress: true,
    passiveId: null,
    hateComment: 'يكرهونك لأنك سرقت حبوب الفيتامينات من عشّهم.',
  },
  // Character 3: Pharma Otter — shield 80% + coin passive
  {
    id: 'pharma_otter', name: 'فارما أوتر', emoji: '🦦', price: 6000, locked: false,
    desc: 'ثعلب الماء الصيدلي. درع قوي وكثير العملات.',
    attackName: 'رذاذ الماء', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 110, dmg: 11, aspeed: 1.5, mspeed: 180, projSpeed: 430, projCount: 1, critChance: 0.05, critMult: 1.7, magnet: 75, regen: 0.5 },
    ability: { id: 'otter_shield', name: 'درع الماء', desc: 'درع 80% لمدة 4 ثوانٍ', cooldown: 25, duration: 4, icon: '🛡️' },
    attackType: 'melee', canStress: true, passiveId: 'coin_bonus_20',
    passiveDesc: '+20% عملات',
    hateComment: 'يكرهونك لأنه يطفو على الماء وأنت تغرق في المذاكرة.',
  },
  // Character 4: Pharma Snowman — freeze AoE + slow aura (unlock stage 1)
  {
    id: 'pharma_snowman', name: 'فارما سنومان', emoji: '⛄', price: 0, locked: false, unlockStage: 1,
    desc: 'رجل الثلج الصيدلي. يجمد الأعداء ويبطّئ من حوله.',
    attackName: 'كرات الثلج', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 120, dmg: 10, aspeed: 1.3, mspeed: 160, projSpeed: 400, projCount: 1, critChance: 0.04, critMult: 1.6, magnet: 80, regen: 1.0 },
    ability: { id: 'snowman_freeze', name: 'تجميد جماعي', desc: 'تجميد كل الوحوش في نطاق لـ3 ثوانٍ', cooldown: 20, duration: 3, icon: '❄️' },
    attackType: 'melee', canStress: true, passiveId: 'slow_aura_10',
    passiveDesc: 'يبطّئ الوحوش القريبة 10%',
    hateComment: 'يكرهونك لأنه ذاب في امتحان الديناميكا الحرارية.',
  },
  // Character 5: Pharma Crybaby — revive + coin penalty
  {
    id: 'pharma_crybaby', name: 'فارما كرايبيبي', emoji: '🥺', price: 7000, locked: false,
    desc: 'الطفل الباكي. ينهض من جديد عند الموت لكنه يخسر عملات.',
    attackName: 'دموع حارقة', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 90, dmg: 13, aspeed: 1.5, mspeed: 185, projSpeed: 440, projCount: 1, critChance: 0.06, critMult: 1.8, magnet: 70, regen: 0 },
    ability: { id: 'second_wind', name: 'نفس ثانٍ', desc: 'عند الموت يُبعث بـ40% صحة (سلبية)', cooldown: 0, duration: 0, icon: '💔', passive: true },
    attackType: 'melee', canStress: true, passiveId: 'coin_penalty_40',
    passiveDesc: 'يكتسب 40% عملات أقل',
    hateComment: 'يكرهونك لأنه بكى على علامة 18.',
  },
  // Character 6: Pharmakon — attack boost + crit per level
  {
    id: 'pharmakon', name: 'فارماكون', emoji: '👨‍🔬', price: 9000, locked: false,
    desc: 'العالم المجنون. سرعة هجوم وضرر حرج متزايدة مع المستوى.',
    attackName: 'محلول كيميائي', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 95, dmg: 11, aspeed: 1.7, mspeed: 170, projSpeed: 450, projCount: 1, critChance: 0.05, critMult: 1.9, magnet: 70, regen: 0 },
    ability: { id: 'attack_boost', name: 'تسريع التفاعل', desc: '+30% سرعة هجوم لـ5 ثوانٍ', cooldown: 15, duration: 5, icon: '⚗️' },
    attackType: 'melee', canStress: true, passiveId: 'crit_per_level',
    passiveDesc: '+2% نسبة الضرر الحرج لكل مستوى (يتراكم خلال المرحلة)',
    hateComment: 'يكرهونك لأنه خلط المحلول خطأ وانفجر المختبر.',
  },
  // Character 7: Pharma Lady — harsh reply + speed penalty per level (unlock stage 2)
  {
    id: 'pharma_lady', name: 'فارما ليدی', emoji: '👩‍🔬', price: 0, locked: false, unlockStage: 2,
    desc: 'العالمة الصارمة. ضرر حرج عالٍ لكنها تتباطأ مع المستوى.',
    attackName: 'حقن دقيقة', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 85, dmg: 12, aspeed: 1.6, mspeed: 190, projSpeed: 440, projCount: 1, critChance: 0.08, critMult: 2.0, magnet: 70, regen: 0 },
    ability: { id: 'harsh_reply', name: 'رد قاسٍ', desc: '+60% نسبة الضرر الحرج لـ5 ثوانٍ', cooldown: 18, duration: 5, icon: '💢' },
    attackType: 'melee', canStress: true, passiveId: 'speed_penalty_per_level',
    passiveDesc: '-2% سرعة حركة لكل مستوى (خلال المرحلة)',
    hateComment: 'يكرهونك لأنها رفضت تمدد الموعد وأنت ناسي الشغل.',
  },
  // Character 8: Chinese Lad — multitask + ability speed penalty (unlock stage 3)
  {
    id: 'chinese_lad', name: 'الشاب الصيني', emoji: '👲', price: 0, locked: false, unlockStage: 3,
    desc: 'طالب مجتهد يطلق مقذوفات متعددة لكنه يتباطأ عند استخدام القدرة.',
    attackName: 'إبر مزدوجة', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 100, dmg: 10, aspeed: 1.5, mspeed: 180, projSpeed: 420, projCount: 2, critChance: 0.05, critMult: 1.7, magnet: 75, regen: 0 },
    ability: { id: 'multitask', name: 'تعدد المهام', desc: '+3 مقذوفات لـ5 ثوانٍ', cooldown: 20, duration: 5, icon: '🎯' },
    attackType: 'melee', canStress: true, passiveId: 'ability_speed_penalty',
    passiveDesc: 'عند استخدام القدرة: -40% سرعة حركة (حتى انتهائها)',
    hateComment: 'يكرهونك لأنه جايب 18 وانت جايب 8.',
  },
  // Character 9: Ztaro — Za Warudo + no-move death
  {
    id: 'ztaro', name: 'زارو', emoji: '👨‍🎤', price: 12000, locked: false,
    desc: 'نجم الروك. يوقف الزمن لكنه يموت إن توقف عن الحركة.',
    attackName: 'نغمات حارقة', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 70, dmg: 14, aspeed: 1.6, mspeed: 200, projSpeed: 460, projCount: 1, critChance: 0.07, critMult: 1.8, magnet: 70, regen: 0 },
    ability: { id: 'za_warudo', name: 'Za Warudo', desc: 'تجميد كل الوحوش ومنع الظهور لـ8 ثوانٍ', cooldown: 30, duration: 8, icon: '⏸️' },
    attackType: 'melee', canStress: true, passiveId: 'no_move_death',
    passiveDesc: 'إن توقف عن الحركة لثانية يموت',
    hateComment: 'يكرهونك لأنه يغني في المختبر وأنت تذاكر.',
  },
  // Character 10: Pharma Horse — derby + post-ability debuff (unlock stage 4)
  {
    id: 'pharma_horse', name: 'فارما هورس', emoji: '🐎', price: 0, locked: false, unlockStage: 4,
    desc: 'الحصان الصيدلي. اندفاع قوي يدهس الأعداء.',
    attackName: 'حوافر حادة', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 130, dmg: 13, aspeed: 1.4, mspeed: 195, projSpeed: 430, projCount: 1, critChance: 0.05, critMult: 1.7, magnet: 80, regen: 0 },
    ability: { id: 'derby', name: 'DerbyDerby', desc: 'درع كامل +40% سرعة +30 ضرر باللمس لـ7 ثوانٍ', cooldown: 25, duration: 7, icon: '🏇' },
    attackType: 'melee', canStress: true, passiveId: 'post_ability_debuff',
    passiveDesc: 'بعد القدرة: -40% سرعة +30% سرعة هجوم لـ10 ثوانٍ',
    hateComment: 'يكرهونك لأنه يركض وأنت تعرج في المذاكرة.',
  },
  // Character 11: Pharma Meal — breakfast + hp conditional
  {
    id: 'pharma_meal', name: 'فارما ميل', emoji: '🥙', price: 8000, locked: false,
    desc: 'وجبة الصيدلي. شفاء مستمر وتأثيرات حسب الصحة.',
    attackName: 'بهارات حارة', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 110, dmg: 12, aspeed: 1.5, mspeed: 175, projSpeed: 420, projCount: 1, critChance: 0.05, critMult: 1.7, magnet: 75, regen: 0.5 },
    ability: { id: 'breakfast', name: 'فطور', desc: '+3 صحة/ثانية لـ8 ثوانٍ', cooldown: 30, duration: 8, icon: '🍳' },
    attackType: 'melee', canStress: true, passiveId: 'hp_conditional',
    passiveDesc: 'حسب الصحة: ضرر/سرعة/ضرر حرج متغير',
    hateComment: 'يكرهونك لأنه يأكل شاورما وأنت تاكل نودلز.',
  },
  // Character 12: Pharma Vampire — lifesteal + hazard vulnerable
  {
    id: 'pharma_vampire', name: 'فارما فامباير', emoji: '🧛🏻‍♂️', price: 10000, locked: false,
    desc: 'مصاص الدماء الصيدلي. يمتص الحياة لكنه ضعيف أمام المخاطر.',
    attackName: 'أنابيب دم', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 95, dmg: 13, aspeed: 1.5, mspeed: 180, projSpeed: 440, projCount: 1, critChance: 0.06, critMult: 1.8, magnet: 70, regen: 0 },
    ability: { id: 'lifesteal', name: 'بلابلابلابلا', desc: '+3 صحة لكل هجوم ناجح لـ10 ثوانٍ', cooldown: 20, duration: 10, icon: '🩸' },
    attackType: 'melee', canStress: true, passiveId: 'hazard_vulnerable',
    passiveDesc: 'يتضرر من البراميل +30% ضرر من المخاطر',
    hateComment: 'يكرهونك لأنه يخاف من النور وأنت تخاف من الامتحان.',
  },
  // Character 13: Pharma Legend — total distraction + tube upgrade (secret code only)
  {
    id: 'pharma_legend', name: 'فارما ليجند', emoji: '🐉', price: 0, locked: false, secretCode: 'DaPharmaDuck772',
    desc: 'الأسطورة. يبيد كل الوحوش ويطوّر أنابيبك.',
    attackName: 'نار الأسطورة', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 150, dmg: 15, aspeed: 1.6, mspeed: 180, projSpeed: 450, projCount: 1, critChance: 0.08, critMult: 2.0, magnet: 80, regen: 1.0 },
    ability: { id: 'total_distraction', name: 'إلهاء كلي', desc: 'يقتل كل الوحوش فوراً', cooldown: 120, duration: 0, icon: '💥' },
    attackType: 'melee', canStress: false, passiveId: 'tube_upgrade_per_wave',
    passiveDesc: 'يطوّر أنبوباً عشوائياً لكل موجة تكتمل',
    hateComment: 'يكرهونك لأنك لم تكتشف الكود السري بعد.',
  },
  // Character 14: Pharma Core — always works + one hit death (unlock stage 5)
  {
    id: 'pharma_core', name: 'فارما كور', emoji: '👉👈', price: 0, locked: false, unlockStage: 5,
    desc: 'النواة. قوي جداً لكنه يموت من ضربة واحدة.',
    attackName: 'إشعاع نووي', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 60, dmg: 18, aspeed: 1.8, mspeed: 190, projSpeed: 480, projCount: 1, critChance: 0.10, critMult: 2.0, magnet: 70, regen: 0 },
    ability: { id: 'always_works', name: 'دائماً ينجح', desc: 'ينهي الموجة فوراً ويبدأ التالية', cooldown: 30, duration: 0, icon: '⏭️' },
    attackType: 'melee', canStress: true, passiveId: 'one_hit_death',
    passiveDesc: 'يموت من ضربة واحدة',
    hateComment: 'يكرهونك لأنه انفجر قبل ما تخلص التجربة.',
  },
  // Character 15: Z Yuan — riot suppressor + hazard immune
  {
    id: 'z_yuan', name: 'زي يوان', emoji: '👮', price: 14000, locked: false,
    desc: 'شرطي الصيدلة. قنابل تفجيرية لكنه يتضرر أكثر.',
    attackName: 'هراوة قانونية', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 100, dmg: 14, aspeed: 1.5, mspeed: 180, projSpeed: 440, projCount: 1, critChance: 0.06, critMult: 1.8, magnet: 75, regen: 0 },
    ability: { id: 'riot_suppressor', name: 'قامع الشغب', desc: 'قنابل على 3 أهداف قريبة تنفجر بعد 1.5 ثانية', cooldown: 40, duration: 0, icon: '💣' },
    attackType: 'melee', canStress: true, passiveId: 'hazard_immune',
    passiveDesc: '+50% ضرر متلقّى لكن محصّن ضد المخاطر والمعدِّلات',
    hateComment: 'يكرهونك لأنه صادر قهوتك في المختبر.',
  },
  // ===== 2026-11-26 update: 7 new characters, names from the «أن تكون صيدلياً» texts =====
  {
    id: 'stats_king', name: 'ملك الإحصاء', emoji: '📊', price: 15000, locked: false,
    desc: 'بيحسبها صح: فرصة ضربة حرجة أعلى من الكل.',
    attackName: 'انحراف معياري', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 95, dmg: 12, aspeed: 1.6, mspeed: 180, projSpeed: 440, projCount: 1, critChance: 0.15, critMult: 1.9, magnet: 75, regen: 0 },
    ability: { id: 'probability', name: 'احتمالات', desc: 'فرصة الضربة الحرجة +40% لـ5 ثوانٍ', cooldown: 18, duration: 5, icon: '🎲' },
    attackType: 'melee', canStress: true, passiveId: 'lucky_crit',
    passiveDesc: '+10% فرصة ضربة حرجة دائماً',
    hateComment: 'يكرهونك لأنك حسبت الانحراف المعياري بالعقل.',
  },
  {
    id: 'our_knight', name: 'الفارس تبعنا', emoji: '🤺', price: 0, locked: false, unlockStage: 12,
    desc: 'فارس الدفعة. درعه تقيل واندفاعه بيفتح الطريق.',
    attackName: 'طعنة الفارس', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 140, dmg: 13, aspeed: 1.4, mspeed: 175, projSpeed: 430, projCount: 1, critChance: 0.05, critMult: 1.8, magnet: 75, regen: 0 },
    ability: { id: 'knight_charge', name: 'اندفاع الفارس', desc: 'يندفع للأمام ويضرب كل اللي بطريقه ×3 ضرر، مع درع كامل 1.5 ثانية', cooldown: 14, duration: 1.5, icon: '🛡️' },
    attackType: 'melee', canStress: true, passiveId: 'knight_armor',
    passiveDesc: 'يتلقى ضرر أقل بـ15%',
    hateComment: 'يكرهونك لأنك دايماً بتدافع عن الدفعة قدام الدكتور.',
  },
  {
    id: 'smurfs', name: 'سنافر', emoji: '🫐', price: 0, locked: false, unlockStage: 14,
    desc: 'صغير وأزرق، وما بيجي لحاله.',
    attackName: 'توت أزرق', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 85, dmg: 11, aspeed: 1.7, mspeed: 205, projSpeed: 440, projCount: 1, critChance: 0.06, critMult: 1.7, magnet: 80, regen: 0 },
    ability: { id: 'smurf_call', name: 'نداء السنافر', desc: '3 مساعدين زرق بيطلقوا معك لـ8 ثوانٍ', cooldown: 22, duration: 8, icon: '🫐' },
    attackType: 'melee', canStress: true, passiveId: 'small_fast',
    passiveDesc: 'صغير: +10% سرعة حركة',
    hateComment: 'يكرهونك لأنك بتغني لحن السنافر بالمحاضرة.',
  },
  {
    id: 'leak_king', name: 'ملك التسريبات', emoji: '🥷', price: 18000, locked: false,
    desc: 'بيعرف الأسئلة قبل الامتحان. ونقاط الضعف كمان.',
    attackName: 'ورقة مسربة', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 95, dmg: 12, aspeed: 1.6, mspeed: 185, projSpeed: 450, projCount: 1, critChance: 0.06, critMult: 1.8, magnet: 85, regen: 0 },
    ability: { id: 'leak', name: 'تسريب', desc: 'يكشف كل الوحوش 6 ثوانٍ: بيتلقوا ضرر أكثر بـ25%', cooldown: 20, duration: 6, icon: '📄' },
    attackType: 'melee', canStress: true, passiveId: 'leak_xp',
    passiveDesc: '+15% خبرة',
    hateComment: 'يكرهونك لأنك بعت الأسئلة لكل القروب إلا إلهم.',
  },
  {
    id: 'lecture_sleeper', name: 'مقضيها نوم بالمحاضرة', emoji: '😴', price: 0, locked: false, unlockStage: 16,
    desc: 'نايم؟ لا، عم يشحن.',
    attackName: 'شخير', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 120, dmg: 12, aspeed: 1.4, mspeed: 165, projSpeed: 420, projCount: 1, critChance: 0.05, critMult: 1.7, magnet: 75, regen: 0 },
    ability: { id: 'deep_sleep', name: 'غفوة', desc: 'درع كامل 3 ثوانٍ ويرجعله 25% صحة', cooldown: 28, duration: 3, icon: '💤' },
    attackType: 'melee', canStress: true, passiveId: 'nap_regen',
    passiveDesc: 'إذا وقف ثانيتين: +4% صحة كل ثانية',
    hateComment: 'يكرهونك لأنك صحيت على آخر سلايد وفهمت كل شي.',
  },
  {
    id: 'tiger_mouse', name: 'نمر مويس', emoji: '🐯', price: 20000, locked: false,
    desc: 'نمر سريع، ومخالبه بتوجع.',
    attackName: 'مخالب', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 100, dmg: 13, aspeed: 1.7, mspeed: 230, projSpeed: 460, projCount: 1, critChance: 0.07, critMult: 2.2, magnet: 75, regen: 0 },
    ability: { id: 'tiger_rush', name: 'هجمة النمر', desc: '+60% سرعة حركة و+40% سرعة هجوم لـ5 ثوانٍ', cooldown: 18, duration: 5, icon: '🐾' },
    attackType: 'melee', canStress: true, passiveId: 'tiger_claws',
    passiveDesc: 'الضربة الحرجة أقوى (×2.2)',
    hateComment: 'يكرهونك لأنك أسرع واحد بطلع من المحاضرة.',
  },
  {
    id: 'early_leaver', name: 'اللي بيطلع قبل الوقت', emoji: '🏃', price: 0, locked: false, unlockStage: 18,
    desc: 'يعني مخلص كل شي!!! مرة بكل مرحلة.',
    attackName: 'تسليم مبكر', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 90, dmg: 13, aspeed: 1.6, mspeed: 200, projSpeed: 450, projCount: 1, critChance: 0.06, critMult: 1.8, magnet: 80, regen: 0 },
    ability: { id: 'early_finish', name: 'خلّصت!', desc: 'يمسح كل الوحوش العادية مرة وحدة بالمرحلة', cooldown: 0, duration: 0, icon: '✅', oncePerStage: true },
    attackType: 'melee', canStress: true, passiveId: 'prep_sprint',
    passiveDesc: '+30% سرعة حركة بين الموجات',
    hateComment: 'يكرهونك لأنك سلّمت الامتحان بعد ربع ساعة.',
  },
  // ===== 2026-12-19: 13 new characters for stages 21–68, each also opened by its «أن تكون صيدلياً» text =====
  {
    id: 'pharmacy_assistant', name: 'مساعد صيدلي', emoji: '🧑‍🔬', price: 0, locked: false, unlockStage: 23,
    desc: 'بيعرف وين كل علبة بالرف. وبيرتّب وراك.',
    attackName: 'علبة من الرف', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 110, dmg: 14, aspeed: 1.6, mspeed: 185, projSpeed: 440, projCount: 1, critChance: 0.06, critMult: 1.8, magnet: 95, regen: 0.5 },
    ability: { id: 'restock', name: 'تعبئة الرف', desc: 'بيرمي 3 علب إسعاف حواليه (كل وحدة +15% صحة)', cooldown: 24, duration: 0.3, icon: '📦' },
    attackType: 'melee', canStress: true, passiveId: 'assist',
    passiveDesc: '+15% عملات ومدى جمع أكبر',
    hateComment: 'يكرهونك لأنك بتعرف سعر كل دوا من غير ما تشوف.',
  },
  {
    id: 'front_row', name: 'اول صف', emoji: '🙋', price: 0, locked: false, unlockStage: 27,
    desc: 'قاعد بوجه الدكتور. ما في شي بيفوته من قريب.',
    attackName: 'سؤال بآخر المحاضرة', attackDesc: 'أقوى من قريب.',
    stats: { hp: 120, dmg: 15, aspeed: 1.5, mspeed: 180, projSpeed: 430, projCount: 1, critChance: 0.07, critMult: 1.8, magnet: 80, regen: 0 },
    ability: { id: 'raise_hand', name: 'رفع إيده', desc: '+50% ضربة حرجة لـ5 ثوانٍ', cooldown: 18, duration: 5, icon: '✋' },
    attackType: 'melee', canStress: true, passiveId: 'front',
    passiveDesc: '+30% ضرر على الوحوش القريبة (أقل من 180)، −15% على البعيدة',
    hateComment: 'يكرهونك لأنك ذكّرت الدكتور بالواجب.',
  },
  {
    id: 'back_row', name: 'سكان اخر القاعة', emoji: '🥷', price: 0, locked: false, unlockStage: 31,
    desc: 'من آخر القاعة بيشوف كل شي، وما حدا بيشوفه.',
    attackName: 'ورقة مطوية', attackDesc: 'أقوى من بعيد.',
    stats: { hp: 95, dmg: 15, aspeed: 1.5, mspeed: 195, projSpeed: 500, projCount: 1, critChance: 0.08, critMult: 1.9, magnet: 85, regen: 0 },
    ability: { id: 'hide', name: 'اختفاء', desc: 'ما حدا بيقدر يضربه 2.5 ثانية وبيصير أسرع 40%', cooldown: 20, duration: 2.5, icon: '🫥' },
    attackType: 'melee', canStress: true, passiveId: 'back',
    passiveDesc: '+35% ضرر على الوحوش البعيدة (أكثر من 300)',
    hateComment: 'يكرهونك لأنك بتنام وبتنجح.',
  },
  {
    id: 'kicked_out', name: 'مطرود من محاضرة', emoji: '🚪', price: 0, locked: false, unlockStage: 35,
    desc: 'طردوه، فصار يطرد هو.',
    attackName: 'باب بوجهك', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 115, dmg: 15, aspeed: 1.5, mspeed: 200, projSpeed: 440, projCount: 1, critChance: 0.06, critMult: 1.8, magnet: 80, regen: 0 },
    ability: { id: 'kickout', name: 'اطلع برّا!', desc: 'بيطرد كل الوحوش القريبة لبعيد وبيدوّخهم ثانيتين', cooldown: 16, duration: 0.3, icon: '🦶' },
    attackType: 'melee', canStress: true, passiveId: 'kicked',
    passiveDesc: '+20% سرعة حركة',
    hateComment: 'يكرهونك لأنك ضحكت بالمحاضرة والكل طلع معك.',
  },
  {
    id: 'pharaoh', name: 'الفرعون حقنا', emoji: '🤴', price: 0, locked: false, unlockStage: 39,
    desc: 'بيحكي عن حاله بصيغة الجمع. وبيلعن اللي بيقرّب.',
    attackName: 'أمر ملكي', attackDesc: 'طلقتين.',
    stats: { hp: 100, dmg: 12, aspeed: 1.4, mspeed: 175, projSpeed: 430, projCount: 2, critChance: 0.06, critMult: 1.8, magnet: 80, regen: 0 },
    ability: { id: 'curse', name: 'لعنة الفرعون', desc: 'كل وحش بنطاق 320 بيتسمم 5 طبقات وبيبطّأ 40%', cooldown: 20, duration: 0.3, icon: '🏺' },
    attackType: 'melee', canStress: true, passiveId: 'pharaoh',
    passiveDesc: 'طلقتين بكل رمية، بس −15% صحة',
    hateComment: 'يكرهونك لأنك بتحكي «إحنا» وإنت لحالك.',
  },
  {
    id: 'doctora', name: 'دكطورة', emoji: '👩‍⚕️', price: 0, locked: false, unlockStage: 43,
    desc: 'ما بتاخد دوا حدا. بتعالج حالها بحالها.',
    attackName: 'وصفة', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 125, dmg: 15, aspeed: 1.5, mspeed: 180, projSpeed: 440, projCount: 1, critChance: 0.06, critMult: 1.8, magnet: 80, regen: 2.5 },
    ability: { id: 'prescribe', name: 'وصفة مستعجلة', desc: 'بترجّع 35% صحة فوراً', cooldown: 26, duration: 0.3, icon: '📝' },
    attackType: 'melee', canStress: true, passiveId: 'doctora',
    passiveDesc: 'ما بتتعالج من العلب والأكل، بس بتتجدد 2.5 صحة بالثانية',
    hateComment: 'يكرهونك لأنك صححتي لفظ الدكتور.',
  },
  {
    id: 'shepherd', name: 'الراعي', emoji: '🧑‍🌾', price: 0, locked: false, unlockStage: 47,
    desc: 'معه خاروف بيحميه. والوحوش عنده قطيع.',
    attackName: 'عصا الراعي', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 120, dmg: 15, aspeed: 1.5, mspeed: 180, projSpeed: 430, projCount: 1, critChance: 0.06, critMult: 1.8, magnet: 85, regen: 0 },
    ability: { id: 'herd', name: 'لمّ القطيع', desc: 'بيجمع كل الوحوش القريبة بنقطة قدامه وبيبطّأهم 3 ثوانٍ', cooldown: 18, duration: 0.3, icon: '🐑' },
    attackType: 'melee', canStress: true, passiveId: 'sheep',
    passiveDesc: 'الخاروف بيصدّ عنه ضربة كل 10 ثوانٍ',
    hateComment: 'يكرهونك لأنك بتجمّع الدفعة على مشروع وبتختفي.',
  },
  {
    id: 'plant_king', name: 'ملك الزريعة', emoji: '🪴', price: 0, locked: false, unlockStage: 51,
    desc: 'بيبلّش صغير. بس كل موجة بيكبر.',
    attackName: 'بذرة', attackDesc: 'بيكبر مع الموجات.',
    stats: { hp: 115, dmg: 16, aspeed: 1.5, mspeed: 175, projSpeed: 430, projCount: 1, critChance: 0.06, critMult: 1.8, magnet: 80, regen: 0.5 },
    ability: { id: 'roots', name: 'جذور', desc: 'بتمسك كل الوحوش بنطاق 240 ثانيتين ونص', cooldown: 18, duration: 0.3, icon: '🌱' },
    attackType: 'melee', canStress: true, passiveId: 'grow',
    passiveDesc: 'بيبلّش بـ80% ضرر وبيزيد 5% كل موجة (125% بالموجة 10)',
    hateComment: 'يكرهونك لأن نباتاتك عايشة أحسن منهم.',
  },
  {
    id: 'stylish', name: 'المتنسق', emoji: '🕴️', price: 0, locked: false, unlockStage: 55,
    desc: 'كل شي عنده ماتش. حتى الضربة.',
    attackName: 'نظرة من فوق', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 105, dmg: 16, aspeed: 1.6, mspeed: 190, projSpeed: 450, projCount: 1, critChance: 0.1, critMult: 2.0, magnet: 90, regen: 0 },
    ability: { id: 'pose', name: 'بوز', desc: 'كل الوحوش القريبة بتوقف تتفرّج ثانيتين، و+40% حرجة 4 ثوانٍ', cooldown: 20, duration: 4, icon: '📸' },
    attackType: 'melee', canStress: true, passiveId: 'stylish',
    passiveDesc: '+50% عملات، بس كل ضربة بتاكلها بتخسر 20 عملة (تنظيف الأواعي)',
    hateComment: 'يكرهونك لأنك جاي على الامتحان كأنه عرس.',
  },
  {
    id: 'library_lover', name: 'من عشاق المكتبية', emoji: '📚', price: 0, locked: false, unlockStage: 59,
    desc: 'هادي وصبور. كل موجة نظيفة بتزيده علم.',
    attackName: 'كتاب مرجع', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 110, dmg: 16, aspeed: 1.5, mspeed: 180, projSpeed: 440, projCount: 1, critChance: 0.06, critMult: 1.9, magnet: 85, regen: 0 },
    ability: { id: 'quiet', name: 'هدوء!', desc: 'كل الوحوش عالشاشة بتبطّأ 50% وبتسكت 5 ثوانٍ', cooldown: 22, duration: 0.3, icon: '🤫' },
    attackType: 'melee', canStress: true, passiveId: 'library',
    passiveDesc: '+2% ضرر عن كل موجة بتخلّصها بلا ولا ضربة (بيرجع صفر لما تنضرب)',
    hateComment: 'يكرهونك لأنك حجزت أحسن طاولة من الصبح.',
  },
  {
    id: 'drug_dealer', name: 'بياع دوا قد الدنيا', emoji: '🧳', price: 0, locked: false, unlockStage: 63,
    desc: 'عنده من كل شي. والسعر بيتفاوض.',
    attackName: 'عرض خاص', attackDesc: 'هجوم متوازن تلقائي.',
    stats: { hp: 110, dmg: 16, aspeed: 1.6, mspeed: 185, projSpeed: 440, projCount: 1, critChance: 0.07, critMult: 1.8, magnet: 110, regen: 0 },
    ability: { id: 'deal', name: 'صفقة', desc: '8 ثوانٍ: كل وحش بتقتله بيوقّع عملتين زيادة', cooldown: 22, duration: 8, icon: '🤝' },
    attackType: 'melee', canStress: true, passiveId: 'dealer',
    passiveDesc: '+30% عملات',
    hateComment: 'يكرهونك لأنك بعت ملخص ببلاش لحدا وبمصاري للباقي.',
  },
  {
    id: 'made_in_china', name: 'كله صيني', emoji: '🏮', price: 0, locked: false, unlockStage: 67,
    desc: 'قوي كتير… لموجة وحدة. بعدين بيبلّش يخرب.',
    attackName: 'نسخة طبق الأصل', attackDesc: 'إحصائيات عالية بس بتنكسر.',
    stats: { hp: 150, dmg: 22, aspeed: 2.0, mspeed: 215, projSpeed: 480, projCount: 1, critChance: 0.1, critMult: 2.0, magnet: 90, regen: 0 },
    ability: { id: 'copy', name: 'نسخ', desc: '+2 طلقات لـ5 ثوانٍ', cooldown: 18, duration: 5, icon: '📠' },
    attackType: 'melee', canStress: true, passiveId: 'china',
    passiveDesc: 'كل موجة وحدة من إحصائياته بتنكسر (−20%)',
    hateComment: 'يكرهونك لأن شاحنك خرب بأول يوم.',
  },
  {
    id: 'jamed', name: 'الصيدلي الجامد', emoji: '🗿', price: 0, locked: false, secretCode: 'JAMED60', codeAfter: 60,
    desc: 'ما بيتوتر. ما بيتأثر. ما بيرمش. كود سري بعد المرحلة 60.',
    attackName: 'نظرة جامدة', attackDesc: 'هجوم متوازن قوي.',
    stats: { hp: 165, dmg: 20, aspeed: 1.75, mspeed: 200, projSpeed: 470, projCount: 1, critChance: 0.1, critMult: 2.0, magnet: 95, regen: 1 },
    ability: { id: 'stone_stare', name: 'النظرة الجامدة', desc: 'كل الوحوش بتتجمد 4 ثوانٍ', cooldown: 26, duration: 4, icon: '🗿' },
    attackType: 'melee', canStress: false, passiveId: 'jamed',
    passiveDesc: '+10% لكل شي، وما في شي بيبطّأه',
    hateComment: 'يكرهونك لأنك خلّصت الامتحان ووجهك ما تغيّر.',
  },
];

// ---------------- Weapons (20) ----------------
export const WEAPONS = [
  { id: 'feathers',      name: 'ريش',            price: 0,    icon: '🪶', desc: 'لا تأثير — سلاح البداية.', effect: null, locked: false },
  { id: 'test_tube',     name: 'أنبوب اختبار',  price: 3000, icon: '🧪', desc: 'عند الإصابة يؤذي الأعداء في نطاق صغير مع تأثير مرئي.', effect: 'aoe_on_hit', locked: false },
  { id: 'book',          name: 'كتاب',           price: 0,    icon: '📕', desc: 'بعد الإصابة: إبطاء 30% + اختراق +1. يُفتح بإنهاء المرحلة 1.', effect: 'slow_pierce', locked: false, unlockStage: 1 },
  { id: 'conical_flask', name: 'قمع مخروطي',     price: 6000, icon: '⚗️', desc: 'ينكسر عند الإصابة ويصنع منطقة ضرر 1.5ث (10% ضرر اللاعب، لا تتراكم).', effect: 'zone_dmg', locked: false },
  { id: 'hard_eggs',     name: 'بيض مسلوق',      price: 5000, icon: '🥚', desc: 'المقذوفات تدفع الأعداء للخلف + اختراق +2.', effect: 'knockback_pierce', locked: false },
  { id: 'butterfly',     name: 'الفراشة',        price: 7000, icon: '🦋', desc: 'عند الإصابة ترتد مرة واحدة لأقرب هدف بـ30% من ضرر المقذوف. تُفتح بإنهاء المرحلة 2.', effect: 'bounce', locked: false, unlockStage: 2 },
  { id: 'glitter_stream',name: 'تيار البريق',    price: 8000, icon: '✨', desc: 'ضرر منخفض لكن سرعة هجوم عالية جداً.', effect: null, locked: false, dmgMult: 0.5, aspeedMult: 2.2 },
  { id: 'ball',          name: 'الكرة',          price: 9000, icon: '⚽', desc: 'كل ضربة متتالية على نفس الهدف تزيد الضرر 5% (يُعاد ضبطها بعد ثانيتين). تُفتح بإنهاء المرحلة 3.', effect: 'combo_stack', locked: false, unlockStage: 3 },
  { id: 'fimsh',         name: 'fimsh',          price: 10000,icon: '🐟', desc: 'عند الإصابة يبطّئ الهدف 20%.', effect: 'slow_20', locked: false },
  { id: 'hurricane',     name: 'الإعصار',        price: 11000,icon: '🌪️', desc: 'رصاصة بطيئة تخترق كل الوحوش وتبطّئها 15% (سرعة هجوم بطيئة جداً).', effect: 'pierce_slow', locked: false, aspeedMult: 0.5, projSpeedMult: 0.6, dmgMult: 1.4 },
  { id: 'meteor_staff',  name: 'عصا النيزك',     price: 12000,icon: '☄️', desc: 'لا تطلق رصاصات بل تنشئ منطقة تنفجر بعد 1.5 ثانية وتؤذي كل من بداخلها (سرعة بطيئة، ضرر عالٍ).', effect: 'meteor_aoe', locked: false, aspeedMult: 0.45, dmgMult: 3.5 },
  { id: 'block',         name: 'الكتلة',         price: 13000,icon: '🧱', desc: 'ضرر عالٍ جداً وسرعة بطيئة جداً، تدفع الوحش العادي إلى حافة الخريطة (لا يعمل على النخبة أو الزعماء). تُفتح بإنهاء المرحلة 4.', effect: 'edge_knockback', locked: false, unlockStage: 4, aspeedMult: 0.3, dmgMult: 4.0, projSpeedMult: 0.5 },
  { id: 'peashooter',    name: 'قاذف البازلاء',  price: 14000,icon: '🫛', desc: 'بعد تأخير تنقسم الطلقة الأصلية إلى طلقتين بنفس ضرر الطلقة الأولى (لا تنقسم مرة أخرى).', effect: 'split_shot', locked: false },
  // ===== 2026-11-26 update: 7 new weapons, names from the «أن تكون صيدلياً» texts =====
  { id: 'scanner',       name: 'سكانر',          price: 15000,icon: '📠', desc: 'بيعلّم الوحش 4 ثوانٍ: ضرره +25% من كل الضربات.', effect: 'mark', locked: false },
  { id: 'knives',        name: 'سكاكين سكاكين',  price: 0,    icon: '🔪', desc: '5 سكاكين مروحة، مدى قصير، كل وحدة 55% ضرر.', effect: 'fan_knives', locked: false, unlockStage: 11 },
  { id: 'freezer',       name: 'فريزر',           price: 16000,icon: '🧊', desc: 'فرصة 15% يجمّد الوحش ثانية.', effect: 'freeze_chance', locked: false },
  { id: 'toxic_potion',  name: 'جرعة الإحباط التوكسيك', price: 0, icon: '🫗', desc: 'سمّ بيتراكم 5 مرات، كل طبقة 8% ضرر بالثانية.', effect: 'poison_stack', locked: false, unlockStage: 13 },
  { id: 'zoom',          name: 'زووووم',          price: 18000,icon: '🚀', desc: 'رصاصة أسرع، ضررها بيزيد مع المسافة حتى ×2.', effect: 'range_dmg', locked: false, projSpeedMult: 1.3 },
  { id: 'sticker_vacuum',name: 'شفاطة ستيكرات',  price: 0,    icon: '🧲', desc: 'بتشفط الوحوش القريبة، ومدى جمع الجوائز أكبر.', effect: 'vacuum', locked: false, unlockStage: 15, magnetBonus: 45 },
  { id: 'chromatography',name: 'Chromatography',  price: 0,    icon: '🌈', desc: 'بتنقسم لـ3 ألوان: حرق، إبطاء، سم.', effect: 'chroma', locked: false, unlockStage: 17 },
  // ===== 2026-12-19: 13 new weapons for stages 21–68, each also opened by its «أن تكون صيدلياً» text =====
  { id: 'coffee_diet',   name: 'دايت القهوة',    price: 0, icon: '☕', desc: 'رشق سريع جداً بضرر خفيف: ما في سكر، بس في كافيين.', effect: null, locked: false, unlockStage: 22, dmgMult: 0.4, aspeedMult: 2.8 },
  { id: 'fluid',         name: 'حطيتها فلويد',   price: 0, icon: '💧', desc: 'طلقة سريعة بتنقسم لاثنتين، كل وحدة 60% ضرر.', effect: 'split_shot', locked: false, unlockStage: 26, dmgMult: 0.6, projSpeedMult: 1.4 },
  { id: 'heater',        name: 'صوبة',            price: 0, icon: '🔥', desc: 'هالة نار حواليك بتحرق كل وحش قريب (35% ضرر كل نص ثانية)، والطلقات 70% ضرر.', effect: 'heater', locked: false, unlockStage: 30, dmgMult: 0.7 },
  { id: 'gum',           name: 'علكة',            price: 0, icon: '🫧', desc: 'بتلزق الوحش 3 ثوانٍ (−80% سرعة) وبتلزقه بأقرب وحش جنبه.', effect: 'gum', locked: false, unlockStage: 34 },
  { id: 'wrong_chat',    name: 'شات غلط',         price: 0, icon: '💬', desc: 'الرسالة بتوصل لثلاث وحوش كمان قريبين، كل واحد 60% ضرر.', effect: 'wrong_chat', locked: false, unlockStage: 38, dmgMult: 0.85 },
  { id: 'respect',       name: 'Respect +99',     price: 0, icon: '🫡', desc: 'كل وحش بتقتله بيرجّعلك 1% من صحتك.', effect: 'respect', locked: false, unlockStage: 42 },
  { id: 'party',         name: 'حفلة',            price: 0, icon: '🎉', desc: 'فرصة 30% عند الإصابة تنفجر كونفيتي: 6 شظايا كل وحدة 40% ضرر.', effect: 'party', locked: false, unlockStage: 46 },
  { id: 'stickers',      name: 'ستيكراتنا',       price: 0, icon: '🏷️', desc: 'كل إصابة بتلزق ستيكر عالأرض 3 ثوانٍ بيأذي اللي بيدوس عليه.', effect: 'stickers', locked: false, unlockStage: 50, dmgMult: 0.85 },
  { id: 'seven',         name: 'سبعة',            price: 0, icon: '7️⃣', desc: 'كل طلقة بتأثير غير: انفجار، إبطاء، تجميد، سم، علامة، دفع، ارتداد… وبترجع.', effect: 'seven', locked: false, unlockStage: 54 },
  { id: 'shush',         name: 'بنفع تسكت',       price: 0, icon: '🤫', desc: 'بيسكّت قدرات الوحش 3 ثوانٍ (الزعيم ثانية ونص): لا رمي ولا مهارات.', effect: 'shush', locked: false, unlockStage: 58 },
  { id: 'man_up',        name: 'خليك زلمي',       price: 0, icon: '💪', desc: 'إذا وقفت ثابت ثانية ونص، الطلقة الجاية ×6 ضرر وكبيرة.', effect: 'man_up', locked: false, unlockStage: 62 },
  { id: 'new_flag',      name: 'علم جديد',        price: 0, icon: '🚩', desc: 'بيعلّم الوحش (+25% ضرر)، بيرتد لأقرب وحش، وبيتفرّق لـ3 ألوان.', effect: 'new_flag', locked: false, unlockStage: 66 },
  { id: 'golden_whats',  name: 'الواتس الذهبي',   price: 0, icon: '📲', desc: 'كل 10 ثوانٍ رسالة ذهبية بتضرب كل وحش عالشاشة ×3 ضرر (الزعيم ×1.5). كود سري بعد المرحلة 40.', effect: 'golden_whats', locked: false, secretCode: 'GOLDENWHATS40', codeAfter: 40, dmgMult: 1.2 },
];

// the «أن تكون صيدلياً» text that also opens each new character / weapon (src/lib/megaTextUnlocks.js)
for (const item of [...CHARACTERS, ...WEAPONS]) if (MEGA_TEXT_UNLOCKS[item.id]) item.textUnlock = MEGA_TEXT_UNLOCKS[item.id];

// ---------------- Monsters (global pool) ----------------
// behaviors: melee, ranged, charge, split, heal, explode
export const MONSTERS = [
  { id: 'germ',     emoji: '🦠', hp: 18,  speed: 77,  dmg: 6,  r: 16, xp: 3,  color: '#22c55e', behavior: 'melee',   name: 'جرثومة' },
  { id: 'rat',      emoji: '🐀', hp: 26,  speed: 105, dmg: 8,  r: 18, xp: 4,  color: '#a78bfa', behavior: 'melee',   name: 'فأر' },
  { id: 'bat',      emoji: '🦇', hp: 14,  speed: 132, dmg: 7,  r: 15, xp: 3,  color: '#64748b', behavior: 'melee',   name: 'خفاش' },
  { id: 'blob',     emoji: '🧪', hp: 40,  speed: 61,  dmg: 10, r: 20, xp: 6,  color: '#06b6d4', behavior: 'melee',   name: 'نقطة هلام' },
  { id: 'zombie',   emoji: '🧟', hp: 70,  speed: 50,  dmg: 14, r: 22, xp: 9,  color: '#84cc16', behavior: 'melee',   name: 'زومبي' },
  { id: 'skull',    emoji: '💀', hp: 50,  speed: 88,  dmg: 12, r: 19, xp: 7,  color: '#e2e8f0', behavior: 'melee',   name: 'جمجمة' },
  // ranged
  { id: 'syringe',  emoji: '💉', hp: 30,  speed: 55,  dmg: 8,  r: 16, xp: 5,  color: '#ef4444', behavior: 'ranged',  name: 'حقّانة قاتلة', projColor: '#f87171' },
  { id: 'pill',     emoji: '💊', hp: 34,  speed: 61,  dmg: 9,  r: 17, xp: 6,  color: '#3b82f6', behavior: 'ranged',  name: 'حبة قاذفة', projColor: '#60a5fa' },
  // special abilities
  { id: 'charger',  emoji: '🐂', hp: 45,  speed: 66,  dmg: 12, r: 20, xp: 7,  color: '#f97316', behavior: 'charge',  name: 'مُقتحم' },
  { id: 'splitter', emoji: '🫧', hp: 30,  speed: 72,  dmg: 8,  r: 18, xp: 6,  color: '#14b8a6', behavior: 'split',   name: 'منقسم' },
  { id: 'healer',   emoji: '👼', hp: 40,  speed: 77,  dmg: 6,  r: 18, xp: 8,  color: '#fbbf24', behavior: 'heal',   name: 'مُعالج' },
  { id: 'exploder', emoji: '💣', hp: 25,  speed: 88,  dmg: 15, r: 18, xp: 5,  color: '#dc2626', behavior: 'explode', name: 'متفجر' },

  // ===== Stage 3 — صيدلية الظلام (dark pharmacy) =====
  { id: 'shadow_bat',  emoji: '🦇', hp: 16, speed: 145, dmg: 7,  r: 15, xp: 4, color: '#64748b', behavior: 'zigzag',  name: 'خفاش الظلام' },
  { id: 'wraith',      emoji: '👻', hp: 30, speed: 95,  dmg: 9,  r: 17, xp: 6, color: '#cbd5e1', behavior: 'phase',    name: 'شبح' },
  { id: 'cursed_skull',emoji: '💀', hp: 28, speed: 80,  dmg: 8,  r: 17, xp: 6, color: '#e2e8f0', behavior: 'orbit',    name: 'جمجمة ملعونة', projColor:'#a855f7', projEmoji:'🔮' },
  { id: 'shadow_mage', emoji: '🧙', hp: 34, speed: 70,  dmg: 14, r: 18, xp: 8, color: '#7c3aed', behavior: 'sniper',   name: 'ساحر الظلام', projColor:'#a855f7', projEmoji:'➶' },
  { id: 'phantom',     emoji: '🌫️', hp: 22, speed: 110, dmg: 8,  r: 16, xp: 5, color: '#94a3b8', behavior: 'teleport', name: 'طيف خافت' },
  { id: 'bone_pile',   emoji: '🦴', hp: 50, speed: 60,  dmg: 10, r: 20, xp: 8, color: '#d4d4d8', behavior: 'summon',   name: 'كومة عظام' },
  { id: 'reaper',      emoji: '⚰️', hp: 40, speed: 90,  dmg: 12, r: 19, xp: 8, color: '#475569', behavior: 'leech',    name: 'حاصد' },
  // ===== Stage 4 — غابة الفطريات (fungal forest) =====
  { id: 'spore_shroom',emoji: '🍄', hp: 30, speed: 70,  dmg: 9,  r: 18, xp: 6, color: '#f97316', behavior: 'spread',   name: 'فطر البوغ', projColor:'#84cc16', projEmoji:'•' },
  { id: 'fungal_archer',emoji:'🏹',hp: 26, speed: 75,  dmg: 8,  r: 16, xp: 5, color: '#65a30d', behavior: 'ranged',   name: 'رامي فطري', projColor:'#84cc16', projEmoji:'🌿' },
  { id: 'mycelium',    emoji: '🌱', hp: 36, speed: 65,  dmg: 8,  r: 18, xp: 6, color: '#16a34a', behavior: 'web',      name: 'ميسيليوم' },
  { id: 'fungal_zombie',emoji:'🧟', hp: 60, speed: 55,  dmg: 12, r: 21, xp: 9, color: '#84cc16', behavior: 'melee',    name: 'زومبي فطري' },
  { id: 'spore_bloom', emoji: '🌸', hp: 34, speed: 60,  dmg: 8,  r: 18, xp: 7, color: '#f472b6', behavior: 'summon',   name: 'تفتح البوغ' },
  { id: 'rot_pod',     emoji: '🫛', hp: 24, speed: 95,  dmg: 14, r: 17, xp: 5, color: '#a3e635', behavior: 'explode',  name: 'جراب التعفن' },
  { id: 'mold_golem',  emoji: '🪨', hp: 90, speed: 45,  dmg: 14, r: 24, xp: 12,color: '#52525b', behavior: 'tank',     name: 'غولم العفن' },
  // ===== Stage 5 — كهف البلورات (crystal cave) =====
  { id: 'crystal_shard',emoji:'💎', hp: 26, speed: 80,  dmg: 9,  r: 16, xp: 6, color: '#38bdf8', behavior: 'spread',   name: 'شظية بلورية', projColor:'#7dd3fc', projEmoji:'🔹' },
  { id: 'prism_eye',   emoji: '👁️', hp: 40, speed: 55,  dmg: 16, r: 19, xp: 9, color: '#06b6d4', behavior: 'laser',    name: 'عين المنشور', projColor:'#22d3ee', projEmoji:'⟶' },
  { id: 'gem_golem',   emoji: '🔷', hp: 100,speed: 42,  dmg: 15, r: 25, xp: 13,color: '#3b82f6', behavior: 'tank',     name: 'غولم الجوهرة' },
  { id: 'shardling',   emoji: '🔸', hp: 22, speed: 110, dmg: 7,  r: 14, xp: 4, color: '#fbbf24', behavior: 'split',    name: 'شظية صغيرة' },
  { id: 'crystal_wisp',emoji: '✨', hp: 20, speed: 120, dmg: 8,  r: 15, xp: 5, color: '#e0f2fe', behavior: 'teleport', name: 'وميض بلوري' },
  { id: 'mirror_mimic',emoji: '🪞', hp: 46, speed: 100, dmg: 13, r: 19, xp: 8, color: '#94a3b8', behavior: 'mimic',    name: 'مقلد المرآة' },
  { id: 'quartz_beetle',emoji:'🪲',hp: 44, speed: 75,  dmg: 11, r: 18, xp: 7, color: '#f59e0b', behavior: 'charge',   name: 'خنفساء الكوارتز' },
  // ===== Stage 6 — مصنع الأدوية (drug factory) =====
  { id: 'pill_bot',    emoji: '💊', hp: 30, speed: 75,  dmg: 9,  r: 17, xp: 6, color: '#3b82f6', behavior: 'ranged',   name: 'روبوب الحبوب', projColor:'#60a5fa', projEmoji:'💊' },
  { id: 'syringe_drone',emoji:'💉',hp: 32, speed: 70,  dmg: 15, r: 17, xp: 8, color: '#ef4444', behavior: 'sniper',   name: 'طائرة الحقن', projColor:'#f87171', projEmoji:'➶' },
  { id: 'conveyor_blob',emoji:'🧪',hp: 38, speed: 70,  dmg: 10, r: 19, xp: 6, color: '#06b6d4', behavior: 'melee',    name: 'هلام الناقل' },
  { id: 'chem_tank',   emoji: '🛢️', hp: 28, speed: 90,  dmg: 16, r: 18, xp: 6, color: '#f59e0b', behavior: 'explode',  name: 'خزان كيميائي' },
  { id: 'gear_spinner',emoji: '⚙️', hp: 48, speed: 60,  dmg: 11, r: 20, xp: 8, color: '#71717a', behavior: 'shield',   name: 'ترس دوّار' },
  { id: 'valve_leak',  emoji: '🚿', hp: 30, speed: 65,  dmg: 8,  r: 17, xp: 6, color: '#22d3ee', behavior: 'web',      name: 'تسرب الصمام' },
  { id: 'robot_arm',   emoji: '🦾', hp: 54, speed: 58,  dmg: 13, r: 21, xp: 9, color: '#a1a1aa', behavior: 'stomp',    name: 'ذراع روبوت' },
  // ===== Stage 7 — المقبرة الملوثة (polluted graveyard) =====
  { id: 'bone_archer', emoji: '🏹', hp: 28, speed: 78,  dmg: 9,  r: 16, xp: 6, color: '#e2e8f0', behavior: 'ranged',   name: 'رامي العظام', projColor:'#e2e8f0', projEmoji:'🦴' },
  { id: 'necro_mage',  emoji: '🔮', hp: 36, speed: 68,  dmg: 10, r: 18, xp: 8, color: '#a855f7', behavior: 'spread',   name: 'ساحر الموت', projColor:'#c084fc', projEmoji:'☠️' },
  { id: 'grave_wraith',emoji: '🪦', hp: 24, speed: 115, dmg: 9,  r: 16, xp: 6, color: '#64748b', behavior: 'teleport', name: 'شبح القبر' },
  { id: 'tomb_warden', emoji: '⚱️', hp: 70, speed: 50,  dmg: 12, r: 22, xp: 10,color: '#a8a29e', behavior: 'shield',   name: 'حارس القبر' },
  { id: 'plague_rat',  emoji: '🐀', hp: 34, speed: 100, dmg: 10, r: 17, xp: 6, color: '#84cc16', behavior: 'leech',    name: 'فأر الطاعون' },
  { id: 'cursed_urn',  emoji: '🏺', hp: 26, speed: 92,  dmg: 15, r: 17, xp: 6, color: '#b45309', behavior: 'explode',  name: 'جرة ملعونة' },
  { id: 'spirit_chain',emoji: '⛓️', hp: 42, speed: 60,  dmg: 10, r: 19, xp: 8, color: '#7c3aed', behavior: 'pull',     name: 'سلسلة الأرواح' },
  // ===== Stage 8 — مختبر الفيروسات (virus lab) =====
  { id: 'spike_cell',  emoji: '🦔', hp: 30, speed: 78,  dmg: 9,  r: 17, xp: 6, color: '#f97316', behavior: 'spread',   name: 'خلية شائكة', projColor:'#fb923c', projEmoji:'🔺' },
  { id: 'plasma_blob', emoji: '🔵', hp: 32, speed: 72,  dmg: 9,  r: 18, xp: 7, color: '#3b82f6', behavior: 'orbit',    name: 'هلام البلازما', projColor:'#60a5fa', projEmoji:'🔵' },
  { id: 'virus_swarm', emoji: '🦠', hp: 20, speed: 120, dmg: 7,  r: 14, xp: 4, color: '#22c55e', behavior: 'split',    name: 'سرب فيروسي' },
  { id: 'cell_divider',emoji: '🧫', hp: 50, speed: 60,  dmg: 10, r: 20, xp: 9, color: '#14b8a6', behavior: 'clone',    name: 'خلية منقسمة' },
  { id: 'mutant',      emoji: '🧬', hp: 48, speed: 80,  dmg: 13, r: 20, xp: 8, color: '#a3e635', behavior: 'charge',   name: 'طافر' },
  { id: 'dna_helix',   emoji: '🧲', hp: 40, speed: 58,  dmg: 9,  r: 19, xp: 8, color: '#6366f1', behavior: 'pull',     name: 'لولب الحمض' },
  { id: 'infection',  emoji: '🤢', hp: 38, speed: 88,  dmg: 11, r: 18, xp: 7, color: '#84cc16', behavior: 'leech',    name: 'عدوى' },
  // ===== Stage 9 — برج السموم (toxin tower) =====
  { id: 'venom_spitter',emoji:'🐍', hp: 30, speed: 80,  dmg: 10, r: 17, xp: 6, color: '#16a34a', behavior: 'ranged',   name: 'بصّاق السم', projColor:'#22c55e', projEmoji:'🐍' },
  { id: 'poison_dart', emoji: '🎯', hp: 30, speed: 72,  dmg: 16, r: 16, xp: 8, color: '#65a30d', behavior: 'sniper',   name: 'سهم السم', projColor:'#84cc16', projEmoji:'➶' },
  { id: 'gas_cloud',   emoji: '☁️', hp: 40, speed: 55,  dmg: 8,  r: 20, xp: 7, color: '#9ca3af', behavior: 'web',      name: 'سحابة غاز' },
  { id: 'toxic_bloom', emoji: '🌵', hp: 28, speed: 88,  dmg: 16, r: 18, xp: 6, color: '#16a34a', behavior: 'explode',  name: 'تفتح سام' },
  { id: 'acid_pool',   emoji: '🧪', hp: 36, speed: 75,  dmg: 11, r: 18, xp: 7, color: '#22c55e', behavior: 'burrow',   name: 'بركة حمض' },
  { id: 'sludge_beast',emoji: '🟢', hp: 95, speed: 44,  dmg: 15, r: 24, xp: 12,color: '#15803d', behavior: 'tank',     name: 'وحل الوحش' },
  { id: 'venom_leech', emoji: '🩸', hp: 42, speed: 92,  dmg: 12, r: 18, xp: 8, color: '#dc2626', behavior: 'leech',    name: 'علق السم' },
  // ===== Stage 10 — عرش التنين (dragon throne) =====
  { id: 'fire_imp',    emoji: '👹', hp: 32, speed: 80,  dmg: 11, r: 18, xp: 7, color: '#ef4444', behavior: 'spread',   name: 'شيطان النار', projColor:'#f97316', projEmoji:'🔥' },
  { id: 'ember_wyrm',  emoji: '🐲', hp: 38, speed: 70,  dmg: 18, r: 20, xp: 10,color: '#f97316', behavior: 'sniper',   name: 'دودة الجمر', projColor:'#fb923c', projEmoji:'➶' },
  { id: 'lava_beast',  emoji: '🌋', hp: 30, speed: 90,  dmg: 18, r: 19, xp: 7, color: '#dc2626', behavior: 'explode',  name: 'وحش الحمم' },
  { id: 'shadow_drake',emoji:'🐉', hp: 30, speed: 118, dmg: 12, r: 19, xp: 8, color: '#475569', behavior: 'teleport', name: 'تنين الظل' },
  { id: 'inferno_golem',emoji:'🔥',hp: 110,speed: 46,  dmg: 16, r: 26, xp: 14,color: '#b91c1c', behavior: 'tank',     name: 'غولم الجحيم' },
  { id: 'phoenix',    emoji: '🦅', hp: 55, speed: 75,  dmg: 12, r: 20, xp: 10,color: '#f59e0b', behavior: 'clone',    name: 'العنقاء' },
  { id: 'soul_reaper', emoji: '💀', hp: 46, speed: 95,  dmg: 14, r: 19, xp: 10,color: '#7c3aed', behavior: 'leech',    name: 'حاصد الأرواح' },
  // ===== Stage 11 — قاعة الامتحان النهائي (2026-11-26) =====
  { id: 'cheat_sheet', emoji: '📝', hp: 34, speed: 135, dmg: 9, r: 15, xp: 5, color: '#e5e7eb', behavior: 'zigzag', name: 'ورقة غش' },
  { id: 'clock_bomb', emoji: '⏰', hp: 48, speed: 72, dmg: 13, r: 19, xp: 8, color: '#f59e0b', behavior: 'charge', name: 'ساعة الوقت' },
  { id: 'proctor_eye', emoji: '👀', hp: 38, speed: 68, dmg: 15, r: 18, xp: 8, color: '#ef4444', behavior: 'sniper', name: 'عين المراقب', projColor:'#f87171', projEmoji:'❗' },
  { id: 'eraser', emoji: '🧽', hp: 42, speed: 96, dmg: 10, r: 18, xp: 6, color: '#fbbf24', behavior: 'melee', name: 'ممحاة' },
  { id: 'red_pen', emoji: '🖊️', hp: 34, speed: 78, dmg: 10, r: 16, xp: 6, color: '#dc2626', behavior: 'ranged', name: 'قلم أحمر', projColor:'#ef4444', projEmoji:'✖️' },
  { id: 'exam_paper', emoji: '📄', hp: 36, speed: 82, dmg: 9, r: 17, xp: 6, color: '#f8fafc', behavior: 'split', name: 'ورقة أسئلة' },
  { id: 'failing_grade', emoji: '📉', hp: 125, speed: 44, dmg: 15, r: 24, xp: 13, color: '#b91c1c', behavior: 'tank', name: 'علامة راسبة' },
  // ===== Stage 12 — عدا مختبر بوتني (2026-11-26) =====
  { id: 'thorn_bush', emoji: '🌿', hp: 38, speed: 72, dmg: 9, r: 18, xp: 6, color: '#22c55e', behavior: 'spread', name: 'شجيرة الشوك', projColor:'#4ade80', projEmoji:'🌱' },
  { id: 'seed_pod', emoji: '🌰', hp: 32, speed: 92, dmg: 9, r: 16, xp: 6, color: '#a16207', behavior: 'split', name: 'بذرة منقسمة' },
  { id: 'fern_guard', emoji: '🪴', hp: 78, speed: 52, dmg: 12, r: 21, xp: 10, color: '#16a34a', behavior: 'shield', name: 'سرخس حارس' },
  { id: 'pollen_cloud', emoji: '🌼', hp: 36, speed: 66, dmg: 8, r: 18, xp: 7, color: '#facc15', behavior: 'web', name: 'غبار الطلع' },
  { id: 'flytrap', emoji: '🌺', hp: 50, speed: 94, dmg: 12, r: 18, xp: 8, color: '#ec4899', behavior: 'leech', name: 'نبتة آكلة' },
  { id: 'wilted_rose', emoji: '🥀', hp: 42, speed: 76, dmg: 11, r: 18, xp: 7, color: '#be123c', behavior: 'burrow', name: 'وردة ذابلة' },
  { id: 'old_tree', emoji: '🌳', hp: 135, speed: 42, dmg: 16, r: 25, xp: 14, color: '#15803d', behavior: 'tank', name: 'شجرة عتيقة' },
  // ===== Stage 13 — المكتبة المسكونة (2026-11-26) =====
  { id: 'flying_book', emoji: '📖', hp: 36, speed: 86, dmg: 10, r: 17, xp: 6, color: '#a78bfa', behavior: 'ranged', name: 'كتاب طاير', projColor:'#c4b5fd', projEmoji:'📄' },
  { id: 'shush_ghost', emoji: '🤫', hp: 38, speed: 100, dmg: 9, r: 17, xp: 7, color: '#e2e8f0', behavior: 'phase', name: 'شبح شششش' },
  { id: 'bookworm', emoji: '🐛', hp: 46, speed: 92, dmg: 11, r: 18, xp: 7, color: '#84cc16', behavior: 'melee', name: 'دودة كتب' },
  { id: 'encyclopedia', emoji: '📚', hp: 140, speed: 42, dmg: 16, r: 25, xp: 14, color: '#7c3aed', behavior: 'tank', name: 'موسوعة' },
  { id: 'ink_blot', emoji: '🖋️', hp: 36, speed: 66, dmg: 9, r: 18, xp: 7, color: '#1e3a8a', behavior: 'web', name: 'بقعة حبر' },
  { id: 'bookmark', emoji: '🔖', hp: 28, speed: 142, dmg: 8, r: 14, xp: 5, color: '#f43f5e', behavior: 'zigzag', name: 'فاصل كتاب' },
  { id: 'old_scroll', emoji: '📜', hp: 38, speed: 72, dmg: 10, r: 18, xp: 7, color: '#d97706', behavior: 'orbit', name: 'مخطوطة قديمة', projColor:'#fbbf24', projEmoji:'✉️' },
  // ===== Stage 14 — الطابق الثالث 7 ونص (2026-11-26) =====
  { id: 'corridor_fly', emoji: '🪰', hp: 30, speed: 142, dmg: 8, r: 14, xp: 5, color: '#64748b', behavior: 'zigzag', name: 'ذبابة الممر' },
  { id: 'shadow_student', emoji: '👤', hp: 36, speed: 116, dmg: 10, r: 17, xp: 7, color: '#334155', behavior: 'teleport', name: 'ظل طالب' },
  { id: 'lost_candle', emoji: '🕯️', hp: 32, speed: 96, dmg: 19, r: 17, xp: 6, color: '#fde68a', behavior: 'explode', name: 'شمعة تايهة' },
  { id: 'locked_door', emoji: '🚪', hp: 85, speed: 50, dmg: 13, r: 22, xp: 10, color: '#92400e', behavior: 'shield', name: 'باب مقفول' },
  { id: 'janitor_mop', emoji: '🧹', hp: 54, speed: 76, dmg: 13, r: 19, xp: 8, color: '#a3a3a3', behavior: 'charge', name: 'ممسحة الآذن' },
  { id: 'old_locker', emoji: '🗄️', hp: 75, speed: 55, dmg: 14, r: 22, xp: 10, color: '#6b7280', behavior: 'stomp', name: 'خزانة قديمة' },
  { id: 'stairs_cat', emoji: '🐈‍⬛', hp: 46, speed: 102, dmg: 12, r: 18, xp: 8, color: '#18181b', behavior: 'leech', name: 'قطة الدرج' },
  // ===== Stage 15 — كافتيريا الكلية (2026-11-26) =====
  { id: 'falafel', emoji: '🧆', hp: 34, speed: 96, dmg: 19, r: 17, xp: 6, color: '#a16207', behavior: 'explode', name: 'فلافل متفجرة' },
  { id: 'hot_tea', emoji: '☕', hp: 38, speed: 70, dmg: 10, r: 18, xp: 7, color: '#92400e', behavior: 'spread', name: 'شاي مغلي', projColor:'#fbbf24', projEmoji:'💧' },
  { id: 'hummus_plate', emoji: '🥣', hp: 145, speed: 42, dmg: 16, r: 25, xp: 14, color: '#eab308', behavior: 'tank', name: 'صحن حمص' },
  { id: 'shawarma', emoji: '🌯', hp: 55, speed: 78, dmg: 14, r: 19, xp: 9, color: '#c2410c', behavior: 'charge', name: 'شاورما' },
  { id: 'fries', emoji: '🍟', hp: 32, speed: 92, dmg: 9, r: 16, xp: 6, color: '#facc15', behavior: 'split', name: 'بطاطا مقلية' },
  { id: 'cola', emoji: '🥤', hp: 36, speed: 78, dmg: 11, r: 17, xp: 7, color: '#dc2626', behavior: 'ranged', name: 'كولا', projColor:'#f87171', projEmoji:'🫧' },
  { id: 'sandwich', emoji: '🥪', hp: 50, speed: 90, dmg: 12, r: 18, xp: 8, color: '#f59e0b', behavior: 'melee', name: 'ساندويش' },
  // ===== Stage 16 — سيرفر التسجيل (2026-11-26) =====
  { id: 'glitch_bug', emoji: '🐞', hp: 32, speed: 96, dmg: 9, r: 16, xp: 6, color: '#ef4444', behavior: 'split', name: 'باج' },
  { id: 'popup_window', emoji: '🪟', hp: 36, speed: 112, dmg: 10, r: 17, xp: 7, color: '#38bdf8', behavior: 'teleport', name: 'نافذة منبثقة' },
  { id: 'endless_loading', emoji: '⌛', hp: 88, speed: 50, dmg: 13, r: 22, xp: 10, color: '#a3a3a3', behavior: 'shield', name: 'تحميل لا ينتهي' },
  { id: 'spam_bot', emoji: '🤖', hp: 38, speed: 78, dmg: 11, r: 17, xp: 7, color: '#94a3b8', behavior: 'ranged', name: 'بوت سبام', projColor:'#60a5fa', projEmoji:'⚡' },
  { id: 'captcha', emoji: '🧩', hp: 50, speed: 96, dmg: 14, r: 19, xp: 9, color: '#22c55e', behavior: 'mimic', name: 'كابتشا' },
  { id: 'tangled_cable', emoji: '🔌', hp: 46, speed: 62, dmg: 11, r: 19, xp: 8, color: '#facc15', behavior: 'pull', name: 'كابل ملخبط' },
  { id: 'hot_server', emoji: '🖥️', hp: 46, speed: 56, dmg: 17, r: 20, xp: 9, color: '#f97316', behavior: 'laser', name: 'سيرفر حامي', projColor:'#fb923c', projEmoji:'⟶' },
  // ===== Stage 17 — مختبر التحليلية (2026-11-26) =====
  { id: 'red_spot', emoji: '🔴', hp: 36, speed: 84, dmg: 10, r: 17, xp: 6, color: '#ef4444', behavior: 'split', name: 'بقعة حمرا' },
  { id: 'pipette', emoji: '💧', hp: 36, speed: 72, dmg: 17, r: 16, xp: 8, color: '#38bdf8', behavior: 'sniper', name: 'ماصة', projColor:'#7dd3fc', projEmoji:'💧' },
  { id: 'prism', emoji: '🔺', hp: 38, speed: 70, dmg: 10, r: 18, xp: 7, color: '#f472b6', behavior: 'spread', name: 'موشور', projColor:'#f9a8d4', projEmoji:'🔺' },
  { id: 'tlc_plate', emoji: '🟩', hp: 88, speed: 50, dmg: 13, r: 22, xp: 10, color: '#22c55e', behavior: 'shield', name: 'لوح TLC' },
  { id: 'solvent_jar', emoji: '🫙', hp: 38, speed: 66, dmg: 9, r: 18, xp: 7, color: '#a5f3fc', behavior: 'web', name: 'مذيب' },
  { id: 'burette', emoji: '📏', hp: 54, speed: 80, dmg: 14, r: 19, xp: 9, color: '#fbbf24', behavior: 'charge', name: 'سحاحة' },
  { id: 'fine_balance', emoji: '⚖️', hp: 56, speed: 62, dmg: 12, r: 20, xp: 9, color: '#94a3b8', behavior: 'clone', name: 'ميزان حساس' },
  // ===== Stage 18 — صيدلية الدوام الليلي (2026-11-26) =====
  { id: 'fake_rx', emoji: '📃', hp: 32, speed: 138, dmg: 9, r: 15, xp: 5, color: '#f8fafc', behavior: 'zigzag', name: 'وصفة مزورة' },
  { id: 'rushed_customer', emoji: '😤', hp: 58, speed: 78, dmg: 15, r: 19, xp: 9, color: '#f97316', behavior: 'charge', name: 'زبون مستعجل' },
  { id: 'long_receipt', emoji: '🧾', hp: 38, speed: 78, dmg: 11, r: 17, xp: 7, color: '#e5e7eb', behavior: 'ranged', name: 'فاتورة طويلة', projColor:'#f1f5f9', projEmoji:'🧾' },
  { id: 'ringing_phone', emoji: '📞', hp: 40, speed: 72, dmg: 10, r: 18, xp: 7, color: '#ef4444', behavior: 'orbit', name: 'تلفون ما بيوقف', projColor:'#fca5a5', projEmoji:'🔔' },
  { id: 'expired_med', emoji: '📅', hp: 34, speed: 96, dmg: 20, r: 17, xp: 6, color: '#dc2626', behavior: 'explode', name: 'دواء منتهي' },
  { id: 'cough_syrup', emoji: '🍯', hp: 40, speed: 66, dmg: 9, r: 18, xp: 7, color: '#d97706', behavior: 'web', name: 'شراب كحة' },
  { id: 'delivery', emoji: '🛵', hp: 40, speed: 118, dmg: 11, r: 18, xp: 7, color: '#22c55e', behavior: 'teleport', name: 'دليفري' },
  // ===== Stage 19 — قروب الدفعة (2026-11-26) =====
  { id: 'spam_msg', emoji: '💬', hp: 32, speed: 140, dmg: 9, r: 15, xp: 5, color: '#e2e8f0', behavior: 'zigzag', name: 'رسالة سبام' },
  { id: 'voice_note', emoji: '🎤', hp: 38, speed: 72, dmg: 18, r: 17, xp: 8, color: '#a855f7', behavior: 'sniper', name: 'فويس 5 دقائق', projColor:'#c084fc', projEmoji:'🎵' },
  { id: 'sticker', emoji: '🤡', hp: 36, speed: 86, dmg: 10, r: 17, xp: 6, color: '#f43f5e', behavior: 'split', name: 'ستيكر' },
  { id: 'gif', emoji: '🎞️', hp: 38, speed: 118, dmg: 11, r: 17, xp: 7, color: '#38bdf8', behavior: 'teleport', name: 'GIF' },
  { id: 'forwarded_msg', emoji: '📨', hp: 40, speed: 72, dmg: 10, r: 18, xp: 7, color: '#60a5fa', behavior: 'spread', name: 'رسالة معاد توجيهها', projColor:'#93c5fd', projEmoji:'📩' },
  { id: 'group_admin', emoji: '👑', hp: 92, speed: 50, dmg: 14, r: 22, xp: 11, color: '#facc15', behavior: 'shield', name: 'أدمن' },
  { id: 'typing_now', emoji: '⌨️', hp: 54, speed: 62, dmg: 10, r: 19, xp: 9, color: '#94a3b8', behavior: 'summon', name: 'يكتب الآن...' },
];

// ---------------- Bosses (20, one per stage) ----------------
export const BOSSES = [
  { id: 'b1', emoji: '🧫', name: 'المزرعة الأم',     hp: 600,  speed: 40, dmg: 22, r: 40, xp: 80,  color: '#22c55e', ability: 'spawn' },
  { id: 'b2', emoji: '🐀', name: 'ملك الفئران',      hp: 750,  speed: 45, dmg: 24, r: 42, xp: 90,  color: '#a78bfa', ability: 'charge' },
  { id: 'b3', emoji: '🦇', name: 'سيد الخفافيش',      hp: 900,  speed: 50, dmg: 26, r: 40, xp: 100, color: '#64748b', ability: 'ranged' },
  { id: 'b4', emoji: '🧟', name: 'أب الزومبي',        hp: 1100, speed: 42, dmg: 28, r: 44, xp: 120, color: '#84cc16', ability: 'spawn' },
  { id: 'b5', emoji: '💀', name: 'حاصد الأرواح',      hp: 1300, speed: 48, dmg: 30, r: 42, xp: 140, color: '#e2e8f0', ability: 'ranged' },
  { id: 'b6', emoji: '💉', name: 'الحقنة العملاقة',    hp: 1500, speed: 46, dmg: 32, r: 44, xp: 160, color: '#ef4444', ability: 'ranged' },
  { id: 'b7', emoji: '⚗️', name: 'الكيميائي المجنون',  hp: 1750, speed: 44, dmg: 34, r: 46, xp: 180, color: '#06b6d4', ability: 'spawn' },
  { id: 'b8', emoji: '🦠', name: 'الخلية الفائقة',     hp: 2000, speed: 50, dmg: 36, r: 46, xp: 200, color: '#22c55e', ability: 'split' },
  { id: 'b9', emoji: '🧪', name: 'المطهّر المُسعور',   hp: 2300, speed: 52, dmg: 38, r: 48, xp: 220, color: '#3b82f6', ability: 'charge' },
  { id: 'b10', emoji: '🐉', name: 'تنين الأمراض',      hp: 3000, speed: 46, dmg: 44, r: 50, xp: 300, color: '#ef4444', ability: 'all' },
  // ===== 2026-11-26: bosses 11–20. behavior = a monster behavior they also use; skill = a boss-only move (GameStage bossSkill) =====
  { id: 'b11', emoji: '⏳', name: 'المراقب الأكبر',        hp: 3400, speed: 50, dmg: 44, r: 46, xp: 320, color: '#f59e0b', ability: 'enrage', behavior: 'charge', skill: 'enrage', skillName: 'ثلاث دقائق كبيرهم!' },
  { id: 'b12', emoji: '🌻', name: 'النبتة الأم',          hp: 3800, speed: 40, dmg: 45, r: 50, xp: 340, color: '#22c55e', ability: 'spawn',  behavior: 'summon', skill: 'queue', skillName: 'بذور!' },
  { id: 'b13', emoji: '🦉', name: 'أمين المكتبة',          hp: 4200, speed: 46, dmg: 46, r: 46, xp: 360, color: '#a78bfa', ability: 'silence', behavior: 'ranged', skill: 'silence', skillName: 'بنفع تسكت؟' },
  { id: 'b14', emoji: '🪑', name: 'سكان آخر القاعة',       hp: 4600, speed: 48, dmg: 47, r: 46, xp: 380, color: '#475569', ability: 'spawn',  behavior: 'melee',  skill: 'gang', skillName: 'وصلوا الشباب!' },
  { id: 'b15', emoji: '🍢', name: 'ملك المشاوي',          hp: 5000, speed: 46, dmg: 48, r: 48, xp: 400, color: '#ea580c', ability: 'ranged', behavior: 'spread', skill: 'enrage', skillName: 'الفحم ولّع!', projColor: '#f97316', projEmoji: '🔥' },
  { id: 'b16', emoji: '💻', name: 'Error 404',              hp: 5400, speed: 52, dmg: 49, r: 46, xp: 420, color: '#38bdf8', ability: 'teleport', behavior: 'teleport', skill: 'queue', skillName: 'Not Found' },
  { id: 'b17', emoji: '🌡️', name: 'عمود الكروماتوغرافيا', hp: 5800, speed: 44, dmg: 50, r: 48, xp: 440, color: '#f472b6', ability: 'spread', behavior: 'spread', skill: 'queue', skillName: 'انفصال!', projColor: '#f9a8d4', projEmoji: '🔺' },
  { id: 'b18', emoji: '🔔', name: 'باقي واحد عالدور',      hp: 6400, speed: 42, dmg: 51, r: 48, xp: 460, color: '#ef4444', ability: 'spawn',  behavior: 'tank',   skill: 'queue', skillName: 'التالي!' },
  { id: 'b19', emoji: '🚫', name: 'ازالك من المجموعة',      hp: 7000, speed: 50, dmg: 52, r: 48, xp: 480, color: '#f43f5e', ability: 'kick',   behavior: 'charge', skill: 'kick', skillName: 'removed you' },
  { id: 'b20', emoji: '🎓', name: 'الصيدلي الجامد',        hp: 8200, speed: 50, dmg: 54, r: 52, xp: 600, color: '#fde68a', ability: 'all',    behavior: 'charge', skill: 'all', skillName: 'الامتحان النهائي!' },
];

// ---------------- Stages (20) ----------------
// Each stage: name, theme, monster pool (5+ with 2 ranged & 3 special), bg colors, boss ref.
export const STAGES = [
  {
    id: 1, name: 'المختبر المهجور', theme: 'lab', bossId: 'b1',
    monsters: ['germ', 'rat', 'syringe', 'pill', 'charger', 'splitter', 'healer'],
    bg: ['#0b1020', '#0a0a14', '#120a1a'], accent: '#22c55e',
    bgImage: '/game/bg/stage1.png',
    desc: 'مختبر صيدلة قديم تسيطر عليه الجراثيم والفئران.',
  },
  {
    id: 2, name: 'مستنقع الميكروبات', theme: 'swamp', bossId: 'b2',
    monsters: ['rat', 'blob', 'syringe', 'pill', 'exploder', 'splitter', 'healer'],
    bg: ['#0a1410', '#0b1a14', '#102018'], accent: '#84cc16',
    bgImage: '/game/bg/stage2.png',
    desc: 'مستنقع رطب تعيش فيه الفئران والهلامات السامة.',
  },
  {
    id: 3, name: 'صيدلية الظلام', theme: 'dark_pharm', bossId: 'b3',
    monsters: ['shadow_bat', 'wraith', 'cursed_skull', 'shadow_mage', 'phantom', 'bone_pile', 'reaper'],
    bg: ['#140a14', '#1a0a1a', '#0a0a14'], accent: '#a855f7',
    bgImage: '/game/bg/stage3.png',
    desc: 'صيدلية مظلمة تسكنها الخفافيش والجماجم.',
  },
  {
    id: 4, name: 'غابة الفطريات', theme: 'fungal', bossId: 'b4',
    monsters: ['spore_shroom', 'fungal_archer', 'mycelium', 'fungal_zombie', 'spore_bloom', 'rot_pod', 'mold_golem'],
    bg: ['#0b1a0b', '#0a140a', '#101a10'], accent: '#84cc16',
    bgImage: '/game/bg/stage4.png',
    desc: 'غابة فطرية يتعفّن فيها الزومبي بلا توقف.',
  },
  {
    id: 5, name: 'كهف البلورات', theme: 'crystal', bossId: 'b5',
    monsters: ['crystal_shard', 'prism_eye', 'gem_golem', 'shardling', 'crystal_wisp', 'mirror_mimic', 'quartz_beetle'],
    bg: ['#0a141a', '#0b1020', '#0a0a1a'], accent: '#38bdf8',
    bgImage: '/game/bg/stage5.png',
    desc: 'كهف بلوري تعكس جدرانه أرواح الموتى.',
  },
  {
    id: 6, name: 'مصنع الأدوية', theme: 'factory', bossId: 'b6',
    monsters: ['pill_bot', 'syringe_drone', 'conveyor_blob', 'chem_tank', 'gear_spinner', 'valve_leak', 'robot_arm'],
    bg: ['#14140a', '#1a1a0a', '#14100a'], accent: '#f59e0b',
    bgImage: '/game/bg/stage6.png',
    desc: 'مصنع أدوية قديم تسرح فيه الحقن العملاقة.',
  },
  {
    id: 7, name: 'المقبرة الملوثة', theme: 'graveyard', bossId: 'b7',
    monsters: ['bone_archer', 'necro_mage', 'grave_wraith', 'tomb_warden', 'plague_rat', 'cursed_urn', 'spirit_chain'],
    bg: ['#0a0a0a', '#14140a', '#0a0a14'], accent: '#06b6d4',
    bgImage: '/game/bg/stage7.png',
    desc: 'مقبرة ملوّثة يصنع فيها الكيميائي المجنون جرعاته.',
  },
  {
    id: 8, name: 'مختبر الفيروسات', theme: 'virus', bossId: 'b8',
    monsters: ['spike_cell', 'plasma_blob', 'virus_swarm', 'cell_divider', 'mutant', 'dna_helix', 'infection'],
    bg: ['#0a1410', '#0b1a14', '#0a141a'], accent: '#22c55e',
    bgImage: '/game/bg/stage8.png',
    desc: 'مختبر فيروسي تتكاثر فيه الخلايا الفائقة.',
  },
  {
    id: 9, name: 'برج السموم', theme: 'toxin', bossId: 'b9',
    monsters: ['venom_spitter', 'poison_dart', 'gas_cloud', 'toxic_bloom', 'acid_pool', 'sludge_beast', 'venom_leech'],
    bg: ['#140a0a', '#1a0a0a', '#140a14'], accent: '#3b82f6',
    bgImage: '/game/bg/stage9.png',
    desc: 'برج شاهق يفيض بالسموم والمطهرات المسعورة.',
  },
  {
    id: 10, name: 'عرش التنين', theme: 'throne', bossId: 'b10',
    monsters: ['fire_imp', 'ember_wyrm', 'lava_beast', 'shadow_drake', 'inferno_golem', 'phoenix', 'soul_reaper'],
    bg: ['#1a0a0a', '#140a0a', '#1a0a14'], accent: '#ef4444',
    bgImage: '/game/bg/stage10.png',
    desc: 'العرش النهائي حيث ينتظر تنين الأمراض.',
  },
  // ===== 2026-11-26: stages 11–20. Artwork chosen by Muhammad (WebP); if it fails to load GameStage draws one from bg/accent/theme.
  //       twist = the stage's own rule (GameStage stageTwist) =====
  {
    id: 11, name: 'قاعة الامتحان النهائي', theme: 'exam', bossId: 'b11', twist: 'time_up',
    bgImage: '/game/bg/stage11.webp',
    monsters: ['cheat_sheet', 'clock_bomb', 'proctor_eye', 'eraser', 'red_pen', 'exam_paper', 'failing_grade'],
    bg: ['#0f1115', '#15171c', '#0b0d10'], accent: '#f59e0b',
    desc: 'كل 45 ثانية «الوقت انتهى» والوحوش بتسرع.',
  },
  {
    id: 12, name: 'عدا مختبر بوتني', theme: 'botany', bossId: 'b12', twist: 'vines',
    bgImage: '/game/bg/stage12.webp',
    monsters: ['thorn_bush', 'seed_pod', 'fern_guard', 'pollen_cloud', 'flytrap', 'wilted_rose', 'old_tree'],
    bg: ['#07130a', '#0b1a0e', '#06100a'], accent: '#4ade80',
    desc: 'عشب على الأرض بيبطّئك، والنبتة الأم بتزرع وحوش.',
  },
  {
    id: 13, name: 'المكتبة المسكونة', theme: 'library', bossId: 'b13', twist: 'none',
    bgImage: '/game/bg/stage13.webp',
    monsters: ['flying_book', 'shush_ghost', 'bookworm', 'encyclopedia', 'ink_blot', 'bookmark', 'old_scroll'],
    bg: ['#140d07', '#1a1209', '#0f0a06'], accent: '#a78bfa',
    desc: 'كتب طايرة، وأمين المكتبة بيسكّت قدرتك.',
  },
  {
    id: 14, name: 'الطابق الثالث 7 ونص', theme: 'corridor', bossId: 'b14', twist: 'darkness',
    bgImage: '/game/bg/stage14.webp',
    monsters: ['corridor_fly', 'shadow_student', 'lost_candle', 'locked_door', 'janitor_mop', 'old_locker', 'stairs_cat'],
    bg: ['#06070a', '#090a0f', '#040508'], accent: '#94a3b8',
    desc: 'الممر معتم وما بتشوف غير حواليك.',
  },
  {
    id: 15, name: 'كافتيريا الكلية', theme: 'cafeteria', bossId: 'b15', twist: 'food',
    bgImage: '/game/bg/stage15.webp',
    monsters: ['falafel', 'hot_tea', 'hummus_plate', 'shawarma', 'fries', 'cola', 'sandwich'],
    bg: ['#140c06', '#1a1008', '#100a05'], accent: '#f97316',
    desc: 'أكل على الأرض بيشفيك بس بيبطّئك شوي.',
  },
  {
    id: 16, name: 'سيرفر التسجيل', theme: 'server', bossId: 'b16', twist: 'lag',
    bgImage: '/game/bg/stage16.webp',
    monsters: ['glitch_bug', 'popup_window', 'endless_loading', 'spam_bot', 'captcha', 'tangled_cable', 'hot_server'],
    bg: ['#05101a', '#071421', '#040c14'], accent: '#38bdf8',
    desc: 'لاغ كل شوي: الوحوش بتنقل فجأة.',
  },
  {
    id: 17, name: 'مختبر التحليلية', theme: 'analytical', bossId: 'b17', twist: 'none',
    bgImage: '/game/bg/stage17.webp',
    monsters: ['red_spot', 'pipette', 'prism', 'tlc_plate', 'solvent_jar', 'burette', 'fine_balance'],
    bg: ['#120a14', '#170c1a', '#0d0710'], accent: '#f472b6',
    desc: 'وحوش ملونة بتنقسم، والعمود بيطلع ألوان.',
  },
  {
    id: 18, name: 'صيدلية الدوام الليلي', theme: 'night_pharmacy', bossId: 'b18', twist: 'none',
    bgImage: '/game/bg/stage18.webp',
    monsters: ['fake_rx', 'rushed_customer', 'long_receipt', 'ringing_phone', 'expired_med', 'cough_syrup', 'delivery'],
    bg: ['#06110f', '#081613', '#050d0b'], accent: '#22c55e',
    desc: 'زباين ما بيخلصوا، والطابور بيطول.',
  },
  {
    id: 19, name: 'قروب الدفعة', theme: 'group_chat', bossId: 'b19', twist: 'none',
    bgImage: '/game/bg/stage19.webp',
    monsters: ['spam_msg', 'voice_note', 'sticker', 'gif', 'forwarded_msg', 'group_admin', 'typing_now'],
    bg: ['#0a1012', '#0d1518', '#080c0e'], accent: '#25d366',
    desc: 'إشعارات بتلحقك، والأدمن ممكن يطردك لطرف الخريطة.',
  },
  {
    id: 20, name: 'حفل التخرج', theme: 'graduation', bossId: 'b20', twist: 'chaos',
    bgImage: '/game/bg/stage20.webp',
    monsters: ['eraser', 'flying_book', 'janitor_mop', 'shawarma', 'spam_bot', 'burette', 'rushed_customer'],
    bg: ['#120f05', '#181406', '#0d0b04'], accent: '#fde68a',
    desc: 'كل الموجات مختلطة، وكل موجة إلها مفاجأة من المراحل اللي قبل.',
  },
];
// stages 21–68 (2026-12-19): eight worlds, data in ./stagesNew.js, rules in ../stageRules.js
MONSTERS.push(...NEW_MONSTERS);
BOSSES.push(...NEW_BOSSES);
STAGES.push(...NEW_STAGES);

// ---------------- Level-up upgrades (rarity-scaled) ----------------
// Each upgrade rolls a rarity (common→legendary); rarer = stronger effect/amount.
export const UPGRADE_RARITY_WEIGHTS = {
  common: 0.50, uncommon: 0.25, rare: 0.15, unique: 0.08, legendary: 0.02,
};

export const UPGRADE_DEFS = [
  { id: 'dmg', name: 'قوة الدواء', icon: '💉',
    apply: (p, v) => { p.damage *= v.m; },
    variants: {
      common: { m: 1.04, desc: '+4% ضرر' },
      uncommon: { m: 1.06, desc: '+6% ضرر' },
      rare: { m: 1.10, desc: '+10% ضرر' },
      unique: { m: 1.15, desc: '+15% ضرر' },
      legendary: { m: 1.25, desc: '+25% ضرر' },
    } },
  { id: 'aspeed', name: 'سرعة الحقن', icon: '⚡',
    apply: (p, v) => { p.attackSpeed *= v.m; },
    variants: {
      common: { m: 1.03, desc: '+3% سرعة هجوم' },
      uncommon: { m: 1.05, desc: '+5% سرعة هجوم' },
      rare: { m: 1.08, desc: '+8% سرعة هجوم' },
      unique: { m: 1.12, desc: '+12% سرعة هجوم' },
      legendary: { m: 1.20, desc: '+20% سرعة هجوم' },
    } },
  { id: 'mspeed', name: 'أرجل البطة', icon: '🥾',
    apply: (p, v) => { p.speed *= v.m; },
    variants: {
      common: { m: 1.02, desc: '+2% سرعة حركة' },
      uncommon: { m: 1.04, desc: '+4% سرعة حركة' },
      rare: { m: 1.07, desc: '+7% سرعة حركة' },
      unique: { m: 1.10, desc: '+10% سرعة حركة' },
      legendary: { m: 1.15, desc: '+15% سرعة حركة' },
    } },
  { id: 'mhp', name: 'صيدلية محصّنة', icon: '❤️',
    apply: (p, v) => { p.maxHp += v.m; p.hp += v.m; },
    variants: {
      common: { m: 6, desc: '+6 صحة قصوى' },
      uncommon: { m: 12, desc: '+12 صحة قصوى' },
      rare: { m: 20, desc: '+20 صحة قصوى' },
      unique: { m: 35, desc: '+35 صحة قصوى' },
      legendary: { m: 60, desc: '+60 صحة قصوى' },
    } },
  { id: 'pcount', name: 'حقن متعددة', icon: '🎯',
    apply: (p, v) => { p.projCount += v.m; },
    variants: {
      common: { m: 1, desc: '+1 مقذوف' },
      uncommon: { m: 1, desc: '+1 مقذوف' },
      rare: { m: 2, desc: '+2 مقذوف' },
      unique: { m: 2, desc: '+2 مقذوف' },
      legendary: { m: 3, desc: '+3 مقذوف' },
    } },
  { id: 'pspeed', name: 'إبرة نارية', icon: '🚀',
    apply: (p, v) => { p.projSpeed *= v.m; },
    variants: {
      common: { m: 1.05, desc: '+5% سرعة المقذوف' },
      uncommon: { m: 1.08, desc: '+8% سرعة المقذوف' },
      rare: { m: 1.12, desc: '+12% سرعة المقذوف' },
      unique: { m: 1.18, desc: '+18% سرعة المقذوف' },
      legendary: { m: 1.30, desc: '+30% سرعة المقذوف' },
    } },
  { id: 'crit', name: 'تشخيص دقيق', icon: '🔬',
    apply: (p, v) => { p.critChance = Math.min(0.9, p.critChance + v.m); },
    variants: {
      common: { m: 0.01, desc: '+1% نسبة الضرر الحرج' },
      uncommon: { m: 0.02, desc: '+2% نسبة الضرر الحرج' },
      rare: { m: 0.04, desc: '+4% نسبة الضرر الحرج' },
      unique: { m: 0.07, desc: '+7% نسبة الضرر الحرج' },
      legendary: { m: 0.12, desc: '+12% نسبة الضرر الحرج' },
    } },
  { id: 'cmult', name: 'جرعة مركّزة', icon: '🧴',
    apply: (p, v) => { p.critMult += v.m; },
    variants: {
      common: { m: 0.06, desc: '+6% ضرر حرج' },
      uncommon: { m: 0.10, desc: '+10% ضرر حرج' },
      rare: { m: 0.16, desc: '+16% ضرر حرج' },
      unique: { m: 0.25, desc: '+25% ضرر حرج' },
      legendary: { m: 0.40, desc: '+40% ضرر حرج' },
    } },
  { id: 'magnet', name: 'مغناطيس الحبوب', icon: '🧲',
    apply: (p, v) => { p.magnet += v.m; },
    variants: {
      common: { m: 12, desc: '+12 مدى جذب' },
      uncommon: { m: 20, desc: '+20 مدى جذب' },
      rare: { m: 35, desc: '+35 مدى جذب' },
      unique: { m: 55, desc: '+55 مدى جذب' },
      legendary: { m: 90, desc: '+90 مدى جذب' },
    } },
  { id: 'regen', name: 'تجديد ذاتي', icon: '♻️',
    apply: (p, v) => { p.regen += v.m; },
    variants: {
      common: { m: 0.12, desc: '+0.12 صحة/ثانية' },
      uncommon: { m: 0.25, desc: '+0.25 صحة/ثانية' },
      rare: { m: 0.5, desc: '+0.5 صحة/ثانية' },
      unique: { m: 1.0, desc: '+1.0 صحة/ثانية' },
      legendary: { m: 2.0, desc: '+2.0 صحة/ثانية' },
    } },
  { id: 'heal', name: 'إسعاف سريع', icon: '🩹',
    apply: (p, v) => { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * v.m); p.maxHp += v.extra || 0; p.hp += v.extra || 0; },
    variants: {
      common: { m: 0.50, extra: 0, desc: 'استعادة 50% للصحة' },
      uncommon: { m: 0.75, extra: 0, desc: 'استعادة 75% للصحة' },
      rare: { m: 1.0, extra: 0, desc: 'استعادة كاملة للصحة' },
      unique: { m: 1.0, extra: 20, desc: 'استعادة كاملة +20 صحة قصوى' },
      legendary: { m: 1.0, extra: 40, desc: 'استعادة كاملة +40 صحة قصوى' },
    } },
  { id: 'cooldown', name: 'استعادة القدرة', icon: '⏱️',
    apply: (p, v) => { p.cooldownReduction = Math.min(0.6, (p.cooldownReduction||0) + v.m); },
    variants: {
      common: { m: 0.04, desc: '+4% سرعة استعادة القدرة' },
      uncommon: { m: 0.06, desc: '+6% سرعة استعادة القدرة' },
      rare: { m: 0.10, desc: '+10% سرعة استعادة القدرة' },
      unique: { m: 0.15, desc: '+15% سرعة استعادة القدرة' },
      legendary: { m: 0.25, desc: '+25% سرعة استعادة القدرة' },
    } },
  { id: 'lifesteal', name: 'امتصاص الحياة', icon: '🩸',
    apply: (p, v) => { p.lifesteal = (p.lifesteal||0) + v.m; },
    variants: {
      common: { m: 0.02, desc: '+2% امتصاص حياة' },
      uncommon: { m: 0.04, desc: '+4% امتصاص حياة' },
      rare: { m: 0.06, desc: '+6% امتصاص حياة' },
      unique: { m: 0.10, desc: '+10% امتصاص حياة' },
      legendary: { m: 0.15, desc: '+15% امتصاص حياة' },
    } },
  { id: 'dodge', name: 'التفادي', icon: '🌀',
    apply: (p, v) => { p.dodge = Math.min(0.6, (p.dodge||0) + v.m); },
    variants: {
      common: { m: 0.02, desc: '+2% تفادي' },
      uncommon: { m: 0.04, desc: '+4% تفادي' },
      rare: { m: 0.07, desc: '+7% تفادي' },
      unique: { m: 0.10, desc: '+10% تفادي' },
      legendary: { m: 0.15, desc: '+15% تفادي' },
    } },
  { id: 'pierce', name: 'الاختراق', icon: '➹',
    apply: (p, v) => { p.pierceBonus = (p.pierceBonus||0) + v.m; },
    variants: {
      common: { m: 1, desc: '+1 اختراق' },
      uncommon: { m: 1, desc: '+1 اختراق' },
      rare: { m: 2, desc: '+2 اختراق' },
      unique: { m: 2, desc: '+2 اختراق' },
      legendary: { m: 3, desc: '+3 اختراق' },
    } },
  { id: 'projsize', name: 'حجم المقذوف', icon: '🔵',
    apply: (p, v) => { p.projSizeMult = (p.projSizeMult||1) * v.m; },
    variants: {
      common: { m: 1.10, desc: '+10% حجم المقذوف' },
      uncommon: { m: 1.15, desc: '+15% حجم المقذوف' },
      rare: { m: 1.20, desc: '+20% حجم المقذوف' },
      unique: { m: 1.30, desc: '+30% حجم المقذوف' },
      legendary: { m: 1.50, desc: '+50% حجم المقذوف' },
    } },
  { id: 'coinmult', name: 'جشع صيدلي', icon: '💰',
    apply: (p, v) => { p.coinsMult = (p.coinsMult||1) * v.m; },
    variants: {
      common: { m: 1.05, desc: '+5% عملات' },
      uncommon: { m: 1.08, desc: '+8% عملات' },
      rare: { m: 1.12, desc: '+12% عملات' },
      unique: { m: 1.18, desc: '+18% عملات' },
      legendary: { m: 1.30, desc: '+30% عملات' },
    } },
];

function rollUpgradeRarity(weights = UPGRADE_RARITY_WEIGHTS) {
  const total = RARITY_ORDER.reduce((s, r) => s + (weights[r] || 0), 0) || 1;
  const roll = Math.random() * total;
  let acc = 0;
  for (const r of RARITY_ORDER) {
    acc += weights[r] || 0;
    if (roll <= acc) return r;
  }
  return 'common';
}

// Stages 11–20 (2026-11-26): a choice of 3 high-rarity upgrades at the start of wave 5 and of the boss wave,
// and from wave 5 on every full XP bar rolls rarer upgrades than the one before (step 1, 2, 3 …)
export const WAVE_REWARD_WEIGHTS = { unique: 0.65, legendary: 0.35 };
const BOOSTED_WEIGHTS = [
  { common: 0.30, uncommon: 0.30, rare: 0.22, unique: 0.13, legendary: 0.05 },
  { common: 0.15, uncommon: 0.28, rare: 0.30, unique: 0.19, legendary: 0.08 },
  { common: 0.05, uncommon: 0.22, rare: 0.35, unique: 0.26, legendary: 0.12 },
  { common: 0,    uncommon: 0.12, rare: 0.35, unique: 0.35, legendary: 0.18 },
  { common: 0,    uncommon: 0.05, rare: 0.30, unique: 0.40, legendary: 0.25 },
];
export const boostedUpgradeWeights = (step) => BOOSTED_WEIGHTS[Math.min(BOOSTED_WEIGHTS.length, Math.max(1, step)) - 1];

// Roll `count` distinct upgrades, each with a random rarity (common→legendary).
export function rollUpgrades(count = 3, weights = UPGRADE_RARITY_WEIGHTS) {
  const pool = [...UPGRADE_DEFS];
  const result = [];
  for (let i = 0; i < count && pool.length; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    const def = pool.splice(idx, 1)[0];
    const rarity = rollUpgradeRarity(weights);
    const variant = def.variants[rarity];
    result.push({
      id: def.id, name: def.name, icon: def.icon, rarity,
      desc: variant.desc,
      apply: (p) => def.apply(p, variant),
    });
  }
  return result;
}

// ---------------- Capsule drop rates ----------------
// Probability a capsule of each rarity drops from a chest / from a monster (by monster class).
export const CAPSULE_DROP_RATES = {
  chest: { common: 0.25, uncommon: 0.15, rare: 0.10, unique: 0.04, legendary: 0.02 },
  normal: { common: 0.005, uncommon: 0.01, rare: 0, unique: 0, legendary: 0 },
  elite:  { common: 0, uncommon: 0, rare: 0.08, unique: 0.04, legendary: 0.02 },
};

// Probability that opening a capsule of a given rarity yields a boon of each rarity.
export const CAPSULE_BOON_RATES = {
  common:    { legendary: 0,    unique: 0.02, rare: 0.05, uncommon: 0.50, common: 0.43 },
  uncommon:  { legendary: 0,    unique: 0.05, rare: 0.20, uncommon: 0.50, common: 0.25 },
  rare:      { legendary: 0,    unique: 0.20, rare: 0.50, uncommon: 0.20, common: 0.10 },
  unique:    { legendary: 0.10, unique: 0.50, rare: 0.30, uncommon: 0.10, common: 0 },
  legendary: { legendary: 0.80, unique: 0.15, rare: 0.05, uncommon: 0,    common: 0 },
};

// ---------------- Boon effect generation (rarity-scaled) ----------------
// Each boon carries 1..N stat effects. Positive boost a stat; negative reduce it.
// Magnitudes are random fractions capped per rarity (e.g. legendary < 40%).
export const BOON_POSITIVE_STATS = [
  { key: 'damage',      label: 'الضرر',         apply: (p, v) => { p.damage *= (1 + v); },                 fmt: (v) => `+${Math.round(v * 100)}% ضرر` },
  { key: 'attackSpeed', label: 'سرعة الهجوم',   apply: (p, v) => { p.attackSpeed *= (1 + v); },            fmt: (v) => `+${Math.round(v * 100)}% سرعة هجوم` },
  { key: 'projSpeed',   label: 'سرعة المقذوف',  apply: (p, v) => { p.projSpeed *= (1 + v); },              fmt: (v) => `+${Math.round(v * 100)}% سرعة مقذوف` },
  { key: 'critChance',  label: 'نسبة الضرر الحرج',  apply: (p, v) => { p.critChance = Math.min(0.95, p.critChance + v); }, fmt: (v) => `+${Math.round(v * 100)}% نسبة الضرر الحرج` },
  { key: 'critMult',    label: 'ضرر حرج',     apply: (p, v) => { p.critMult += v; },                      fmt: (v) => `+${Math.round(v * 100)}% ضرر حرج` },
  { key: 'magnet',      label: 'مدى الجذب',     apply: (p, v) => { p.magnet += Math.round(v * 200); },      fmt: (v) => `+${Math.round(v * 200)} مدى جذب` },
  { key: 'regen',       label: 'التجديد',       apply: (p, v) => { p.regen += v * 3; },                     fmt: (v) => `+${(v * 3).toFixed(2)} صحة/ث` },
  { key: 'maxHp',       label: 'الصحة القصوى',  apply: (p, v) => { const add = Math.round(v * 120); p.maxHp += add; p.hp += add; }, fmt: (v) => `+${Math.round(v * 120)} صحة قصوى` },
  { key: 'speed',       label: 'سرعة الحركة',   apply: (p, v) => { p.speed *= (1 + v); },                   fmt: (v) => `+${Math.round(v * 100)}% سرعة حركة` },
  { key: 'cooldownReduction', label: 'سرعة استعادة القدرة', apply: (p, v) => { p.cooldownReduction = Math.min(0.6, (p.cooldownReduction||0) + v*0.5); }, fmt: (v) => `+${Math.round(v*50)}% سرعة استعادة القدرة` },
  { key: 'lifesteal', label: 'امتصاص الحياة', apply: (p, v) => { p.lifesteal = (p.lifesteal||0) + v*0.4; }, fmt: (v) => `+${Math.round(v*40)}% امتصاص حياة` },
  { key: 'dodge',     label: 'التفادي',     apply: (p, v) => { p.dodge = Math.min(0.6, (p.dodge||0) + v*0.5); }, fmt: (v) => `+${Math.round(v*50)}% تفادي` },
  { key: 'pierce',    label: 'الاختراق',     apply: (p, v) => { p.pierceBonus = (p.pierceBonus||0) + Math.round(v*4); }, fmt: (v) => `+${Math.round(v*4)} اختراق` },
  { key: 'projSize',  label: 'حجم المقذوف', apply: (p, v) => { p.projSizeMult = (p.projSizeMult||1) * (1+v); }, fmt: (v) => `+${Math.round(v*100)}% حجم المقذوف` },
  { key: 'coinMult',  label: 'العملات',     apply: (p, v) => { p.coinsMult = (p.coinsMult||1) * (1+v); }, fmt: (v) => `+${Math.round(v*100)}% عملات` },
];

export const BOON_NEGATIVE_STATS = [
  { key: 'damage',      label: 'الضرر',         apply: (p, v) => { p.damage *= (1 - v); },                 fmt: (v) => `-${Math.round(v * 100)}% ضرر` },
  { key: 'attackSpeed', label: 'سرعة الهجوم',   apply: (p, v) => { p.attackSpeed *= (1 - v); },            fmt: (v) => `-${Math.round(v * 100)}% سرعة هجوم` },
  { key: 'speed',       label: 'سرعة الحركة',   apply: (p, v) => { p.speed *= (1 - v); },                   fmt: (v) => `-${Math.round(v * 100)}% سرعة حركة` },
  { key: 'maxHp',       label: 'الصحة القصوى',  apply: (p, v) => { const sub = Math.round(v * 80); p.maxHp = Math.max(10, p.maxHp - sub); p.hp = Math.min(p.hp, p.maxHp); }, fmt: (v) => `-${Math.round(v * 80)} صحة قصوى` },
  { key: 'magnet',      label: 'مدى الجذب',     apply: (p, v) => { p.magnet = Math.max(20, p.magnet - Math.round(v * 150)); }, fmt: (v) => `-${Math.round(v * 150)} مدى جذب` },
];

// Rarity → effect generation config.
// totalMin/totalMax: total number of stat effects. pos: positive count. neg: negative count ('rest' = total - pos).
export const BOON_EFFECT_CONFIG = {
  legendary: { maxPct: 0.40, totalMin: 1, totalMax: 2, pos: 'all', neg: 0 },
  unique:    { maxPct: 0.30, totalMin: 2, totalMax: 3, pos: 2,     neg: 'rest' },
  rare:      { maxPct: 0.25, totalMin: 3, totalMax: 4, pos: 3,     neg: 'rest' },
  uncommon:  { maxPct: 0.15, totalMin: 2, totalMax: 3, pos: 2,     neg: 'rest' },
  common:    { maxPct: 0.10, totalMin: 1, totalMax: 3, pos: 'upto2', neg: 'rest' },
};

function _shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Generate a list of boon stat effects for a given rarity.
export function generateBoonEffects(rarity) {
  const cfg = BOON_EFFECT_CONFIG[rarity];
  if (!cfg) return [];
  const total = cfg.totalMin + Math.floor(Math.random() * (cfg.totalMax - cfg.totalMin + 1));
  let posCount, negCount;
  if (cfg.pos === 'all') { posCount = total; negCount = 0; }
  else if (cfg.pos === 'upto2') { posCount = Math.min(2, total); negCount = total - posCount; }
  else { posCount = Math.min(cfg.pos, total); negCount = total - posCount; }
  if (cfg.neg === 0) negCount = 0;
  const posPool = _shuffle(BOON_POSITIVE_STATS).slice(0, posCount);
  const negPool = negCount > 0 ? _shuffle(BOON_NEGATIVE_STATS).slice(0, negCount) : [];
  const effects = [];
  for (const s of posPool) {
    const v = 0.02 + Math.random() * (cfg.maxPct - 0.02);
    effects.push({ key: s.key, label: s.label, value: v, positive: true, fmt: s.fmt(v) });
  }
  for (const s of negPool) {
    const v = 0.02 + Math.random() * (cfg.maxPct - 0.02);
    effects.push({ key: s.key, label: s.label, value: v, positive: false, fmt: s.fmt(v) });
  }
  return effects;
}

// Apply a list of boon effects to a player object.
export function applyBoonEffects(player, boons) {
  if (!boons || !boons.length) return;
  for (const boon of boons) {
    if (!boon.effects) continue;
    for (const eff of boon.effects) {
      const pool = eff.positive ? BOON_POSITIVE_STATS : BOON_NEGATIVE_STATS;
      const def = pool.find(s => s.key === eff.key);
      if (def) def.apply(player, eff.value);
    }
  }
}

// Compute the net combined effect of a set of boons by simulating their apply
// functions on a baseline player. Returns [{ label, text }] for display.
export function computeCombinedBoonEffects(boons) {
  if (!boons || !boons.length) return [];
  // baseline values chosen to avoid clamp artifacts in negative apply funcs
  const base = { damage: 100, attackSpeed: 100, projSpeed: 100, critChance: 0, critMult: 1.0, magnet: 100, regen: 0, maxHp: 100, speed: 100, cooldownReduction: 0, lifesteal: 0, dodge: 0, pierceBonus: 0, projSizeMult: 1, coinsMult: 1 };
  for (const boon of boons) {
    if (!boon.effects) continue;
    for (const eff of boon.effects) {
      const pool = eff.positive ? BOON_POSITIVE_STATS : BOON_NEGATIVE_STATS;
      const def = pool.find(s => s.key === eff.key);
      if (def) def.apply(base, eff.value);
    }
  }
  const labelOf = (key) => (BOON_POSITIVE_STATS.find(s => s.key === key) || {}).label || key;
  const out = [];
  // multiplicative stats
  for (const key of ['damage', 'attackSpeed', 'projSpeed', 'speed']) {
    const pct = Math.round((base[key] / 100 - 1) * 100);
    if (pct !== 0) out.push({ label: labelOf(key), text: `${pct > 0 ? '+' : ''}${pct}% ${labelOf(key)}`, positive: pct > 0 });
  }
  if (Math.abs(base.critChance) > 0.0005) out.push({ label: 'نسبة الضرر الحرج', text: `+${Math.round(base.critChance * 100)}% نسبة الضرر الحرج`, positive: true });
  const cmDelta = base.critMult - 1.0;
  if (Math.abs(cmDelta) > 0.0005) out.push({ label: 'ضرر حرج', text: `${cmDelta > 0 ? '+' : ''}${Math.round(cmDelta * 100)}% ضرر حرج`, positive: cmDelta > 0 });
  const magDelta = Math.round(base.magnet - 100);
  if (magDelta !== 0) out.push({ label: 'مدى الجذب', text: `${magDelta > 0 ? '+' : ''}${magDelta} مدى جذب`, positive: magDelta > 0 });
  if (Math.abs(base.regen) > 0.0005) out.push({ label: 'التجديد', text: `${base.regen > 0 ? '+' : ''}${base.regen.toFixed(2)} صحة/ث`, positive: base.regen > 0 });
  const hpDelta = Math.round(base.maxHp - 100);
  if (hpDelta !== 0) out.push({ label: 'الصحة القصوى', text: `${hpDelta > 0 ? '+' : ''}${hpDelta} صحة قصوى`, positive: hpDelta > 0 });
  if (base.cooldownReduction > 0.0005) out.push({ label: 'سرعة استعادة القدرة', text: `+${Math.round(base.cooldownReduction*100)}% سرعة استعادة القدرة`, positive: true });
  if (base.lifesteal > 0.0005) out.push({ label: 'امتصاص الحياة', text: `+${Math.round(base.lifesteal*100)}% امتصاص حياة`, positive: true });
  if (base.dodge > 0.0005) out.push({ label: 'التفادي', text: `+${Math.round(base.dodge*100)}% تفادي`, positive: true });
  if (base.pierceBonus > 0) out.push({ label: 'الاختراق', text: `+${base.pierceBonus} اختراق`, positive: true });
  const psPct = Math.round((base.projSizeMult - 1) * 100);
  if (psPct !== 0) out.push({ label: 'حجم المقذوف', text: `${psPct > 0 ? '+' : ''}${psPct}% حجم المقذوف`, positive: psPct > 0 });
  const cmPct = Math.round((base.coinsMult - 1) * 100);
  if (cmPct !== 0) out.push({ label: 'العملات', text: `${cmPct > 0 ? '+' : ''}${cmPct}% عملات`, positive: cmPct > 0 });
  return out;
}

// ---------------- Medicine tubes ----------------
// Collectible tubes drop from monsters & chests. Carried to inventory on stage end/death.
// Opened by clicking multiple times (cracking) in the inventory; reveal a boon.
export const TUBE_CONFIG = {
  icon: '🧬',
  maxCracks: 3,
  maxPerStage: 5,
  dropChance: { normal: 0.05, elite: 0.14, chest: 0.12, bossElite: 1.0 },
};

// ---------------- Shop prices (editable) ----------------
export const PRICES = {
  capsules: { common: 500, uncommon: 1200, rare: 3000, unique: 7000, legendary: 15000 },
  consumables: { anxiolytics: 800, adrenaline: 1000, sedative: 1000, epinephrine: 2500 },
};

// Cost to unlock each additional boon equipment slot (slot 2, then slot 3).
// Players start with 1 slot; max is 3.
export const BOON_SLOT_COSTS = [5000, 15000];
export const MAX_BOON_SLOTS = 3;

export const CONSUMABLES = [
  { id: 'anxiolytics', name: 'مهدّئ القلق', icon: '💊', desc: 'يخفض إرهاق الشخصية المجهّزة 20%.', price: 800 },
  { id: 'adrenaline',  name: 'الأدرينالين', icon: '⚡', desc: 'يزيد هجوم الشخصية المجهّزة 20% للجولة القادمة.', price: 1000 },
  { id: 'sedative',    name: 'المسكّن',     icon: '🧊', desc: 'يخفّض الضرر الواقع على الشخصية 20% للجولة القادمة.', price: 1000 },
  { id: 'epinephrine', name: 'الإبينفرين',  icon: '💉', desc: 'يُنعش شخصية سقطت من الإرهاق (يعيد ضبط الإرهاق).', price: 2500 },
];

// ---------------- Boon name lists (exactly as provided) ----------------
export const BOON_NAMES = {
  common: [
    'السبايدر مان خربت الدنيا يجدعان','كله صيني','صوبة','قول تفااح','كم نبتة حنعمل ؟','علي خلص باع',
    'كذا مرة الولد','قلتلك انطم','🤤🤤🤤','حفلة','مش هنفطر اليوم','مقرتش ولا سؤال اختر','شفتك بتاكل القلم ورا',
    'فارمسي هب','ستيكراتنا','الحق السكر غلي','واضححححح','لم حالك','ملك الإحصاء','مساعد صيدلي',
    'you blocked this contact','ثلاث دقائق كبيرهم','الفرعون حقنا',"you're no longer a community admin",
    'ملك المشاوي','سك','ملك شروحات التحليلية','مشروع الزوم الناجح','بيدور محتوى','ولك الوووووو',
    'احلى راس السنة ولا ايه','كيف بنحل هاد ؟','بلوم','شو صار بتسجيل الحضور ؟','اخدنا علامة','فارمصيصت',
    'Error 404','Will known','سلايد مستخدم للبيع شبه جديد','سكانر',
  ],
  uncommon: [
    'انا سأغادر هذا الكوكب','الفارس تبعنا','فريزر','دكتور ممكن سؤال','مكفاية تنمر','عيني عليك باردة',
    'يلا نفطر في المحاضرة','اول صف','تخيل تسجل دراسات','حطيتها فلويد','محتوى العيد','ما لحقت توجهها',
    'نسكر الباب اقل ما فيها','اذا هادا ابعتها','لن اتشرف','سكاكين سكاكين','كم test tube كسرت ؟',
    'عليك تسديد ( 90 ) دينار','قيد الإعتماد','واياك يا دكتر','مستحيل التمديد',
    'زرو خمسة تسعة ثمانية اربعة ستة واحد ثلاثة سبعة زيرو','جرعة الإحباط التوكسيك','شتان بين مصري ومصري',
    'لا بس لهداك الولد','من الشمال ..','طلع مين بحكي','حتفتكرها صورة عادية','بوتوكس وشفط وفيلر',
    'جايبة 18 بالعملي مبروووك','tangled','Don\'t worry guys','الصيدلة أدبي ولا علمي؟','دونت سكرول',
  ],
  rare: [
    'تخيل تحضر مصطلحات','يلا كتاكيت على النوم','م خصك','شات غلط','هابي نيو سنة','زي المقبرة بتردش ميت',
    'سيبوكو من الناس','ملك التسريبات','مقضيها نوم بالمحاضرة','انا بكيت كثير','دايت القهوة','مطرود من محاضرة',
    'كوشي كوماري كوبتا من النظرة الثانية','سميحة السيد','ساهر فين اشتقتله','وصل الرسمي','ملك السوفت بتي حضرتك',
    'واضحححح واضحححح واضححح','صب انتصارات صب','فرج النت عنده قوي','مطلوب منا نشتغل ك جروبات ؟','هي رسالة الدكتور',
    'محاضرة الروزماني','طب ايش بدقلك','مش زي اللي اخدناه','تزديد','حتى يئس فش ف قاموسي','طعمية','Respect +99',
    'اياتو عمك','انا نوفمبرية','👈👉','حياتنا كلها كيميا','هلا فيكم ارحبوا','يو أر سيك يو نيد هيلب',
    'بياع دوا قد الدنيا','باقي واحد عالدور','📸',
  ],
  unique: [
    '😶\u200d🌫️','سكان اخر القاعة','نمورة قلبي','الواد الصيني','دوبرمان الكلية (اونلاين بس)','وينك يا سحر',
    'اسمي مش فرح بس العلامات علامات','الغالي اللي بيوزع شوكولاتات','اللي بيطلع قبل الوقت يعني مخلص كل شي !!!',
    '🐸','🦦','علكة','سبعة','الياباني','من عشاق المكتبية','خليك زلمي','لا يعم مش شغلي',
    'حد يتواصل مع الدكتور يقله ينجحنا','الساعة 7 ونص الطابق الثالث','من العايدين و الفايزين','كله من فرج','حينول ؟',
    'بليز دونت سكيب مي','متبقي','مغامرات ساهر والسنافر','قريباً على نتفلكس','منيح لحالتك','حلوا عن صدورنا',
    'بنفع تسكت','مش من طبعي اطرد','ثاني مرة بدري عشان نلحق ندرس','نمر مويس','شباب الصيدلة الإعلامية',
    'ميابي واقطع','زووووم','انا باخد علامتي على المنظر','مين الاول عالدفعة ؟','متلازمة نيكوماتا وسلاحها',
    'الماركة','دكطورة','👀💔','فلافل','Skoog','شلال','معقول في حدا بلاحظ علي اكثر مني ؟','شفتك','راقي',
    'يا دكتور مش فاهمين حاجة','اطلع بقول','اللي ما اخد مع بلال حريمة','كريك','ساهر القلوب الاحمدي','عبفراااا',
    'ممنوع التصوير في حديقة الجامعة','انك تقول ايه راضي وتمشي اليوم','من i love you','كندا','ايمن تعارض',
    'قيد الدراسة','الراعي','ازاي يا حلاوي','عيني عليك ابرد','شفاطة ستيكرات','ايش اسمك ؟','بالزبططططط',
    'اللي بتشجع كل فريق وبيخسر','نعم !! كيف كل اسبوع تقرير !!!','اكشن في البوتنشيل','انتو معانا ولا معاهم',
    'Not normal','وضعكو كرب',
  ],
  legendary: [
    'احزان','ازالك من المجموعة','🦆','عرابي','ملك الزريعة','واضحححح واضحححححح','Chromatography','العلامات عالية',
    'المتنسق','شعبة الاحزان','عبفورتي','غزة طلبت اهلها','عدا مختبر بوتني','علم جديد','سنافر',
    'كتاب علم التفسير والمواقف لأحمد عرابي','فرج التوب وكله فتشب','دفعة ال85','ما حدا لحدا','انت حامل','الواتس الذهبي',
  ],
};

// ---------------- Wave system config (editable) ----------------
// Each stage = 10 waves. Waves 1-9: `waveDuration` combat -> strong burst ->
// `prepDuration` collection. Wave 10: boss with accumulated stat boost.
export const WAVE_CONFIG = {
  totalWaves: 10,
  waveDuration: 60,        // seconds of combat per wave (1-9)
  prepDuration: 20,        // seconds of prep/collection between waves
  statBoostPerWave: 0.05,  // +5% monster all-stats per wave (wave 1 = 1.0x)
  modifierChance: 0.1,     // chance a wave gets a random modifier (10%)
  targetRange: 520,        // max auto-target distance (nearby threats first)
  strongBurstMin: 4,       // min monsters in the end-of-wave strong burst
  strongBurstMax: 6,       // max monsters in the strong burst
  strongEliteChance: 0.25, // elite chance inside a strong burst
  expiredWaveSpeedBoost: 0.30, // +30% monster move speed if wave time expires while monsters remain
};
// stages 21–70 are 7 waves (6 + the boss; 2026-12-19, shorter runs on a phone), 1–20 keep 10
export const stageWaves = (id) => (id > 20 ? 7 : WAVE_CONFIG.totalWaves);


// ---------------- Wave modifiers (wave-exclusive, cleared next wave) ----------------
// 12 defined + 10 locked placeholders for future updates.
export const WAVE_MODIFIERS = [
  { id: 'frozen_age',    name: 'عصر التجمد',      icon: '❄️', desc: 'مناطق عشوائية الأحجام تبطّئ كل من بداخلها 40% لمدة 10 ثوانٍ ثم تنتقل لمكان آخر (هدنة 1 ثانية).', locked: false },
  { id: 'fire_age',      name: 'عصر النار',        icon: '🔥', desc: 'نيازك تنذر بمنطقة لـ1.5 ثانية ثم تنفجر مؤذية كل من بداخلها، كل 8 ثوانٍ.', locked: false },
  { id: 'wonder_age',    name: 'عصر العجائب',      icon: '🎁', desc: 'صناديق كثيرة تظهر عشوائياً لمدة 30 ثانية ثم تختفي بانفجار.', locked: false },
  { id: 'poison_age',    name: 'عصر السم',         icon: '☠️', desc: 'مناطق سامة تسبب ضرراً مستمراً لمن بداخلها ثم تنتقل لمكان آخر.', locked: false },
  { id: 'thunder_age',   name: 'عصر الرعد',        icon: '⚡', desc: 'صواعق تضرب مناطق عشوائية بعد تحذير ثانية واحدة، كل 4 ثوانٍ.', locked: false },
  { id: 'agony_age',     name: 'عصر الألم',        icon: '😤', desc: 'سرعة الوحوش +20% لمدة 5 ثوانٍ ثم فترة راحة 15 ثانية، يتكرر حتى نهاية الموجة.', locked: false },
  { id: 'elate_age',     name: 'عصر النخبة',       icon: '👑', desc: 'جميع الوحوش المنبثقة نخبة بما فيها الزعيم إن وُجد.', locked: false },
  { id: 'copycat_age',   name: 'عصر المحاكاة',     icon: '🪞', desc: 'وحش ينسخ إحصائياتك وشكلك وسلاحك للمبارزة 1 ضد 1، ولا تظهر وحوش أخرى.', locked: false },
  { id: 'peace_age',     name: 'عصر السلام',       icon: '🕊️', desc: 'ضرر الوحوش العادية ينخفض بشدة طوال الموجة (لا يطبّق على موجات الزعيم).', locked: false },
  { id: 'speed_age',     name: 'عصر السرعة',        icon: '💨', desc: 'سرعتك +50% وسرعة الوحوش +30% طوال الموجة.', locked: false },
  { id: 'rapidfire_age', name: 'عصر الرمي السريع',  icon: '🏹', desc: 'هجمات المدى +1000% ضرر وسرعة الوحوش +30% طوال الموجة.', locked: false },
  { id: 'coins_age',     name: 'عصر العملات',       icon: '💰', desc: 'عملات تتساقط في كل مكان بينما تستمر الوحوش بمهاجمتك طوال الموجة.', locked: false },
  // 10 locked placeholders
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `locked_mod_${i + 1}`, name: `معدِّل مقفل ${i + 1}`, icon: '🔒', desc: 'قريباً في تحديث قادم.', locked: true,
  })),
];

// Modifiers that may appear on the boss wave (wave 10). Age of Peace is excluded.
export const BOSS_WAVE_MODIFIER_POOL = WAVE_MODIFIERS.filter(m => !m.locked && m.id !== 'peace_age').map(m => m.id);
export const NORMAL_WAVE_MODIFIER_POOL = WAVE_MODIFIERS.filter(m => !m.locked).map(m => m.id);

// ---------------- Cheat codes ----------------
// Developer-only cheat code reference. Not shown in the UI.
// Players must discover codes on their own; this list is for the developer.
export const CHEAT_CODES = {
  TEST3001:        { desc: 'يمنح 9000 عملة (قابل للتكرار)', repeatable: true },
  PASSINGMARK60:   { desc: 'يمنح 6000 عملة (مرة واحدة فقط)' },
  REVEALALLMOD:    { desc: 'يفتح كل مدخلات الموسوعة (الفهرس)' },
  GIVEMEALL7772:   { desc: 'يفتح كل الشخصيات والأسلحة والمراحل' },
  DAPHARMADUCK772: { desc: 'يفتح شخصية فارما ليجند الأسطوري السرية' },
  GOLDENWHATS40:   { desc: 'يفتح سلاح «الواتس الذهبي» (بيبين بعد المرحلة 40)' },
  JAMED60:         { desc: 'يفتح شخصية «الصيدلي الجامد» (بيبين بعد المرحلة 60)' },
};

// ---------------- Helpers ----------------
// Map each monster id to the stage it appears in (for the Codex).
export const MONSTER_STAGE_MAP = (() => {
  const m = {};
  for (const s of STAGES) for (const id of s.monsters) if (!(id in m)) m[id] = s.id;   // first stage it appears in
  return m;
})();
export const getMonsterStage = (id) => MONSTER_STAGE_MAP[id];
export const getStageName = (id) => (STAGES.find(s => s.id === id) || {}).name;

export const getMonster = (id) => MONSTERS.find(m => m.id === id);
export const getBoss = (id) => BOSSES.find(b => b.id === id);
export const getCharacter = (id) => CHARACTERS.find(c => c.id === id);
export const getWeapon = (id) => WEAPONS.find(w => w.id === id);
export const getStage = (id) => STAGES.find(s => s.id === id);

// Stage damage scaling: stage 2 = +20%, stage 3 = +30%, ... stage N = +N*10% (stage 1 = base)
export function stageDamageMultiplier(stageId) {
  if (stageId <= 1) return 1;
  // stages 11–20 (2026-11-26) climb half as fast: stage 10 = ×2.0, stage 20 = ×2.5
  // stages 21–68 (2026-12-19): +0.03 a stage, so stage 68 = ×3.94
  return 1 + Math.min(stageId, 10) * 0.10 + Math.max(0, Math.min(stageId, 20) - 10) * 0.05 + Math.max(0, stageId - 20) * 0.03;
}
export const getModifier = (id) => WAVE_MODIFIERS.find(m => m.id === id);

export const STRESS_PER_ROUND = 0.30; // 30% per round for stressable characters
export const STRESS_FALLEN_THRESHOLD = 1.0; // 100%

// ---------------- Overall completion tracking ----------------
// Computes the player's overall completion across all unlockable content.
export function computeOverallCompletion(save) {
  const codex = save.codexUnlocked || {};
  const ownedChars = (save.ownedCharacters || []).filter(id => {
    const c = CHARACTERS.find(x => x.id === id);
    return c && !c.locked;
  });
  const ownedWeaps = (save.ownedWeapons || []).filter(id => {
    const w = WEAPONS.find(x => x.id === id);
    return w && !w.locked;
  });
  const categories = [
    { label: 'المراحل',   got: (save.unlockedStages || []).length,                       total: STAGES.length },
    { label: 'الشخصيات', got: ownedChars.length,                                         total: CHARACTERS.filter(c => !c.locked).length },
    { label: 'الأسلحة',   got: ownedWeaps.length,                                         total: WEAPONS.filter(w => !w.locked).length },
    { label: 'الوحوش',    got: (codex.monsters || []).length,                             total: MONSTERS.length },
    { label: 'الزعماء',   got: (codex.bosses || []).length,                               total: BOSSES.length },
    { label: 'المعدِّلات', got: (save.encounteredModifiers || []).length,                 total: WAVE_MODIFIERS.filter(m => !m.locked).length },
    { label: 'الترقيات',   got: (codex.upgrades || []).length,                             total: UPGRADE_DEFS.length },
  ];
  let totalGot = 0, totalAll = 0;
  for (const c of categories) { totalGot += c.got; totalAll += c.total; }
  const pct = totalAll > 0 ? Math.round((totalGot / totalAll) * 100) : 0;
  return { pct, categories, totalGot, totalAll };
}

// ---------------- Embedded resource (easy to change in future updates) ----------------
// Google Drive file preview URL shown in the Mega Duck hub embed viewer.
// Replace this URL to change the embedded resource.
export const EMBED_RESOURCE_URL = 'https://drive.google.com/file/d/1USshVIcYhT0XYLm4hJxQ-2rtmCQAYKsR/preview';
