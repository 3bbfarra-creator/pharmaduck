import React, { useEffect, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { play } from '@/lib/anim';
import { genderText } from '@/lib/gender';
import { isLowPower, subscribeLowPower } from '@/lib/power';
import { useTw, flagOn } from '@/lib/tweaks';

/* New Year 2027 (owner, 2026-12-30, he picked «الاحتفالي»): a party hat on the site's bird and on Quack, capsules hung under the home
   tabs with 2027 on them, and capsule confetti once per device. It comes and goes by itself between FROM and TO (Palestine time);
   «رأس السنة» in «الأقسام» switches it off sooner. html[data-ny] shows it, the styles are .ny-* in index.css.
   It moves no layout and takes no tap. After TO this file, .ny-*, BIRD_HAT, DUCK_HAT and <NewYearLine> can all go. */
const FROM = import.meta.env.VITE_TEST_SITE || import.meta.env.DEV ? 0 : Date.parse('2026-12-31T18:00:00+02:00');   // the test site shows it at once
const TO = Date.parse('2027-01-04T00:00:00+02:00');
const SEEN = 'pd_ny27';
const inTime = () => { const n = Date.now(); return n >= FROM && n < TO; };

const CS = ['var(--ny-a)', 'var(--ny-b)', 'var(--ny-c)'];
const Cap = ({ c }) => (
  <svg viewBox="0 0 12 28" fill="none" stroke="var(--ny-line)" strokeWidth="1.6">
    <path d="M6 0v4" /><rect x="1" y="4" width="10" height="23" rx="5" fill="var(--ny-card)" />
    <path d="M1 15.5V9a5 5 0 0 1 10 0v6.5Z" fill={c} />
  </svg>
);
const Digit = ({ c, d }) => (
  <svg viewBox="0 0 26 44" fill="none" stroke="var(--ny-line)" strokeWidth="1.8">
    <path d="M13 0v5" /><rect x="1" y="5" width="24" height="38" rx="12" fill="var(--ny-card)" />
    <path d="M1 17a12 12 0 0 1 24 0Z" fill={c} /><text x="13" y="35.5" stroke="none">{d}</text>
  </svg>
);
const drop = (t) => ({ left: `${t * 100}%`, top: 2 + 48 * t * (1 - t) });   // where the string (Q50 26) is at t

// the string under the home tabs: three lengths on a phone, five on a computer
export const NewYearLine = () => (
  <span className="ny-line" aria-hidden="true">
    {[0, 1, 2, 3, 4].map((s) => (
      <span key={s} className="ny-sw">
        <svg viewBox="0 0 100 26" preserveAspectRatio="none"><path d="M0 2Q50 26 100 2" /></svg>
        {s === 2
          ? [0.13, 0.38, 0.62, 0.87].map((t, i) => <span key={t} className="ny-cap dg" style={{ ...drop(t), '--i': i + 5 }}><Digit c={CS[i % 3]} d={'2027'[i]} /></span>)
          : [0.2, 0.5, 0.8].map((t, i) => <span key={t} className="ny-cap" style={{ ...drop(t), '--i': s * 3 + i }}><Cap c={CS[i]} /></span>)}
      </span>
    ))}
  </span>
);

function confetti(text) {
  const box = document.createElement('div'), H = window.innerHeight + 80, n = window.innerWidth < 640 ? 34 : 56, R = Math.random;
  box.className = 'ny-conf'; box.setAttribute('aria-hidden', 'true');
  document.body.appendChild(box);
  for (let k = 0; k < n; k += 1) {
    const i = document.createElement('i'), c = CS[k % 3], pill = k % 4 !== 3, w = 9 + R() * 4, dx = (R() - 0.5) * 130, r = R() * 360, spin = (R() < 0.5 ? -1 : 1) * (240 + R() * 420);
    i.style.cssText = `left:${((k + R()) / n) * 100}%;width:${w}px;height:${pill ? w * 2.2 : w}px;background:${pill ? `linear-gradient(${c} 50%,var(--ny-card) 50%)` : c}`;
    box.appendChild(i);
    const at = (f, x) => ({ transform: `translate3d(${x}px,${H * f - 40}px,0) rotate(${r + spin * f}deg)`, opacity: 1, offset: f });
    play(i, [at(0, 0), at(0.35, dx), at(0.7, -dx / 2), at(1, dx * 0.6)], 2600 + R() * 1700, R() * 900, 'linear');
  }
  const hi = document.createElement('div');
  hi.className = 'ny-hi'; hi.setAttribute('role', 'status'); hi.textContent = text;
  document.body.appendChild(hi);
  const up = { transform: 'translate(-50%,0)', opacity: 1 };
  play(hi, [{ transform: 'translate(-50%,-26px)', opacity: 0 }, { ...up, offset: 0.09 }, { ...up, offset: 0.9 }, { transform: 'translate(-50%,-14px)', opacity: 0 }], 4600, 250);
  setTimeout(() => { box.remove(); hi.remove(); }, 5400);
}

export default function NewYear() {
  const { pathname } = useLocation();
  const { language, gender } = useLanguage();
  const { tw } = useTw();
  const calm = useSyncExternalStore(subscribeLowPower, isLowPower);
  const [time, setTime] = React.useState(inTime);
  useEffect(() => { const id = setInterval(() => setTime(inTime()), 30000); return () => clearInterval(id); }, []);   // a page left open over FROM or TO
  const on = time && flagOn(tw, 'ny', true), home = pathname === '/';
  useEffect(() => {
    document.documentElement.toggleAttribute('data-ny', on);
    return () => document.documentElement.removeAttribute('data-ny');
  }, [on]);
  useEffect(() => {
    if (!on || !home || calm) return undefined;
    try { if (localStorage.getItem(SEEN)) return undefined; } catch { return undefined; }
    // after the start screen, and only while the page is looked at
    const id = setInterval(() => {
      if (window.pdSplashOn || document.hidden) return;
      clearInterval(id);
      try { localStorage.setItem(SEEN, '1'); } catch { /* storage may be blocked */ }
      confetti(language === 'en' ? 'Happy New Year, pharmacist' : genderText('كل عام و[أنت صيدلي جامد|أنتِ صيدلانية جامدة]', gender));
    }, 900);
    return () => clearInterval(id);
  }, [on, home, calm, language, gender]);
  return null;
}
