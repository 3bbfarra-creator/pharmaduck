import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/hooks/useLanguage';
import { Words, Fold, ArrowBack, ArrowFwd, DuckSteps } from '@/components/PdUi';
import { useTw, twText, editProps, TwIcon } from '@/lib/tweaks';
import { play, sparks, POP } from '@/lib/anim';
import {
  useDailyIndex, useToday, drugOf, loadDrug, readDaily, answerOf, saveAnswer, savePractice, streakOf, statsOf, addDays, dayDate, daysFrom,
} from '@/lib/dailyDrug';
import './DailyDrugPage.css';

/* «دواء اليوم» (/daily-drug, 2026-12-27): today's card and its question. ?past = the drugs of the days before, ?day=YYYY-MM-DD = one
   of them (its question is training there and never touches the streak). Data and saves: lib/dailyDrug.js. The cards are in Arabic in
   both languages, like the challenges' notes. */
const TX = {
  ar: {
    title: 'دواء اليوم', sub: 'بطاقة وحدة وسؤال واحد كل يوم. دواء جديد بعد نص الليل.', past: 'الأدوية السابقة', back: 'رجوع', backToday: 'دواء اليوم',
    streak: (n) => (n === 1 ? 'يوم واحد' : n === 2 ? 'يومين ورا بعض' : n <= 10 ? `${n} أيام ورا بعض` : `${n} يوم ورا بعض`), noStreak: 'جاوب اليوم وابدأ سلسلتك', streakLabel: 'السلسلة',
    week: 'أيامك', today: 'اليوم', right: 'جواب صح', wrong: 'جواب غلط', missed: 'ما جاوبت', dayN: 'يوم', next: 'لسا ما وصلته',
    brand: 'الاسم التجاري', cls: 'الفئة العلمية', moa: 'كيف بيشتغل', use: 'أهم الاستعمالات', se: 'الأعراض الجانبية المهمة', pearl: 'معلومة البطة', src: 'المصادر', guide: 'شوفه بالدليل',
    ask: 'جاوب سؤال اليوم', askPast: 'حلّ سؤاله للتدريب', q: 'سؤال اليوم', qPast: 'سؤال للتدريب، ما بيأثر على السلسلة', yes: 'صح عليك!', no: 'مش هاد الجواب.', theRight: 'الجواب الصح', yours: 'جوابك', again: 'جرّبه كمان مرة',
    note: 'المعلومات للدراسة بس، وما بتغني عن استشارة الطبيب أو الصيدلي.', loading: 'جاري التحميل', fail: 'ما قدرنا نفتح دواء اليوم. تأكد من النت وجرّب كمان مرة.', retry: 'جرّب كمان مرة',
    best: 'أطول سلسلة', rate: 'نسبة الصح', answered: 'أيام جاوبتها', search: 'دوّر باسم الدواء', all: 'الكل', none: 'ما في دواء سابق بهالاسم أو المجموعة.', empty: 'أول دواء هو دواء اليوم. من بكرا بتلاقي هون الأدوية اللي مرقت.',
  },
  en: {
    title: 'Drug of the day', sub: 'One card and one question a day. A new drug after midnight.', past: 'Past drugs', back: 'Back', backToday: 'Today’s drug',
    streak: (n) => `${n} day${n > 1 ? 's' : ''} in a row`, noStreak: 'Answer today to start a streak', streakLabel: 'Streak',
    week: 'Your days', today: 'Today', right: 'right answer', wrong: 'wrong answer', missed: 'not answered', dayN: 'Day', next: 'not reached yet',
    brand: 'Brand name', cls: 'Class', moa: 'How it works', use: 'Main uses', se: 'Important side effects', pearl: 'The duck’s fact', src: 'Sources', guide: 'See it in the drug guide',
    ask: 'Answer today’s question', askPast: 'Practise its question', q: 'Today’s question', qPast: 'Practice, it does not change your streak', yes: 'Right!', no: 'Not this one.', theRight: 'Right answer', yours: 'Your answer', again: 'Try it again',
    note: 'For study only; it does not replace a doctor or a pharmacist.', loading: 'Loading', fail: 'Could not open today’s drug. Check your connection and try again.', retry: 'Try again',
    best: 'Longest streak', rate: 'Right answers', answered: 'Days answered', search: 'Search by drug name', all: 'All', none: 'No past drug with this name or group.', empty: 'Today’s drug is the first one. From tomorrow the past ones are here.',
  },
};
const LETTERS = ['أ', 'ب', 'ج', 'د'];
const norm = (s) => String(s || '').toLowerCase().replace(/[إأآ]/g, 'ا').replace(/[^a-z0-9ء-ي]+/g, '');
const state = (a) => (a ? (a.ok ? 'ok' : 'no') : 'miss');
const MARK = { ok: '✅', no: '❌' };

