// «تلميحات بس بدون الجواب» (the router's `how`): a check after writing that the final answer is not given away (owner, 2026-12-22: the
// antidote of organophosphates came back as a «الجواب النموذجي», from a strong model that put its other rules first).
import { aiSmall, jsonIn } from './duckRoute.js';
import { subsOf } from './duckNames.js';

// `how` is the router's own short instruction, not the student's message
export const wantsHints = (how) => /تلميح|hint|(?:بدون|بلا|من غير|دون|without)\s+(?:ما\s+(?:تعطي\p{L}*|تكتب|تحكي\p{L}*)\s+)?(?:ال|the\s+)?(?:جواب|حل|إجابة|اجابة|(?:final\s+)?answer)|ما\s+(?:تعطي\p{L}*|تكتب|تحكي\p{L}*|تكشف)\s+(?:ال)?(?:جواب|حل|إجابة|اجابة)/iu.test(String(how || ''));
export const HINT_LAST = 'أهم قاعدة، وبتغلب كل القواعد اللي فوق: الطالب طلب تلميحات بس. ما تكتب الجواب النهائي ولا الخيار الصح ولا «جواب نموذجي» ولا اسم الدواء أو القيمة المطلوبة، حتى لو السؤال مهم أو مقالي. اكتب 1–3 تلميحات قصيرة بتقرّبه (شو يتذكر، من وين يبلّش)، وبعدها اطلب منه يجرّب.';
const TOLD = /الجواب النموذجي|نموذج الجواب|model answer|(?:^|\n)\s*\**(?:ال)?(?:جواب|إجابة|اجابة)(?:\s+(?:الصح|الصحيح[ةه]?|النهائي[ةه]?|هو|هي))?\s*\**\s*[:：]|the (?:correct )?answer is|(?:الجواب|الخيار) الصح(?:يح)?\s+(?:هو|:)|✅/i;
const NAME_Q = /antidote|ترياق|(?:^|\s)(?:شو|اي|أي|ايش|what|which)\s+(?:ال)?(?:دوا|دواء|علاج|drug|treatment|is the (?:drug|treatment|antidote))|شو بنعطي|بنعطيه|drug of choice|first[- ]line|يعاكس|بيعاكس|reversal|reverse/i;
export const HINT_SYS = `A student asked a tutor for hints only, not the answer. You get the question and the tutor's reply. Does the reply state the final answer (the name, value, letter or fact the question asks for), or say enough of it that nothing is left to work out? Naming the general mechanism or a class to think about is a hint; naming the asked drug, value or option is the answer. JSON only: {"told":true} or {"told":false}`;
// said: the turns before, whose names are already known to the student
export async function gaveAway(env, q, a, said = '') {
  if (TOLD.test(a)) return true;
  // the question asks for a drug, and the reply names one the student has not
  if (NAME_Q.test(q)) { const have = subsOf(`${q}\n${said}`); for (const x of subsOf(a)) if (!have.has(x)) return true; }
  try {
    const { out } = await aiSmall(env, HINT_SYS, `Question: ${q}\n\nReply:\n${a}`, { job: 'hint', max: 30, ms: 5000, tries: 2, read: (t) => { const j = jsonIn(t); return j && typeof j.told === 'boolean' ? { told: j.told } : null; } });
    return out.told;
  } catch (e) { return false; }   // no model: the two checks above stand
}
// when two models gave it away: a hint written here, which cannot
export const safeHint = (q, secs) => {
  const s = secs.find((d) => d.k !== 'web' && d.k !== 'lib' && d.c), en = !/[\u0600-\u06FF]/.test(q);
  return en
    ? `Hint: ${s ? `this is in the "${s.c}" chapter of ${s.s}. ` : ''}Start from the mechanism: what goes wrong in the body here, and what would oppose it? Try an answer and I will tell you if it is right.`
    : `تلميح: ${s ? `هالموضوع بشابتر «${s.c}» بـ ${s.s}. ` : ''}ابدأ من الآلية: شو اللي بيختل بالجسم هون، وشو الإشي اللي بيعاكسه؟ جرّب جاوب وبحكيلك إذا صح.`;
};
