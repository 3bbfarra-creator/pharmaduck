/* «وضع التعديل» (owner, 2026-12-13): developers change the site from the site itself, with no new build (server:
   workers/transfer/src/tweaks.js). Every visitor's site reads the published changes on load and keeps a copy
   (pd_tweaks_cache, so the page looks right at once and offline). A developer's site also gets the drafts and shows
   them on top («تجربة قبل النشر»); the owner publishes them from the dock (components/DevLayer.jsx).
   Targets used by the site:
     ch:<key> game:<key>           challenge / game cards          menu:<key> nav:<key>   side menu / bottom bar
     home:<key>                    the chips on the home page      part:<page>.<key>      a part card inside a challenge
     txt:<contentKey>              a text (EditableText)           ord:<list> grp:ch      a list's order / challenge years
     q:<hash>                      a corrected question or line    banner:main            the announcement bar
     flag:<name>                   a whole section on or off */
import React, { useEffect, useSyncExternalStore } from 'react';
import { currentAccount, useAccount } from '@/lib/account';
import { lineIcon } from '@/lib/lineIcons.js';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
const CACHE = 'pd_tweaks_cache';   // "cache": never packed by «نقل تقدمي»

const readJ = (k, f) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || f; } catch { return f; } };
const ssGet = (k) => { try { return sessionStorage.getItem(k) === '1'; } catch { return false; } };
const ssSet = (k, on) => { try { if (on) sessionStorage.setItem(k, '1'); else sessionStorage.removeItem(k); } catch { /* private mode */ } };
// «وضع التعديل» and «بشوف الموقع متل الطلاب» last for the browser session (keys with "session": never packed)
let S = { live: readJ(CACHE, {}), draft: {}, dev: false, admin: false, editing: ssGet('pd_tw_edit_session'), preview: !ssGet('pd_tw_nopreview_session') };
let view = S.live;
const listeners = new Set();
const merge = () => {
  if (!S.dev || !S.preview) return S.live;
  const v = { ...S.live };
  for (const [k, d] of Object.entries(S.draft || {})) { if (d.gone) delete v[k]; else v[k] = d; }
  return v;
};
const set = (p) => {
  S = { ...S, ...p };
  view = merge();
  if (p.live) { try { localStorage.setItem(CACHE, JSON.stringify(S.live)); } catch { /* storage blocked */ } }
  listeners.forEach((fn) => fn());
};
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const onTweaks = subscribe;   // outside React: called after every change of what this visitor sees

const post = async (path, body) => {
  if (!URL_BASE) { const e = new Error('net'); e.code = 'net'; throw e; }
  const r = await fetch(URL_BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || 'net'); e.code = j.error || 'net'; throw e; }
  return j;
};
export const twPost = (path, body) => post(path, { token: token(), ...(body || {}) });
const token = () => { const a = currentAccount(); return (a && a.token) || ''; };

let loadedFor = null;
export function loadTweaks(force) {
  const tk = token();
  if (!URL_BASE || (!force && loadedFor === tk)) return;
  loadedFor = tk;
  post('/tw/all', tk ? { token: tk } : {}).then((j) => {
    const dev = !!j.draft;
    set({ live: j.tw || {}, draft: j.draft || {}, dev, admin: !!j.admin, editing: dev && S.editing });
  }).catch(() => { loadedFor = null; });
}