export default function DailyDrugPage() {
  const { t, language } = useLanguage();
  const en = language === 'en', L = TX[en ? 'en' : 'ar'];
  const { tw, editing } = useTw();
  const T = (k) => (en ? L[k] : twText(tw, 'daily.' + k, L[k]));
  const ed = (k) => editProps(editing, { kind: 'text', target: 'txt:daily.' + k, label: 'دواء اليوم: ' + TX.ar[k], orig: { title: TX.ar[k] } });
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { x, failed } = useDailyIndex();
  const today = useToday();
  const [save, setSave] = useState(readDaily);
  const asked = params.get('day') || '';
  // only a day that has passed opens from the address; anything else is today
  const past = x && /^\d{4}-\d\d-\d\d$/.test(asked) && asked >= x.start && asked < today ? asked : '';
  const list = params.has('past') && !past;
  useEffect(() => { window.scrollTo(0, 0); }, [past, list, today]);
  const open = (day) => navigate(day === today ? '/daily-drug' : `/daily-drug?day=${day}`);
  const goBack = (to) => { if ((window.history.state?.idx || 0) > 0) navigate(-1); else navigate(to, { replace: true }); };
  const streak = streakOf(save, today);
  const dateText = (k, o = { weekday: 'long', day: 'numeric', month: 'long' }) => dayDate(k).toLocaleDateString(en ? 'en-GB' : 'ar-u-nu-latn', o);

  return (
    <div className="pd pd-page dd">
      <Helmet><title>{`${L.title} | ${t('home.mainTitle')}`}</title></Helmet>
      {(list || past) && <div className="pd-bar"><button type="button" className="pd-back dd-back" onClick={() => goBack(past ? '/daily-drug?past' : '/daily-drug')}><ArrowBack />{L.back}</button></div>}
      <header className="dd-head">
        <h1 className="pd-h1 page" {...(list || past ? {} : ed('title'))}><Words parts={[{ text: list ? T('past') : past ? dateText(past) : T('title') }]} start={0.1} /></h1>
        {!list && !past && <p className="pd-sub" {...ed('sub')}>{T('sub')}</p>}
        {!list && !past && (
          <div className="dd-row">
            <span className={`dd-streak${streak ? '' : ' off'}`}><TwIcon e="🔥" size={18} /><span className="sr-only">{L.streakLabel}: </span>{streak ? L.streak(streak) : L.noStreak}</span>
            <button type="button" className="dd-pastbtn" onClick={() => navigate('/daily-drug?past')} {...ed('past')}><TwIcon e="📚" size={17} />{T('past')}</button>
          </div>
        )}
      </header>
      {failed ? (
        <div className="pd-state"><p>{L.fail}</p><button type="button" className="gp-go" onClick={() => window.location.reload()}>{L.retry}</button></div>
      ) : !x ? <div className="pd-state"><DuckSteps label={L.loading} /></div> : list ? <PastList x={x} today={today} save={save} L={L} en={en} dateText={dateText} open={open} /> : (
        <>
          {!past && <Week today={today} save={save} L={L} dateText={dateText} open={open} />}
          <DayCard key={past || today} x={x} day={past || today} past={!!past} save={save} setSave={setSave} L={L} T={T} ed={ed} en={en} />
        </>
      )}
      <p className="dd-note" {...ed('note')}>{T('note')}</p>
    </div>
  );
}

