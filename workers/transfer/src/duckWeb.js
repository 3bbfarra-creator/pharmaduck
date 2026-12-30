// «البحث بالإنترنت» in Quack (owner, 2026-12-21): a question the site's notes do not cover (a new drug, a guideline, a
// recent change) is answered from the web, with every source linked. webFind() gives a few results { t, url, s }:
//   1. Gemini with Google Search grounding, on the Gemini key Quack already has (where its free plan allows it);
//   2. Tavily, when TAVILY_API_KEY is set;
//   3. Wikipedia (English and Arabic) and Europe PMC, free and with no key, so a search never comes back empty-handed.
// duck.js then writes the answer from these results like from the notes ([n] after each sentence, mode 'web').
// (owner, 2026-12-22) what a source is worth is decided here, before the model reads anything: social media and answers written by an AI
// are dropped; official bodies, PubMed, journals and universities come first. A provider with nothing reliable gives its place to the
// next, and when none has any the student is told (`weak`).
import { store } from './duckStore.js';
const UA = { 'User-Agent': 'PharmaDuck/1.0 (+https://pharmaduck.com)' };
const S_MAX = 1800;
const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; };
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
// under a domain, or a name anywhere in it
const under = (h, list) => list.some((d) => h === d || h.endsWith('.' + d));
const DROP = ('facebook.com fb.com instagram.com threads.net threads.com tiktok.com x.com twitter.com t.co reddit.com redd.it quora.com pinterest.com youtube.com youtu.be linkedin.com snapchat.com telegram.org telegram.me t.me whatsapp.com discord.com discord.gg tumblr.com vk.com weibo.com twitch.tv medium.com substack.com blogspot.com wordpress.com '
  + 'openai.com chatgpt.com perplexity.ai gemini.google.com bard.google.com copilot.microsoft.com claude.ai poe.com you.com phind.com character.ai grok.com x.ai deepseek.com meta.ai mistral.ai kimi.com consensus.app iask.ai andisearch.com felo.ai genspark.ai monica.im merlin.foyer.work typeset.io scispace.com answers.com ask.com brainly.com chegg.com coursehero.com studocu.com quizlet.com scribd.com').split(' ');
