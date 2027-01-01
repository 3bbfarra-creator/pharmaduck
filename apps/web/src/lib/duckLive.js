import { useSyncExternalStore } from 'react';
import { flyIcon, whenLanded } from '@/lib/quackFly';

/* Chats (owner, 2026-12-20: «بدء شات جديد، هستوري للشاتات القديمة»): every chat is kept in pd_duck_chats
   [{ id, t: its first question, at, pin, m: messages }], newest first, so «محادثة جديدة» starts a new one and «المحادثات»
   opens an old one. It syncs with «حسابي» like every pd_* key (progressTransfer), so it is kept small: at most MAX_CHATS
   (pinned ones always stay) and under MAX_BYTES. The single chat of the first version (pd_duck_chat) becomes the first one. */
const KEY = 'pd_duck_chats';
const OLD = 'pd_duck_chat';
const KEEP = 40;
const MAX_CHATS = 30;
const MAX_BYTES = 600000;
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const titleOf = (m) => { const f = m.find((x) => x.me); return f ? String(f.t || (f.att && f.att.n) || '').replace(/\s+/g, ' ').slice(0, 70) : ''; };
function loadChats() {
  let list = [];
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) list = v.filter((c) => c && c.id && Array.isArray(c.m)); } catch { /* broken */ }
  try {
    const old = JSON.parse(localStorage.getItem(OLD) || 'null');
    if (Array.isArray(old) && old.length && !list.length) list = [{ id: newId(), t: titleOf(old), at: Date.now(), m: old }];
    if (old) { storeChats(list); localStorage.removeItem(OLD); }
  } catch { /* nothing */ }
  return list;
}
function storeChats(list) {
  let out = list.map((c) => ({ ...c, m: c.m.filter((x) => !x.err && !x.wait).slice(-KEEP) })).filter((c) => c.m.length);
  const pinned = out.filter((c) => c.pin);
  out = [...pinned, ...out.filter((c) => !c.pin).slice(0, Math.max(0, MAX_CHATS - pinned.length))].sort((a, z) => z.at - a.at);
  let raw = JSON.stringify(out);
  while (raw.length > MAX_BYTES && out.some((c) => !c.pin)) {
    const last = out.map((c) => !c.pin).lastIndexOf(true);
    out.splice(last, 1);
    raw = JSON.stringify(out);
  }
  try { localStorage.setItem(KEY, raw); } catch { /* full */ }
}

/* The open chat lives here and not in the page (owner, 2026-12-23): leaving Quack while he answers cuts nothing. The page's own
   functions go on, what they write lands here and on the device, and coming back shows the same chat. A reload starts a new one. */
// draft: the answer being written, never kept. away: the chat Quack is still answering in while another one is open (owner, 2027-01-01:
// «وحتى جيت اتنقل بين المحادثات مش راضي»): what its answer writes lands there, and one question is answered at a time
let S = { chats: [], cur: null, msgs: [], busy: false, deckRun: false, draft: '', away: null };
const subs = new Set();
let unread = false;   // the page came up while Quack was flying in: the saved chats are read once he has landed
const put = (o) => { S = { ...S, ...o }; subs.forEach((f) => f()); };
const next = (v, old) => (typeof v === 'function' ? v(old) : v);

// the open chat goes back into the list whenever it changes (a new one gets its id with its first message)
function keep(msgs) {
  if (!msgs.length) return {};
  const id = S.cur || newId(), list = subs.size && !unread ? S.chats : loadChats();   // the page is closed: «حسابي» may have changed the list since
  const had = list.find((c) => c.id === id);
  if (had && had.m === msgs) return {};
  const c = { id, t: (had && had.t) || titleOf(msgs), at: had && had.m.length === msgs.length ? had.at : Date.now(), pin: had ? had.pin : 0, m: msgs };
  const chats = [c, ...list.filter((x) => x.id !== id)].sort((a, z) => z.at - a.at);
  storeChats(chats);
  unread = false;
  return { cur: id, chats };
}
let home = 0;
export const setMsgs = (v) => {
  // while another chat is open, what the answer's own functions write (always `(m) => …`) goes to the chat it was asked in
  if (S.away && typeof v === 'function') {
    const c = S.chats.find((x) => x.id === S.away), m = c && v(c.m);
    if (c && m !== c.m) { const chats = S.chats.map((x) => (x === c ? { ...c, m, at: Date.now() } : x)).sort((a, z) => z.at - a.at); storeChats(chats); put({ chats }); }
    return;
  }
  const msgs = next(v, S.msgs); if (msgs !== S.msgs) put({ msgs, ...keep(msgs) });
};
// another chat (or a new one, null) is opened, whether or not Quack is still answering in this one
export const showChat = (c) => {
  const at = S.away || (S.busy ? S.cur : null);
  put({ cur: c ? c.id : null, msgs: c ? c.m : [], away: at && !(c && c.id === at) ? at : null });
};
export const setChats = (v) => { const chats = next(v, unread ? loadChats() : S.chats); unread = false; storeChats(chats); put({ chats }); };
export const setCur = (cur) => put({ cur });
export const setBusy = (busy) => {
  put({ busy, draft: '' });
  // a question goes through several steps (read, a picture, the answer), each with its own busy: done once none follows
  clearTimeout(home);
  if (!busy && S.away) home = setTimeout(() => { if (!S.busy) put({ away: null }); }, 600);
};
export const setDraft = (draft) => put({ draft });
export const setDeckRun = (deckRun) => put({ deckRun });

// the page opens: `id` = the chat left for signing in, else the one that was open. A chat no longer on the device is not shown
export function enterChat(id) {
  if (!S.busy && flyIcon()) {
    unread = true;
    whenLanded(() => { if (unread && !S.busy) { enterChat(); subs.forEach((f) => f()); } });
  } else if (!S.busy) {
    const chats = loadChats(), c = chats.find((x) => x.id === (id || S.cur));
    unread = false;
    S = { chats, cur: c ? c.id : null, msgs: !c ? [] : c.id === S.cur ? S.msgs : c.m, busy: false, deckRun: false, draft: '', away: null };
  }
  return S;
}
const sub = (f) => { subs.add(f); return () => subs.delete(f); };
export const useChat = () => useSyncExternalStore(sub, () => S);
