// The router's own replies (owner, 2026-12-22: «ولا يمهك» and «السؤل» reached a student). A reply that only confirms how he wants to be
// helped is written here; anything else the model writes goes through a small spelling check.
import { wantsHints } from './duckHint.js';

const SET = {
  normal: ['تمام، رجعنا للأجوبة العادية. ابعتلي سؤالك.', 'Done, back to normal answers. Send me your question.'],
  hints: ['تمام، من هلأ تلميحات بس بدون الجواب. ابعتلي السؤال.', 'Done, only hints from now on, without the answer. Send me the question.'],
  other: ['تمام، من هلأ بجاوبك بالطريقة اللي طلبتها. ابعتلي السؤال.', 'Done, I will answer the way you asked from now on. Send me the question.'],
};
export const setSay = (how, q) => SET[how === 'normal' ? 'normal' : wantsHints(how) ? 'hints' : 'other'][/[\u0600-\u06FF]/.test(q) ? 0 : 1];

// long everyday words of these replies: one with two letters swapped, or one of its inner letters missing or doubled, is put right.
// Only words whose slips are not words themselves («المادة» is left out: «المدة»).
const WORDS = ('يهمك السؤال سؤالك أسئلتك الأسئلة أسئلة الامتحان امتحانك المحاضرة محاضرتك موضوعك الجواب التلميحات تلميحات بالتوفيق ابعتلي ابعتيلي ابعتها إبعتلي احكيلي خليني نبلش بنبلش نساعدك بساعدك أساعدك مساعدة المساعدة '
 + 'الدراسة للدراسة دراستك الصيدلة السلايدات سلايدات بالضبط بالزبط العلاج الأدوية البرزنتيشن برزنتيشن خطوة معلومات المعلومات أهلين مرحبا الأجوبة أجوبة أجاوبك بجاوبك').split(' ');
const slips = new Map(), known = new Set(WORDS);
WORDS.forEach((w) => {
  const c = Array.from(w), add = (x) => { if (!known.has(x)) slips.set(x, slips.has(x) && slips.get(x) !== w ? '' : w); };
  if (c.length < 4) return;
  for (let i = 0; i < c.length - 1; i++) if (c[i] !== c[i + 1]) add([...c.slice(0, i), c[i + 1], c[i], ...c.slice(i + 2)].join(''));
  if (c.length > 4) for (let i = 1; i < c.length - 1; i++) { add([...c.slice(0, i), ...c.slice(i + 1)].join('')); add([...c.slice(0, i), c[i], ...c.slice(i)].join('')); }
});
// given: the student's words, which are his own
export const spell = (s, given = '') => String(s || '').replace(/[\u0621-\u064A]{4,}/g, (w) => {
  if (known.has(w) || given.includes(w)) return w;
  if (slips.get(w)) return slips.get(w);
  const v = /^[وف]/.test(w) && slips.get(w.slice(1));
  return v ? w[0] + v : w;
});