const OFFICIAL = 'who.int europa.eu nice.org.uk nhs.uk fda.gov nih.gov cdc.gov medlineplus.gov mhra.gov.uk cochrane.org cochranelibrary.com ich.org usp.org bnf.org diabetes.org heart.org escardio.org acc.org idsociety.org ginasthma.org goldcopd.org kdigo.org nccn.org asco.org esmo.org acog.org aap.org ashp.org un.org unicef.org worldbank.org'.split(' ');
const JOURNAL = 'europepmc.org doi.org nejm.org thelancet.com bmj.com jamanetwork.com nature.com science.org cell.com sciencedirect.com springer.com biomedcentral.com wiley.com tandfonline.com sagepub.com mdpi.com frontiersin.org plos.org oup.com cambridge.org ahajournals.org aafp.org acpjournals.org karger.com lww.com acs.org rsc.org pubs.acs.org jstor.org ieee.org medrxiv.org biorxiv.org arxiv.org'.split(' ');
const REFERENCE = 'wikipedia.org medscape.com drugs.com rxlist.com uptodate.com msdmanuals.com merckmanuals.com merckvetmanual.com drugbank.com mayoclinic.org clevelandclinic.org hopkinsmedicine.org statpearls.com pharmgkb.org guidelinecentral.com healthline.com webmd.com britannica.com libretexts.org khanacademy.org openstax.org goodrx.com pharmacytimes.com reuters.com apnews.com bbc.com bbc.co.uk'.split(' ');
// a company's own news: only for a research, and only named as one (duckPaper.js)
const PRESS = 'businesswire.com prnewswire.com globenewswire.com newswire.com'.split(' ');
// 4 official and PubMed · 3 journals and universities · 2 references · 1 press releases · 0 anything else · -1 never
export function rankOf(h) {
  if (!h || under(h, DROP)) return -1;
  if (under(h, OFFICIAL) || /(^|\.)(gov|gob|gouv|mil)(\.[a-z]{2})?$/.test(h)) return 4;
  if (under(h, JOURNAL) || /(^|\.)(edu|ac)(\.[a-z]{2})?$/.test(h)) return 3;
  return under(h, REFERENCE) ? 2 : under(h, PRESS) || /^(?:investors?|ir|news|press)\./.test(h) ? 1 : 0;
}
// Google's links are redirects: the site is in the title («fda.gov»)
const siteOf = (x) => { const h = host(x.url); if (!/vertexaisearch|googleusercontent|google\.com$/.test(h)) return h; const m = String(x.t || '').trim().toLowerCase().match(/^(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/); return m ? m[1] : ''; };
// a title or text as plain words: «<i>In vitro</i>», «&lt;fi&gt;», «&amp;»
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };
const unent = (s) => s.replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (_, k) => ENT[k]);
export const bareText = (s) => unent(unent(String(s || ''))).replace(/<\/?[a-z][a-z0-9:-]*(?:\s[^<>]*)?\/?>/gi, (m) => (/^<\/?(?:p|br|div|li|h\d|tr|td)\b/i.test(m) ? ' ' : '')).replace(/\s+/g, ' ').trim();
// only what can be relied on, the best first; null when nothing here can
export function trusted(hits, min = 2) {
  const seen = new Set();
  const l = (hits || []).map((x, k) => ({ x: { ...x, t: bareText(x.t), s: bareText(x.s) }, k, r: rankOf(siteOf(x)) })).filter((y) => y.r >= min && y.x.s && !seen.has(y.x.url) && seen.add(y.x.url));
  // a draft out for comments is read only when there is nothing else (2026-12-27)
  const last = l.filter((y) => !DRAFT.test(`${y.x.t} ${y.x.url}`));
  return (last.length ? last : l).sort((a, b) => b.r - a.r || a.k - b.k).slice(0, 6).map((y) => y.x);
}
async function getJson(url, init = {}) {
  const r = await fetch(url, { ...init, headers: { ...UA, Accept: 'application/json', ...(init.headers || {}) }, signal: init.signal || AbortSignal.timeout(20000) });
  if (!r.ok) {
    // Google names the limit that was reached (quotaId, quotaValue)
    const t = r.status === 429 ? await r.text().catch(() => '') : '';
    const id = (t.match(/"quotaId":\s*"([^"]+)"/) || [])[1], n = (t.match(/"quotaValue":\s*"?(\d+)/) || [])[1];
    const e = new Error('http ' + r.status + (id ? ` ${id}${n ? ' = ' + n : ''}` : '')); e.status = r.status; throw e;
  }
  return r.json();
}

/* 1. Gemini + Google Search: the model searches and writes notes; the sources are its grounding chunks.
   The links Google gives are redirects (vertexaisearch…), kept as they are: they open the page. */
