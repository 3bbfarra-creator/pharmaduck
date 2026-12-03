/* PharmaDuck service worker — makes the site installable and lets the games open without internet.
   Pages: network first (always the latest site when online), cached copy when offline.
   Built files (/assets/), game files, fonts, emoji and three.js: served from the cache.
   PDFs, Google Sheets/Drive and /hcgi/ (API) are never touched.

   KILL SWITCH: set KILL = true and save. Every visitor's service worker then deletes its caches,
   unregisters itself and reloads the page, so the site behaves as if this file never existed.
   (One visitor can also open https://pharmaduck.com/?nosw to remove it from their own browser.) */
const KILL = false;
const VERSION = 'v53';   // v53 (2026-12-03): تصحيحات لغوية بالكيمياء الطبية (ذراع الخردل ← مجموعة الكلورو إيثيل، الحاجز الدموي الدماغي) · v52 (2026-12-03): الكيمياء الطبية منشورة بأجزائها الثلاثة (/medchem/3 وملفات medchem3-*.js) · v51 (2026-12-03): نسخة محفوظة بدون ?v= (من التحميل المسبق) ما عادت تنعرض كأنها الجديدة — صفحة العضوية كانت تنفتح بالشكل القديم · v50 (2026-12-03): رمز ?v= جديد بينزّل الملف الجديد من أول فتحة (مش من التانية) · v49 (2026-12-03): «تداخل ولا آمن؟» كانت تنفتح مربع صغير بالزاوية (اسم الكلاس pdi نفس اسم كلاس الأيقونات) — صار pdi-g · v48 (2026-12-03): ملفات الألعاب والتحدي بتتخزّن بدون رمز ?v= فبتنفتح من الكاش فورًا، والتحميل المسبق صار 4 ملفات بالمرة بدل 55 · v47 (2026-12-03): الألعاب — مهلة 20 ثانية ورسالة خطأ بدل الدوران الأبدي، وملفات الألعاب بـ v=20261203 · v46 (2026-12-02): staging بعد ما انضم إله نشر R/S للعضوية 2 (v45 على pharmaduck.com) · v44 (2026-12-02): العضوية (2) — مدرّب R/S (2-bromobutane والألدول، مع صورة المرآة) · v43 (2026-12-02): staging بعد ما انضم إله نشر العضوية (v42 على pharmaduck.com) · v41 (2026-12-02): صفحات الكيمياء — الأقسام الأربعة وصفحة اختيار الجزء صاروا صفوف بالموبايل (أيقونة ملوّنة · اسم · سطر · سهم) · v40 (2026-12-02): الكيمياء الطبية (2) — الأجزاء المهمة وأسئلة المقارنة ومختبر SAR وأسئلة الجسر (medchem2-quiz.js, medchem2-train.js, chem-bridge.js) · v39 (2026-12-02): الكيمياء الطبية (2) — رسمات 2D وR/S لـ 180 دواء، وmeloxicam، ونماذج 3D حقيقية بدل المسطّحة (medchem2-data.js) · v38 (2026-12-02): قسم الـ 3D بالكيمياء الطبية (2) — 179 دواء (medchem2-data.js) · v37 (2026-12-02): الكيمياء الطبية (2) — /medchem/1 و/medchem/2 و/medchem كصفحة اختيار (medchem2-notes.js, medchem2-past.js, medchem2-quiz.js + medchem2-pics) · v36 (2026-12-01): chemistry pages in the light theme · v35 (2026-12-01): chemistry cards under تحدي الفارما; الكيمياء الطبية on the test site only · v34 (2026-12-01): chemistry pages open on the four sections (2×2) · v33 (2026-12-01): chemistry section tabs as 4 boxes · v32 (2026-12-01): مختبر SAR on /medchem (medchem-train.js), compound names in English on the chemistry pages · v31 (2026-12-01): «تدريب» on the organic pages: reaction map, «شو الكاشف؟», «حوّل الجزيء», mechanisms with electron arrows (organic2-train.js) · v30 (2026-12-01): «تدريب» tab on the chemistry pages (chem-train.js, chem-bridge.js, medchem-train.js, organic-train.js; R/S in the data files) · v29 (2026-12-01): /organic/2 3D/2D tab (organic2-data.js, organic2-quiz.js) · v28 (2026-12-01): /organic chooser + /organic/1 and /organic/2 (organic2-notes.js, organic2-past.js; its exam pictures are cached when seen or warmed by the page) · v27 (2026-12-01): /organic 3D/2D tab (organic-data.js, organic-quiz.js) · v26 (2026-12-01): /organic (الكيمياء العضوية) on the medchem engine · v25 (2026-12-01): 2D drawings in /medchem past questions · v24 (2026-12-01): 92 more past questions in /medchem · v23 (2026-12-01): /medchem drugs in slide order · v22 (2026-12-01): all 2D drawings + macrolides, vancomycin, oxolinic acid in /medchem · v21 (2026-12-01): 2D drawings in /medchem · v20 (2026-12-01): 38 more molecules for /medchem (cephalosporins, TB, nitro drugs, oxazolidinones, rifampicin, NSAIDs) · v19 (2026-12-01): 36 more molecules for /medchem (quinolones, aminoglycosides, tetracyclines, lincosamides, chloramphenicol) · v18 (2026-12-01): /medchem sections (medchem-notes.js, medchem-past.js) · v17 (2026-12-01): medchem-quiz.js + 38 more molecules for /medchem · v16 (2026-12-01): /medchem (الكيمياء الدوائية, 3D molecules) · v15 (2026-12-01): pathology note pictures (Wikimedia) kept for offline use · v14 (2026-12-01): line icons instead of emoji · v13 (2026-12-01): دردونة from the first 6 chapters · v12 (2026-11-30): botany «امتحان دردونة» (botany-dard.js) · v11 (2026-11-30): /pathology (تحدي الباثو) · v10 (2026-11-30): /account (حسابي page) · v9 (2026-11-28): «دليل CYP» in the interaction game (ddi-cyp-data.js) + notifications (push / notificationclick below) + rush-guide-data.js (drug-guide brands in «الصيدلية مزحومة») + /pregnancy-safe · v8 (2026-11-27): home tabs + dose calculator chunk · v7 (2026-11-26c): /leaderboard · v6 (2026-11-26b): Mega Duck stage 11–20 backgrounds · v5 (2026-11-26b): fresh challenge scripts (text-order fix) · v2 (2026-11-25): /drugs and its data chunk, /botany · v3 (2026-11-26): /research · v4: /micro

