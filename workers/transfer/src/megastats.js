// Mega Duck difficulty (owner, 2026-12-19: «الصعوبة بدها تنقاس»): every finished stage sends one line, and the developers
// see per stage how many played, how many won, and in which wave the others lost. Nothing personal is kept: counts only,
// and a device can add at most one run per stage every 20 s (no flooding from one browser).
//   POST /md/run   {id, stage, wave, won, waves}   → {ok}
//   POST /md/stats {token}                          → {stages: [{stage, plays, wins, lost: {wave: n}}]}   (developers)
import { devOf } from './tweaks.js';

let ready = false;
async function ensure(env) {
  if (ready) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS md_stage (stage INTEGER PRIMARY KEY, plays INTEGER NOT NULL DEFAULT 0, wins INTEGER NOT NULL DEFAULT 0)').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS md_lost (stage INTEGER NOT NULL, wave INTEGER NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (stage, wave))').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS md_last (dev TEXT NOT NULL, stage INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (dev, stage))').run();
  ready = true;
}

export async function megaStats(path, body, env, now) {
  await ensure(env);
  const b = body || {};
  if (path === '/md/run') {
    const dev = String(b.id || '');
    const stage = Math.floor(Number(b.stage)), wave = Math.floor(Number(b.wave));
    if (!/^[a-z0-9]{16,40}$/.test(dev) || !(stage >= 1 && stage <= 200) || !(wave >= 0 && wave <= 999)) return [400, { error: 'bad' }];
    const last = await env.DB.prepare('SELECT at FROM md_last WHERE dev = ? AND stage = ?').bind(dev, stage).first();
    if (last && now - last.at < 20000) return [200, { ok: true, skipped: true }];
    await env.DB.prepare('INSERT INTO md_last (dev, stage, at) VALUES (?, ?, ?) ON CONFLICT(dev, stage) DO UPDATE SET at = excluded.at').bind(dev, stage, now).run();
    const won = !!b.won;
    await env.DB.prepare(`INSERT INTO md_stage (stage, plays, wins) VALUES (?, 1, ?)
      ON CONFLICT(stage) DO UPDATE SET plays = plays + 1, wins = wins + excluded.wins`).bind(stage, won ? 1 : 0).run();
    if (!won) await env.DB.prepare(`INSERT INTO md_lost (stage, wave, n) VALUES (?, ?, 1)
      ON CONFLICT(stage, wave) DO UPDATE SET n = n + 1`).bind(stage, Math.max(1, wave)).run();
    if (Math.random() < 0.01) await env.DB.prepare('DELETE FROM md_last WHERE at < ?').bind(now - 864e5).run();
    return [200, { ok: true }];
  }
  if (path === '/md/stats') {
    const a = await devOf(env, b.token, now);
    if (!a) return [403, { error: 'dev' }];
    const st = await env.DB.prepare('SELECT stage, plays, wins FROM md_stage ORDER BY stage').all();
    const lo = await env.DB.prepare('SELECT stage, wave, n FROM md_lost').all();
    const lost = {};
    for (const r of lo.results || []) (lost[r.stage] || (lost[r.stage] = {}))[r.wave] = r.n;
    return [200, { stages: (st.results || []).map((r) => ({ stage: r.stage, plays: r.plays, wins: r.wins, lost: lost[r.stage] || {} })) }];
  }
  return null;
}
