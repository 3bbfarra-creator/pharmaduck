/* «ابني تحدي» (owner, 2026-12-13): the site's side of workers/transfer/src/devchal.js — challenges built on the site.
   The published list is kept on the device (pd_dc_list_cache) so their cards show at once on /challenges. */
import { useEffect, useState } from 'react';
import { currentAccount } from '@/lib/account';
import { deviceId } from '@/lib/leaderboard';

const URL_BASE = (import.meta.env.VITE_TRANSFER_URL || '').trim().replace(/\/+$/, '');
const token = () => { const a = currentAccount(); return (a && a.token) || ''; };
async function post(path, body) {
  if (!URL_BASE) { const e = new Error('net'); e.code = 'net'; throw e; }
  const r = await fetch(URL_BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || 'net'); e.code = j.error || 'net'; throw e; }
  return j;
}
const CACHE = 'pd_dc_list_cache';
const cached = () => { try { return JSON.parse(localStorage.getItem(CACHE) || '[]') || []; } catch { return []; } };
let shared = null;   // the last list asked for, { at, t: the token, p }
export const listChallenges = () => {
  const t = token(), p = post('/dc/list', t ? { token: t } : {}).then((j) => {
    try { localStorage.setItem(CACHE, JSON.stringify(j.live || [])); } catch { /* blocked */ }
    return j;
  });
  shared = { at: Date.now(), t, p };
  p.catch(() => { if (shared && shared.p === p) shared = null; });
  return p;
};
// the menu, the page and «ألعاب +» each need it: one request for a minute, not one each (owner, 2026-12-24)
const listShared = () => (shared && shared.t === token() && Date.now() - shared.at < 60000 ? shared.p : listChallenges());
/* «الرابط» (owner, 2026-12-23): the address of a page, game or challenge is the link its developer wrote (/c/library), else its
   slug. The slug stays its id everywhere else; realPath turns an open address back into the slug's. */
export const linkOf = (m) => '/c/' + (m.link || m.slug);
export const realPath = (p) => {
  const k = (/^\/c\/([a-z0-9-]+)\/?$/.exec(p) || [])[1];
  const m = k && cached().find((x) => x.link === k);
  return m ? '/c/' + m.slug : p;
};
// a developer's token goes with every read, so he gets the trial copy (below) where students get the published one
export const getChallenge = (slug, draft) => post('/dc/get', { slug, ...(token() ? { token: token(), ...(draft ? { draft: true } : {}) } : {}) });
export const saveChallenge = (ch) => post('/dc/save', { token: token(), slug: ch.slug, ch });
export const publishChallenge = (slug) => post('/dc/publish', { token: token(), slug });
export const discardChallenge = (slug) => post('/dc/discard', { token: token(), slug });
// «ابني التحدي كامل»: the Arabic titles developers corrected, learned for every challenge after (the server's /dc/dict)
export const dictGet = () => (token() ? post('/dc/dict', { token: token() }).then((j) => j.dict || {}) : Promise.resolve({}));
export const dictLearn = (pairs) => (token() && pairs.length ? post('/dc/learn', { token: token(), pairs }) : Promise.resolve({ ok: true }));
export const unpublishChallenge = (slug) => post('/dc/unpublish', { token: token(), slug });
/* «انشر للتجريب» (owner, 2026-12-19: «ينشر هالصفحة للتجريب بس، يعني بتظهر بس للمطورين عشان يشوف كيف المعاينة بالموقع
   مباشرة»): any developer puts his draft in its real place (menu, /games, /challenges, a challenge's «ألعاب +») for
   developers only; the owner's «انشر» or the delete takes it off the trial. */
export const trialChallenge = (slug) => post('/dc/trial', { token: token(), slug });
export const untrialChallenge = (slug) => post('/dc/untrial', { token: token(), slug });
// «نسخ سابقة» (owner, 2026-12-19): the versions each save replaced (the last 15), newest first
export const histList = (slug) => post('/dc/hist', { token: token(), slug }).then((j) => j.rows || []);
export const histGet = (slug, id) => post('/dc/histget', { token: token(), slug, id }).then((j) => j.ch);
export const TRIAL_TAG = 'تجريب';
// the live list with developers' trial copies in it (marked trial, «· تجريب» after the name; a trial replaces its live one)
export const withTrial = (live, trial) => {
  if (!trial || !trial.length) return live || [];
  const t = trial.map((m) => ({ ...m, trial: true, title: `${m.title} · ${TRIAL_TAG}` }));
  const has = new Set(t.map((m) => m.slug));
  return [...(live || []).filter((m) => !has.has(m.slug)), ...t];
};
/* «لوحة المتصدرين» of a game made in «صانع الألعاب» (2026-12-14): the server keeps each device's (or account's) best
   score per game and gives the top 10. The name is the account's, else the name typed for «أعضاء الموقع» (pdx_name). */
const devId = () => deviceId();
const typedName = () => { try { return (localStorage.getItem('pdx_name') || '').trim(); } catch { return ''; } };
export const gameScore = (slug, score) => (devId() ? post('/dc/score', { slug, id: devId(), name: typedName(), score: Math.round(score), ...(token() ? { token: token() } : {}) }) : Promise.resolve({}));
export const gameTop = (slug) => post('/dc/top', { slug, id: devId(), ...(token() ? { token: token() } : {}) });
// the published challenges (for the hub's cards), with the trial ones for developers
export function useLiveChallenges() {
  const [list, setList] = useState(cached);
  useEffect(() => { let live = true; listShared().then((j) => { if (live) setList(withTrial(j.live, j.trial)); }).catch(() => {}); return () => { live = false; }; }, []);
  return list;
}
