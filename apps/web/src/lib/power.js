import { useEffect } from 'react';

/* Battery saver (2026-11-26).
   1. Game-only mode: every game sets window.pdPause = true while it is open (the plain-JS challenges and
      mini-games, Mega Duck, «أن تكون صيدلياً»). The setter below turns that into the class
      html.pd-game-on and the event "pd:power", so everything around the game stops: CSS animations
      (index.css), the home ducks, the chick, the glass-tab observer.
   2. Low power: the phone asks for less motion, or its battery is at 20% or less and not charging.
      Then html.pd-lowpower stops the endless decorations and the heavy glass blur (index.css), and
      framer-motion skips its movement (MotionConfig in App.jsx). */

const html = () => document.documentElement;
const fire = () => window.dispatchEvent(new Event('pd:power'));
let low = false;
const lowListeners = new Set();

export function initPower() {
  if (typeof window === 'undefined' || window.__pdPower) return;
  window.__pdPower = true;

  let paused = !!window.pdPause;
  try {
    Object.defineProperty(window, 'pdPause', {
      configurable: true,
      get: () => paused,
      set: (v) => {
        v = !!v;
        if (v === paused) return;
        paused = v;
        html().classList.toggle('pd-game-on', v);
        fire();
      },
    });
  } catch (e) { /* a very old browser: the games still set the plain flag */ }
  html().classList.toggle('pd-game-on', paused);

  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let batteryLow = false;
  const apply = () => {
    const v = !!(mq && mq.matches) || batteryLow;
    if (v === low) return;
    low = v;
    html().classList.toggle('pd-lowpower', v);
    lowListeners.forEach((fn) => fn());
    fire();
  };
  if (mq) {
    if (mq.addEventListener) mq.addEventListener('change', apply);
    else if (mq.addListener) mq.addListener(apply);
  }
  // Chrome on Android tells the battery level; iPhone Safari does not (there the motion setting decides)
  if (navigator.getBattery) {
    navigator.getBattery().then((b) => {
      const up = () => { batteryLow = !b.charging && b.level <= 0.2; apply(); };
      b.addEventListener('levelchange', up);
      b.addEventListener('chargingchange', up);
      up();
    }).catch(() => {});
  }
  apply();
}

export const isGameOn = () => typeof window !== 'undefined' && !!window.pdPause;
export const isLowPower = () => low;

export function subscribeLowPower(fn) {
  lowListeners.add(fn);
  return () => lowListeners.delete(fn);
}

/* While the element is on screen its endless CSS animations run; off screen they pause (class pd-off). */
export function pauseOffscreen(els) {
  if (typeof IntersectionObserver !== 'function' || !els.length) return () => {};
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('pd-off', !e.isIntersecting)));
  els.forEach((el) => io.observe(el));
  return () => { io.disconnect(); els.forEach((el) => el.classList.remove('pd-off')); };
}

/* A game page (Mega Duck, «أن تكون صيدلياً»): game-only mode while it is on screen. */
export function useGameMode() {
  useEffect(() => {
    window.pdPause = true;
    return () => { window.pdPause = false; };
  }, []);
}
