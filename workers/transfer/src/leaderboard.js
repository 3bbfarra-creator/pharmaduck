// Leaderboard for pharmaduck.com (2026-11-26): Mega Duck and «أن تكون صيدلياً», this week and all time.
// (2026-11-29) A signed-in device also sends its account token: its row then shows the account's name (with ✓) and
// picture, from lb_names. Scores are never changed by this.
//   POST /lb/submit {id, name, gender, hide, md:{score, stage, char}, ph:{texts, clicks, ach, rare}} → {ok}
//   POST /lb/top    {board: 'md'|'texts'|'clicks'|'ach', period: 'week'|'all', id, offset?} → {rows, me, total, offset, weekEnds}
// The site sends absolute values (what the device already has), so sending again is harmless and offline play is
// counted the next time the device is online. Ids never leave the server.

import { accountOf } from './account.js';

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
/* (2026-12-01) «النصوص هاد الأسبوع» did not count for students who had started their texts over: the board keeps the
   highest count ever, so their new texts stayed under the old number. The device now also sends how many different
   texts it collected this week (from each text's date, ph.tw for week ph.twk), kept in ph_tw; the weekly texts board
   shows the higher of that and the old difference. Older databases get the column on first use. */
/* (2026-12-05) «إخفاء تقدمي»: a student can keep their progress off the board. The row stays (scores keep counting,
   and showing it again needs nothing more), but `hidden` rows are left out of the board, its count and everybody's
   rank; the student still sees their own number, marked hidden. The device sends `hide` with every submit. */
let twReady = false;
export async function ensureTw(env) {
  if (twReady) return;
  try {
    const cols = (await env.DB.prepare('PRAGMA table_info(lb_players)').all()).results || [];
    if (!cols.some((c) => c.name === 'ph_tw')) await env.DB.prepare('ALTER TABLE lb_players ADD COLUMN ph_tw INTEGER NOT NULL DEFAULT 0').run();
    if (!cols.some((c) => c.name === 'hidden')) await env.DB.prepare('ALTER TABLE lb_players ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0').run();
    // (2026-12-05) hidden by the owner from «لوحة الأدمن»; the device can't undo it
    if (!cols.some((c) => c.name === 'banned')) await env.DB.prepare('ALTER TABLE lb_players ADD COLUMN banned INTEGER NOT NULL DEFAULT 0').run();
    // (2026-12-06) «الصيدلية مزحومة» progress, for «لوحة الأدمن» only (not a board)
    for (const c of ['rush_day', 'rush_w', 'rush_best', 'rush_notes']) {
      if (!cols.some((x) => x.name === c)) await env.DB.prepare(`ALTER TABLE lb_players ADD COLUMN ${c} INTEGER NOT NULL DEFAULT 0`).run();
    }
    // (2026-12-06) when each game's progress last went up: `updated` is only the last visit to the site
    for (const c of ['md_at', 'ph_at', 'rush_at']) {
      if (!cols.some((x) => x.name === c)) await env.DB.prepare(`ALTER TABLE lb_players ADD COLUMN ${c} INTEGER NOT NULL DEFAULT 0`).run();
    }
    if (!cols.some((x) => x.name === 'rush_name')) await env.DB.prepare("ALTER TABLE lb_players ADD COLUMN rush_name TEXT NOT NULL DEFAULT ''").run();
    // (2026-12-08) «مستشفى البطة» progress, for «لوحة الأدمن» only: stars, reputation, patients seen, mystery cases solved, best ER shift
    for (const c of ['hosp_stars', 'hosp_rep', 'hosp_n', 'hosp_dx', 'hosp_er', 'hosp_at']) {
      if (!cols.some((x) => x.name === c)) await env.DB.prepare(`ALTER TABLE lb_players ADD COLUMN ${c} INTEGER NOT NULL DEFAULT 0`).run();
    }
    twReady = true;
  } catch (e) { /* tried again next time */ }
}

