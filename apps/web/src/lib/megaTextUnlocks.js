/* Link between «أن تكون صيدلياً» and Mega Duck (2026-11-26).
   Collecting one of these texts in the pharmacist game opens the Mega Duck character or weapon of the same name for
   free (it can still be bought or earned by clearing a stage as before). Kept in this small file so the pharmacist
   game does not have to load all the Mega Duck data. Keys are Mega Duck ids, values the exact texts. */
export const MEGA_TEXT_UNLOCKS = {
  // characters
  stats_king: 'ملك الإحصاء',
  our_knight: 'الفارس تبعنا',
  smurfs: 'سنافر',
  leak_king: 'ملك التسريبات',
  lecture_sleeper: 'مقضيها نوم بالمحاضرة',
  tiger_mouse: 'نمر مويس',
  early_leaver: 'اللي بيطلع قبل الوقت يعني مخلص كل شي !!!',
  // weapons
  scanner: 'سكانر',
  knives: 'سكاكين سكاكين',
  freezer: 'فريزر',
  toxic_potion: 'جرعة الإحباط التوكسيك',
  zoom: 'زووووم',
  sticker_vacuum: 'شفاطة ستيكرات',
  chromatography: 'Chromatography',
  // 2026-12-19: stages 21–68 (the two secret-code items, الواتس الذهبي and الصيدلي الجامد, open only with their codes)
  coffee_diet: 'دايت القهوة',
  fluid: 'حطيتها فلويد',
  heater: 'صوبة',
  gum: 'علكة',
  wrong_chat: 'شات غلط',
  respect: 'Respect +99',
  party: 'حفلة',
  stickers: 'ستيكراتنا',
  seven: 'سبعة',
  shush: 'بنفع تسكت',
  man_up: 'خليك زلمي',
  new_flag: 'علم جديد',
  pharmacy_assistant: 'مساعد صيدلي',
  front_row: 'اول صف',
  back_row: 'سكان اخر القاعة',
  kicked_out: 'مطرود من محاضرة',
  pharaoh: 'الفرعون حقنا',
  doctora: 'دكطورة',
  shepherd: 'الراعي',
  plant_king: 'ملك الزريعة',
  stylish: 'المتنسق',
  library_lover: 'من عشاق المكتبية',
  drug_dealer: 'بياع دوا قد الدنيا',
  made_in_china: 'كله صيني',
};

const BY_TEXT = Object.fromEntries(Object.entries(MEGA_TEXT_UNLOCKS).map(([id, text]) => [text, id]));
export const megaIdForText = (text) => BY_TEXT[text] || null;

// texts the player owns in the pharmacist game (read only; its storage key is not changed)
export function ownedPharmacistTexts() {
  try {
    const owned = JSON.parse(localStorage.getItem('ownedTexts') || '[]');
    return new Set((Array.isArray(owned) ? owned : []).map((t) => t && t.text));
  } catch {
    return new Set();
  }
}
