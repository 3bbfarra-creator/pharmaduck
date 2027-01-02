import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Helmet } from 'react-helmet';
import { useLocation, useNavigate } from 'react-router-dom';
import { ClipboardCheck, MessageCircleQuestion, BookOpen, FileText, Repeat, LoaderCircle, ArrowRight, ArrowLeft, RotateCcw, LogIn, ListOrdered, Play, GraduationCap, ExternalLink, Plus, ArrowUp, ImageIcon, Table2, Presentation, History, Pin, PinOff, Trash2, X, Search, FileDown, Globe, Check, Undo2, Ellipsis, Home, Trophy, Pill, Gamepad2, Menu, Download, KeyRound, Camera, FileUp, UserPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage.jsx';
import StructureCards from '@/components/StructureCard.jsx';
import FormCards from '@/components/FormCards.jsx';
import { formsFor } from '@/lib/doseForms';
import DuckWait from '@/components/DuckWait.jsx';
import QuackDuck, { DuckWalk } from '@/components/QuackDuck.jsx';
import { twIsDev, useTw, tweakCard } from '@/lib/tweaks';
import { currentAccount } from '@/lib/account';
import { askDuck, warmNotes, stopAsk, myKey, dayUse, isGuest, chapterAsk, chapters, stepsOf, shelf, wholeOf, placeOf, subjName, seePic, words, routeMsg, foldChat, readyQs, matchReady, readyOn, readyStart } from '@/lib/duck';
import { attOf, docOf, hitsOf, takes, textOf, DOC_MAX } from '@/lib/duckAtt';
import { cardsOf, cardOf, applyEdit } from '@/lib/duckEdit';
import { deckAsk, newDeck } from '@/lib/duckDeck';
import DuckDeck from '@/components/DuckDeck.jsx';
import DuckProp from '@/components/DuckProp.jsx';
import { propAsk, newProp, assemble } from '@/lib/duckProp';
import { toolAsk, isSum, calcNext, briefAsk, hasText, TEXT, OFF, stopped, newTool, askedN, countQ, hotExtra, pastAsk, pastTopic, paperTopic, topicOf as toolTopic, webAsk, cmpAsk } from '@/lib/duckTools';
import DuckTool from '@/components/DuckTool.jsx';
import { answerHtml, TrustChip, TrustKey, TrustActs, CalcCard } from '@/components/DuckTrust.jsx';
import { parseCalc, calcText, usesNew, madeUp, noRate } from '@/lib/duckCalc';
import DuckPaper, { PaperBtn, InfoFields, DesignChips } from '@/components/DuckPaper.jsx';
import { paperDoc, lastInfo } from '@/lib/duckPaper';
import { freshDes } from '@/lib/duckDesigns';
import { hintOf } from '@/lib/duckHint';
import DuckGot, { pickOf } from '@/components/DuckGot.jsx';
import { backTo, leftOpen, NO_ANSWER } from '@/lib/duckBack';
import { newId, enterChat, useChat, setMsgs, setChats, setCur, showChat, setBusy, setDeckRun, setDraft } from '@/lib/duckLive';
import { useBackClose } from '@/lib/backClose';
import { flyIcon, scroller, whenLanded } from '@/lib/quackFly';
import { useOnline, useInstall, promptInstall } from '@/lib/utils';
import DuckKey from '@/components/DuckKey.jsx';
import DuckPatient from '@/components/DuckPatient';
import DuckMeter from '@/components/DuckMeter.jsx';
import DuckConvert from '@/components/DuckConvert.jsx';
import DuckReview from '@/components/DuckReview.jsx';
import { newReview, reviewAsk, reviewText } from '@/lib/duckReview';
import { COMMANDS, matchCommands, readCommand } from '@/lib/duckCommands';
import { convAsk, kindOf, targetsOf, cardText } from '@/lib/duckConvert';

/* «اسأل البطة» as a chat (owner, 2026-12-20: «يفتح صفحة جديدة بالموقع زي الشات… الرسالة بتنبعت وما بتنعدل وخانة الكتابة بتفضى
   للسؤال اللي بعده»). /ask-duck, opened by the floating button (components/DuckAsk.jsx), which passes the page it came from
   (state.from) so the search leans to that challenge. A sent message is final; the box empties. Each chat is kept (below,
   last KEEP messages each); its last two turns go with each question so a follow-up has context. */

// «اليوم», «مبارح», then the date
const when = (at, en) => {
  const d = new Date(at), now = new Date();
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 864e5);
  if (diff === 0) return d.toLocaleTimeString(en ? 'en-GB' : 'ar', { hour: '2-digit', minute: '2-digit' });
  if (diff === 1) return en ? 'Yesterday' : 'مبارح';
  return d.toLocaleDateString(en ? 'en-GB' : 'ar', { day: 'numeric', month: 'short' });
};
// the last way of helping the student asked for in a chat
const howOf = (m) => { const x = m.filter((y) => typeof y.how === 'string').pop(); return x ? x.how : ''; };
// which patient of the chat a turn was about, by his number (0: Quack asked which one): the worker sends the writer that patient's turns alone (since() in
// workers/transfer/src/duckCard.js)
const patientAt = (m, k) => { for (; k >= 0; k--) { if (m[k].was) return m[k].was; const c = m[k].card; if (c !== undefined) return c && c.wait && c.wait.f === 'who' ? 0 : (c && c.id) || undefined; } return undefined; };
// what was said of the other patients before the last turns, for when he goes back to one of them: two turns of each, short
const oldOf = (m, n) => { const l = allTurns(m, 600).slice(0, -n), at = {}; return l.reverse().filter((x) => { at[x.p] = (at[x.p] || 0) + 1; return (CARD ? x.p > 0 && at[x.p] < 3 : at[x.p] < 7); }).slice(0, 6).reverse().map((x) => ({ q: String(x.q).slice(0, 300), a: x.a.slice(0, 600), p: x.p })); };
// the earlier turns as [{ q, a }] for the worker
const turns = (m) => {
  const out = [];
  m.forEach((x, i) => { const y = x.me && m[i + 1], a = y && !y.err && (y.a || (y.rev && reviewText(y.rev)) || (y.calc && calcText(y.calc, y.q))); if (a) out.push({ q: x.of || x.t, a, mm: x.mm, p: patientAt(m, i + 1) }); });
  const o = leftOpen(m); if (o && o.t) out.push({ q: o.t, a: NO_ANSWER });
  return recent(out);
};
/* The chat's hidden memory (owner, 2026-12-22: «الملخص خليه محتفظ فيه بذاكرته بدون ما يشوف الطالب»): once FOLD turns are open, all but
   the last two are folded into a few lines (lib/duck.js foldChat). A folded student's message is marked `mm`, and the last one
   of them holds the memory (`mem`), so it is saved with the chat. The last two turns, and any not folded yet, go as they are. */
const FOLD = 5;
const recent = (out) => out.slice(-Math.min(4, Math.max(2, out.filter((x) => !x.mm).length)));
// the patient's card as the last message left it: null, the chat never had one; 0, emptied by hand (components/DuckPatient.jsx)
// CARD: on the test site until it is done (owner, 2027-01-01: «خليها مش منشورة»). Without it the server reads the student's own messages (qs), nothing is
// shown, and a line over the box asks for a chat for each patient. To publish the card: CARD = true, and the line (pd-dkc-note) goes
const CARD = !!import.meta.env.VITE_TEST_SITE && !/[?&]nocard/.test(window.location.search);   // test.pharmaduck.com/ask-duck?nocard shows the page as pharmaduck.com has it
const saidOf = (m) => (CARD ? undefined : m.filter((x) => x.me && (x.of || x.t)).slice(-24).map((x) => String(x.of || x.t).slice(0, 700)));
const himOf = (m) => { if (!CARD) return { card: undefined, facts: [] }; const x = m.filter((y) => y.card !== undefined).pop(); return x ? { card: x.card, facts: x.facts || [] } : { card: null, facts: [] }; };
const withCard = (r) => (r && r.card !== undefined ? { card: r.card || 0, facts: r.facts || [] } : {});
const OF_HIM = new Set(['', 'talk', 'web', 'ddi', 'calc', 'calcx']);   // the questions that may be about a patient
const memOf = (m) => { const x = m.filter((y) => y.mem).pop(); return x ? x.mem : ''; };
// the same for the router, with the cards too: after a summary of beta blockers, «اعملي عليه كويز» is about them
const turnsR = (m) => { const o = leftOpen(m), l = allTurns(m, 1500); return (o && o.t ? [...l, { q: o.t, a: NO_ANSWER }] : l).slice(-2); };
const allTurns = (m, max) => {
  const out = [];
  m.forEach((x, i) => {
    if (!x.me) return;
    const got = [];
    for (let k = i + 1; k < m.length && !m[k].me; k++) {
      const y = m[k], c = y.tool || y.deck || y.prop;
      if (y.a && !y.err) got.push(y.a.slice(0, max) + (y.ask ? ` [asked to check he understood: ${y.ask.q} (${y.ask.o.join(' / ')})${typeof y.ask.pick === 'number' ? `; he chose ${y.ask.o[y.ask.pick]}` : ''}]` : ''));
      else if (c) got.push(`[${y.tool ? c.kind : y.deck ? 'deck' : 'prop'}] ${c.title || (c.ch && c.ch.c) || c.topic || ''}`);
      else if (y.rq) got.push(`[report] ${y.rq.text}`);
      else if (y.rev) got.push(reviewText(y.rev).slice(0, max) || '[review of his file]');
      else if (y.calc) got.push(calcText(y.calc, y.q).slice(0, max) || '[a sum worked out]');
      else if (y.conv) got.push(`[converted a file to ${y.conv.to || '?'}]`);
      else if (y.ed && !y.ed.no) got.push('[changed the card]');
      else if (y.plan) got.push(`[chapter] ${y.plan.c || ''}`);
    }
    if (got.length) out.push({ q: x.of || x.t, a: got.join(' '), mm: x.mm, me: x, p: patientAt(m, i + 1) });
  });
  return out;
};
// the empty chat's four cards: each writes the start of a request in the box, which the student finishes and sends
const DO = [['explain', BookOpen], ['exam', GraduationCap], ['file', FileText], ['deck', Presentation]];
/* The box (owner, 2026-12-22): FAR px above the chat's end it folds into a small pill, under NEAR it opens again; two numbers,
   so it does not shiver between them. */
const FAR = 90, NEAR = 24;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* His question goes to the top of the page and it stays there (owner, 2027-01-01: «لما يجاوب على سؤال ما تنزل الصفحة لنهاية الإجابة.. خلي كواك اللي
   ينزل بالجواب تحت والصفحة تضل زي ماهي»): the answer is written under it, with Quack going down at its end. What is left of the screen under a short
   answer is kept as empty room, which the answer takes as it grows, so nothing moves. */
const chatList = () => document.querySelector('.pd-dkc-list');
function keepRoom(bar) {
  const l = chatList(), qs = l && bar ? l.querySelectorAll(':scope > .pd-dkc-me') : [], me = qs[qs.length - 1], end = l && l.lastElementChild;
  if (!me || !end) return null;
  const top = document.querySelector('.pd-dkc-head').getBoundingClientRect().bottom + 12, view = bar.getBoundingClientRect().top - top, q = me.getBoundingClientRect();
  const from = Math.max(q.top, q.bottom - view * 0.35);   // a long question: its end, with room for the answer
  l.style.paddingBottom = Math.max(14, Math.round(view - (end.getBoundingClientRect().bottom - from))) + 'px';
  return from - top;
}
const noRoom = () => { const l = chatList(); if (l) l.style.paddingBottom = ''; };
const toEnd = () => { const s = scroller(); s.scrollTo({ top: s.scrollHeight }); };
// what can be asked, one line after another, while the box is empty and untouched; folded it says «اسأل كمان»
function Hints({ t, mini }) {
  const [k, setK] = useState(0);
  useEffect(() => {
    if (mini || calm()) return undefined;
    const id = setInterval(() => setK((x) => (x + 1) % 4), 3400);
    return () => clearInterval(id);
  }, [mini]);
  return <span key={mini ? 'm' : k} className="pd-dkc-hint" aria-hidden="true">{t(mini ? 'duck.more' : ['duck.hints.a', 'duck.box', 'duck.hints.b', 'duck.hints.c'][k])}</span>;
}
// the empty chat's duck listens while the text field is focused
function HomeDuck({ box }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = box.current, put = () => setOn(document.activeElement === el);
    put();
    el.addEventListener('focus', put); el.addEventListener('blur', put);
    return () => { el.removeEventListener('focus', put); el.removeEventListener('blur', put); };
  }, [box]);
  return <QuackDuck mood={on ? 'listen' : 'idle'} size={168} />;
}
/* «اربط مفتاحك» outside the meter (owner, 2026-12-29): a card on the first screen and a strip over the box when 1 to 10 questions are left.
   null: a key is linked, the account has no limit, or the number is not here yet. Else { left, at }, the server's */
const NUDGE = 'pd_duck_nudge';   // the day (use.at) whose strip he closed
const NUDGE_AT = 10;
const needKey = () => { const u = dayUse(); return !u || u.free || myKey() ? null : { up: isGuest() ? u.up : 0, left: u.max - u.used, at: u.at }; };
function useNeedKey() {
  const [need, setNeed] = useState(needKey);
  useEffect(() => {
    const on = () => setNeed(needKey());
    on();
    window.addEventListener('pd:duck-use', on);
    return () => window.removeEventListener('pd:duck-use', on);
  }, []);
  return need;
}
// the meter opens its panel on the key's form, and gives the focus back to this button
const linkKey = (e) => window.dispatchEvent(new CustomEvent('pd:duck-key', { detail: e.currentTarget }));
/* The form at the bottom, which folds while the student reads further up. Folding and focus live here and not in the page:
   drawing the whole chat again for them held the motion back on a phone. */
