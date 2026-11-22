/* Doctor / doctora (2026-11-18): the student picks دكتور or دكتورة on the start screen (or in the menu),
   kept on this device in pdx_gender ('m' | 'f'; empty = not chosen yet, treated as 'm').
   Arabic texts can hold both forms as [male|female], e.g. 'سهران[|ة] يا {dr}؟' → سهران / سهرانة.
   useLanguage().t() fills these in by itself, so a text only needs the brackets. */
const KEY = 'pdx_gender';

export const readGender = () => {
  try { const v = localStorage.getItem(KEY); return v === 'f' || v === 'm' ? v : ''; } catch { return ''; }
};

export const saveGender = (v) => {
  const g = v === 'f' ? 'f' : 'm';
  try { localStorage.setItem(KEY, g); } catch { /* storage may be blocked */ }
  window.dispatchEvent(new CustomEvent('pd:gender', { detail: g }));
};

// pick the male or female part of every [male|female] in a text
export const genderText = (s, gender) =>
  typeof s === 'string' && s.includes('[') ? s.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, m, f) => (gender === 'f' ? f : m)) : s;

// "دكتور محمد" / "دكتورة سارة" / "Dr. Sara"
export const drTitle = (gender, name, language) =>
  language === 'ar' ? `${gender === 'f' ? 'دكتورة' : 'دكتور'}${name ? ` ${name}` : ''}` : (name ? `Dr. ${name}` : 'doctor');
