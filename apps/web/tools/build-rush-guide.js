#!/usr/bin/env node
/* Builds public/games/rush-guide-data.js (window.PD_RUSH_GUIDE) from the drug guide (src/data/drugs.json), for the
   «الصيدلي الجامد» orders that use the guide's trade names (2026-11-28). Run it again whenever the guide gets new brands:
     node tools/build-rush-guide.js
   The guide has no strengths, so these orders only ask for the active ingredient, the maker (🇵🇸) or the form (syrup/drops);
   the strength-exact orders keep using PD_PRO (rush-pro-data*.js).
   Left out: brands whose name is also a PD_PRO trade name (that one has its own strength there), names used for two
   different actives, and the classes «مستشفى» / «أورام» / «بدون اسم علمي». */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.join(here, '..');
const guide = JSON.parse(fs.readFileSync(path.join(web, 'src/data/drugs.json'), 'utf8'));
const proText = ['rush-pro-data.js', 'rush-pro-data-2.js'].map((f) => fs.readFileSync(path.join(web, 'public/games', f), 'utf8')).join('\n');
const proNames = new Set([...proText.matchAll(/\["([^"]+)","[a-z0-9]+","(?:eg|ps)"/g)].map((m) => m[1].toLowerCase()));

const SKIP_CLASS = new Set(['unk', 'hosp', 'onco']);
// the four Palestinian makers the guide names; a brand's maker becomes p0..p3
const MAKERS = [
  ['Beit Jala Pharmaceutical (Palestine)', 'بيت جالا للأدوية'],
  ['Jerusalem Pharmaceuticals – JePharm (Palestine)', 'القدس للأدوية (JePharm)'],
  ['Birzeit Pharmaceutical – BPC (Palestine)', 'بيرزيت للأدوية (BPC)'],
  ['Pharmacare (Palestine)', 'فارماكير'],
];

// a brand name used for two different actives is ambiguous: skip it everywhere
const seen = new Map();
for (const d of guide.drugs) for (const b of d.b) {
  const k = b.n.trim().toLowerCase();
  if (!seen.has(k)) seen.set(k, new Set());
  seen.get(k).add(d.g);
}

const out = [];
let brands = 0;
for (const d of guide.drugs) {
  if (SKIP_CLASS.has(d.c)) continue;
  const list = [];
  for (const b of d.b) {
    const n = b.n.trim(), k = n.toLowerCase();
    if (!n || proNames.has(k) || seen.get(k).size > 1) continue;
    const mi = MAKERS.findIndex((m) => m[0] === b.m);
    const origin = mi >= 0 ? 'p' + mi : (b.m ? 'f' : '');   // p0-p3 Palestinian, f foreign maker known, '' maker not in the guide
    list.push([n, (b.f || []).join('|'), origin]);
  }
  if (list.length) { out.push([d.g, d.c, list]); brands += list.length; }
}

const body = `/* «الصيدلي الجامد»: trade names from the drug guide (src/data/drugs.json v${guide.v}), built by tools/build-rush-guide.js — do not edit by hand.
   a = [active, class, [[brand, forms "A|B", origin]]]; origin p0-p3 = Palestinian maker (mk), f = foreign maker, '' = maker unknown.
   ${out.length} actives, ${brands} brands. Used by rush-pro.js for the orders that need no strength. */
window.PD_RUSH_GUIDE = ${JSON.stringify({ mk: MAKERS.map((m) => m[1]), a: out })};
`;
fs.writeFileSync(path.join(web, 'public/games/rush-guide-data.js'), body);
console.log(`rush-guide-data.js: ${out.length} actives, ${brands} brands, ${(body.length / 1024).toFixed(0)} KB`);
