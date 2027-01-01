/* «صفحة من برّا» (2026-12-14): the doors a developer's page opens with pd.* (lib/builder/xpage.js XSDK), answered by
   components/XPage.jsx. The owner: «الصفحة اللي تنبني خليها تنربط بباقي الموقع … كل الابواب تكون مفتوحة الها».
   Every door reads only this student's own data (this device and account) or the site's own files; the page itself still
   has no network. Limits kept on purpose:
   - questions: the site's banks and past exams (the subjects that have them) and published built challenges, never drafts
   - drug of the day: today's drug only once the student finished today's game (so a page can't spoil it), and yesterday's
   - MegaDuck / «أن تكون صيدلياً» rewards: the amount is what the owner set on the page (XPageUploadPage), never what the page
     asks, and at most REWARD_CAP; each student gets it at most `times` a day per page
   - reminders: to the student only, on this device, while the site is open (the server's push is for everyone at once) */
import { inventoryService, getCollectionStats } from '@/services/inventoryService';
import { readStudy, publicStudy } from '@/lib/studyTimer';

const readJ = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch { return d; } };
const writeJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

/* ---------- loading the site's own data files (App.jsx loadScript, so the developers' corrections apply) ---------- */
const QV = '20261214';
const loaded = {};
export const loadFile = (path) => {
  if (!loaded[path]) {
    const src = `${path}?v=${QV}`;
    loaded[path] = (window.pdLoadScript ? window.pdLoadScript(src) : new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = () => no(new Error(src));
      document.head.appendChild(s);
    })).catch((e) => { loaded[path] = null; throw e; });
  }
  return loaded[path];
};

/* ---------- questions ---------- */
// subject key (xpage.js SUBJECTS) → its files: [file, global, kind]
export const QBANKS = {
  pharma: [['qbank', 'PD_QBANK', 'bank']],
  org: [['organic-past', 'PD_ORG_PAST', 'past'], ['organic2-past', 'PD_ORG2_PAST', 'past'], ['organic3-past', 'PD_ORG3_PAST', 'past']],
  med: [['medchem-past', 'PD_MED_PAST', 'past'], ['medchem2-past', 'PD_MED2_PAST', 'past'], ['medchem3-past', 'PD_MED3_PAST', 'past']],
  tox: [['tox-qbank', 'PD_TOX_QBANK', 'bank'], ['tox-past', 'PD_TOX_PAST', 'past']],
  dd: [['dd-qbank', 'PD_DD_QBANK', 'bank'], ['dd-past', 'PD_DD_PAST', 'past']],
  gen: [['genetics-qbank', 'PD_GEN_QBANK', 'bank'], ['genetics-past', 'PD_GEN_PAST', 'past']],
  phys: [['pathophys-qbank', 'PD_PHYS_QBANK', 'bank']],
  rx: [['pharmacotherapy-qbank', 'PD_RX_QBANK', 'bank'], ['pharmacotherapy-past', 'PD_RX_PAST', 'past']],
};
const Q_MAX = 1500;
const str = (x, n) => String(x == null ? '' : x).slice(0, n);
/* one row of any of the site's formats → {q, o, a, e, ch, l, kind}; null when it can't be asked as text (a picture question,
   no options, no right answer) */
export function normQ(r, kind) {
  if (!r || typeof r !== 'object' || r.pic) return null;
  const o = Array.isArray(r.o) ? r.o.map((x) => str(x, 400)) : null;
  const a = typeof r.a === 'number' ? r.a : typeof r.c === 'number' ? r.c : -1;
  if (!r.q || !o || o.length < 2 || a < 0 || a >= o.length) return null;
  return { q: str(r.q, 1200), o, a, e: str(r.e || r.why || '', 1200), ch: str(r.ch || '', 40), l: +r.l || 0, kind };
}
export async function questionsFor(key, getChallenge) {
  key = String(key || '');
  const files = QBANKS[key];
  let out = [];
  if (files) {
    for (const [f, g, kind] of files) {
      if (!Array.isArray(window[g])) { try { await loadFile(`/challenge/${f}.js`); } catch { /* one missing file never stops the rest */ } }
      (Array.isArray(window[g]) ? window[g] : []).forEach((r) => {
        if (key === 'pharma' && !/^p\d$/.test(r.c || '')) return;
        const x = normQ(r, kind); if (x) out.push(x);
      });
    }
  } else if (/^[a-z][a-z0-9-]{1,40}$/.test(key) && getChallenge) {
    // a built challenge the site published (getChallenge without a token reads live ones only)
    try {
      const r = await getChallenge(key);
      const ch = r && r.ch;
      if (ch && !/^x-/.test(key)) {
        (ch.questions || []).forEach((q) => { const x = normQ(q, 'bank'); if (x) out.push(x); });
        (ch.past || []).forEach((q) => { const x = normQ(q, 'past'); if (x) out.push(x); });
      }
    } catch { /* not there */ }
  }
  if (out.length > Q_MAX) out = out.slice(0, Q_MAX);
  return out;
}

