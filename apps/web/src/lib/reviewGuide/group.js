/* «مشروع المجموعة» (2026-12-04): the graduation-project helper shared by a group (workers/transfer/src/group.js).
   - One student shares the project from their account and gets a code (and a link); the others join with it.
   - Everyone edits the same project. What belongs to one device (which screen is open) stays out of it (LOCAL).
   - Each save is on top of a version. When two students changed the project at once, the page merges field by field
     against the last version both agreed on (BASE_KEY): what only one side changed is kept, and when both changed the
     same field, the newer save on this device wins. Group rows (members) merge student by student.
   The link to the group (GROUP_KEY) has no "auth"/"token" in its name on purpose: the account's progress carries it,
   so the student's other devices open the same group. */
import { useEffect, useRef, useState } from 'react';
import { currentAccount } from '@/lib/account';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
export const GROUP_KEY = 'pd_rg_group';   // {id, code, ver, members, by, at}
const BASE_KEY = 'pd_rg_gbase';           // the shared project as last agreed with the server (JSON)
export const LOCAL = ['view', 'part', 'step', 'justDone'];
const EVERY = 15000;

export const groupsAvailable = !!URL_BASE;
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const write = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) { /* storage blocked */ } };
export const groupLink = () => read(GROUP_KEY);

async function post(path, body) {
  const me = currentAccount();
  if (!URL_BASE || !me) throw Object.assign(new Error('auth'), { code: 'auth' });
  let r;
  try { r = await fetch(URL_BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, token: me.token }) }); }
  catch (e) { throw Object.assign(new Error('net'), { code: 'net' }); }
  let j = null;
  try { j = await r.json(); } catch (e) { /* not JSON */ }
  if (!r.ok) throw Object.assign(new Error((j && j.error) || 'net'), { code: (j && j.error) || 'net', status: r.status, ver: j && j.ver });
  return j || {};
}

// the part of the page's state that the group shares
export function shared(st) {
  const o = { ...st };
  LOCAL.forEach((k) => { delete o[k]; });
  return o;
}
export const EMPTY_MEMBER = { name: '', step: null, status: 0, role: '' };   // as membersOf() in pages/reviewGuide/home.jsx
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const plain = (x) => x && typeof x === 'object' && !Array.isArray(x);
/* three-way merge: base = last agreed, srv = the group's now, loc = this device's now */
export function merge(base, srv, loc, depth = 0) {
  const out = {};
  const keys = new Set([...Object.keys(srv || {}), ...Object.keys(loc || {})]);
  keys.forEach((k) => {
    const b = base ? base[k] : undefined; const s = srv ? srv[k] : undefined; const l = loc ? loc[k] : undefined;
    let v;
    if (same(l, b)) v = s;                 // only the group changed it (or nobody)
    else if (same(s, b)) v = l;            // only this device changed it
    else if (k === 'members' && Array.isArray(s) && Array.isArray(l)) {
      // a row nobody had before starts as an empty row on both sides, so only what each side typed counts as a change
      const bb = Array.isArray(b) ? b : [];
      v = Array.from({ length: Math.max(s.length, l.length) }, (_, i) => (plain(s[i]) && plain(l[i]) ? merge(bb[i] || EMPTY_MEMBER, s[i], l[i], 2) : (l[i] !== undefined ? l[i] : s[i])));
    } else if (depth < 2 && plain(s) && plain(l)) v = merge(plain(b) ? b : {}, s, l, depth + 1);
    else v = l;                            // both changed the same thing: this device's newer edit
    if (v !== undefined) out[k] = v;
  });
  return out;
}