const int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
const txt = (v, max) => String(v || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
const cleanName = (v) => txt(v, 18).replace(/https?:\/\/\S+|www\.\S+/gi, '').replace(/[✓✔☑✅]/g, '').trim();   // ✓ is only for real accounts

// One row per account: the first leaderboard id an account sent with becomes its row. Another device of the same
// account (before it took the account's progress, it had its own id) is pointed at that row, and a separate row it
// already had is folded in (best values kept) and removed, so a student never shows twice.
async function rowFor(env, body, now, id) {
  if (!body || !body.token) return id;
  let a = null;
  try { a = await accountOf(env, body.token, now); } catch (e) { return id; }   // accounts not set up
  if (!a) return id;
  const link = await env.DB.prepare('SELECT id FROM lb_names WHERE account = ? ORDER BY rowid LIMIT 1').bind(a.id).first();
  const cid = link ? link.id : id;
  await env.DB.prepare('INSERT INTO lb_names (id, account, name, avatar) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET account = excluded.account, name = excluded.name, avatar = excluded.avatar')
    .bind(cid, a.id, a.display, a.avatar || '').run();
  if (cid !== id) {
    const dev = await env.DB.prepare('SELECT * FROM lb_players WHERE id = ?').bind(id).first();
    if (dev) {
      await env.DB.prepare(`UPDATE lb_players SET md_score = MAX(md_score, ?), md_stage = MAX(md_stage, ?), ph_texts = MAX(ph_texts, ?),
          ph_clicks = MAX(ph_clicks, ?), ph_ach = MAX(ph_ach, ?), rush_day = MAX(rush_day, ?), rush_w = MAX(rush_w, ?),
          rush_best = MAX(rush_best, ?), rush_notes = MAX(rush_notes, ?), md_at = MAX(md_at, ?), ph_at = MAX(ph_at, ?),
          rush_at = MAX(rush_at, ?), hosp_stars = MAX(hosp_stars, ?), hosp_rep = MAX(hosp_rep, ?), hosp_n = MAX(hosp_n, ?),
          hosp_dx = MAX(hosp_dx, ?), hosp_er = MAX(hosp_er, ?), hosp_at = MAX(hosp_at, ?) WHERE id = ?`)
        .bind(dev.md_score, dev.md_stage, dev.ph_texts, dev.ph_clicks, dev.ph_ach,
          dev.rush_day || 0, dev.rush_w || 0, dev.rush_best || 0, dev.rush_notes || 0, dev.md_at || 0, dev.ph_at || 0, dev.rush_at || 0,
          dev.hosp_stars || 0, dev.hosp_rep || 0, dev.hosp_n || 0, dev.hosp_dx || 0, dev.hosp_er || 0, dev.hosp_at || 0, cid).run();
      await env.DB.prepare('DELETE FROM lb_players WHERE id = ?').bind(id).run();
    }
    await env.DB.prepare('DELETE FROM lb_names WHERE id = ?').bind(id).run();
  }
  return cid;
}

// «مستشفى البطة» (2026-12-08, owner): stars, reputation, patients seen, mystery cases solved, best ER shift (only ever go
// up); hosp_at moves only when the patients seen went up, so a visit alone is never «لعب»
async function saveHosp(env, id, h, now) {
  if (!h || typeof h !== 'object') return;
  const stars = int(h.stars, 100), rep = int(h.rep, 100000000), n = int(h.n, 1000000), dx = int(h.dx, 1000), er = int(h.er, 100000);
  if (!n && !rep) return;
  await env.DB.prepare(`UPDATE lb_players SET hosp_at = CASE WHEN ? > hosp_n THEN ? ELSE hosp_at END,
    hosp_stars = MAX(hosp_stars, ?), hosp_rep = MAX(hosp_rep, ?), hosp_n = MAX(hosp_n, ?), hosp_dx = MAX(hosp_dx, ?), hosp_er = MAX(hosp_er, ?)
    WHERE id = ?`).bind(n, now, stars, rep, n, dx, er, id).run();
}

// «الصيدلية مزحومة» (2026-12-06, owner): day reached, money, best day, mistakes notebook (only ever go up), and the
// pharmacy's name the student typed on its sign (the latest one)
async function saveRush(env, id, r, now) {
  if (!r || typeof r !== 'object') return;
  const day = int(r.day, 100000), w = int(r.w, 100000000), best = int(r.best, 1000000), notes = int(r.notes, 100000);
  if (!day && !w) return;
  const name = txt(r.name, 40);
  // the right-hand side reads the old values, so rush_at moves only when the day or the money went up
  await env.DB.prepare(`UPDATE lb_players SET rush_at = CASE WHEN ? > rush_day OR ? > rush_w THEN ? ELSE rush_at END,
    rush_day = MAX(rush_day, ?), rush_w = MAX(rush_w, ?), rush_best = MAX(rush_best, ?),
    rush_notes = ?, rush_name = CASE WHEN ? = '' THEN rush_name ELSE ? END WHERE id = ?`).bind(day, w, now, day, w, best, notes, name, name, id).run();
}

export async function lbSubmit(body, env, now) {
  let id = String((body && body.id) || '');
  if (!/^[a-z0-9]{16,40}$/.test(id)) return [400, { error: 'bad' }];
  await ensureTw(env);   // before rowFor, whose merge uses the newer columns
  id = await rowFor(env, body, now, id);   // a signed-in account: its own row, name and picture
  const md = body.md || {}, ph = body.ph || {};
  const v = {
    name: cleanName(body.name), gender: body.gender === 'f' ? 'f' : (body.gender === 'm' ? 'm' : ''),
    md_score: int(md.score, 50000000), md_stage: int(md.stage, 20), md_char: txt(md.char, 40),
    ph_texts: int(ph.texts, 1000), ph_clicks: int(ph.clicks, 100000000), ph_ach: int(ph.ach, 1000), ph_rare: txt(ph.rare, 20),
  };
  const week = weekOf(now);
  const tw = Number(ph.twk) === week ? int(ph.tw, 1000) : 0;   // only this week's count
  const hide = body.hide === true ? 1 : 0;
  const row = await env.DB.prepare('SELECT * FROM lb_players WHERE id = ?').bind(id).first();
  // hiding or showing applies at once, even within the 15 s pause below
  if (row && typeof body.hide === 'boolean' && (row.hidden || 0) !== hide) await env.DB.prepare('UPDATE lb_players SET hidden = ? WHERE id = ?').bind(hide, id).run();
  if (!row) {
    // first time: this week starts from what the device already has, the all-time board shows everything
    await env.DB.prepare(`INSERT INTO lb_players (id, name, gender, updated, week, md_score, md_stage, md_char, md_base,
      ph_texts, ph_clicks, ph_ach, ph_rare, ph_texts_base, ph_clicks_base, ph_ach_base, ph_tw, hidden)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, v.name, v.gender, now, week, v.md_score, v.md_stage, v.md_char, v.md_score,
        v.ph_texts, v.ph_clicks, v.ph_ach, v.ph_rare, v.ph_texts, v.ph_clicks, v.ph_ach, tw, hide).run();
    if (v.md_score || v.md_stage || v.ph_texts || v.ph_clicks || v.ph_ach) {   // a new row: it was just played
      await env.DB.prepare('UPDATE lb_players SET md_at = ?, ph_at = ? WHERE id = ?')
        .bind(v.md_score || v.md_stage ? now : 0, v.ph_texts || v.ph_clicks ? now : 0, id).run();
    }
    await saveRush(env, id, body.rush, now);
    await saveHosp(env, id, body.hosp, now);
    return [200, { ok: true }];
  }
  await saveRush(env, id, body.rush, now);
  await saveHosp(env, id, body.hosp, now);
  if (now - row.updated < 15000 && row.week === week) return [200, { ok: true, wait: true }];   // too soon
  // all-time values only go up (starting the texts over must not drop a student down the board)
  const keep = (k) => Math.max(row[k] || 0, v[k]);
  const n = { md_score: keep('md_score'), md_stage: keep('md_stage'), ph_texts: keep('ph_texts'), ph_clicks: keep('ph_clicks'), ph_ach: keep('ph_ach') };
  const newWeek = row.week !== week;   // a new week starts from last week's values
  const up = (...ks) => ks.some((k) => n[k] > (row[k] || 0));
  // (2026-12-08, owner: «الوقت مش حقيقي») «لعب» moves only when the game itself moved: texts or clicks. Achievements
  // also unlock from the rest of the site (the chick, the dashboard, the language button…), so they used to make a
  // plain visit look like play.
  const mdAt = up('md_score', 'md_stage') ? now : (row.md_at || 0), phAt = up('ph_texts', 'ph_clicks') ? now : (row.ph_at || 0);
  await env.DB.prepare(`UPDATE lb_players SET name = ?, gender = ?, updated = ?, week = ?, md_score = ?, md_stage = ?, md_char = ?,
      ph_texts = ?, ph_clicks = ?, ph_ach = ?, ph_rare = ?,
      md_base = ?, ph_texts_base = ?, ph_clicks_base = ?, ph_ach_base = ?, ph_tw = ?, md_at = ?, ph_at = ? WHERE id = ?`)
    .bind(v.name, v.gender, now, week, n.md_score, n.md_stage, v.md_char || row.md_char, n.ph_texts, n.ph_clicks, n.ph_ach, v.ph_rare || row.ph_rare,
      newWeek ? row.md_score : row.md_base, newWeek ? row.ph_texts : row.ph_texts_base,
      newWeek ? row.ph_clicks : row.ph_clicks_base, newWeek ? row.ph_ach : row.ph_ach_base,
      newWeek ? tw : Math.max(row.ph_tw || 0, tw), mdAt, phAt, id).run();
  return [200, { ok: true }];
}

export async function lbTop(body, env, now) {
  const b = BOARDS[body && body.board];
  if (!b) return [400, { error: 'bad' }];
  const week = weekOf(now);
  let id = String((body && body.id) || '');
  await ensureTw(env);
  if (/^[a-z0-9]{16,40}$/.test(id)) id = await rowFor(env, body, now, id);   // a signed-in account: its row
  const gain = body.board === 'texts' ? `MAX(${b.col} - ${b.base}, ph_tw)` : `${b.col} - ${b.base}`;
  const val = body.period === 'week' ? `(CASE WHEN week = ${week} THEN ${gain} ELSE 0 END)` : b.col;
  const extra = 'name, gender, md_stage, md_char, ph_rare';
  // an account's name and picture replace the device's name (lb_names)
  // 2026-12-03: «اعرض أكثر» on the page asks for the next 20 with `offset` (a multiple of 20, at most 980)
  const offset = Math.min(980, Math.max(0, Math.floor((Number(body.offset) || 0) / 20) * 20));
  const top = await env.DB.prepare(`SELECT p.id, COALESCE(n.name, p.name) AS name, p.gender, p.md_stage, p.md_char, p.ph_rare, n.avatar AS avatar, n.id IS NOT NULL AS acct, ${val} AS v
    FROM lb_players p LEFT JOIN lb_names n ON n.id = p.id WHERE ${val} > 0 AND p.hidden = 0 AND p.banned = 0 ORDER BY v DESC, p.updated ASC LIMIT 20 OFFSET ?`).bind(offset).all();
  const total = await env.DB.prepare(`SELECT COUNT(*) AS c FROM lb_players WHERE ${val} > 0 AND hidden = 0 AND banned = 0`).first();
  let me = null;
  if (/^[a-z0-9]{16,40}$/.test(id)) {
    const mine = await env.DB.prepare(`SELECT ${extra}, hidden, banned, ${val} AS v FROM lb_players WHERE id = ?`).bind(id).first();
    if (mine) {
      // the rank this student would have among the students shown (a hidden student is not on the board)
      const above = await env.DB.prepare(`SELECT COUNT(*) AS c, MIN(${val}) AS next FROM lb_players WHERE ${val} > ? AND hidden = 0 AND banned = 0`).bind(mine.v).first();
      me = { v: mine.v, rank: mine.v > 0 && !mine.hidden && !mine.banned ? (above.c || 0) + 1 : null, gap: above.c ? above.next - mine.v : 0, hidden: !!mine.hidden };
    }
  }
  const rows = (top.results || []).map((r) => ({ name: r.name, gender: r.gender, v: r.v, stage: r.md_stage, char: r.md_char, rare: r.ph_rare, me: r.id === id, avatar: r.avatar || '', acct: !!r.acct }));
  return [200, { rows, me, total: (total && total.c) || 0, offset, weekEnds: weekEnd(week) }];
}
