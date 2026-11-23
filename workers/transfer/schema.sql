CREATE TABLE IF NOT EXISTS transfers (
  code    TEXT PRIMARY KEY,
  data    TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS transfers_created ON transfers (created);