// the student's own days, seven at a time, counted from 1 (owner, 2026-12-27): a day he missed takes no number
function Week({ today, save, L, dateText, open }) {
  const days = [...Object.keys(save.d).filter((k) => k < today).sort(), today];
  const from = Math.floor((days.length - 1) / 7) * 7;
  return (
    <ol className="dd-week" aria-label={L.week}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const no = from + i + 1, day = days[no - 1], a = day && answerOf(save, day), st = day ? state(a) : 'out', now = day === today;
        const when = !day ? '' : now ? L.today : dateText(day, daysFrom(day, today) < 7 ? { weekday: 'short' } : { day: 'numeric', month: 'numeric' });
        const say = `${L.dayN} ${no}، ${day ? `${now ? L.today : dateText(day)}، ${a ? (a.ok ? L.right : L.wrong) : L.missed}` : L.next}`;
        return (
          <li key={no}>
            <button type="button" className={`dd-day ${st}${now ? ' now' : ''}`} disabled={!day || now} onClick={() => open(day)} aria-label={say} title={say}>
              <span aria-hidden="true">{no}{MARK[st] && <i><TwIcon e={MARK[st]} size={14} /></i>}</span>
              <small aria-hidden="true">{when}</small>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function DayCard({ x, day, past, save, setSave, L, T, ed, en }) {
  const [drug, setDrug] = useState(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const qBox = useRef(null);
  useEffect(() => {
    let alive = true;
    loadDrug(x, day).then((d) => { if (alive) { if (d) setDrug(d); else setFailed(true); } }, () => alive && setFailed(true));
    return () => { alive = false; };
  }, [x, day]);
  if (failed) return <div className="pd-state"><p>{L.fail}</p><button type="button" className="gp-go" onClick={() => window.location.reload()}>{L.retry}</button></div>;
  if (!drug) return <div className="pd-state"><DuckSteps label={L.loading} /></div>;
  const [name, color] = [x.cats[drug.cat][en ? 1 : 0], x.cats[drug.cat][2]];
  const kept = answerOf(save, day);
  const shown = open || (!past && !!kept);
  const ask = () => { setOpen(true); setTimeout(() => qBox.current?.focus({ preventScroll: true }), 60); setTimeout(() => qBox.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 500); };
  return (
    <article className="dd-card" style={{ '--c': color }}>
      <header className="dd-hero">
        <h2 dir="ltr" lang="en">{drug.n}</h2>
        <p className="dd-ar" lang="ar">{drug.ar}</p>
        <div className="dd-tags">
          <span className="dd-cat"><TwIcon e="💊" size={15} />{name}</span>
          {drug.brand.length > 0 && <span className="dd-tag"><small>{L.brand}</small><bdi dir="ltr" lang="en">{drug.brand.join(' · ')}</bdi></span>}
          <span className="dd-tag"><small>{L.cls}</small><bdi dir="ltr" lang="en">{drug.cls}</bdi></span>
        </div>
      </header>
      <div dir="rtl" lang="ar">
        <Part e="⚙️" title={L.moa}><p>{drug.moa}</p></Part>
        <Part e="🎯" title={L.use}><p>{drug.use}</p></Part>
        <Part e="⚠️" title={L.se}><ul>{drug.se.map((s) => <li key={s}>{s}</li>)}</ul></Part>
        <section className="dd-pearl"><h3><TwIcon e="🦆" size={19} />{L.pearl}</h3><p>{drug.pearl}</p></section>
      </div>
      <p className="dd-src"><b>{L.src}:</b>{drug.src.map((s) => <a key={s.u} href={s.u} target="_blank" rel="noopener noreferrer"><TwIcon e="🔗" size={14} /><bdi>{s.t}</bdi></a>)}
        {drug.g && <Link to={`/drugs?q=${encodeURIComponent(drug.g)}`}><TwIcon e="📖" size={14} />{L.guide}</Link>}</p>
      {!shown && <button type="button" className="pd-hub-go dd-ask" onClick={ask} aria-expanded={false} {...ed(past ? 'askPast' : 'ask')}>{T(past ? 'askPast' : 'ask')}</button>}
      <Fold open={shown}><div ref={qBox} tabIndex={-1} className="dd-qbox"><Question drug={drug} day={day} past={past} kept={past ? null : kept} setSave={setSave} L={L} /></div></Fold>
    </article>
  );
}

const Part = ({ e, title, children }) => <section className="dd-part"><h3><TwIcon e={e} size={18} />{title}</h3>{children}</section>;

function Question({ drug, day, past, kept, setSave, L }) {
  const [mine, setMine] = useState(null);   // the training answer of a past day, kept on the page only
  const box = useRef(null);
  const { t, o, a, why } = drug.q;
  // a card corrected after the student answered keeps the result he saw
  const picked = kept ? kept.pick : mine, done = picked != null, ok = kept ? kept.ok : picked === a;
  const pick = (i, el) => {
    if (done) return;
    if (past) { setMine(i); setSave(savePractice(drug.id, i === a)); } else setSave(saveAnswer(day, drug.id, i, i === a));
    if (i === a) { sparks(el, '#FACC15', 90); play(el, [{ transform: 'none' }, { transform: 'scale(1.03)' }, { transform: 'none' }], 420, 0, POP); }
    else play(el, [0, -6, 6, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), 380);
  };
  return (
    <section ref={box} dir="rtl" lang="ar" aria-labelledby="dd-q">
      <small className="dd-qk">{past ? L.qPast : L.q}</small>
      <h3 id="dd-q" className="dd-qt">{t}</h3>
      <div className="dd-opts">
        {o.map((s, i) => {
          const st = !done ? '' : i === a ? ' right' : i === picked ? ' wrong' : ' dim';
          return (
            <button key={s} type="button" className={`dd-opt${st}`} aria-disabled={done || undefined} onClick={(e) => pick(i, e.currentTarget)}>
              <i aria-hidden="true">{st === ' right' ? <TwIcon e="✅" size={20} /> : st === ' wrong' ? <TwIcon e="❌" size={20} /> : LETTERS[i]}</i>
              <span dir="auto">{s}</span>
              {done && (i === a || i === picked) && <small>{i === a ? L.theRight : L.yours}</small>}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {done && <div className={`dd-why ${ok ? 'ok' : 'no'}`}><b>{ok ? L.yes : L.no}</b><p>{why}</p>
          {past && <button type="button" className="dd-link" onClick={() => setMine(null)}><TwIcon e="🔁" size={15} />{L.again}</button>}</div>}
      </div>
    </section>
  );
}

function PastList({ x, today, save, L, en, dateText, open }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const st = statsOf(save), nq = norm(q);
  const rows = Array.from({ length: Math.max(0, daysFrom(x.start, today)) }, (_, i) => { const day = addDays(today, -1 - i); return { day, d: drugOf(x, day) }; });
  const cats = Object.keys(x.cats).filter((c) => rows.some((r) => r.d[3] === c));
  const hits = rows.filter((r) => (!cat || r.d[3] === cat) && (!nq || norm(r.d[1]).includes(nq) || norm(r.d[2]).includes(nq)));
  const far = daysFrom(x.start, today) > 300;
  return (
    <>
      <dl className="dd-stats">
        <div><dt>{L.best}</dt><dd>{st.best}</dd></div>
        <div><dt>{L.rate}</dt><dd>{st.n ? Math.round((st.right / st.n) * 100) + '%' : '–'}</dd></div>
        <div><dt>{L.answered}</dt><dd>{st.n}</dd></div>
      </dl>
      {!rows.length ? <p className="pd-state">{L.empty}</p> : (
        <>
          <div className="pd-sbox dd-search"><div className="pd-sbox-row"><TwIcon e="🔍" size={20} />
            <input type="search" dir="auto" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L.search} aria-label={L.search} /></div></div>
          {cats.length > 1 && (
            <div className="dd-chips">
              {['', ...cats].map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{c ? x.cats[c][en ? 1 : 0] : L.all}</button>)}
            </div>
          )}
          {!hits.length && <p className="pd-state" role="status">{L.none}</p>}
          <ul className="dd-list">
            {hits.map(({ day, d }) => {
              const a = answerOf(save, day), s = state(a);
              return (
                <li key={day}><button type="button" onClick={() => open(day)}>
                  <span className={`dd-mk ${s}`} aria-hidden="true">{MARK[s] ? <TwIcon e={MARK[s]} size={20} /> : <TwIcon e="💊" size={18} />}</span>
                  <span className="dd-ln"><b dir="ltr" lang="en">{d[1]}</b><small>{x.cats[d[3]][en ? 1 : 0]}</small></span>
                  <span className="dd-ld">{dateText(day, far ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' })}<small>{a ? (a.ok ? L.right : L.wrong) : L.missed}</small></span>
                  <ArrowFwd size={16} />
                </button></li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
