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
  ph_ach_base    INTEGER NOT NULL DEFAULT 0,
  ph_tw          INTEGER NOT NULL DEFAULT 0,   -- texts collected this week, counted on the device (2026-12-01)
  hidden         INTEGER NOT NULL DEFAULT 0,   -- «إخفاء تقدمي»: kept, but not shown to others (2026-12-05)
  banned         INTEGER NOT NULL DEFAULT 0,   -- hidden by the owner from «لوحة الأدمن» (2026-12-05)
  rush_day       INTEGER NOT NULL DEFAULT 0,   -- «الصيدلية مزحومة» (2026-12-06), «لوحة الأدمن» only: day reached
  rush_w         INTEGER NOT NULL DEFAULT 0,   --   money (₪)
  rush_best      INTEGER NOT NULL DEFAULT 0,   --   best day (₪)
  rush_notes     INTEGER NOT NULL DEFAULT 0,   --   mistakes in «دفتر الأغلاط»
  rush_name      TEXT NOT NULL DEFAULT '',     --   the pharmacy's name on its sign
  md_at          INTEGER NOT NULL DEFAULT 0,   -- (2026-12-06) when Mega Duck progress last went up (updated = last visit)
  ph_at          INTEGER NOT NULL DEFAULT 0,   --   «أن تكون صيدلياً»
  rush_at        INTEGER NOT NULL DEFAULT 0    --   «الصيدلية مزحومة»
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

