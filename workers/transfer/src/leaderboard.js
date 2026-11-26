// Leaderboard for pharmaduck.com (2026-11-26): Mega Duck and «أن تكون صيدلياً», this week and all time.
//   POST /lb/submit {id, name, gender, md:{score, stage, char}, ph:{texts, clicks, ach, rare}} → {ok}
//   POST /lb/top    {board: 'md'|'texts'|'clicks'|'ach', period: 'week'|'all', id}       → {rows, me, total, weekEnds}
// The site sends absolute values (what the device already has), so sending again is harmless and offline play is
// counted the next time the device is online. Ids never leave the server.

const WEEK = 7 * 24 * 3600 * 1000;
const SHIFT = 2 * 3600 * 1000 - 2 * 24 * 3600 * 1000;   // weeks start Saturday 00:00 Palestine time (UTC+2)
export const weekOf = (t) => Math.floor((t + SHIFT) / WEEK);
const weekEnd = (w) => (w + 1) * WEEK - SHIFT;

const BOARDS = {
  md:     { col: 'md_score',  base: 'md_base' },
  texts:  { col: 'ph_texts',  base: 'ph_texts_base' },
  clicks: { col: 'ph_clicks', base: 'ph_clicks_base' },
  ach:    { col: 'ph_ach',    base: 'ph_ach_base' },
};
const int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
const txt = (v, max) => String(v || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
const cleanName = (v) => txt(v, 18).replace(/https?:\/\/\S+|www\.\S+/gi, '').trim();

export async function lbSubmit(body, env, now) {
  const id = String((body && body.id) || '');
  if (!/^[a-z0-9]{16,40}$/.test(id)) return [400, { error: 'bad' }];
  const md = body.md || {}, ph = body.ph || {};
  const v = {
    name: cleanName(body.name), gender: body.gender === 'f' ? 'f' : (body.gender === 'm' ? 'm' : ''),
    md_score: int(md.score, 50000000), md_stage: int(md.stage, 20), md_char: txt(md.char, 40),
    ph_texts: int(ph.texts, 1000), ph_clicks: int(ph.clicks, 100000000), ph_ach: int(ph.ach, 1000), ph_rare: txt(ph.rare, 20),
  };
  const week = weekOf(now);
  const row = await env.DB.prepare('SELECT * FROM lb_players WHERE id = ?').bind(id).first();
  if (!row) {
    // first time: this week starts from what the device already has, the all-time board shows everything
    await env.DB.prepare(`INSERT INTO lb_players (id, name, gender, updated, week, md_score, md_stage, md_char, md_base,
      ph_texts, ph_clicks, ph_ach, ph_rare, ph_texts_base, ph_clicks_base, ph_ach_base)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, v.name, v.gender, now, week, v.md_score, v.md_stage, v.md_char, v.md_score,
        v.ph_texts, v.ph_clicks, v.ph_ach, v.ph_rare, v.ph_texts, v.ph_clicks, v.ph_ach).run();
    return [200, { ok: true }];
  }
  if (now - row.updated < 15000 && row.week === week) return [200, { ok: true, wait: true }];   // too soon
  // all-time values only go up (starting the texts over must not drop a student down the board)
  const keep = (k) => Math.max(row[k] || 0, v[k]);
  const n = { md_score: keep('md_score'), md_stage: keep('md_stage'), ph_texts: keep('ph_texts'), ph_clicks: keep('ph_clicks'), ph_ach: keep('ph_ach') };
  const newWeek = row.week !== week;   // a new week starts from last week's values
  await env.DB.prepare(`UPDATE lb_players SET name = ?, gender = ?, updated = ?, week = ?, md_score = ?, md_stage = ?, md_char = ?,
      ph_texts = ?, ph_clicks = ?, ph_ach = ?, ph_rare = ?,
      md_base = ?, ph_texts_base = ?, ph_clicks_base = ?, ph_ach_base = ? WHERE id = ?`)
    .bind(v.name, v.gender, now, week, n.md_score, n.md_stage, v.md_char || row.md_char, n.ph_texts, n.ph_clicks, n.ph_ach, v.ph_rare || row.ph_rare,
      newWeek ? row.md_score : row.md_base, newWeek ? row.ph_texts : row.ph_texts_base,
      newWeek ? row.ph_clicks : row.ph_clicks_base, newWeek ? row.ph_ach : row.ph_ach_base, id).run();
  return [200, { ok: true }];
}

export async function lbTop(body, env, now) {
  const b = BOARDS[body && body.board];
  if (!b) return [400, { error: 'bad' }];
  const week = weekOf(now);
  const val = body.period === 'week' ? `(CASE WHEN week = ${week} THEN ${b.col} - ${b.base} ELSE 0 END)` : b.col;
  const extra = 'name, gender, md_stage, md_char, ph_rare';
  const top = await env.DB.prepare(`SELECT id, ${extra}, ${val} AS v FROM lb_players WHERE ${val} > 0 ORDER BY v DESC, updated ASC LIMIT 20`).all();
  const total = await env.DB.prepare(`SELECT COUNT(*) AS c FROM lb_players WHERE ${val} > 0`).first();
  const id = String((body && body.id) || '');
  let me = null;
  if (/^[a-z0-9]{16,40}$/.test(id)) {
    const mine = await env.DB.prepare(`SELECT ${extra}, ${val} AS v FROM lb_players WHERE id = ?`).bind(id).first();
    if (mine) {
      const above = await env.DB.prepare(`SELECT COUNT(*) AS c, MIN(${val}) AS next FROM lb_players WHERE ${val} > ?`).bind(mine.v).first();
      me = { v: mine.v, rank: mine.v > 0 ? (above.c || 0) + 1 : null, gap: above.c ? above.next - mine.v : 0 };
    }
  }
  const rows = (top.results || []).map((r) => ({ name: r.name, gender: r.gender, v: r.v, stage: r.md_stage, char: r.md_char, rare: r.ph_rare, me: r.id === id }));
  return [200, { rows, me, total: (total && total.c) || 0, weekEnds: weekEnd(week) }];
}
