// The drug's official leaflet (openFDA: free, no key), before a web search for a dose or for «is it safe for her?» (owner, 2026-12-27). A search brings the
// first page of a label, where the dose table is not; here the part asked about is taken whole, each row of a table with its own titles beside it.
import { digits } from './duckTrust.js';
import { crOf, bandsOf, bandCell, unitize } from './duckRow.js';
import { bareText } from './duckWeb.js';
import { subsOf, meet } from './duckNames.js';

const MAX = 3200;
const txt = (s) => bareText(String(s).replace(/<(?:sup|sub)[^>]*>[^<]*<\/(?:sup|sub)>/gi, '').replace(/<[^>]+>/g, ' ')).replace(/&#\d+;|&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim();
// the rows of a table, each cell under its own title: { name, cells: [[title, text]] }
export function tableOf(html, name = '') {
  const cap = txt((html.match(/<caption[^>]*>([\s\S]*?)<\/caption>/i) || [])[1] || '');
  // a cell that spans rows is in each of them, or the ones after it move one title back (the adult's dose stood under «Severity»)
  const over = [], span = (c, k) => +((c[2].match(new RegExp(`${k}span\\s*=\\s*"?(\\d+)`, 'i')) || [])[1] || 1);
  const rows = Array.from(html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)).flatMap((r) => {
    const out = [], hold = () => { while (over[out.length] && over[out.length].n > 0) { const o = over[out.length]; o.n--; out.push(o.t); } };
    Array.from(r[1].matchAll(/<(t[hd])([^>]*)>([\s\S]*?)<\/\1>/gi)).forEach((c) => { hold(); for (let k = 0; k < Math.min(8, span(c, 'col')); k++) { over[out.length] = { t: c[3], n: span(c, 'row') - 1 }; out.push(c[3]); } });
    hold();
    // a whole table in one row, its lines broken inside the cells («>50<br/>25–50», «8<br/>12»)
    // (a cell across the whole row is the title, of however many lines: gentamicin's second line stood as every column's name, and «30» lost its «percent», 2027-01-02)
    const parts = new Set(out).size === 1 ? [] : out.map((c) => c.split(/<br\s*\/?>|<\/(?:p|paragraph|div|li|content)>/i).map(txt).filter(Boolean)), n = parts.length > 1 ? parts[0].length : 1;
    return n > 1 && parts.every((x) => x.length === n) ? parts[0].map((_, k) => parts.map((x) => x[k])) : [out.map(txt)];
  }).filter((r) => r.some(Boolean));
  const title = rows.length && new Set(rows[0]).size === 1 ? rows.shift()[0] : '', head = rows.shift() || [];
  return rows.filter((r) => r.length > 1).map((r) => ({ name: [name, cap, title].filter(Boolean).join('. '), cells: r.map((c, i) => [head[i] && head[i] !== c ? head[i] : '', c]).filter((c) => c[1]) }));
}
// one line a row: «Title. Creatinine clearance (mL/min): 20–40, All indications: 2.25 every 6 hours»
export const rowsOf = (html, name) => tableOf(html, name).map((r) => `${r.name}. ${r.cells.map(([h, c]) => (h ? `${h}: ` : '') + c).join(', ')}`.replace(/;/g, ','));
/* The row of the patient's own kidney function, written by code (owner, 2026-12-27): with the right table before it, a model still gave «every 12 hours»
   for a clearance of 20, whose row says 24, and one run in three took the row beside */
