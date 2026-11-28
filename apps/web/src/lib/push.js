/* Notifications (2026-11-28). The student taps «🔔 فعّل الإشعارات» in the menu; the browser asks for permission and
   gives us a push address, which goes to the worker (workers/transfer, POST /push/subscribe, D1 table push_subs).
   Notifications are only sent when Abdulrahman runs the "Send notification" workflow (.github/workflows/notify.yml).
   public/sw.js shows them and opens the page when tapped.
   iPhone: push only works in the installed app (Add to Home Screen, iOS 16.4+), so Safari tabs get the install hint.
   State: 'no' (browser can't) · 'ios' (install first) · 'off' · 'on' · 'blocked' (permission denied) · 'busy'
   The 🔔 opens a list of everything sent (POST /push/list), for everyone, even without notifications turned on.
   Kept in localStorage for offline; «seen» = the newest id the student has opened the list on (for the unread count). */
import { useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { isIosSafari, isStandalone } from '@/lib/utils';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
const SYNC_KEY = 'pdx_push_sync';   // last time this browser re-sent its address (push services sometimes change it)

let state = 'no';
const listeners = new Set();
const set = (s) => { if (s !== state) { state = s; listeners.forEach((fn) => fn()); } };

const can = () => typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

async function post(path, body) {
  const r = await fetch(URL_BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'net');
  return j;
}

// the worker's key is base64url; the browser wants raw bytes
function keyBytes(b64) {
  const s = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

// a service worker that never activates (blocked, private mode) would hang `ready` forever
const ready = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(new Error('sw')), 8000))]);

export const pushAvailable = !!URL_BASE;   // the 🔔 shows only when the site knows the worker's address

export async function refreshPush() {
  if (!URL_BASE) return set('no');
  if (!can()) return set(isIosSafari() && !isStandalone() ? 'ios' : 'no');
  if (Notification.permission === 'denied') return set('blocked');
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg && await reg.pushManager.getSubscription();
    if (sub && Notification.permission === 'granted') {
      set('on');
      // re-send the address once a day; the worker just updates the row
      let last = 0;
      try { last = +localStorage.getItem(SYNC_KEY) || 0; } catch (e) { /* storage may be blocked */ }
      if (Date.now() - last > 864e5) {
        post('/push/subscribe', { sub: sub.toJSON() }).then(() => { try { localStorage.setItem(SYNC_KEY, String(Date.now())); } catch (e) { /* ignore */ } }).catch(() => {});
      }
    } else set('off');
  } catch (e) { set('off'); }
}

/* must run from a tap: browsers only show the permission question after the user does something */
export async function enablePush() {
  if (state === 'busy') return 'busy';
  set('busy');
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { set(perm === 'denied' ? 'blocked' : 'off'); return perm === 'denied' ? 'blocked' : 'off'; }
    const reg = await ready();
    const { key } = await post('/push/key', {});
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(key) });
    await post('/push/subscribe', { sub: sub.toJSON() });
    try { localStorage.setItem(SYNC_KEY, String(Date.now())); } catch (e) { /* ignore */ }
    set('on');
    return 'on';
  } catch (e) {
    set('off');
    return 'error';
  }
}

export async function disablePush() {
  set('busy');
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg && await reg.pushManager.getSubscription();
    if (sub) {
      post('/push/unsubscribe', { endpoint: sub.endpoint }).catch(() => {});   // the worker also forgets it on the next send
      await sub.unsubscribe();
    }
  } catch (e) { /* already gone */ }
  set('off');
  return 'off';
}

let started = false;
export function usePush() {
  if (!started && typeof window !== 'undefined') {
    started = true;
    refreshPush();
    // coming back to the tab after changing the permission in the browser settings
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshPush(); });
  }
  return useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => state, () => 'no');
}

/* one tap handler for every 🔔 button (menu item and the home page bell): `t` is the page's translate function */
export async function tapPush(t) {
  if (state === 'ios') { toast(t('pd.push.iosSub')); return; }
  if (state === 'blocked') { toast(t('pd.push.blockedToast')); return; }
  if (state === 'on') { await disablePush(); toast(t('pd.push.stopped')); return; }
  const r = await enablePush();
  // 'off' = closed the browser's question without choosing: say nothing
  const msg = { on: 'pd.push.done', blocked: 'pd.push.blockedToast', error: 'pd.push.fail' }[r];
  if (msg) toast(t(msg));
}

/* ---------- the list of sent notifications ---------- */
const NEWS_KEY = 'pdx_push_news', SEEN_KEY = 'pdx_push_seen';
const readLS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
let news = { items: readLS(NEWS_KEY, []), seen: +readLS(SEEN_KEY, 0) || 0 };
const newsListeners = new Set();
const setNews = (n) => { news = n; newsListeners.forEach((fn) => fn()); };
let newsAt = 0;

export async function refreshNews(force) {
  if (!URL_BASE || (!force && Date.now() - newsAt < 60e3)) return;
  newsAt = Date.now();
  try {
    const { items } = await post('/push/list', {});
    if (!Array.isArray(items)) return;
    try { localStorage.setItem(NEWS_KEY, JSON.stringify(items)); } catch (e) { /* ignore */ }
    setNews({ ...news, items });
  } catch (e) { /* offline: keep the saved list */ }
}

export function markNewsSeen() {
  const top = news.items.length ? news.items[0].id : 0;
  if (top <= news.seen) return;
  try { localStorage.setItem(SEEN_KEY, String(top)); } catch (e) { /* ignore */ }
  setNews({ ...news, seen: top });
}

let newsStarted = false;
export function usePushNews() {
  if (!newsStarted && typeof window !== 'undefined') {
    newsStarted = true;
    refreshNews(true);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshNews(); });
    // a notification that arrives while the site is open (sw.js tells the open tabs)
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.type === 'pd-push') refreshNews(true); });
  }
  const snap = useSyncExternalStore((fn) => { newsListeners.add(fn); return () => newsListeners.delete(fn); }, () => news, () => news);
  return { items: snap.items, unread: snap.items.filter((x) => x.id > snap.seen).length, seen: snap.seen };
}

/* the bell and the menu item both open the list; it lives in Header (on every page) and listens for this */
export const openPushPanel = () => window.dispatchEvent(new Event('pd:push-panel'));
