/* The site's molecules by name, for the structure cards of «اسأل البطة» (owner, 2026-12-29; components/StructureCard.jsx).
   /duck/mols.json (tools/build-duck-index.mjs) has the names and facts of all the packs; a pack's atoms (/challenge/<file>.js) are fetched only when one of
   its molecules is drawn. What the site does not have comes from PubChem by its name, which is all that is sent. */
import { loadFile } from '@/lib/xpDoors';

const PACKS = {
  med: ['medchem-data', 'PD_MED_MOLS', '/medchem/1'], med2: ['medchem2-data', 'PD_MED2_MOLS', '/medchem/2'], med3: ['medchem3-data', 'PD_MED3_MOLS', '/medchem/3'],
  org: ['organic-data', 'PD_ORG_MOLS', '/organic/1'], org2: ['organic2-data', 'PD_ORG2_MOLS', '/organic/2'], org3: ['organic3-data', 'PD_ORG3_MOLS', '/organic/iupac'],
};
export const CARDS = 3;
// other names of a molecule the packs have, by its English name there
const ALSO = {
  paracetamol: 'acetaminophen|apap|براسيتامول|اسيتامينوفين|بنادول|أكامول', albuterol: 'salbutamol|فنتولين', epinephrine: 'adrenaline|ادرينالين', norepinephrine: 'noradrenaline|نورادرينالين', meperidine: 'pethidine|بيثيدين',
  aspirin: 'acetylsalicylic acid|asa|أسبرين|اسبيرين', isoproterenol: 'isoprenaline', phenobarbital: 'phenobarbitone', acyclovir: 'aciclovir', 'penicillin g': 'benzylpenicillin|benzyl penicillin', 'penicillin v': 'phenoxymethylpenicillin',
  'acetic acid': 'ethanoic acid', acetone: 'propanone|2-propanone', formaldehyde: 'methanal', acetaldehyde: 'ethanal', toluene: 'methylbenzene', aniline: 'aminobenzene', chloroform: 'trichloromethane', biperiden: 'بيبيريدين|بايبيريدين', ethanol: 'ethyl alcohol|ايثانول', methanol: 'methyl alcohol',
};

/* ---------- names ---------- */
export const norm = (s) => String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const AR = /[\u0600-\u06FF]/;
const bare = (w) => w.replace(/^(?:و|ف)?(?:ب|ك)?(?:ال|لل)(?=.{3})/, '');
// «فلوكستين» and «فلوكسيتين»: the consonants, for a word of five or more
const skel = (w) => { const x = w.replace(/[اويهءئؤ]/g, '').replace(/ث/g, 'ت').replace(/ذ/g, 'د').replace(/(.)\1+/g, '$1'); return x.length >= 5 && !RING.test(w) ? x : ''; };
// …but «بيريميدين» and «بيبريدين» are rings, not primidone and biperiden, and «ساليسيلات» a family, not salsalate
const RING = /بيريميدين|بيبريدين|ساليسيل/;
const far = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };

// rows of mols.json → { find(text, chem), get(name) }
export function indexOf(rows) {
  const keys = new Map(), bones = new Map();
  const put = (name, m) => {
    const k = norm(name).split(' ').map((w) => (AR.test(w) ? bare(w) : w)).join(' ');
    if (k.length < (AR.test(k) ? 4 : 3) || k === 'بيبريدين') return;
    if (!keys.has(k)) keys.set(k, m);
    const s = AR.test(k) && !k.includes(' ') && skel(k);
    if (s) bones.set(s, !bones.has(s) || (bones.get(s) && norm(bones.get(s)[0].en) === norm(m.en)) ? [m, k] : null);   // two drugs with the same consonants: neither
  };
  const names = (s) => { const x = String(s || ''), out = x.replace(/\s*\([^)]*\)$/, ''); return [x, out, ...(x.match(/\(([^()]{3,})\)$/) || []).slice(1)].filter((y) => !/^(?:racemic|aldol|C1)$/i.test(y)); };
  rows.forEach((m) => { [...names(m.en), ...names(m.ar), ...(ALSO[norm(names(m.en)[1])] || '').split('|')].forEach((x) => put(x, m)); });
  rows.forEach((m) => { if (/^[DL]-/.test(m.en)) put(m.en.slice(2), m); });   // «glucose»
  rows.forEach((m) => (m.b || []).forEach((x) => { if (norm(x).length > 3) put(x, m); }));   // after every real name
  const get = (name) => { const k = norm(name).split(' ').map((w) => (AR.test(w) ? bare(w) : w)).join(' '); const near = !keys.has(k) && AR.test(k) && !k.includes(' ') && bones.get(skel(k)); return keys.get(k) || (near && far(k, near[1]) <= 2 ? near[0] : null); };
  // the molecules a text names, in its order; outside chemistry, the drugs only («الجلوكوز بالدم» is no question on a structure)
  const find = (text, chem = true) => {
    const ws = norm(text).split(' '), out = [];
    for (let i = 0; i < ws.length; i++) {
      for (let n = Math.min(7, ws.length - i); n; n--) {
        const m = get(ws.slice(i, i + n).join(' '));
        if (!m) continue;
        if ((chem || m.sid.startsWith('med')) && !out.some((x) => norm(x.en) === norm(m.en))) out.push(m);
        i += n - 1; break;
      }
    }
    return out;
  };
  return { find, get, byCid: (cid) => rows.find((m) => m.cid === cid) || null };
}
let index = null;
export const loadIndex = () => index || (index = fetch('/duck/mols.json').then((r) => { if (!r.ok) throw new Error('mols'); return r.json(); }).then(indexOf).catch((e) => { index = null; throw e; }));

