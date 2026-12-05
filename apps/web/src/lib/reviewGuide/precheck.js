/* «فحص قبل التسليم» (2026-12-05, owner's request after reading the faculty's past projects). The student picks the
   project's .docx; it is read here, in the browser, and never leaves the device. The checks are the mistakes those
   projects had: the same DOI on several references, Google links as references, mixed citation styles, a section
   left over from another project, a conclusion that claims results when there are none, «significant» with no
   statistics, «will be» left in the Methods, chapter numbers used twice, and missing front pages.
   precheck(arrayBuffer, st) -> { items: [{lv, t}], stats } */
import { unzipSync, strFromU8 } from 'fflate';

const ent = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

export function readDocx(buf) {
  const files = unzipSync(new Uint8Array(buf), { filter: (f) => f.name === 'word/document.xml' });
  const xml = files['word/document.xml'];
  if (!xml) throw new Error('not-docx');
  const x = strFromU8(xml);
  const out = [];
  for (const p of x.match(/<w:p[ >][\s\S]*?<\/w:p>/g) || []) {
    const style = (/<w:pStyle w:val="([^"]+)"/.exec(p) || [])[1] || '';
    const text = ent((p.match(/<w:t[^>]*>[^<]*<\/w:t>|<w:tab\/>/g) || []).map((t) => (t === '<w:tab/>' ? '\t' : t.replace(/<[^>]+>/g, ''))).join('')).replace(/\s+/g, ' ').trim();
    if (text) out.push({ text, style });
  }
  return out;
}

// which part of the project a heading opens
const KIND = [
  [/^(references?|bibliography|المراجع)\b/i, 'refs'],
  [/^(appendi(x|ces)|annex(es)?|الملاحق)\b/i, 'appendix'],
  [/^(abstract|summary)\b/i, 'abstract'],
  [/^(الملخص)/, 'abstract_ar'],
  [/^(declaration|إقرار|اقرار|اقــ)/i, 'decl'],
  [/\bliterature review\b/i, 'lit'],
  [/\b(materials? and methods?|methodology|methods?)\b/i, 'methods'],
  [/\bresults?\b/i, 'results'],
  [/\bdiscussion\b/i, 'discussion'],
  [/\bconclusions?\b/i, 'conclusion'],
  [/\bintroduction\b/i, 'intro']
];
const isToc = (t) => /\.{4,}|…{2,}|\t\s*[ivx\d]+$/i.test(t) || /\s(\d{1,3}|[ivx]{1,4})$/i.test(t) && t.length < 90 && /^(\d|chapter|list|abstract|table)/i.test(t);
const headingText = (t) => t.replace(/^(chapter\s*[(]?\s*[\divx]+\s*[)]?\s*[:.-]?\s*|[ivx]+\s*[.)]\s*|\d+(\.\d+)*\.?\s+)/i, '').trim();
function kindOf(p) {
  const t = p.text;
  if (t.length > 90 || isToc(t)) return null;
  const looks = /heading|title/i.test(p.style) || /^(chapter\b|[ivx]+\s*[.)]\s|\d+(\.\d+)*\.?\s)/i.test(t) || t.length < 40;
  if (!looks) return null;
  const h = headingText(t);
  for (const [re, k] of KIND) if (re.test(h) || re.test(t)) return k;
  return null;
}

const STRONG = /\b(effective(ness)?|safe(ty)?( profile)?|significant(ly)?|reduc(ed|es|tion)|improv(ed|es|ement)|excellent|demonstrat(ed|es)|proved|inhibit(ed|s))\b/i;
const STATS = /\bp\s*[<>=≤≥]|p-?values?|95\s*%|\bCI\b|±|\bSD\b|\bSEM\b|t-test|anova|chi/i;
const BAD_LINK = /share\.google|google\.[a-z.]+\/(search|url)|wikipedia\.org|scholar_lookup|translate\.google|bing\.com\/search/i;