// Not every model has the search tool on the free plan (Google's price list gave it to the 2.5 models only, and 2.5 Flash
// answers 404 now), so a few are tried; the one that worked stays first. Flash itself is not asked: its free day is about
// 20 requests, kept for the answers. When all of them refuse, Google is skipped for G_OFF seconds (`gemini` in webFind), so
// a student does not wait for it at every search; the check on /dev always asks, and shows each model's own error.
const G_MODELS = ['gemini-flash-lite-latest', 'gemini-3.1-flash-lite'];
const G_OFF = 6 * 3600;
const G_KEY = 'https://duck.cache/web-google-off';
let gOk = '';
async function gemini(env, q) {
  if (!env.GEMINI_API_KEY) return null;
  const errs = [];
  for (const m of Array.from(new Set([gOk, env.DUCK_WEB_MODEL, ...G_MODELS].filter(Boolean)))) {
    try { const h = await geminiOf(env, m, q); if (h) { gOk = m; return h; } errs.push([m, null]); } catch (e) { errs.push([m, e]); }
  }
  // every model refused (not a search that found nothing, a timeout or a busy minute)
  const off = errs.every(([, e]) => e && [400, 403, 404, 429].includes(e.status) && !/PerMinute/.test(e.message));
  if (errs.some(([, e]) => e)) { const x = new Error(errs.map(([m, e]) => `${m}: ${e ? e.message : 'no sources'}`).join(' · ')); x.off = off; throw x; }
  return null;
}
async function google(env, q) {
  const c = store, k = new Request(G_KEY);
  if (await c.match(k)) return null;
  try { return await gemini(env, q); } catch (e) {
    if (e.off) await c.put(k, new Response('1', { headers: { 'Cache-Control': `max-age=${G_OFF}` } }));
    throw e;
  }
}
async function geminiOf(env, model, q) {
  const j = await getJson(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: `Search the web for this university student's question and write the facts that answer it, in English, as short notes. Prefer official and academic sources (for health: FDA, EMA, WHO, NICE, PubMed, drug labels). Question: ${q}` }] }],
      tools: [{ google_search: {} }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 4000 },
    }),
  });
  const c = (j.candidates || [])[0] || {};
  const text = ((c.content || {}).parts || []).filter((x) => !x.thought).map((x) => x.text || '').join('').trim();
  const g = c.groundingMetadata || {};
  const chunks = (g.groundingChunks || []).map((x) => x.web).filter((w) => w && w.uri);
  if (!text || !chunks.length) return null;
  // each source with the sentences that lean on it (groundingSupports), so the answer can cite it by number
  const by = chunks.map(() => []);
  (g.groundingSupports || []).forEach((s) => (s.groundingChunkIndices || []).forEach((i) => { if (by[i] && s.segment && s.segment.text) by[i].push(s.segment.text); }));
  const hits = chunks.map((w, i) => ({ t: w.title || host(w.uri), url: w.uri, s: cut(by[i].join(' ') || '', S_MAX) })).filter((h) => h.s);
  if (hits.length) return hits;
  // the notes with no sentence tied to a source: only when every source of them can be relied on
  const all = chunks.map((w) => ({ t: w.title || '', url: w.uri }));
  return all.every((x) => rankOf(siteOf(x)) > 1) ? [{ ...all[0], s: cut(text, S_MAX * 2) }] : all.slice(0, 1).map((x) => ({ ...x, t: '', url: 'https://x.invalid', s: '-' }));
}

/* How old a source is (owner, 2026-12-22: «مصدر أقدم من 10 سنين، دوّر على أحدث أول. إذا ما في، اكتب السنة»): from its address, its title
   or its own words; a paper on PubMed or PMC is looked up in Europe PMC. A page that tells nothing has no year. */
