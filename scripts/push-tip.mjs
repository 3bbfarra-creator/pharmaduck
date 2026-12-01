#!/usr/bin/env node
/* «معلومة صيدلانية» (2026-11-28): prints the pharmacy tip for the current 12-hour slot as JSON {title, body, url, tag}.
   Two a day since 2026-11-29 (10:30 and 18:30 Palestine time): the slots are 00-12 and 12-24 UTC, one run in each,
   so every run moves to the next tip and none is skipped.
   Used by .github/workflows/notify.yml on its schedule. It writes no new medical text: every tip comes from data the site
   already checked against its sources:
     - the 146 pairs of «تداخل ولا آمن؟» with their reasons (apps/web/public/games/ddi-data*.js)
     - the CYP guide (ddi-cyp-data.js, from the FDA table)
     - «دليل الحامل» (apps/web/src/data/pregnancySafe.js)
   The order is fixed (a seeded shuffle), so the tips rotate through everything before any repeats (~105 days).
     node scripts/push-tip.mjs            the tip for now
     node scripts/push-tip.mjs --all      every tip in order (to read them through)
     node scripts/push-tip.mjs --slot 12  the tip of a given slot
     node scripts/push-tip.mjs --module   the list for the worker (it sends the tips itself since 2026-11-30, on time) */
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const games = path.join(root, 'apps/web/public/games');
const ctx = { window: {} };
vm.createContext(ctx);
['ddi-data.js', 'ddi-data-2.js', 'ddi-cyp-data.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(games, f), 'utf8'), ctx));
const D = ctx.window.PD_DDI;
const { PREG_GROUPS, PREG_CAUTION } = await import(pathToFileURL(path.join(root, 'apps/web/src/data/pregnancySafe.js')).href);

// a small seeded shuffle, so the order never changes between runs
function shuffled(list, seed) {
  const a = list.slice();
  let x = seed;
  const r = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const SEV = ['آمنين مع بعض', 'في تداخل، انتبه', 'تداخل خطير'];   // no emoji in notifications (2026-12-01)
const ISO = (x) => `\u2068${x}\u2069`;   // keeps the English names together inside an Arabic line
const pairs = shuffled(D.p, 2026).map(([a, b, k]) => ({
  title: `${SEV[D.g[k][0]]} • ${ISO(`${a} + ${b}`)}`,
  body: D.g[k][1],
  url: '/interaction-or-safe',
}));

const LV = { i: ['', 'مثبط ضعيف', 'مثبط متوسط', 'مثبط قوي'], n: ['', 'محفّز ضعيف', 'محفّز متوسط', 'محفّز قوي'], s: ['', '', 'ركيزة متوسطة الحساسية', 'ركيزة حساسة'] };
const cyp = shuffled(Object.keys(D.cyp.d), 7).map((n) => ({
  title: `CYP • ${ISO(n)}`,
  body: `${D.ar[n] || n}: ` + D.cyp.d[n].map((r) => `${LV[r[1]][r[2]]} لـ CYP${r[0]}`).join('، ') + '. افحص أي دواءين بدليل CYP.',
  url: '/interaction-or-safe',
}));

const preg = shuffled([
  ...PREG_GROUPS.flatMap((g) => g.items.map((it) => ({
    title: `آمن للحامل • ${ISO(it.g)}`,
    body: g.rx
      ? `${it.ar}: من الأدوية اللي بتعتبر آمنة عموماً بالحمل، بس بوصفة طبيب${it.note ? `. ${it.note}` : ''}.`
      : `${it.ar}: من أدوية ${g.ar} اللي بتعتبر آمنة عموماً بالحمل${it.note ? `. ${it.note}` : ''}.`,
    url: '/?tab=drugs&guide=preg',
  }))),
  ...PREG_CAUTION.map((it) => ({
    title: `بشروط للحامل • ${ISO(it.g)}`,
    body: `${it.ar}: ${it.note}.`,
    url: '/?tab=drugs&guide=preg',
  })),
], 11);

// mix: mostly interaction pairs, with a CYP fact and a pregnancy tip woven in
const tips = [];
for (let i = 0, c = 0, p = 0; i < pairs.length || c < cyp.length || p < preg.length; i++) {
  if (i < pairs.length) tips.push(pairs[i]);
  if (i % 4 === 1 && c < cyp.length) tips.push(cyp[c++]);
  if (i % 4 === 3 && p < preg.length) tips.push(preg[p++]);
  if (i >= pairs.length && c < cyp.length) tips.push(cyp[c++]);
  if (i >= pairs.length && p < preg.length) tips.push(preg[p++]);
}

const arg = process.argv.slice(2);
if (arg[0] === '--module') {   // the worker's copy (workers/transfer/src/tips.js, made by deploy.yml before each deploy)
  process.stdout.write('// Made by scripts/push-tip.mjs --module. Do not edit.\nexport const TIPS = ' + JSON.stringify(tips.map(({ title, body, url }) => [title, body, url])) + ';\n');
} else if (arg[0] === '--all') {
  tips.forEach((t, i) => console.log(`${i}\t${t.title}\n\t${t.body}`));
  console.error(`${tips.length} tips · ${(tips.length / 2).toFixed(0)} days before a repeat`);
} else {
  const slot = arg[0] === '--slot' ? Number(arg[1]) : Math.floor(Date.now() / (12 * 3600e3));
  const t = tips[((slot % tips.length) + tips.length) % tips.length];
  process.stdout.write(JSON.stringify({ ...t, tag: 'pd-tip' }) + '\n');
}
