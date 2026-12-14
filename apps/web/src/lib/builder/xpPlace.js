/* «بالقائمة»: where the page's line sits (owner, 2026-12-14: «خلي المطور يحدد وين فوق ولا تحت»). Kept in grp as
   'pgm:<code>' (the worker keeps 10 letters of grp, and grp is what the menu's list gets); plain 'pgm' is after the games.
   Header.jsx puts the line right after the menu line named here (after the owner's own order of the menu), or first or last. */
export const XP_PLACES = [
  ['top', '', 'أول القائمة'], ['dash', 'dash', 'بعد لوحة التحكم'], ['home', 'home', 'بعد الرئيسية'], ['favs', 'favs', 'بعد المفضلة'],
  ['chal', 'challenges', 'بعد التحديات'], ['pdf', 'pdfsearch', 'بعد خلّي الـ PDF بيبحث'], ['games', 'games', 'بعد الألعاب'],
  ['fun', 'fun', 'بعد أن تكون صيدلياً'], ['mega', 'mega', 'بعد Mega Duck'], ['lb', 'lb', 'بعد المتصدرين'], ['end', '', 'آخر القائمة'],
];
export const isMenuGrp = (g) => /^pgm(:|$)/.test(g || '');
export const placeOf = (g) => { const c = String(g || '').split(':')[1] || 'games'; return XP_PLACES.find((p) => p[0] === c) || XP_PLACES[6]; };