const PCT = (s) => /percent|%/i.test(String(s).replace(/mg\s*%/gi, ''));   // «mg %» is how an old label writes mg/dL
// a bare number whose column names no unit: «30» was read as mg and was a share of the dose. Such a table goes to the model with its text, not told by code
const UNIT = /percent|%|\b(?:mg|m?cg|µg|g|grams?|units?|ml|kg|hours?|hr|days?|daily|minutes?|number|times|frequency|interval)\b|serum creatinine/i;
const bare = (r) => r.cells.some(([h, c]) => /^[\d.,\s–-]+(?:to\s*[\d.]+)?$/.test(c) && !UNIT.test(h));
const KIDNEY = /creatinine|cr\s?cl|clearance|e?gfr|(?<!ad)renal|kidney/i;
export function kidneyRows(x, cr, name = '') {
  return [].concat(x.dosage_and_administration_table || []).flatMap((h) => tableOf(h, name)).flatMap((r) => {
    const at = r.cells.findIndex(([h, c]) => bandCell(c) && (KIDNEY.test(h) || /ml\s*\/\s*min/i.test(h + c) || KIDNEY.test(r.name)));
    if (at < 0) return [];
    const [lo, hi] = bandCell(r.cells[at][1]), title = r.name.slice(name.length).replace(/^[.\s]+/, ''), total = /\(as total (?:grams?|g)\b/i.test(r.name);
    if (cr < lo || cr > hi) return [];
    const cells = r.cells.filter((_, k) => k !== at).map(([h, c]) => [h, unitize(`${r.name}. ${c}`).slice(r.name.length + 2)]);
    return cells.length && !bare({ cells }) ? [{ title, band: r.cells[at][1], cells, total }] : [];
  }).slice(0, 6);
}
// the usual dose in the leaflet's own words, for a table that gives only a share of it
const usualOf = (x) => Array.from(new Set(txt([].concat(x.dosage_and_administration || []).join(' ')).split(/(?<=\.)\s+(?=\p{Lu})/u).filter((u) => /\d\s*(?:mg|g|mcg)(?:\s*\/\s*kg)?\b[^.]*\bevery\s+(?:\d{1,2}|four|six|eight|twelve)\s*(?:h|hours?)\b/i.test(u) && !/maximum|exceed|creatinine|dialysis|pediatric|neonat|child|birth to|months? (?:of age|to)/i.test(u)).map((u) => (u.length > 200 ? '…' + u.slice(-200).replace(/^\S*\s/, '') : u)))).slice(0, 3);
const isPct = (rows) => rows.some((r) => r.cells.some(([h, c]) => PCT(h + c)));
const NUM = { six: 6, eight: 8, twelve: 12 };
// → { a, pct }: pct = a share of the usual dose, which has to be told too
export function rowsSay(q, hit, n = 1) {
  const cr = crOf(q), en = !/[\u0600-\u06FF]/.test(q), t = (s) => (en ? s : s.replace(/\bevery (\d{1,2})\s*(?:h|hours?)\b/gi, (_, k) => `كل ${k} ${+k > 10 ? 'ساعة' : 'ساعات'}`)).replace(/[*†‡]+\s*$/, '').trim();
  const many = new Set(hit.rows.map((r) => r.title)).size > 1;
  // «Percent of Recommended Dose: 100%, Dosing Interval (hours): 24» read as a person says it
  const bands = Array.from(new Set(hit.rows.map((r) => r.band.replace(/[*†‡]/g, '').trim())));
  // the interval is a column, or said in the title («at Eight-Hour Intervals»); the creatinine beside it is the other name of his own row
  const share = (r) => {
    const p = r.cells.find(([h, c]) => PCT(h + c) && /^\d{1,3}\s*%?$/.test(c.trim())), h = r.cells.find(([x, c]) => /interval|every/i.test(x) && /^\d{1,2}(?:\s*h\w*)?$/.test(c.trim())), w = (r.title.match(/\b(six|eight|twelve|\d{1,2})-hour intervals/i) || [])[1];
    const k = h ? parseInt(h[1], 10) : w ? NUM[w.toLowerCase()] || +w : 0, first = /after the usual initial dose/i.test(r.title);
    if (!p || !k || !r.cells.every((c) => c === p || c === h || /serum creatinine/i.test(c[0]))) return null;
    return [`- ${bands.length > 1 ? `CrCl ${r.band}: ` : ''}${parseInt(p[1], 10)}% ${en ? `of the usual dose, every ${k} hours` : `من الجرعة العادية، ${t(`every ${k} hours`)}`}${first ? (en ? ', after a usual first dose' : '، بعد أول جرعة عادية') : ''} [${n}].`];
  };
  const ls = hit.rows.map((r) => share(r) || (isPct([r]) || r.cells.some(([h]) => !h) || r.cells.some(([, c]) => !/\d/.test(c)) ? [`- ${many ? r.title + ' — ' : ''}${r.cells.map(([h, c]) => (h ? `${h}: ` : '') + t(c)).join(en ? ', ' : '، ')} [${n}].`] : r.cells.map(([h, c]) => `- ${many ? r.title + ' — ' : ''}${h}: ${t(c)} [${n}].`)));
  return { a: [en ? `From the official label, for a creatinine clearance of ${cr} mL/min (its row: ${bands.join(' / ')}):` : `من النشرة الرسمية، لـ CrCl = ${cr} mL/min (سطر «${bands.join(' / ')}» بالجدول):`, ...new Set(ls.flat()), ...((hit.usual || []).length ? [en ? 'The usual dose it is a share of, by infection, in the label\'s words:' : 'والجرعة العادية اللي بتنحسب منها، حسب الإصابة، بكلام النشرة:', ...hit.usual.map((u) => `- «${u}» [${n}].`)] : [])].join('\n'), pct: isPct(hit.rows) };
}
// the sentences that speak of what is asked, in their order, each with the one after it
function part(t, re, max) {
  const ls = txt(t).split(/(?<=[.:])\s+(?=[\p{Lu}•\d(])/u), on = new Set();
  let n = 0;
  ls.forEach((l, i) => { if (re.test(l)) [i, i + 1].forEach((k) => { if (ls[k] && !on.has(k) && n + ls[k].length < max) { on.add(k); n += ls[k].length; } }); });
  return ls.filter((_, i) => on.has(i)).join(' ');
}
const FOR = { preg: [['pregnancy', 'use_in_pregnancy', 'teratogenic_effects'], /pregnan|fetal|trimester/i], lact: [['lactation', 'nursing_mothers'], /lactat|breast[- ]?fe|nursing|human milk/i], child: [['pediatric_use'], /pediatric|child|infant|\bkg\b/i], liver: [['hepatic_impairment_subsection'], /hepatic|liver|cirrho/i], renal: [['renal_impairment_subsection'], /renal|creatinine|kidney/i] };
export function labelText(x, { q, dose, groups = [], ill = null, name = '', allergy = null }) {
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
  if (!dose) out.push(part(`${get('boxed_warning')} ${get('contraindications')}`, new RegExp([/contraindicat/.source, ...groups.map((g) => (FOR[g] || [, /$^/])[1].source), ...(allergy ? [allergy.source] : [])].join('|'), 'i'), 900));
  // «contraindicated in patients who had allergic reactions to sulfonamides» is one point of a list: kept, however long the list is
  if (allergy) { const own = part(get('contraindications'), allergy, 500); if (own && !out.some((o) => o.includes(own))) out.unshift(own);
    const may = txt(['warnings', 'precautions', 'general_precautions', 'warnings_and_cautions'].map(get).join(' ')).split(/(?<=[.;])\s+/).find((u) => u.length < 400 && allergy.test(u) && /allerg|hypersens/i.test(u)); if (may) out.unshift(`Warning: ${may}`); }
  return out.filter(Boolean).join('\n').slice(0, MAX);
}
// the label's own words that forbid the drug to someone with this allergy: «… who have demonstrated allergic-type reactions to sulfonamides»
// soft: «Patients allergic to sulfonamides may also be allergic to furosemide», from the warnings: labelText marks them with «Warning: »
export const allergyBan = (s, allergy, soft = false) => (String(s).split(/\n|(?<=[.;])\s+|\s(?=[•(]\s?\p{L})/u).find((u) => /^Warning: /.test(u) === soft && allergy.test(u) && /allerg|hypersens/i.test(u) && !/\bnot (?:been )?(?:contraindicated|expected|cross)|no cross|unlikely|unknown|lactose/i.test(u)) || '').replace(/^Warning: |^[\s•]+|\s*\[see[^\]]*\]|\s*\(\s*\d[\d., ]*\)|[\s.;]+$/g, '').trim();
const get1 = async (names, more, limit) => {
  const r = await fetch(`https://api.fda.gov/drug/label.json?search=${encodeURIComponent(`${names.map((n) => `openfda.substance_name:"${n}"`).join(' AND ')}${more}`).replace(/%20/g, '+')}&sort=effective_time:desc&limit=${limit}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(7000) });
  return r.ok ? (await r.json()).results || [] : [];
};
const US = (n) => ({ paracetamol: 'acetaminophen', salbutamol: 'albuterol', rifampicin: 'rifampin', glibenclamide: 'glyburide', 'co-trimoxazole': 'trimethoprim' }[n.toLowerCase()] || n);
const urlOf = (x) => `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${x.set_id || x.id}`;
const alone = (l, n) => l.filter((x) => new Set(((x.openfda || {}).substance_name || []).map((s) => s.split(' ')[0])).size === n);
/* Two drugs the site's table does not have together: what the official leaflet of one says of the other, in its own words (owner, 2026-12-27).
   ask(name) → its leaflet's part on interactions, { t, url } or null, kept by the caller */
export const interOf = async (name) => { const l = alone(await get1([US(name)], ' AND _exists_:drug_interactions', 8), 1), x = l.sort((a, b) => String(b.drug_interactions).length - String(a.drug_interactions).length)[0]; return x ? { t: txt(`${[].concat(x.drug_interactions || []).join(' ')} ${[].concat(x.drug_interactions_table || []).join(' ')}`).slice(0, 14000), url: urlOf(x) } : null; };
export function pairIn(p, la, lb) {
  for (const [l, other] of [[la, p.b], [lb, p.a]]) {
    if (!l) continue;
    const o = subsOf(US(other)), us = l.t.split(/(?<=[.:])\s+(?=[\p{Lu}•(])/u).filter((u) => u.length > 25 && meet(subsOf(u), o) && /increas|decreas|reduc|elevat|enhanc|inhibit|avoid|monitor|bleed|risk|toxic|contraindicat|concentration|prolong|potentiat|interact|effect/i.test(u));
    const u = us.sort((a, b) => (SEVERE.test(b) - SEVERE.test(a)) || a.length - b.length)[0];
    if (!u) continue;
    const sev = SEVERE.test(u), no = /\b(?:no|not)\b[^.]{0,40}\b(?:significant|important|clinically|affect|alter|change)/i.test(u);
    return { ...p, sev: no ? 0 : sev ? 2 : 1, why: u.length > 260 || (u.match(/,/g) || []).length > 5 ? (/[\u0600-\u06FF]/.test(p.q || '') || !p.q ? `النشرة الرسمية بتذكر ${other} مع الأدوية اللي بتتداخل مع ${other === p.b ? p.a : p.b}` : `The official label lists ${other} among the drugs that interact with ${other === p.b ? p.a : p.b}`) : `«${u}»`, url: l.url, lab: 1 };
  }
  return null;
}
const SEVERE = /contraindicat|\bavoid|do not (?:use|co|take|admin)|should not|life-threat|fatal|serious|severe|major|hemorrhag|torsade/i;
/* A child's dose by the kilogram in the leaflet's own sentences (owner, 2026-12-27): the free models' day over, «ibuprofen for 20 kg» had no dose at
   all, or its indications with the amounts taken out. Too many sentences (a dose for each infection) is a choice, not left to code */
export function kiloOf(x, ill = null) {
  const ls = txt([].concat(x.dosage_and_administration || []).join(' ')).split(/(?<=[a-z)\d]\.)\s+(?=\p{Lu})/u), kg = /\d\s*(?:mg|mcg|units?)\s*\/\s*kg/i, max = /maximum|exceed|no more than/i;
  // «serious infections other than meningitis» is no line on meningitis, and «Thereafter, …» goes on with the illness before it (2026-12-29)
  const of = (u) => { const i = ls.indexOf(u); return `${/^(?:thereafter|then)\b/i.test(u) ? ls[i - 1] || '' : ''} ${u}`.replace(/\b(?:other than|except(?: for)?|excluding)\b[^,.;]*/gi, ''); }, over = (u) => max.test(u.replace(/\([^)]*\)/g, ''));
  const all = ls.filter((u) => kg.test(u) && u.length < 420 && !/neonat|premature|renal|creatinine|dialysis|overdos|adult/i.test(u)), l = ill && all.some((u) => ill.test(of(u))) ? all.filter((u) => ill.test(of(u))) : all;
  const doses = l.filter((u) => !over(u) && /initial|every|divided|times|daily|\/day|hours/i.test(u)), caps = l.filter(over);
  return doses.length && doses.length < 4 ? [...doses, ...Array.from(new Set(caps)).slice(0, 1)] : [];
}
export const kiloSay = (q, hit, n = 1) => [/[\u0600-\u06FF]/.test(q) ? 'من النشرة الرسمية للأطفال، بكلامها:' : 'From the official label, for children, in its own words:', ...hit.kilo.map((u) => `- ${u.replace(/\.$/, '')} [${n}].`)].join('\n');
// names: the substances asked about, in English. → [{ t, url, s, y }]
export async function labelFind(names, o) {
  const q = names.map(US), route = /\bi\.?v\b|intraven|وريد/i.test(o.q) ? ' AND openfda.route:"INTRAVENOUS"' : '';
  const ask = (more) => get1(q, more, 6);
  // a child's dose is in the leaflet that counts by the kilogram, not in the adult tablet's
  const kilo = o.dose && (o.groups || []).includes('child');
  let l = kilo ? await ask(` AND dosage_and_administration:"mg/kg"${route || ' AND openfda.route:"ORAL"'}`) : [];
  if (!l.length) l = await ask(' AND openfda.product_type:"HUMAN PRESCRIPTION DRUG"' + route);
  if (!l.length) l = await ask('');
  // the drug itself, not one of its combinations; then the one whose leaflet has the most to read on this
  let best = alone(l, q.length).map((x) => ({ x, s: labelText(x, { ...o, name: names.join(' ') }) })).filter((y) => y.s).sort((a, b) => b.s.length - a.s.length)[0];
  const cr = o.dose ? crOf(o.q) : 0, kid = cr ? alone(l, q.length).map((x) => ({ x, rows: kidneyRows(x, cr, names.join(' ')) })).find((y) => y.rows.length) : null;
  if (kid) best = { x: kid.x, s: labelText(kid.x, { ...o, name: names.join(' ') }), rows: kid.rows };
  if (!best) return [];
  const n = ((best.x.openfda || {}).generic_name || [names.join(' / ')])[0];
  return [{ t: `FDA label: ${n.toLowerCase()}`, url: urlOf(best.x), s: best.s, ...(best.rows ? { rows: best.rows, usual: isPct(best.rows) ? usualOf(best.x) : [] } : {}), ...(kilo ? { kilo: kiloOf(best.x, o.ill) } : {}), y: +String(best.x.effective_time || '').slice(0, 4) || 0 }];
}
