// «البحث بالإنترنت» in Quack (owner, 2026-12-21): a question the site's notes do not cover (a new drug, a guideline, a
// recent change) is answered from the web, with every source linked. webFind() gives a few results { t, url, s }:
//   1. Gemini with Google Search grounding, on the Gemini key Quack already has (where its free plan allows it);
//   2. Tavily, when TAVILY_API_KEY is set;
//   3. Wikipedia (English and Arabic) and Europe PMC, free and with no key, so a search never comes back empty-handed.
// duck.js then writes the answer from these results like from the notes ([n] after each sentence, mode 'web').
const UA = { 'User-Agent': 'PharmaDuck/1.0 (+https://pharmaduck.com)' };
const S_MAX = 1800;
const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; };
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
async function getJson(url, init = {}) {
  const r = await fetch(url, { ...init, headers: { ...UA, Accept: 'application/json', ...(init.headers || {}) }, signal: AbortSignal.timeout(20000) });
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
const G_MODELS = ['gemini-flash-lite-latest', 'gemini-3.1-flash-lite', 'gemini-2.5-flash-lite'];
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
  const c = caches.default, k = new Request(G_KEY);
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
  return hits.length ? hits.slice(0, 6) : [{ t: chunks[0].title || 'Google', url: chunks[0].uri, s: cut(text, S_MAX * 2) }];
}

/* 2. Tavily: a search API made for this, 1000 free a month */
async function tavily(env, q) {
  if (!env.TAVILY_API_KEY) return null;
  const j = await getJson('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.TAVILY_API_KEY },
    body: JSON.stringify({ query: q, max_results: 6, search_depth: 'basic' }),
  });
  const hits = (j.results || []).map((r) => ({ t: r.title || host(r.url), url: r.url, s: cut(r.content, S_MAX) })).filter((h) => h.url && h.s);
  return hits.length ? hits : null;
}

/* 3. Wikipedia and Europe PMC: free, no key */
async function wiki(lang, q) {
  const j = await getJson(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=3&prop=extracts|info&exintro=1&explaintext=1&inprop=url`);
  return Object.values((j.query && j.query.pages) || {}).sort((a, b) => a.index - b.index)
    .map((p) => ({ t: p.title + ' · Wikipedia', url: p.fullurl, s: cut(p.extract, S_MAX) })).filter((h) => h.s);
}
async function epmc(q) {
  const j = await getJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(`(${q}) AND HAS_ABSTRACT:y`)}&resultType=core&format=json&pageSize=3`);
  return ((j.resultList && j.resultList.result) || []).map((r) => ({
    t: `${r.title || ''} (${r.pubYear || ''})`, url: r.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/` : r.doi ? `https://doi.org/${r.doi}` : `https://europepmc.org/article/${r.source}/${r.id}`,
    s: cut(String(r.abstractText || '').replace(/<[^>]+>/g, ' '), S_MAX),
  })).filter((h) => h.s);
}
// the words a free search needs: Arabic and filler out, English terms kept
const enWords = (q) => String(q).replace(/[^\x20-\x7E]+/g, ' ').replace(/\b(what|is|are|the|of|a|an|how|why|does|do|about|me|tell|explain|search|web|internet|latest|new)\b/gi, ' ').replace(/\s+/g, ' ').trim();
const AR_STOP = new Set('دور دورلي ابحث ابحثلي عالنت عالانترنت بالانترنت بالإنترنت النت الانترنت الإنترنت جوجل غوغل عن شو ايش إيش هل في على من اخر آخر احدث أحدث جديد'.split(' '));
async function free(q) {
  const en = enWords(q), ar = q.replace(/[^\u0600-\u06FF\s]+/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !AR_STOP.has(w)).join(' ');
  const got = await Promise.allSettled([en && wiki('en', en), ar && wiki('ar', ar), en && epmc(en)].filter(Boolean));
  const hits = got.filter((g) => g.status === 'fulfilled').flatMap((g) => g.value);
  return hits.length ? hits.slice(0, 6) : null;
}

export async function webFind(env, q) {
  for (const [via, fn] of [['google', () => google(env, q)], ['tavily', () => tavily(env, q)], ['free', () => free(q)]]) {
    try { const hits = await fn(); if (hits && hits.length) return { via, hits }; } catch (e) { /* the next one */ }
  }
  return { via: '', hits: [] };
}
export const webHost = host;
// for «افحص الموديلات» on /dev: each source of the web search on its own, with its error
export async function webCheck(env) {
  const q = 'semaglutide indications';
  return Promise.all([['web-google', !env.GEMINI_API_KEY, () => gemini(env, q)], ['web-tavily', !env.TAVILY_API_KEY, () => tavily(env, q)], ['web-free', false, () => free(q)]].map(async ([id, no, fn]) => {
    if (no) return { id, state: 'nokey' };
    const t0 = Date.now();
    try { const h = await fn(); return { id, state: h && h.length ? 'ok' : 'empty', n: h ? h.length : 0, ms: Date.now() - t0 }; } catch (e) { return { id, state: 'error', ms: Date.now() - t0, code: String((e && e.message) || e).slice(0, 400) }; }
  }));
}
