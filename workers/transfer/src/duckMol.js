/* The compounds an answer is about, for the structure cards under it (owner, 2026-12-29). The model marks them, `[[STRUCTURE:fluoxetine]]`; the mark is
   taken out of the text here and goes as `structures`. The page draws the site's own molecules, finds the ones a model forgot, and asks PubChem for the
   rest (apps/web/src/lib/moleculeIndex.js). No `structures` in a reply = no cards under it. */
import { drugsOf } from './duckNames.js';
import { riskyOf } from './duckTrust.js';

export const MOL_MAX = 3;
const MARK = /\s*\[\[\s*STRUCTURE\b\s*:?([^\]\n]*)(?:\]{1,2}|$)/gim;
export const noMol = (t) => String(t).replace(MARK, '');
// a name as PubChem reads one, and never anything else: it goes into an address
const NAME = /^[\p{L}\d][\p{L}\d ,.'′()[\]+-]{1,79}$/u;
// «ketone», «cephalosporin»: a family, and PubChem would draw some member of it as the thing itself
const FAMILY = /^(?:amine|ketone|aldehyde|amide|imide|imine|enamine|enol|enolate|ester|ether|alcohol|thiol|alkene|alkyne|alkane|lactam|lactone|carboxylic acid|amino acid|benzodiazepine|cephalosporin|penicillin|sulfonamide|sulfonylurea|barbiturate|statin|(?:fluoro)?quinolone|macrolide|aminoglycoside|opioid|catecholamine|steroid|nucleophile|electrophile|nsaid)s?$/i;
const isName = (x) => NAME.test(x) && !FAMILY.test(x);
export const molsOf = (t) => Array.from(String(t || '').matchAll(MARK), (m) => m[1].trim()).filter(isName);
export const MOL_RULE = 'إذا السؤال كيمياء دوائية أو عضوية (تركيب، SAR، مجموعة وظيفية، تفاعل، تسمية، أو مركّب معيّن): آخر سطر بالجواب علامة لكل مركّب أساسي بالسؤال، من 1 لـ 3، بالاسم الإنجليزي العلمي: [[STRUCTURE:fluoxetine]]. مركّب واحد مش صنف، وما بتذكر العلامة بالكلام. الموقع بيرسم التركيب لحاله تحت جوابك: ما تحكي إنك ما بتقدر ترسم أو إنه ما في رسمة، واشرح بالكلام حلقاته ومجموعاته الوظيفية. إذا السؤال عن صنف، اختار أشهر أدويته. إذا السؤال عن شكل جرعة (قرص، كبسولة، تحميلة، كريم، بخاخ…) أو عن الأشكال الصيدلانية: ما تكتب العلامة. الموقع بيعرض صورة الشكل ومجسمه تحت جوابك، فسمّي كل شكل باسمه الإنجليزي ووصفه، وما تحكي إنك ما بتقدر تعرض صورة. بأي سؤال تاني ما تكتبها.';

const CHEM = /structur|skeletal|moiet|scaffold|pharmacophor|functional group|\bSAR\b|chemi(?!cal incompat)|synthes[ie]|\breaction\b(?! to\b)|iupac|nomenclature|isomer|chiral|stereo|enantiomer|hydroly|prodrug|lipophil|\bpka\b|aromatic|substitu(?:ent|ted)|\blactam\b|(?:piperidine|piperazine|phenyl|imidazole|pyridine|\w+cyclic|benzene) ring|nucleophil|electrophil|carbonyl|hydroxyl|بني(?:ة|ته|تها)|تركيب(?!ة دوائي)|كيميا|حلق(?:ة|ات)|مجموع\S* (?:ال)?وظيفي|[إا]?رسم(?:لي|ة|ته|تها|ها)?(?!\p{L})|تفاعل(?!\S* (?:ال)?(?:دوائي|دوا))|تسمي[ةه]|[أا]يزومر|متصاوغ|اصطناع|صيغ(?:ة|ته|تها)/iu;
const CARE = /side effects?|adverse|indicat|\buses?\b|counsel|monitor|treat|therap|patient|أعراض|اعراض|جانبي|استخدام|استعمال|بيستخدم|بينستعمل|نصيح|علاج|بعالج|مريض|متى|إيمتى|سعر/iu;
// «ورجيني شكل الـ amoxicillin», «شكله؟»: its structure, but not a dosage form nor a blood count (owner, 2026-12-29: «ما بتطلع»)
const LOOKS = /(?<!\p{L})[إا]?رسموه?ا?(?!\p{L})|(?<!\p{L})[إا]?رسمه(?!\p{L})|(?<!\p{L})(?:ال|لل?)?(?:شكل|[أا]شكال|صور[ةه]|صورت)(?:ه|ها|هم)?(?!\p{L})|\blooks? like\b|\bpicture of\b|\bdraw\b/iu;
const FORMS = /[أا]?شك[ا]?ل\S* (?:ال)?(?:صيدلان|جرع|دوائي)|شكل عام|صور[ةه] (?:ال)?(?:دم|[أا]شع)|dosage forms?/iu;
// a tablet, a suppository, a cream: the page shows its picture and its 3D model (lib/doseForms.js), never a compound
const FORM_W = /\b(?:tablets?|caplets?|capsules?|softgels?|lozenges?|suppositor(?:y|ies)|pessar(?:y|ies)|creams?|ointments?|pastes?|gels?|syrups?|suspensions?|emulsions?|powders?|granules?|ampoules?|vials?|syringes?|inhalers?|nebuli[sz]ers?|patch(?:es)?|implants?|drops|sprays?)\b|(?<!\p{L})(?:[وف]?[بكل]?(?:ال|ل)?)?(?:قرص|[أا]قراص|حبوب|كبسول(?:ة|ات)|تحميل[ةه]|تحاميل|كريم|مرهم|مراهم|معجون|جل|شراب|معلق|مستحلب|بودرة|[أا]مبول[ةه]|فيال|سرنج[ةه]|بخاخ|لصق[ةه]|غرس[ةه]|قطر[ةه])(?!\p{L})/iu;
export const isForm = (q) => (FORMS.test(q) && !/صور[ةه]|شكل عام/.test(q)) || (LOOKS.test(q) && FORM_W.test(q));
const isShape = (q) => LOOKS.test(q) && !FORMS.test(q) && !FORM_W.test(q);
const FAMS = new RegExp(FAMILY.source.slice(1, -1).replace(/^/, '\\b') + '\\b|ستاتين|بنسلين|سيفالوسبورين|بنزوديازيبين|باربيتيوريت|كينولون|ماكروليد', 'i');
export const isChem = (q) => CHEM.test(q) || isShape(q);
// a drug to draw, and nothing that tells of a scheme or a mechanism
export const drawsOne = (q, topic) => /رسم|\bdraw\b/i.test(q) && !/مخطط|تشارت|chart|diagram|map|خريط|[آأا]لي[ةه]|مسار|خطو|مراحل|دور[ةه]|عمل|علاج|pathway|steps?|mechanism|cycle/i.test(q) && drugsOf(String(topic || '')).length === 1 && /^\S+(?: \S+)?$/.test(String(topic).trim());
// «ما بقدر أرسم تركيبات»: the page draws it right under that line
const CANT = /(?:ما|مش|لا|لن)\s+(?:\S+\s+)?(?:ب?[أا]?قدر|قادر|[أا]ستطيع|بمقدوري)[^.\n]{0,40}(?:رسم|عرض|ورجي|صور)|ما في\S*\s+(?:\S+\s+)?(?:رسم|صور|شكل)|(?:لا|ما)\s+(?:بي?|ي)عرض|\b(?:can(?:no|['’])t|unable to|not able to)\b[^.\n]{0,30}\b(?:draw|display|show|image|picture)/iu;
export const noCant = (t, q) => ((isChem(q) || isForm(q)) && CANT.test(t) ? String(t).split('\n').map((l) => (CANT.test(l) ? l.split(/(?<=[.!؟?])\s+/).filter((x) => !CANT.test(x)).join(' ') : l)).join('\n').replace(/\n{3,}/g, '\n\n').trim() : t);
/* the reply with its compounds: null when it is no answer to a question about one. «شو هو الـ fluoxetine؟» is one; its dose or its side effects are
   not, unless the question speaks of chemistry */
export function withMols(r, body, hints) {
  const q = String((body && body.q) || ''), mode = (body && body.mode) || '', { structures: said = [], ...rest } = r;
  if (!r.a || hints || !['', 'web', 'teach', 'again'].includes(mode)) return rest;
  if (isForm(q) && !CHEM.test(q)) return { ...rest, a: noCant(rest.a, q) || rest.a };
  const mean = String(body.mean || ''), shape = isShape(q) || isShape(mean), chem = CHEM.test(q) || CHEM.test(mean);
  if (!chem && !shape && (CARE.test(q) || FORMS.test(q) || riskyOf('', q))) return rest;
  // more than three in the question are a question's options: the marks and the answer say which one matters
  const named = (t) => Array.from(new Set(drugsOf(t).map((d) => d.w.toLowerCase()).filter(isName)));
  let own = named(q);
  // «وشكله؟», «شكل الوارفارين»: the drug's name is in what the router understood
  const more = [mean, ...(Array.isArray(body.parts) ? body.parts : [])].join(' \n ').slice(0, 600);
  if (!own.length && (shape || chem) && q.length < 60) own = named(more);
  if (own.length > MOL_MAX) own = [];
  const none = r.chk && r.chk.v === 'none';
  if (none && !said.length && !(shape && own.length)) return rest;
  const all = [...said, ...own.filter((x) => !said.some((y) => y.toLowerCase().split(' ').includes(x)))], seen = new Set();
  const structures = all.filter((x) => { const k = x.toLowerCase(); return !seen.has(k) && seen.add(k); }).slice(0, MOL_MAX);
  // …an answer kept from before may say it too, and with nothing else in it the drawing is the answer
  if (structures.length) rest.a = noCant(rest.a, q);
  const hollow = rest.a !== r.a && rest.a.replace(/^.*[:：]\s*$/gm, '').replace(/\[\d+\]/g, '').trim().length < 25;
  if (structures.length && (hollow || (none && shape))) { rest.a = /[\u0600-\u06FF]/.test(q) ? 'ما لقيت شرح موثوق لشكله، وهاد تركيبه:' : 'I found no reliable explanation of its shape; this is its structure:'; if (hollow) { rest.src = []; delete rest.chk; } }
  return { ...rest, structures, ...(chem || (shape && FAMS.test(`${q} ${more}`)) ? { chem: 1 } : {}) };
}
