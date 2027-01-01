import { convAsk } from '@/lib/duckConvert';
import { OFF } from '@/lib/duckTools';

/* «اكتب / للأوامر» (owner, 2026-12-22: «علامة / تفتح شو قدرات كواك… وعند الضغط بتنكتب القدرة وبعدها بيحدد الطالب شو بده»).
   «/» at the start of the chat's box lists these. A command runs its tool at once, with no router: `do` is a step of
   runSteps() in DuckChatPage, and `say` turns «/امتحان beta blockers» into the plain sentence the tools read (a file sent
   with it goes through the keyword rules, so each sentence must be one they know). `need`: nothing to do without words
   or a file. Both languages' names work everywhere. A new tool of Quack's gets a line here. */
const c = (id, ar, en, arD, enD, arEx, enEx, say, need = 0) => ({ do: id, name: { ar, en }, desc: { ar: arD, en: enD }, ex: { ar: arEx, en: enEx }, say, need });
export const COMMANDS = [
  c('report', 'بحث', 'research', 'بحث كامل بمراجعه', 'A full paper with references', 'Metformin and vitamin B12', 'metformin and vitamin B12', (x) => `اعملي بحث عن ${x}`, 1),
  c('deck', 'برزنتيشن', 'slides', 'عرض تقديمي بتقدر تعدله', 'A presentation you can edit', '10 سلايدات عن Asthma', '10 slides on asthma', (x) => `اعملي برزنتيشن عن ${x}`),
  c('prop', 'بروبوزال', 'proposal', 'بروبوزال مشروع أو بحث', 'A research proposal', 'الالتزام بأدوية الضغط', 'adherence to blood pressure drugs', (x) => `اعملي بروبوزال عن ${x}`),
  c('sum', 'ملخص', 'summary', 'ملخص مرتب بينزل PDF', 'A tidy summary, as a PDF', 'Heart failure', 'heart failure', (x) => `اعملي ملخص عن ${x}`),
  c('exam', 'امتحان', 'exam', 'امتحان تجريبي بأسئلة وتصحيح', 'A mock exam with marking', '10 أسئلة عن Beta blockers', '10 questions on beta blockers', (x) => `اعملي امتحان تجريبي عن ${x}`),
  c('chapter', 'شابتر', 'chapter', 'شرح شابتر كامل خطوة خطوة', 'A whole chapter explained, step by step', 'حركية السموم', 'toxicokinetics', (x) => `اشرحلي شابتر ${x.replace(/^(شابتر|chapter)\s+/i, '')}`),
  c('cards', 'بطاقات', 'cards', 'بطاقات حفظ ومراجعة', 'Flashcards to review', 'المضادات الحيوية', 'antibiotics', (x) => `اعملي فلاش كاردز عن ${x}`),
  c('hot', 'مهم', 'highyield', 'أهم النقاط للامتحان', 'What matters most for the exam', 'Diuretics', 'diuretics', (x) => `شو أهم النقاط للامتحان عن ${x}`, 1),
  c('mnemo', 'حفظ', 'mnemonic', 'طريقة سهلة للحفظ', 'An easy way to remember', 'أعراض Digoxin toxicity', 'digoxin toxicity signs', (x) => `كيف أحفظ ${x}`, 1),
  c('plan', 'خطة', 'plan', 'خطة دراسة على أيامك', 'A study plan for your days', 'السموم بـ 7 أيام', 'toxicology in 7 days', (x) => `اعملي خطة دراسة ${x}`),
  c('table', 'جدول', 'table', 'جدول مقارنة', 'A comparison table', 'Heparin و Warfarin', 'heparin and warfarin', (x) => `اعملي جدول مقارنة بين ${x}`),
  c('flow', 'مخطط', 'diagram', 'مخطط لآلية أو خطوات', 'A diagram of a mechanism or steps', 'آلية ACE inhibitors', 'how ACE inhibitors work', (x) => `اعملي مخطط عن ${x}`),
  c('poster', 'بوستر', 'poster', 'بوستر علمي للطباعة', 'A scientific poster to print', 'Antibiotic resistance', 'antibiotic resistance', (x) => `اعملي بوستر عن ${x}`),
  c('patient', 'مريض', 'patient', 'مريض افتراضي بتحكي معه', 'A virtual patient to talk to', 'مريض ربو', 'an asthma patient', (x) => `مريض افتراضي عن ${x}`),
  c('soap', 'حالة', 'case', 'تحليل حالة بطريقة SOAP', 'A case worked up as SOAP', 'الصق الحالة هون', 'paste the case here', (x) => `حللي الحالة: ${x}`, 1),
  c('viva', 'مناقشة', 'viva', 'أسئلة لجنة المناقشة', 'Questions a defence panel asks', 'مشروع تخرج عن السكري', 'a graduation project on diabetes', (x) => `حضرني للمناقشة عن ${x}`),
  c('calc', 'احسب', 'calc', 'مسألة حسابات بخطواتها', 'A calculation with its steps', 'CrCl لرجل عمره 60، وزنه 70 kg، SCr 1.4', 'CrCl for a man, 60 years, 70 kg, SCr 1.4', (x) => `احسبلي ${x}`, 1),
  c('ddi', 'تداخلات', 'interactions', 'التداخل بين دوائين أو أكثر', 'Do these drugs interact?', 'Warfarin و Aspirin', 'warfarin and aspirin', (x) => `تداخل ${x}`, 1),
  c('web', 'نت', 'web', 'بحث بالإنترنت مع الروابط', 'A web search, with links', 'أحدث guidelines للـ Hypertension', 'latest hypertension guidelines', (x) => `دوّر عالنت عن ${x}`, 1),
  c('review', 'راجع', 'review', 'ارفق ملف بـ + وبراجعه: جاهز ولا لأ', 'Attach a file with + and I check it', 'البروبوزال تبعي', 'my proposal', (x) => `راجعلي الملف ${x}`),
  c('convert', 'تحويل', 'convert', 'ارفق ملف بـ + وبحوّله لصيغة تانية', 'Attach a file with + to change its format', 'وورد', 'word', (x) => `حوّل الملف ${x}`),
];
const low = (s) => String(s).toLowerCase();
// what «/…» may still become, while its name is being typed; [] once there is a space
export function matchCommands(q) {
  const m = /^\/(\S*)$/.exec(q);
  return m ? COMMANDS.filter((x) => !OFF.has(x.do) && (x.name.ar.startsWith(m[1]) || x.name.en.startsWith(low(m[1])))) : [];
}
// «/امتحان beta blockers» → { cmd, rest, text, to }, or null when it is no command
// the command's own verb, as it is typed from memory: «/احفظ …» was read as a plain question (his trial, 2026-12-30)
const VERB = { 'احفظ': 'mnemo', 'حساب': 'calc', 'ارسم': 'flow' };
export function readCommand(q) {
  const m = /^\s*\/(\S+)(?:\s+([\s\S]*))?$/.exec(q);
  const cmd = m && COMMANDS.find((x) => x.name.ar === m[1] || x.name.en === low(m[1]) || x.do === VERB[m[1]]);
  if (!cmd) return null;
  const rest = (m[2] || '').trim().replace(/^(?:عن|about)\s+/i, '').replace(cmd.do === 'table' ? /^(?:ال)?فرق بين\s+/ : /$^/, '');   // «/بحث عن X» gave «اعملي بحث عن عن X»
  const text = cmd.say(rest).trim().replace(/\s+(عن|بين)$/, '');
  return { cmd, rest, text, to: cmd.do === 'convert' ? (convAsk(text) || {}).to || '' : '' };
}
