// The drug's official leaflet (openFDA: free, no key), before a web search for a dose or for «is it safe for her?» (owner, 2026-12-27). A search brings the
// first page of a label, where the dose table is not; here the part asked about is taken whole, each row of a table with its own titles beside it.
import { digits } from './duckTrust.js';
import { crOf, bandsOf, unitize } from './duckRow.js';
import { bareText } from './duckWeb.js';
import { drugsOf } from './duckNames.js';

const MAX = 3200;
const txt = (s) => bareText(String(s).replace(/<(?:sup|sub)[^>]*>[^<]*<\/(?:sup|sub)>/gi, '').replace(/<[^>]+>/g, ' ')).replace(/&#\d+;|&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim();
// one line a row: «Title. Creatinine clearance (mL/min): 20–40, All indications: 2.25 every 6 hours»
export function rowsOf(html, name = '') {
  const cap = txt((html.match(/<caption[^>]*>([\s\S]*?)<\/caption>/i) || [])[1] || '');
  // a cell that spans rows is in each of them, or the ones after it move one title back (the adult's dose stood under «Severity»)
  const over = [], span = (c, k) => +((c[2].match(new RegExp(`${k}span\\s*=\\s*"?(\\d+)`, 'i')) || [])[1] || 1);
  const rows = Array.from(html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)).map((r) => {
    const out = [], hold = () => { while (over[out.length] && over[out.length].n > 0) { const o = over[out.length]; o.n--; out.push(o.t); } };
    Array.from(r[1].matchAll(/<(t[hd])([^>]*)>([\s\S]*?)<\/\1>/gi)).forEach((c) => { hold(); for (let k = 0; k < Math.min(8, span(c, 'col')); k++) { over[out.length] = { t: txt(c[3]), n: span(c, 'row') - 1 }; out.push(txt(c[3])); } });
    hold();
    return out;
  }).filter((r) => r.some(Boolean));
  const title = rows.length && new Set(rows[0]).size === 1 ? rows.shift()[0] : '', head = rows.shift() || [];
  return rows.filter((r) => r.length > 1).map((r) => `${[name, cap, title].filter(Boolean).join('. ')}. ${r.map((c, i) => (c ? `${head[i] && head[i] !== c ? head[i] + ': ' : ''}${c}` : '')).filter(Boolean).join(', ')}`.replace(/;/g, ','));
}
// the sentences that speak of what is asked, in their order, each with the one after it
function part(t, re, max) {
  const ls = txt(t).split(/(?<=[.:])\s+(?=[\p{Lu}•\d(])/u), on = new Set();
  let n = 0;
  ls.forEach((l, i) => { if (re.test(l)) [i, i + 1].forEach((k) => { if (ls[k] && !on.has(k) && n + ls[k].length < max) { on.add(k); n += ls[k].length; } }); });
  return ls.filter((_, i) => on.has(i)).join(' ');
}
const FOR = { preg: [['pregnancy', 'use_in_pregnancy', 'teratogenic_effects'], /pregnan|fetal|trimester/i], lact: [['lactation', 'nursing_mothers'], /lactat|breast[- ]?fe|nursing|human milk/i], child: [['pediatric_use'], /pediatric|child|infant|\bkg\b/i], liver: [['hepatic_impairment_subsection'], /hepatic|liver|cirrho/i], renal: [['renal_impairment_subsection'], /renal|creatinine|kidney/i] };
export function labelText(x, { q, dose, groups = [], ill = null, name = '' }) {
  const get = (k) => [].concat(x[k] || []).join(' '), out = [], cr = crOf(q);
  if (dose) {
    const rows = [].concat(x.dosage_and_administration_table || []).flatMap((h) => rowsOf(h, name)).map(unitize);
    const mine = cr ? rows.filter((r) => bandsOf(r).some((b) => cr >= b.lo && cr <= b.hi)) : [], rest = rows.filter((r) => !mine.includes(r)), want = rest.filter((r) => (ill && ill.test(r)) || (groups.includes('child') && FOR.child[1].test(r)));
    let n = 0;
    [...mine, ...(cr && mine.length ? [] : want), ...(cr || want.length ? [] : rest)].forEach((r) => { if (n + r.length < MAX * 0.6) { out.push(r); n += r.length; } });
    const re = new RegExp([...groups.map((g) => (FOR[g] || [, /$^/])[1].source), ...(ill ? [ill.source] : []), ...(groups.length || ill ? [] : ['recommended|usual|dosage|every \\d|daily'])].join('|'), 'i');
    out.push(part(get('dosage_and_administration'), re, MAX * 0.5));
  }
  groups.forEach((g) => {
    if (!FOR[g]) return;
    const [ks, re] = FOR[g], t = ks.map(get).join(' ') || part(`${get('use_in_specific_populations')} ${get('warnings')} ${get('warnings_and_cautions')} ${get('contraindications')}`, re, 900);
    if (t) out.push(txt(t).slice(0, dose ? 500 : 1100));
  });
  if (!dose) out.push(part(`${get('boxed_warning')} ${get('contraindications')}`, new RegExp([/contraindicat/.source, ...groups.map((g) => (FOR[g] || [, /$^/])[1].source)].join('|'), 'i'), 700));
  return out.filter(Boolean).join('\n').slice(0, MAX);
}
// names: the substances asked about, in English. → [{ t, url, s, y }]
export async function labelFind(names, o) {
  const q = names.map((n) => (n === 'paracetamol' ? 'acetaminophen' : n === 'salbutamol' ? 'albuterol' : n)), route = /\bi\.?v\b|intraven|وريد/i.test(o.q) ? ' AND openfda.route:"INTRAVENOUS"' : '';
  const ask = async (more) => {
    const r = await fetch(`https://api.fda.gov/drug/label.json?search=${encodeURIComponent(`${q.map((n) => `openfda.substance_name:"${n}"`).join(' AND ')}${more}`).replace(/%20/g, '+')}&sort=effective_time:desc&limit=6`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(7000) });
    return r.ok ? (await r.json()).results || [] : [];
  };
  let l = await ask(' AND openfda.product_type:"HUMAN PRESCRIPTION DRUG"' + route);
  if (!l.length) l = await ask('');
  // the drug itself, not one of its combinations; then the one whose leaflet has the most to read on this
  const alone = l.filter((x) => new Set(((x.openfda || {}).substance_name || []).map((s) => s.split(' ')[0])).size === q.length);
  const best = alone.map((x) => ({ x, s: labelText(x, { ...o, name: names.join(' ') }) })).filter((y) => y.s).sort((a, b) => b.s.length - a.s.length)[0];
  if (!best) return [];
  const n = ((best.x.openfda || {}).generic_name || [names.join(' / ')])[0];
  return [{ t: `FDA label: ${n.toLowerCase()}`, url: `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${best.x.set_id || best.x.id}`, s: best.s, y: +String(best.x.effective_time || '').slice(0, 4) || 0 }];
}
