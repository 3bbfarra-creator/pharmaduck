// «تحدي اليوم» and «بلا نهاية» (2026-12-19): which stage today's challenge is, and the stages endless mode draws from.
import { STAGES } from './data/gameData.js';
import { DAILY_EXTRA } from './stageRules.js';

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// the same for every student on the same day: a stage of 21–70 and a second rule from another stage
export function dailyOf(d = new Date()) {
  const key = dayKey(d), h = hash('md-daily-' + key);
  const pool = STAGES.filter((s) => s.id > 20 && s.id <= 70);
  const stage = pool[h % pool.length];
  const extras = DAILY_EXTRA.filter((t) => t !== stage.twist);
  const twist2 = extras[(h >>> 8) % extras.length];
  const from = STAGES.find((s) => s.twist === twist2) || null;
  return { key, stageId: stage.id, stage, twist2, from };
}
export const DAILY_COINS = 600;
export const ENDLESS_STAGE = 70;           // the background and the damage level endless mode starts from
export const ENDLESS_POOL = () => STAGES.filter((s) => s.id > 20 && s.id <= 70);
export const endlessOpen = (save) => !!save?.endless?.open;   // set when stage 70 is cleared (clearStage)
