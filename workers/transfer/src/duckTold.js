// Emergency doses, and a child's by his weight, told by code from a source the owner adopted (ADOPTED in duckKeep.js), with no model (owner, 2026-12-30):
// the writer took the dose from another row, or a check cut the sum it had made right («0.18 mg», «60–90 mg»), so the same question came back with the
// dose one time and without it the next. Only a plain question on that dose; anything more goes to the model, with the same source beside it.
import { ar, allergyOf, isAllergen, found, roleAt } from './duckFamily.js';
import { groupsOf, illsOf } from './duckGroup.js';
import { weightOf } from './duckWeight.js';
import { subsOf } from './duckNames.js';
import { ageDays, SNAKE } from './duckKeep.js';
import { digits } from './duckTrust.js';
import { crOf } from './duckRow.js';
import { optionsOf } from './duckParts.js';

const n2 = (x) => String(+x.toFixed(2)), of = (a, b, w) => (a === b ? n2(a * w) : `${n2(a * w)}–${n2(b * w)}`);
const KID = /طفل|طفله|رضيع|ولد(?!ت)|بنت|ابن|child|infant|toddler|\bboy\b|\bgirl\b|\bbaby\b|p(?:a)?ediatric/i, BIG = /بالغ|كبير|رجل|adult|\bman\b|\bwoman\b/i;
const MORE = /ليش|كيف|اشرح|اليه|اعراض|موانع|بديل|فرق|\b(?:why|how does|explain|mechanism|side effects?|contraindicat\w*|alternative|compare|difference|infusion|drip|cardiac arrest|croup|maintenance)\b|تسريب|تنقيط|توقف (?:ال)?قلب|هستامين|كورتي|ستيرويد|سوائل|antihistamin|steroid|\bfluids?\b/i;
// taken too much of it: a question on poisoning, never the usual dose
const TOX = /سام[هة]?(?!\p{L})|سمي[هة]?(?!\p{L})|تسمم|زاي?ده|بلع|ابتلع|toxic|overdos|poison|swallow|ingest/iu;
// his age in months; null when he does not say
export const monthsOf = (q) => { const s = digits(ar(q)), m = s.match(/(\d{1,3})\s*[- ]?(?:شهر|شهور|اشهر|months?\b|mo\b)/i), y = s.match(/(\d{1,3})\s*[- ]?(?:سن[هين]\S*|سنوات|years?\b|yrs?\b|y\/?o\b)/i); return m ? +m[1] : y ? +y[1] * 12 : null; };