const PAGES = `pd-pages-${VERSION}`;
const ASSETS = `pd-assets-${VERSION}`;
const STATIC = `pd-static-${VERSION}`;
const CDN = `pd-cdn-${VERSION}`;
const IMG = 'pd-img';   // pictures of the pathology notes: no version in the name, so a new version doesn't download them again
const KEEP = [PAGES, ASSETS, STATIC, CDN, IMG];

const ROUTES = ['/', '/challenges', '/anatomy', '/botany', '/research', '/micro', '/pathology', '/medchem', '/medchem/1', '/medchem/2', '/medchem/3', '/organic', '/organic/1', '/organic/2', '/fun', '/mega-duck', '/dashboard', '/games', '/drug-of-the-day', '/interaction-or-safe', '/busy-pharmacy', '/drugs', '/leaderboard', '/pregnancy-safe', '/account'];
const STATIC_WARM = [
  '/challenge/qbank.js', '/challenge/lessons.js', '/challenge/game.js', '/challenge/anatomy.js', '/challenge/botany.js', '/challenge/botany-data.js', '/challenge/botany-dard.js', '/challenge/research.js', '/challenge/research-data.js', '/challenge/micro.js', '/challenge/micro-data.js', '/challenge/patho.js', '/challenge/patho-data.js', '/challenge/medchem.js', '/challenge/medchem-data.js', '/challenge/medchem-quiz.js', '/challenge/medchem-notes.js', '/challenge/medchem-past.js', '/challenge/organic-notes.js', '/challenge/organic-past.js', '/challenge/organic-data.js', '/challenge/organic-quiz.js', '/challenge/organic2-notes.js', '/challenge/organic2-past.js', '/challenge/organic2-data.js', '/challenge/organic2-quiz.js', '/challenge/chem-train.js', '/challenge/chem-bridge.js', '/challenge/medchem-train.js', '/challenge/medchem2-data.js', '/challenge/medchem2-notes.js', '/challenge/medchem2-past.js', '/challenge/medchem2-quiz.js', '/challenge/medchem2-train.js', '/challenge/medchem3-data.js', '/challenge/medchem3-quiz.js', '/challenge/medchem3-notes.js', '/challenge/medchem3-past.js', '/challenge/medchem3-train.js', '/challenge/organic-train.js', '/challenge/organic2-train.js',
  '/games/dod.js', '/games/dod-data.js', '/games/dod-data-1b.js', '/games/dod-data-2.js',
  '/games/ddi.js', '/games/ddi-data.js', '/games/ddi-data-2.js', '/games/ddi-cyp-data.js', '/games/rush.js', '/games/rush-data.js', '/games/rush-style.js', '/games/rush-shop.js', '/games/rush-sci-data.js', '/games/rush-pro-data.js', '/games/rush-pro-data-2.js', '/games/rush-guide-data.js', '/games/rush-dose-data.js', '/games/rush-pro.js', '/games/rush-intro.js', '/games/rush-extra-style.js', '/games/rush-extra.js',
  '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/badge-96.png', '/icons/duck-walk.png',
];
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
// stages 1–10: PNG artwork; stages 11–20 (2026-11-26): small WebP
const MEGA_DUCK_BG = Array.from({ length: 20 }, (_, i) => `/game/bg/stage${i + 1}.${i < 10 ? 'png' : 'webp'}`);
const CDN_HOSTS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com', 'horizons-cdn.hostinger.com'];
const NAV_TIMEOUT = 4000;
// servers often send `Vary: Origin`; a module <script crossorigin> sends Origin and a warm-up fetch does not,
// so matches must ignore Vary or the saved files are never found
const MO = { ignoreVary: true };
const LOOSE = { ignoreVary: true, ignoreSearch: true };
const MAX_ASSETS = 80;
const MAX_CDN = 400;
const MAX_IMG = 80;

