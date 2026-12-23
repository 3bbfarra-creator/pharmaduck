// «امتحان الفهم» through the chat's own /duck/route, as a student's message goes: node rexam.mjs <out> (BASE=…)
import fs from 'node:fs';
const W = '/home/user/pharmaduck/apps/web/src/lib/', B = process.env.BASE || 'http://localhost:8787', out = process.argv[2];
const U = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(W + 'duckUnderstand.js', 'utf8').replace(/^import .*$/gm, '')));
let hintOf = () => ''; try { ({ hintOf } = await import(W + 'duckHint.js')); } catch (e) { console.log('no hint', e.message.slice(0, 200)); }
const id = 'rexam' + Date.now().toString(36), res = [];
for (const row of U.EXAM) {
  const o = row[2] || {}, hint = hintOf(row[0]); let x = null;
  for (let k = 0; k < 3 && !x; k++) { try { const r = await fetch(B + '/duck/route', { method: 'POST', headers: { origin: process.env.BASE ? 'https://test.pharmaduck.com' : 'http://localhost:4173', 'content-type': 'application/json' }, body: JSON.stringify({ id, q: row[0], h: o.h, cards: o.cards, file: o.file, hint: hint || undefined, how: o.set || undefined }) }); const j = await r.json(); if (r.status === 200) x = j; else { console.log(r.status, JSON.stringify(j)); await new Promise((z) => setTimeout(z, 6000)); } } catch (e) { await new Promise((z) => setTimeout(z, 4000)); } }
  const plain = x && x.sure !== 2 && x.steps && x.steps.length === 1 && x.steps[0].do === 'answer';
  const m = U.mark(row, plain && hint ? { steps: [{ do: hint }] } : x);
  res.push({ q: row[0], want: row[1], ok: m.ok, got: m.got, sure: x && x.sure, say: x && x.say, quick: x && x.quick, none: !x });
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  await new Promise((z) => setTimeout(z, 1500));
}
console.log('done', res.filter((x) => x.ok).length, 'of', res.length);
