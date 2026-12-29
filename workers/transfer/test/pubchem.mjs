// The structure cards' way to PubChem, asked for real through the page's own code (apps/web/src/lib/moleculeIndex.js): the facts, the picture, and what a
// browser on another site needs (CORS). Run in GitHub Actions by exam.run: PubChem refuses some shared addresses with 503.
import fs from 'node:fs';
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const src = fs.readFileSync(new URL('../../../apps/web/src/lib/moleculeIndex.js', import.meta.url), 'utf8').replace(/^import .*$/m, '');
const M = await import('data:text/javascript,' + encodeURIComponent(src));
let bad = 0;
for (const [name, cid] of [['daptomycin', 21585658], ['tylosin', 5280440], ['4-aminosalicylic acid', 4649], ['(S)-ibuprofen', 39912], ['nosuchthingatall', null]]) {
  let line;
  try {
    const r = await M.fromPubChem(name);
    if (!r) line = [cid === null, 'none'];
    else { const p = await fetch(r.img, { headers: { origin: 'https://test.pharmaduck.com' } }), b = new Uint8Array(await p.arrayBuffer()); line = [r.cid === cid && !!r.f && r.mw > 0 && b[0] === 0x89, `${JSON.stringify(r)} · ${p.status} ${p.headers.get('content-type')} ${b.length} bytes · CORS ${p.headers.get('access-control-allow-origin')}`]; }
  } catch (e) { line = [false, e.message]; }
  if (!line[0]) bad++;
  console.log(line[0] ? 'pass' : 'FAIL', name, line[1]);
  await new Promise((ok) => { setTimeout(ok, 1000); });
}
process.exitCode = bad ? 1 : 0;