const OFFLINE_HTML = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>PharmaDuck</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#07120D;color:#e8f5ee;
font-family:system-ui,sans-serif;text-align:center;padding:24px}button{margin-top:16px;padding:10px 22px;border:0;
border-radius:999px;background:#34d399;color:#07120D;font-weight:700;font-size:16px}</style></head>
<body><div><div><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/></svg></div><h2>أنت غير متصل بالإنترنت</h2>
<p>افتح الموقع مرة واحدة وأنت متصل، وبعدها الألعاب بتشتغل بدون نت.</p>
<button onclick="location.reload()">حاول مرة ثانية</button></div></body></html>`;

/* ---------- install / activate ---------- */
self.addEventListener('install', (event) => {
  self.skipWaiting();
  if (KILL) return;
  event.waitUntil(warmUp().catch(() => {}));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    if (KILL) {
      for (const k of await caches.keys()) if (k.startsWith('pd-')) await caches.delete(k);
      await self.registration.unregister();
      for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
      return;
    }
    for (const k of await caches.keys()) if (k.startsWith('pd-') && !KEEP.includes(k)) await caches.delete(k);
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable().catch(() => {});
    await self.clients.claim();
  })());
});

/* ---------- warm-up: cache the pages, every built file they need, the game files and three.js ---------- */
let lastWarm = 0;
async function warmUp() {
  lastWarm = Date.now();
  const pages = await caches.open(PAGES);
  let shell = '';
  for (const r of ROUTES) {
    try {
      const res = await fetch(r, { cache: 'no-cache' });
      if (res.ok && isHtml(res)) {
        if (r === '/') shell = await res.clone().text();
        await pages.put(r, res);
      }
    } catch { /* offline: keep the old copy */ }
  }
  if (!shell) { const old = await pages.match('/', MO); if (old) shell = await old.text(); }
  if (shell) await crawlAssets(shell);
  const stat = await caches.open(STATIC);
  await pool(STATIC_WARM, 4, (u) => addIfMissing(stat, u, { cache: 'no-cache' }));
  await addIfMissing(await caches.open(CDN), THREE_URL, { mode: 'cors' });
}

/* 2026-12-03: at most `n` downloads at a time. A fresh service worker used to ask for all 55 warm-up files at once,
   and the game the player was opening right then had to wait its turn behind them. */
async function pool(items, n, fn) {
  const queue = items.slice();
  await Promise.all(Array.from({ length: Math.min(n, queue.length) }, async () => {
    while (queue.length) await fn(queue.shift());
  }));
}

/* follow /assets/ references from the page into the bundles, so lazy pages (Mega Duck) are cached too */
async function crawlAssets(html) {
  const cache = await caches.open(ASSETS);
  const seen = new Set();
  let queue = refs(html);
  for (let depth = 0; queue.length && depth < 4; depth++) {
    const next = [];
    for (const path of queue) {
      if (seen.has(path)) continue;
      seen.add(path);
      let res = await cache.match(path, MO);
      if (!res) {
        try {
          res = await fetch(path);
          if (!res.ok) continue;
          await cache.put(path, res.clone());
        } catch { continue; }
      }
      if (/\.(js|css)$/.test(path)) next.push(...refs(await res.text(), true));
    }
    queue = next;
  }
  await trim(ASSETS, MAX_ASSETS);
}
const FILE = '[A-Za-z0-9_.-]+\\.(?:js|css|png|jpe?g|webp|gif|svg|woff2?)';
function refs(text, insideAssets) {
  const out = new Set();
  for (const m of text.matchAll(new RegExp(`assets/(${FILE})`, 'g'))) out.add('/assets/' + m[1]);
  // inside a bundle, a chunk with no dependencies is imported as `./Name-hash.js`
  if (insideAssets) for (const m of text.matchAll(new RegExp(`["'\`]\\./(${FILE})["'\`]`, 'g'))) out.add('/assets/' + m[1]);
  return [...out];
}

async function warmMegaDuck() {
  const cache = await caches.open(STATIC);
  for (const u of MEGA_DUCK_BG) await addIfMissing(cache, u);
}

/* ---------- fetch ---------- */
self.addEventListener('fetch', (event) => {
  if (KILL) return;
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith('/hcgi/') || url.pathname.startsWith('/__')) return;   // API: never cached
    if (req.mode === 'navigate') return event.respondWith(page(event, url));
    if (url.pathname.startsWith('/assets/')) return event.respondWith(cacheFirst(req, ASSETS, MAX_ASSETS));
    if (url.pathname.startsWith('/game/')) {
      event.waitUntil(warmMegaDuck().catch(() => {}));
      return event.respondWith(cacheFirst(req, STATIC));
    }
    if (/^\/(challenge|games|icons)\//.test(url.pathname) || url.pathname === '/manifest.webmanifest' || url.pathname === '/og-image.png') {
      // 2026-12-03: saved under the plain path, without the ?v= token. The warm-up saves `/games/ddi.js`, while the page
      // asks for `/games/ddi.js?v=20261203`, and a cache match counts the query, so every one of those files used to miss
      // the cache and go to the network — on a slow line the game could sit there loading for a minute. The token still
      // reaches the network request itself, so a new version is still downloaded.
      return event.respondWith(staleWhileRevalidate(event, req, STATIC, url.pathname));
    }
    return;   // anything else on the site: browser default
  }

  if (isPic(url)) return event.respondWith(picFirst(req));   // pathology note pictures (Wikimedia Commons)

  if (CDN_HOSTS.includes(url.hostname)) {
    if (url.hostname === 'fonts.googleapis.com') return event.respondWith(staleWhileRevalidate(event, req, CDN));
    return event.respondWith(cacheFirst(req, CDN, MAX_CDN));
  }
  // Google Sheets / Drive / Apps Script and everything else: not touched
});

