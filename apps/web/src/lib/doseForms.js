/* The dosage forms of «المجسمات 3D» (public/challenge/ceutics-forms.js) for the cards under an answer of «اسأل البطة»
   (owner, 2026-12-29; components/FormCards.jsx): which forms a question is about. The pictures in /challenge/forms/ are the models themselves,
   drawn by tools/make-form-pics.mjs: run it again when a model changes. */
// [id, English, Arabic, how it is written]
export const DOSE_FORMS = [
  ['transdermal_patch', 'Transdermal patch', 'لصقة جلدية', /(?:transdermal |skin )?patch(?:es)?|لصق(?:ة|ه|ات)/],
  ['syrup_bottle', 'Syrup', 'شراب', /syrups?|شراب(?:ات)?/],
  ['oral_solution_bottle', 'Oral solution', 'محلول فموي', /oral solutions?|محلول فموي|محاليل (?:ال)?فموية/],
  ['oral_drops_bottle', 'Oral drops', 'نقط فموية', /oral drops?|نقط فموية/],
  ['suspension_bottle', 'Suspension', 'معلّق', /suspensions?|معلق(?:ات)?/],
  ['powder', 'Powder (sachet)', 'بودرة', /(?:oral |effervescent )?powders?|sachets?|بودرة|مسحوق/],
  ['emulsion_bottle', 'Emulsion', 'مستحلب', /emulsions?|مستحلب(?:ات)?/],
  ['cream', 'Cream', 'كريم', /creams?|كريم(?:ات)?/],
  ['ointment', 'Ointment', 'مرهم', /ointments?|مرهم|مراهم/],
  ['paste', 'Paste', 'معجون', /pastes?|معجون/],
  ['gel', 'Gel', 'جل', /(?:hydro)?gels?|جل/],
  ['suppository', 'Suppository', 'تحميلة', /suppositor(?:y|ies)|تحميل[ةه]|تحاميل/],
  ['pessary', 'Pessary', 'لبوس مهبلي', /pessar(?:y|ies)|vaginal (?:suppositor(?:y|ies)|tablets?)|لبوس(?: مهبلي)?|تحاميل مهبلية|تحميلة مهبلية/],
  ['metered_dose_inhaler', 'Metered-dose inhaler (MDI)', 'بخاخ استنشاق', /metered[- ]dose inhalers?|p?mdis?|inhalers?|بخاخ(?:ات)?(?: استنشاق| الربو)?/],
  ['nebulizer_mask', 'Nebulizer mask', 'قناع النيبولايزر', /nebuli[sz]ers?(?: mask)?|نيبولايزر|نبولايزر|جهاز (?:ال)?تبخير/],
  ['ampoule', 'Ampoule', 'أمبولة', /ampoules?|ampules?|[أا]مبول(?:ة|ات)?/],
  ['vial', 'Vial', 'فيال', /vials?|فيال(?:ات)?/],
  ['prefilled_syringe', 'Prefilled syringe', 'سرنجة معبأة', /(?:pre-?filled )?syringes?|سرنج(?:ة|ات)(?: معبأة)?/],
  ['injection_cartridge', 'Injection cartridge', 'خرطوشة حقن', /cartridges?|خرطوش[ةه](?: حقن)?/],
  ['implant', 'Implant', 'غرسة', /implants?|غرس[ةه]|غرسات/],
  ['eye_drops_bottle', 'Eye drops', 'قطرة عين', /(?:eye|ophthalmic) (?:drops?|solutions?)|قطر(?:ة|ات) (?:ال)?(?:عين|عيون)/],
  ['nasal_spray', 'Nasal spray', 'بخاخ أنف', /nasal sprays?|بخاخ (?:ال)?[أا]نف/],
  ['tablet', 'Tablet', 'قرص', /(?:coated |film-coated |enteric-coated )?tablets?|قرص|[أا]قراص|حبوب/],
  ['caplet', 'Caplet', 'كابلت', /caplets?|كابلت/],
  ['chewable_tablet', 'Chewable tablet', 'قرص مضغ', /chewable(?: tablets?)?|(?:قرص|[أا]قراص) (?:ال)?مضغ/],
  ['effervescent_tablet', 'Effervescent tablet', 'قرص فوّار', /effervescent(?: tablets?)?|(?:قرص |[أا]قراص |حبوب )?(?:ال)?فوار(?:ة)?/],
  ['sublingual_tablet', 'Sublingual tablet', 'قرص تحت اللسان', /sublingual(?: tablets?)?|(?:قرص|[أا]قراص|حب[ةه]) تحت (?:ال)?لسان/],
  ['lozenge', 'Lozenge', 'قرص استحلاب', /lozenges?|troches?|(?:قرص |[أا]قراص )(?:ال)?(?:استحلاب|مص)/],
  ['granules', 'Granules', 'حبيبات', /granules?|(?<!حجم |حجم ال)حبيبات/],
  ['hard_capsule', 'Hard capsule', 'كبسولة صلبة', /hard(?: gelatin)? capsules?|كبسول(?:ة|ات) (?:ال)?صلبة/],
  ['softgel_capsule', 'Soft gelatin capsule', 'كبسولة جيلاتينية رخوة', /soft(?: gelatin)? capsules?|soft ?gels?|كبسول(?:ة|ات) (?:(?:ال)?جيلاتينية )?(?:ال)?(?:رخوة|طرية)/],
  ['oral_film_strip', 'Oral film strip', 'شريط فموي', /oral (?:film|strip)s?(?: strips?)?|شريط فموي/],
  ['medicated_film', 'Medicated film', 'فيلم دوائي', /medicated films?|فيلم دوائي/],
];
// a word for more than one of them
const WIDE = [[['ampoule', 'vial', 'prefilled_syringe'], /injections?|injectables?|parenterals?|حقن(?:ة)?/], [['hard_capsule', 'softgel_capsule'], /capsules?|كبسول(?:ة|ات)/], [['oral_drops_bottle', 'eye_drops_bottle'], /drops|قطرات|نقط/]];
export const FORM_CARDS = 6;
const plain = (s) => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '');
const ALL = [...DOSE_FORMS.map(([id, , , re]) => [[id], re]), ...WIDE]
  .map(([ids, re]) => [ids, new RegExp(`(?<![\\p{L}])(?:[وف]?[بكل]?(?:ال|ل)?)?(?:${re.source.replace(/(?<=[\u0600-\u06FF]) (?=[\u0600-\u06FF])/g, ' (?:ال)?')})(?![\\p{L}])`, 'giu'), re.source.length]);
