/* «عدّل اللي عملته» (owner, 2026-12-21: «ما بينفع نسويه يفهم أي شي؟» → «اعمل 1 و 2 و 3»): «خليهم 20 سؤال»، «غيّرها
   للعربي»، «احذف آخر سلايد» change the card that is already in the chat instead of opening a new one.
   cardsOf() describes the chat's last cards to the smart router (workers/transfer/src/duckRoute.js), each part with a
   short label (s1 a slide or section, q1 a question, c1 a flashcard or a column, r1 a row); the router answers
   { do: 'edit', card, set, hide, back, rename, add, move, redo, off, on, note }; applyEdit() checks it against the card.
   What needs no writing (hide, rename, reorder, theme, switches, fewer) happens at once and free. What needs new writing
   leaves the card on its setup or plan with the new choices (`tap`), so only the student's tap spends questions; what is
   already written and still good stays. */
import { SHOW, sid, THEME_KEYS } from '@/lib/duckDeck';
import { freshDes } from '@/lib/duckDesigns';

const LANGS = { sum: ['en', 'ar', 'mix'], deck: ['en', 'ar', 'mix'], poster: ['en', 'ar'], prop: ['en', 'ar'], rq: ['en', 'ar'] };
const THEMES = THEME_KEYS;
const cut = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const NAME = { exam: 'mock exam', sum: 'summary', cards: 'flashcards', table: 'comparison table', flow: 'diagram', patient: 'virtual patient', viva: 'oral exam questions', poster: 'poster', plan: 'study plan' };
export const cardOf = (m) => (m.tool ? ['tool', m.tool] : m.deck ? ['deck', m.deck] : m.prop ? ['prop', m.prop] : m.rq ? ['rq', m.rq] : null);

const range = (l, n) => (n ? `Parts: ${l}1–${l}${n}` : '');
const named = (l, a) => (a.length ? 'Parts: ' + a.map((x, k) => `${l}${k + 1} "${cut(x, 40)}"`).join(', ') : '');
const hidden = (a) => (a.length ? 'Hidden: ' + a.join(', ') : '');
const say = (name, topic, st, set, ...more) => [`${name} "${cut(topic, 80)}" (${st})`, `set: ${set}`, ...more].filter(Boolean).join('. ');
const topicIn = (d) => (d.ch && d.ch.c) || d.topic || d.doc || '';

