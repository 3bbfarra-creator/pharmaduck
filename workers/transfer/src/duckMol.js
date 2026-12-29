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
export const MOL_RULE = 'إذا السؤال كيمياء دوائية أو عضوية (تركيب، SAR، مجموعة وظيفية، تفاعل، تسمية، أو مركّب معيّن): آخر سطر بالجواب علامة لكل مركّب أساسي بالسؤال، من 1 لـ 3، بالاسم الإنجليزي العلمي: [[STRUCTURE:fluoxetine]]. مركّب واحد مش صنف، وما بتذكر العلامة بالكلام. بأي سؤال تاني ما تكتبها.';

const CHEM = /structur|skeletal|moiet|scaffold|pharmacophor|functional group|\bSAR\b|chemi(?!cal incompat)|synthes[ie]|\breaction\b(?! to\b)|iupac|nomenclature|isomer|chiral|stereo|enantiomer|hydroly|prodrug|lipophil|\bpka\b|aromatic|substitu(?:ent|ted)|\blactam\b|(?:piperidine|piperazine|phenyl|imidazole|pyridine|\w+cyclic|benzene) ring|nucleophil|electrophil|carbonyl|hydroxyl|بني(?:ة|ته|تها)|تركيب(?!ة دوائي)|كيميا|حلق(?:ة|ات)|مجموع\S* (?:ال)?وظيفي|[إا]?رسم(?:لي|ة|ته|تها|ها)?(?!\p{L})|تفاعل(?!\S* (?:ال)?(?:دوائي|دوا))|تسمي[ةه]|[أا]يزومر|متصاوغ|اصطناع|صيغ(?:ة|ته|تها)/iu;
const CARE = /side effects?|adverse|indicat|\buses?\b|counsel|monitor|treat|therap|patient|أعراض|اعراض|جانبي|استخدام|استعمال|بيستخدم|بينستعمل|نصيح|علاج|بعالج|مريض|متى|إيمتى|سعر/iu;
export const isChem = (q) => CHEM.test(q);
/* the reply with its compounds: null when it is no answer to a question about one. «شو هو الـ fluoxetine؟» is one; its dose or its side effects are
   not, unless the question speaks of chemistry */
export function withMols(r, body, hints) {
  const q = String((body && body.q) || ''), mode = (body && body.mode) || '', { structures: said = [], ...rest } = r;
  if (!r.a || hints || !['', 'web', 'teach', 'again'].includes(mode) || (r.chk && r.chk.v === 'none' && !said.length)) return rest;
  const chem = CHEM.test(q) || CHEM.test(String(body.mean || ''));
  if (!chem && (CARE.test(q) || riskyOf('', q))) return rest;
  // more than three in the question are a question's options: the marks and the answer say which one matters
  const own = Array.from(new Set(drugsOf(q).map((d) => d.w.toLowerCase()).filter(isName)));
  const all = [...said, ...(own.length <= MOL_MAX ? own : [])], seen = new Set();
  return { ...rest, structures: all.filter((x) => { const k = x.toLowerCase(); return !seen.has(k) && seen.add(k); }).slice(0, MOL_MAX), ...(chem ? { chem: 1 } : {}) };
}
