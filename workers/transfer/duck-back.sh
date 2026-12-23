#!/usr/bin/env bash
# The way back from the load that took the exams out of Quack's library (owner, 2026-12-23). Run by duck-read.yml, never by hand:
#   save  the tables as they are, once, checked by going forward and back on a copy here; kept in .duck-cache, encrypted (this repository is public)
#   back  puts them back in the test site's D1; answers kept since then stay
set -eo pipefail
W="npx --yes wrangler@4"; DB="pharmaduck-test"; C="wrangler.test.toml"; KEEP=".duck-cache/before-exams.tgz.enc"
INDEX="duck_piece duck_word duck_near duck_meta"; ANSWERS="duck_cache duck_ready duck_sim"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
crypt() { openssl enc "$@" -aes-256-cbc -pbkdf2 -pass env:DUCK_SA_KEY; }
counts() { echo "SELECT $(for t in $INDEX $ANSWERS; do printf "'%s ' || (SELECT COUNT(*) FROM %s) || ' ' || " "$t" "$t"; done)'' AS n"; }
# restore.sql out of the saved tables: the index whole, the answers only where they are missing
restore() {
  for t in $INDEX; do echo "DELETE FROM $t;"; cat "$1/$t.sql"; done
  for t in $ANSWERS; do sed "s/^INSERT INTO/INSERT OR IGNORE INTO/" "$1/$t.sql"; done
}
hold() { for t in $INDEX $ANSWERS; do sqlite3 "$1" ".mode insert" "SELECT * FROM $t ORDER BY 1, 2;" | sha256sum; done; }

if [ "$1" = save ]; then
  [ -s "$KEEP" ] && { echo "The way back is kept already."; exit 0; }
  mkdir "$T/b"
  for t in $INDEX $ANSWERS; do $W d1 export $DB --remote -y --no-schema --table=$t --output="$T/b/$t.sql" -c $C > /dev/null; done
  there=$($W d1 execute $DB --remote --json -c $C --command "$(counts)" | jq -r '.[0].results[0].n')
  sqlite3 "$T/a.db" < schema.sql; cat "$T"/b/*.sql | sqlite3 "$T/a.db"
  here=$(sqlite3 "$T/a.db" "$(counts)")
  [ "$there" = "$here" ] || { echo "::error::The copy is not whole. D1: $there · copy: $here"; exit 1; }
  # forward and back on the copy
  was=$(hold "$T/a.db"); [ -f duck-stale.sql ] && sqlite3 "$T/a.db" < duck-stale.sql; sqlite3 "$T/a.db" < duck-lib.sql
  after=$(sqlite3 "$T/a.db" "$(counts)"); [ "$was" != "$(hold "$T/a.db")" ] || { echo "::error::The load changed nothing on the copy"; exit 1; }
  restore "$T/b" > "$T/restore.sql"; sqlite3 "$T/a.db" < "$T/restore.sql"
  [ "$was" = "$(hold "$T/a.db")" ] || { echo "::error::Going back does not give the same tables"; exit 1; }
  cp .duck-cache/loaded.json "$T/b/"; mark=$($W d1 time-travel info $DB --json -c $C | jq -r '.bookmark // empty')
  tar cz -C "$T" b | crypt -out "$KEEP"
  echo "Way back saved and tried on a copy ($(du -h "$KEEP" | cut -f1)). Before: $here· after the load: $after· Time Travel bookmark: ${mark:-none}" | tee -a "$GITHUB_STEP_SUMMARY"
else
  crypt -d -in "$KEEP" | tar xz -C "$T"
  want=$(jq -r '"index:" + .hash' "$T/b/loaded.json")
  [ "$want" = "$2" ] && { echo "D1 is as it was already."; exit 0; }
  restore "$T/b" > "$T/restore.sql"
  $W d1 execute $DB --remote --yes --file="$T/restore.sql" -c $C
  cp "$T/b/loaded.json" .duck-cache/loaded.json
  echo "Quack's library and its kept answers are back as they were before the exams went out." | tee -a "$GITHUB_STEP_SUMMARY"
fi
