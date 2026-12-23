// A question with two parts gets both (owner, 2026-12-23: «شو بصير وشو بعمل؟» was answered with what happens only). The router had read
// both, but what it sends (`find`) is words to search with, and the writer was given those as «the parts». So the parts are cut from the
// question itself, the writer sees them, and before the answer goes a small model says which one it leaves out: that one is written, or
// the student is told there is no source for it.
import { aiSmall, jsonIn } from './duckRoute.js';

const ASK = /(?<![\p{L}\p{N}])(?:و|ف)?(?:شو|ا?[إا]?يش|كيف|ليش|لماذا|قد[يّ]*ش|كم|متى|[إا]يمت[ىا]|وين|مين|هل|ما\s+(?:هو|هي|هم)|بأ?ي|[أا]ي|اشرح\p{L}*|[إا]?ذكر\p{L}*|عدّ?د\p{L}*|احكيل\p{L}*|what|why|how|when|which|where|who|should|explain|list|describe)(?![\p{L}])/giu;
const MCQ = /(?:^|\s)[a-dA-D][).]\s|\n\s*\d+\s*[).]/;
// «مريض على X وبلش Y، شو بصير وشو بعمل؟» → ['شو بصير', 'شو بعمل']; one question, an MCQ, or a page of questions → []
export function asksOf(q) {
  const s = String(q || '').replace(/\s+/g, ' ').trim();
  if (s.length > 500 || MCQ.test(q)) return [];
  const at = Array.from(s.matchAll(ASK)).map((m) => m.index);
  // «شو الفرق وكيف…» is two; «ليش وكيف بيشتغل» is one: a piece with nothing in it goes with the next
  const cut = at.filter((i, k) => k === at.length - 1 || s.slice(i, at[k + 1]).trim().split(/\s+/).length > 1);
  const l = cut.map((i, k) => s.slice(i, cut[k + 1]).replace(/^(?:و|ف)(?=\p{L}{2})/u, '').replace(/[\s،,؟?.؛;]+$/, '').replace(/\s(?:and|then|و)$/i, '').trim()).filter((x) => x.split(' ').length > 1);
  return l.length > 1 ? l.slice(0, 4) : [];
}
// worth looking whether something was left out: two asks, or one with things joined in it
export const joined = (q, parts) => asksOf(q).length > 1 || (parts.length > 1 && !MCQ.test(q) && q.length < 300 && /(?:^|\s)و\p{L}{3}|\band\b|[؟?].*[؟?]/iu.test(q));

const LEFT_SYS = `You check whether an answer leaves out a part of a student's question. Read the question, find each separate thing it asks for, and look for each one in the answer. A part is covered when the answer says anything that answers it, in any words or language, or says plainly that there is no source for it. What a question tells about the patient is not a part. Reply with JSON only: {"left":["<the part that nothing in the answer covers, copied from the question>"]}, and {"left":[]} when every part is covered.`;
export async function leftOut(env, q, a) {
  const asks = asksOf(q), ws = new Set(q.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
  try {
    const { out } = await aiSmall(env, LEFT_SYS, `Question: ${q}${asks.length ? `\nIts parts:\n${asks.map((x) => '- ' + x).join('\n')}` : ''}\n\nAnswer:\n${a}`, { max: 160, ms: 4000, tries: 2, read: (t) => { const j = jsonIn(t); return j && Array.isArray(j.left) ? j.left : null; } });
    // only words of the question itself
    const l = out.map((x) => String(x || '').trim().slice(0, 160)).filter((x) => { const w = x.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []; return w.length > 1 && w.filter((y) => ws.has(y)).length >= w.length * 0.6; });
    return l.length <= Math.max(1, asks.length - 1) ? l : [];
  } catch (e) { return []; }
}
export const noPart = (x, en) => (en ? `"${x}": I found no reliable source for this part, so ask your doctor or lecturer.` : `«${x}»: ما لقيت مصدر موثوق لهالجزء، فاسأل فيه الدكتور أو الصيدلي.`);