export function precheck(buf, st = {}) {
  const ps = readDocx(buf);
  const items = [];
  const words = ps.reduce((a, p) => a + p.text.split(/\s+/).length, 0);
  // sections
  let cur = 'front';
  const seen = new Set();
  ps.forEach((p) => {
    const k = kindOf(p);
    if (k) { cur = k; seen.add(k); }
    p.sec = cur;
  });
  const sec = (k) => ps.filter((p) => p.sec === k);
  const all = ps.map((p) => p.text).join('\n');
  const before = (k) => { const i = ps.findIndex((p) => p.sec === k); return i < 0 ? ps : ps.slice(0, i); };

  // 1. the front pages and chapters the faculty expects
  const missing = [];
  if (!seen.has('decl') && !/declaration|إقرار|اقرار/i.test(all)) missing.push('الإقرار (Declaration)');
  if (!seen.has('abstract') && !/^abstract/im.test(all)) missing.push('Abstract');
  const arabic = (ps.filter((p) => p.sec !== 'decl' && p.sec !== 'front').map((p) => p.text).join(' ').match(/[\u0600-\u06FF]+/g) || []).length;
  if (arabic < 40) missing.push('الملخص بالعربي');
  if (!/objectives?|\baims?\b/i.test(all)) missing.push('الأهداف (1.3 Objectives)');
  if (!seen.has('refs')) missing.push('References');
  if (missing.length) items.push({ lv: 'warn', t: `ناقص: ${missing.join('، ')}.` });

  // 2. references
  const refs = sec('refs').filter((p) => !/^(references?|المراجع)\b/i.test(p.text));
  const doi = new Map();
  refs.forEach((p, i) => {
    (p.text.match(/10\.\d{4,9}\/[^\s"<>]+/gi) || []).forEach((d) => {
      const k = d.toLowerCase().replace(/[.,;)\]]+$/, '');
      if (!doi.has(k)) doi.set(k, new Set());
      doi.get(k).add(i);
    });
  });
  // the same DOI twice: either one reference listed twice, or (worse) different references given one DOI
  const key = (i) => refs[i].text.replace(/^\[?\d+[\].)\s-]*/, '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 40);
  const dupDoi = [...doi.entries()].filter(([, s]) => s.size > 1);
  const twice = dupDoi.filter(([, s]) => new Set([...s].map(key)).size === 1);
  const wrong = dupDoi.filter(([, s]) => new Set([...s].map(key)).size > 1);
  if (wrong.length) items.push({ lv: 'bad', t: `نفس الـ DOI على مراجع مختلفة: ${wrong.slice(0, 3).map(([d, s]) => `${d} (${s.size} مراجع)`).join('، ')}. واحد منهم على الأقل غلط — افحصوه على doi.org.` });
  if (twice.length) items.push({ lv: 'warn', t: `${twice.length} ${twice.length === 1 ? 'مرجع مكتوب' : 'مراجع مكتوبة'} مرتين بالقائمة (نفس الـ DOI): ${twice.slice(0, 3).map(([d]) => d).join('، ')}.` });
  const bad = ps.filter((p) => BAD_LINK.test(p.text));
  if (bad.length) items.push({ lv: 'warn', t: `${bad.length} ${bad.length === 1 ? 'مكان فيه' : 'أماكن فيها'} رابط Google أو Wikipedia بدل مرجع علمي (متل share.google). حطّوا المصدر الأصلي.` });
  // citation styles
  const body = ps.filter((p) => !['refs', 'appendix', 'front'].includes(p.sec)).map((p) => p.text).join('\n');
  const num = (body.match(/\[\d+(?:\s*[,–-]\s*\d+)*\]/g) || []);
  const ay = (body.match(/\([A-Z][A-Za-z'’-]+(?:\s+et al\.?|\s*(?:&|and)\s*[A-Z][A-Za-z'’-]+)?,?\s*(?:19|20)\d{2}[a-z]?\)/g) || []);
  if (num.length >= 3 && ay.length >= 3) items.push({ lv: 'warn', t: `التوثيق مخلوط: ${num.length} بالأرقام [1] و${ay.length} بالاسم والسنة (Author, 2020). اختاروا نمط واحد.` });
  const numbered = refs.filter((p) => /^\[?\d{1,3}[\].)\s-]/.test(p.text)).length;
  if (num.length >= 5 && numbered >= 5) {
    const cited = new Set();
    num.forEach((c) => c.replace(/[[\]\s]/g, '').split(',').forEach((part) => {
      const [a, b] = part.split(/[–-]/).map(Number);
      if (b && b > a && b - a < 50) { for (let n = a; n <= b; n++) cited.add(n); } else if (a) cited.add(a);
    }));
    const top = Math.max(...cited);
    if (top > numbered + 2) items.push({ lv: 'bad', t: `بالنص في مرجع رقم [${top}] بس قائمة المراجع فيها ${numbered} بس.` });
    const unc = [];
    for (let n = 1; n <= numbered; n++) if (!cited.has(n)) unc.push(n);
    if (unc.length && unc.length < numbered / 2) items.push({ lv: 'tip', t: `مراجع بالقائمة ما انذكرت بالنص: ${unc.slice(0, 8).join('، ')}${unc.length > 8 ? '…' : ''}.` });
  }

  // 3. pieces left over from another project
  const titleText = (String(st.title || '') + ' ' + ps.slice(0, 12).map((p) => p.text).join(' ')).toLowerCase();
  const objText = ps.filter((p) => /objective|aim/i.test(p.text)).map((p) => p.text).join(' ').toLowerCase();
  const foreign = new Set();
  sec('methods').forEach((p) => {
    for (const m of p.text.matchAll(/\b([A-Za-z][A-Za-z-]{3,})\s+(?:root\s+)?(?:extract|powder)\b/gi)) {
      const w = m[1].toLowerCase();
      if (['crude', 'plant', 'dried', 'aqueous', 'ethanolic', 'methanolic', 'the', 'this', 'herbal', 'fresh', 'leaf', 'leaves', 'seed', 'bark', 'treatment'].includes(w)) continue;
      if (!titleText.includes(w.replace(/s$/, '')) && !objText.includes(w.replace(/s$/, ''))) foreign.add(m[0]);
    }
  });
  if (foreign.size) items.push({ lv: 'bad', t: `بالـ Methods: «${[...foreign].slice(0, 3).join('»، «')}» وما إلها علاقة بعنوانكم ولا أهدافكم. منسوخة من مشروع تاني؟` });
  const early = before('refs').map((p) => p.text).join(' ');
  const appCaps = new Set();
  sec('appendix').forEach((p) => (p.text.match(/\b[A-Z]{2,6}\b/g) || []).forEach((w) => { if (!new RegExp(`\\b${w}\\b`).test(early) && !['ID', 'NO', 'OK', 'BMI', 'DNA', 'RNA'].includes(w)) appCaps.add(w); }));
  if (appCaps.size) items.push({ lv: 'warn', t: `بالملاحق: ${[...appCaps].slice(0, 5).join('، ')} — ما انذكروا ولا مرة بالمشروع. جداول من مشروع تاني؟` });

  // 4. conclusion and results
  // a Results chapter, not a «Results» line inside the Methods: a heading style, or right after «Chapter N»
  const hasResults = ps.some((p, i) => p.sec === 'results' && kindOf(p) === 'results' && (/heading\s*1|title/i.test(p.style) || /^(chapter\b|\d+\.?\s+results|[ivx]+\.\s*results)/i.test(p.text) || (ps[i - 1] && /^chapter\b/i.test(ps[i - 1].text))));
  const concl = sec('conclusion').map((p) => p.text).join(' ');
  // only an experiment can have «no results»; a review's conclusion is about the literature
  const experiment = st.type ? (st.type === 'lab' || st.type === 'animal') : /\b(?:were|was|will be)\s+(?:cultured|seeded|incubated|injected|administered|randomly divided|divided into)\b/i.test(sec('methods').map((p) => p.text).join(' '));
  if (experiment && !hasResults && concl && STRONG.test(concl)) items.push({ lv: 'bad', t: `ما في فصل Results، بس الخاتمة بتحكي «${(concl.match(STRONG) || [''])[0]}» كأنها نتيجة. إذا التجربة ما انعملت، اكتبوها «It is expected that…».` });
  if (hasResults) {
    const sig = [];
    sec('results').forEach((p) => p.text.split(/(?<=[.!?])\s+/).forEach((s) => { if (/significant/i.test(s) && !STATS.test(s)) sig.push(s); }));
    if (sig.length) items.push({ lv: 'warn', t: `${sig.length} ${sig.length === 1 ? 'جملة' : 'جمل'} بالنتائج فيها «significant» بدون p-value أو اختبار. مثلاً: «${sig[0].slice(0, 110)}${sig[0].length > 110 ? '…' : ''}»` });
    const will = sec('methods').map((p) => p.text).join(' ').match(/\bwill be\b/gi) || [];
    if (will.length >= 3) items.push({ lv: 'warn', t: `الـ Methods فيها «will be» ${will.length} مرات، والمشروع فيه نتائج. حوّلوها للماضي («were»).` });
  }

  // 5. chapter numbers used twice (2.3, 2.3)
  const nums = {};
  ps.forEach((p) => {
    if (isToc(p.text) || p.text.length > 120) return;
    const m = /^(\d+(?:\.\d+){1,3})\.?\s+[A-Za-z]/.exec(p.text);
    if (m && (/heading/i.test(p.style) || p.text.length < 90)) {
      // a contents line repeats the heading's own text, so only a different text under the same number counts
      const h = p.text.replace(/^[\d.\s]+/, '').toLowerCase().replace(/[^a-z ]/g, '').trim().slice(0, 30);
      (nums[m[1]] = nums[m[1]] || new Set()).add(h);
    }
  });
  const dup = Object.keys(nums).filter((k) => nums[k].size > 1);
  if (dup.length) items.push({ lv: 'warn', t: `أرقام عناوين مكررة: ${dup.slice(0, 6).join('، ')}. رتّبوا الترقيم (Word بيرقّم لحاله إذا استعملتوا Heading).` });

  // 6. the tool's own [brackets] left in
  const left = all.match(/\[(databases|date of last search|registration number|inclusion criteria|N studies were included\.|topic|treatment|cell line|animal model|laboratory[^\]]*|medium|Zotero \/ Rayyan)\]/g) || [];
  if (left.length) items.push({ lv: 'warn', t: `في ${left.length} ${left.length === 1 ? 'فراغ' : 'فراغات'} من مسودة الأداة لسا ما تعبّت، متل ${left[0]}.` });

  if (/[؀-ۿ]{3,}/.test(all)) items.push({ lv: 'tip', t: 'لما تحوّلوه PDF: من Word نفسه (Save as PDF)، عشان الملخص العربي ما تطلع حروفه مخربطة متل بمشاريع سابقة.' });
  if (!items.some((x) => x.lv !== 'tip')) items.unshift({ lv: 'ok', t: 'ما لقيت ولا مشكلة من اللي بفحصها. اقروه مرة أخيرة كأنكم المشرف.' });
  return { items, stats: { words, refs: refs.length, paras: ps.length } };
}
