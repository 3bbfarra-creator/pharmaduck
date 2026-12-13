/* «ابني التحدي كامل» (owner, 2026-12-13): the whole builder in one press, with no AI.
   Files in, a full draft out: sections, Arabic titles, «الفكرة», questions (the site's templates, drug and case questions
   from RxClass and openFDA), past questions with a suggested answer where one can be found (never marked by itself:
   no member voting, the developer confirms), the evidence for every marked answer, and a scene where one fits.
   Then the molecules of the 3D tab from PubChem (lib/builder/mols.js) and the games every recipe can make
   (lib/builder/games.js). Then todoOf() lists exactly what is left for the developer. */
import { readFile, pagesText } from '@/lib/builder/read';
import { buildSections, genQuestions, parsePast, autoFix, autoIcon, slugOf, norm } from '@/lib/builder/rules';
import { loadGlossary, arTitle, ideaFor } from '@/lib/builder/arabic';
import { drugQuestions } from '@/lib/builder/drugqs';
import { checkAnswers, suggestAnswers } from '@/lib/builder/evidence';
import { loadSceneIndex, pickScenes, tplName } from '@/lib/builder/scenes';
import { molsFor } from '@/lib/builder/mols';
import { allGames } from '@/lib/builder/games';

// why a file couldn't be read, in a few words (BuilderPage shows the same for the whole build)
export function readWhy(e) {
  const c = e && (e.code || e.message);
  return {
    pdfpass: 'الملف مقفول بكلمة سر', pdfbad: 'الـ PDF خربان أو مش PDF حقيقي', type: 'نوع الملف مش مدعوم',
    pdfread: 'قارئ الـ PDF ما اشتغل بهالمتصفح. حدّث الصفحة وجرّب، أو جرّب من Chrome',
    ocrload: 'قارئ الصور ما تحمّل (النت؟)', empty: 'ما فيه كلام', chunk: 'الموقع تحدّث، حدّث الصفحة',
    'not-docx': 'ملف Word خربان',
  }[c] || `خطأ: ${String((e && e.message) || e).slice(0, 120)}`;
}
const ocrNote = (n) => (!n ? '' : `${n.ocr ? `، ${n.ocr} صفحة بالـ OCR` : ''}${n.ocrBad ? `، ${n.ocrBad} صفحة ما قدرت أقراها كصورة${n.ocrOff ? ' (قارئ الصور ما تحمّل)' : ''}` : ''}`);
const latin = (s) => /[A-Za-z]/.test(s) && !/[؀-ۿ]/.test(s);