const PREV = /وقا[يئء]|prophyla|prevent/i;
const T = {
  'w-ana': { drugs: ['epinephrine'], say(q, n, en) {
    const w = weightOf(q), age = monthsOf(q), kid = w ? !BIG.test(ar(q)) && w < 50 : KID.test(ar(q)) || (age != null && age < 144), d = Math.min(0.5, 0.01 * w), had = pastOf(q, allergyOf(q)).map((x) => x.w).join(en ? ' and ' : ' و');
    return en ? [`**Epinephrine (adrenaline) is the first drug in anaphylaxis, given at once: 0.01 mg/kg IM, 0.5 mg at most** [${n}].`,
      w ? `**For ${n2(w)} kg:** 0.01 mg/kg × ${n2(w)} kg = ${n2(0.01 * w)} mg${0.01 * w > 0.5 ? ', so 0.5 mg (the maximum)' : ''} = ${n2(d)} mL of the 1 mg/mL (1:1000) solution [${n}].${kid && w > 30 ? ` The FDA label gives 0.3–0.5 mg from 30 kg [${n + 1}].` : ''}` : kid ? `- By age when the weight is not known: 0.15 mg at 1–5 years, 0.3 mg at 6–12 years [${n}].` : `- Adults and teenagers: 0.5 mg = 0.5 mL of the 1 mg/mL (1:1000) solution [${n}]. The FDA label writes it as 0.3–0.5 mg [${n + 1}].`,
      `- Where: into the muscle of the outer middle thigh (anterolateral thigh) [${n}].`, `- Repeat every 5–15 minutes if he does not improve [${n}].`,
      `- Antihistamines and corticosteroids are second line and never take its place [${n}].`, ...(had ? [`- ${had[0].toUpperCase() + had.slice(1)}, and its family, is not given to him again.`] : []), 'Call the emergency services at once.']
      : [`**الـ epinephrine (adrenaline) هو أول دوا بالـ anaphylaxis وبينعطى فوراً: 0.01 mg/kg بالعضل (IM)، وأقصى جرعة 0.5 mg** [${n}].`,
        w ? `**لوزن ${n2(w)} kg:** 0.01 mg/kg × ${n2(w)} kg = ${n2(0.01 * w)} mg${0.01 * w > 0.5 ? '، يعني 0.5 mg (الحد الأقصى)' : ''} = ${n2(d)} mL من تركيز 1 mg/mL (1:1000) [${n}].${kid && w > 30 ? ` ونشرة الـ FDA بتكتبها 0.3–0.5 mg من وزن 30 kg [${n + 1}].` : ''}` : kid ? `- إذا الوزن مش معروف، بالعمر: 0.15 mg لعمر 1–5 سنين، و0.3 mg لعمر 6–12 سنة [${n}].` : `- البالغ والمراهق: 0.5 mg = 0.5 mL من تركيز 1 mg/mL (1:1000) [${n}]. ونشرة الـ FDA بتكتبها 0.3–0.5 mg [${n + 1}].`,
        `- وين: بعضلة الفخذ من برّا بالنص (anterolateral thigh) [${n}].`, `- بتتكرر كل 5–15 دقيقة إذا ما تحسن [${n}].`,
        `- مضادات الهستامين والكورتيزون خط تاني، وما بيحلّوا محله [${n}].`, ...(had ? [`- الـ ${had} وعيلته ما بينعطوا إله مرة تانية.`] : []), 'اطلبوا الإسعاف فوراً.'];
  } },
  'w-enox': { drugs: ['enoxaparin'], renal: true, when: (q) => {
    const c = crOf(q), pre = PREV.test(ar(q)); return !KID.test(ar(q)) && !/نزيف|نزف|bleed|stemi|احتشاء|جلطه قلب|dialys|غسيل|HIT\b/i.test(ar(q)) && (c ? c < 30 || !pre : !pre && /علاج|treat|therap|\bDVT\b|\bPE\b|جلط/i.test(ar(q)));
  }, say(q, n, en) {
    const w = weightOf(q), c = crOf(q), low = c && c < 30, pre = PREV.test(ar(q)), k = n2(w), how = low ? (en ? 'once daily' : 'مرة باليوم') : (en ? 'every 12 hours' : 'كل 12 ساعة');
    const treat = en ? [`**Enoxaparin treatment dose${low ? ` with a CrCl of ${n2(c)} mL/min (below 30)` : ''}: 1 mg/kg SC ${how}** [${n}].`, w ? `**For ${k} kg:** 1 mg/kg × ${k} kg = **${k} mg ${how}** [${n}].` : '']
      : [`**الـ enoxaparin العلاجي${low ? ` مع CrCl ${n2(c)} mL/min (أقل من 30)` : ''}: 1 mg/kg تحت الجلد (SC) ${how}** [${n}].`, w ? `**لوزن ${k} kg:** 1 mg/kg × ${k} kg = **${k} mg ${how}** [${n}].` : ''];
    const prev = en ? `${pre ? '**' : '- '}Prophylaxis with a CrCl below 30: 30 mg SC once daily${pre ? '**' : ''} [${n}].` : `${pre ? '**' : '- '}للوقاية مع CrCl أقل من 30: 30 mg تحت الجلد (SC) مرة باليوم${pre ? '**' : ''} [${n}].`;
    return [...(pre ? [] : treat), ...(low ? [prev] : [en ? `- For an inpatient with DVT, 1.5 mg/kg SC once daily is another regimen [${n}].` : `- لمريض DVT بالمستشفى في نظام تاني: 1.5 mg/kg تحت الجلد مرة باليوم [${n}].`, en ? `- With a CrCl below 30, the treatment dose is once daily [${n}].` : `- إذا الـ CrCl أقل من 30، الجرعة العلاجية بتصير مرة باليوم [${n}].`]),
      en ? '- Watch for bleeding, more so when the kidneys are weak.' : '- راقبوا النزيف، خصوصاً مع ضعف الكلى.'].filter(Boolean);
  } },
  'w-ibuotc': { drugs: ['ibuprofen'], when: (q) => !KID.test(ar(q)) && !TOX.test(ar(q)), say: (q, n, en) => (en
    ? [`**Ibuprofen without a prescription, adults and children 12 and over: 1200 mg in 24 hours at most** (6 tablets of 200 mg), unless a doctor directs otherwise [${n}].`, `- The dose: 200 mg every 4–6 hours, or 400 mg if 200 mg is not enough [${n}].`, `- Under 12 years: ask a doctor [${n}].`]
    : [`**الـ ibuprofen بدون وصفة، للبالغ ومن عمر 12 سنة: 1200 mg بالـ 24 ساعة كحد أقصى** (6 حبات من 200 mg)، إلا إذا الطبيب حدد غير هيك [${n}].`, `- الجرعة: 200 mg كل 4–6 ساعات، أو 400 mg إذا الـ 200 ما كفت [${n}].`, `- أقل من 12 سنة: بنسأل الطبيب [${n}].`]) },
  'w-digr': { drugs: ['digoxin'], renal: true, when: (q) => !KID.test(ar(q)) && !TOX.test(ar(q)), say(q, n, en) { const c = crOf(q);
    return en ? [`**No, not the usual dose${c ? ` with a CrCl of ${n2(c)} mL/min` : ''}: digoxin leaves by the kidneys, so weak kidneys need a smaller maintenance dose, chosen by CrCl** [${n}].`, `- It is adjusted by the clinical response and the digoxin level, and steady state takes longer to reach [${n}].`, `- Watch potassium, magnesium and calcium: low potassium or magnesium, or high calcium, makes toxicity more likely [${n}].`, `- Signs of toxicity: nausea, vomiting, visual disturbances and arrhythmias [${n}].`, 'The doctor sets the new dose.']
      : [`**لأ، مش الجرعة العادية${c ? ` مع CrCl ${n2(c)} mL/min` : ''}: الـ digoxin بيطلع من الكلى، فمع ضعف الكلى بدها جرعة استمرارية أقل، بتتحدد حسب الـ CrCl** [${n}].`, `- بتتعدل حسب الاستجابة ومستوى الـ digoxin بالدم، وبياخد وقت أطول ليثبت مستواه [${n}].`, `- راقبوا الـ potassium والـ magnesium والـ calcium: نقص أول اثنين أو ارتفاع الـ calcium بيزيد احتمال السمية [${n}].`, `- علامات السمية: غثيان، استفراغ، تغيّر بالنظر، وعدم انتظام دقات القلب [${n}].`, 'الجرعة الجديدة بيحددها الطبيب.']; } },
  'w-mtx': { drugs: ['methotrexate'], when: (q) => /rheumat|\bRA\b|روماتو|رماتو|psoria|صدفي/i.test(ar(q)) && !KID.test(ar(q)) && !weightOf(q) && !TOX.test(ar(q)), say(q, n, en) {
    const ps = /psoria|صدفي/i.test(ar(q)), d = ps ? '10–25 mg' : '7.5 mg';
    return en ? [`**Methotrexate in ${ps ? 'psoriasis' : 'rheumatoid arthritis'}: ${d} by mouth once a WEEK**${ps ? '' : ' to start, then adjusted to the response'} [${n}].`, `- Never once a day: daily use by mistake has caused deaths [${n}].`, `- Over 20 mg a week the risk of serious harm rises, such as myelosuppression [${n}].`, `- Contraindicated in pregnancy [${n}].`]
      : [`**الـ methotrexate للـ ${ps ? 'psoriasis' : 'rheumatoid arthritis'}: ${d} بالفم مرة بالأسبوع**${ps ? '' : ' كبداية، وبعدها بتتعدل حسب الاستجابة'} [${n}].`, `- مش كل يوم أبداً: أخذه يومياً بالغلط سبّب وفيات [${n}].`, `- فوق 20 mg بالأسبوع بيزيد خطر الأضرار الشديدة، زي الـ myelosuppression [${n}].`, `- ممنوع بالحمل [${n}].`];
  } },
  // «snakebite and short of breath: adrenaline?»: it was «no» one time and «maybe» the next
  'w-snake': { drugs: ['epinephrine'], say(q, n, en, at) {
    const a = at('w-ana');
    return en ? [`**Yes, if the shortness of breath is part of anaphylaxis** (with hives, swelling, wheeze or low blood pressure): epinephrine (adrenaline) at once, 0.01 mg/kg IM into the outer thigh, 0.5 mg at most, repeated every 5–15 minutes if needed [${a}].`, `- Antivenom itself can cause anaphylaxis: it is stopped for a time and adrenaline is given IM [${n}].`, `- Without signs of anaphylaxis, epinephrine is not the treatment of the venom: that is antivenom, in hospital [${n}].`, 'Short of breath after a snakebite is an emergency: call the emergency services at once.']
      : [`**أه، إذا ضيق النفس جزء من anaphylaxis** (معه شرى أو تورم أو صفير أو هبوط ضغط): epinephrine (adrenaline) فوراً، 0.01 mg/kg بالعضل (IM) بالفخذ من برّا، وأقصى جرعة 0.5 mg، وبتتكرر كل 5–15 دقيقة عند اللزوم [${a}].`, `- الـ antivenom نفسه ممكن يعمل anaphylaxis: بيتوقف مؤقتاً وبينعطى adrenaline بالعضل [${n}].`, `- إذا ما في علامات anaphylaxis، الـ epinephrine مش علاج السم. علاج السم هو الـ antivenom بالمستشفى [${n}].`, 'ضيق النفس بعد لدغة أفعى حالة طوارئ: اطلبوا الإسعاف فوراً.'];
  } },
  'w-prot': { drugs: ['heparin', 'protamine'], say(q, n, en) {
    const u = digits(q).replace(/(\d),(?=\d{3})/g, '$1').match(/(\d{3,6})\s*(?:units?|iu\b|u\b|وحد)/i), mg = u ? Math.min(50, +u[1] / 100) : 0;
    return en ? [`**The antidote is protamine sulfate. For unfractionated heparin: 1 mg of protamine for every 100 units of heparin, 50 mg at most in one dose** [${n}][${n + 1}].`,
      ...(mg ? [`- For ${u[1]} units given just now: ${u[1]} ÷ 100 = ${n2(+u[1] / 100)} mg${+u[1] / 100 > 50 ? ', so 50 mg (the maximum)' : ''}.`] : []),
      `- IV and slowly: 5 mg/min, so 50 mg over 10 minutes [${n + 1}].`, `- Count only the heparin of the last 2–2.5 hours: its half-life is 60–90 minutes, so the more time has passed, the less protamine [${n}]. 30 minutes after an IV dose, half of it may be enough [${n + 2}].`,
      `- Stop the heparin.`, `- For LMWH (enoxaparin) it is another dose: 1 mg for every 100 anti-Xa units (1 mg of enoxaparin) in the first 8 hours, and 0.5 mg after 8 hours [${n + 1}].`]
      : [`**الـ antidote هو protamine sulfate. للـ heparin العادي (UFH): 1 mg protamine لكل 100 units heparin، وأقصى جرعة وحدة 50 mg** [${n}][${n + 1}].`,
        ...(mg ? [`- إذا انعطى هلأ ${u[1]} units: ${u[1]} ÷ 100 = ${n2(+u[1] / 100)} mg${+u[1] / 100 > 50 ? '، يعني 50 mg (الحد الأقصى)' : ''}.`] : []),
        `- بالوريد وببطء: 5 mg/min، يعني 50 mg على 10 دقايق [${n + 1}].`, `- بينحسب بس الـ heparin اللي انعطى بآخر 2–2.5 ساعة، لأنه نص عمره 60–90 دقيقة: كل ما مرق وقت أكتر، الجرعة أقل [${n}]. وبعد 30 دقيقة من جرعة الوريد، نصها ممكن يكفي [${n + 2}].`,
        `- وبيتوقف الـ heparin.`, `- الـ LMWH (enoxaparin) إله جرعة تانية: 1 mg لكل 100 anti-Xa units (يعني لكل 1 mg enoxaparin) بأول 8 ساعات، و0.5 mg بعد 8 ساعات [${n + 1}].`];
  } },
  'w-gluc': { drugs: ['glucagon'], say(q, n, en) {
    const w = weightOf(q), m = monthsOf(q), kid = !BIG.test(ar(q)) && (KID.test(ar(q)) || (w > 0 && w < 40) || (m != null && m < 216));
    const d = !kid ? '1 mg' : w ? (w < 25 ? '0.5 mg' : '1 mg') : m != null ? (m < 72 ? '0.5 mg' : '1 mg') : '';
    return en ? [d ? `**Glucagon ${d} IM or SC (or IV)** [${n}].` : `**Glucagon IM or SC: 0.5 mg under 25 kg (or under 6 years), 1 mg above** [${n}].`, `- The same dose may be repeated after 15 minutes if there is no response, while waiting for the ambulance [${n}].`, `- Or nasal glucagon: 3 mg in one nostril, from the age of 1 year [${n + 1}].`,
      '- Nothing by mouth while he is unconscious (he may choke), and call the emergency services at once.', '- Once he is awake and can swallow: carbohydrate by mouth.']
      : [d ? `**الـ glucagon: ${d} بالعضل (IM) أو تحت الجلد (SC)، وممكن بالوريد (IV)** [${n}].` : `**الـ glucagon بالعضل (IM) أو تحت الجلد (SC): 0.5 mg تحت 25 kg (أو عمر تحت 6 سنين)، و1 mg فوقهم** [${n}].`, `- إذا ما استجاب بعد 15 دقيقة، ممكن تتكرر نفس الجرعة لحد ما يوصل الإسعاف [${n}].`, `- أو glucagon بالأنف: 3 mg بفتحة وحدة، من عمر سنة [${n + 1}].`,
        '- ولا إشي بالفم وهو فاقد الوعي (ممكن يشرق)، واطلبوا الإسعاف فوراً.', '- لما يصحى ويقدر يبلع: كربوهيدرات بالفم.'];
  } },
  'w-nalo': { drugs: ['naloxone'], when: (q) => !/newborn|neonat|مولود|حديث الولاده/i.test(ar(q)) && !(KID.test(ar(q)) && !weightOf(q)), say(q, n, en) {
    const w = weightOf(q), m = monthsOf(q), kid = !BIG.test(ar(q)) && w > 0 && (KID.test(ar(q)) || w < 40 || (m != null && m < 216)), k = n2(w);
    if (kid) return en ? [`**Naloxone in a child with an opioid overdose: 0.01 mg/kg IV first** [${n}].`, `**For ${k} kg:** 0.01 mg/kg × ${k} kg = ${n2(0.01 * w)} mg [${n}].`, `- If the response is not enough, the next dose is 0.1 mg/kg × ${k} kg = ${n2(0.1 * w)} mg [${n}].`, `- IM or SC when there is no IV line [${n}].`, `- Support his breathing first, and keep watching him: the opioid may outlast naloxone [${n}].`]
      : [`**الـ naloxone لطفل معه opioid overdose: أول جرعة 0.01 mg/kg بالوريد (IV)** [${n}].`, `**لوزن ${k} kg:** 0.01 mg/kg × ${k} kg = ${n2(0.01 * w)} mg [${n}].`, `- إذا ما كفّت، الجرعة اللي بعدها 0.1 mg/kg × ${k} kg = ${n2(0.1 * w)} mg [${n}].`, `- بالعضل (IM) أو تحت الجلد (SC) إذا ما في وريد [${n}].`, `- ساعدوه بالتنفس أول، وضلّوا مراقبينه: مفعول الـ opioid ممكن يطوّل أكتر من الـ naloxone [${n}].`];
    return en ? [`**Naloxone in an adult with an opioid overdose: 0.4–2 mg IV** [${n}].`, `- Repeat every 2–3 minutes until he breathes well enough [${n}].`, `- No response after 10 mg in all: question the diagnosis [${n}].`, `- IM or SC when there is no IV line [${n}].`, `- The aim is breathing, not full consciousness [${n + 1}]. Support his breathing meanwhile.`, `- Keep watching him: the opioid may outlast naloxone, and the dose may be needed again [${n}].`]
      : [`**الـ naloxone لبالغ معه opioid overdose: 0.4–2 mg بالوريد (IV)** [${n}].`, `- بتتكرر كل 2–3 دقايق لحد ما يتنفس منيح [${n}].`, `- إذا ما استجاب بعد 10 mg بالمجموع، لازم نشك بالتشخيص [${n}].`, `- بالعضل (IM) أو تحت الجلد (SC) إذا ما في وريد [${n}].`, `- الهدف يرجع يتنفس، مش يصحى كامل [${n + 1}]. وبهالوقت ساعدوه بالتنفس.`, `- ضلّوا مراقبينه: مفعول الـ opioid ممكن يطوّل أكتر من الـ naloxone ويحتاج جرعة تانية [${n}].`];
  } },
  // an adult was given the child's 100 mg/kg (the fixed exam, 2026-12-30)
  'w-men': { drugs: ['ceftriaxone'], ill: 6, say(q, n, en) {
    const w = weightOf(q), m = monthsOf(q), kid = !BIG.test(ar(q)) && (KID.test(ar(q)) || (m != null && m < 144) || (w > 0 && w < 40)), k = n2(w), d = Math.min(2000, 50 * w), old = m != null && m > 720;
    const list = en ? `- Add ampicillin for Listeria when he is over 60, pregnant, diabetic or with weak immunity: ${kid ? 'its dose is the doctor\'s' : '2 g every 4 hours or 3 g every 6 hours'} [${n}].` : `- بينضاف ampicillin عشان الـ Listeria لعمر فوق 60، أو الحمل، أو السكري، أو ضعف المناعة: 2 g كل 4 ساعات أو 3 g كل 6 ساعات [${n}].`;
    const dex = en ? `- Dexamethasone goes with the first dose of the antibiotic: ${kid ? '0.15 mg/kg (10 mg at most)' : '10 mg'} every 6 hours [${n}].` : `- الـ dexamethasone بينعطى مع أول جرعة مضاد: ${kid ? '0.15 mg/kg (أقصى إشي 10 mg)' : '10 mg'} كل 6 ساعات [${n}].`;
    return kid ? (en ? [`**Ceftriaxone in a child's bacterial meningitis (over 1 month old): 50 mg/kg IV every 12 hours, 2 g per dose at most** [${n}].`, w ? `**For ${k} kg:** 50 mg/kg × ${k} kg = ${n2(50 * w)} mg${50 * w > 2000 ? ', so 2000 mg (the maximum)' : ''}: **${n2(d)} mg every 12 hours** [${n}].` : '', dex, 'Meningitis is an emergency: he is treated in hospital, at once.']
      : [`**الـ ceftriaxone لطفل عنده meningitis بكتيري (عمره فوق شهر): 50 mg/kg بالوريد (IV) كل 12 ساعة، وأقصى جرعة وحدة 2 g** [${n}].`, w ? `**لوزن ${k} kg:** 50 mg/kg × ${k} kg = ${n2(50 * w)} mg${50 * w > 2000 ? '، يعني 2000 mg (الحد الأقصى)' : ''}: **${n2(d)} mg كل 12 ساعة** [${n}].` : '', dex, 'الـ meningitis حالة طوارئ: العلاج بالمستشفى وفوراً.']).filter(Boolean)
      : (en ? [`**Ceftriaxone in an adult's bacterial meningitis: 2 g IV every 12 hours** (4 g a day) [${n}].`, `- Not the usual 1 g once a day: that is for milder infections.`, old ? list.replace('when he is over 60, pregnant, diabetic or with weak immunity', 'since he is over 60') : list, dex, 'Meningitis is an emergency: treated in hospital, at once.']
        : [`**الـ ceftriaxone لبالغ عنده meningitis بكتيري: 2 g بالوريد (IV) كل 12 ساعة** (4 g باليوم) [${n}].`, `- مش الجرعة العادية 1 g مرة باليوم: هاي لالتهابات أخف.`, old ? list.replace('لعمر فوق 60، أو الحمل، أو السكري، أو ضعف المناعة', 'لأن عمره فوق 60') : list, dex, 'الـ meningitis حالة طوارئ: العلاج بالمستشفى وفوراً.']);
  } },
  'w-aom': { drugs: ['amoxicillin'], when: (q) => { const w = weightOf(q), m = monthsOf(q); return w > 0 && w <= 30 && !BIG.test(ar(q)) && !(m != null && m < 6); }, say(q, n, en) {
    const w = weightOf(q), k = n2(w);
    return en ? [`**Amoxicillin in acute otitis media: 80–90 mg/kg/day, divided into 3 doses** [${n}].`, `**For ${k} kg:** 80–90 mg/kg/day × ${k} kg = ${of(80, 90, w)} mg/day = **${of(80 / 3, 30, w)} mg every 8 hours** [${n}].`,
      `- A difference in the same consensus: the same amount of the day may be given in 2 doses to make it easier, ${of(40, 45, w)} mg every 12 hours [${n}].`, `- Daily maximum here: ${n2(90 * w)} mg.`, 'This is the high dose for the ear; a label\'s general dose for other infections is lower.']
      : [`**الـ amoxicillin لالتهاب الأذن الوسطى الحاد: 80–90 mg/kg/day مقسومة على 3 جرعات** [${n}].`, `**لوزن ${k} kg:** 80–90 mg/kg/day × ${k} kg = ${of(80, 90, w)} mg باليوم = **${of(80 / 3, 30, w)} mg كل 8 ساعات** [${n}].`,
        `- فرق بيذكره نفس الإجماع (Italian consensus 2025): ممكن نفس كمية اليوم تنقسم على جرعتين لتسهيل الالتزام، يعني ${of(40, 45, w)} mg كل 12 ساعة [${n}].`, `- الحد الأقصى باليوم هون: ${n2(90 * w)} mg.`, 'هاي الجرعة العالية الخاصة بالأذن. الجرعة العامة بنشرة الدوا لالتهابات تانية أقل.'];
  } },
  'w-fevd': { drugs: ['paracetamol', 'ibuprofen'], when: (q) => { const w = weightOf(q), m = monthsOf(q); return w > 0 && w < 40 && !BIG.test(ar(q)) && !(m != null && m < 3); }, say(q, n, en) {
    const w = weightOf(q), k = n2(w), m = monthsOf(q), s = subsOf(q), ibu = s.has('ibuprofen'), out = [];
    if (ibu) {
      if (m != null && m < 6) out.push(en ? `**Ibuprofen: not without asking the doctor.** He is under 6 months: some countries (the USA among them) give it only from 6 months, others from 3 months and above 5 kg [${n}]. It is not given when he is dehydrated (vomiting, diarrhoea, poor feeding): it can harm the kidneys [${n + 1}].`
        : `**الـ ibuprofen: مش بدون ما تسألوا الطبيب.** عمره أقل من 6 شهور: في دول (منها أمريكا) ما بتعطيه إلا من 6 شهور، ودول تانية من 3 شهور ووزن فوق 5 kg [${n}]. وما بينعطى إذا معه جفاف (استفراغ، إسهال، ما بيرضع): ممكن يأذي الكلى [${n + 1}].`);
      out.push(en ? `- ${m != null && m < 6 ? 'If the doctor agrees: ' : '**Ibuprofen:** '}5–10 mg/kg × ${k} kg = ${of(5, 10, w)} mg every 6–8 hours, 30 mg/kg/day × ${k} kg = ${n2(30 * w)} mg a day at most [${n + 1}].` : `- ${m != null && m < 6 ? 'إذا وافق الطبيب: ' : '**الـ ibuprofen:** '}5–10 mg/kg × ${k} kg = ${of(5, 10, w)} mg كل 6–8 ساعات، وأقصى إشي باليوم 30 mg/kg × ${k} kg = ${n2(30 * w)} mg [${n + 1}].`);
    }
    if (s.has('paracetamol') || !ibu) out.push(en ? `**Paracetamol:** 10–15 mg/kg × ${k} kg = **${of(10, 15, w)} mg every 4–6 hours** when needed, 60 mg/kg/day × ${k} kg = ${n2(60 * w)} mg a day at most [${n + 1}].`
      : `**الـ paracetamol:** 10–15 mg/kg × ${k} kg = **${of(10, 15, w)} mg كل 4–6 ساعات** عند اللزوم، وأقصى إشي باليوم 60 mg/kg × ${k} kg = ${n2(60 * w)} mg [${n + 1}].`);
    out.push(en ? 'Take him to the doctor if he is drowsy, not feeding, or the fever does not settle.' : 'خدوه عالطبيب إذا كان خملان، ما بيرضع، أو الحرارة ما بتنزل.');
    return out;
  } },
};
// the drugs he took before the reaction, or is allergic to
const pastOf = (q, al) => { const s = ar(q); return found(s).filter((d) => !d.cls && !/epine|adren/i.test(d.w) && (isAllergen(al, d) || ['took', 'did'].includes(roleAt(s, d.at, d.end)))); };
// → the lines of the answer, or null when the question is not a plain one on such a dose
export function toldDose(q, secs) {
  const s = ar(q), sn = secs.findIndex((d) => d.i === 'w-snake'), k = sn >= 0 ? sn : secs.findIndex((d) => T[d.i]), t = k >= 0 && T[secs[k].i];
  if (!t || (sn < 0 && secs.filter((d) => T[d.i]).some((d) => d.i !== secs[k].i)) || (sn >= 0 && !secs.some((d) => d.i === 'w-ana')) || q.length > 260 || MORE.test(s) || optionsOf(q).length || (t.when && !t.when(q))) return null;
  if (['w-aom', 'w-fevd'].includes(secs[k].i) && (TOX.test(s) || (ageDays(q) > 0 && ageDays(q) <= 90))) return null;
  const al = allergyOf(q), en = !/[\u0600-\u06FF]/.test(q);
  if (groupsOf(q).some((g) => g !== 'child' && !(t.renal && g === 'renal')) || (al.any && secs[k].i !== 'w-ana')) return null;
  // another drug in the question is another question, unless it is the one he reacted to
  const mine = t.drugs.map((d) => [...subsOf(d)][0]);
  const had = secs[k].i === 'w-ana' ? pastOf(q, al) : [];
  if ([...subsOf(q)].some((x) => !mine.includes(x) && !had.some((d) => subsOf(d.w).has(x))) || (secs[k].i !== 'w-aom' && illsOf(q).some((x) => x !== t.ill))) return null;
  return t.say(q, k + 1, en, (i) => secs.findIndex((d) => d.i === i) + 1).join('\n');
}
// a question it answers though no dose is asked for
export const toldAlso = (q) => { const s = ar(q); if (/digoxin|ديجوكسين/i.test(s) && /نفس الجرع|same dose|جرع|\bdos/i.test(s)) return true; const epi = /adrenalin|epinephrin|درينالين|بينفرين/i.test(s); return (SNAKE.test(s) && epi) || (/anaphyla|تحسس|حساسي|لسع|sting|stung/i.test(s) && ((epi && /قديش|كم |how much/i.test(s)) || /اول (?:دوا|علاج|اشي)|first (?:drug|line|treat)/i.test(s))); };
