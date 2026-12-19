/* «أكواد ونصوص المطورين» (owner, 2026-12-13: «أزرار للمطوّرين يصنعوا فيها أكواد ويحددوا شو بتعمل بلعبة MegaDuck أو
   بـ«أن تكون صيدلياً»، وإمكانية إضافة نص جديد بـ«أن تكون صيدلياً»»). Made on /dev/codes (pages/DevCodesPage.jsx).
   Both are «وضع التعديل» tweaks, so they are drafts until the owner presses «انشر»:
     code:<sha-256 of the code, 40 hex>   title = the code word, data = { game: 'fun'|'mega', acts: [...], msg, max }
                                          never sent to visitors; the game asks the worker (/tw/code), which also
                                          counts who took it (each device once, `max` > 0 = only the first that many)
     ftx:<id>                             a new text of «أن تكون صيدلياً»: data = { text, rarity }, hidden = out of the game
   The game's own codes (FunPage.jsx, useGameSave.js) are checked first, so a developer's code can't have their words. */
import { TEXT_DATABASE, ACHIEVEMENTS_DB, inventoryService } from '@/services/inventoryService.js';
import { twNow, onTweaks, twPost, setTweak } from '@/lib/tweaks.js';
import { deviceId } from '@/lib/leaderboard.js';

export const RESERVED = {
  fun: ['PAPERPLANE', 'GIMMEALL 1', 'SCRAPE DOON 2', 'I JUST WANT TO PLAY MAN', 'ABFEVLIVD77', 'SHRTNMR77', 'FARAJ'],
  mega: ['TEST3001', 'PASSINGMARK60', 'REVEALALLMOD', 'GIVEMEALL7772', 'DAPHARMADUCK772', 'GOLDENWHATS40', 'JAMED60', 'DEVDUCK68', 'DEVDUCK70'],
};
export const codeNorm = (c) => String(c || '').toUpperCase().replace(/\s+/g, ' ').trim().slice(0, 40);
export async function codeKey(c) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeNorm(c)));
  return Array.from(new Uint8Array(h), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}

/* what a code can do, per game. `n` = asks for a number, `pick` = asks to choose from a list (filled by the page) */
export const ACTS = {
  fun: [
    { t: 'clicks', label: 'نقرات', n: true, hint: 'كم نقرة بتنضاف' },
    { t: 'text', label: 'نص معيّن', pick: 'texts' },
    { t: 'randtext', label: 'نصوص عشوائية', n: true, hint: 'كم نص من السحب العادي' },
    { t: 'alltexts', label: 'كل النصوص' },
    { t: 'ach', label: 'إنجاز معيّن', pick: 'achs' },
    { t: 'allach', label: 'كل الإنجازات' },
  ],
  mega: [
    { t: 'coins', label: 'عملات', n: true, hint: 'كم عملة' },
    { t: 'char', label: 'شخصية', pick: 'chars' },
    { t: 'weapon', label: 'سلاح', pick: 'weapons' },
    { t: 'stage', label: 'فتح مرحلة', pick: 'stages' },
    { t: 'allstages', label: 'كل المراحل' },
    { t: 'allchars', label: 'كل الشخصيات والأسلحة' },
    { t: 'codex', label: 'كل الموسوعة' },
  ],
};
export const GAMES = { fun: 'أن تكون صيدلياً', mega: 'Mega Duck' };
export const RARITIES = ['Common', 'Uncommon', 'Rare', 'Unique', 'Epic', 'Legendary'];

// a code typed in a game that isn't one of its own: → { acts, msg, dev? } or { error: none|used|mine|game|net }
export async function redeemDevCode(code, game) {
  let name = '';
  try { name = localStorage.getItem('pdx_name') || ''; } catch { /* storage blocked */ }
  try {
    const j = await twPost('/tw/code', { code: codeNorm(code), game, id: deviceId(), name });
    return Array.isArray(j.acts) ? j : { error: 'none' };
  } catch (e) {
    const c = e && e.code;
    return { error: ['none', 'used', 'mine', 'game'].includes(c) ? c : 'net' };
  }
}
export const ERR_TEXT = {
  used: 'الكود خلص — سبقك غيرك وأخده 😅',
  mine: 'تم تفعيل هذا الكود مسبقاً',
  game: 'هاد الكود مش لهاللعبة',
  net: 'ما قدرت أتأكد من الكود — تأكد من النت وجرّب كمان مرة',
};

export async function saveCode({ word, game, acts, msg, max, hidden }) {
  const key = await codeKey(word);
  await setTweak('code:' + key, { title: codeNorm(word), hidden: !!hidden,
    data: { game, acts, msg: String(msg || '').trim().slice(0, 140), max: Math.max(0, Math.floor(Number(max) || 0)) } });
}
export const codeUses = () => twPost('/tw/codeuses').then((j) => j.uses || {});

/* the developers' new texts join TEXT_DATABASE (so drawing, the collection count and «كل النصوص» all see them) */
const added = new Map();   // text → tier it was put in
export function devTexts(tw) {
  return Object.entries(tw || {}).filter(([k, v]) => k.startsWith('ftx:') && v && !v.gone && v.data && v.data.text)
    .map(([k, v]) => ({ key: k, text: String(v.data.text), rarity: RARITIES.includes(v.data.rarity) ? v.data.rarity : 'Common', hidden: !!v.hidden }));
}
export function applyDevTexts(tw = twNow()) {
  for (const [text, tier] of added) {
    const list = TEXT_DATABASE[tier] && TEXT_DATABASE[tier].texts;
    const i = list ? list.indexOf(text) : -1;
    if (i >= 0) list.splice(i, 1);
  }
  added.clear();
  const own = new Set(Object.values(TEXT_DATABASE).flatMap((d) => d.texts));
  for (const x of devTexts(tw)) {
    if (x.hidden || own.has(x.text) || added.has(x.text)) continue;
    TEXT_DATABASE[x.rarity].texts.push(x.text);
    added.set(x.text, x.rarity);
  }
}
let started = false;
export function startDevTexts() {
  if (started) return;
  started = true;
  applyDevTexts();
  onTweaks(() => applyDevTexts());
}
export const isBuiltInText = (text) => Object.values(TEXT_DATABASE).some((d) => d.texts.includes(text)) && !added.has(text);

/* a developer's code (lib/devCodes.js, made on /dev/codes): do what it says, here in «أن تكون صيدلياً» */
export function applyFunActs(acts) {
  for (const a of acts || []) {
    const n = Math.max(0, Math.min(1e9, Math.floor(Number(a.n) || 0)));
    if (a.t === 'clicks' && n) inventoryService.addTotalClicks(n);
    else if (a.t === 'text' && a.id) {
      const r = inventoryService.getAchievementStats(String(a.id)).rarity;
      if (inventoryService.canAcquireText(String(a.id))) inventoryService.addOwnedText(String(a.id), r);
    } else if (a.t === 'randtext') {
      for (let i = 0; i < Math.min(n, 100); i++) { const x = inventoryService.getRandomText(); if (!x) break; inventoryService.addOwnedText(x.text, x.rarity); }
    } else if (a.t === 'alltexts') inventoryService.grantAllTexts();
    else if (a.t === 'ach') {
      const ach = ACHIEVEMENTS_DB.find((x) => x.id === a.id);
      if (ach) inventoryService.trackAction(ach.type, Math.max(ach.target, Number(inventoryService.getTrackedStats()[ach.type]) || 0), true);
    } else if (a.t === 'allach') inventoryService.grantAllAchievements();
  }
}
