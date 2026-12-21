// «بروبوزال» in Quack (owner, 2026-12-21: «اذا الطالب طلب بحث بروبوزال كواك يقدر يبنيه حسب ما يطلب الطالب»), step one:
// the title and the studies, from real databases, so nothing in the proposal is made up.
//   POST /duck/pcheck { titles: [en], token } → { rows: [{ v: 'free' | 'near' | 'same', hit: { t, y, url } }] }
//        each title searched in OpenAlex and Crossref; a published title that matches it (word overlap) marks it taken
//   POST /duck/pfind  { keys: [queries], page, token } → { list: [study] }  PubMed (with abstracts) and OpenAlex (has_abstract)
//   POST /duck/pget   { ref: DOI or PMID, token } → { s: study }  one study the student adds
// A study: { k, t, au: ['Smith JA'], y, j, v, i, pg, doi, pmid, ab }. Only a signed-in student (owner: «اه لكلهم»), and
// these searches cost no question of the day: they are counted apart (P_DAY a day per account). Results are kept a day.
import { accountOf } from './account.js';

const P_DAY = 60;
const AB_MAX = 1200;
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
}).replace(/\s+/g, ' ').trim();
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`)); return m ? m[1] : ''; };
const tags = (x, t) => Array.from(x.matchAll(new RegExp(`<${t}(\\s[^>]*)?>([\\s\\S]*?)</${t}>`, 'g'))).map((m) => ({ at: m[1] || '', v: m[2] }));
const cut = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);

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
    const doi = (a.match(/<ArticleId IdType="doi">([^<]+)<\/ArticleId>/) || [])[1] || (a.match(/<ELocationID EIdType="doi"[^>]*>([^<]+)</) || [])[1] || '';
    return {
      k: 'pm:' + pmid, pmid, t: unxml(tag(a, 'ArticleTitle')).replace(/\.$/, ''), au, y: +y || 0,
      j: unxml(tag(a, 'ISOAbbreviation')) || unxml(tag(tag(a, 'Journal'), 'Title')),
      v: unxml(tag(a, 'Volume')), i: unxml(tag(a, 'Issue')), pg: unxml(tag(a, 'MedlinePgn')), doi: unxml(doi).toLowerCase(), ab: cut(ab, AB_MAX),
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
    ab: cut(unxml(absOf(w.abstract_inverted_index)), AB_MAX),
  };
}
const OA_SEL = 'id,doi,title,display_name,publication_year,authorships,primary_location,biblio,ids,abstract_inverted_index';

async function getJson(url) {
  const r = await fetch(url, { headers: { ...UA, Accept: 'application/json' }, cf: { cacheTtl: DAY_S } });
  if (!r.ok) throw new Error('http ' + r.status);
  return r.json();
}
async function getText(url) {
  const r = await fetch(url, { headers: UA, cf: { cacheTtl: DAY_S } });
  if (!r.ok) throw new Error('http ' + r.status);
  return r.text();
}
const EU = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
async function pubmedIds(term, n, start = 0) {
  const j = await getJson(`${EU}esearch.fcgi?db=pubmed&retmode=json&sort=relevance&retmax=${n}&retstart=${start}&term=${encodeURIComponent(term)}`);
  return (j.esearchresult && j.esearchresult.idlist) || [];
}
async function pubmedGet(ids) {
  if (!ids.length) return [];
  return pubmedOf(await getText(`${EU}efetch.fcgi?db=pubmed&retmode=xml&rettype=abstract&id=${ids.join(',')}`));
}
async function openalexFind(q, n, page) {
  const j = await getJson(`https://api.openalex.org/works?search=${encodeURIComponent(q)}&filter=has_abstract:true,type:article&per-page=${n}&page=${page}&select=${OA_SEL}`);
  return (j.results || []).map(openalexOf).filter((s) => s.t && s.ab);
}

// one study per DOI, PMID or title
export function dedupe(list) {
  const seen = new Set(), out = [];
  for (const s of list) {
    const keys = [s.doi && 'd' + s.doi, s.pmid && 'p' + s.pmid, 't' + wordsOf(s.t).join(' ')].filter(Boolean);
    if (keys.some((k) => seen.has(k))) continue;
    keys.forEach((k) => seen.add(k)); out.push(s);
  }
  return out;
}