function sayTool(d) {
  const ready = d.st === 'done' ? 'ready' : 'not written yet';
  const H = new Set(d.hid || []);
  const T = topicIn(d);
  const hs = (l, n, key = l) => hidden(Array.from({ length: n }, (_, k) => k).filter((k) => H.has(key + k)).map((k) => `${l}${k + 1}`));
  switch (d.kind) {
    case 'exam': return say(NAME.exam, T, ready, `n=${d.qs ? d.qs.length : d.n} (1–30), time=${d.time} minutes (0 = none), src=${d.src} (mix|site|ai), topic`, d.qs && range('q', d.qs.length));
    case 'cards': return say(NAME.cards, T, ready, `n=${d.cards ? d.cards.length : d.n} (5–60), topic`, d.cards && range('c', d.cards.length));
    case 'viva': return say(NAME.viva, T, ready, `n=${d.n} (5–20), aud=${d.aud} (grad = project committee | doc = oral exam), topic`, d.vq && range('q', d.vq.length));
    case 'sum': return say(NAME.sum, T, ready, `len=${d.len} (s = short | l = full), lang=${d.lang} (en|ar|mix), theme (duck = dark green|light|dusk = sunset), topic`, d.secs && named('s', d.secs.map((x) => x.h)), d.secs && hs('s', d.secs.length));
    case 'poster': return say(NAME.poster, T, ready, `lang=${d.lang} (en|ar), who="${cut(d.who, 40)}" (authors), title, theme (duck|light|dusk), topic`, d.po && named('s', d.po.secs.map((x) => x.h)), d.po && 'Switches: key, refs', d.po && hs('s', d.po.secs.length));
    case 'table': return say(NAME.table, d.topic, ready, `aspects="${cut(d.aspects, 80)}" (rows to compare), topic (what is compared)`,
      d.tb && `Columns: ${d.tb.head.slice(1).map((x, k) => `c${k + 1} "${cut(x, 30)}"`).join(', ')}. Rows: ${d.tb.rows.map((x, k) => `r${k + 1} "${cut(x[0], 30)}"`).join(', ')}`);
    case 'flow': return say(NAME.flow, d.topic, ready, 'title, topic');
    case 'patient': return say(NAME.patient, T, ready, `lvl=${d.lvl} (m = medium | h = hard), topic`);
    case 'plan': return say(NAME.plan, d.subj, ready, `days=${Array.isArray(d.days) ? d.days.length : d.days} (1–60), mins=${d.mins} (minutes a day: 60|120|180|240)`);
    default: return '';
  }
}
function sayCard(type, d) {
  if (type === 'tool') return sayTool(d);
  if (type === 'deck') {
    const H = new Set(d.hid || []);
    const sl = d.plan ? d.plan.slides : [];
    return say('presentation', (d.plan && d.plan.title) || d.topic, d.st === 'setup' ? 'not written yet' : d.st === 'plan' ? 'plan ready, slides not written' : 'ready',
      `n=${sl.length || d.n} slides (3–20), lang=${d.lang} (en|ar|mix), aud=${d.aud} (doc = in front of the doctor|class|grad = graduation project), det=${d.det} (s = few points|m|l = many), theme=${d.theme} (duck = dark green|light|dusk = sunset|sea = blue|sand = cream|rose), des (new = another design), who="${cut(d.who, 40)}" (student's name), title, topic`,
      sl.length && named('s', sl.map((x) => x.t)), hidden(sl.map((x, k) => (H.has(`s${x.i}`) ? `s${k + 1}` : '')).filter(Boolean)),
      sl.length && `Switches (cover, num = slide numbers, notes = speaker notes, src = sources, pics, sum = summary slide, refs), off now: ${SHOW.filter((k) => !d.show[k]).join(', ') || 'none'}`);
  }
  if (type === 'prop') {
    return say('research proposal', d.title || d.topic, d.st === 'done' ? 'ready' : 'in progress',
      `lang=${d.lang} (en|ar), topic, pop="${cut(d.pop, 40)}" (population), place="${cut(d.place, 40)}", who (student names), months (length of the timeline), des (new = another design), num (university number), sup (supervisor), uni (university)`);
  }
  return say('research paper', d.text, d.done ? 'written' : 'not written yet', `lang=${d.lang} (en|ar), form=${d.form} (formal|qa = question and answer), size=${d.size || 'm'} (s = short|m|l = long and detailed), look=${d.look} (site|pro), des (new = another design of the file), who (student name on the file), num (university number), sup (supervisor), uni (university)`);
}
// the chat's last cards, newest first: [{ ref, i (its message), say }]
export function cardsOf(msgs) {
  const out = [];
  for (let i = msgs.length - 1; i >= 0 && out.length < 3; i--) {
    const c = cardOf(msgs[i]);
    if (c) out.push({ ref: `c${out.length + 1}`, i, say: sayCard(c[0], c[1]).slice(0, 1200) });
  }
  return out;
}

const num = (x, lo, hi) => { const n = Math.round(+x); return Number.isFinite(n) && n > 0 ? Math.max(lo, Math.min(hi, n)) : 0; };
// part labels with this letter → positions inside a list of n
const at = (list, l, n) => Array.from(new Set((list || []).map((x) => (x[0] === l ? +x.slice(1) - 1 : -1)).filter((k) => k >= 0 && k < n)));
const addNote = (d, s) => cut([d.note, s].filter(Boolean).join('، '), 400);
const LANG_NOTE = { ar: 'اكتبها كلها بالعربي، والمصطلحات العلمية بالإنجليزي', en: 'اكتبها كلها بالإنجليزي', mix: 'المصطلحات بالإنجليزي والشرح بالعربي' };

export const INFO = ['who', 'num', 'sup', 'uni'];
/* The card with the change on it: { d, did: [what changed, keys of duck.edit.*], tap } — `tap`: the student has to press
   the card's button to have it written. null when nothing in the change fits this card. */