// `step` (optional) follows the work for the screen: step({ kind: 'file', list, i, st, page, pages, ocr }) while files
// are read (list = 'slides' | 'exams', st = 'read' | 'ok' | 'bad'), then step({ kind: 'stage', n, of, name }).
export async function buildFull({ title, en, grp, slides, exams, paste }, say, prog = () => {}, step = () => {}) {
  // 1. the slides
  let pages = [];
  let firstErr = null;
  for (const [i, f] of slides.entries()) {
    let p;
    step({ kind: 'file', list: 'slides', i, st: 'read' });
    try { p = await readFile(f, prog, (page, pages, ocr) => step({ kind: 'file', list: 'slides', i, st: 'read', page, pages, ocr: !!ocr })); } catch (e) {   // one file that can't be read doesn't stop the others
      if (e && (e.code === 'chunk')) throw e;
      firstErr = firstErr || e;
      step({ kind: 'file', list: 'slides', i, st: 'bad', why: readWhy(e) });
      say(`✗ ${f.name}: ${readWhy(e)} (كمّلت بدونه)`);
      continue;
    }
    step({ kind: 'file', list: 'slides', i, st: 'ok', pages: p.length });
    say(`✓ ${f.name}: ${p.length} شريحة/صفحة${ocrNote(p.note)}`);
    pages = pages.concat(p.map((x) => ({ ...x, n: pages.length + x.n, file: i, fname: f.name })));
  }
  if (!pages.length && firstErr) throw firstErr;
  const b = buildSections(pages, { course: [title, en] });
  if (!b.sections.length) throw Object.assign(new Error('empty'), { code: 'empty' });
  say(`✓ ${b.chapters.length} شابتر و${b.sections.length} قسم`);
  // 2. the Arabic: titles from the dictionary (or written in Arabic letters), «الفكرة» from a template
  step({ kind: 'stage', n: 1, of: 7, name: 'العناوين العربية' });
  say('عم بكتب العناوين العربية…');
  const g = await loadGlossary();
  const chapters = b.chapters.map((c) => { if (!latin(c.t)) return c; const a = arTitle(c.t, g); return a.h ? { ...c, t: a.h, en: c.t } : c; });
  const sections = b.sections.map((s) => {
    const a = arTitle(s.en || s.h, g);
    const x = { ...s, h: norm(s.h) && !latin(s.h) ? s.h : a.h, hAuto: a.h, hSrc: a.src };
    if (!norm(x.idea)) { x.idea = ideaFor(x); x.ideaAuto = x.idea; }
    return x;
  });
  const cnt = (k) => sections.filter((s) => k.includes(s.hSrc)).length;
  say(`✓ عناوين عربية: ${cnt(['dict', 'learned'])} من القاموس، ${cnt(['words'])} مترجمة كلمة كلمة، ${cnt(['translit'])} بالحروف العربية`);
  let ch = { slug: slugOf(en), title, en, grp, icon: autoIcon(title, en), sub: '', chapters, sections, questions: [], past: [], _built: Date.now() };
  // 3. questions
  step({ kind: 'stage', n: 2, of: 7, name: 'الأسئلة وأسئلة الأدوية' });
  ch.questions = genQuestions(ch);
  say(`✓ ${ch.questions.length} سؤال من قوالب الموقع`);
  const dq = await drugQuestions(ch, say).catch(() => []);
  ch.questions = ch.questions.concat(dq);
  say(dq.length ? `✓ ${dq.length} سؤال أدوية وحالات من RxClass وopenFDA` : 'ما لقيت أدوية بمراجع NIH وFDA (أو النت مقطوع)، كمّلت بدونها');
  // 4. old exams
  step({ kind: 'stage', n: 3, of: 7, name: 'الامتحانات السابقة' });
  let t = paste || '';
  for (const [i, f] of exams.entries()) {
    step({ kind: 'file', list: 'exams', i, st: 'read' });
    try {
      const p = await readFile(f, prog, (page, pages, ocr) => step({ kind: 'file', list: 'exams', i, st: 'read', page, pages, ocr: !!ocr }));
      t += '\n' + pagesText(p); say(`✓ ${f.name}${ocrNote(p.note)}`);
      step({ kind: 'file', list: 'exams', i, st: 'ok', pages: p.length });
    } catch (e) {
      say(`✗ ${f.name}: ${readWhy(e)} (كمّلت بدونه)`);
      step({ kind: 'file', list: 'exams', i, st: 'bad', why: readWhy(e) });
    }
  }
  if (norm(t)) {
    ch.past = parsePast(t, ch.sections);
    const no = ch.past.filter((q) => q.a < 0).length;
    say(`✓ ${ch.past.length} سؤال سابق${no ? `، ${no} منهم بدون جواب معلّم` : ''}`);
    if (no) {
      const sug = await suggestAnswers(ch, say).catch(() => ({}));
      ch.past = ch.past.map((q) => (sug[q.id] ? { ...q, sug: sug[q.id] } : q));
      say(`✓ لقيت اقتراح جواب لـ ${Object.keys(sug).length} من ${no}`);
    }
  }
  // 5. the evidence for every marked answer
  step({ kind: 'stage', n: 4, of: 7, name: 'فحص الأجوبة' });
  const ev = await checkAnswers(ch, say).catch(() => ({}));
  const put = (q) => (ev[q.id] ? { ...q, ev: ev[q.id] } : q);
  ch.past = ch.past.map(put); ch.questions = ch.questions.map(put);
  // 6. scenes
  step({ kind: 'stage', n: 5, of: 7, name: 'المشاهد' });
  say('عم بختار المشاهد…');
  const picks = pickScenes(ch, await loadSceneIndex(), (x) => arTitle(x, g));
  say(`✓ ${picks.filter((p) => p.kind === 'site').length} مشهد من مشاهد الموقع و${picks.filter((p) => p.kind === 'tpl').length} من القوالب (الخطوات، الدورة، المقارنة، العضو المتأثر)`);
  // 7. the molecules of the 3D tab (PubChem), for the drugs RxClass knew
  step({ kind: 'stage', n: 6, of: 7, name: 'الجزيئات 3D' });
  // off until the developer turns it on in «الألعاب» (not every subject needs molecules)
  if (((ch.games || {}).on || {}).mol3d) {
    ch.mols = await molsFor(ch, say).catch(() => []);
    say(ch.mols.length ? `✓ ${ch.mols.length} جزيء 3D من PubChem` : 'ما في جزيئات 3D (ما في أدوية من RxClass، أو PubChem ما رد)');
  } else say('الجزيئات 3D مطفية. شغّلها من «الألعاب» إذا المادة بدها.');
  // 8. the games: every recipe that has enough material
  step({ kind: 'stage', n: 7, of: 7, name: 'الألعاب' });
  const on = allGames(ch).filter((x) => x.items.length >= x.min);
  say(`✓ ${on.length} لعبة: ${on.map((x) => x.name).join('، ') || 'ولا وحدة'}`);
  // 9. the rules the site fixes by itself
  ch = autoFix(ch);
  say('خلص ✓');
  return ch;
}