async function page(event, url) {
  const cache = await caches.open(PAGES);
  const key = url.pathname.replace(/\/+$/, '') || '/';
  const network = (async () => {
    const res = (await event.preloadResponse) || (await fetch(event.request));
    if (res.ok && isHtml(res)) {
      await cache.put(key, res.clone());
      if (Date.now() - lastWarm > 10 * 60 * 1000) event.waitUntil(res.clone().text().then((h) => { lastWarm = Date.now(); return crawlAssets(h); }).catch(() => {}));
      if (key.startsWith('/mega-duck')) event.waitUntil(warmMegaDuck().catch(() => {}));
    }
    return res;
  })();
  event.waitUntil(network.catch(() => {}));

  const cached = async () => (await cache.match(key, MO)) || (await cache.match('/', MO));
  try {
    const timeout = new Promise((resolve) => setTimeout(resolve, NAV_TIMEOUT, null));
    const res = await Promise.race([network, timeout]);
    // 403: the server answers /challenge with its public folder, so serve the app shell instead
    if (res && res.status !== 403) return res;
    const old = await cached();          // very slow network: show the saved copy now
    return old || (await network);
  } catch {
    return (await cached()) || new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function cacheFirst(req, name, max) {
  const cache = await caches.open(name);
  const hit = await cache.match(req, MO);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok || res.type === 'opaque') {
      await cache.put(req, res.clone());
      if (max) trim(name, max);
    }
    return res;
  } catch (e) {
    const loose = await cache.match(req, LOOSE);
    if (loose) return loose;
    throw e;
  }
}

