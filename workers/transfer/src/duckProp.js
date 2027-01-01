// «بروبوزال» in Quack (owner, 2026-12-21: «اذا الطالب طلب بحث بروبوزال كواك يقدر يبنيه حسب ما يطلب الطالب»), step one:
// the title and the studies, from real databases, so nothing in the proposal is made up.
//   POST /duck/pcheck { titles: [en], token } → { rows: [{ v: 'free' | 'near' | 'same', hit: { t, y, url } }] }
//        each title searched in OpenAlex and Crossref; a published title that matches it (word overlap) marks it taken
//   POST /duck/pfind  { keys: [queries], page, about, token } → { list: [study + g], src: { pubmed: n | 'err 429', europepmc, openalex } }
//        g: how close it is to the proposal (`about`): 2 direct, 1 near, 0 far, direct first (gradeStudies in duckPropCheck.js)
//        PubMed (one search after another, then one efetch), Europe PMC, and OpenAlex only with OPENALEX_API_KEY
//   POST /duck/pget   { ref: DOI or PMID, about, token } → { s: study }  one study the student adds
// A study: { k, t, au: ['Smith JA'], y, j, v, i, pg, doi, pmid, ab }. Only a signed-in student (owner: «اه لكلهم»), and
// these searches cost no question of the day: they are counted apart (P_DAY a day per account). Results are kept a day.
import { store } from './duckStore.js';
import { accountOf } from './account.js';
import { isAdminAcct } from './tweaks.js';
import { shortAb, aboutOf, gradeStudies } from './duckPropCheck.js';

const P_DAY = 60;
const AB_MAX = 1800;   // a longer one loses its middle, never its result (shortAb)
const UA = { 'User-Agent': 'PharmaDuck/1.0 (+https://pharmaduck.com)' };
const DAY_S = 24 * 3600;

