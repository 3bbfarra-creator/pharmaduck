/// <reference path="../pb_data/types.d.ts" />
// «نقل تقدمي» short codes (2026-11-20).
// POST /api/pd/transfer        {data: "PD1.…"} → {code: "K7M2QX", minutes: 30}   keeps the progress for 30 minutes
// POST /api/pd/transfer/redeem {code: "K7M2QX"} → {data: "PD1.…"}               gives it back once, then deletes it
// The "transfers" collection has no public rules, so only these two routes can reach it. Old codes are cleared on every new one.

routerAdd("POST", "/api/pd/transfer", (e) => {
  const body = e.requestInfo().body || {};
  const data = String(body.data || "");
  if (data.length > 2000000 || !/^PD[01]\.[A-Za-z0-9_-]+$/.test(data)) return e.json(400, { error: "bad" });

  const cutoff = new Date(Date.now() - 30 * 60 * 1000).toISOString().replace("T", " ");
  try { e.app.db().newQuery("DELETE FROM transfers WHERE created < {:t}").bind({ t: cutoff }).execute(); } catch (err) { /* nothing to clear */ }

  const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";   // no 0/O, 1/I/L: easy to read and type
  const col = e.app.findCollectionByNameOrId("transfers");
  for (let tries = 0; tries < 8; tries++) {
    let code = "";
    for (let i = 0; i < 6; i++) code += ABC[Math.floor(Math.random() * ABC.length)];
    try { e.app.findFirstRecordByData("transfers", "code", code); continue; } catch (err) { /* free code */ }
    const rec = new Record(col);
    rec.set("code", code);
    rec.set("data", data);
    e.app.save(rec);
    return e.json(200, { code: code, minutes: 30 });
  }
  return e.json(500, { error: "busy" });
});

routerAdd("POST", "/api/pd/transfer/redeem", (e) => {
  const body = e.requestInfo().body || {};
  const code = String(body.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length !== 6) return e.json(400, { error: "bad" });
  let rec;
  try { rec = e.app.findFirstRecordByData("transfers", "code", code); } catch (err) { return e.json(404, { error: "none" }); }
  const age = Date.now() - new Date(String(rec.get("created")).replace(" ", "T")).getTime();
  const data = rec.get("data");
  e.app.delete(rec);
  if (!(age >= 0 && age <= 30 * 60 * 1000)) return e.json(404, { error: "old" });
  return e.json(200, { data: data });
});
