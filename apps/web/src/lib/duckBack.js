/* A question whose answer never came (owner, 2027-01-01: it hung, he wrote «جاوب عالسؤال اللي قبل», and Quack said he had asked nothing: only answered
   questions were sent along). leftOpen: the last student's message of a chat with no answer under it. backTo: does this message ask for just that? */
const OK = new Set(('طيب طب يلا هيا كواك بليز لو سمحت ممكن تجاوب تجاوبني جاوب جاوبني جاوبلي رد ردلي اجب ع عن على عال علي عليه عليها السؤال عالسؤال سؤال سؤالي عسؤالي الرسالة عالرسالة رسالتي اللي يلي الي '
  + 'عاللي قبل قبله قبلها السابق السابقة الماضي الاخير الاول فوق فات هلا هسا انت ليش ليه لسا ما جاوبت جاوبتني جاوبتش جاوبتنيش رديت ترد وين الجواب جوابي جواب الرد كمل مش من '
  + "answer the my previous last question above please reply to it that you did not didnt havent have where is one before still no got i get quack now").split(' '));
const WANT = /جاوب|(?:^|\s)رد|رديت|ترد|اجب|جواب|answer|repl/;
export function backTo(s) {
  const l = String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640'’]/g, '').replace(/[أإآ]/g, 'ا').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  return l.length > 0 && l.length <= 10 && WANT.test(l.join(' ')) && l.every((w) => OK.has(w));
}
export function leftOpen(m) {
  let i = m.length - 1;
  for (; i >= 0 && !m[i].me; i--) if (!m[i].err) return null;
  return i >= 0 ? (m[i].of ? { ...m[i], t: m[i].of } : m[i]) : null;
}
export const NO_ANSWER = '[no answer reached him: the connection broke or he stopped it. This question is still open]';