const STOP = new Set('a an the of in on for and or to with among at by from as is are its their between vs versus study'.split(' '));
const wordsOf = (s) => String(s || '').toLowerCase().replace(/<[^>]+>/g, ' ').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').split(' ').filter((w) => w && !STOP.has(w));
// how much of the student's title a published one covers, both ways
export function overlap(a, b) {
  const A = new Set(wordsOf(a)), B = new Set(wordsOf(b));
  if (!A.size || !B.size) return 0;
  let n = 0; A.forEach((w) => { if (B.has(w)) n++; });
  return Math.min(n / A.size, n / B.size) * 0.4 + (n / A.size) * 0.6;
}
export const verdict = (s) => (s >= 0.85 ? 'same' : s >= 0.6 ? 'near' : 'free');

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const unxml = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
  if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
  return ENT[e.toLowerCase()] ?? m;
}).replace(/<\/?(?:b|i|u|em|strong|sub|sup|br|p|jats:\w+)\s*\/?>/gi, '').replace(/\s+/g, ' ').trim();
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`)); return m ? m[1] : ''; };
const tags = (x, t) => Array.from(x.matchAll(new RegExp(`<${t}(\\s[^>]*)?>([\\s\\S]*?)</${t}>`, 'g'))).map((m) => ({ at: m[1] || '', v: m[2] }));

// PubMed's efetch XML, one study per <PubmedArticle> (Workers have no DOMParser)
export function pubmedOf(xml) {
  return tags(xml, 'PubmedArticle').map(({ v: a }) => {
    const pmid = unxml(tag(a, 'PMID'));
    const ab = tags(a, 'AbstractText').map(({ at, v }) => { const l = at.match(/Label="([^"]+)"/); return (l ? l[1].charAt(0) + l[1].slice(1).toLowerCase() + ': ' : '') + unxml(v); }).join(' ');
    const au = tags(tag(a, 'AuthorList'), 'Author').map(({ v }) => {
      const ln = unxml(tag(v, 'LastName')), ini = unxml(tag(v, 'Initials')), col = unxml(tag(v, 'CollectiveName'));
      return ln ? `${ln} ${ini}`.trim() : col;
    }).filter(Boolean);
    const pd = tag(a, 'PubDate');
    const y = unxml(tag(pd, 'Year')) || (unxml(tag(pd, 'MedlineDate')).match(/\d{4}/) || [''])[0];
    const pt = tags(a, 'PublicationType').map((x) => unxml(x.v)).join('|');
    const doi = (a.match(/<ArticleId IdType="doi">([^<]+)<\/ArticleId>/) || [])[1] || (a.match(/<ELocationID EIdType="doi"[^>]*>([^<]+)</) || [])[1] || '';
    return {
      k: 'pm:' + pmid, pmid, t: unxml(tag(a, 'ArticleTitle')).replace(/\.$/, ''), au, y: +y || 0,
      j: unxml(tag(a, 'ISOAbbreviation')) || unxml(tag(tag(a, 'Journal'), 'Title')),
      v: unxml(tag(a, 'Volume')), i: unxml(tag(a, 'Issue')), pg: unxml(tag(a, 'MedlinePgn')), doi: unxml(doi).toLowerCase(), ab: shortAb(ab, AB_MAX),
      pmc: (a.match(/<ArticleId IdType="pmc">(PMC\d+)</) || [])[1] || '',
      ty: /guideline|consensus/i.test(pt) ? 'guideline' : /review|meta-analysis/i.test(pt) ? 'review' : /clinical trial|randomized/i.test(pt) ? 'trial' : 'paper',
    };
  }).filter((s) => s.t && s.ab);
}
// OpenAlex: the abstract comes as words → positions; authors as full names, made «Surname AB» for Vancouver
const absOf = (inv) => { if (!inv) return ''; const w = []; Object.entries(inv).forEach(([t, ps]) => ps.forEach((p) => { w[p] = t; })); return w.filter(Boolean).join(' '); };
export function vanName(n) {
  const p = String(n || '').replace(/[.,]/g, ' ').split(/\s+/).filter(Boolean);
  if (p.length < 2) return p[0] || '';
  const last = p.pop();
  return `${last} ${p.map((x) => x[0].toUpperCase()).join('')}`;
}
export function openalexOf(w) {
  const b = w.biblio || {};
  const doi = String(w.doi || '').replace(/^https?:\/\/doi\.org\//i, '').toLowerCase();
  const pmid = String((w.ids && w.ids.pmid) || '').replace(/\D/g, '');
  return {
    k: pmid ? 'pm:' + pmid : doi ? 'doi:' + doi : 'oa:' + String(w.id || '').split('/').pop(), pmid, doi,
    t: unxml(w.title || w.display_name || '').replace(/\.$/, ''), au: (w.authorships || []).map((a) => vanName(a.author && a.author.display_name)).filter(Boolean),
    y: +w.publication_year || 0, j: unxml((w.primary_location && w.primary_location.source && w.primary_location.source.display_name) || ''),
    v: b.volume || '', i: b.issue || '', pg: b.first_page ? (b.last_page && b.last_page !== b.first_page ? `${b.first_page}-${b.last_page}` : b.first_page) : '',
    ab: shortAb(unxml(absOf(w.abstract_inverted_index)), AB_MAX),
  };
}
const OA_SEL = 'id,doi,title,display_name,publication_year,authorships,primary_location,biblio,ids,abstract_inverted_index';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// a 429 or 5xx is tried once more after a short wait; the error keeps its status, so the student is told which source failed
async function fetchOk(url, headers) {
  for (let k = 0; ; k++) {
    // the second time past Cloudflare's cache, which may be holding the refusal itself
    const r = await fetch(url, { headers: { ...UA, ...headers }, ...(k ? {} : { cf: { cacheTtl: DAY_S } }) });
    if (r.ok) return r;
    if (k < 1 && (r.status === 429 || r.status >= 500)) { await sleep(1200); continue; }
    const e = new Error('http ' + r.status); e.status = r.status; throw e;
  }
}
const getJson = async (url, h) => (await fetchOk(url, { Accept: 'application/json', ...h })).json();
const getText = async (url) => (await fetchOk(url)).text();

// what the AI gives as search words, made plain: no quotes, field tags, brackets or AND/OR
export const plainQ = (q) => String(q || '').replace(/\[[a-z ]+\]/gi, ' ').replace(/["“”()[\]{}*]/g, ' ').replace(/\b(AND|OR|NOT)\b/g, ' ').replace(/\s+/g, ' ').trim();

/* PubMed: 3 requests a second without a key (10 with NCBI_API_KEY), so the searches go one after another,
   then a single efetch for all of them. Firing them all at once was what failed silently. */
const EU = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
const euKey = (env) => `&tool=pharmaduck${env && env.NCBI_API_KEY ? '&api_key=' + env.NCBI_API_KEY : ''}`;
async function pubmedIds(env, term, n, start = 0) {
  const j = await getJson(`${EU}esearch.fcgi?db=pubmed&retmode=json&sort=relevance&retmax=${n}&retstart=${start}&term=${encodeURIComponent(term + ' AND hasabstract')}${euKey(env)}`);
  return (j.esearchresult && j.esearchresult.idlist) || [];
}
async function pubmedGet(env, ids) {
  if (!ids.length) return [];
  return pubmedOf(await getText(`${EU}efetch.fcgi?db=pubmed&retmode=xml&rettype=abstract&id=${ids.join(',')}${euKey(env)}`));
}
export async function pubmedFind(env, keys, per, page) {
  const lists = [], off = [];
  let err = null;
  const one = async (q, k) => { try { lists[k] = await pubmedIds(env, q, per, (page - 1) * per); } catch (e) { err = e; lists[k] = []; off.push(k); } await sleep(env && env.NCBI_API_KEY ? 120 : 380); };
  for (const [k, q] of keys.entries()) await one(q, k);
  // a search that failed is asked once more at the end; the others' studies stand without it
  if (off.length) { await sleep(1000); for (const k of off.splice(0)) await one(keys[k], k); }
  if (off.length === keys.length) throw err;
  const ids = [];
  for (let k = 0; lists.some((l) => l[k]); k++) lists.forEach((l) => { if (l[k] && !ids.includes(l[k])) ids.push(l[k]); });
  const out = [];
  for (let i = 0; i < ids.length; i += 40) out.push(...await pubmedGet(env, ids.slice(i, i + 40)));
  return out;
}

/* Europe PMC: no key, generous, abstracts included (PubMed and more). The main second source now. */
const EPMC = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search';
export function epmcOf(r) {
  const j = (r.journalInfo || {}), jj = j.journal || {};
  const au = ((r.authorList && r.authorList.author) || []).map((a) => (a.lastName ? `${a.lastName} ${String(a.initials || '').replace(/\W/g, '')}`.trim() : /^\S+(?: \S+)? [A-Z]{1,3}$/.test(a.fullName || '') ? a.fullName : vanName(a.fullName || a.collectiveName))).filter(Boolean);
  const pmid = String(r.pmid || '').replace(/\D/g, ''), doi = String(r.doi || '').toLowerCase();
  return {
    k: pmid ? 'pm:' + pmid : doi ? 'doi:' + doi : 'ep:' + r.id, pmid, doi,
    t: unxml(r.title || '').replace(/\.$/, ''), au, y: +r.pubYear || +j.yearOfPublication || 0,
    j: unxml(jj.isoabbreviation || jj.title || (r.bookOrReportDetails && r.bookOrReportDetails.publisher) || ''),
    v: j.volume || '', i: j.issue || '', pg: r.pageInfo || '', ab: shortAb(unxml(String(r.abstractText || '').replace(/<\/(h\d)>/gi, ': ').replace(/<\/?(h\d|p|br|div)[^>]*>/gi, ' ')).replace(/::/g, ':'), AB_MAX),
  };
}
async function epmcFind(q, per, page) {
  // Europe PMC pages by cursor; the page asked for is the last `per` of the first page×per
  const j = await getJson(`${EPMC}?query=${encodeURIComponent(`(${q}) AND HAS_ABSTRACT:y AND SRC:MED`)}&resultType=core&format=json&pageSize=${Math.min(1000, per * page)}`);
  return ((j.resultList && j.resultList.result) || []).slice((page - 1) * per).map(epmcOf).filter((s) => s.t && s.ab);
}

/* OpenAlex wants a free key since 2026-02-13 (100 credits a day without one, shared by every Cloudflare worker):
   used only when OPENALEX_API_KEY is set. */
const oaKey = (env) => (env && env.OPENALEX_API_KEY ? '&api_key=' + env.OPENALEX_API_KEY : '');
async function openalexFind(env, q, n, page) {
  const j = await getJson(`https://api.openalex.org/works?search=${encodeURIComponent(q)}&filter=has_abstract:true,type:article&per-page=${n}&page=${page}&select=${OA_SEL}${oaKey(env)}`);
  return (j.results || []).map(openalexOf).filter((s) => s.t && s.ab);
}

