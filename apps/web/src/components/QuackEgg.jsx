import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { play } from '@/lib/anim';
import { genderText } from '@/lib/gender';
import { usePush, pushAvailable, openPushPanel } from '@/lib/push';
import { useTw, flagOn } from '@/lib/tweaks';
import { doorNow, duckDoor } from '@/lib/duck';

/* The egg on the home page (owner, 2026-12-31), from his design «بيضة رأس السنة»: it counts down to AT, cracks 10 hours before it, and in
   the last hour somebody looks out. Until it hatches it says a duck's name nowhere.
   At AT it does NOT hatch by itself: it says «لحظات» until one of two things is on:
     Quack is open to students (the switch on /dev/quack, asked every minute here): the button opens /ask-duck. Never while he is hidden (2027-01-01).
     eggwait, a switch of «الأقسام» (DevLayer.jsx SECTIONS). Quack is not ready: «احجز دورك», which is the site's own notifications panel.
   Both can be on before AT; the egg still waits for the time. «egg» hides it. After END this file, .eg-* and the switches can go. */
const AT = Date.parse('2027-01-01T18:00:00+02:00');   // one moment for everyone, whatever the device's time zone
const END = Date.parse('2027-01-04T00:00:00+02:00');
const HOUR = 3600000;
const PEEK = !!(import.meta.env.VITE_TEST_SITE || import.meta.env.DEV);   // the test site: a tap on the egg shows the next stage, then back to now
const STAGES = ['calm', 'crack', 'eyes', 'moment', 'open', 'wait'];

const TEXT = {
  ar: {
    calm: 'في إشي بيتحرّك جوا', crack: '[سمعت|سمعتي] الطقّة؟', eyes: 'في حدا بيطلّع [عليك|عليكِ]', when: 'بتفقس الجمعة الساعة 6 المسا بتوقيت فلسطين',
    clock: ['ساعة', 'دقيقة', 'ثانية'], egg: 'البيضة',
    moment: 'لحظات...', momentSub: 'البيضة قرّبت تفقس، [ارجع|ارجعي] شوفها بعد شوي',
    open: 'أهلاً، أنا كواك', openSub: 'كل عام و[أنت صيدلي جامد|أنتِ صيدلانية جامدة]. [اسألني|اسأليني] عن أي دوا.', openGo: '[اسأل|اسألي] كواك',
    wait: 'كواك لسا بيلبس', waitSub: '[احجز|احجزي] دورك، وبنبعتلك إشعار أول ما يجهز.', waitGo: 'احجز دوري', waitOn: 'دورك محجوز، بيوصلك إشعار أول ما يجهز.',
  },
  en: {
    calm: 'Something is moving in there', crack: 'Did you hear that crack?', eyes: 'Someone is looking at you', when: 'Hatches Friday at 6 PM, Palestine time',
    clock: ['hours', 'minutes', 'seconds'], egg: 'The egg',
    moment: 'Any moment now...', momentSub: 'The egg is about to hatch. Come back in a little while',
    open: "Hi, I'm Quack", openSub: 'Happy New Year, pharmacist. Ask me about any drug.', openGo: 'Ask Quack',
    wait: 'Quack is still getting dressed', waitSub: "Save your place, and we'll notify you the moment it's ready.", waitGo: 'Save my place', waitOn: "Your place is saved. We'll notify you the moment it's ready.",
  },
};

const LID = 'M55 84C58 54 78 18 100 18C122 18 142 54 145 84l-17 6-12-9-13 9-11-8-13 8-11-9Z';
const Cup = () => (
  <g fill="var(--eg-card)" stroke="var(--eg-foot)">
    <path d="M84 163l-6 15h44l-6-15" /><path d="M46 112H154C154 146 134 165 100 165C66 165 46 146 46 112Z" /><rect x="38" y="103" width="124" height="13" rx="6.5" />
  </g>
);
const Whole = ({ crack }) => (
  <g className="eg-egg">
    <path fill="var(--eg-card)" d="M55 84C50 120 72 142 100 142C128 142 150 120 145 84Z" />
    <path fill="var(--eg-tint)" d="M55 84C58 54 78 18 100 18C122 18 142 54 145 84Z" />
    <path strokeWidth="2.6" opacity=".55" d="M76 60C80 48 86 39 92 34" />
    {crack && <path d="M118 36l-9 12 12 8-9 13 13 7-6 8M112 69l-13 4" />}
  </g>
);
const Split = () => (
  <g className="eg-egg fast">
    <path fill="#06281B" stroke="none" d="M57 62H143V98H57Z" />
    <g className="eg-eyes" fill="#fff" stroke="none"><circle cx="90" cy="77" r="4.4" /><circle cx="109" cy="77" r="4.4" /></g>
    <path fill="var(--eg-card)" d="M55 88l13-5 11 9 13-8 11 8 13-9 12 9 17-6C149 122 128 142 100 142C72 142 51 122 55 88Z" />
    <g transform="translate(2 -17) rotate(-5 100 84)"><path fill="var(--eg-tint)" d={LID} /><path d="M118 36l-9 12 12 8-9 13M76 44l8 10-7 9" /></g>
  </g>
);
const Out = ({ party }) => (
  <>
    <g transform="translate(40 26)"><g className="eg-pop">
      <path stroke="var(--eg-foot)" fill="var(--eg-card)" d="M25 31C16 30 9 33 6 38c7 4 15 4 22 3" />
      <path fill="var(--eg-card)" d="M52 50C58 47 60 40 60 34A18 18 0 1 0 27 44C31 49 30 54 28 60C24 78 40 94 64 94C90 94 106 78 108 52C98 60 86 60 76 56C68 53 60 52 52 50Z" />
      <circle cx="38" cy="30" r="2.8" fill="var(--eg-line)" stroke="none" />
      {party
        ? <g stroke="var(--eg-foot)"><path fill="var(--eg-tint)" d="M29 16L47 -15L59 18C50 12 38 11 29 16Z" /><path d="M36 5l16 7M42 -6l10 5" /><circle cx="47" cy="-17" r="4" fill="var(--eg-foot)" /></g>
        : <path fill="var(--eg-tint)" d="M22 20C22 6 32 -6 43 -6C54 -6 64 6 64 20l-7 3-6-5-7 5-6-5-7 5Z" />}
    </g></g>
    <path fill="var(--eg-card)" d="M55 92l13-5 11 9 13-8 11 8 13-9 12 9 17-6C147 122 128 142 100 142C72 142 53 122 55 92Z" />
  </>
);