// the forms a text names, in its order; at one place the longest name wins («effervescent tablet» is no plain tablet)
export function findForms(text) {
  const s = plain(text), hits = ALL.flatMap(([ids, re]) => Array.from(s.matchAll(re), (m) => ({ ids, at: m.index, end: m.index + m[0].length })));
  hits.sort((a, b) => a.at - b.at || b.end - a.end);
  let end = -1; const out = [];
  hits.forEach((h) => { if (h.at < end) return; end = h.end; h.ids.forEach((id) => { if (!out.includes(id)) out.push(id); }); });
  return out;
}
const ALL_FORMS = /[أا]شكال\S*\s+(?:ال)?(?:جرع|صيدلان|دوائي)|(?:ال)?شكل\s+(?:ال)?صيدلاني|dosage forms?/iu;
const LOOKS = /(?<!\p{L})(?:ال|لل?)?(?:شكل|[أا]شكال|صور[ةه]|صورت)(?:ه|ها|هم)?(?!\p{L})|(?<!\p{L})[إا]?رسم|\blooks? like\b|\bpictures?\b|\bdraw\b|\bshow me\b/iu;
const ABOUT = /(?:شو|ايش|إيش|ما)\s+(?:هو|هي|هم|يعني)|عر[ّ]?ف|تعريف|احكيلي|اشرح|فرق|قارن|[أا]نواع|مزايا|مميزات|عيوب|مكونات|تحضير|تصنيع|بيتصنع|\bwhat (?:is|are)\b|define|explain|differen|compare|\bvs\b|types? of|advantages|excipients|prepar|manufactur/iu;
// a dose or a patient's treatment is no question on the form, though it says «syrup»
const DOSE = /جرع(?!\S* (?:ال)?(?:صيدلان|دوائي))|\bdos(?:e|es|ing)\b|مريض|طفل|حامل|patient|child|pregnan|\d\s*(?:mg|ml|ملغ|مل)\b/iu;
/* what to show under an answer: the forms its question is about; the answer's own when the question asks for the forms of something («الأشكال
   الصيدلانية للـ ibuprofen»), or only says «ورجيني شكله» after an answer on one (`before`) */
export function formsFor({ q, a, before = '', mol = false }) {
  const inQ = findForms(q);
  if (ALL_FORMS.test(plain(q))) return [...new Set([...inQ, ...findForms(a)])].slice(0, FORM_CARDS);
  if (DOSE.test(plain(q))) return [];
  const looks = LOOKS.test(plain(q));
  if (inQ.length) return looks || ABOUT.test(plain(q)) || String(q).trim().split(/\s+/).length <= 2 ? inQ.slice(0, FORM_CARDS) : [];
  return looks && !mol && String(q).length < 40 ? findForms(before).slice(0, 3) : [];
}