// the paragraphs of an open paper, as lines
export const bodyOf = (xml) => { const b = xml.indexOf('<body'); return b < 0 ? '' : tags(xml.slice(b, b + 200000).split('</body>')[0].replace(/<xref[^>]*>[^<]*<\/xref>/g, ''), 'p').map((x) => unxml(x.v)).join('\n'); };
// the published sources of a research (duckPaper.js): for each thing it covers a guideline and a review, or the trials of a medicine,
// newest years only. PubMed; Europe PMC when it fails
export async function studiesFor(env, plan, year) {
  const its = plan.items.map(plainQ).slice(0, 6), since = `AND ${year - 6}:${year}[dp]`, more = plan.pubmed.map((x) => `${plainQ(x)} ${since}`);
  const trials = ['drug', 'trial'].includes(plan.kind);
  // one search for all the guidelines: Cloudflare gives one question 50 requests
  const keys = [`(${its.map((x) => `${x}[ti]`).join(' OR ')}) AND (guideline[pt] OR practice guideline[pt]) ${since}`,
    ...its.flatMap((x) => [`${x}[ti] AND (review[pt] OR systematic review[pt]) AND (treatment[ti] OR management[ti] OR therapy[ti] OR guideline[ti] OR recommendations[ti]) ${since}`, ...(trials ? [`${x}[tiab] AND (randomized controlled trial[pt] OR clinical trial, phase iii[pt])`] : [])]), ...more];
  let list = [];
  try { list = await pubmedFind(env, keys, trials ? 3 : 2, 1); } catch (e) { /* the other one */ }
  if (list.length < 2) { const ls = await Promise.all(its.map((x) => epmcFind(`TITLE:"${x}" AND PUB_TYPE:"review" AND PUB_YEAR:[${year - 6} TO ${year}]`, 3, 1).catch(() => []))); for (let k = 0; ls.some((l) => l[k]); k++) ls.forEach((l) => { if (l[k]) list.push(l[k]); }); }
  list = dedupe(list).slice(0, 16);
  // an open paper is read whole, not only its abstract: the order of the drugs is in the body
  await Promise.all(list.filter((s) => s.pmc).slice(0, 6).map(async (s) => { try { s.full = bodyOf(await getText(`https://www.ebi.ac.uk/europepmc/webservices/rest/${s.pmc}/fullTextXML`)); } catch (e) { /* the abstract, then */ } }));
  return list;
}