function Bar({ n, chat, mine, busy, draft, idle, strip, box, bar, onSubmit, children }) {
  const [focus, setFocus] = useState(false);
  const [far, setFar] = useState(false);
  const going = useRef(false);                    // the page is on its way to the end by itself
  const held = useRef(false);                     // the page stands at his last question while it is answered
  const was = useRef(chat);
  useLayoutEffect(() => {
    const other = was.current !== chat;
    was.current = chat;
    if (!(n || busy)) { held.current = false; noRoom(); return; }
    if (mine) {
      const y = keepRoom(bar.current);
      if (y !== null) { held.current = going.current = true; setFar(false); scroller().scrollBy({ top: y }); return; }
    }
    if (held.current && !other) { keepRoom(bar.current); return; }
    held.current = false; noRoom();
    going.current = true; setFar(false); toEnd();
  }, [n, busy, chat]);  // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (draft && held.current) keepRoom(bar.current); }, [draft]);
  useEffect(() => {
    const f = () => { if (held.current) keepRoom(bar.current); };   // the phone's keyboard came or went
    const v = window.visualViewport || window;
    v.addEventListener('resize', f);
    return () => v.removeEventListener('resize', f);
  }, [bar]);
  useEffect(() => {
    let last = window.scrollY;
    // sending leaves the text field focused: a pull up by hand lets it go, so the box can fold. By hand only (a finger or a
    // wheel): a phone also moves the page by itself when its keyboard opens
    let hand = false;
    const pull = () => { hand = true; };
    const rest = () => { hand = false; };
    const on = () => {
      if (flyIcon()) return;                      // still the page under him
      const y = window.scrollY, left = document.documentElement.scrollHeight - window.innerHeight - y;
      if (y < last - 2) going.current = false;   // the student went up himself
      const el = box.current;
      if (y < last - 2 && left > FAR && hand && el && el === document.activeElement && !el.value) el.blur();
      last = y;
      if (left < NEAR) { going.current = false; setFar(false); } else if (left > FAR && !going.current) setFar(true);
    };
    const evs = [['scroll', on], ['touchmove', pull], ['wheel', pull], ['focusin', rest]];
    evs.forEach(([k, f]) => window.addEventListener(k, f, { passive: true }));
    return () => evs.forEach(([k, f]) => window.removeEventListener(k, f));
  }, [box]);
  // folded only when nothing is being written, attached or worked on
  const mini = far && !!n && idle && !focus && !busy;
  const wasMini = useRef(false);
  useLayoutEffect(() => { wasMini.current = mini; }, [mini]);
  // the form's height before the box folds: it is kept, so nothing in the chat moves
  const full = useRef(0);
  const had = useRef(strip);   // the strip over the box came or went: the height kept from before is not the form's any more
  if (!mini && had.current !== strip) { had.current = strip; full.current = 0; }
  if (bar.current && mini && !wasMini.current) full.current = bar.current.offsetHeight;
  return (
    <form ref={bar} className={'pd-dkc-bar' + (mini ? ' mini' : '')} style={full.current ? { minHeight: full.current } : undefined} onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
      onMouseDown={(e) => { if (e.target.closest('button')) e.preventDefault(); }}>
      {children({ mini, focus, setFocus })}
    </form>
  );
}
/* A picture or a file with the question (owner, 2026-12-20: «امكانية ارسال صور أو ملفات ويقرأها عشان يجاوب»).
   A picture is made small here (PIC_SIDE, JPEG) and read by the worker's /duck/see first; the chat keeps only a tiny copy.
   A file (.pdf .pptx .docx .txt .md) is read here by lib/builder/read.js (text, OCR for scanned pages), the
   whole file, and goes as text (docOf in lib/duckAtt.js); the chat keeps its name only. */
const PIC_SIDE = 1600;
// the phone says its line is slow: a smaller picture, still readable, and a quarter of the bytes
const slowLine = () => { const c = typeof navigator !== 'undefined' && navigator.connection; return !!c && (/2g|3g/.test(c.effectiveType || '') || (c.downlink > 0 && c.downlink < 1)); };
const FILE_MAX = 30 * 1024 * 1024;
// the whole file is read (owner, 2026-12-21: «خلي الملف يقرأ كله مش بس 25 صفحة»); what goes with a question: docOf (lib/duckAtt.js)
const ACCEPT = 'image/*,.pdf,.pptx,.docx,.txt,.md';
// «+» on a phone: كاميرا، صور، ملفات (owner, 2027-01-01, like Claude's). On Android pictures alone open the gallery and `capture` the camera.
// A list with pictures in it makes Android ask «كاميرا ولا ملفات؟» first, so «ملفات» there takes documents only (owner, the same day), by type: an extension it doesn't know drops the whole list
const DOCS = 'application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown';
const onPhone = () => window.matchMedia('(pointer: coarse), (max-width: 640px)').matches;
async function shrink(file, side, q) {
  const bm = await createImageBitmap(file);
  const k = Math.min(1, side / Math.max(bm.width, bm.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bm.width * k)); c.height = Math.max(1, Math.round(bm.height * k));
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);   // a transparent PNG on white, not black
  g.drawImage(bm, 0, 0, c.width, c.height);
  if (bm.close) bm.close();
  return c.toDataURL('image/jpeg', q);
}
/* The duck's pictures (owner, 2026-12-20: «امكانية البطة من ارفاق صور في ردها»): under an answer, the scenes («شوف كيف
   بيصير», public/challenge/scenes.js) and the pictures kept on the site of the sections it answered from: those it cites
   ([n]) when it cites any. Drawn pictures are not made up: only the site's own, which are checked. */
