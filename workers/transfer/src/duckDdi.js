// «تداخل ولا آمن؟» in Quack (owner, 2026-12-22): the game's checked pairs (apps/web/public/games/ddi-data.js and ddi-data-2.js, written
// to /duck/ddi.json by apps/web/tools/build-duck-index.mjs) are looked up before anything else when a student asks about taking two drugs
// together: any order, English or Arabic spelling, other names (rifampicin = rifampin). Whether they interact and how bad it is come
// from the table and are written here, in the student's language; the AI only explains the mechanism and what to do.
import { SAME, one, subsOf, meet, drugsOf, skel, bare, forms } from './duckNames.js';

let D = null, at = 0;
export async function ddiTable(origin) {
  if (D && Date.now() - at < 3600e3) return D;
  try {
    const r = await fetch(`${origin}/duck/ddi.json`, { cf: { cacheTtl: 3600, cacheEverything: true } });
    const j = r.ok ? await r.json() : null;
    if (j && j.p) { D = j; at = Date.now(); }
  } catch (e) { /* the last one, or none */ }
  return D;
}
// other ways the table's names are written
const ALSO = {
  'Co-trimoxazole': ['co trimoxazole', 'cotrimoxazole', 'tmp smx', 'bactrim', 'septrin'], 'Oral contraceptive': ['oral contraceptives', 'birth control', 'contraceptive pill', 'contraceptive pills', 'coc', 'ocp', 'منع الحمل'],
  'Potassium chloride': ['kcl', 'potassium supplement', 'potassium supplements'], 'Antacid (Al/Mg)': ['antacid', 'antacids', 'مضاد حموضة', 'مضاد الحموضة', 'مضادات الحموضة'], 'Ferrous sulfate': ['iron supplement', 'iron supplements', 'iron tablets', 'iron', 'ferrous', 'حديد', 'حبوب الحديد'],
  Valproate: ['valproic acid', 'sodium valproate', 'depakine', 'divalproex', 'فالبرويك'], Furosemide: ['lasix', 'frusemide'], Pseudoephedrine: ['pseudoephedrin'],
  Nitroglycerin: ['gtn', 'glyceryl trinitrate'], Hydrochlorothiazide: ['hctz'], Aspirin: ['asa', 'acetylsalicylic acid'], 'Isosorbide mononitrate': ['ismn'], 'Isosorbide dinitrate': ['isdn', 'isordil'], 'Calcium carbonate': ['calcium', 'كالسيوم'],
};
// «iron» and «calcium» alone are the tablets, but not in these
const ILL = /(?:نقص|عوز|فقر|مخزون|مستوى|ارتفاع|هبوط|قنوات)\s+(?:ال)?(?:حديد|كالسيوم)|(?:iron|calcium)[ -](?:deficien\w*|overload|poison\w*|toxic\w*|store\w*|level\w*|channel\w*|gluconate|chloride)|(?:low|high|serum) (?:iron|calcium)/giu;
const flat = (s) => ` ${bare(String(s)).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
// → the table's drugs a text names, in the order it names them
export function ddiNames(text, d) {
  if (!d) return [];
  const T = flat(String(text).replace(ILL, ' ')), found = new Map(), put = (k, i) => { if (i >= 0 && (!found.has(k) || found.get(k) > i)) found.set(k, i); };
  const ws = Array.from(T.matchAll(/\S+/g)).map((m) => ({ w: m[0], at: m.index, en: one(m[0]), ar: /[\u0600-\u06FF]/.test(m[0]) ? forms(m[0]) : null }));
  // a word is read whole first, and only then without its prefixes («كلاريثروميسين» without «كلا» is erythromycin)
  const hits = new Map(ws.map((x) => [x, []]));
  Object.entries(d.ar).forEach(([k, ar]) => {
    const names = [k.replace(/\(.*/, ''), ar.replace(/\(.*/, ''), ...(ALSO[k] || []), ...(SAME.find((g) => g.includes(k.toLowerCase())) || []).filter(() => k !== 'Trimethoprim' && k !== 'Sulfamethoxazole' && k !== 'Clavulanate')];
    names.forEach((n) => {
      const f = flat(n).trim();
      if (f.includes(' ')) { put(k, T.indexOf(` ${f} `)); return; }
      const en = one(f), arabic = /[\u0600-\u06FF]/.test(f), sk = arabic ? skel(f) : '';
      ws.forEach((x) => {
        if (!x.ar || !arabic) { if (!x.ar && x.en === en) hits.get(x).push([k, 0]); return; }
        const i = x.ar.findIndex((y) => y === f || (sk.length >= 4 && skel(y) === sk && /^ا/.test(y) === /^ا/.test(f)));
        if (i >= 0) hits.get(x).push([k, x.ar[i] === f ? i : i + 0.5]);
      });
    });
  });
  hits.forEach((l, x) => { const best = Math.min(...l.map((y) => y[1])); l.filter((y) => y[1] === best).forEach(([k]) => put(k, x.at)); });
  return Array.from(found).sort((a, b) => a[1] - b[1]).map(([k]) => k);
}
// → [{ a, b, sev: 2 dangerous · 1 watch · 0 safe, why, url }], the worst first
export function ddiPairs(names, d) {
  const out = [];
  if (d) d.p.forEach(([a, b, g]) => {
    const i = names.indexOf(a), j = names.indexOf(b);
    if (i < 0 || j < 0) return;
    const x = d.g[g];
    out.push({ a: names[Math.min(i, j)], b: names[Math.max(i, j)], sev: x[0], why: x[1], url: x[2] });
  });
  return out.sort((x, y) => y.sev - x.sev);
}
// every pair of the drugs he named: what the table does not have was passed over in silence, and silence reads as «safe» (owner, 2026-12-27)
export function ddiMissing(text, d) {
  const l = known(text, d).slice(0, 6), out = [];
  l.forEach((a, i) => l.slice(i + 1).forEach((b) => { if (one(a) !== one(b) && !ddiPairs([a, b], d).length) out.push({ a, b }); }));
  return out;
}
const OPEN = ['ما لقينا إله معلومة عنا، وهاد مش معناه إنه آمن. اسأل الصيدلي', 'we have no information on it, which does not mean it is safe. Ask the pharmacist'];
// one of the two leaflets was read, and it does not name the other: more than «not sure» (paracetamol with amoxicillin, exam, 2026-12-31). A leaflet may
// name a class («NSAIDs») and not the drug, so it is never told as safe
const READ = ['ما في تداخل مسجّل بينهم عنا، والنشرة الرسمية للـ ', 'no interaction between them is recorded here, and the official label of '];
const openSay = (p, en) => (p.read ? `${READ[+en]}${p.read}${en ? ` does not name ${p.read === p.a ? p.b : p.a}. That alone does not prove it is safe: tell the pharmacist all the medicines he takes` : ` ما بتذكر ${p.read === p.a ? p.b : p.a} بالاسم. هاد لحاله مش تأكيد إنه آمن: احكي للصيدلي كل الأدوية اللي بياخدها`}` : OPEN[+en]);
const SILENT = /(?:do(?:es)? not|don't|no)\s+(?:\S+\s+)?(?:mention|state|list|include|say|information|data)|not in the (?:site's )?notes|ما (?:ب?[يت]ذكر|ب?[يت]حك|في (?:معلوم|ذكر))\S*|مش (?:مذكور|موجود)/i;
// a pair an answer in words already speaks of, with its source, is not «no information»
export const withOpen = (q, open, a) => { const en = isEn(q), ls = String(a).split('\n').filter((l) => /\[\d/.test(l) && !SILENT.test(l)), has = (l, n) => [n, ...(ALSO[n] || [])].some((x) => flat(l).includes(flat(x).trimEnd())) || (/contracepti/i.test(n) && /منع (?:ال)?حمل/.test(l)) || meet(subsOf(l), subsOf(n)), left = open.filter((p) => !ls.some((l) => has(l, p.a) && has(l, p.b))); // «Severity: none, can be taken together», with no source, and «we have no information» under it (2026-12-28)
  const body = left.length === open.length && left.length && !ls.length ? '' : `${a}\n`; return left.length ? `${body}${left.map((p) => `- ${p.a} + ${p.b}: ${openSay(p, en)}.`).join('\n')}` : a; };
// the reviewer left the mechanism, with its source, and took «yes, they interact» and «avoid it» from around it (live, 2026-12-29)
export function wholeDdi(raw, a) {
  const r = String(raw).split('\n').map((l) => l.trim()).filter(Boolean), ls = String(a).split('\n'), at = ls.findIndex((l) => MECH.test(l) && /\[\d+\]/.test(l)), yes = /^(?:نعم|yes)\b|^نعم[،,]/i;
  if (at < 0 || !yes.test(r[0] || '') || ls.some((l) => /^(?:نعم|لأ|لا|yes|no)(?=[\s،,.])/i.test(l.trim()))) return a;
  const todo = r.find((l) => TODO.test(l) && NOT_BOTH.test(plain(l)) && !/\d\s*(?:mg|mcg|g\b|ml|ملغ)/i.test(l));
  return [r[0], ...ls.slice(0, at + 1), ...(todo && !ls.some((l) => TODO.test(l)) ? [todo] : []), ...ls.slice(at + 1)].join('\n');
}
export const isOpenLine = (l) => [...OPEN, ...READ].some((x) => String(l).includes(x));
export const SEV = { ar: ['آمنين مع بعض', 'في تداخل، انتبه', 'تداخل خطير'], en: ['safe together', 'an interaction, be careful', 'a dangerous interaction'] };
export const ddiSecs = (pairs) => pairs.map((p) => ({ i: `d:${p.a}+${p.b}`, k: 'ddi', s: 'تداخل ولا آمن؟', r: '/interaction-or-safe', c: '', h: `${p.a} + ${p.b}`, url: p.url,
  t: `${p.a} مع ${p.b} (${p.sev ? 'في تداخل' : 'ما في تداخل مهم'}). الشدة: ${SEV.ar[p.sev]} (${SEV.en[p.sev]}). السبب: ${p.why}.` }));

const isEn = (q) => !/[\u0600-\u06FF]/.test(q);
// a line that says again what the site wrote on top
const AGAIN = /^\s*(?:[-•*]\s+)?\**\s*(?:(?:نعم|آه|اه|أه|لأ|لا|yes|no)(?![\p{L}])|(?:في|يوجد|ما في|لا يوجد) تداخل|(?:ال)?شد[ةه](?:\s+التداخل)?\s*[:：]|severity\s*[:：])/iu;
// what to do, when the writer left it out or the review took it: by the table's own severity, no number and no drug it does not name
const DO = {
  ar: ['ممكن ينعطوا سوا مع المتابعة العادية.', 'ممكن ينعطوا سوا إذا لزم، بس بمتابعة وانتباه للأعراض.', 'الأفضل تجنّب الجمع واختيار بديل؛ وإذا كان لازم، بس بقرار الطبيب ومتابعة قريبة.'],
  en: ['They can be given together with the usual follow-up.', 'They can be given together if needed, with monitoring and attention to symptoms.', 'Better to avoid the combination and choose an alternative; if it is needed, only by the doctor\'s decision and with close monitoring.'],
};
const NOT_BOTH = /تجنب|ممنوع|بديل|بدل|وقف|[إا]يقاف|ما (?:ب?[نتي])|لا (?:ي|ت)|avoid|contraindic|alternative|instead|stop|hold|do not|never|switch/i;
const TODO = /شو (?:ب)?نعمل|شو العمل|what to do/i;
// what the table itself says to do («لازم مراقبة INR»), which has to be in the answer (owner, 2026-12-23)
const ACT = /لازم|مراقب|راقب|متابع|تابع|تجنب|ممنوع|ما بيعتمد|بديل|فاصل|افصل|ساعات|(?<!\p{L})(?:خفف|قلل|وقف|عدل)|monitor|avoid|separat|hours|alternative|reduce|adjust|\bstop|switch|follow/iu;
const plain = (s) => String(s).replace(/[\u064B-\u0652\u0640]/g, '');
const adviceOf = (p) => plain(p.why).split(/[،.]\s*/).map((x) => x.trim().replace(/^(?:ف|و)(?=لازم|الافضل|الأفضل)/, '')).filter((x) => ACT.test(x) && !/^كلا|^الكلا/.test(x)).join('، ');
// the answer does say it: something to do, and what to watch by its name (INR, البوتاسيوم, 4 ساعات)
const saysDo = (a, p) => { const l = plain(a).split(/\n|[.؛]\s/).filter((x) => ACT.test(x)), key = (adviceOf(p).match(/INR|البوتاسيوم|\d+(?= ساعات)/) || [])[0]; return l.length > 0 && (!key || l.some((x) => x.includes(key) || (key === 'البوتاسيوم' && /potassium|\bK\b/i.test(x)))); };
// hours between them is the whole advice: «4 hours apart. They can be given together» said both (2026-12-29)
const hoursOf = (p) => (p.sev < 2 && plain(p.why).match(/(\d+) ساعات/) || [])[1];
const doLine = (p, n, en) => `${en ? 'What to do' : 'شو نعمل'}: ${en ? (hoursOf(p) ? `Keep ${hoursOf(p)} hours between them.` : (/INR/.test(p.why) ? 'Monitor the INR closely. ' : '') + DO.en[p.sev]) : hoursOf(p) ? `${adviceOf(p)}.` : [adviceOf(p), DO.ar[p.sev]].filter(Boolean).join('. ')} [${n}]`;
// an answer in words about a pair of the table: what to do is added when it is not there
export const withAdvice = (q, pairs, a) => pairs.reduce((s, p, k) => (p.sev && (s.includes(`[${k + 1}]`) || /تداخل|interact/i.test(s)) && !saysDo(s, p) ? `${s}\n${doLine(p, k + 1, isEn(q))}` : s), a);
// «وقف Digoxin» with the notes only saying to watch K⁺ (the live site, 2026-12-23): stopping a drug is said when a source says it of that
// drug, else that piece of the line goes; an empty «شو نعمل» is then the table's own (doLine)
const HALT = /(?<![\p{L}])(?:و|ف)?(?:وقف[هو]?ا?|[أا]وقف|(?:ب?[ن]|ت|لازم ت?)وق[ّ]?ف|[إا]يقاف|stop(?:ping)?|discontinue|withdraw|hold)(?![\p{L}])/iu;
export function noStop(a, secs) {
  const said = (c) => { const ds = drugsOf(c).map((d) => d.w.toLowerCase()); return secs.some((x) => String(x.t || '').split(/\n|(?<=[.؛])\s+/).some((u) => HALT.test(u) && (!ds.length || ds.some((w) => u.toLowerCase().includes(w))))); };
  return String(a).split('\n').map((l) => {
    const m = l.match(/^(\s*(?:[-•*]\s+)?(?:شو نعمل|What to do)\s*[:：]\s*)?([\s\S]*)$/i), cs = m[2].split(/(?<=[،,؛;.])\s+/);
    if (!cs.some((c) => HALT.test(c) && drugsOf(c).length && !said(c))) return l;
    const refs = l.match(/\[\d{1,2}\]/g) || [], left = cs.filter((c) => !(HALT.test(c) && drugsOf(c).length && !said(c))).join(' ').replace(/^و(?=\p{L}{3})/u, '').replace(/^\s*(?:لأنه|لانه|لأنها|لأن|لان|because)\s+/i, '').trim();
    if (!left.replace(/\[\d{1,2}\]|[\s.،,]/g, '')) return null;
    const lost = Array.from(new Set(refs)).filter((r) => !left.includes(r)).join('');
    return (m[1] || '') + left + (lost && !/\[\d/.test(left) ? ` ${lost}` : '');
  }).filter((l) => l !== null).join('\n');
}
const MECH = /(?:ال)?آلي[ةه]|mechanism/i;
// the answer: yes or no and how bad (the table's), then the AI's lines · pairs[k] is source k + 1
export function ddiAnswer(q, pairs, body) {
  const en = isEn(q), L = en ? SEV.en : SEV.ar;
  // a line in the other language than the question's goes; the table's reason and the site's own «شو نعمل» take its place
  const other = (l) => /\p{L}{3}/u.test(l) && /[\u0600-\u06FF]/.test(l) === en;
  let rest = String(body || '').split('\n').filter((l) => !other(l) && !AGAIN.test(l.replace(/\[\d+\]/g, ''))).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (pairs.length === 1) {
    const p = pairs[0];
    // «is it safe?» of a dangerous pair is not answered by «yes, they interact» (2026-12-27)
    const no = p.sev && (/(?<!\p{L})(?:آمن|امن|[بيت]{0,2}نفع|بصير|مسموح|بت?[يا]?قدر)(?!\p{L})/u.test(q) || /\b(?:safe|can (?:he|she|i|we|they|the|a)|okay|allowed)\b/i.test(q)) ? (p.sev === 2 ? ['لأ، مش آمن: ', 'No, it is not safe: '] : ['بحذر: ', 'Only with care: '])[+en] : '';
    const head = en
      ? [p.sev ? `${no || 'Yes, '}${p.a} and ${p.b} interact [1].` : `No important interaction between ${p.a} and ${p.b} [1].`, `Severity: ${L[p.sev]} [1].`]
      : [p.sev ? `${no || 'نعم، '}في تداخل بين ${p.a} و ${p.b} [1].` : `لأ، ما في تداخل مهم بين ${p.a} و ${p.b} [1].`, `الشدة: ${L[p.sev]} [1].`];
    // the table's reason is written in Arabic only, so an English answer says so
    if (!MECH.test(rest)) rest = `${p.lab ? (en ? 'What the label says' : 'النشرة') : en ? 'Mechanism (the site\'s note, in Arabic)' : 'الآلية'}: ${p.why} [1].${rest ? '\n' + rest : ''}`;
    if (!TODO.test(rest)) rest += `\n${p.sev ? doLine(p, 1, en) : `${en ? 'What to do' : 'شو نعمل'}: ${(en ? DO.en : DO.ar)[0]}`}`;
    else if (p.sev && adviceOf(p) && !saysDo(rest, p)) rest += ` ${en ? '' : adviceOf(p)} [1]`.replace(/ +/g, ' ');
    // a dangerous pair whose step only tells of one rare use of both («when used together for diabetes insipidus, watch it», 2026-12-29)
    if (p.sev === 2 && !NOT_BOTH.test(plain(rest.split('\n').filter((l) => TODO.test(l)).join(' ')))) rest = `${rest.split('\n').filter((l) => !TODO.test(l)).join('\n')}\n${doLine(p, 1, en)}`;
    return [...head, rest.trim()].filter(Boolean).join('\n');
  }
  const some = pairs.some((p) => p.sev);
  // each pair has its reason in the list, so a line under it has to say which drug it is about
  const has = (l) => new Set(pairs.flatMap((p) => [p.a, p.b]).filter((n) => l.toLowerCase().includes(n.toLowerCase()))).size;
  rest = rest.split('\n').filter((l) => (MECH.test(l) ? has(l) > 1 : TODO.test(l) ? has(l) > 0 : true)).join('\n').replace(/\n{2,}/g, '\n').trim();
  const says = (p) => (p.lab && !p.sev ? (en ? 'the label names no important effect' : 'النشرة ما بتذكر تأثير مهم') : L[p.sev]);
  const list = pairs.map((p, k) => (en ? `- ${p.a} + ${p.b}: ${says(p)}${p.lab ? `. ${p.why}` : ''} [${k + 1}].` : `- ${p.a} + ${p.b}: ${says(p)}. ${p.why} [${k + 1}].`));
  return [en ? (some ? 'Yes, there are interactions:' : 'No important interaction:') : some ? 'نعم، في تداخل:' : 'لأ، ما في تداخل مهم:', ...list, rest, TODO.test(rest) ? '' : `${en ? 'What to do' : 'شو نعمل'}: ${(en ? DO.en : DO.ar)[pairs[0].sev]}`].filter(Boolean).join('\n');
}
export const ddiAsk = (q, all, pairs = all.filter((p, k) => p.sev || !k).slice(0, 5)) => (isEn(q)
  ? `The site itself writes whether they interact and how severe it is, from its own checked table (${pairs.map((p) => `${p.a} + ${p.b}: ${SEV.en[p.sev]}`).join('; ')}). Do not write those two lines and do not disagree with them. Write only, in English: a line starting with "Mechanism:" and a line starting with "What to do:", ${pairs.length > 1 ? 'for each pair, ' : ''}each ending with its source number.`
  : `هل في تداخل وشدته بيكتبهم الموقع نفسه من جدوله (${pairs.map((p) => `${p.a} + ${p.b}: ${SEV.ar[p.sev]}`).join('؛ ')})، فما تكتبهم وما تناقضهم. اكتب بس: سطر بيبدأ بـ «الآلية:» وسطر بيبدأ بـ «شو نعمل:»${pairs.length > 1 ? ' لكل زوج' : ''}، وبآخر كل واحد رقم مصدره.`);

/* «والـ X معه؟» after a question about two drugs (owner, 2026-12-22): «معه» may be either one, so the answer covers both */
const PRON = /(?:^|[^\p{L}])(?:مع(?:ه|و|ها|هم|هن)|عليه|عليها|الو|إله|اله|الها|إلها|بدل(?:ه|و|ها)|with (?:it|them|that)|instead of it)(?![\p{L}])/iu;
// the second word of a drug's name is no drug of its own: «isosorbide dinitrate» was two drugs with an interaction between them (owner, 2026-12-30)
const TAIL = /^(?:(?:di|mono|tri)nitrate|(?:hydro)?chloride|hydrochloride|(?:hydro)?bromide|sul(?:f|ph)ate|phosphate|(?:bi)?carbonate|citrate|gluconate|tartrate|succinate|fumarate|maleate|mesylate|besylate|acetate|sodium|potassium|calcium|magnesium|mofetil|medoxomil|axetil|glargine|detemir|degludec|lispro|aspart|glulisine|valerate|propionate|furoate|decanoate)$/i;
const wholeNames = (text) => { const out = []; drugsOf(String(text)).forEach((x) => { const last = out[out.length - 1], gap = String(text).slice(0, x.at).match(/([A-Za-z]{4,})\s$/); if (!TAIL.test(x.w)) out.push({ ...x }); else if (last && last.end === x.at - 1) Object.assign(last, { w: `${last.w} ${x.w}`, end: x.end }); else if (gap) out.push({ ...x, w: `${gap[1]} ${x.w}` }); else out.push({ ...x }); }); return out; };
const known = (text, d) => { const t = ddiNames(text, d), low = new Set(t.map((x) => one(x))), said = new Set(t.flatMap((x) => [x, ...(ALSO[x] || [])]).map((x) => x.toLowerCase())); wholeNames(text).forEach(({ w }) => { if (said.has(w.toLowerCase()) || (w.includes(' ') && low.has(one(w.split(' ')[0])))) return; const g = SAME.find((x) => x.includes(w.toLowerCase())) || [w.toLowerCase()]; if (!g.some((x) => low.has(one(x)))) { t.push(w); low.add(one(w)); } }); return t; };
// → { x: the new drug(s), of: [the two or more it may mean] } or null
export function whichOne(q, hist, d) {
  const last = hist.length ? hist[hist.length - 1].q : '';
  if (!last || !PRON.test(q)) return null;
  const of = known(last, d), x = known(q, d);
  return of.length >= 2 && of.length <= 4 && x.length && !x.some((y) => of.includes(y)) ? { x, of } : null;
}
export const whichAsk = (w) => `«معه» أو الضمير بالسؤال ممكن يرجع لأي واحد من اللي بالسؤال السابق: ${w.of.join('، ')}. جاوب عنهم كلهم باختصار، كل واحد بسطر بيبدأ باسمه (${w.of.map((o) => `${w.x.join(' + ')} مع ${o}`).join('؛ ')})، وما تختار واحد منهم لحالك.`;