// the capsules that fall behind the hatched duck: left %, top %, turn
const BITS = [[4, 8, 20], [12, 30, -35], [5, 52, 60], [20, 10, 80], [86, 6, -20], [93, 24, 40], [84, 40, -60], [94, 56, 10], [74, 14, 35], [14, 62, -10], [88, 72, 70], [3, 78, -40], [28, 24, 15], [70, 34, -75]];
const COL = ['var(--eg-foot)', 'var(--eg-tint)', 'var(--eg-line)'];
const Bits = () => (
  <span className="eg-bits" aria-hidden="true">
    {BITS.map(([x, y, r], i) => (
      <i key={x + '-' + y} style={{ left: `${x}%`, top: `${y * 0.62}%`, rotate: `${r}deg`, width: i % 3 ? 8 : 11, height: i % 3 ? 19 : 11, animationDelay: `${i * 45}ms`, background: i % 3 ? `linear-gradient(${COL[i % 3]} 50%, var(--eg-card) 50%)` : COL[(i / 3) % 3] }} />
    ))}
  </span>
);

const two = (n) => String(n).padStart(2, '0');

export default function QuackEgg() {
  const { language, gender } = useLanguage();
  const { tw } = useTw();
  const push = usePush();
  const [now, setNow] = useState(Date.now);
  const [peek, setPeek] = useState(-1);
  const art = useRef(null);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const due = now >= AT && now < END, [door, setDoor] = useState(doorNow);
  useEffect(() => {
    if (!due) return undefined;
    const ask = () => { if (!document.hidden) duckDoor(50000).then(setDoor).catch(() => {}); };
    ask();
    const id = setInterval(ask, 60000);
    document.addEventListener('visibilitychange', ask);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', ask); };
  }, [due]);
  if (now >= END || !flagOn(tw, 'egg', true)) return null;

  const left = Math.max(0, AT - now), sec = Math.ceil(left / 1000);
  const real = left > 10 * HOUR ? 'calm' : left > HOUR ? 'crack' : left > 0 ? 'eyes' : door && door.open && door.to !== 'dev' ? 'open' : flagOn(tw, 'eggwait', false) ? 'wait' : 'moment';
  const st = STAGES[peek] || real, counting = STAGES.indexOf(st) < 3, out = st === 'open' || st === 'wait';
  const x = TEXT[language === 'en' ? 'en' : 'ar'], T = (k) => genderText(x[k], gender);
  const tap = () => {
    play(art.current, [0, -7, 6, -4, 3, 0].map((d) => ({ transform: `rotate(${d}deg)` })), 520);
    if (PEEK) setPeek(st === 'wait' ? -1 : STAGES.indexOf(st) + 1);
  };
  return (
    <section className="pd-egg fd" aria-label={x.egg}>
      {st === 'open' && <Bits />}
      <button type="button" className="eg-art" onClick={tap} aria-label={x.egg}>
        <svg ref={art} key={out ? 'out' : 'in'} viewBox="0 0 200 184" fill="none" stroke="var(--eg-line)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {out ? <Out party={st === 'open'} /> : st === 'calm' || st === 'crack' ? <Whole crack={st === 'crack'} /> : <Split />}
          <Cup />
          {st === 'open' && <g transform="translate(178 160) rotate(152) scale(.5) translate(-100 -51)"><path className="eg-lid" strokeWidth="6" fill="var(--eg-tint)" d={LID} /></g>}
        </svg>
      </button>
      <div className="eg-say">
        <p className="eg-t">{T(st)}</p>
        {counting && (
          <div className="eg-clock" role="timer" dir="ltr">
            {[Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map((n, i) => <span key={x.clock[i]}><b>{two(n)}</b>{x.clock[i]}</span>)}
          </div>
        )}
        <p className="eg-s">{counting ? x.when : st === 'wait' && push === 'on' ? x.waitOn : T(st + 'Sub')}</p>
        {st === 'open' && <Link className="eg-go" to="/ask-duck">{T('openGo')}</Link>}
        {st === 'wait' && pushAvailable && push !== 'on' && <button type="button" className="eg-go" onClick={openPushPanel}>{x.waitGo}</button>}
      </div>
    </section>
  );
}