async function staleWhileRevalidate(event, req, name, key) {
  const cache = await caches.open(name);
  const k = key || req;
  let hit = await cache.match(k, MO);
  // 2026-12-03: a copy is served at once only when it was saved from the same ?v= the page asks for. A copy from an older
  // ?v=, or one with no query at all (the warm-up saves the plain path, possibly before the file changed), is not trusted:
  // the new file is fetched first (up to 4 s), and the old copy is only the fallback when the line is slow or offline.
  // (Before this a warm-up copy counted as a hit, so /organic could open in last week's design on a phone.)
  const want = new URL(req.url).search, had = hit && hit.url ? new URL(hit.url).search : '';
  const old = hit && want && had !== want ? hit : null;
  if (old) hit = null;
  const update = fetch(req).then(async (res) => {
    if (res.ok || res.type === 'opaque') await cache.put(k, res.clone());
    return res;
  });
  if (hit) { event.waitUntil(update.catch(() => {})); return hit; }
  if (old) event.waitUntil(update.catch(() => {}));   // keeps saving the new file even if the old copy is shown below
  try { return old ? await Promise.race([update, new Promise((resolve, reject) => setTimeout(() => reject(new Error('slow')), 4000))]) : await update; }
  catch (e) {
    const loose = old || (await cache.match(k, LOOSE));   // e.g. qbank.js?v=new while offline
    if (loose) return loose;
    throw e;
  }
}

/* ---------- notifications (2026-11-28) ----------
   Sent only when Abdulrahman runs the "Send notification" workflow (workers/transfer/src/push.js does the sending).
   The message is {title, body, url, tag}; tapping it opens that page of the site, or brings an open tab to it. */
self.addEventListener('push', (event) => {
  let m = {};
  try { m = event.data ? event.data.json() : {}; } catch { m = { body: event.data ? event.data.text() : '' }; }
  // open tabs refresh their 🔔 list
  self.clients.matchAll({ type: 'window' }).then((tabs) => tabs.forEach((c) => c.postMessage({ type: 'pd-push' })));
  event.waitUntil(self.registration.showNotification(m.title || 'PharmaDuck', {
    body: m.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',     // small icon by the app name: the yellow line bird (owner's choice, 2026-11-29); Android draws it in one colour
    dir: 'rtl',
    lang: 'ar',
    tag: m.tag || 'pd-news',          // a newer notification replaces an older one instead of piling up
    renotify: true,                   // ...and still rings
    data: { url: typeof m.url === 'string' && m.url.startsWith('/') ? m.url : '/' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const tab = tabs.find((c) => new URL(c.url).origin === self.location.origin);
    if (tab) { await tab.focus(); if ('navigate' in tab) return tab.navigate(url).catch(() => {}); return undefined; }
    return self.clients.openWindow(url);
  })());
});

/* ---------- pictures of the pathology notes (2026-12-01) ----------
   They live on Wikimedia Commons (patho-data.js). The page shows them as plain <img>, so the first time one is
   seen it is saved here; opening the challenge also asks (message below) for all of them at once, so every
   picture works offline even if the student never scrolled to it. */
function isPic(url) {
  return (url.hostname === 'commons.wikimedia.org' && url.pathname.startsWith('/wiki/Special:FilePath/')) || url.hostname === 'upload.wikimedia.org';
}
let picCors = true;   // a CORS copy can be checked (status); if the server refuses CORS we save the opaque copy instead
async function fetchPic(url) {
  if (picCors) {
    try { return await fetch(url, { mode: 'cors' }); }   // any answer (even 404/429) is returned as it is, never saved unless ok
    catch { picCors = false; }
  }
  return fetch(url, { mode: 'no-cors' });
}
async function picFirst(req) {
  const cache = await caches.open(IMG);
  const hit = await cache.match(req.url, MO);
  if (hit) return hit;
  const res = await fetchPic(req.url);
  if (res.ok || res.type === 'opaque') { await cache.put(req.url, res.clone()); trim(IMG, MAX_IMG); }
  return res;
}
async function warmPics(urls) {
  const cache = await caches.open(IMG);
  for (const u of urls) {
    try {
      if (await cache.match(u, MO)) continue;
      const res = await fetchPic(u);
      if (res.ok || res.type === 'opaque') await cache.put(u, res);
    } catch { /* offline or refused: the next visit tries again */ }
  }
  await trim(IMG, MAX_IMG);
}
self.addEventListener('message', (event) => {
  const m = event.data;
  if (!m || m.type !== 'pd-warm-imgs' || !Array.isArray(m.urls)) return;
  const urls = m.urls.filter((u) => { try { return typeof u === 'string' && isPic(new URL(u)); } catch { return false; } }).slice(0, MAX_IMG);
  if (urls.length) event.waitUntil(warmPics(urls));
});

/* ---------- helpers ---------- */
function isHtml(res) { return (res.headers.get('content-type') || '').includes('text/html'); }

async function addIfMissing(cache, url, init) {
  if (await cache.match(url, MO)) return;
  try {
    const res = await fetch(url, init);
    if (res.ok) await cache.put(url, res);
  } catch { /* try again next time */ }
}

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}