/* ---------- the student's own progress (read only) ---------- */
export function myProgress() {
  const lessons = {};
  const add = (prog) => Object.entries(prog && typeof prog === 'object' ? prog : {}).forEach(([k, v]) => {
    const c = String(k).split('.')[0], s = Math.max(0, Math.min(3, +v || 0));
    const x = lessons[c] || (lessons[c] = { done: 0, stars: 0 });
    if (s > 0) { x.done += 1; x.stars += s; }
  });
  add(readJ('pdg_prog', {})); add(readJ('pdq_prog', {}));
  const sg = readJ('pdg_stats', {}), sq = readJ('pdq_stats', {});
  const len = (k) => { const v = readJ(k, null); return Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 0; };
  const mega = readJ('mega_duck_save_v1', {}), dod = readJ('pd_dod_stats', {}), ddi = readJ('pd_ddi', {}), rush = readJ('pd_rush', {});
  const st = publicStudy(readStudy());
  const owned = inventoryService.getOwnedTexts(), col = getCollectionStats(owned);
  return {
    xp: (+sg.xp || 0) + (+sq.xp || 0), answered: (+sg.ans || 0) + (+sq.ans || 0), right: (+sg.ok || 0) + (+sq.ok || 0),
    wins: (+sg.wins || 0) + (+sq.wins || 0), lessons,
    done: { tox: len('pdtox_done'), dd: len('pddd_done'), gen: len('pdgn_done'), rx: len('pdrx_done') },
    mega: { coins: +mega.coins || 0, stages: Array.isArray(mega.unlockedStages) ? mega.unlockedStages.length : 0 },
    pharmacist: { clicks: inventoryService.getTotalClicks(), texts: col.owned, of: col.total },
    games: { dod: +dod.played || 0, dodStreak: +dod.streak || 0, ddi: +ddi.best || 0, rush: +rush.day || 0 },
    study: { total: st.total, hours: st.hours, by: st.by, days: st.days },
  };
}

/* ---------- drug of the day: the answer of «خمّن الدواء», not the page /daily-drug ---------- */
const DOD_FILES = ['dod-data', 'dod-data-1b', 'dod-data-2'];
const dodNo = (D, d) => { const s = D.start.split('-'); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(+s[0], +s[1] - 1, +s[2])) / 864e5); };
// the same mixed order as public/games/dod.js (keep the two the same)
function dodOrder(D) {
  const parts = D.parts || [D.drugs.length]; let all = [], from = 0;
  for (let p = 0; p < parts.length; p++) {
    const n = parts[p], idx = []; for (let i = 0; i < n; i++) idx.push(from + i);
    let seed = 20261120 + p; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let j = n - 1; j > 0; j--) { const r = Math.floor(rnd() * (j + 1)); const t = idx[j]; idx[j] = idx[r]; idx[r] = t; }
    all = all.concat(idx); from += n;
  }
  return all;
}
const drugOut = (d) => (d ? { name: d.n, ar: d.ar || '', cls: d.cls || '', moa: d.moa || '', use: d.use || '', fact: d.fact || '' } : null);
export async function drugOfDay() {
  const D0 = window.PD_DOD;
  if (!D0 || !Array.isArray(D0.parts) || D0.parts.length < 2) {
    for (const f of DOD_FILES) { try { await loadFile(`/games/${f}.js`); } catch { return null; } }
  }
  const D = window.PD_DOD;
  if (!D || !D.drugs || !D.drugs.length) return null;
  const ord = dodOrder(D), n = Math.max(0, dodNo(D, new Date()));
  const at = (k) => D.drugs[ord[((k % ord.length) + ord.length) % ord.length]];
  const st = readJ('pd_dod', null), done = !!(st && st.day === n && st.done);
  return { day: n, done, won: !!(done && st.won), today: done ? drugOut(at(n)) : null, yesterday: n > 0 ? drugOut(at(n - 1)) : null };
}

/* ---------- «أن تكون صيدلياً» ---------- */
export function pharmacist() {
  const owned = inventoryService.getOwnedTexts(), col = getCollectionStats(owned);
  return { clicks: inventoryService.getTotalClicks(), texts: owned.map((t) => ({ text: str(t.text, 200), rarity: t.rarity || '' })), owned: col.owned, of: col.total };
}

/* ---------- favorites (the files the student starred) ---------- */
export function myFavs() {
  return readJ('pdx_favs', []).filter((f) => f && typeof f === 'object').slice(0, 300)
    .map((f) => ({ name: str(f.name, 200), subject: str(f.subject, 80), year: str(f.year, 40), category: str(f.category, 80), type: str(f.itemType, 20) }));
}

/* ---------- rewards: MegaDuck coins and «أن تكون صيدلياً» clicks, as the owner set them for this page ---------- */
export const REWARD_CAP = { coins: 500, clicks: 2000, times: 10 };
export const RW_KEY = 'pd_xp_rw';
export function rewardOf(ch) {
  const r = ch && ch.reward;
  if (!r || typeof r !== 'object') return null;
  const c = (v, m) => Math.max(0, Math.min(m, Math.floor(+v || 0)));
  const x = { coins: c(r.coins, REWARD_CAP.coins), clicks: c(r.clicks, REWARD_CAP.clicks), times: c(r.times, REWARD_CAP.times) };
  return (x.coins || x.clicks) && x.times ? x : null;
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export function rewardLeft(slug, rw) {
  if (!rw) return 0;
  const all = readJ(RW_KEY, {}), m = all[slug];
  return Math.max(0, rw.times - (m && m.day === today() ? m.n : 0));
}
// gives the page's reward once if the student still has one today; returns what was given or null
export function giveReward(slug, rw) {
  if (!rw || rewardLeft(slug, rw) <= 0) return null;
  const all = readJ(RW_KEY, {}), m = all[slug], d = today();
  all[slug] = { day: d, n: (m && m.day === d ? m.n : 0) + 1 };
  if (!writeJ(RW_KEY, all)) return null;
  if (rw.coins) {
    const s = readJ('mega_duck_save_v1', {});
    s.coins = Math.max(0, (+s.coins || 0) + rw.coins);
    writeJ('mega_duck_save_v1', s);
  }
  if (rw.clicks) inventoryService.addTotalClicks(rw.clicks);
  return { coins: rw.coins, clicks: rw.clicks, left: rewardLeft(slug, rw) };
}

/* reminders: lib/xpReminders.js (small, since App.jsx loads it on every page) */
export { myReminders, addReminder, dropReminder } from '@/lib/xpReminders';