const SCENE_MAX = 2;
const PICS_MAX = 4;
// the sources an answer stands on: those it cites; none when it says nothing of it is in the notes
function usedSrc(m) {
  const src = m.src || [];
  if (!m.chk || !m.chk.lines || m.mode === 'web') return src;
  const cited = new Set(Array.from(String(m.a || '').matchAll(/\[(\d{1,2})\]/g), (x) => +x[1]));
  if (cited.size) return src.filter((x) => cited.has(x.n));
  return ['none', 'out', 'mine', 'mineOut'].includes(m.chk.v) ? [] : src;
}
function mediaOf(m) {
  const src = usedSrc(m).filter((x) => x.sc || (x.im && x.im.length));
  const cited = new Set(Array.from(String(m.a || '').matchAll(/\[(\d{1,2})\]/g), (x) => +x[1]));
  const use = cited.size ? src.filter((x) => cited.has(x.n)) : src;
  const scenes = [], pics = [];
  use.forEach((x) => {
    if (x.sc && scenes.length < SCENE_MAX && !scenes.some((y) => y.sc === x.sc)) scenes.push(x);
    (x.im || []).forEach((p) => { if (pics.length < PICS_MAX && !pics.some((y) => y[0] === p[0])) pics.push(p); });
  });
  return { scenes, pics };
}
let scenesP = null;
const loadScenes = () => scenesP || (scenesP = new Promise((ok, no) => {
  if (window.pdScenes) { ok(window.pdScenes); return; }
  const sc = document.createElement('script');
  sc.src = '/challenge/scenes.js';
  sc.onload = () => ok(window.pdScenes);
  sc.onerror = () => { scenesP = null; no(new Error('scenes')); };
  document.head.appendChild(sc);
}));
function Scene({ x, t }) {
  const host = useRef(null);
  const [st, setSt] = useState('');   // '' | 'wait' | 'on' | 'bad'
  const play = () => {
    setSt('wait');
    loadScenes().then((S) => S.mount(host.current, x.sc)).then(() => setSt('on')).catch(() => setSt('bad'));
  };
  return (
    <div className="pd-dkc-scene">
      {st !== 'on' && (
        <button type="button" onClick={play} disabled={st === 'wait'}>
          {st === 'wait' ? <LoaderCircle size={16} className="pd-dk-spin" aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          <span><b>{t('duck.watch')}</b><small dir="auto">{x.h}</small></span>
        </button>
      )}
      {st === 'bad' && <p className="pd-dk-dim">{t('duck.sceneBad')}</p>}
      <div ref={host} />
    </div>
  );
}
const isPic = (f) => /^image\//.test(f.type || '') || /\.(png|jpe?g|webp|gif|bmp|heic)$/i.test(f.name || '');
// a chapter as the chat keeps it: its place and its steps (lib/duck.js stepsOf)
const planOf = (ch) => ({ ...placeOf(ch), steps: stepsOf(ch) });
// a chosen chapter as a message: its plan, or a whole course's own chapters to choose from. A chapter of the Drive slides has no notes with it yet
const openChap = async (x) => { const ch = x.ids ? x : await wholeOf(x); return !ch ? null : ch.list ? { pick: ch.list.map(placeOf) } : { plan: planOf(ch) }; };
// what the worker is asked for a step, and for «اختبرني»
const teachQ = (p, k) => `اشرحلي «${p.steps[k].hs.join('» و«')}» من شابتر «${p.c}» (${subjName(p.s)})، الخطوة ${k + 1} من ${p.steps.length}.`;
const quizQ = (p, k) => (k < 0 ? `اختبرني على شابتر «${p.c}» (${subjName(p.s)}) كله.` : `اختبرني على «${p.steps[k].hs.join('» و«')}» من شابتر «${p.c}».`);
// up to 4 sections spread over the chapter, for a quiz on all of it
const spread = (p) => { const ids = p.steps.flatMap((x) => x.ids); const n = Math.min(4, ids.length); return Array.from({ length: n }, (_, j) => ids[Math.floor((j * ids.length) / n)]); };

export default function DuckChatPage() {
  const { t, language } = useLanguage();
  const en = language === 'en';
  const loc = useLocation();
  const navigate = useNavigate();
  const from = (loc.state && loc.state.from) || '/';
  const [was] = useState(() => enterChat(loc.state && loc.state.chat));   // state.chat: back from signing in, the chat left for it
  const { chats, cur, msgs, busy: now, deckRun, draft: words1, away } = useChat(); const busy = now || !!away, draft = away ? '' : words1;          // cur: the open chat's id, null = a new chat not saved yet; deckRun: a card is being written and says so itself, not «بفكر»
  const [more, setMore] = useState(false);        // the ⋯ menu
  const online = useOnline();
  useEffect(() => { warmNotes(); }, []);
  const [hist, setHist] = useState(false);        // the chats list is open
  const [find, setFind] = useState('');
  const [att, setAtt] = useState(null);           // { k: 'img', n, img, th } | { k: 'doc', n, doc, cut, np, all } | { wait, say } | { bad }
  const pickRef = useRef(null);
  const [sheet, setSheet] = useState(false);
  const sheetAt = useRef(null);
  useEffect(() => { if (sheet && sheetAt.current) sheetAt.current.focus(); }, [sheet]);   // the keyboard closes, and no choice looks chosen
  const pick = (k) => {
    const el = pickRef.current;
    if (!el) return;
    el.accept = k ? 'image/*' : onPhone() ? DOCS : ACCEPT;
    if (k === 'cam') el.setAttribute('capture', 'environment'); else el.removeAttribute('capture');
    el.click();
  };
  // a computer has one window for both, so it opens at once
  const openAdd = () => { if (onPhone()) setSheet(true); else pick(); };
  const attachBtn = () => { addTo.current = null; openAdd(); };
  const bar = useRef(null);                       // the form, stuck to the screen's end
  const card = useRef(null);                      // the box in it
  const plane = useRef(null);                     // the arrow that flies when a message is sent
  const [seenN, setSeenN] = useState(was.msgs.length);          // messages that were there when the chat was opened: they do not animate
  // the developers' dock (DevLayer) sits right above the box, not on it: the page tells it how high the box
  // reaches. Told to the dock alone: on the body it made the browser work the whole page's styles out again at every frame
  useEffect(() => {
    const el = card.current;
    if (!el) return undefined;
    const put = () => { const d = document.querySelector('.pd-dock'); if (d) d.style.setProperty('--pd-dkc-top', Math.max(0, window.innerHeight - (el.parentNode.querySelector('.pd-dkc-nudge:not(.off)') || el).getBoundingClientRect().top) + 'px'); };
    put();
    const ro = new ResizeObserver(put);
    ro.observe(el); ro.observe(bar.current);
    window.addEventListener('resize', put);
    window.addEventListener('scroll', put, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener('resize', put); window.removeEventListener('scroll', put); };
  }, []);
  /* The keyboard covers the screen's end without making the page shorter (iPhone, and Chrome by default): while something is
     written, the header and the box follow the part still seen. */
  const root = useRef(null), top = useRef(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const put = () => {
      const f = document.activeElement, cut = Math.max(window.innerHeight, document.documentElement.clientHeight) - vv.height;
      const kb = cut > 120 && !!f && /^(TEXTAREA|INPUT)$/.test(f.tagName) && root.current.contains(f);
      top.current.style.setProperty('--vt', (kb ? Math.max(0, vv.offsetTop) : 0) + 'px');
      bar.current.style.setProperty('--vb', (kb ? Math.max(0, cut - vv.offsetTop) : 0) + 'px');
      bar.current.toggleAttribute('data-kb', kb);
    };
    const evs = ['resize', 'scroll'];
    evs.forEach((k) => vv.addEventListener(k, put));
    return () => evs.forEach((k) => vv.removeEventListener(k, put));
  }, []);
  // a menu closed by its history entry must not take the page back to where it was scrolled then
  useEffect(() => {
    const h = window.history, old = h.scrollRestoration;
    h.scrollRestoration = 'manual';
    return () => { h.scrollRestoration = old; };
  }, []);
  const [zoom, setZoom] = useState(null);         // a picture of an answer, shown big
  const [q, setQ] = useState('');
  const deckDocs = useRef({});                    // a presentation's file, while the page is open: deck id → { n, pages }
  const howRef = useRef(howOf(was.msgs));                      // how the student asked to be helped in this chat (the router's `how`): «تلميحات بس»…
  // «سجّل دخول» leaves for /account and comes back to the same chat and card (AccountPage.jsx)
  const signIn = (e, tab = 'in') => {
    try { sessionStorage.setItem('pd_acct_chat', cur || ''); } catch { /* the chat is kept on the device anyway */ }
    navigate(`/account?${tab}=1`, { state: { back: '/ask-duck', from, chat: cur } });
  };
  const nearRef = useRef([]);                     // questions like the last one, already answered: offered under its answer
  const readRef = useRef(null);                                // how long understanding the message took, for the line of times developers see
  const undoRef = useRef({});                     // a card before its last change, while the page is open
  const box = useRef(null);

  useEffect(() => whenLanded(() => { if (box.current && window.matchMedia('(min-width: 769px)').matches) box.current.focus(); }), []);
  // older turns go into the chat's memory, behind the scenes; a failure just waits for the next message
  const folding = useRef(false);
  useEffect(() => {
    if (busy || folding.current) return;
    const open = allTurns(msgs, 1200).filter((x) => !x.mm);
    if (open.length < FOLD) return;
    const take = open.slice(0, -2).slice(0, 8);
    folding.current = true;
    foldChat(memOf(msgs), take).then((mem) => {
      const last = take[take.length - 1].me, done = new Set(take.map((x) => x.me));
      // another chat may be open by now: then nothing changes
      if (mem) setMsgs((ms) => (ms.includes(last) ? ms.map((x) => (done.has(x) ? { ...x, mm: 1, ...(x === last ? { mem } : {}) } : x)) : ms));
    }).finally(() => { folding.current = false; });
  }, [msgs.length, busy]);  // eslint-disable-line react-hooks/exhaustive-deps
  // the box grows with what is typed, up to its max height
  useLayoutEffect(() => { const b = box.current; if (b) { b.style.height = 'auto'; b.style.height = b.scrollHeight + 'px'; } }, [q]);

  // Google said the key's day is over: said once under the answer, which the site's own share paid for
  const [stage, setStage] = useState('');   // where a research is: src, write, review, polish
  const outSaid = useRef(false);
  const keyOut = (r) => { const o = !!(r.use && r.use.own && r.use.own.out), first = o && !outSaid.current; outSaid.current = o; return first; };
  // opt: { ids, mode, step } for a chapter's step or quiz (step goes back with the answer for its buttons)
  const ask = async (text, base, opt = {}) => {
    setBusy(true);
    const near = opt.mode ? [] : nearRef.current;
    nearRef.current = [];
    const read = readRef.current;
    readRef.current = null;
    let reply, drafted = false;
    setStage('');
    try {
      const r = await askDuck(text, from.split('?')[0], (opt.ids || opt.doc || opt.img || opt.seen) && !opt.more ? [] : opt.mode === 'talk' ? recent(allTurns(base, 4000)) : turns(base),
        { live: (x) => { drafted = !!x; setDraft(x); }, stage: setStage, fresh: opt.fresh, tap: opt.tap, how: ['calcx', 'teach', 'quiz', 'again', 'report', 'brief'].includes(opt.mode) ? '' : howRef.current, mem: !opt.mode || opt.mode === 'talk' || TEXT.has(opt.mode) ? memOf(base) : '', card: OF_HIM.has(opt.mode || '') && !opt.ids && !opt.doc && !opt.img && !opt.seen && !opt.page ? (opt.card !== undefined ? opt.card : himOf(base).card) : undefined, qs: OF_HIM.has(opt.mode || '') && !opt.ids && !opt.doc && !opt.img && !opt.seen && !opt.page ? saidOf(base) : undefined, old: OF_HIM.has(opt.mode || '') && !opt.ids && !opt.doc && !opt.img && !opt.seen && !opt.page ? oldOf(base, 4) : undefined, parts: opt.parts, page: opt.page, hard: opt.hard, study: opt.study, check: opt.check, mean: opt.mean, ids: opt.ids, mode: opt.mode, find: opt.find, lang: opt.plang, form: opt.file && opt.file.form, size: opt.size, img: opt.img, seen: opt.seen, doc: opt.doc, docName: opt.docName, docCut: opt.docCut });
      // «احسبلي»: the values come back as JSON and the site computes (lib/duckCalc.js); no formula fits → a written answer
      if (opt.mode === 'calcx') {
        const c = parseCalc(r.a), dose = !!c && !c.none && noRate(c, text);
        if (c && !c.none && !dose && !madeUp(c, text) && (!opt.said || usesNew(c, opt.said))) { setMsgs((m) => [...m, { calc: c, q: text, by: r.by, left: r.left, ...withCard(r) }]); setBusy(false); return; }
        // no number in the message: it was a plain question, answered as one
        const md = !dose && /[0-9٠-٩]/.test(text) ? { mode: 'calc', calcNone: 1 } : {};
        const r2 = await askDuck(text, from.split('?')[0], md.mode ? [] : turns(base), { mode: md.mode, mean: opt.mean, mem: memOf(base), how: howRef.current, card: opt.card !== undefined ? opt.card : himOf(base).card, qs: saidOf(base), old: oldOf(base, 4) });
        reply = { ...withCard(r2), a: r2.a, by: r2.by, src: r2.src || [], left: r2.left, chk: r2.chk, ...md };
      } else reply = { ...withCard(r), a: r.a, by: r.by, src: r.src || [], left: r.left, ...(r.structures ? { structures: r.structures, ...(r.chem ? { chem: 1 } : {}) } : {}), ...(r.quick ? { quick: r.quick } : {}), ...(r.chk ? { chk: r.chk } : {}), ...(opt.seen && r.chk ? { seen: opt.seen } : {}), ...(opt.seen || opt.doc || opt.img ? { own: 1 } : {}), ...(r.weak && !myKey() ? { weak: 1 } : {}), ...(keyOut(r) ? { keyOut: 1 } : {}), ...(r.ms && twIsDev() ? { ms: { ...read, ...(opt.waited ? { see: opt.waited } : {}), ...r.ms } } : {}), ...(r.pv && r.pv.best && twIsDev() ? { via: r.pv.best } : {}), ...(near.length ? { near } : {}), ...(r.ask ? { ask: { ...r.ask, again: opt.mode === 'again' ? 1 : 0 } } : {}), ...(['talk', 'brief'].includes(opt.mode) ? { talk: 1 } : {}), ...(opt.cmp ? { cmp: opt.cmp } : {}), ...(opt.step ? { step: opt.step } : {}), ...(TEXT.has(opt.mode) || opt.mode === 'web' ? { mode: opt.mode } : {}), ...(opt.look ? { look: opt.look, des: opt.des || '', info: opt.info || {} } : {}), ...(opt.file && !r.none ? { file: { ...opt.file, ...(r.size ? { got: r.size } : {}), ...(r.refs ? { refs: r.refs, tell: r.tell || [] } : {}) } } : {}) };
      // an answer with nothing in it is never shown as one (owner, 2026-12-22)
      if (!/[\p{L}\p{N}]/u.test(String(reply.a || '').replace(/\[\d{1,2}\]/g, ''))) reply = { a: t('duck.noAnswer'), by: 'duck', src: [], left: reply.left, chk: { v: 'none', no: 1, lines: ['out'], nums: [] } };
    } catch (x) {
      // the free second explanation is used up today: the right answer and why are already on the card
      if (opt.mode === 'again' && x.code === 'limit') { setMsgs(() => base); setBusy(false); return; }
      reply = { err: ['limit', 'guest', 'ownout', 'day', 'net', 'short', 'closed', 'long', 'stopped', 'slow'].includes(x.code) ? x.code : 'busy', q: text, opt }; }
    // lv: he watched it being written, so it does not come in again line by line
    setMsgs((m) => [...m, drafted && reply.a ? { ...reply, lv: 1 } : reply]);
    setBusy(false);
  };
  /* «تحويل الملفات» (owner, 2026-12-22): a file sent with the message or before it, or the last thing Quack made, in
     another format. With nothing to change yet the duck asks for the file, and the next one attached is it. */
  const files = useRef({});            // a sent file while the page is open: message or card id → [File]
  const atts = useRef({});             // what was sent with a message, read: message id → the attachment, for the questions after it (lib/duckAtt.js)
  const goneRef = useRef(false);       // the page was left: files stop being read
  useEffect(() => { goneRef.current = false; return () => { goneRef.current = true; }; }, []);
  const wantRef = useRef(null);        // { to } while it waits for the file
  const addTo = useRef(null);          // the card «زيد صور» was pressed on
  const convCard = (src, name, to, more = {}) => {
    const id = newId(), ok = !to || targetsOf(src).includes(to);
    return { id, src, name, to: ok ? to || '' : '', ...(ok ? {} : { no: to }), ...more };
  };
  const convFile = (file, to) => {
    wantRef.current = null;
    const src = kindOf(file);
    if (!src) { setAtt({ bad: 'type' }); return; }
    const c = convCard(src, file.name || 'image', to);
    files.current[c.id] = [file];
    setMsgs((m) => [...m, { conv: c }]);
  };
  const startConv = async (to, a) => {
    if (a && a.f) { stopRead(a); convFile(a.f, to); return; }
    for (let i = msgs.length - 1; i >= 0; i--) {
      const x = msgs[i];
      const sent = (x.conv && !x.conv.doc && files.current[x.conv.id]) || (x.att && files.current[x.att.id]);
      if (sent) {
        const c = convCard(kindOf(sent[0]), sent[0].name || 'image', to);
        files.current[c.id] = sent;
        setMsgs((m) => [...m, { conv: c }]);
        return;
      }
      let doc = null;
      if (x.conv && x.conv.doc) doc = x.conv.doc;
      else if (x.a && (x.file || (x.mode && x.mode !== 'web'))) doc = paperDoc(x, (msgs[i - 1] && msgs[i - 1].t) || '');
      else if (cardOf(x)) { try { doc = await cardText(x); } catch { /* not written yet */ } }
      if (doc) { setMsgs((m) => [...m, { conv: convCard('chat', doc.title, to, { doc }) }]); return; }
    }
    wantRef.current = { to };
    setMsgs((m) => [...m, { a: t('duck.conv.send'), by: 'duck', src: [] }]);
  };
  // «راجعلي ملفي» (lib/duckReview.js): the file sent now or before, or a text pasted with it; with none, he is asked for it and his words wait in the box
  const startReview = (text, a) => {
    if (!a) { setMsgs((m) => [...m, { a: t('duck.rev.send'), by: 'duck', src: [] }]); typing(text); return; }
    const c = newReview(text, a);
    deckDocs.current[c.id] = a;
    setMsgs((m) => [...m, { rev: c }]);
  };
  const againReview = () => { typing(t('duck.rev.ask')); pick(); };
  // a file no longer needed: its pictures are not read any further
  const stopRead = (a) => { if (a && a.io) a.io.off = true; };
  const attach = async (file) => {
    if (file && addTo.current) {
      const id = addTo.current;
      addTo.current = null;
      if (isPic(file)) { files.current[id] = [...(files.current[id] || []), file]; setMsgs((m) => m.map((x) => (x.conv && x.conv.id === id ? { conv: { ...x.conv, n: files.current[id].length } } : x))); }
      return;
    }
    if (file && !busy && wantRef.current && file.size <= FILE_MAX) { convFile(file, wantRef.current.to); return; }
    if (!file || busy || (att && att.wait)) return;
    stopRead(att);
    if (file.size > FILE_MAX) { setAtt({ bad: 'big' }); return; }
    // the file's text is ready first and its pictures are read behind it, into the same `texts`, so a card made meanwhile has them too
    const io = { left: 0, off: false, ready: false };
    const texts = [];
    try {
      if (isPic(file)) {
        setAtt({ wait: 1, say: t('duck.att.pic') });
        let img = await shrink(file, ...(slowLine() ? [1100, 0.7] : [PIC_SIDE, 0.85]));
        if (img.length > 1400000) img = await shrink(file, 1100, 0.7);
        setAtt({ k: 'img', f: file, n: file.name || 'image', img, th: await shrink(file, 160, 0.6) });
        return;
      }
      if (!/\.(pdf|pptx|docx|txt|md)$/i.test(file.name || '')) { setAtt({ bad: 'type' }); return; }
      setAtt({ wait: 1, say: t('duck.att.reading') });
      const { readFile, pagesText } = await import('@/lib/builder/read');
      const fill = (pages) => {
        texts.splice(0, texts.length, ...pages.map((pg) => pagesText([pg]).trim()).filter(Boolean));
        return texts.reduce((n, x) => n + x.length, 0);
      };
      const show = (pages, chars) => ({ k: 'doc', f: file, n: file.name, pages: texts, all: pages.length, long: chars > DOC_MAX, io, left: io.left });
      const mine = (o) => setAtt((x) => (x && x.io === io ? { ...x, ...o } : x));   // only while it is still in the box
      const pages = await readFile(file,
        (x) => { if (!io.ready) setAtt({ wait: 1, say: x }); },
        (n, all) => {
          if (io.ready) { io.left = all - n + 1; mine({ left: io.left }); } else setAtt({ wait: 1, say: t('duck.att.page').replace('{n}', n).replace('{all}', all) });
        }, undefined,
        { ready: (pg, left) => { io.ready = true; io.left = left; setAtt(show(pg, fill(pg))); }, stop: () => io.off || goneRef.current });
      if (io.off) return;
      const chars = fill(pages);
      io.left = 0;
      if (io.ready) { mine({ left: 0, long: chars > DOC_MAX }); return; }
      if (chars < 20) { setAtt({ bad: 'empty', f: file }); return; }
      setAtt(show(pages, chars));
    } catch (x) {
      if (io.ready) { io.left = 0; setAtt((y) => (y && y.io === io ? { ...y, left: 0 } : y)); return; }   // its text is there already
      setAtt({ bad: x && /pdfpass/.test(String(x.code || x.message)) ? 'pass' : 'read' });
    }
  };
  // what the router says of a question goes with it: its meaning, its parts for the search, whether it is hard or an explanation
  // `cmp`: what «اعرضه كجدول» compares; the router's topic when it names more than one thing
  const wants = (st, text) => ({ cmp: st.cmp || cmpAsk(text) ? (/\s/.test(st.topic || '') ? st.topic : cmpAsk(text) || text) : '', mean: st.mean, parts: st.find, page: st.page, hard: st.hard, study: st.study, check: st.teach });
  // «دوّر عالإنترنت»: the question before the last answer again, from web results
  // «مش موجود بشرح الموقع» never ends there (owner, 2026-12-23): the button stays under it, a picture sent with no words is searched by what was read in it
  const notIn = (m) => (m.chk && m.chk.v === 'none') || /مش (?:موجود|مذكور)[^\n]{0,12} ?بال?شرح|مش (?:موجود|مذكور) بشرح|not in the (?:site'?s? )?notes/i.test(m.a || '');
  const askedAt = (i) => (msgs[i - 1] && msgs[i - 1].me ? msgs[i - 1].t || String((msgs[i] && msgs[i].seen) || '').slice(0, 300) : '');
  const goWeb = (pq, base = []) => { setMsgs((ms) => [...ms, { me: 1, t: t('duck.webGo') + ' · ' + pq }]); ask(pq, base, { mode: 'web' }); };
  const canWeb = (m, i) => m.mode !== 'web' && !m.step && (i === msgs.length - 1 || notIn(m)) && !!askedAt(i);
  const webDose = (m, i) => !!(m.chk && m.chk.dose) && canWeb(m, i);
  const webBtn = (i, cls = '') => (
    <button type="button" className={cls} onClick={() => goWeb(askedAt(i), msgs.slice(0, i - 1))} disabled={busy}><Globe size={14} />{t('duck.webGo')}</button>
  );
  // «فهمت؟»: a right answer ends there; a wrong one gets the same point explained another way (free, once more at most)
  const answerCheck = (i, pick, typed = '') => {
    const m = msgs[i], k = m.ask;
    const marked = msgs.map((x, j) => (j === i ? { ...x, ask: { ...k, pick } } : x));
    const mine = { me: 1, t: typed || `${t('duck.got.mine')} ${k.o[pick]}` };
    if (pick === k.a) { setMsgs(typed ? [...marked, mine, { a: `${t('duck.got.ok')} ${k.why}`, by: 'duck', src: [] }] : marked); return; }
    if (k.again || i !== msgs.length - 1) { setMsgs(typed ? [...marked, mine, { a: `${t('duck.got.no')} ${k.why}`, by: 'duck', src: [] }] : marked); return; }
    setMsgs([...marked, mine]);
    const about = `شرحك الأول: ${String(m.a).slice(0, 900)}\n\nسؤال التأكد: ${k.q}\nالخيارات: ${k.o.join(' / ')}\nاختار: ${k.o[pick]}\nالصح: ${k.o[k.a]} (${k.why})`;
    ask(about, marked, { mode: 'again', ids: (m.src || []).filter((s) => s.k !== 'lib' && s.k !== 'web').map((s) => s.i).slice(0, 4), check: 1 });
  };
  // one letter is enough when a question of Quack's waits for its answer
  const waits = msgs.length && msgs[msgs.length - 1].ask;
  const least = waits && typeof waits.pick !== 'number' ? 1 : 2;
  // «/» lists what Quack can do (lib/duckCommands.js); a tap writes the command, and the student says what about
  const [sel, setSel] = useState(0);
  const [shut, setShut] = useState(false);        // Escape closed the list, until the text changes
  const menu = busy || shut ? [] : matchCommands(q);
  const at = Math.min(sel, menu.length - 1);
  const typing = (v) => { setQ(v); setSel(0); setShut(false); };
  const pickCmd = (x) => { typing(`/${x.name[en ? 'en' : 'ar']} `); if (box.current) box.current.focus(); };
  const cmdNow = readCommand(q);
  // questions answered at night that fit what is being typed: a tap gets the answer at once, free. Enter still sends what was typed
  const [ready, setReady] = useState([]);
  const [first, setFirst] = useState([]);   // three of them for an empty chat
  useEffect(() => { let on = true; const off = whenLanded(() => readyQs().then((l) => { if (!on) return; setReady(l); readyStart(l, from).then((x) => { if (on) setFirst(x); }); })); return () => { on = false; off(); }; }, []);  // eslint-disable-line react-hooks/exhaustive-deps
  const need = useNeedKey(), hasCard = !!need, guest = isGuest();
  const [closed, setClosed] = useState(() => { try { return +localStorage.getItem(NUDGE) || 0; } catch { return 0; } });
  const strip = !!need && msgs.length > 0 && !busy && need.left > 0 && need.left <= NUDGE_AT && closed !== need.at;
  const closeStrip = (e) => { setClosed(need.at); try { localStorage.setItem(NUDGE, need.at); } catch { /* storage blocked: until the page is opened again */ } if (!e.detail && box.current) box.current.focus({ preventScroll: true }); };   // closed by the keyboard: a tap would open the phone's
  // no questions without an account (owner, 2026-12-29)
  const acctBox = () => (
    <div className="pd-dkc-acct">
      <p>{need && need.up ? t('duck.acct.sub').replace('{n}', need.up) : t('duck.acct.free')}</p>
      <div className="pd-dkc-acts">
        <button type="button" className="go" onClick={(e) => signIn(e, 'new')}><UserPlus size={18} aria-hidden="true" />{t('duck.acct.make')}</button>
        <button type="button" onClick={signIn}><LogIn size={18} aria-hidden="true" />{t('duck.acct.have')}</button>
      </div>
    </div>
  );
  // they come after he has landed and move him up: he slides there instead of jumping
  const hiTop = useRef(0);
  useLayoutEffect(() => {
    const el = root.current.querySelector('.pd-dkc-hi');
    if (!el) return;
    const d = hiTop.current - el.offsetTop;
    hiTop.current = el.offsetTop;
    if (d && d !== -el.offsetTop && !calm()) el.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }, [first.length, hasCard]);
  const offers = busy || shut || att || q.startsWith('/') ? [] : matchReady(ready, q);
  // it stands alone, so the conversation does not go with it
  const askReady = (x) => { setMsgs((m) => [...m, { me: 1, t: x }]); sendFx(); typing(''); ask(x, [], { tap: 1 }); };
  // «مش هاد قصدي» under an answer kept for a question of the same meaning: his own words go to the models
  const notThis = (i) => { const pq = msgs[i - 1].t, base = msgs.slice(0, i); setMsgs(base); ask(pq, base.slice(0, -1), { fresh: 1, study: 1 }); };
  // the arrow flies off and the box gives a little; the request does not wait for it
  const sendFx = () => {
    if (calm() || !card.current) return;
    card.current.animate([{ transform: 'none' }, { transform: 'scale(.97,.9)', offset: .35 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
    if (plane.current) plane.current.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-30px)', opacity: 0 }], { duration: 400, easing: 'ease-in' });
  };
  const startDo = (k) => {
    if (k === 'file') { attachBtn(); return; }
    typing(t(`duck.do.${k}T`));
    if (box.current) box.current.focus();
  };
  // the proposal or the research written in this chat: the committee asks about it, not about a chapter (owner, 2026-12-27)
  const ownDoc = () => {
    const x = msgs.findLast((y) => (y.prop && y.prop.st === 'done') || (y.a && y.mode === 'report'));
    if (!x) return null;
    const w = x.prop ? assemble(x.prop) : { title: (String(x.a).match(/^#+\s*(.+)$/m) || [])[1] || '', body: x.a };
    return { k: 'doc', n: String(w.title || 'project').slice(0, 120), pages: [w.body] };
  };
  const ownWork = (tl) => { const w = tl.kind === 'viva' && tl.aud !== 'doc' && ownDoc(); if (w) Object.assign(tl, { own: 1, doc: w.n, topic: w.n, ch: null }); };
  // «اعرضه كجدول» under how two things differ: the table's card, set up with them
  const asTable = async (topic) => {
    const tl = await newTool('table', topic, from, '');
    setMsgs((m) => [...m, { tool: tl }]);
  };
  const submit = () => { if (menu.length) pickCmd(menu[at]); else send(q); };
  const send = async (raw) => {
    const slash = readCommand(raw);
    const wrote = slash ? slash.text : String(raw).trim();
    // «جاوب عالسؤال اللي قبل» after a question that got no answer: that question, with its picture, is asked (lib/duckBack.js)
    const back = !slash && !att && backTo(wrote) ? leftOpen(msgs) : null, pic = back && back.att ? atts.current[back.att.id] : null;
    const again = back && (back.t || pic) && !back.raw && (!back.att || pic) ? back : null;
    const typed = again ? again.t : wrote;
    const a = again ? pic : att && (att.k === 'img' || att.k === 'doc') ? att : null;
    if (busy || (att && att.wait) || (!a && typed.length < least)) return;
    if (slash && slash.cmd.need && !slash.rest && !a) return;
    const text = typed.length >= 2 || !a ? typed : t(a.k === 'img' ? 'duck.att.askPic' : 'duck.att.askDoc');
    const fid = a && a.f ? newId() : '';
    if (fid) { files.current[fid] = [a.f]; atts.current[fid] = a; }
    const had = a ? null : attOf(msgs, atts.current), hits = had ? hitsOf(typed, had.a, words) : [];
    setMsgs((m) => [...m, { me: 1, t: wrote, ...(again && again.t ? { of: again.t } : {}), ...(slash ? { raw: String(raw).trim() } : {}), att: a && !again ? { id: fid, k: a.k, n: a.n, th: a.th, all: a.left ? undefined : a.all } : undefined }]);
    sendFx();
    setQ('');
    setAtt(null);
    wantRef.current = null;
    if (slash) {
      if (slash.cmd.do === 'convert') await startConv(slash.to, a);
      else if (slash.cmd.do === 'review' && (!a || a.k === 'doc')) startReview(typed, a);
      else if (a) await legacy(typed, text, a);
      else await runSteps([{ do: slash.cmd.do }], text, [], had && had.a);
      return;
    }
    // the answer to the small question after an explanation, typed instead of tapped
    const lm = msgs[msgs.length - 1];
    const pk = !a && lm && lm.ask && typeof lm.ask.pick !== 'number' ? pickOf(lm.ask, typed) : -1;
    if (pk >= 0) { answerCheck(msgs.length - 1, pk, typed); return; }
    if (!a && typed.length < 2) { setMsgs((m) => m.slice(0, -1)); setQ(typed); return; }
    // «طب لو وزنه 80؟» under a sum: the same sum with that value
    const sumQ = !a && lm && (lm.calc || (lm.err && lm.opt && lm.opt.mode === 'calcx')) ? calcNext(lm.q, typed) : '';
    if (sumQ) { await ask(sumQ, msgs, { mode: 'calcx', said: typed }); return; }
    // a message that only names a format: converted at once
    const cv = typed.length >= 2 ? convAsk(typed) : null;
    if (cv) { await startConv(cv.to, a); return; }
    // a text pasted with «لخصها»: summed up from itself (owner, 2026-12-24)
    if (!a && briefAsk(typed)) { await ask(text, msgs, { mode: 'brief' }); return; }
    if (!a && pastAsk(typed)) { const x = pastTopic(typed); setMsgs((m) => [...m, { a: t('duck.trust.past'), by: 'duck', src: [], quick: [x ? t('duck.trust.pastGo').replace('{x}', x) : t('duck.trust.pastAny')] }]); return; }
    if (a && a.k === 'doc' && reviewAsk(typed)) { startReview(typed, a); return; }
    // a file with words: only «is it a conversion?» is asked, the rest of the file's requests stay with the keyword rules
    // a picture is read meanwhile, so this costs no time
    if (a && a.k === 'img') { a.seen = seePic(a.img); a.seen.catch(() => {}); }
    if (a && typed.length >= 2) {
      setBusy(true);
      const r = await Promise.race([routeMsg(typed, [], [], { file: kindOf(a.f || { name: a.n }) || a.k }), new Promise((ok) => setTimeout(() => ok(null), 5000))]);
      setBusy(false);
      const s = r && r.steps && r.steps.length === 1 ? r.steps[0] : null;
      if (s && s.do === 'convert') { await startConv(s.to, a); return; }
      if (s && s.do === 'review' && a.k === 'doc') { startReview(typed, a); return; }
    }
    // the smart router reads the message with the conversation (lib/duck.js routeMsg); the keyword rules are its fallback
    if (!a && typed.length >= 2) {
      setBusy(true);
      const cards = cardsOf(msgs);
      // the keyword rules only hint: where they see a tool and the small model a question, the better model decides
      const hint = hintOf(typed);
      const t0 = Date.now(), r = await routeMsg(typed, turnsR(msgs), cards, { how: howRef.current, hint, mem: memOf(msgs), card: had ? undefined : himOf(msgs).card, qs: had ? undefined : saidOf(msgs), old: had ? undefined : oldOf(msgs, 2), att: had ? { n: had.n, k: had.k, head: textOf(had.a).slice(0, 300), hits } : undefined });
      setBusy(false);
      nearRef.current = (r && r.near) || [];
      // which provider read it (owner, 2026-12-26): Cloudflare, Vercel when Cloudflare's day is over, Gemma, or the keyword rules
      const rd = r && r.pv && r.pv.route, by = { vercel: 'Vercel', gemma: 'Gemma', cf: 'Cloudflare' }[rd];
      readRef.current = { [r && r.own ? 'route(key)' : !r ? 'route(كلمات)' : by ? `route(${by})` : 'route']: Date.now() - t0 };
      setTimeout(() => { readRef.current = null; }, 1000);   // a tool or a tap later on is not this message
      // asked before, in these words or others: its answer, with no model
      if (r && r.same) { const s = r.same; setMsgs((m) => [...m, { ...withCard(r), a: s.a, by: s.by, src: s.src || [], ...(s.structures ? { structures: s.structures, ...(s.chem ? { chem: 1 } : {}) } : {}), ...(s.chk ? { chk: s.chk } : {}), ...(s.q ? { same: s.q } : {}) }]); return; }
      if (r && r.how) {
        howRef.current = r.how === 'normal' ? '' : r.how;
        const h = howRef.current;
        setMsgs((m) => { const k = m.length - 1; return m.map((x, j) => (j === k ? { ...x, how: h } : x)); });
      }
      // nothing to answer yet: the duck's own reply to this message, free (owner, 2026-12-22)
      if (r && r.say) { setMsgs((m) => [...m, { ...withCard(r), a: r.say, by: 'duck', src: [], quick: r.quick || [] }]); return; }
      if (r && r.ask) { setMsgs((m) => [...m, { ...withCard(r), clar: { ask: r.ask, opts: r.opts, text } }]); return; }
      // «16 كيلو», the reply to «كم وزنه؟»: the question that waited for it is asked now
      if (r && r.wq) { await ask(r.wq, msgs, { ...wants({}, r.wq), study: 1, card: r.card || 0 }); return; }
      // a plain «answer» goes through the keyword rules, which answer it unless they are sure of a tool or a chapter;
      // «كيف أكتب بحث؟» (a report with no subject) is theirs too
      const s1 = r && r.steps && r.steps.length === 1 ? r.steps[0] : null;
      // about the attachment he sent before: its text goes with this one too, or he is asked for it again
      if (had && r && r.steps && r.steps.some((x) => x.att) && had.gone) { setMsgs((m) => [...m, { a: t('duck.att.again').replace('{n}', had.n), by: 'duck', src: [] }]); return; }
      const about = had && !had.gone && takes(s1 || (r ? { att: false } : null), msgs, hits, text) ? had.a : null;
      if (about && (!s1 || ['answer', 'talk', 'calc', 'ddi'].includes(s1.do))) { await withAtt(text, msgs, about, s1 && s1.do === 'ddi' ? 'ddi' : undefined, { ...wants(s1 || {}, text), more: 1 }); return; }
      // confirmed (`sure: 2`): answered as it is, the keyword rules stay out
      if (s1 && s1.do === 'answer' && r.sure === 2) { await ask(text, msgs, wants(s1, text)); return; }
      // no question in it: answered from the conversation, no search (owner, 2026-12-22)
      if (s1 && s1.do === 'talk') { await ask(text, msgs, { mode: 'talk', mean: s1.mean }); return; }
      const plain = s1 && (['answer', 'chat'].includes(s1.do) || (s1.do === 'report' && !s1.topic));
      if (r && r.steps && !plain) { await runSteps(r.steps, text, cards, had && had.a); return; }
      await legacy(typed, text, a, wants(s1 && s1.do === 'answer' ? s1 : {}, text));
      return;
    }
    await legacy(typed, text, a);
  };
  const toolOff = (k) => setMsgs((m) => [...m, { a: t('duck.toolOff').replace('{n}', COMMANDS.find((x) => x.do === k).name[en ? 'en' : 'ar']), by: 'duck', src: [] }]);
  // a chapter's plan, a list to choose from, or the subjects; false when there is none to show
  const showChap = async (c) => {
    const one = c && c.pick ? await openChap(c.pick) : null;
    if (one) setMsgs((m) => [...m, one]);
    else if (c && c.list) setMsgs((m) => [...m, { pick: c.list.map(placeOf) }]);
    else if (c && c.subjects) setMsgs((m) => [...m, { subj: c.subjects, more: 1 }]);
    else return false;
    return true;
  };
  // the keyword rules (before the router, and still its fallback)
  const legacy = async (typed, text, a, w = wants({}, text)) => {
    // «بروبوزال»: its own card (lib/duckProp.js), before the presentation and the report tools
    if (typed.length >= 2 && propAsk(typed)) { setMsgs((m) => [...m, { prop: newProp(typed) }]); return; }
    // «اعملي برزنتيشن …»: a card to set it up, free (lib/duckDeck.js); a file sent with it is what it is about
    if (typed.length >= 2 && deckAsk(typed)) {
      const dk = newDeck(typed, a && a.k === 'doc' ? a.n : '');
      if (a && a.k === 'doc') deckDocs.current[dk.id] = a;
      setMsgs((m) => [...m, { deck: dk }]);
      return;
    }
    // «دوّر عالنت …»: the answer from web results, its sources linked
    if (!a && typed.length >= 2 && webAsk(typed)) { ask(text, msgs, { mode: 'web' }); return; }
    // Quack's tools (lib/duckTools.js): a card for the ones that make something, a shaped answer for the rest
    const kind = typed.length >= 2 ? toolAsk(typed) : null;
    if (OFF.has(kind)) { toolOff(kind); return; }
    if (kind && !TEXT.has(kind)) {
      const tl = await newTool(kind, typed, from, a && a.k === 'doc' ? a.n : '');
      if (a && a.k === 'doc') deckDocs.current[tl.id] = a;
      else ownWork(tl);
      setMsgs((m) => [...m, { tool: tl }]);
      return;
    }
    // «اعملي بحث عن …» (owner, 2026-12-21: «خلي الطالب يختار شو لغة البحث وهل بده يكون بستايل الموقع، ولا شكل بحث
    // بروفشينال»): a card asks both first, free; «اكتب البحث» sends it (writeReport)
    if (kind === 'report' && paperTopic(typed)) {
      const id = Date.now().toString(36);
      if (a) deckDocs.current['rq' + id] = a;
      setMsgs((m) => [...m, { rq: { id, text, lang: en ? 'en' : 'ar', look: 'site', form: 'formal', size: 'm', att: !!a, info: lastInfo(), des: freshDes('site') } }]);
      return;
    }
    // «CrCl 38، شو الجرعة» with a file is read off the file: only a sum in the question itself is worked out, and the writer sees to it
    if (a) { withAtt(text, msgs, a, kind === 'calc' ? undefined : kind || undefined); return; }
    if (kind === 'calc') { ask(text, msgs, isSum(text) ? { mode: 'calcx' } : { ...w, hard: 1 }); return; }
    if (kind) {
      let more = '';
      let ids; if (kind === 'hot' || kind === 'mnemo') { setBusy(true); try { ({ ids, more } = await hotExtra(text, from)); if (kind === 'mnemo') more = ''; } catch { /* none */ } }
      ask(text + more, msgs, { mode: kind, find: toolTopic(text, kind), ids });
      return;
    }
    // «اشرحلي شابتر …»: the chapter's plan (or a choice) comes from the index, free and at once
    let c = null;
    try { c = await chapterAsk(text, from); } catch { /* no index */ }
    if (await showChap(c)) return;
    ask(text, msgs, w);
  };
  // «خليهم 20 سؤال»، «احذف آخر سلايد» (lib/duckEdit.js): the card changes, and comes down under a line that says what
  // changed, with an undo while it is the last thing in the chat
  const editCard = (id, e) => {
    const ed = newId();
    setMsgs((ms) => {
      const i = ms.findIndex((x) => { const c = cardOf(x); return c && c[1].id === id; });
      const c = i >= 0 ? cardOf(ms[i]) : null;
      // a written research's file may have been changed on its own card since: the edit starts from it
      if (c && c[0] === 'rq') { const w = ms.find((x, k) => k > i && x.file); if (w && c[1].done) c[1] = { ...c[1], look: w.look, des: w.des, info: w.info }; }
      const r = c && applyEdit(c[0], c[1], e);
      if (!r) return [...ms, { ed: { id: ed, no: 1 } }];
      undoRef.current[ed] = { [c[0]]: c[1] };
      const say = { ed: { id: ed, did: r.did, tap: r.tap } };
      // only the look of a written research changed: its file takes it
      const f = r.file ? ms.findIndex((x, k) => k > i && x.file) : -1;
      if (f >= 0) { delete undoRef.current[ed]; return [...ms.map((x, k) => (k === i ? { rq: r.d } : x)).filter((_, k) => k !== f), say, { ...ms[f], ...r.file }]; }
      return [...ms.filter((_, k) => k !== i), say, { [c[0]]: r.d }];
    });
  };
  const undoEdit = (i) => {
    const old = undoRef.current[msgs[i].ed.id];
    if (busy || !old) return;
    setMsgs((ms) => ms.filter((_, k) => k !== i).map((x, k) => (k === i ? old : x)));
  };
  const lastText = (m) => { const x = m.filter((y) => y.me).slice(-2).reverse().find((y) => hasText(y.t)); return x ? x.t : ''; };
  // the router's steps, one after another (owner: «أكتر من أداة ورا بعض»); a lone step keeps the student's own words
  const runSteps = async (steps, text, cards = [], att0 = null) => {
    const one = steps.length === 1;
    // the cards an edit may change, by their ids: a first edit moves its card
    const ids = Object.fromEntries(cards.map((c) => [c.ref, cardOf(msgs[c.i])[1].id]));
    for (const st of steps) {
      const topic = st.topic || '';
      const say = one ? text : topic || text;
      const k = st.do, file = st.att && att0 && att0.k === 'doc' ? att0 : null;   // «اعملي كويز عليه»: the file he sent before
      // the text to sum up is in this message, or in the one before it
      const own = k === 'sum' && !st.att ? (hasText(text) ? text : st.own && lastText(msgs)) : '';
      if (k === 'convert') await startConv(st.to);
      else if (k === 'review') startReview(text, hasText(text) ? { n: '', pages: [text] } : att0 && att0.k === 'doc' ? att0 : null);
      else if (own) await ask(text, msgs, { mode: 'brief', ...(own === text ? {} : { doc: own }) });
      else if (stopped(k, text)) toolOff(k);
      else if (OFF.has(k)) await ask(one ? text : say, msgs, { ...wants(st, one ? text : say), check: 0 });
      else if (st.att && att0 && ['answer', 'talk', 'calc', 'ddi'].includes(k)) await withAtt(say, msgs, att0, k === 'ddi' ? 'ddi' : undefined, { ...wants(st, say), check: 0, more: 1 });
      else if (k === 'edit') editCard(ids[st.card], st);
      else if (k === 'prop') { const c = newProp(text); setMsgs((m) => [...m, { prop: { ...c, topic: topic || c.topic } }]); }
      else if (k === 'deck') { const c = newDeck(text, file ? file.n : ''); if (file) deckDocs.current[c.id] = file; setMsgs((m) => [...m, { deck: { ...c, topic: topic || c.topic } }]); }
      else if (k === 'report') {
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        if (file) deckDocs.current['rq' + id] = file;
        setMsgs((m) => [...m, { rq: { id, text: topic ? (en ? 'Research on ' : 'بحث عن ') + topic : text, lang: en ? 'en' : 'ar', look: 'site', form: 'formal', size: st.size || 'm', att: !!file, info: { ...lastInfo(), ...(st.who ? { who: st.who } : {}), ...(st.num ? { num: st.num } : {}) }, des: freshDes('site') } }]);
      } else if (['exam', 'cards', 'sum', 'table', 'flow', 'poster', 'plan', 'patient', 'viva'].includes(k)) {
        const n = st.n || (one ? askedN(text) : 0);
        const tl = await newTool(k, topic && !(k === 'plan' && one) ? topic + (n ? ` ${n} ${k === 'cards' ? 'cards' : 'questions'}` : '') : text, from, file ? file.n : '');
        if (file) deckDocs.current[tl.id] = file;
        else ownWork(tl);
        setMsgs((m) => [...m, { tool: tl }]);
      } else if (k === 'chapter') {
        let c = null;
        try { c = await chapterAsk(one ? text : topic, from); } catch { /* no index */ }
        if (!(await showChap(c))) await ask(say, msgs);
      } else if (k === 'talk') await ask(say, msgs, { mode: 'talk', mean: st.mean });
      else if (k === 'web') await ask(say, msgs, { mode: 'web', mean: st.mean });
      else if (k === 'calc') await ask(one ? text : say, msgs, isSum(one ? text : say) ? { mode: 'calcx', mean: st.mean } : { ...wants(st, one ? text : say), hard: 1, study: 1 });
      else if (TEXT.has(k)) {
        let more = '';
        let hot; if (k === 'hot') { try { ({ ids: hot, more } = await hotExtra(say, from)); } catch { /* none */ } }
        await ask(say + more, msgs, { mode: k, ids: hot, mean: st.mean, find: topic || toolTopic(say, k) });
      } else await ask(one ? text : say, msgs, one ? wants(st, text) : { ...wants(st, say), check: 0 });
    }
  };
  // a question back from the router: the chosen option runs like a step
  const clarify = async (i, o) => {
    if (busy) return;
    const c = msgs[i] && msgs[i].clar;
    setMsgs((m) => [...m.map((x, j) => (j === i ? { clar: { ...x.clar, chose: o.t } } : x)), { me: 1, t: o.t }]);
    await runSteps([o], c ? c.text : o.topic, cardsOf(msgs));
  };
  // a picture: read it first (/duck/see), then the question goes with its text, or with the picture itself when it has a drawing
  const withAtt = async (text, base, a, mode, more = {}) => {
    if (a.k === 'doc') { const d = docOf(a.pages, more.mean ? `${text} ${more.mean}` : text, a.io, words); await ask(text, base, { doc: d.doc, docName: a.n, docCut: d.cut, mode, ...more }); return; }
    setBusy(true);
    let seen = null;
    const t0 = Date.now();
    try { seen = await (a.seen || (a.seen = seePic(a.img))); } catch (x) {
      a.seen = null;   // the next question reads it again
      setMsgs((m) => [...m, { err: ['limit', 'ownout', 'net', 'slow'].includes(x.code) ? x.code : 'busy', q: text, opt: { img: a.img } }]);
      setBusy(false);
      return;
    }
    a.text = seen.text;
    await ask(text, base, { seen: seen.text, img: seen.fig || !seen.text ? a.img : undefined, mode, ...more, waited: Date.now() - t0 });
  };
  // the chapter chosen from a list, or a subject's chapters
  const choose = async (x) => {
    if (busy) return;
    const y = await openChap(x);
    if (y) setMsgs((m) => [...m, { me: 1, t: `${x.c} · ${subjName(x.s)}` }, y]);
  };
  // a subject of the challenges, or of the Drive slides ({ s })
  const chooseSubj = async (x) => {
    if (busy) return;
    const lib = typeof x === 'object', list = lib ? (await shelf({ s: x.s })).list || [] : (await chapters()).filter((y) => y.s === x);
    if (list.length) setMsgs((m) => [...m, { me: 1, t: lib ? subjName(x.s) : x }, { pick: list.map(placeOf) }]);
  };
  // every subject that has slides, by year
  const allSubj = async () => {
    if (busy) return;
    const subs = (await shelf({})).subs || [];
    if (subs.length) setMsgs((m) => [...m, { me: 1, t: t('duck.moreSubj') }, { subj: subs.map(([s]) => ({ s })) }]);
  };
  const teach = (p, k) => {
    if (busy || !p.steps[k]) return;
    const base = msgs;
    setMsgs((m) => [...m, { me: 1, t: `${t('duck.step')} ${k + 1}/${p.steps.length}: ${p.steps[k].hs.join(' · ')}` }]);
    ask(teachQ(p, k), base, { ids: p.steps[k].ids, mode: 'teach', step: { ...p, k } });
  };
  const quiz = (p, k) => {
    if (busy) return;
    const base = msgs;
    setMsgs((m) => [...m, { me: 1, t: k < 0 ? `${t('duck.quizAll')}: ${p.c}` : `${t('duck.quiz')}: ${p.steps[k].hs.join(' · ')}` }]);
    ask(quizQ(p, k), base, { ids: k < 0 ? spread(p) : p.steps[k].ids, mode: 'quiz', step: { ...p, k, quiz: 1 } });
  };
  // an error is replaced by a new try of the same question
  const writeReport = (i) => {
    const r = msgs[i] && msgs[i].rq;
    if (busy || !r || r.done) return;
    const done = msgs.map((x, k) => (k === i ? { rq: { ...r, done: 1 } } : x));
    setMsgs(done);
    const how = [
      r.lang === 'en' ? 'اكتب البحث كله بالإنجليزي.' : 'اكتب البحث بالعربي، والمصطلحات العلمية وأسماء الأدوية بالإنجليزي.',
      r.form === 'qa'
        ? 'مش بحث رسمي: أول سطر «# » فيه السؤال أو الموضوع زي ما طلبه الطالب، بعده الجواب مرتب بعناوين (##) ونقاط وجدول إذا بيلزم. بدون مقدمة ولا خلاصة ولا مراجع.'
        : `بحث رسمي: أول سطر «# عنوان البحث»، بعده Abstract بفقرة وسطر Keywords، بعدين Introduction والأقسام وConclusion.${r.look === 'pro' ? ' لغة علمية فصحى بدون عامية ولا إيموجي، فقرات كاملة مش بس نقاط.' : ''}`,
    ].join(' ');
    const text = `${r.text}\n\n(${how}${r.note ? ` ${r.note}` : ''})`;
    const base = msgs.slice(0, Math.max(0, i - 1));
    const a = deckDocs.current['rq' + r.id];
    const more = { size: r.size || 'm', plang: r.lang, look: r.look, des: r.des, info: r.info, find: toolTopic(r.text, 'report'), file: { form: r.form, size: r.size || 'm', lang: r.lang, q: String(r.text).slice(0, 300), topic: toolTopic(r.text, 'report') } };
    if (a) withAtt(text, base, a, 'report', more);
    else ask(text, base, { mode: 'report', ...more });
  };
  const retry = (i) => {
    if (busy) return;
    const base = msgs.slice(0, i);
    setMsgs(base);
    const o = msgs[i].opt || {};
    if (o.img && !o.seen) withAtt(msgs[i].q, base.slice(0, -1), { k: 'img', img: o.img });
    else ask(msgs[i].q, base.slice(0, -1), o);
  };
  const fresh = () => { if (!deckRun) { if (!busy) Object.values(atts.current).forEach(stopRead); showChat(null); setSeenN(0); setQ(''); setHist(false); howRef.current = ''; } };
  const open = (c) => { if (deckRun) return; howRef.current = howOf(c.m); showChat(c); setSeenN(c.m.length); setHist(false); };
  const pin = (c) => setChats((list) => list.map((x) => (x.id === c.id ? { ...x, pin: x.pin ? 0 : 1 } : x)));
  const drop = (c) => {
    if (!window.confirm(t('duck.delAsk'))) return;
    if (now && c.id === (away || cur)) stopAsk();
    setChats((list) => list.filter((x) => x.id !== c.id));
    if (c.id === cur) { showChat(null); setSeenN(0); howRef.current = ''; }
  };
  const shown = (() => {
    const f = find.trim().toLowerCase();
    const list = f ? chats.filter((c) => (c.t || '').toLowerCase().includes(f) || c.m.some((x) => String(x.t || x.a || '').toLowerCase().includes(f))) : chats;
    return [...list.filter((c) => c.pin), ...list.filter((c) => !c.pin)];
  })();
  // a library piece opens its file in Drive; a challenge section opens its challenge
  const go = (s) => {
    if (s.k === 'web') { if (/^https?:\/\//.test(s.url || '')) window.open(s.url, '_blank', 'noopener'); return; }
    if (s.k === 'lib') { if (/^https:\/\/(drive|docs)\.google\.com\//.test(s.r || '')) window.open(s.r, '_blank', 'noopener'); return; }
    navigate(s.r);
  };
  const Back = en ? ArrowLeft : ArrowRight;
  // the page before on the site, else the home page; signing in left the chat's own entry behind it (AccountPage.jsx)
  const leave = () => {
    if (hist) { setHist(false); return; }
    const n = loc.state && 'chat' in loc.state ? 2 : 1;
    if (((window.history.state && window.history.state.idx) || 0) >= n) navigate(-n); else navigate('/', { replace: true });
  };
  useBackClose(more, () => setMore(false));
  useBackClose(hist, () => setHist(false));
  useBackClose(!!zoom, () => setZoom(null));
  useBackClose(sheet, () => setSheet(false));
  useBackClose(menu.length > 0, () => setShut(true));
  useEffect(() => {
    if (!more && !hist && !zoom && !sheet) return undefined;
    const esc = (e) => { if (e.key === 'Escape' && !document.querySelector('.pd-mt.open')) { setMore(false); setHist(false); setZoom(null); setSheet(false); } };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [more, hist, zoom, sheet]);
  // the site's own header is hidden here: its buttons are in the ⋯ menu
  const { tw } = useTw(), install = useInstall();
  const links = [
    ['home', Home, t('common.home'), '/'],
    ['challenges', Trophy, t('pd.menu.challenges'), '/challenges'],
    ['fun', Pill, t('common.fun'), '/fun'],
    ['games', Gamepad2, en ? 'Games' : 'الألعاب', '/games'],
    ['drugs', BookOpen, t('pd.drugs.menu'), '/?tab=drugs'],
  ].map(([k, Ico, title, to]) => ({ k, Ico, to, ...tweakCard(tw['menu:' + k], { title }) })).filter((x) => !x.hidden);
  const status = !online ? 'off' : busy ? 'busy' : 'ready';
  // the duck stands on the last answer in words only: glad with a source, unsure without one; still in an old chat
  const isText = (m) => m.a && !m.err && !m.file;
  const lastA = msgs.reduce((at2, m, i) => (isText(m) ? i : at2), -1);
  const moodOf = (m, i) => (m.chk && (m.chk.no || ['none', 'out', 'mineOut'].includes(m.chk.v)) ? 'unsure' : i >= seenN ? 'found' : 'idle');
  const him = himOf(msgs);   // the patient the chat is on
  const cant = busy || !!(att && att.wait) || ((q.trim().length < least || (cmdNow && cmdNow.cmd.need && !cmdNow.rest && !menu.length)) && !(att && att.k));

  return (
    <div className="pd-dkc" ref={root} dir={en ? 'ltr' : 'rtl'}>
      <Helmet><title>{t('duck.title')} | PharmaDuck</title></Helmet>
      <header className="pd-dkc-head" ref={top}>
        <span className="pd-dkc-side">
          <button type="button" onClick={leave} aria-label={t('duck.close')}><Back size={24} /></button>
          <DuckMeter t={t} en={en} busy={busy} onSignIn={signIn} />
        </span>
        <div className="pd-dkc-who">
          <QuackDuck mood="still" size={38} />
          <span><b>{t('duck.title')}</b><small className={status} role="status">{t('duck.status.' + status)}</small></span>
        </div>
        <span className="pd-dkc-side">
          <button type="button" onClick={fresh} disabled={deckRun || !msgs.length} aria-label={t('duck.fresh')} title={t('duck.fresh')}><Plus size={24} /></button>
          <button type="button" onClick={() => { setHist(false); setMore((v) => !v); }} aria-label={t('duck.menu')} title={t('duck.menu')} aria-expanded={more} className={more ? 'on' : ''}><Ellipsis size={24} /></button>
        </span>
        {more && <>
          <div className="pd-dkc-dim" onClick={() => setMore(false)} aria-hidden="true" />
          <div className="pd-dkc-pop" role="group" aria-label={t('duck.menu')}>
            <button type="button" onClick={() => { setMore(false); setHist(true); }}><History size={22} aria-hidden="true" /><span>{t('duck.chats')}</span></button>
            <hr />
            {links.map(({ k, Ico, title, to }) => <button type="button" key={k} onClick={() => { setMore(false); navigate(to); }}><Ico size={22} aria-hidden="true" /><span>{title}</span></button>)}
            {install === 'prompt' && <button type="button" onClick={() => { setMore(false); promptInstall(); }}><Download size={22} aria-hidden="true" /><span>{t('pd.installApp')}</span></button>}
            <button type="button" onClick={() => { setMore(false); window.dispatchEvent(new Event('pd:menu')); }}><Menu size={22} aria-hidden="true" /><span>{t('duck.siteMenu')}</span></button>
          </div>
        </>}
      </header>

      {hist && <div className="pd-dkc-dim" onClick={() => setHist(false)} aria-hidden="true" />}
      {hist && (
        <div className="pd-dkc-hist" role="dialog" aria-label={t('duck.chats')}>
          <div className="pd-dkc-hist-top">
            <b>{t('duck.chats')}</b>
            <button type="button" onClick={() => setHist(false)} aria-label={t('duck.close')}><X size={16} /></button>
          </div>
          {chats.length > 5 && (
            <label className="pd-dkc-find"><Search size={14} aria-hidden="true" />
              <input value={find} onChange={(e) => setFind(e.target.value)} placeholder={t('duck.find')} dir="auto" />
            </label>
          )}
          <DuckKey t={t} manage />
          {!shown.length && <p className="pd-dk-dim">{chats.length ? t('duck.noFind') : t('duck.noChats')}</p>}
          <ul>
            {shown.map((c) => (
              <li key={c.id} className={(c.id === cur ? 'on ' : '') + (c.pin ? 'pin' : '')}>
                <button type="button" className="pd-dkc-hist-go" onClick={() => open(c)} disabled={deckRun}>
                  <span dir="auto">{c.t || t('duck.title')}</span>
                  <small>{c.pin ? <Pin size={11} aria-hidden="true" /> : null}{when(c.at, en)} · {t('duck.msgs').replace('{q}', countQ(c.m.filter((x) => x.me).length, en))}</small>
                </button>
                <button type="button" onClick={() => pin(c)} aria-label={t(c.pin ? 'duck.unpin' : 'duck.pin')} title={t(c.pin ? 'duck.unpin' : 'duck.pin')}>{c.pin ? <PinOff size={15} /> : <Pin size={15} />}</button>
                <button type="button" onClick={() => drop(c)} aria-label={t('duck.del')} title={t('duck.del')}><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pd-dkc-list" aria-live="polite">
        {!msgs.length && (
          <div className="pd-dkc-hi">
            <HomeDuck box={box} />
            <h1>{t(guest ? 'duck.acct.title' : 'duck.hello')}</h1>
            {guest && acctBox()}
            {need && (
              <button type="button" className="pd-dkc-key" onClick={linkKey}>
                <KeyRound size={24} aria-hidden="true" /><span><b>{t('duck.link.title')}</b><small>{t('duck.meter.moreSub')}</small></span>{en ? <ChevronRight size={20} aria-hidden="true" /> : <ChevronLeft size={20} aria-hidden="true" />}
              </button>
            )}
            {!guest && <div className="pd-dkc-do">
              {DO.filter(([k]) => !OFF.has(k === 'file' ? 'sum' : k)).map(([k, Ico]) => <button type="button" key={k} onClick={() => startDo(k)}><Ico size={24} aria-hidden="true" /><span>{t('duck.do.' + k)}</span></button>)}
            </div>}
            {!guest && first.length > 0 && (
              <div className="pd-dk-more"><span className="pd-dk-dim">{t('duck.first')}</span>
                <div className="pd-dkc-chips">{first.map((x) => <button type="button" key={x} onClick={() => askReady(x)} disabled={busy}><span dir="auto">{x}</span></button>)}</div>
              </div>
            )}
          </div>
        )}
        {msgs.map((m, i) => {
          if (m.me) {
            return (
              <div key={i} className={'pd-dkc-me' + (i >= seenN ? ' new' : '')} dir="auto">
                {m.att && m.att.k === 'img' && (m.att.th ? <img src={m.att.th} alt={m.att.n} className="pd-dkc-th" /> : <span className="pd-dkc-file"><ImageIcon size={15} aria-hidden="true" />{m.att.n}</span>)}
                {m.att && m.att.k === 'doc' && <span className="pd-dkc-file"><FileText size={15} aria-hidden="true" /><span dir="auto">{m.att.n}</span>{m.att.all ? <small>{t('duck.att.pages').replace('{all}', m.att.all)}</small> : null}</span>}
                {m.raw || m.t}
              </div>
            );
          }
          if (m.rq) {
            const r = m.rq;
            const setR = (k, v) => setMsgs((ms) => ms.map((x, j) => (j === i ? { rq: { ...r, [k]: v, ...(k === 'look' && v !== r.look ? { des: freshDes(v) } : {}) } } : x)));
            const chips = (k, opts) => (
              <div className="pd-dkd-chips" role="radiogroup">
                {opts.map(([v, txt]) => <button type="button" key={v} role="radio" aria-checked={r[k] === v} className={r[k] === v ? 'on' : ''} disabled={!!r.done} onClick={() => setR(k, v)}>{txt}</button>)}
              </div>
            );
            return (
              <div key={i} className="pd-dkc-duck pd-dkc-rq">
                <p><FileText size={16} aria-hidden="true" /> <b>{t('duck.rq.title')}</b></p>
                {r.done ? <p className="pd-dk-dim">{t('duck.rq.chose').replace('{lang}', t('duck.rq.' + r.lang)).replace('{look}', t('duck.rq.' + r.look)).replace('{form}', t('duck.rq.' + (r.form || 'formal')))} · {t('duck.rq.size_' + (r.size || 'm'))}</p> : (
                  <>
                    <div className="pd-dkd-f"><span>{t('duck.rq.lang')}</span>{chips('lang', [['ar', t('duck.rq.ar')], ['en', t('duck.rq.en')]])}</div>
                    <div className="pd-dkd-f"><span>{t('duck.rq.form')}</span>{chips('form', [['formal', t('duck.rq.formal')], ['qa', t('duck.rq.qa')]])}</div>
                    <div className="pd-dkd-f"><span>{t('duck.rq.size')}</span>{chips('size', ['s', 'm', 'l'].map((x) => [x, t('duck.rq.size_' + x)]))}</div>
                    <div className="pd-dkd-f"><span>{t('duck.rq.look')}</span>{chips('look', [['site', t('duck.rq.site')], ['pro', t('duck.rq.pro')]])}</div>
                    <DesignChips look={r.look} des={r.des} on={(v) => setR('des', v)} t={t} />
                    <InfoFields v={r.info} on={(v) => setR('info', v)} t={t} />
                    <p className="pd-dk-dim">{t(r.form === 'qa' ? 'duck.rq.qaSay' : 'duck.rq.formalSay')} {t(r.look === 'pro' ? 'duck.rq.proSay' : 'duck.rq.siteSay')}</p>
                    <p className="pd-dk-dim">{t('duck.rq.cost')}</p>
                    <div className="pd-dkc-acts"><button type="button" className="go" disabled={busy} onClick={() => writeReport(i)}><Play size={14} />{t('duck.rq.go')}</button></div>
                  </>
                )}
              </div>
            );
          }
          if (m.conv) {
            const c = m.conv;
            return (
              <DuckConvert key={c.id} d={c} files={files.current[c.id]} t={t} onChange={(o) => setMsgs((ms) => ms.map((x) => (x.conv && x.conv.id === c.id ? { conv: { ...x.conv, ...o } } : x)))}
                onAdd={() => { addTo.current = c.id; pick('pics'); }}
                onFile={() => { addTo.current = null; wantRef.current = { to: c.to || c.no }; openAdd(); }} />
            );
          }
          if (m.rev) {
            const id = m.rev.id;
            return (
              <DuckReview key={id} d={m.rev} att={deckDocs.current[id]} t={t} busy={busy} route={from.split('?')[0]} onSignIn={signIn} onAgain={againReview} onOpen={(x) => navigate(x)}
                setBusy={(v) => { setBusy(v); setDeckRun(v); }}
                set={(fn) => setMsgs((ms) => ms.map((x) => (x.rev && x.rev.id === id ? { rev: fn(x.rev) } : x)))} />
            );
          }
          if (m.prop) {
            const id = m.prop.id;
            return (
              <DuckProp key={id} d={m.prop} t={t} en={en} busy={busy} route={from.split('?')[0]} onSignIn={signIn}
                setBusy={(v) => { setBusy(v); setDeckRun(v); }}
                set={(fn) => setMsgs((ms) => ms.map((x) => (x.prop && x.prop.id === id ? { prop: fn(x.prop) } : x)))} />
            );
          }
          if (m.deck) {
            const id = m.deck.id;
            const docFor = (qq) => { const f = deckDocs.current[id]; if (!f) return null; const x = docOf(f.pages, qq, f.io, words); return { doc: x.doc, docName: f.n, docCut: x.cut }; };
            return (
              <DuckDeck key={id} d={m.deck} t={t} en={en} busy={busy} route={from.split('?')[0]} docFor={docFor} onSignIn={signIn} onWeb={goWeb}
                setBusy={(v) => { setBusy(v); setDeckRun(v); }}
                set={(fn) => setMsgs((ms) => ms.map((x) => (x.deck && x.deck.id === id ? { deck: fn(x.deck) } : x)))} />
            );
          }
          if (m.tool) {
            const id = m.tool.id;
            const docFor = (qq) => { const f = deckDocs.current[id] || (m.tool.own ? ownDoc() : null); if (!f) return null; const x = docOf(f.pages, qq, f.io, words); return { doc: x.doc, docName: f.n, docCut: x.cut }; };
            return (
              <DuckTool key={id} d={m.tool} t={t} en={en} busy={busy} route={from.split('?')[0]} docFor={docFor} onSignIn={signIn} onWeb={goWeb}
                onSend={(x) => send(x)} onOpen={(r) => (/^https:/.test(r) ? window.open(r, '_blank', 'noopener') : navigate(r))}
                setBusy={(v) => { setBusy(v); setDeckRun(v); }}
                set={(fn) => setMsgs((ms) => ms.map((x) => (x.tool && x.tool.id === id ? { tool: fn(x.tool) } : x)))} />
            );
          }
          if (m.plan) {
            const p = m.plan;
            return (
              <div key={i} className="pd-dkc-duck pd-dkc-plan">
                <p className="pd-dkc-plan-h"><GraduationCap size={18} aria-hidden="true" /><span><b dir="auto">{p.c}</b><small>{p.at ? `${subjName(p.s)} · ${t('duck.fromSlides')}` : p.s}</small></span></p>
                <p className="pd-dk-dim">{t('duck.planSay').replace('{n}', p.steps.length)}</p>
                <ol>{p.steps.map((x, k) => <li key={k} dir="auto">{x.hs.join(' · ')}</li>)}</ol>
                <div className="pd-dkc-acts">
                  <button type="button" className="go" onClick={() => teach(p, 0)} disabled={busy}><Play size={14} />{t('duck.start')}</button>
                  <button type="button" onClick={() => (p.at ? window.open(p.r, '_blank', 'noopener') : navigate(p.r))}><ExternalLink size={14} />{t(p.at ? 'duck.openSlides' : 'duck.openNotes')}</button>
                </div>
              </div>
            );
          }
          if (m.ed) {
            return (
              <div key={i} className="pd-dkc-duck pd-dkc-ed">
                <p>{m.ed.no ? t('duck.edit.no') : <>
                  <Check size={15} aria-hidden="true" /> <span>{t('duck.edit.did').replace('{x}', m.ed.did.map((k) => t('duck.edit.w_' + k)).join(en ? ', ' : '، '))}{m.ed.tap ? ' ' + t('duck.edit.tap') : ''}</span>
                </>}</p>
                {!m.ed.no && i === msgs.length - 2 && undoRef.current[m.ed.id] && <div className="pd-dkc-acts"><button type="button" onClick={() => undoEdit(i)} disabled={busy}><Undo2 size={14} />{t('duck.edit.undo')}</button></div>}
              </div>
            );
          }
          if (m.clar) {
            return (
              <div key={i} className="pd-dkc-duck pd-dkc-plan">
                <p className="pd-dkc-plan-h"><MessageCircleQuestion size={18} aria-hidden="true" /><span><b dir="auto">{m.clar.ask}</b></span></p>
                <div className="pd-dkc-chips">
                  {m.clar.opts.map((o) => <button type="button" key={o.t} className={m.clar.chose === o.t ? 'on' : ''} onClick={() => clarify(i, o)} disabled={busy || !!m.clar.chose}><span dir="auto">{o.t}</span></button>)}
                </div>
              </div>
            );
          }
          if (Array.isArray(m.pick) || m.subj) {   // an array: answers saved before 2026-12-29 may hold a string here
            return (
              <div key={i} className="pd-dkc-duck pd-dkc-plan">
                <p className="pd-dkc-plan-h"><ListOrdered size={18} aria-hidden="true" /><span><b>{t(m.pick ? 'duck.whichChap' : 'duck.whichSubj')}</b></span></p>
                <div className="pd-dkc-chips">
                  {m.pick ? m.pick.map((x) => <button type="button" key={x.r + x.c + (x.at ? x.at[0][0] : '')} onClick={() => choose(x)} disabled={busy}><span dir="auto">{x.c}</span>{m.pick.some((y) => y.s !== x.s) && <small>{x.at ? subjName(x.s) : x.s}</small>}</button>)
                    : m.subj.map((x, k) => (x.s ? <React.Fragment key={x.s}>{x.s.split(' · ')[0] !== (m.subj[k - 1] || { s: '' }).s.split(' · ')[0] && <b className="pd-dkc-year">{x.s.split(' · ')[0]}</b>}<button type="button" onClick={() => chooseSubj(x)} disabled={busy}><span>{subjName(x.s)}</span></button></React.Fragment>
                      : <button type="button" key={x} onClick={() => chooseSubj(x)} disabled={busy}><span>{x}</span></button>))}
                  {m.more && <button type="button" onClick={allSubj} disabled={busy}><span>{t('duck.moreSubj')}</span></button>}
                </div>
              </div>
            );
          }
          if (m.calc) {
            return (
              <div key={i} className="pd-dkc-duck">
                <CalcCard c={m.calc} q={m.q} t={t} en={en} />
                {i === msgs.length - 1 && !strip && typeof m.left === 'number' && m.left <= 10 && <p className="pd-dk-dim">{t('duck.left').replace('{q}', countQ(m.left, en))}</p>}
              </div>
            );
          }
          if (m.err) {
            return (
              <div key={i} className="pd-dkc-duck pd-dkc-bad">
                {['limit', 'guest', 'ownout', 'day', 'rest', 'closed'].includes(m.err) && <QuackDuck mood="sleep" size={72} />}
                <p>{t('duck.err.' + m.err)}</p>
                {m.err === 'guest' && !currentAccount() && acctBox()}
                {m.err === 'closed' && !currentAccount() && <button type="button" onClick={signIn}><LogIn size={14} />{t('duck.signin')}</button>}
                {(m.err === 'limit' || m.err === 'guest') && <DuckKey t={t} onDone={() => retry(i)} />}
                {!['limit', 'guest', 'day', 'rest', 'closed'].includes(m.err) && <button type="button" onClick={() => retry(i)} disabled={busy}><RotateCcw size={14} />{t('duck.retry')}</button>}
              </div>
            );
          }
          // the research as a file (owner, 2026-12-21: «بعد ما يجهز البحث مش ضروري يكتب الكلام هاد، خليه يبين الزر تبع تحميل
          // الملف وخلص»): its title and the download, no text in the chat
          if (m.file && m.a) {
            return (
              <div key={i} className="pd-dkc-duck pd-dkc-rq">
                <p><FileText size={16} aria-hidden="true" /> <b>{t('duck.rq.ready')}</b></p>
                <DuckPaper m={m} t={t} onChange={(o) => setMsgs((ms) => ms.map((x, j) => (j === i ? { ...x, ...o } : x)))} />
                {i === msgs.length - 1 && !strip && typeof m.left === 'number' && m.left <= 10 && <p className="pd-dk-dim">{t('duck.left').replace('{q}', countQ(m.left, en))}</p>}
              </div>
            );
          }
          return (
            <div key={i} className={'pd-dkc-ans' + (i >= seenN && !m.lv ? ' new' : '')}>
              <TrustChip chk={m.chk} t={t} />
              {m.calcNone && <p className="pd-dk-dim">{t('duck.calc.none')}</p>}
              <div className="pd-dk-txt" dir="auto" dangerouslySetInnerHTML={{ __html: answerHtml(m.a, m.chk, t) }} />
              {i === lastA && <div className="pd-dkc-low"><QuackDuck mood={moodOf(m, i)} size={66} /></div>}
              <TrustKey chk={m.chk} t={t} />
              {/* a dose no source has was left out (the worker's duckDose.js): the way to look for it, right under that line */}
              {webDose(m, i) && <div className="pd-dkc-acts">{webBtn(i, 'go')}</div>}
              {m.cmp && !OFF.has('table') && <div className="pd-dkc-acts"><button type="button" onClick={() => asTable(m.cmp)} disabled={busy}><Table2 size={14} />{t('duck.asTable')}</button></div>}
              {m.same && i === msgs.length - 1 && (
                <div className="pd-dkc-acts"><p className="pd-dk-dim" dir="auto">{t('duck.same').replace('{q}', m.same)}</p><button type="button" onClick={() => notThis(i)} disabled={busy}>{t('duck.notThis')}</button></div>
              )}
              {m.ask && <DuckGot k={m.ask} t={t} en={en} busy={busy} onPick={(x) => answerCheck(i, x)} />}
              {m.quick && m.quick.length > 0 && i === msgs.length - 1 && (
                <div className="pd-dkc-chips">{m.quick.map((x) => <button type="button" key={x} onClick={() => send(x)} disabled={busy}><span dir="auto">{x}</span></button>)}</div>
              )}
              {m.weak && i === msgs.length - 1 && <details className="pd-dkc-weak"><summary>{t('duck.weak')}</summary><DuckKey t={t} /></details>}
              {m.keyOut && <p className="pd-dk-dim">{t('duck.meter.keyOut')} {t('duck.meter.fromSite')}</p>}
              {m.by === 'cf' && <p className="pd-dk-dim">{t('duck.backup')}</p>}
              {m.mode && m.mode !== 'web' && <PaperBtn m={m} q={(msgs[i - 1] && msgs[i - 1].t) || ''} t={t} />}
              {(() => {
                const q = (msgs[i - 1] && msgs[i - 1].me && msgs[i - 1].t) || '', forms = q && m.a && (!m.mode || m.mode === 'web') && !m.step && !m.err ? formsFor({ q, a: m.a, before: (msgs[i - 2] && msgs[i - 2].a) || '', mol: !!(m.structures && m.structures.length) }) : [];
                return <>{forms.length > 0 && <FormCards ids={forms} t={t} />}{m.structures && (!forms.length || m.chem) && <StructureCards m={m} q={q} t={t} onZoom={setZoom} />}</>;
              })()}
              {(() => {
                const { scenes, pics } = mediaOf(m);
                if (!scenes.length && !pics.length) return null;
                return (
                  <div className="pd-dkc-media">
                    {pics.length > 0 && (
                      <div className="pd-dkc-pics">
                        {pics.map((p) => (
                          <button type="button" key={p[0]} onClick={() => setZoom(p)} aria-label={p[1] || p[2]}>
                            <img src={p[0]} alt={p[1] || p[2]} loading="lazy" />
                            <small dir="auto">{p[1] || p[2]}</small>
                          </button>
                        ))}
                      </div>
                    )}
                    {scenes.map((x) => <Scene key={x.sc} x={x} t={t} />)}
                  </div>
                );
              })()}
              {m.step && i === msgs.length - 1 && (
                <div className="pd-dkc-acts">
                  {!m.step.quiz && m.step.k + 1 < m.step.steps.length && <button type="button" className="go" onClick={() => teach(m.step, m.step.k + 1)} disabled={busy}><Play size={14} />{t('duck.next')} ({m.step.k + 2}/{m.step.steps.length})</button>}
                  {m.step.quiz && m.step.k >= 0 && m.step.k + 1 < m.step.steps.length && <button type="button" className="go" onClick={() => teach(m.step, m.step.k + 1)} disabled={busy}><Play size={14} />{t('duck.next')} ({m.step.k + 2}/{m.step.steps.length})</button>}
                  {!m.step.quiz && <button type="button" onClick={() => quiz(m.step, m.step.k)} disabled={busy}><GraduationCap size={14} />{t('duck.quiz')}</button>}
                  {m.step.k + 1 >= m.step.steps.length && !(m.step.quiz && m.step.k < 0) && <button type="button" onClick={() => quiz(m.step, -1)} disabled={busy}><GraduationCap size={14} />{t('duck.quizAll')}</button>}
                </div>
              )}
              {m.step && !m.step.quiz && m.step.k + 1 >= m.step.steps.length && i === msgs.length - 1 && <p className="pd-dk-dim">{t('duck.done')}</p>}
              {i === msgs.length - 1 && !strip && typeof m.left === 'number' && m.left <= 10 && <p className="pd-dk-dim">{t('duck.left').replace('{q}', countQ(m.left, en))}</p>}
              {m.ms && twIsDev() && <p className="pd-dk-dim" dir="ltr">{Object.entries(m.ms).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)}s`).join(' · ')} · {m.by}{m.via ? ` · passages: ${{ vercel: 'Vercel', gemma: 'Gemma', cf: 'Cloudflare' }[m.via] || m.via}` : ''}</p>}
              {usedSrc(m).length > 0 && (
                <div className="pd-dk-src">
                  <span>{t('duck.sources')}</span>
                  {usedSrc(m).map((s) => (
                    <button type="button" key={s.i} onClick={() => go(s)} title={s.k === 'web' ? s.s : s.k === 'lib' ? `${t('duck.slides')} · ${s.s}${s.h ? ' · ' + s.h : ''}` : `${s.s}${s.c ? ' · ' + s.c : ''}`}>
                      <b className="pd-dk-n">{s.n}</b><span dir="auto">{s.k === 'lib' ? s.c : s.h}</span>
                    </button>
                  ))}
                </div>
              )}
              {((m.chk && ['none', 'out', 'mixed', 'mineOut'].includes(m.chk.v)) || notIn(m)) && !webDose(m, i) && canWeb(m, i) && <div className="pd-dkc-acts">{webBtn(i)}</div>}
              {(() => {
                // «أسئلة تانية عن الموضوع»: close ones the worker found, then the prepared ones on the same sections
                if (i !== msgs.length - 1 || m.by === 'duck' || m.talk || (m.mode && m.mode !== 'teach') || busy) return null;
                const near = m.near || [], l = [...near, ...readyOn(ready, usedSrc(m).map((s) => s.i), [m.same, ...near, ...msgs.map((x) => x.t)])].slice(0, 3);
                return l.length > 0 && (
                  <div className="pd-dk-more"><span className="pd-dk-dim">{t('duck.more')}</span>
                    <div className="pd-dkc-chips">{l.map((x) => <button type="button" key={x} onClick={() => askReady(x)}><span dir="auto">{x}</span></button>)}</div>
                  </div>
                );
              })()}
              {m.by !== 'duck' && !m.step && !m.talk && <TrustActs m={m} q={(msgs[i - 1] && msgs[i - 1].t) || ''} t={t} onVer={(r) => setMsgs((ms) => ms.map((x, j) => (j === i ? { ...x, a: r.a || x.a, chk: r.chk || x.chk, src: r.src || x.src } : x)))}>
                {i === msgs.length - 1 && !m.mode && !m.ask && ['quizIt', 'simpler'].filter((k) => k !== 'quizIt' || !OFF.has('exam')).map((k) => <button type="button" key={k} className="next" onClick={() => send(t('duck.' + k))} disabled={busy}>{t('duck.' + k)}</button>)}
              </TrustActs>}
            </div>
          );
        })}
        {busy && !deckRun && (draft ? (
          <div className="pd-dkc-ans" aria-busy="true">
            <div className="pd-dk-trust"><span className="pd-dk-chip">{t('duck.stage.draft')}</span></div>
            <div className="pd-dk-txt" dir="auto" dangerouslySetInnerHTML={{ __html: answerHtml(draft, null, t) }} />
            <div className="pd-dkc-low"><DuckWalk label={t('duck.thinking')} /></div>
          </div>
        ) : <DuckWalk label={t('duck.thinking')} />)}
        {busy && !deckRun && !draft && <DuckWait say={away ? t('duck.stage.away') : stage ? t('duck.stage.' + stage) : t('duck.stage.think')} t={t} />}
        <p className="pd-dk-note">{t('duck.note')}</p>
      </div>

      {/* the box to write in, like Claude's (owner, 2026-12-21: «make the typing bar just like yours»): one rounded card
          with the attachment on top and one row under it: «+» to attach, the text, send (the owner's drawing, 2026-12-22) */}
      {/* folded far from the chat's end: the form keeps its full height, also while the box opens again, so nothing in the chat moves */}
      <Bar n={msgs.length} chat={cur} mine={!!(msgs.length && msgs[msgs.length - 1].me)} busy={busy} draft={draft} idle={!q && !att} strip={strip || him.facts.length > 0} box={box} bar={bar} onSubmit={submit}>{({ mini, focus, setFocus }) => (<>
        {/* under an open list or the folded box it keeps its place unseen, so nothing in the chat moves */}
        {strip && (
          <div className={'pd-dkc-nudge' + (mini || menu.length || offers.length || (cmdNow && !cmdNow.rest) ? ' off' : '')}>
            <button type="button" className="go" onClick={linkKey}><KeyRound size={20} aria-hidden="true" /><span>{t('duck.link.left').replace('{q}', countQ(need.left, en))}</span></button>
            <button type="button" className="x" onClick={closeStrip} aria-label={t('duck.link.close')}><X size={18} aria-hidden="true" /></button>
          </div>
        )}
        {!CARD && !strip && (
          <p className={'pd-dkc-note' + (mini || menu.length || offers.length || (cmdNow && !cmdNow.rest) ? ' off' : '')}>
            {en ? 'Start a ' : 'لكل مريض '}<button type="button" disabled={!msgs.length || !!deckRun} onClick={fresh}>{en ? 'new chat' : 'محادثة جديدة'}</button>{en ? ' for each patient. We\'re working on keeping them all in one.' : '. شغالين عليها عشان يصيروا كلهم بمحادثة وحدة.'}
          </p>
        )}
        {him.facts.length > 0 && <DuckPatient card={him.card} facts={him.facts} en={en} busy={busy} off={!!(mini || menu.length || offers.length || (cmdNow && !cmdNow.rest))} onCard={(c, f) => setMsgs((m) => m.map((x, k) => (k === m.length - 1 ? { ...x, was: patientAt(m, k), card: c, facts: f } : x)))} />}
        <div ref={card} className={'pd-dkc-box' + (busy ? ' busy' : '') + (focus ? ' focus' : '')} onClick={(e) => { if (e.target === e.currentTarget && box.current) box.current.focus(); }}>
          {msgs.length > 0 && !menu.length && !offers.length && !(cmdNow && !cmdNow.rest) && <span className="pd-dkc-peek" aria-hidden="true"><QuackDuck mood="still" size={60} /></span>}
          {menu.length > 0 && (
            <ul className="pd-dkc-cmds" id="pd-dkc-cmds" role="listbox" aria-label={t('duck.cmds')}>
              {menu.map((x, k) => (
                <li key={x.do} id={'pd-dkc-cmd-' + k} role="option" aria-selected={k === at} className={k === at ? 'on' : ''}
                  ref={k === at ? (el) => { if (el) el.scrollIntoView({ block: 'nearest' }); } : undefined}
                  onMouseDown={(e) => e.preventDefault()} onClick={() => pickCmd(x)}>
                  <b><bdi>/{x.name[en ? 'en' : 'ar']}</bdi></b><span>{x.desc[en ? 'en' : 'ar']}</span>
                </li>
              ))}
            </ul>
          )}
          {offers.length > 0 && (
            <ul className="pd-dkc-cmds ready" aria-label={t('duck.ready')}>
              {offers.map((x) => <li key={x}><button type="button" dir="auto" onClick={() => askReady(x)}>{x}</button></li>)}
            </ul>
          )}
          {!menu.length && cmdNow && !cmdNow.rest && (
            <p className="pd-dkc-cmds hint" role="status"><b>{cmdNow.cmd.desc[en ? 'en' : 'ar']}</b><span>{t(['review', 'convert'].includes(cmdNow.cmd.do) ? 'duck.cmdFile' : 'duck.cmdEx')} <bdi>{cmdNow.cmd.ex[en ? 'en' : 'ar']}</bdi></span></p>
          )}
          {att && (
            <div className={'pd-dkc-att' + (att.bad ? ' bad' : '')}>
              {att.wait && <><LoaderCircle size={15} className="pd-dk-spin" aria-hidden="true" /><span>{att.say}</span></>}
              {att.bad && <span>{t('duck.att.bad.' + att.bad)}</span>}
              {att.k === 'img' && <><img src={att.th} alt="" /><span dir="auto">{att.n}</span></>}
              {att.k === 'doc' && <><FileText size={16} aria-hidden="true" /><span><b dir="auto">{att.n}</b><small>{att.left ? t('duck.att.left').replace('{n}', att.left) : t(att.long ? 'duck.att.long' : 'duck.att.pages').replace('{all}', att.all)}</small></span></>}
              {!att.wait && att.k === 'doc' && !busy && <button type="button" className="pd-dkx-cv" onClick={() => send(reviewAsk(q) ? q : t('duck.rev.ask'))}><ClipboardCheck size={14} aria-hidden="true" />{t('duck.rev.btn')}</button>}
              {!att.wait && att.f && <button type="button" className="pd-dkx-cv" onClick={() => { const f = att.f; stopRead(att); setAtt(null); convFile(f, ''); }}><Repeat size={14} aria-hidden="true" />{t('duck.conv.btn')}</button>}
              {!att.wait && <button type="button" onClick={() => { stopRead(att); setAtt(null); }} aria-label={t('duck.att.remove')}><X size={15} /></button>}
            </div>
          )}
          <div className="pd-dkc-row">
            <input ref={pickRef} type="file" accept={ACCEPT} hidden onChange={(e) => { attach(e.target.files && e.target.files[0]); e.target.value = ''; }} />
            <button type="button" className="pd-dkc-add" onClick={attachBtn} aria-haspopup="dialog" disabled={mini || busy || !!(att && att.wait)} aria-label={t('duck.att.add')} title={t('duck.att.add')}><Plus size={20} /></button>
            <div className="pd-dkc-field">
              <textarea ref={box} value={q} maxLength={12000} rows={1} placeholder={att && att.k ? t('duck.att.box') : focus || att ? t('duck.box') : ''} aria-label={t('duck.boxLabel')} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} dir={!q || q === '/' ? (en ? 'ltr' : 'rtl') : 'auto'}
                aria-autocomplete="list" aria-controls={menu.length ? 'pd-dkc-cmds' : undefined} aria-activedescendant={menu.length ? 'pd-dkc-cmd-' + at : undefined}
                onChange={(e) => typing(e.target.value)}
                onPaste={(e) => { const f = Array.from((e.clipboardData && e.clipboardData.files) || []).find(isPic); if (f) { e.preventDefault(); attach(f); } }}
                onKeyDown={(e) => {
                  if (menu.length && !e.nativeEvent.isComposing) {
                    const mv = { ArrowDown: 1, ArrowUp: -1 }[e.key];
                    if (mv) { e.preventDefault(); setSel((at + mv + menu.length) % menu.length); return; }
                    if (e.key === 'Escape') { e.preventDefault(); setShut(true); return; }
                    if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey) { e.preventDefault(); pickCmd(menu[at]); return; }
                  }
                  if (offers.length && e.key === 'Escape') { setShut(true); return; }
                  // a computer sends on Enter (Shift+Enter is a new line); a phone's Enter is a new line and the button sends
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia('(pointer: fine)').matches) { e.preventDefault(); send(q); }
                }} />
              {!q && !focus && !att && <Hints t={t} mini={mini} />}
            </div>
            <button type={mini ? 'button' : 'submit'} className={'pd-dkc-send' + (cant ? '' : ' on')} disabled={cant && !mini} onClick={mini ? toEnd : undefined} aria-label={t(mini ? 'duck.toEnd' : 'duck.ask')}>
              {busy ? <LoaderCircle size={20} className="pd-dk-spin" /> : <ArrowUp size={20} strokeWidth={2.5} className="go" />}
              <ArrowUp ref={plane} size={20} strokeWidth={2.5} className="fly" aria-hidden="true" />
            </button>
          </div>
        </div>
      </>)}</Bar>
      {sheet && <>
        <div className="pd-dkc-dim sh" onClick={() => setSheet(false)} aria-hidden="true" />
        <div className="pd-dkc-sheet" role="dialog" aria-modal="true" tabIndex={-1} ref={sheetAt} aria-label={t('duck.att.title')}>
          <header><b>{t('duck.att.title')}</b><button type="button" onClick={() => setSheet(false)} aria-label={t('duck.close')}><X size={20} aria-hidden="true" /></button></header>
          <div>
            {[['cam', Camera], ['pics', ImageIcon], ['', FileUp]].map(([k, Ico]) => (
              <button type="button" key={k} onClick={() => { setSheet(false); pick(k); }}><span><Ico size={24} aria-hidden="true" /></span>{t('duck.att.' + (k || 'files'))}</button>
            ))}
          </div>
        </div>
      </>}
      {zoom && createPortal(
        <div className="pd-dkc-zoom" role="dialog" aria-label={zoom[1] || zoom[2]} onClick={() => setZoom(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={zoom[0]} alt={zoom[1] || zoom[2]} />
            <figcaption><span dir="auto">{zoom[1]}</span>{zoom[2] && <small dir="ltr">{zoom[2]}</small>}</figcaption>
            <button type="button" onClick={() => setZoom(null)} aria-label={t('duck.close')}><X size={18} /></button>
          </figure>
        </div>,
        document.body,
      )}
    </div>
  );
}