/* what is left for the developer, worked out from the challenge itself (so it is right after a reload too) */
export function todoOf(ch) {
  const T = [];
  const add = (lv, sec, msg, go) => T.push({ lv, sec, msg, go });
  ch.sections.forEach((s, i) => {
    const n = `قسم ${i + 1}`;
    if (!norm(s.h)) add('err', s.id, `${n}: ما إله عنوان عربي`, 'secs');
    else if (s.hSrc === 'translit' && s.h === s.hAuto) add('look', s.id, `${n}: «${s.h}» مكتوب بالحروف العربية من «${s.en}». غيّره إذا في اسم عربي أحسن، والقاموس بيتعلّمه.`, 'secs');
    else if (s.hSrc === 'words' && s.h === s.hAuto) add('look', s.id, `${n}: «${s.h}» مترجم كلمة كلمة من «${s.en}»، تأكد إنه مزبوط`, 'secs');
    if (!norm(s.idea)) add('err', s.id, `${n}: ما إله «فكرة»`, 'secs');
    else if (s.ideaAuto && s.idea === s.ideaAuto) add('look', s.id, `${n}: «الفكرة» من قالب، الأحسن تكتبها بجملة من عندك`, 'secs');
    if (s.sceneSrc === 'tpl') add('look', s.id, `${n}: انعمله مشهد من قالب «${tplName(s)}»، شوفه بالمعاينة`, 'view');
    else if (s.sceneSrc === 'site') add('look', s.id, `${n}: اخترتله المشهد «${s.scene}» من مشاهد الموقع، تأكد إنه بيناسب`, 'view');
  });
  const past = ch.past.filter((q) => q.a < 0);
  const withSug = past.filter((q) => q.sug);
  if (withSug.length) add('look', '', `${withSug.length} سؤال سابق إله اقتراح جواب، اعتمده أو اختار غيره`, 'qs');
  if (past.length - withSug.length) add('err', '', `${past.length - withSug.length} سؤال سابق بدون جواب ولا اقتراح، علّم الجواب`, 'qs');
  const bad = [...ch.past, ...ch.questions].filter((q) => q.ev && q.ev.st === 'bad' && !q.sure);
  if (bad.length) add('err', '', `${bad.length} سؤال الدليل بيقول جوابه غير المعلّم، راجعهم`, 'qs');
  const nGames = allGames(ch).filter((x) => x.items.length >= x.min && !((ch.games || {}).off || {})[x.id]).length;
  if (nGames) add('look', '', `${nGames} لعبة انعملت من الشرائح${(ch.mols || []).length && ((ch.games || {}).on || {}).mol3d ? ` و${ch.mols.length} جزيء 3D` : ''}، جرّبهم وطفّي اللي ما بدك إياه`, 'games');
  const cases = ch.questions.filter((q) => q.kind === 'case');
  if (cases.length) add('look', '', `${cases.length} سؤال حالة من نشرات FDA، اقراهم وتأكد إنهم منطقيين للطلاب`, 'qs');
  return T;
}
