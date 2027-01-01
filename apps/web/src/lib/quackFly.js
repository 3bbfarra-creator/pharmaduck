import { useSyncExternalStore } from 'react';
import { isLowPower } from '@/lib/power';

/* What Quack's opening (components/QuackStage.jsx) shares with the button that starts it and with his page: the page's code,
   the icon he flies from, and the work that waits until he has landed. */

// the page's code: { Page } once it is here, { bad } when it could not be fetched
let S = {}, p = null;
const subs = new Set();
const put = (o) => { S = o; subs.forEach((f) => f()); };
export function loadQuack() {
  if (!p) {
    if (S.bad) put({});
    p = import('@/pages/DuckChatPage.jsx').then((m) => put({ Page: m.default }), () => { p = null; put({ bad: true }); });
  }
  return p;
}
const sub = (f) => { subs.add(f); return () => subs.delete(f); };
export const useQuackPage = () => useSyncExternalStore(sub, () => S);

// the pages without his icon (not on /ecg: it covered the strip's buttons, owner, 2026-12-23)
export const noIcon = (path) => /^\/(dev|admin|account|fun|c\/|ge-demo|ask-duck|ecg)/.test(path);

// the icon pressed, from the press until he has landed (or gone back)
let icon = null;
const wait = new Set();
export const flyFrom = (el) => { icon = isLowPower() ? null : el; };   // «تقليل الحركة», or a battery that is nearly empty
export const flyIcon = () => icon;
export function landed() {
  icon = null;
  const l = [...wait];
  wait.clear();
  if (l.length) setTimeout(() => l.forEach((f) => f()), 0);
}
// heavy work of his page (chats, the index, requests): now, or once he has landed. Gives back a way to call it off
export function whenLanded(f) {
  if (!icon) { f(); return () => {}; }
  wait.add(f);
  return () => wait.delete(f);
}
// what scrolls: during the motion his page scrolls inside the stage, the window still belongs to the page under it
export const scroller = () => document.querySelector('.pd-qs.fly .sc') || document.scrollingElement;
