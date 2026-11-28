CREATE TABLE IF NOT EXISTS transfers (
  code    TEXT PRIMARY KEY,
  data    TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS transfers_created ON transfers (created);

-- Leaderboard (2026-11-26): one row per device (a random id kept on the device). All-time values only go up;
-- *_base = the value when this week started, so this week = value - base.
CREATE TABLE IF NOT EXISTS lb_players (
  id             TEXT PRIMARY KEY,
  name           TEXT NOT NULL DEFAULT '',
  gender         TEXT NOT NULL DEFAULT '',
  updated        INTEGER NOT NULL,
  week           INTEGER NOT NULL,
  md_score       INTEGER NOT NULL DEFAULT 0,
  md_stage       INTEGER NOT NULL DEFAULT 0,
  md_char        TEXT NOT NULL DEFAULT '',
  md_base        INTEGER NOT NULL DEFAULT 0,
  ph_texts       INTEGER NOT NULL DEFAULT 0,
  ph_clicks      INTEGER NOT NULL DEFAULT 0,
  ph_ach         INTEGER NOT NULL DEFAULT 0,
  ph_rare        TEXT NOT NULL DEFAULT '',
  ph_texts_base  INTEGER NOT NULL DEFAULT 0,
  ph_clicks_base INTEGER NOT NULL DEFAULT 0,
  ph_ach_base    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS lb_md ON lb_players (md_score);
CREATE INDEX IF NOT EXISTS lb_texts ON lb_players (ph_texts);
CREATE INDEX IF NOT EXISTS lb_clicks ON lb_players (ph_clicks);
CREATE INDEX IF NOT EXISTS lb_ach ON lb_players (ph_ach);

-- One-time secret codes for «أن تكون صيدلياً» (2026-11-27): one use for everybody, the first device takes it.
-- The code text lives only here (never in the site's JavaScript). INSERT OR IGNORE keeps a used code used on every deploy.
CREATE TABLE IF NOT EXISTS secret_codes (
  code     TEXT PRIMARY KEY,
  clicks   INTEGER NOT NULL DEFAULT 0,
  used_by  TEXT,
  used_name TEXT,
  used_at  INTEGER
);
INSERT OR IGNORE INTO secret_codes (code, clicks) VALUES ('FARAJ', 15348);

-- Notifications (2026-11-28): one row per browser that tapped «🔔 فعّل الإشعارات». endpoint = the address at the
-- browser's push service (Google/Apple/Mozilla); p256dh + auth = that browser's keys for encrypting the message.
-- Rows are deleted when the push service says the browser turned notifications off (404/410).
CREATE TABLE IF NOT EXISTS push_subs (
  endpoint TEXT PRIMARY KEY,
  p256dh   TEXT NOT NULL,
  auth     TEXT NOT NULL,
  created  INTEGER NOT NULL
);

-- Every notification sent (2026-11-28), newest shown in the site's 🔔 list (POST /push/list returns the last 20).
CREATE TABLE IF NOT EXISTS push_log (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body  TEXT NOT NULL DEFAULT '',
  url   TEXT NOT NULL DEFAULT '/',
  sent  INTEGER NOT NULL
);