const OLD = 10, thisYear = () => new Date().getFullYear();
export const isOld = (h) => !!h.y && h.y < thisYear() - OLD;
export function yearOf({ url = '', t = '', s = '', d = '' }) {
  const ok = (l) => l.map(Number).filter((y) => y > 1950 && y <= thisYear()), all = (x, re) => ok(Array.from(String(x).matchAll(re)).map((m) => m[1]));
  // a page updated since it was published is as old as its update
  const own = all(s, /(?:published|updated?|revised|reviewed|posted|issued|copyright|©)\b[^\d\n]{0,30}(?:\d{1,2}[ ,/.-]+){0,2}(?:[a-z]{3,9}\.?[ ,]+)?((?:19|20)\d\d)(?!\d)/gi);
  const l = [ok([(String(d).match(/(?:19|20)\d\d/) || [])[0]]), own, all(url, /[/_-]((?:19|20)\d\d)(?=[/_-]|$)/g), all(t, /(?<!\d)((?:19|20)\d\d)(?!\d)/g)].find((x) => x.length);
  return l ? Math.max(...l) : 0;
}
async function dated(hits) {
  const l = hits.map((h) => ({ ...h }));
  const idOf = (h) => { const m = h.url.match(/(?:pubmed\.ncbi\.nlm\.nih\.gov|ncbi\.nlm\.nih\.gov\/pubmed|europepmc\.org\/article\/med)\/(\d+)/i), c = h.url.match(/\/(PMC\d+)/i), d = h.url.match(/\/(10\.\d{4,9}\/[^?#\s"]+)/); return m ? m[1] : c ? c[1].toUpperCase() : d ? d[1].toLowerCase().replace(/\/(?:full|pdf|abstract|epub)$/, '') : ''; };
  const ids = Array.from(new Set(l.map(idOf).filter(Boolean)));
  if (ids.length) {
    try {
      const q = ids.map((i) => (/^PMC/.test(i) ? `PMCID:${i}` : /^10\./.test(i) ? `DOI:"${i}"` : `(EXT_ID:${i} AND SRC:MED)`)).join(' OR ');
      const j = await getJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&resultType=lite&format=json&pageSize=25`, { signal: AbortSignal.timeout(4000) });
      const by = {};
      ((j.resultList && j.resultList.result) || []).forEach((r) => { [r.pmid, r.pmcid, String(r.doi || '').toLowerCase()].forEach((i) => { if (i) by[i] = +r.pubYear || 0; }); });
      l.forEach((h) => { const y = by[idOf(h)]; if (y) h.y = y; });
    } catch (e) { /* only what its title says, then */ }
  }
  // a paper's own page is full of other years (what it cites, an older edition): the record's year, or its title's, never one of those
  l.forEach((h) => { h.y = h.y || yearOf(idOf(h) ? { t: h.t } : h); });
  return l;
}
// something old came back: newer ones are searched for and go first; the old ones stay behind them, with their year
async function fresh(env, q, hits) {
  if (!hits.some(isOld)) return hits;
  const from = thisYear() - OLD;
  let more = [];
  try { more = await dated(trusted(env.TAVILY_API_KEY ? await tavilyOf(env, q, { include_domains: [...OFFICIAL, ...JOURNAL, ...REFERENCE], start_date: `${from}-01-01` }) : await epmc(enWords(q), from))); } catch (e) { /* the old ones, then */ }
  const all = [...hits, ...more].filter((h, i, l) => l.findIndex((x) => x.url === h.url) === i), old = all.filter(isOld).slice(0, 3);
  return [...all.filter((h) => !isOld(h)).slice(0, 6 - Math.min(old.length, 2)), ...old].slice(0, 6);
}

/* 2. Tavily: a search API made for this, 1000 free a month */
async function tavily(env, q) {
  if (!env.TAVILY_API_KEY) return null;
  // a question in plain words may bring blogs only: then it is asked again of the reliable sites alone
  const hits = await tavilyOf(env, q, { exclude_domains: DROP.slice(0, 60) });
  if (trusted(hits).length) return hits;
  const only = await tavilyOf(env, q, { include_domains: [...OFFICIAL, ...JOURNAL, ...REFERENCE] });
  return only.length ? only : hits.length ? hits : null;
}
// more: the domains to search in or leave out, and include_raw_content for the page's own text (no extra cost)
async function tavilyOf(env, q, more) {
  const j = await getJson('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.TAVILY_API_KEY },
    body: JSON.stringify({ query: q, max_results: 10, ...more, search_depth: 'basic' }),
  });
  return (j.results || []).map((r) => ({ t: r.title || host(r.url), url: r.url, s: cut(r.content, S_MAX), ...(r.published_date ? { d: r.published_date } : {}), ...(r.raw_content ? { raw: r.raw_content } : {}) })).filter((h) => h.url && h.s);
}

/* 3. Wikipedia and Europe PMC: free, no key */
async function wiki(lang, q) {
  const j = await getJson(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=3&prop=extracts|info&exintro=1&explaintext=1&inprop=url`);
  return Object.values((j.query && j.query.pages) || {}).sort((a, b) => a.index - b.index)
    .map((p) => ({ t: p.title + ' · Wikipedia', url: p.fullurl, s: cut(p.extract, S_MAX) })).filter((h) => h.s);
}
async function epmc(q, from) {
  const j = await getJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(`(${q}) AND HAS_ABSTRACT:y${from ? ` AND PUB_YEAR:[${from} TO ${thisYear()}]` : ''}`)}&resultType=core&format=json&pageSize=3`);
  return ((j.resultList && j.resultList.result) || []).map((r) => ({
    t: `${r.title || ''} (${r.pubYear || ''})`, url: r.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/` : r.doi ? `https://doi.org/${r.doi}` : `https://europepmc.org/article/${r.source}/${r.id}`,
    s: cut(bareText(r.abstractText), S_MAX),
  })).filter((h) => h.s);
}
// the words a free search needs: Arabic and filler out, English terms kept
const enWords = (q) => String(q).replace(/[^\x20-\x7E]+/g, ' ').replace(/\b(what|is|are|the|of|a|an|how|why|does|do|about|me|tell|explain|search|web|internet|latest|new)\b/gi, ' ').replace(/\s+/g, ' ').trim();
const AR_STOP = new Set('دور دورلي ابحث ابحثلي عالنت عالانترنت بالانترنت بالإنترنت النت الانترنت الإنترنت جوجل غوغل عن شو ايش إيش هل في على من اخر آخر احدث أحدث جديد'.split(' '));
/* A question on a guideline («آخر توصيات ADA») with Google and Tavily out for the day came back with encyclopedia pages (owner's trial, 2026-12-30): the
   guidelines themselves, of the last four years, are asked of Europe PMC by their kind */
const GUIDE = /guideline|recommend|standards? of care|consensus|توصي|دليل|ارشاد|إرشاد/i, NOT_TOPIC = /^(?:american|european|international|national|world|global|british|society|association|college|organization|organisation|foundation|initiative|institute|health|guidelines?|recommendations?|recommended|standards?|care|consensus|latest|current|update[ds]?|recent|treatment|management|therapy|pharmacologic(?:al)?|medication|drugs?|adults?|patients?|type|with|from|that|this|for|and|20\d\d)$/i;
export const guideQ = (q) => {
  const en = enWords(q); if (!GUIDE.test(q)) return '';
  const ws = Array.from(new Set((en.toLowerCase().match(/[a-z][a-z-]{3,}/g) || []))).filter((w) => !NOT_TOPIC.test(w)).slice(0, 3);
  return ws.length ? `TITLE:(${ws.join(' AND ')}) AND (PUB_TYPE:"Practice Guideline" OR PUB_TYPE:"Guideline" OR TITLE:guideline OR TITLE:guidelines OR TITLE:recommendations OR TITLE:"standards of care" OR TITLE:consensus)` : '';
};
// beside the guideline itself an encyclopedia page adds nothing: «آخر توصيات GINA» listed the actresses Gina Rodriguez and Gina Hinojosa (his trial, 2026-12-30)
export const guideOnly = (q, hits) => { const l = GUIDE.test(q) ? hits.filter((h) => !under(host(h.url), ['wikipedia.org'])) : hits; return l.length ? l : hits; };
async function free(q) {
  const en = enWords(q), ar = q.replace(/[^\u0600-\u06FF\s]+/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !AR_STOP.has(w)).join(' ');
  const got = await Promise.allSettled([en && wiki('en', en), ar && wiki('ar', ar), en && epmc(en), guideQ(q) && epmc(guideQ(q), thisYear() - 4)].filter(Boolean));
  // these two return something for any words: a result has to speak of what was asked
  const ws = Array.from(new Set(en.toLowerCase().match(/[a-z]{4,}/g) || [])).filter((w) => !/^(?:student|asking|with|that|have|from|this|used|treatment|patient|patients|alternative|disease|dose)$/.test(w));
  const about = (h) => { const t = `${h.t} ${h.s}`.toLowerCase(); return ws.filter((w) => t.includes(w)).length >= Math.min(2, Math.ceil(ws.length / 3)); };
  let hits = got.filter((g) => g.status === 'fulfilled').flatMap((g) => g.value).filter(about);
  hits = guideOnly(q, hits);
  return hits.length ? hits.slice(0, 6) : null;
}

// A silent source is not waited for (2026-12-23: Google took up to 40 s): after WEB_HEDGE the next is searched beside it, and the first
// with sources that can be relied on is taken
const WEB_HEDGE = 5000;
export async function webFind(env, q) {
  let weak = false;
  const on = [], first = () => Promise.any(on.map((p) => p.then((x) => x || Promise.reject(new Error('none'))))).catch(() => null);
  const one = async (via, fn) => { try { const all = await fn(), hits = trusted(all); if (hits.length) return { via, hits }; if (all && all.length) weak = true; } catch (e) { /* the next one */ } return null; };
  let r = null;
  for (const [via, fn] of [['google', () => google(env, q)], ['tavily', () => tavily(env, q)], ['free', () => free(q)]]) {
    on.push(one(via, fn));
    let c;
    r = await Promise.race([first(), new Promise((ok) => { c = setTimeout(() => ok(null), WEB_HEDGE); })]).finally(() => clearTimeout(c));
    if (r) break;
  }
  r = r || await first();
  return r ? { via: r.via, hits: await fresh(env, q, await dated(r.hits)) } : { via: '', hits: [], weak };
}
// the pages a research may cite: whole addresses (Google's are redirects, so it is not asked), and no encyclopedia anyone can edit
// Tavily gives the page's own text too, so the treatment at the end of a page is read and not only its first lines
const CLINIC = 'msdmanuals.com merckmanuals.com mayoclinic.org clevelandclinic.org hopkinsmedicine.org statpearls.com medscape.com'.split(' ');
const REF_MAX = 7000, TREATS = /treat|therap|first.line|recommend|manage|drug|dose|guideline|avoid/i;
// a page without its menus and links: its start, and what it says of treatment
export function pageText(raw) {
  const ls = Array.from(new Set(String(raw).split('\n').map((l) => l.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim()).filter((l) => l.length > 60 && /[a-z]{3} [a-z]{2}/i.test(l) && !/cookie|copyright|©|javascript|\bdoi\b/i.test(l))));
  const on = new Set();
  let n = 0;
  const take = (re, max) => ls.forEach((l, k) => { if (!on.has(k) && re.test(l) && n + l.length < max) { on.add(k); n += l.length; } });
  take(TREATS, REF_MAX * 0.6); take(/./, REF_MAX);
  return ls.filter((l, k) => on.has(k)).join('\n');
}
// a draft sent for comments, a scope: not what the body recommends
const DRAFT = /\bdraft|consultation|\bscope\b|concept.paper|comments|nice\.org\.uk\/guidance\/\S*\/documents\//i;
const updated = (raw) => { const m = String(raw || '').match(/last (?:updated?|reviewed|revised|modified|full review)\b[^\d\n]{0,30}(?:\d{1,2}[ ,/.-]+){0,2}(?:[a-z]{3,9}\.?[ ,]+)?((?:19|20)\d\d)(?!\d)/i); return m && +m[1] <= thisYear() ? +m[1] : 0; };
export async function webRefs(env, q, press = false) {
  const raw = { include_raw_content: true };
  const known = async () => (env.TAVILY_API_KEY && !press ? tavilyOf(env, q, { ...raw, include_domains: [...OFFICIAL, ...JOURNAL.filter((h) => h !== 'europepmc.org'), ...CLINIC] }) : null);
  const any = async () => (env.TAVILY_API_KEY ? tavilyOf(env, q, { ...raw, exclude_domains: DROP.slice(0, 60) }) : null);
  for (const fn of [known, any, () => free(q)]) {
    try {
      const hits = trusted(await fn(), press ? 1 : 2).filter((h) => !under(host(h.url), ['wikipedia.org']));
      const late = (h) => (DRAFT.test(h.t + ' ' + h.url) ? 2 : 0) + (isOld(h) ? 1 : 0) + (/\.nhs\.uk$/.test(siteOf(h)) ? 0.5 : 0);   // a local trust's leaflet after the national pages
      if (hits.length) return { hits: (await dated(hits.map((h) => ({ ...h, y: /\/(?:PMC\d+|10\.\d{4,9}\/)|pubmed/i.test(h.url) ? h.y : updated(h.raw) || h.y })))).sort((a, b) => late(a) - late(b)).map(({ raw: page, ...h }) => { const t = pageText(page || ''); return { ...h, s: t.length > h.s.length ? t : h.s, host: host(h.url), press: rankOf(host(h.url)) === 1 }; }) };
    } catch (e) { /* the next one */ }
  }
  return { hits: [] };
}
// the source list says the year of an old one: «aafp.org · 2000»
export const webSite = (h) => host(h.url) + (isOld(h) ? ' · ' + h.y : '');
// for «افحص الموديلات» on /dev: each source of the web search on its own, with its error
export async function webCheck(env) {
  const q = 'semaglutide indications';
  return Promise.all([['web-google', !env.GEMINI_API_KEY, () => gemini(env, q)], ['web-tavily', !env.TAVILY_API_KEY, () => tavily(env, q)], ['web-free', false, () => free(q)]].map(async ([id, no, fn]) => {
    if (no) return { id, state: 'nokey' };
    const t0 = Date.now();
    try { const h = await fn(); return { id, state: h && h.length ? 'ok' : 'empty', n: h ? h.length : 0, ms: Date.now() - t0 }; } catch (e) { return { id, state: 'error', ms: Date.now() - t0, code: String((e && e.message) || e).slice(0, 400) }; }
  }));
}