// one study per DOI, PMID or title
export function dedupe(list) {
  const seen = new Set(), out = [];
  for (const s of list) {
    if (/^(?:correction|corrigendum|erratum|retraction|retracted|expression of concern|withdrawn)\b/i.test(s.t)) continue;   // a notice, not a study
    const keys = [s.doi && 'd' + s.doi, s.pmid && 'p' + s.pmid, 't' + wordsOf(s.t).join(' ')].filter(Boolean);
    if (keys.some((k) => seen.has(k))) continue;
    keys.forEach((k) => seen.add(k)); out.push(s);
  }
  return out;
}

// kept a day only when it is worth keeping (`keep`), so one bad moment of a database is not served all day
async function cached(key, make, keep = () => true) {
  const req = new Request('https://duck.cache/prop/' + encodeURIComponent(key).slice(0, 900));
  const hit = await store.match(req);
  if (hit) return hit.json();
  const v = await make();
  if (keep(v)) await store.put(req, new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${DAY_S}` } }));
  return v;
}
const str = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
async function bumpP(env, who, day) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_use (who TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (who, day))').run();
  const r = await env.DB.prepare('INSERT INTO duck_use (who, day, n) VALUES (?, ?, 1) ON CONFLICT(who, day) DO UPDATE SET n = n + 1 RETURNING n').bind(who, day).first();
  return P_DAY - ((r && r.n) || 1);
}

// ask(sys, prompt) → a model's text or null (duck.js)
export async function prop(path, body, env, now, ask = async () => null) {
  if (!['/duck/pcheck', '/duck/pfind', '/duck/pget'].includes(path)) return null;
  let acct = null;
  if (body && body.token) { try { acct = await accountOf(env, body.token, now); } catch (e) { acct = null; } }
  if (!acct) return [403, { error: 'guest' }];
  const day = new Date(now).toISOString().slice(0, 10);
  if (!isAdminAcct(env, acct) && (await bumpP(env, 'p:' + acct.id, day)) < 0) return [429, { error: 'day' }];
  try {
    if (path === '/duck/pcheck') {
      const titles = (Array.isArray(body.titles) ? body.titles : []).map((x) => str(x, 300)).filter((x) => x.length > 8).slice(0, 6);
      if (!titles.length) return [400, { error: 'short' }];
      const rows = await Promise.all(titles.map((t) => cached('c|' + t.toLowerCase(), async () => {
        const hits = [];
        const no = Promise.reject(new Error('no key'));
        no.catch(() => {});
        const [oa, cr, ep] = await Promise.allSettled([
          env.OPENALEX_API_KEY ? getJson(`https://api.openalex.org/works?filter=title.search:${encodeURIComponent(t.replace(/[,:|]/g, ' '))}&per-page=5&select=title,publication_year,doi,id${oaKey(env)}`) : no,
          getJson(`https://api.crossref.org/works?query.title=${encodeURIComponent(t)}&rows=5&select=DOI,title,issued`),
          getJson(`${EPMC}?query=${encodeURIComponent('TITLE:(' + plainQ(t) + ')')}&format=json&pageSize=5`),
        ]);
        if (oa.status === 'fulfilled') (oa.value.results || []).forEach((w) => hits.push({ t: unxml(w.title || ''), y: w.publication_year || 0, url: w.doi || w.id || '' }));
        if (cr.status === 'fulfilled') ((cr.value.message && cr.value.message.items) || []).forEach((w) => hits.push({ t: unxml((w.title || [])[0] || ''), y: ((w.issued && w.issued['date-parts']) || [[0]])[0][0] || 0, url: w.DOI ? 'https://doi.org/' + w.DOI : '' }));
        if (ep.status === 'fulfilled') ((ep.value.resultList && ep.value.resultList.result) || []).forEach((w) => hits.push({ t: unxml(w.title || ''), y: +w.pubYear || 0, url: w.doi ? 'https://doi.org/' + w.doi : w.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${w.pmid}/` : '' }));
        if (oa.status !== 'fulfilled' && cr.status !== 'fulfilled' && ep.status !== 'fulfilled') return { v: 'err' };
        let best = null, s = 0;
        hits.forEach((h) => { const o = overlap(t, h.t); if (o > s) { s = o; best = h; } });
        return { v: verdict(s), s: Math.round(s * 100), ...(best && s >= 0.6 ? { hit: best } : {}) };
      }, (r) => r.v !== 'err')));
      return [200, { rows }];
    }
    if (path === '/duck/pfind') {
      const keys = (Array.isArray(body.keys) ? body.keys : []).map((x) => str(x, 160)).filter((x) => x.length > 2).slice(0, 4);
      const page = Math.max(1, Math.min(5, Math.floor(+body.page) || 1));
      if (!keys.length) return [400, { error: 'short' }];
      const got = await cached(`f3|${page}|${keys.join('|').toLowerCase()}`, async () => {
        const qs = keys.map(plainQ).filter(Boolean);
        const per = Math.max(6, Math.ceil(30 / qs.length));
        const src = {};
        const one = async (name, fn) => {
          try { const l = await fn(); src[name] = l.length; return l; } catch (e) { src[name] = 'err' + (e.status ? ' ' + e.status : ''); return []; }
        };
        const lists = await Promise.all([
          one('pubmed', () => pubmedFind(env, qs, per, page)),
          one('europepmc', async () => { const ls = await Promise.all(qs.map((q) => epmcFind(q, per, page))); const o = []; for (let k = 0; ls.some((l) => l[k]); k++) ls.forEach((l) => { if (l[k]) o.push(l[k]); }); return o; }),
          env.OPENALEX_API_KEY ? one('openalex', async () => (await Promise.all(qs.map((q) => openalexFind(env, q, per, page)))).flat()) : Promise.resolve([]),
        ]);
        // interleave the sources, so the most relevant of each come first
        const mixed = [];
        for (let k = 0; lists.some((l) => l[k]); k++) lists.forEach((l) => { if (l[k]) mixed.push(l[k]); });
        let list = dedupe(mixed);
        // too few: the broad words of the first query, once
        if (list.length < 12 && page === 1 && qs[0] && qs[0].split(' ').length > 2) {
          const wide = qs[0].split(' ').slice(0, 2).join(' ');
          list = dedupe([...list, ...await one('wide', () => epmcFind(wide, 25, 1))]);
        }
        return { list: list.slice(0, 50), src };
      }, (v) => v.list.length >= 10 && !Object.values(v.src).some((x) => String(x).startsWith('err')));
      const g = await gradeStudies(got.list, aboutOf(body.about), ask);
      return [200, { ...got, list: g.list, by: g.by }];
    }
    // /duck/pget
    const ref = str(body.ref, 200).replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
    let s = null;
    if (/^\d{5,9}$/.test(ref)) s = (await pubmedGet(env, [ref]))[0] || null;
    else if (/^10\.\d{4,9}\/\S+$/.test(ref)) {
      try {
        const r = (await getJson(`${EPMC}?query=${encodeURIComponent('DOI:"' + ref + '"')}&resultType=core&format=json&pageSize=1`)).resultList.result[0];
        s = r ? epmcOf(r) : null;
      } catch (e) { s = null; }
      if (!s && env.OPENALEX_API_KEY) { try { s = openalexOf(await getJson(`https://api.openalex.org/works/https://doi.org/${encodeURIComponent(ref)}?select=${OA_SEL}${oaKey(env)}`)); } catch (e) { s = null; } }
      if (s && !s.ab && s.pmid) s = (await pubmedGet(env, [s.pmid]))[0] || s;
    } else return [400, { error: 'ref' }];
    if (!s || !s.t) return [404, { error: 'none' }];
    return [200, { s: (await gradeStudies([s], aboutOf(body.about), ask)).list[0] }];
  } catch (e) {
    return [503, { error: 'busy' }];
  }
}

// for «افحص الموديلات» on /dev: each research database on its own, with its error
export async function propCheck(env) {
  const q = 'antibiotic self-medication students';
  const src = [
    ['pubmed', false, () => pubmedFind(env, [q], 3, 1)],
    ['europepmc', false, () => epmcFind(q, 3, 1)],
    ['crossref', false, async () => (await getJson(`https://api.crossref.org/works?query.title=${encodeURIComponent(q)}&rows=3&select=DOI,title,issued`)).message.items],
    ['openalex', !env.OPENALEX_API_KEY, () => openalexFind(env, q, 3, 1)],
  ];
  return Promise.all(src.map(async ([id, no, fn]) => {
    if (no) return { id, state: 'nokey' };
    const t0 = Date.now();
    try { const l = await fn(); return { id, state: l.length ? 'ok' : 'empty', n: l.length, ms: Date.now() - t0 }; } catch (e) { return { id, state: 'error', ms: Date.now() - t0, code: String((e && e.message) || e).slice(0, 120) }; }
  }));
}