/* What is drawn under an answer: the question's own compounds first, then those the model marked; when a chemistry question names none, those of the
   answer. A question naming more than three gives its options: only the marked ones, or those its first line gives, are drawn. → [entry | { name }] */
export function pickMols(ix, { q, a, structures = [], chem }) {
  const inQ = ix.find(q, !!chem), marked = structures.map((name) => ix.get(name) || { name });
  let l = [...(inQ.length <= CARDS ? inQ : []), ...marked];
  if (!l.length && inQ.length) l = ix.find(String(a).split('\n')[0], !!chem);
  if (!l.length && chem) l = ix.find(a).slice(0, 2);
  const seen = new Set();
  return l.filter((m) => { const k = norm(m.en || m.name); return !seen.has(k) && seen.add(k); }).slice(0, CARDS);
}

/* ---------- drawings ---------- */
export async function drawLocal(m) {
  const [file, v] = PACKS[m.sid];
  await Promise.all([window.pdMol2d ? 0 : loadFile('/challenge/mol2d.js'), Array.isArray(window[v]) ? 0 : loadFile(`/challenge/${file}.js`)]);
  return window.pdMol2d.paper(window[v].find((x) => x.id === m.id));
}
export const path3d = (m) => `${PACKS[m.sid][2]}?sec=3d&mol=${encodeURIComponent(m.id)}`;

const PUG = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound';
const KEEP = 'pd_mol_cache';   // «cache» in the name: it stays on the device
const known = () => { try { return JSON.parse(localStorage.getItem(KEEP)) || {}; } catch { return {}; } };
const gone = new Set(), asking = {};
/* { cid, en, f, mw, img }, null when PubChem has no such compound; throws when it could not be asked */
export function fromPubChem(name) {
  const k = norm(name);
  if (gone.has(k)) return Promise.resolve(null);
  return asking[k] || (asking[k] = (async () => {
    let r = known()[k];
    if (!r) {
      const get = () => fetch(`${PUG}/name/${encodeURIComponent(name)}/property/Title,MolecularFormula,MolecularWeight/JSON`, { referrerPolicy: 'no-referrer', credentials: 'omit', signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined });
      let res = await get();
      if (res.status === 503) { await new Promise((ok) => { setTimeout(ok, 1500); }); res = await get(); }   // «too many requests»: once more
      if (res.status === 404 || res.status === 400) { gone.add(k); return null; }
      if (!res.ok) throw new Error('pubchem ' + res.status);
      const p = (((await res.json()).PropertyTable || {}).Properties || [])[0];
      if (!p || !Number.isInteger(p.CID)) { gone.add(k); return null; }
      r = { cid: p.CID, en: String(p.Title || name).slice(0, 80), f: String(p.MolecularFormula || '').slice(0, 60), mw: Math.round(+p.MolecularWeight * 10) / 10 || 0 };
      try { localStorage.setItem(KEEP, JSON.stringify(Object.fromEntries([...Object.entries(known()), [k, r]].slice(-60)))); } catch { /* storage is full: asked again next time */ }
    }
    return { ...r, img: `${PUG}/cid/${+r.cid}/PNG?image_size=400x400` };
  })().finally(() => { delete asking[k]; }));
}