/* the whole state: tw = what this visitor sees (published, plus drafts for a developer), editing = «وضع التعديل» on */
export function useTw() {
  const acct = useAccount();
  useEffect(() => { loadTweaks(); }, [acct && acct.token]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = useSyncExternalStore(subscribe, () => S, () => S);
  return { tw: view, editing: s.dev && s.editing, dev: s.dev, admin: s.admin, draft: s.draft, live: s.live, preview: s.preview };
}
export const useTweaks = () => useTw().tw;
export const twNow = () => view;   // outside React (plain-JS pages)
export const useIsDev = () => useTw().dev;
export const twIsAdmin = () => !!S.admin;   // outside React: this account is the site's owner (the server said so in /tw/all)
// Quack's tools (/dev/quack): every developer on the test site, the owner alone on pharmaduck.com (owner, 2026-12-23); the worker checks the same (DUCK_TOOLS)
export const seesDuckTools = (st) => !!(st.admin || (st.dev && (import.meta.env.VITE_TEST_SITE || import.meta.env.DEV)));
export const twIsDev = () => !!(S.dev || S.admin);   // outside React: a developer's (or the owner's) account
export const setEditing = (on) => { ssSet('pd_tw_edit_session', on); set({ editing: !!on }); };
export const setPreview = (on) => { ssSet('pd_tw_nopreview_session', !on); set({ preview: !!on }); };

// a card with its changes: icon/title/sub replaced when set; `hidden` and `tweaked` added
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
// a list in the order a developer chose (ord:<list>); keys not in that order keep their place after it
export function orderList(tw, list, items, keyOf = (x) => x.k) {
  const ord = tw['ord:' + list] && Array.isArray(tw['ord:' + list].data) ? tw['ord:' + list].data : null;
  if (!ord) return items;
  const pos = (it) => { const i = ord.indexOf(keyOf(it)); return i < 0 ? ord.length + items.indexOf(it) : i; };
  return items.slice().sort((a, b) => pos(a) - pos(b));
}
// a page text a developer rewrote (txt:<key>), else the site's own
export const twText = (tw, key, dflt) => { const x = tw['txt:' + key]; return x && x.title && !x.gone ? x.title : dflt; };
// the build's own value of each section switch (App.jsx fills it: SHOW_HOSP …), used when no developer changed it
export const SECTION_DEFAULTS = {};
// a section switch (flag:<name>): the developers' choice, else the site's own default
export const flagOn = (tw, name, dflt) => { const f = tw['flag:' + name]; return f && f.data && typeof f.data.on === 'boolean' ? f.data.on : !!dflt; };

/* the icon a developer chose, drawn from the site's line set (the site's own constant drawings, never user text) */
export function TwIcon({ e, size = 20, fallback = null }) {
  const svg = e ? lineIcon(e) : '';
  if (!svg) return fallback;
  return React.createElement('span', { className: 'pd-tw-ico', style: { width: size, height: size }, 'aria-hidden': 'true', dangerouslySetInnerHTML: { __html: svg } });
}

/* opening the editor: any part of the site calls twEdit({target, kind, orig, ...}); DevLayer shows the sheet */
export const twEdit = (spec) => { try { window.dispatchEvent(new CustomEvent('pd:tw-edit', { detail: spec })); } catch { /* old browser */ } };
// spread on an element: in «وضع التعديل» a tap opens its editor instead of doing what it normally does
export const editProps = (editing, spec) => (editing ? {
  'data-tw-ed': '',
  onClickCapture: (e) => { e.preventDefault(); e.stopPropagation(); twEdit(typeof spec === 'function' ? spec() : spec); },
} : {});

export async function setTweak(target, patch) {
  const j = await post('/tw/set', { token: token(), target, ...patch });
  set({ draft: j.draft || {} });
}
export async function discardTweaks(target) {
  const j = await post('/tw/discard', { token: token(), target });
  set({ draft: j.draft || {} });
}
export async function publishTweaks() {
  const j = await post('/tw/publish', { token: token() });
  set({ live: j.tw || {}, draft: {} });
  return j.n || 0;
}
export const tweakLog = () => post('/tw/log', { token: token() }).then((j) => j.log || []);
// undo one logged change: put back what was there before (nothing before = the site's own), as a new draft
export async function undoTweak(entry) {
  const b = entry.what && entry.what.before;
  if (!b || b.gone) return setTweak(entry.target, { reset: true });
  return setTweak(entry.target, { icon: b.icon || '', title: b.title || '', sub: b.sub || '', hidden: !!b.hidden, data: b.data == null ? null : b.data });
}

// a short, stable id for a question or a line: its original text (q:<hash>)
export function textId(s) {
  let h = 2166136261;
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
