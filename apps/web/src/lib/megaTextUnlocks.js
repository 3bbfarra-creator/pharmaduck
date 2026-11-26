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