-- «حسابي» accounts (2026-11-29, src/account.js). uname = the comparison key of the username (lowercase, Arabic letters
-- unified, no spaces/_/./-); display = as typed. pw = PBKDF2 hash. recovery = SHA-256 of the recovery code.
-- save = the account's progress (same "PD1.…" format as «نقل تقدمي»); save_ver goes up by one on every save.
CREATE TABLE IF NOT EXISTS accounts (
  id        TEXT PRIMARY KEY,
  uname     TEXT NOT NULL UNIQUE,
  display   TEXT NOT NULL,
  pw        TEXT NOT NULL,
  email     TEXT,
  email_ok  INTEGER NOT NULL DEFAULT 0,
  recovery  TEXT,
  created   INTEGER NOT NULL,
  save      TEXT,
  save_ver  INTEGER NOT NULL DEFAULT 0,
  save_at   INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS accounts_email ON accounts (email) WHERE email IS NOT NULL;

-- signed-in devices: SHA-256 of the token the device keeps
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  account    TEXT NOT NULL,
  created    INTEGER NOT NULL,
  seen       INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_account ON sessions (account);

-- 6-digit email codes (kind = confirm | reset), SHA-256 only, 15 minutes, 5 tries
CREATE TABLE IF NOT EXISTS auth_codes (
  account   TEXT NOT NULL,
  kind      TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  created   INTEGER NOT NULL,
  tries     INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (account, kind)
);

-- tries per username / network, so passwords can't be guessed fast
CREATE TABLE IF NOT EXISTS auth_tries (
  k     TEXT PRIMARY KEY,
  n     INTEGER NOT NULL,
  since INTEGER NOT NULL
);

-- (2026-11-29) an account's profile picture (one of AVATARS in src/account.js)
CREATE TABLE IF NOT EXISTS acct_profile (
  account TEXT PRIMARY KEY,
  avatar  TEXT NOT NULL DEFAULT ''
);
-- leaderboard rows that belong to a signed-in account: shown with the account's name (✓) and picture
-- (2026-12-06) site visits for «لوحة الأدمن» (src/visits.js): per Palestine day, and which devices came (kept 8 days)
CREATE TABLE IF NOT EXISTS visit_day (day TEXT PRIMARY KEY, visits INTEGER NOT NULL DEFAULT 0, uniq INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS visit_dev (day TEXT NOT NULL, dev TEXT NOT NULL, PRIMARY KEY (day, dev));
-- (2026-12-12) «الزيارات الكلي»: one row (k = 1), never cleaned; src/visits.js seeds it once from visit_day, then +1 per visit
CREATE TABLE IF NOT EXISTS visit_total (k INTEGER PRIMARY KEY, visits INTEGER NOT NULL DEFAULT 0, since TEXT NOT NULL);
-- (2026-12-12) visitors of «الزيارات الكلي»: every device ever seen, never cleaned (filled from visit_dev by src/visits.js)
CREATE TABLE IF NOT EXISTS visit_seen (dev TEXT PRIMARY KEY, first TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS lb_names (
  id      TEXT PRIMARY KEY,
  account TEXT NOT NULL,
  name    TEXT NOT NULL,
  avatar  TEXT NOT NULL DEFAULT ''
);
-- (2026-12-29) the device an account was made on: one account a device (src/account.js signup)
CREATE TABLE IF NOT EXISTS acct_dev (dev TEXT PRIMARY KEY, account TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS lb_names_account ON lb_names (account);

-- (2026-11-30) a photo the student uploaded (base64 of a small JPEG/PNG/WebP), served at GET /acct/pic/<pid>
CREATE TABLE IF NOT EXISTS acct_photo (
  account TEXT PRIMARY KEY,
  pid     TEXT NOT NULL UNIQUE,
  mime    TEXT NOT NULL,
  data    TEXT NOT NULL,
  at      INTEGER NOT NULL
);

-- The twice-a-day tip being sent by the worker's cron (2026-11-30): one row per 12-hour slot, sent 40 a minute.
CREATE TABLE IF NOT EXISTS push_job (
  slot    INTEGER PRIMARY KEY,
  title   TEXT NOT NULL,
  body    TEXT NOT NULL DEFAULT '',
  url     TEXT NOT NULL DEFAULT '/',
  tag     TEXT NOT NULL DEFAULT 'pd-tip',
  after   TEXT NOT NULL DEFAULT '',
  log_id  INTEGER,
  started INTEGER NOT NULL,
  sent    INTEGER NOT NULL DEFAULT 0,
  gone    INTEGER NOT NULL DEFAULT 0,
  failed  INTEGER NOT NULL DEFAULT 0,
  done    INTEGER NOT NULL DEFAULT 0
);

-- (2026-12-04) «مشروع المجموعة»: the graduation-project helper shared by a group (src/group.js)
CREATE TABLE IF NOT EXISTS rg_group (
  id     TEXT PRIMARY KEY,
  code   TEXT NOT NULL UNIQUE,
  owner  TEXT NOT NULL,
  data   TEXT NOT NULL,
  ver    INTEGER NOT NULL DEFAULT 1,
  at     INTEGER NOT NULL,
  by     TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS rg_member (
  grp     TEXT NOT NULL,
  account TEXT NOT NULL,
  joined  INTEGER NOT NULL,
  PRIMARY KEY (grp, account)
);
CREATE INDEX IF NOT EXISTS rg_member_account ON rg_member (account);

-- (2026-12-05) «ابعت السؤال»: questions the graduation-project helper had no answer for (src/asks.js). No names.
CREATE TABLE IF NOT EXISTS rg_ask (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  q     TEXT NOT NULL,
  step  TEXT NOT NULL DEFAULT '',
  part  TEXT NOT NULL DEFAULT '',
  type  TEXT NOT NULL DEFAULT '',
  at    INTEGER NOT NULL,
  done  INTEGER NOT NULL DEFAULT 0     -- «تم» in «لوحة الأدمن» (2026-12-05)
);
CREATE TABLE IF NOT EXISTS rg_ask_limit (
  hour  TEXT NOT NULL,
  at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rg_ask_limit_hour ON rg_ask_limit (hour);

-- (2026-12-08) «فريق التشخيص»: rooms of up to 3 students solving one case of the «مستشفى البطة» diagnosis ward (src/hxteam.js)
CREATE TABLE IF NOT EXISTS hx_room (
  id     TEXT PRIMARY KEY,
  code   TEXT NOT NULL UNIQUE,
  owner  TEXT NOT NULL,
  data   TEXT NOT NULL,
  ver    INTEGER NOT NULL DEFAULT 1,
  at     INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS hx_member (
  room    TEXT NOT NULL,
  account TEXT NOT NULL,
  joined  INTEGER NOT NULL,
  PRIMARY KEY (room, account)
);
CREATE INDEX IF NOT EXISTS hx_member_account ON hx_member (account);

-- «أعضاء الموقع» (2026-12-13, src/members.js): the name a device without an account typed on the site (pdx_name)
CREATE TABLE IF NOT EXISTS guest_names (dev TEXT PRIMARY KEY, name TEXT NOT NULL, seen INTEGER NOT NULL);

-- «تعديلات المطورين» (2026-12-13, src/tweaks.js): a card's icon/name/line/hidden set by a developer, and every change
CREATE TABLE IF NOT EXISTS site_tweaks (target TEXT PRIMARY KEY, icon TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '',
  sub TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0, by TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tweak_log (id INTEGER PRIMARY KEY AUTOINCREMENT, target TEXT NOT NULL, what TEXT NOT NULL, by TEXT NOT NULL, at INTEGER NOT NULL);
-- «وضع التعديل» v2 (2026-12-13, src/tweaks.js): every change as a draft (seen by developers) or live (published by the owner)
CREATE TABLE IF NOT EXISTS tw_items (target TEXT NOT NULL, stage TEXT NOT NULL, icon TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '',
  sub TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL DEFAULT '', gone INTEGER NOT NULL DEFAULT 0,
  by TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL, PRIMARY KEY (target, stage));
-- «ابني تحدي» (2026-12-13, src/devchal.js): challenges built on the site by developers (draft) and published by the owner (live)
CREATE TABLE IF NOT EXISTS dev_chal (slug TEXT NOT NULL, stage TEXT NOT NULL, title TEXT NOT NULL, en TEXT NOT NULL DEFAULT '',
  grp TEXT NOT NULL DEFAULT '', icon TEXT NOT NULL DEFAULT '', data TEXT NOT NULL, by TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL, tgt TEXT NOT NULL DEFAULT '', PRIMARY KEY (slug, stage));
-- (2026-12-14) tgt: the challenge a «لعبة جوّا تحدي» sits in; older databases get it from devchal.js ensure() (ALTER)
-- «نسخ سابقة» (2026-12-19, src/devchal.js): the versions saves replaced, the last 15 per slug; stage 'trial' in dev_chal is the copy developers try on the site
CREATE TABLE IF NOT EXISTS dev_chal_hist (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, title TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL, by TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS dev_chal_hist_slug ON dev_chal_hist (slug, id);
-- (2026-12-23) the two items published before «الرابط» and «صورة الغلاف» existed; only where nothing was set yet
UPDATE dev_chal SET data = json_set(data, '$.link', 'library') WHERE slug = 'x-1hl3ucy' AND json_extract(data, '$.link') IS NULL;
UPDATE dev_chal SET data = json_set(data, '$.cover', '/og/library.jpg') WHERE slug = 'x-1hl3ucy' AND json_extract(data, '$.cover') IS NULL;
UPDATE dev_chal SET data = json_set(data, '$.cover', '/og/biopharmaceutics.jpg') WHERE slug = 'u-biopharmaceutics-pharmacokinetics' AND json_extract(data, '$.cover') IS NULL;
-- «اسأل البطة» (2026-12-20, src/duck.js): questions a day per device/network, and the Drive library's text for search
-- (filled by duck-read.mjs; duck_word = which pieces have a word, src/duckLib.js)
CREATE TABLE IF NOT EXISTS duck_use (who TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL,
  prop INTEGER NOT NULL DEFAULT 0, deck INTEGER NOT NULL DEFAULT 0, exam INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (who, day));   -- the three: ensure() in src/duck.js adds them to an older table
CREATE TABLE IF NOT EXISTS duck_piece (id INTEGER PRIMARY KEY, s TEXT NOT NULL, c TEXT NOT NULL, h TEXT NOT NULL, r TEXT NOT NULL, t TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS duck_word (b INTEGER PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS duck_near (h TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS duck_sim (w TEXT NOT NULL, k TEXT NOT NULL, q TEXT NOT NULL, PRIMARY KEY (w, k)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS duck_open (k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS duck_meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
-- Quack's trust (owner, 2026-12-21, src/duckTrust.js): each notes section's vector by its text hash (search by meaning),
-- the students' «بلّغ عن غلط», and the developers' corrections (k = the question's folded words + mode)
CREATE TABLE IF NOT EXISTS duck_vec (h TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS duck_report (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, k TEXT NOT NULL, q TEXT NOT NULL, a TEXT NOT NULL, by TEXT, mode TEXT, note TEXT, who TEXT, state TEXT NOT NULL DEFAULT 'new');
CREATE TABLE IF NOT EXISTS duck_fix (k TEXT PRIMARY KEY, q TEXT NOT NULL, mode TEXT, a TEXT NOT NULL, at INTEGER NOT NULL, who TEXT);
-- Quack's kept answers and searches (2026-12-22, src/duckStore.js): k = a hashed key, till = when it ends
CREATE TABLE IF NOT EXISTS duck_cache (k TEXT PRIMARY KEY, v TEXT NOT NULL, till INTEGER NOT NULL);
-- the answers Quack prepares at night (2026-12-22, src/duckReady.js): k = the question's key, h = its section's hash, v = the answer
CREATE TABLE IF NOT EXISTS duck_ready (k TEXT PRIMARY KEY, h TEXT NOT NULL, q TEXT NOT NULL, v TEXT, bad INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL DEFAULT 0);
-- «شو ما فهم» (owner, 2026-12-22, src/duckMind.js): messages Quack did not understand, no name, account or device; want = the right reading
CREATE TABLE IF NOT EXISTS duck_miss (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, q TEXT NOT NULL UNIQUE, prev TEXT, what TEXT NOT NULL, did TEXT, n INTEGER NOT NULL DEFAULT 1, want TEXT, state TEXT NOT NULL DEFAULT 'new');
-- where Workers AI's free neurons go, one row a day (2026-12-24, src/duckNeurons.js)
CREATE TABLE IF NOT EXISTS duck_ai (day TEXT PRIMARY KEY, v TEXT NOT NULL);
