import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useSyncExternalStore } from 'react';

export function cn(...inputs) {
	return twMerge(clsx(inputs));
}

/* Is there really internet?
   navigator.onLine only says the phone is on a network: on Wi-Fi with no internet it still says true.
   So we also ask our own server for a tiny file (/sw.js, which the service worker never answers from
   its cache). Any answer means online; no answer within a few seconds means offline. */

const PROBE_URL = '/sw.js';
const PROBE_TIMEOUT = 8000;
// while offline, look for the internet coming back after 10 s, then 30 s, then every 2 min (each check wakes the
// phone's radio, which costs battery); the phone's own "online" event and opening the app check at once (2026-11-26)
const RECHECK_OFFLINE = [10000, 30000, 120000];
const RECHECK_ONLINE = 45000;    // while online, check now and then

/* test site only (2026-12-17): ?offline=1 shows the offline screens while connected, for checking them on a phone;
   it lasts for the tab (sessionStorage), and ?offline=0 ends it. pharmaduck.com never reads it. */
const FORCE_OFF = (() => {
  if (!import.meta.env.VITE_TEST_SITE || typeof window === 'undefined') return false;
  try {
    const q = new URLSearchParams(window.location.search).get('offline');
    if (q === '1') sessionStorage.setItem('pdx_force_off', '1');
    else if (q === '0') sessionStorage.removeItem('pdx_force_off');
    return sessionStorage.getItem('pdx_force_off') === '1';
  } catch (e) { return false; }
})();

const listeners = new Set();
let online = !FORCE_OFF && (typeof navigator === 'undefined' || navigator.onLine !== false);
let checking = null;
let timer = null;
let offTries = 0;

function set(value) {
  if (value !== online) {
    online = value;
    offTries = 0;
    listeners.forEach((fn) => fn());
  }
  schedule();
}

// never checks while the app is in the background: coming back to it checks at once (visibilitychange below)
function schedule() {
  if (typeof window === 'undefined') return;
  clearTimeout(timer);
  if (document.hidden) return;
  const wait = online ? RECHECK_ONLINE : RECHECK_OFFLINE[Math.min(offTries, RECHECK_OFFLINE.length - 1)];
  if (!online) offTries++;
  timer = setTimeout(checkNow, wait);
}

// something came from the internet just now: a part of a download, or of Quack's answer
let heardAt = 0;
export function heard() {
  heardAt = Date.now();
  if (!online && !FORCE_OFF && navigator.onLine !== false) set(true);
}

export function checkNow() {
  if (typeof window === 'undefined') return Promise.resolve(true);
  if (checking) return checking;
  if (FORCE_OFF || navigator.onLine === false) { set(false); return Promise.resolve(false); }
  // one slow or lost answer is not "no internet": ask twice before showing the offline screen
  checking = probe()
    .then((ok) => (ok ? true : new Promise((r) => setTimeout(r, 1500)).then(probe)))
    // a busy slow line answers the probe late while something else is still arriving (owner's phone, 2027-01-01: «بدون إنترنت» over a working line)
    .then((got) => { const ok = got || Date.now() - heardAt < 40000; checking = null; set(ok); return ok; });
  return checking;
}

function probe() {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const stop = setTimeout(() => ctl && ctl.abort(), PROBE_TIMEOUT);
  return fetch(`${PROBE_URL}?ping=${Date.now()}`, { method: 'HEAD', cache: 'no-store', signal: ctl ? ctl.signal : undefined })
    .then(() => true, () => false)
    .then((ok) => { clearTimeout(stop); return ok; });
}

export const isOnline = () => online;

/* call before anything that needs the internet (opening a PDF): if offline it shows the
   "this file needs internet" window and returns true */
export function needsNetwork() {
  if (online) return false;
  window.dispatchEvent(new Event('pd:needs-net'));
  return true;
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useOnline() {
  return useSyncExternalStore(subscribe, isOnline, () => true);
}

if (typeof window !== 'undefined') {
  window.addEventListener('offline', () => set(false));
  window.addEventListener('online', () => { checkNow(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else { offTries = 0; checkNow(); } });
  checkNow();
}

/* "Install the app" (approved 2026-11-17; since 2026-12-27 an icon in the top bar, components/InstallButton.jsx).
   Android / desktop Chrome: we keep the browser's install event and open its install window from our button.
   iPhone Safari: there is no install event, so the button shows the 3 Add to Home Screen steps instead.
   Hidden when the app is already installed or opened from its icon. */
let deferredInstall = null;
let installMode = 'none';            // 'prompt' | 'ios' | 'none'
const installListeners = new Set();

// the installed app opens full screen since 2026-12-16 (owner: «ما بنقدر نشيل مسافة النوتش ونخلي الموقع شاشة كاملة»),
// so 'fullscreen' counts as installed too, or the install banner would show inside the app
export const isStandalone = () => typeof window !== 'undefined'
  && ((window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches)) || window.navigator.standalone === true);

export function isIosSafari() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const ios = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA|Instagram|FBAN|FBAV/.test(ua);
}

function refreshInstall() {
  let next = 'none';
  if (!isStandalone()) next = deferredInstall ? 'prompt' : (isIosSafari() ? 'ios' : 'none');
  if (next !== installMode) { installMode = next; installListeners.forEach((fn) => fn()); }
}

export function useInstall() {
  return useSyncExternalStore((fn) => { installListeners.add(fn); return () => installListeners.delete(fn); }, () => installMode, () => 'none');
}

/* opens Chrome's install window; if the visitor says no, the button goes until the browser offers it again */
export async function promptInstall() {
  const e = deferredInstall;
  if (!e) return false;
  deferredInstall = null;
  let accepted = false;
  try { e.prompt(); const choice = await e.userChoice; accepted = !!choice && choice.outcome === 'accepted'; } catch (err) { /* prompt can only be used once */ }
  refreshInstall();
  return accepted;
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; refreshInstall(); });
  window.addEventListener('appinstalled', () => { deferredInstall = null; refreshInstall(); });
  refreshInstall();
}