export function applyEdit(type, d0, e) {
  const d = { ...d0 };
  const did = new Set();
  const set = { ...(e.set || {}) };
  let tap = false;       // needs writing
  const pre = d.st === 'setup';
  const text = (k, n = 160) => { if (typeof set[k] === 'string' && cut(set[k], n) && cut(set[k], n) !== d[k]) { d[k] = cut(set[k], n); return true; } return false; };
  const oneOf = (k, opts) => { if (opts.includes(set[k]) && set[k] !== d[k]) { d[k] = set[k]; return true; } return false; };
  let hid = new Set(d.hid || []);

  if (type === 'rq') {
    const look = oneOf('look', ['site', 'pro']);
    const rest = [['lang', LANGS.rq], ['form', ['formal', 'qa']], ['size', ['s', 'm', 'l']]].filter(([k, o]) => oneOf(k, o)).map(([k]) => k);
    if (look) did.add('look');
    // the name, the number and the design: on the file as it is, nothing is written again
    const info = { ...(d.info || {}) };
    let own = false;
    INFO.forEach((k) => { if (typeof set[k] === 'string' && cut(set[k], 160) && cut(set[k], 160) !== info[k]) { info[k] = cut(set[k], 160); own = true; } });
    if (own) { d.info = info; did.add('who'); }
    const des = !!set.des;
    if (des) { d.des = freshDes(d.look === 'pro' ? 'pro' : 'site', d.des); did.add('look'); }
    else if (look) d.des = freshDes(d.look === 'pro' ? 'pro' : 'site');
    rest.forEach((k) => did.add(k));
    const note = [e.note, ...(e.add || [])].filter(Boolean).join('، ');
    if (note) { d.note = addNote(d, note); did.add('note'); }
    if (!did.size) return null;
    // only the look changed: the written paper takes it, free
    if (d.done && !rest.length && !note) return { d, did: [...did], tap: false, file: { look: d.look, des: d.des, info: d.info } };
    delete d.done;
    return { d, did: [...did], tap: true };
  }

  if (type === 'prop') {
    ['topic', 'pop', 'place'].forEach((k) => { if (text(k)) { did.add(k); tap = true; } });
    if (oneOf('lang', LANGS.prop)) { did.add('lang'); tap = true; }
    // the titles are for this topic and language, and so is what was written; the studies already picked stay
    if (tap && !pre) { d.st = 'setup'; d.secs = {}; d.titles = []; d.title = ''; }
    const w = { ...d.w };
    INFO.forEach((k) => { if (typeof set[k] === 'string' && cut(set[k], 160)) { w[k] = cut(set[k], 160); did.add('who'); } });
    if (num(set.months, 1, 36)) { w.months = num(set.months, 1, 36); did.add('months'); }
    if (set.des) { w.des = freshDes(w.look === 'site' ? 'site' : 'pro', w.des); did.add('theme'); }
    d.w = w;
    return did.size ? { d, did: [...did], tap } : null;
  }

  if (type === 'deck') {
    let slides = d.plan ? d.plan.slides.slice() : [];
    const ids = slides.map((s) => s.i);
    const pick = (l) => at(l, 's', ids.length).map((k) => ids[k]);
    if (oneOf('theme', THEMES)) did.add('theme');
    if (set.des) { d.des = freshDes('deck', d.des); did.add('theme'); }
    if (text('who', 80)) did.add('who');
    // what the plan itself depends on: plan it again
    ['lang', 'aud'].forEach((k) => { if (oneOf(k, k === 'lang' ? LANGS.deck : ['doc', 'class', 'grad'])) { did.add(k); d.st = 'setup'; } });
    if (text('topic', 140)) { did.add('topic'); d.st = 'setup'; }
    const n = num(set.n, 3, 20);
    if (n && n !== (slides.length || d.n) && !(e.add || []).length && !(e.hide || []).length) { did.add('n'); d.st = 'setup'; }
    if (n) d.n = n;
    let built = { ...d.slides };
    if (oneOf('det', ['s', 'm', 'l'])) { did.add('det'); built = {}; }
    if (d.plan) {
      const gone = pick(e.hide);
      if (gone.length) {
        // on the plan they leave it (free to add again); a written slide is only hidden, with its «رجّعه»
        if (d0.st === 'plan') { if (slides.length - gone.length >= 2) { slides = slides.filter((s) => !gone.includes(s.i)); did.add('hide'); } }
        else { gone.forEach((i) => hid.add(`s${i}`)); did.add('hide'); }
      }
      const back = pick(e.back).filter((i) => hid.has(`s${i}`));
      if (back.length) { back.forEach((i) => hid.delete(`s${i}`)); did.add('back'); }
      Object.entries(e.rename || {}).forEach(([k, v]) => {
        const i = pick([k])[0];
        if (!i) return;
        slides = slides.map((s) => (s.i === i ? { ...s, t: cut(v, 120) } : s));
        if (built[i]) built[i] = { ...built[i], t: cut(v, 120) };
        did.add('rename');
      });
      Object.entries(e.move || {}).forEach(([k, to]) => {
        const i = pick([k])[0], from = slides.findIndex((s) => s.i === i);
        if (from < 0) return;
        const [x] = slides.splice(from, 1);
        slides.splice(Math.min(slides.length, Math.max(0, to - 1)), 0, x);
        did.add('move');
      });
      pick(e.redo).forEach((i) => {
        slides = slides.map((s) => (s.i === i ? { ...s, ...(e.note ? { note: cut(e.note, 200) } : {}) } : s));
        delete built[i]; did.add('redo');
      });
      (e.add || []).forEach((v) => {
        if (slides.length >= 20) return;
        const end = slides.length && slides[slides.length - 1].k === 'sum' ? slides.length - 1 : slides.length;
        slides.splice(end, 0, { i: sid(), t: cut(v, 120), k: 'body' });
        did.add('add');
      });
      const title = cut(set.title, 140);
      const ti = title && title !== d.plan.title;
      if (ti) did.add('title');
      d.plan = { ...d.plan, slides, ...(ti ? { title } : {}) };
      const show = { ...d.show };
      (e.off || []).forEach((k) => { if (SHOW.includes(k) && show[k]) { show[k] = false; did.add('off'); } });
      (e.on || []).forEach((k) => { if (SHOW.includes(k) && !show[k]) { show[k] = true; did.add('on'); } });
      d.show = show;
    } else if ((e.add || []).length) { d.note = addNote(d, `لازم يكون فيه سلايد عن: ${e.add.join('، ')}`); did.add('add'); }
    if (e.note && !pick(e.redo).length) { d.note = addNote(d, e.note); built = {}; did.add('note'); }
    d.hid = [...hid];
    d.slides = built;
    if (!did.size) return null;
    // slides still to write: back on the plan, where the button says how many questions they take
    if (d.st !== 'setup' && d.plan && d.plan.slides.some((s) => !built[s.i])) d.st = 'plan';
    return { d, did: [...did], tap: d.st === 'setup' || d.st === 'plan' };
  }

  /* ---------- the tools ---------- */
  const K = d.kind;
  const again = () => { tap = true; };
  let keep = false;      // what is written stays, and only the missing is written
  if (LANGS[K] ? oneOf('lang', LANGS[K]) : LANG_NOTE[set.lang]) {
    did.add('lang'); again();
    if (!LANGS[K]) { d.note = addNote(d, LANG_NOTE[set.lang]); if (K === 'exam') d.src = 'ai'; }   // the site's own questions are English
  }
  if (text('topic')) { d.ch = null; did.add('topic'); again(); }
  if (K === 'exam' && oneOf('src', ['mix', 'site', 'ai'])) { did.add('src'); again(); }
  if (K === 'sum' && oneOf('len', ['s', 'l'])) { did.add('len'); again(); }
  if (K === 'viva' && oneOf('aud', ['grad', 'doc'])) { did.add('aud'); again(); }
  if (K === 'patient' && oneOf('lvl', ['m', 'h'])) { did.add('lvl'); again(); }
  if (K === 'table' && text('aspects', 200)) { did.add('aspects'); again(); }
  if (K === 'poster' && text('who')) did.add('who');
  if (['sum', 'poster'].includes(K) && oneOf('theme', THEMES)) did.add('theme');
  if (K === 'exam' && set.time !== undefined && Number.isFinite(+set.time) && +set.time >= 0) {
    const tm = Math.min(180, Math.round(+set.time));
    if (tm !== d.time) { d.time = tm; d.at = Date.now(); did.add('time'); }
  }
  if (K === 'plan') {
    const now = Array.isArray(d.days) ? d.days.length : d.days;
    const dn = num(set.days, 1, 60), mn = num(set.mins, 30, 600);
    if (dn && dn !== now) { d.days = dn; did.add('days'); again(); }
    if (mn && mn !== d.mins) { d.mins = mn; did.add('mins'); again(); }
    if (tap && Array.isArray(d.days)) d.days = now;
  }
  const newTitle = cut(set.title, 140);
  if (newTitle && ({ poster: d.po, flow: d.fl, table: d.tb })[K]) {
    const f = { poster: 'po', flow: 'fl', table: 'tb' }[K];
    d[f] = { ...d[f], title: newTitle }; did.add('title');
  }
  // questions and flashcards: a list that grows, shrinks, or loses some of its items
  const LIST = { exam: 'qs', cards: 'cards', viva: 'vq' }[K];
  const cap = { exam: 30, cards: 60, viva: 20 }[K];
  if (LIST) {
    const n = num(set.n, K === 'exam' ? 1 : 5, cap);
    let list = d[LIST];
    if (!list) { if (n && n !== d.n) { d.n = n; did.add('n'); } }
    else {
      const l = K === 'cards' ? 'c' : 'q';
      const redo = at(e.redo, l, list.length);
      const gone = new Set([...at(e.hide, l, list.length), ...redo]);
      const full = list.length;
      let left = list.map((_, k) => k).filter((k) => !gone.has(k));
      if (gone.size && left.length) did.add(redo.length ? 'redo' : 'hide'); else left = list.map((_, k) => k);
      let want = redo.length && left.length < full ? full : left.length;
      if (n && n !== full) {
        did.add('n');
        if (n < left.length) left = left.slice(0, n);
        want = n;
      }
      if (left.length < full) {
        const pos = new Map(left.map((k, j) => [k, j]));
        const re = (a) => (a || []).filter((k) => pos.has(k)).map((k) => pos.get(k));
        list = left.map((k) => list[k]);
        if (d.ans) d.ans = Object.fromEntries(Object.entries(d.ans).filter(([k]) => pos.has(+k)).map(([k, v]) => [pos.get(+k), v]));
        if (d.seen) d.seen = re(d.seen);
        if (d.later) d.later = re(d.later);
        hid = new Set([...hid].map((h) => (h[0] === 'c' && pos.has(+h.slice(1)) ? `c${pos.get(+h.slice(1))}` : '')).filter(Boolean));
        d[LIST] = list;
      }
      d.n = Math.max(want, list.length);
      if (want > list.length) { keep = !tap; again(); }
    }
  }
  // sections, columns and rows: hidden, brought back, renamed
  const secs = K === 'sum' ? d.secs : K === 'poster' && d.po ? d.po.secs : null;
  const groups = secs ? [['s', secs.length, (k) => `s${k}`]] : K === 'table' && d.tb ? [['c', d.tb.head.length - 1, (k) => `c${k + 1}`], ['r', d.tb.rows.length, (k) => `r${k}`]] : [];
  groups.forEach(([l, n, key]) => {
    at(e.hide, l, n).forEach((k) => { hid.add(key(k)); did.add('hide'); });
    at(e.back, l, n).forEach((k) => { if (hid.delete(key(k))) did.add('back'); });
    Object.entries(e.rename || {}).forEach(([lab, v]) => {
      const k = at([lab], l, n)[0];
      if (k === undefined) return;
      const t = cut(v, 120);
      if (K === 'sum') d.secs = d.secs.map((x, j) => (j === k ? { ...x, h: t } : x));
      else if (K === 'poster') d.po = { ...d.po, secs: d.po.secs.map((x, j) => (j === k ? { ...x, h: t } : x)) };
      else if (l === 'c') d.tb = { ...d.tb, head: d.tb.head.map((x, j) => (j === k + 1 ? t : x)) };
      else d.tb = { ...d.tb, rows: d.tb.rows.map((x, j) => (j === k ? [t, ...x.slice(1)] : x)) };
      did.add('rename');
    });
  });
  if (K === 'poster' && d.po) {
    [...(e.off || []), ...(e.hide || [])].forEach((k) => { if (['key', 'refs'].includes(k) && !hid.has(k)) { hid.add(k); did.add('off'); } });
    [...(e.on || []), ...(e.back || [])].forEach((k) => { if (['key', 'refs'].includes(k) && hid.delete(k)) did.add('on'); });
  }
  // anything else goes to the AI with the next writing
  const more = [
    (e.add || []).length ? `زيد عن: ${e.add.join('، ')}` : '',
    !LIST && (e.redo || []).length && secs ? `اكتب من جديد: ${at(e.redo, 's', secs.length).map((k) => secs[k].h).join('، ')}` : '',
    e.note || '',
  ].filter(Boolean).join('، ');
  if (more && K !== 'plan' && !(did.has('redo') && !e.add)) { d.note = addNote(d, more); did.add(e.add && !e.note ? 'add' : 'note'); keep = keep && !e.note; again(); }
  else if (more && did.has('redo')) d.note = addNote(d, more);
  d.hid = [...hid];
  if (!did.size) return null;
  if (tap && d.st === 'done') {
    d.st = 'setup';
    // written again from the start: hidden parts of the old one mean nothing in the new one
    if (!keep) { d.hid = []; }
  }
  if (keep) d.keep = 1; else delete d.keep;
  return { d, did: [...did], tap: tap || pre };
}