async function cached(key, make) {
  const req = new Request('https://duck.cache/prop/' + encodeURIComponent(key).slice(0, 900));
  const hit = await caches.default.match(req);
  if (hit) return hit.json();
  const v = await make();
  await caches.default.put(req, new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${DAY_S}` } }));
  return v;
}
const str = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
async function bumpP(env, who, day) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_use (who TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (who, day))').run();
  const r = await env.DB.prepare('INSERT INTO duck_use (who, day, n) VALUES (?, ?, 1) ON CONFLICT(who, day) DO UPDATE SET n = n + 1 RETURNING n').bind(who, day).first();
  return P_DAY - ((r && r.n) || 1);
}

export async function prop(path, body, env, now) {
  if (!['/duck/pcheck', '/duck/pfind', '/duck/pget'].includes(path)) return null;
  let acct = null;
  if (body && body.token) { try { acct = await accountOf(env, body.token, now); } catch (e) { acct = null; } }
  if (!acct) return [403, { error: 'guest' }];
  const day = new Date(now).toISOString().slice(0, 10);
  if ((await bumpP(env, 'p:' + acct.id, day)) < 0) return [429, { error: 'limit' }];
  try {
    if (path === '/duck/pcheck') {
      const titles = (Array.isArray(body.titles) ? body.titles : []).map((x) => str(x, 300)).filter((x) => x.length > 8).slice(0, 6);
      if (!titles.length) return [400, { error: 'short' }];
      const rows = await Promise.all(titles.map((t) => cached('c|' + t.toLowerCase(), async () => {
        const hits = [];
        const [oa, cr] = await Promise.allSettled([
          getJson(`https://api.openalex.org/works?filter=title.search:${encodeURIComponent(t.replace(/[,:|]/g, ' '))}&per-page=5&select=title,publication_year,doi,id`),
          getJson(`https://api.crossref.org/works?query.title=${encodeURIComponent(t)}&rows=5&select=DOI,title,issued`),
        ]);
        if (oa.status === 'fulfilled') (oa.value.results || []).forEach((w) => hits.push({ t: unxml(w.title || ''), y: w.publication_year || 0, url: w.doi || w.id || '' }));
        if (cr.status === 'fulfilled') ((cr.value.message && cr.value.message.items) || []).forEach((w) => hits.push({ t: unxml((w.title || [])[0] || ''), y: ((w.issued && w.issued['date-parts']) || [[0]])[0][0] || 0, url: w.DOI ? 'https://doi.org/' + w.DOI : '' }));
        if (oa.status !== 'fulfilled' && cr.status !== 'fulfilled') return { v: 'err' };
        let best = null, s = 0;
        hits.forEach((h) => { const o = overlap(t, h.t); if (o > s) { s = o; best = h; } });
        return { v: verdict(s), s: Math.round(s * 100), ...(best && s >= 0.6 ? { hit: best } : {}) };
      })));
      return [200, { rows }];
    }
    if (path === '/duck/pfind') {
      const keys = (Array.isArray(body.keys) ? body.keys : []).map((x) => str(x, 160)).filter((x) => x.length > 2).slice(0, 4);
      const page = Math.max(1, Math.min(5, Math.floor(+body.page) || 1));
      if (!keys.length) return [400, { error: 'short' }];
      const list = await cached(`f|${page}|${keys.join('|').toLowerCase()}`, async () => {
        const per = Math.ceil(24 / keys.length);
        const got = await Promise.allSettled(keys.flatMap((q) => [
          pubmedIds(q, per, (page - 1) * per).then(pubmedGet),
          openalexFind(q, per, page),
        ]));
        // interleave the sources, so the most relevant of each come first
        const lists = got.filter((g) => g.status === 'fulfilled').map((g) => g.value);
        const mixed = [];
        for (let k = 0; lists.some((l) => l[k]); k++) lists.forEach((l) => { if (l[k]) mixed.push(l[k]); });
        return dedupe(mixed).slice(0, 40);
      });
      return [200, { list }];
    }
    // /duck/pget
    const ref = str(body.ref, 200).replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
    let s = null;
    if (/^\d{5,9}$/.test(ref)) s = (await pubmedGet([ref]))[0] || null;
    else if (/^10\.\d{4,9}\/\S+$/.test(ref)) {
      try { s = openalexOf(await getJson(`https://api.openalex.org/works/https://doi.org/${encodeURIComponent(ref)}?select=${OA_SEL}`)); } catch (e) { s = null; }
      if (s && !s.ab && s.pmid) s = (await pubmedGet([s.pmid]))[0] || s;
    } else return [400, { error: 'ref' }];
    if (!s || !s.t) return [404, { error: 'none' }];
    return [200, { s }];
  } catch (e) {
    return [503, { error: 'busy' }];
  }
}
