/* «لعبة جوّا تحدي» (2026-12-14): the site's own challenges a developer's game can sit in, and the routes they open on.
   Kept apart from extgame.js (which brings the zip reader) so the small «ألعاب إضافية» layer stays light. */
export const XG_TARGETS = [
  ['pharma', 'تحدي الفارما', '/challenge'], ['org', 'الكيمياء العضوية', '/organic'], ['med', 'الكيمياء الطبية', '/medchem'],
  ['anat', 'تحدي الأناتومي', '/anatomy'], ['bot', 'تحدي الصيدلة النباتية', '/botany'], ['res', 'تحدي الأساليب والبحث العلمي', '/research'],
  ['mic', 'تحدي المايكرو', '/micro'], ['ceu', 'تحدي الصيدلانيات', '/pharmaceutics'], ['pat', 'تحدي الباثو', '/pathology'],
  ['phys', 'فسيولوجية الأمراض', '/pathophys'], ['gen', 'علم الوراثة الجزيئي', '/genetics'], ['tox', 'علم السموم', '/toxicology'], ['dd', 'تصميم الدواء', '/drug-design'],
  ['rx', 'العلاجيات الدوائية', '/pharmacotherapy'], ['bio', 'تحدي الكيمياء الحيوية', '/biochem'],
];
// the challenge a page belongs to: a site challenge by its route, or a built one (/c/<slug> → 'cc-<slug>')
export function xgKeyOf(path) {
  const p = String(path || '').replace(/\/+$/, '');
  const c = p.match(/^\/c\/([a-z0-9-]+)$/);
  if (c) return /^g-/.test(c[1]) ? '' : 'cc-' + c[1];
  const t = XG_TARGETS.find(([, , r]) => p === r || p.startsWith(r + '/'));
  return t ? t[0] : '';
}
