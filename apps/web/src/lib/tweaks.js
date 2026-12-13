/* «تعديلات المطورين» (owner, 2026-12-13): a developer changes a card's icon, name or line, or hides it, from the site
   itself (the pencil in «وضع التعديل» on /challenges and /games), with no new build. The worker keeps the changes
   (workers/transfer/src/tweaks.js); every visitor's site reads them on load and keeps a copy (pd_tweaks_cache) so the
   cards look right at once next time and offline. Targets: "ch:<key>" (ChallengesPage items), "game:<key>" (GAMES). */
import { useEffect, useState, useSyncExternalStore } from 'react';
import { currentAccount, useAccount } from '@/lib/account';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
const CACHE = 'pd_tweaks_cache';   // "cache": never packed by «نقل تقدمي»

let tw = (() => { try { return JSON.parse(localStorage.getItem(CACHE) || '{}') || {}; } catch { return {}; } })();
const listeners = new Set();
const keep = (v) => {
  tw = v || {};
  try { localStorage.setItem(CACHE, JSON.stringify(tw)); } catch { /* storage blocked */ }
  listeners.forEach((fn) => fn());
};
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

const post = async (path, body) => {
  if (!URL_BASE) throw new Error('net');
  const r = await fetch(URL_BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || 'net'); e.code = j.error || 'net'; throw e; }
  return j;
};

let loaded = false;
function load() {
  if (loaded || !URL_BASE) return;
  loaded = true;
  post('/tw/all').then((j) => keep(j.tw)).catch(() => { loaded = false; });
}

export function useTweaks() {
  const v = useSyncExternalStore(subscribe, () => tw, () => tw);
  useEffect(load, []);
  return v;
}

// a card with its developer changes: icon/title/sub replaced when set, `hidden` and `tweaked` flags added
export function tweakCard(t, card, fields = { title: 'title', sub: 'sub' }) {
  if (!t) return card;
  const out = { ...card, tweaked: true, hidden: !!t.hidden };
  if (t.icon) out.icon = t.icon;
  for (const [k, f] of Object.entries(fields)) {
    const v = t[k];
    if (v) (Array.isArray(f) ? f : [f]).forEach((x) => { out[x] = v; });
  }
  return out;
}

// is the signed-in account a developer (or the owner)? Asked once per account per browser session
export function useIsDev() {
  const acct = useAccount();
  const tag = acct && acct.token ? String(acct.token).slice(-10) : '';
  const known = () => { try { return !!tag && sessionStorage.getItem('pd_dev_session') === tag; } catch { return false; } };
  const [on, setOn] = useState(known);
  useEffect(() => {
    if (!tag) { setOn(false); return undefined; }
    if (known()) { setOn(true); return undefined; }
    let live = true;
    post('/tw/me', { token: acct.token }).then((j) => {
      try { if (j.dev) sessionStorage.setItem('pd_dev_session', tag); } catch { /* private mode */ }
      if (live) setOn(!!j.dev);
    }).catch(() => {});
    return () => { live = false; };
  }, [tag]); // eslint-disable-line react-hooks/exhaustive-deps
  return on;
}

const token = () => { const a = currentAccount(); return a && a.token; };
export async function setTweak(target, patch) {
  const j = await post('/tw/set', { token: token(), target, ...patch });
  keep(j.tw);
}
export const tweakLog = () => post('/tw/log', { token: token() }).then((j) => j.log || []);
// undo one logged change: put back what the card had before it (nothing before = the card's own values)
export async function undoTweak(entry) {
  const b = entry.what && entry.what.before;
  if (!b) return setTweak(entry.target, { reset: true });
  return setTweak(entry.target, { icon: b.icon || '', title: b.title || '', sub: b.sub || '', hidden: !!b.hidden });
}