export async function createGroup(st) {
  const data = shared(st);
  const r = await post('/grp/create', { data: JSON.stringify(data) });
  write(BASE_KEY, JSON.stringify(data));
  write(GROUP_KEY, { id: r.id, code: r.code, ver: r.ver, members: r.members, by: r.by, at: r.at });
  return r;
}
export async function joinGroup(code) {
  const r = await post('/grp/join', { code });
  const data = JSON.parse(r.data);
  write(BASE_KEY, r.data);
  write(GROUP_KEY, { id: r.id, code: r.code, ver: r.ver, members: r.members, by: r.by, at: r.at });
  return { ...r, data };
}
export async function leaveGroup() {
  const g = read(GROUP_KEY);
  write(GROUP_KEY, null); write(BASE_KEY, null);
  if (g) { try { await post('/grp/leave', { id: g.id }); } catch (e) { /* offline: the server keeps the membership */ } }
}
export const inviteUrl = (code) => `${window.location.origin}/grad-project?join=${encodeURIComponent(code)}`;

/* keeps the page's project and the group's the same: looks for changes every 15 s (and when the page comes back),
   and sends this device's changes a moment after they are made */
export function useGroupSync(st, setSt, signedIn) {
  const [g, setG] = useState(() => read(GROUP_KEY));
  const [state, setState] = useState('idle');   // idle | syncing | ok | offline | gone
  const stRef = useRef(st); stRef.current = st;
  const busy = useRef(false);
  const on = !!(g && g.id && signedIn);

  const keep = (patch) => { const n = { ...(read(GROUP_KEY) || {}), ...patch }; write(GROUP_KEY, n); setG(n); };
  const apply = (data) => setSt((o) => { const keepLocal = {}; LOCAL.forEach((k) => { if (o[k] !== undefined) keepLocal[k] = o[k]; }); return { ...data, ...keepLocal }; });

  // one round: fetch, merge, and send what this device has that the group does not
  const round = async () => {
    const link = read(GROUP_KEY);
    if (!link || !link.id || busy.current) return;
    busy.current = true; setState('syncing');
    try {
      for (let tries = 0; tries < 3; tries++) {
        const base = read(BASE_KEY) || {};
        const r = await post('/grp/get', { id: link.id, ver: link.ver });
        const srv = r.data ? JSON.parse(r.data) : base;
        const loc = shared(stRef.current);
        const merged = merge(base, srv, loc);
        if (r.data) write(BASE_KEY, r.data);
        keep({ ver: r.ver, members: r.members, by: r.by, at: r.at, code: r.code });
        link.ver = r.ver;
        if (!same(merged, loc)) apply(merged);
        if (same(merged, srv)) { setState('ok'); return; }
        try {
          const s = await post('/grp/save', { id: link.id, data: JSON.stringify(merged), base: r.ver });
          write(BASE_KEY, JSON.stringify(merged));
          keep({ ver: s.ver, at: s.at, by: (currentAccount() || {}).name || '' });
          setState('ok'); return;
        } catch (e) { if (e.code !== 'newer') throw e; }   // someone saved in between: fetch again and merge
      }
      setState('ok');
    } catch (e) {
      if (e.code === 'member' || e.code === 'gone') { write(GROUP_KEY, null); write(BASE_KEY, null); setG(null); setState('gone'); }
      else setState(e.code === 'auth' ? 'idle' : 'offline');
    } finally { busy.current = false; }
  };
  const roundRef = useRef(round); roundRef.current = round;

  // regularly, and when the student comes back to the page
  useEffect(() => {
    if (!on) return undefined;
    roundRef.current();
    const t = setInterval(() => { if (document.visibilityState === 'visible') roundRef.current(); }, EVERY);
    const vis = () => { if (document.visibilityState === 'visible') roundRef.current(); };
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('online', vis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis); window.removeEventListener('online', vis); };
  }, [on, g && g.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // this device changed the project: send it a moment later
  const sharedNow = on ? JSON.stringify(shared(st)) : '';
  useEffect(() => {
    if (!on) return undefined;
    if (sharedNow === (localStorage.getItem(BASE_KEY) || '')) return undefined;
    const t = setTimeout(() => roundRef.current(), 1200);
    return () => clearTimeout(t);
  }, [sharedNow, on]);

  return {
    group: on ? g : null,
    linked: !!(g && g.id),
    state,
    refresh: () => roundRef.current(),
    linkTo: (link) => setG(link),
    unlink: () => setG(null)
  };
}
