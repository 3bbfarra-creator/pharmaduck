// Quack's kept and prepared answers that stand on a section of the notes this build changes (owner, 2026-12-23): staging.yml deletes
// them, and only them (deploy.yml does the same on the real site: LIVE_SITE). The notes that are live now are held against the new build by their hashes (duck/vh.json).
//   node duck-changed.mjs ids             how many sections changed, or none
//   node duck-changed.mjs sql kept.json   writes duck-changed.sql, prints how many answers go, or none
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const LIVE = `${process.env.LIVE_SITE || 'https://test.pharmaduck.com'}/duck/vh.json`, NEW = new URL('../../dist/apps/web/duck/vh.json', import.meta.url);
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

// the ids and the hashes of the live sections whose text is not in the new notes
export const changed = (old, now) => {
  const has = new Set(now), ids = new Set(), hs = new Set();
  old.forEach((h, i) => { if (!has.has(h)) { ids.add(i); hs.add(h); } });
  return { ids, hs };
};
// rows: [{ t: table, k, h: a prepared answer's section, v: a kept answer's sources, x: a hard one's sections }]
export const stale = (rows, { ids, hs }) => rows.filter((r) => (r.t === 'duck_ready' ? hs.has(r.h) || JSON.parse(r.x || '[]').some((h) => hs.has(h))
  : [JSON.parse(r.v || 'null')].flat().some((s) => s && ids.has(s.i))));   // a kept study search has an object there, no sections

async function main([cmd, file]) {
  const r = await fetch(`${LIVE}?t=${Date.now()}`);
  if (process.env.LIVE_SITE && (r.status === 404 || !/json/.test(r.headers.get('content-type') || ''))) { console.error('No Quack on that site yet.'); console.log('none'); return; }
  if (!r.ok) throw new Error('live notes: ' + r.status);
  const c = changed(await r.json(), JSON.parse(fs.readFileSync(NEW, 'utf8')));
  console.error(`${c.ids.size} sections changed: ${[...c.ids].join(', ')}`);
  if (cmd === 'ids') { console.log(c.ids.size || 'none'); return; }
  const rows = JSON.parse(fs.readFileSync(file, 'utf8')).flatMap((x) => x.results || []), bad = stale(rows, c), of = (t) => bad.filter((x) => x.t === t);
  const mark = (x) => /^(sec|hard):/.test(x.k);   // a section's own mark, not an answer
  console.error(`${of('duck_cache').length} kept answers and ${of('duck_ready').filter((x) => !mark(x)).length} prepared ones, of ${rows.length} rows, stand on them.`);
  if (!bad.length) { console.log('none'); return; }
  const sqls = [`DELETE FROM duck_cache WHERE k LIKE 'https://duck.cache/ready-list%';`];   // the list of suggestions, made again from what is left
  for (const t of ['duck_cache', 'duck_ready', 'duck_sim']) {
    const ks = (t === 'duck_sim' ? bad : of(t)).map((x) => q(x.k));
    for (let i = 0; i < ks.length; i += 300) sqls.push(`DELETE FROM ${t} WHERE k IN (${ks.slice(i, i + 300).join(', ')});`);
  }
  fs.writeFileSync(new URL('./duck-changed.sql', import.meta.url), sqls.join('\n') + '\n');
  console.log(bad.filter((x) => !mark(x)).length || 'none');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
