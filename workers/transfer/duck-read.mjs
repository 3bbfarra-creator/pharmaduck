// «اسأل البطة» (2026-12-21, owner: «اعمل 2»): GitHub Actions reads the Drive library itself, in place of the
// Apps Script (apps/google-apps-script/DuckText.gs), which Google gives ~90 minutes a day and would take ~3 days.
// Run by .github/workflows/duck-read.yml. Needs DUCK_SA_KEY: a Google Cloud service account's JSON key, the account
// shared as Viewer on the library folder (DUCK_ROOT). Needs pdftotext/pdftoppm (poppler-utils), tesseract, unzip,
// and soffice only for old .doc/.ppt files.
//
//   node duck-read.mjs read           walk the folder, read new and changed files into the cache (DUCK_CACHE)
//   node duck-read.mjs sql <libHash>  write duck-lib.sql: only the files that changed since the last load, or all of
//                                     them when <libHash> (duck_meta 'lib' in D1) is not the cache's own; prints the
//                                     number of files in it, or "none"
//   node duck-read.mjs loaded         after duck-lib.sql went into D1: remember what was loaded
//   node duck-read.mjs stale <rows>   <rows>: the kept answers that cite the library (wrangler's --json); writes duck-stale.sql,
//                                     which deletes those that stand on a piece the last load took out, or "none"
//
// The same rows as DuckText.gs (year, subject, file name, part, text, link), through duckRows.mjs. Slides are cut
// by slide («ش 3–5»), PDFs by page («ص 3–5»); a page with almost no text is a scan and goes through Tesseract.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { bridge, copies, pieceOf, q } from './duckRows.mjs';
import { kindsOf } from './duckKind.mjs';
import { buildIndex, PER_FILE } from './src/duckLib.js';
import { mendTitle, arabicLines, badArabic, isArabic, betterArabic, garbled, noMarks, notEnglish, oneHeader, opensChapter } from './duckArabic.mjs';
import { fixDigits, pgm } from './duckDigits.mjs';

const run = promisify(execFile);
const ROOT = process.env.DUCK_ROOT || '1XDo2pOfeayyAw05k_JWa_jiBzc3sT4Zq';   // the library folder (same as DuckText.gs)
const CACHE = path.resolve(process.env.DUCK_CACHE || '.duck-cache');
const RUN_MS = (Number(process.env.DUCK_RUN_MIN) || 300) * 60 * 1000;
const JOBS = Number(process.env.DUCK_JOBS) || Math.max(2, os.cpus().length);
const OCR_LANG = process.env.DUCK_OCR_LANG || 'eng';
const CHUNK = 1200;              // characters a piece (DuckText.gs DUCK_CHUNK)
const MAX_FILE_CHARS = 1000000;  // a whole course in one file is read to its end (owner, 2026-12-31: «خليه يقراهم»); it was 150000. PER_FILE pieces are its room in D1
const WAS_MAX = 150000;
const MAX_BYTES = 300 * 1024 * 1024;
const SCAN = 40;                 // a PDF page with fewer characters than this is read by OCR
const TRIES = 3;                 // a file that fails is tried again on the next runs, this many times in all
const OUT = new URL('./duck-lib.sql', import.meta.url);
const NOTES = new URL('../../apps/web/public/duck', import.meta.url).pathname;
const t0 = Date.now();

const FOLDER = 'application/vnd.google-apps.folder';
const SHORTCUT = 'application/vnd.google-apps.shortcut';
const GDOC = 'application/vnd.google-apps.document';
const GSLIDES = 'application/vnd.google-apps.presentation';
const PDF = 'application/pdf';
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const PPTX = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
const OLD = { 'application/msword': 'docx', 'application/vnd.ms-powerpoint': 'pptx', 'application/rtf': 'docx',
  'application/vnd.oasis.opendocument.text': 'docx', 'application/vnd.oasis.opendocument.presentation': 'pptx' };
const READS = new Set([GDOC, GSLIDES, PDF, DOCX, PPTX, ...Object.keys(OLD)]);

// read again with a line break kept as one (2026-12-23): «a. algae» and «b. protozoa» came out as «a. algaeb. protozoa»
const OFFICE = new Set([DOCX, PPTX, GSLIDES, ...Object.keys(OLD)]);

const fileOf = (id) => path.join(CACHE, 'files', id + '.json');
const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return d; } };
const writeJson = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v)); };
const summary = (s) => { if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, s + '\n'); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Google: a service account's token (JWT, RS256), and Drive calls with retries ─────────────────────────────────
let token = null, tokenAt = 0;
async function auth() {
  if (token && Date.now() - tokenAt < 45 * 60 * 1000) return token;
  let key;
  try { key = JSON.parse(process.env.DUCK_SA_KEY || ''); } catch { throw new Error('DUCK_SA_KEY is not a service account JSON key'); }
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const data = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/drive.readonly',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
  const jwt = data + '.' + crypto.createSign('RSA-SHA256').update(data).sign(key.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) throw new Error('Google sign-in failed: ' + (j.error_description || j.error || r.status));
  token = j.access_token; tokenAt = Date.now();
  return token;
}

async function drive(url, as = 'json') {
  for (let k = 0; ; k++) {
    const r = await fetch('https://www.googleapis.com/drive/v3/' + url, { headers: { Authorization: 'Bearer ' + await auth() } });
    if (r.ok) return as === 'json' ? r.json() : Buffer.from(await r.arrayBuffer());
    const body = await r.text().catch(() => '');
    if (k < 5 && (r.status === 429 || r.status >= 500 || /rateLimit|userRateLimit/.test(body))) { await sleep(2000 * 2 ** k); continue; }
    if (r.status === 401 && k < 1) { token = null; continue; }
    throw new Error(`Drive ${r.status}: ${body.slice(0, 200).replace(/\s+/g, ' ')}`);
  }
}
const FIELDS = 'id,name,mimeType,modifiedTime,webViewLink,size,shortcutDetails';
const ALL = 'supportsAllDrives=true&includeItemsFromAllDrives=true';

async function children(id) {
  const out = [];
  let page = '';
  do {
    const qs = new URLSearchParams({ q: `'${id}' in parents and trashed = false`, fields: `nextPageToken,files(${FIELDS})`, pageSize: '1000', pageToken: page });
    const j = await drive(`files?${qs}&${ALL}`);
    out.push(...(j.files || []));
    page = j.nextPageToken || '';
  } while (page);
  return out;
}

// every file under the root, in DuckText.gs's order: [{ id, name, mime, mod, link, size, year, subject }]
async function walk() {
  const out = [], seen = new Set();
  const byName = (a, b) => a.name.localeCompare(b.name);
  const go = async (id, p) => {
    if (seen.has(id)) return;
    seen.add(id);
    const all = [];
    for (let f of await children(id)) {
      if (f.mimeType === SHORTCUT && f.shortcutDetails?.targetId) {   // a shortcut: the file or folder it points to
        try { f = { ...(await drive(`files/${f.shortcutDetails.targetId}?fields=${FIELDS}&${ALL}`)), name: f.name }; } catch { continue; }
      }
      all.push(f);
    }
    for (const f of all.filter((x) => x.mimeType !== FOLDER).sort(byName)) {
      if (seen.has(f.id)) continue;
      seen.add(f.id);
      out.push({ id: f.id, name: f.name, mime: f.mimeType, mod: String(Date.parse(f.modifiedTime) || 0) + (OFFICE.has(f.mimeType) ? '.2' : ''), link: f.webViewLink || '',
        size: Number(f.size) || 0, year: p[0] || '', subject: p[2] || p[1] || '', path: p });
    }
    for (const s of all.filter((x) => x.mimeType === FOLDER).sort(byName)) await go(s.id, p.concat([s.name]));
  };
  await go(ROOT, []);
  return out;
}

// ── text out of a file ───────────────────────────────────────────────────────────────────────────────────────────
const tidy = (s) => noMarks(s || '').replace(/\r/g, '').replace(/\u0000/g, '').replace(/[ \t\u00a0]+/g, ' ')
  .split('\n').map((l) => l.trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
const ents = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&');

// Office XML → its paragraphs, one a line (w:p in Word, a:p in slides; text in w:t / a:t)
function xmlText(xml, ns) {
  return tidy(xml.split(new RegExp(`</${ns}:p>`)).map((p) => {
    let line = '';
    p.replace(new RegExp(`<${ns}:t(?:\\s[^>]*)?>([^<]*)</${ns}:t>|<${ns}:(tab|br|cr)\\b[^>]*>`, 'g'), (m, t, x) => { line += t != null ? ents(t) : x === 'tab' ? ' ' : '\n'; return m; });
    return line;
  }).join('\n'));
}

const unzip = async (file, entry) => (await run('unzip', ['-p', file, entry], { maxBuffer: 256 * 1024 * 1024, encoding: 'utf8' })).stdout;

async function docxText(file) { return tidy(xmlText(await unzip(file, 'word/document.xml'), 'w')); }

// a .pptx → [{ n, text }] in the deck's own order (presentation.xml), not the file names' order
async function pptxSlides(file) {
  const names = (await run('unzip', ['-Z1', file], { maxBuffer: 64 * 1024 * 1024 })).stdout.split('\n').filter((x) => /^ppt\/slides\/slide\d+\.xml$/.test(x));
  let order = [];
  try {
    const pres = await unzip(file, 'ppt/presentation.xml');
    const rels = await unzip(file, 'ppt/_rels/presentation.xml.rels');
    const target = {};
    rels.replace(/<Relationship\b[^>]*>/g, (m) => { const id = /Id="([^"]+)"/.exec(m)?.[1], t = /Target="([^"]+)"/.exec(m)?.[1]; if (id && t) target[id] = 'ppt/' + t.replace(/^\/?ppt\//, '').replace(/^\.\//, ''); return m; });
    pres.replace(/<p:sldId\b[^>]*r:id="([^"]+)"/g, (m, rid) => { if (target[rid]) order.push(target[rid]); return m; });
    order = order.filter((x) => names.includes(x));
  } catch { /* no presentation.xml: file order */ }
  if (!order.length) order = names.sort((a, b) => Number(/(\d+)\.xml$/.exec(a)[1]) - Number(/(\d+)\.xml$/.exec(b)[1]));
  const out = [];
  for (let i = 0; i < order.length; i++) out.push({ n: i + 1, text: xmlText(await unzip(file, order[i]), 'a') });
  return out;
}

// a PDF → [{ n, text }], pages with almost no text read by Tesseract; stops once MAX_FILE_CHARS are in
async function pdfPages(file, dir) {
  let all = '';
  try { all = (await run('pdftotext', ['-enc', 'UTF-8', file, '-'], { maxBuffer: 512 * 1024 * 1024 })).stdout; } catch (e) { if (!/password|encrypt/i.test(String(e.stderr))) throw e; throw new Error('PDF has a password'); }
  const pages = all.split('\f');
  if (pages.length > 1 && !pages[pages.length - 1].trim()) pages.pop();
  const out = [];
  let total = 0, ocr = 0;
  const titles = new Map();   // a chapter's title page → its other reading
  for (let i = 0; i < pages.length && total < MAX_FILE_CHARS; i++) {
    let text = tidy(pages[i]);
    const scan = text.replace(/\s/g, '').length < SCAN, bad = !scan && badArabic(text);
    if (scan || bad) {
      const png = path.join(dir, 'p');
      const env = { ...process.env, OMP_THREAD_LIMIT: '1' };
      const see = async (l, psm = '3') => tidy((await run('tesseract', [png + '.png', '-', '-l', l, '--psm', psm], { maxBuffer: 64 * 1024 * 1024, env })).stdout);
      // crop: x, y, W, H as parts of an inch
      const cut = (r, crop, ...kind) => run('pdftoppm', ['-f', String(i + 1), '-l', String(i + 1), '-r', String(r), ...Object.entries(crop).flatMap(([k, v]) => ['-' + k, String(Math.round(v * r))]), ...kind, '-singlefile', file, png]);
      // the same reading with its words' places, so that ٠–٩ are told by their shapes
      const seeAr = async (l, psm = '3', r = 300, crop = {}) => {   // r, crop: how the picture was drawn
        await run('tesseract', [png + '.png', png, '-l', l, '--psm', psm, 'txt', 'tsv'], { env });
        const [t, tsv] = [fs.readFileSync(png + '.txt', 'utf8'), fs.readFileSync(png + '.tsv', 'utf8')];
        if (!/[0-9٠-٩]/.test(t)) return tidy(t);
        await cut(300, crop, '-gray');
        return tidy(fixDigits(t, tsv, pgm(fs.readFileSync(png + '.pgm')), 300 / r));
      };
      try {
        const draw = (r) => cut(r, {}, '-gray', '-png');
        if (!bad) await draw(200);
        // the English reader first on a scan: with Arabic beside it, it turns short English words into Arabic letters
        const t = bad ? '' : await see(OCR_LANG);
        if (t.replace(/\s/g, '').length > text.replace(/\s/g, '').length) { text = t; ocr++; }
        if (bad || notEnglish(t)) { await draw(300); const x = await seeAr(bad && !/[A-Za-z]{3}/.test(text) ? 'ara' : 'ara+eng'); if (betterArabic(x, bad ? text : '')) { text = x; ocr++; } else if (bad && garbled(text)) { text = arabicLines(x); ocr++; }
          // a chapter's title page in a drawn frame: read again without the frame, which hid the title itself («فلسطين بعد النكبة»)
          if (opensChapter(text) && text.length < 1200 && (text.split('\n')[1] || '').length < 60) {
            const [w, h] = (await run('pdfinfo', ['-f', String(i + 1), '-l', String(i + 1), file])).stdout.match(/size:\s+([\d.]+) x ([\d.]+)/).slice(1).map((v) => v / 72), crop = { x: w * 0.18, y: h * 0.1, W: w * 0.64, H: h * 0.8 };
            await cut(200, crop, '-gray', '-png');
            const y = await seeAr('ara', '4', 200, crop);
            if (opensChapter(y) && arabicLines(y).length > arabicLines(text).length * 0.9) { titles.set(i + 1, text); text = y; } else titles.set(i + 1, text);
          } }
      } catch { /* a page that can't be drawn or read stays as it was */ }
    }
    total += text.length;
    out.push({ n: i + 1, text });
  }
  const book = out.map((p) => p.text);
  return { pages: oneHeader(out.map((p) => (titles.has(p.n) ? { ...p, text: mendTitle(p.text, titles.get(p.n), book) } : p))), ocr };
}

// pages or slides → pieces of about CHUNK characters, labelled by the pages they hold (DuckText.gs duckSlides_);
// one long page is cut into several pieces that keep its number
function byUnit(units, mark) {
  const range = (a, b) => (a === b ? `${mark} ${a}` : `${mark} ${a}–${b}`);
  const out = [];
  let buf = '', from = 0, to = 0, total = 0;
  const flush = () => { if (buf.trim()) out.push({ part: range(from, to), text: buf }); buf = ''; };
  for (const u of units) {
    if (total >= MAX_FILE_CHARS) break;
    const s = String(u.text || '').replace(/\n{2,}/g, '\n').trim();
    if (!s) continue;
    if (buf && opensChapter(s)) flush();
    total += s.length;
    if (s.length > CHUNK * 1.5) {
      flush();
      for (const piece of plain(s)) out.push({ part: range(u.n, u.n), text: piece.text });
      continue;
    }
    if (!buf) from = u.n;
    to = u.n;
    buf += (buf ? '\n' : '') + s;
    if (buf.length >= CHUNK * 0.7) flush();
  }
  flush();
  return out;
}
// plain text → pieces cut at line ends (DuckText.gs duckChunks_)
function plain(text) {
  text = tidy(text).slice(0, MAX_FILE_CHARS);
  const out = [];
  let buf = '';
  for (const line of text.split('\n')) {
    for (let i = 0; i < Math.max(1, line.length); i += CHUNK) {
      const l = line.slice(i, i + CHUNK);
      if (buf.length + l.length > CHUNK && buf) { out.push(buf); buf = ''; }
      buf += (buf ? '\n' : '') + l;
    }
  }
  if (buf.trim()) out.push(buf);
  return out.map((t, k) => ({ part: 'جزء ' + (k + 1), text: t }));
}

// a file on disk → { parts, ocr }
async function partsOfFile(file, mime, dir) {
  if (OLD[mime]) {   // an old Word/PowerPoint file: LibreOffice turns it into docx/pptx first
    const to = OLD[mime];
    const src = path.join(dir, 'old');
    fs.copyFileSync(file, src);
    await run('soffice', ['--headless', '--norestore', `-env:UserInstallation=file://${dir}/lo`, '--convert-to', to, '--outdir', dir, src], { timeout: 5 * 60 * 1000 });
    file = path.join(dir, 'old.' + to);
    if (!fs.existsSync(file)) throw new Error('LibreOffice could not open it');
    mime = to === 'docx' ? DOCX : PPTX;
  }
  if (mime === PDF) { const { pages, ocr } = await pdfPages(file, dir); return { parts: byUnit(pages, 'ص'), ocr }; }
  if (mime === PPTX) return { parts: byUnit(await pptxSlides(file), 'ش') };
  if (mime === DOCX) return { parts: plain(await docxText(file)) };
  if (mime === 'text/plain') return { parts: plain(fs.readFileSync(file, 'utf8')) };
  return { parts: [] };
}

async function partsOf(f) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'duck-'));
  try {
    if (f.mime === GDOC) return { parts: plain((await drive(`files/${f.id}/export?mimeType=text/plain`, 'buf')).toString('utf8')) };
    if (f.size > MAX_BYTES) throw new Error(`too big (${Math.round(f.size / 1048576)} MB)`);
    const file = path.join(dir, 'f');
    let mime = f.mime;
    if (f.mime === GSLIDES) { fs.writeFileSync(file, await drive(`files/${f.id}/export?mimeType=${encodeURIComponent(PPTX)}`, 'buf')); mime = PPTX; }
    else fs.writeFileSync(file, await drive(`files/${f.id}?alt=media&${ALL}`, 'buf'));
    return await partsOfFile(file, mime, dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// ── commands ─────────────────────────────────────────────────────────────────────────────────────────────────────
// stopped at the old limit: read again, whole
const cutShort = (c) => !c.max && (c.parts || []).reduce((n, p) => n + String(p.text || '').length, 0) > WAS_MAX * 0.93;
// Arabic read before the Arabic reader was here, or by a worse one: read again, once (ar). 4: Tesseract 5.5.0 left whole lines out of Arabic pages (duck-read.yml). 5: ٠–٩ by their shapes (duckDigits.mjs), only for a book that has them
const AR = 5;
const oldArabic = (f, c) => f.mime === PDF && c.ar !== AR && (c.ar !== 4 || (c.parts || []).some((p) => /[١-٩]/.test(p.text))) && (c.parts || []).some((p) => isArabic(p.text) || badArabic(p.text) || (!c.ar && notEnglish(p.text)));
async function read() {
  if (!process.env.DUCK_SA_KEY) { console.error('duck-read: no DUCK_SA_KEY'); summary('Quack library: no `DUCK_SA_KEY` secret yet, nothing read.'); return; }
  const list = await walk();
  writeJson(path.join(CACHE, 'list.json'), list);
  const todo = list.filter((f) => {
    if (!READS.has(f.mime)) return false;
    const c = readJson(fileOf(f.id), null);
    return !c || c.mod !== f.mod || (c.err && (c.tries || 0) < TRIES) || (!c.err && (cutShort(c) || oldArabic(f, c)));
  });
  console.error(`duck-read: ${list.length} files in the library, ${todo.length} to read`);
  let done = 0, pieces = 0, pages = 0, stopped = false;
  const failed = [];
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      if (Date.now() - t0 > RUN_MS) { stopped = true; return; }
      const f = todo[next++];
      const old = readJson(fileOf(f.id), null);
      const t = Date.now();
      try {
        const { parts, ocr = 0 } = await partsOf(f);
        // v: the same file with another text now, so its pieces in D1 are changed too (sql)
        const v = old && old.mod === f.mod ? (old.v || 0) + (JSON.stringify(old.parts) === JSON.stringify(parts) ? 0 : 1) : 0;
        writeJson(fileOf(f.id), { mod: f.mod, parts, max: MAX_FILE_CHARS, ar: AR, ...(v ? { v } : {}) });
        done++; pieces += parts.length; pages += ocr;
        console.error(`  ✓ ${f.subject} / ${f.name}: ${parts.length} pieces${ocr ? `, ${ocr} pages by OCR` : ''} (${Math.round((Date.now() - t) / 1000)} s)`);
      } catch (e) {
        const tries = old && old.mod === f.mod ? (old.tries || 0) + 1 : 1;
        writeJson(fileOf(f.id), { mod: f.mod, parts: (old && old.parts) || [], err: String(e.message || e).slice(0, 300), tries, ...(old && old.v ? { v: old.v } : {}) });
        failed.push(`${f.name}: ${String(e.message || e).slice(0, 120)}`);
        console.error(`  ✗ ${f.name}: ${e.message || e}`);
      }
    }
  };
  await Promise.all(Array.from({ length: JOBS }, worker));
  const left = todo.length - done - failed.length;
  const readable = list.filter((f) => READS.has(f.mime)).length;
  const have = list.filter((f) => READS.has(f.mime) && readJson(fileOf(f.id), null)?.mod === f.mod).length;
  const msg = `Quack library: **${have} / ${readable}** readable files read (${list.length} files in the folder). ` +
    `This run: ${done} files, ${pieces} pieces, ${pages} scanned pages by OCR, ${Math.round((Date.now() - t0) / 60000)} min.` +
    (stopped ? ` Stopped for time, ${left} left for the next run.` : '');
  console.error(msg);
  summary(msg);
  if (failed.length) summary('\nNot read:\n' + failed.slice(0, 40).map((x) => '- ' + x).join('\n'));
}

// what goes into D1: the pieces of new and changed files (duck_piece), and the rows of the word index that changed (duck_word,
// src/duckLib.js), without the copies, and the bridge from the notes (duck_near: section's hash → pieces; duckRows.mjs).
// loaded.json keeps the last load: { hash, files: { id: { mod, link, no } }, words: { bucket: hash }, near }
const SQL_MAX = 40000;   // characters of a value in one statement: D1 takes 100 KB, and an Arabic letter is two bytes
// An exam's pieces stay in the cache and never go into D1 (owner, 2026-12-23): no answer, deck, summary, review or bridge can reach one
const textsOf = (f) => readJson(fileOf(f.id), { parts: [] }).parts.filter((p) => String(p.text || '').trim().length >= 40).slice(0, PER_FILE);
const kindOf = (f, ps) => kindsOf(f, ps.map((p) => p.text), ps.map((p) => p.part));
function piecesOf(f, no) {
  const ps = textsOf(f), ks = kindOf(f, ps);
  return ps.flatMap((p, i) => (ks[i][0] === 'exam' ? [] : [[no * PER_FILE + i, pieceOf({ year: f.year, subject: f.subject, name: f.name, part: p.part, text: p.text, link: f.link })]]));
}
// 1–3, 7: which pieces of a file are in D1, short
const span = (l) => l.reduce((a, x) => { const e = a.at(-1); if (e && e[1] === x - 1) e[1] = x; else a.push([x, x]); return a; }, []);
async function sql(dbHash) {
  const list = readJson(path.join(CACHE, 'list.json'), null);
  if (!list) { console.log('none'); return; }
  const loaded = readJson(path.join(CACHE, 'loaded.json'), { hash: '', files: {} });
  const full = !loaded.hash || !loaded.words || dbHash !== 'index:' + loaded.hash;
  const was = full ? {} : loaded.files, had = full ? {} : loaded.words, hadNear = full ? {} : loaded.near || {};
  const now = {}, lines = [], all = [];
  if (full) lines.push('DELETE FROM duck_piece;', 'DELETE FROM duck_word;', 'DELETE FROM duck_near;');
  // what D1 has of a file loaded before the exams were taken out: every piece of it
  const had1 = (x) => (x.in ? x.in.flatMap(([a, z]) => Array.from({ length: z - a + 1 }, (_, k) => a + k)) : null);
  const drop = (x) => left.push([x.no * PER_FILE, x.no * PER_FILE + PER_FILE - 1]) && lines.push(`DELETE FROM duck_piece WHERE id BETWEEN ${x.no * PER_FILE} AND ${x.no * PER_FILE + PER_FILE - 1};`);
  const left = [];   // pieces D1 had that are an exam's now, or whose file changed: what was answered from them goes too (stale)
  let files = 0, rows = 0, gone = 0, no = Object.values(was).reduce((m, x) => Math.max(m, x.no), 0);
  for (const f of list) {
    // a new copy not read yet, or one that could not be read: what D1 has of the old one stays
    const c = readJson(fileOf(f.id), null), fresh = !!c && c.mod === f.mod && !c.err;
    if (!c || (!fresh && !(was[f.id] && c.parts.length))) continue;
    const same = was[f.id] && (!fresh || (was[f.id].mod === f.mod && (was[f.id].v || 0) === (c.v || 0)));
    now[f.id] = { mod: fresh ? f.mod : was[f.id].mod, link: f.link, no: was[f.id] ? was[f.id].no : ++no };
    const ps = piecesOf(f, now[f.id].no);
    all.push(...ps.map(([id, x]) => [id, x.w, x.row[4]]));
    const at = ps.map(([id]) => id - now[f.id].no * PER_FILE), old0 = same ? had1(was[f.id]) || textsOf(f).map((_, i) => i) : [], longer = same && fresh && (c.max || 0) !== (was[f.id].max || 0) && ps.length > old0.length, old = longer ? old0.filter((i) => i < Math.max(...old0)) : old0;   // read further now: the piece it stopped in is loaded again, whole
    now[f.id].in = span(at); if (c.max) now[f.id].max = c.max; if (fresh ? c.v : was[f.id].v) now[f.id].v = fresh ? c.v : was[f.id].v;
    // the same file with other pieces of it called an exam: only those move
    const out = old0.filter((i) => !at.includes(i)).map((i) => now[f.id].no * PER_FILE + i), add = ps.filter((_, k) => !old.includes(at[k]));
    if (out.length) { gone += out.length; left.push(...out); lines.push(`DELETE FROM duck_piece WHERE id IN (${out.join(',')});`); }
    if (same && !add.length) continue;
    if (was[f.id] && !same) drop(was[f.id]);
    for (const [id, x] of add) { lines.push(`INSERT OR REPLACE INTO duck_piece (id, s, c, h, r, t) VALUES (${id}, ${x.row.map(q).join(', ')});`); rows++; }
    files++;
  }
  for (const id of Object.keys(was)) if (!now[id]) { drop(was[id]); files++; }   // gone from the folder
  all.sort((a, z) => a[0] - z[0]);
  const same = copies(all.map(([id, , t]) => [id, t])), index = buildIndex(all.filter((x) => !same.has(x[0]))), words = {};
  let changed = 0;
  for (const [b, v] of index) {
    words[b] = crypto.createHash('sha1').update(v).digest('base64').slice(0, 10);
    if (had[b] === words[b]) continue;
    changed++;
    lines.push(`INSERT OR REPLACE INTO duck_word (b, v) VALUES (${b}, ${q(v.slice(0, SQL_MAX))});`);
    for (let k = SQL_MAX; k < v.length; k += SQL_MAX) lines.push(`UPDATE duck_word SET v = v || ${q(v.slice(k, k + SQL_MAX))} WHERE b = ${b};`);
  }
  for (const b of Object.keys(had)) if (!words[b]) lines.push(`DELETE FROM duck_word WHERE b = ${b};`);
  // the bridge from the notes (apps/web/tools/build-duck-index.mjs runs before); without them, what D1 has stays
  const notes = (f) => readJson(path.join(NOTES, f), null), docs = notes('search.json');
  const near = docs ? await bridge(index, docs, notes('vh.json'), notes('words.json') || {}) : hadNear;
  let links = 0;
  for (const h of Object.keys(near)) if (hadNear[h] !== near[h]) { links++; lines.push(`INSERT OR REPLACE INTO duck_near (h, v) VALUES (${q(h)}, ${q(near[h])});`); }
  for (const h of Object.keys(hadNear)) if (!near[h]) lines.push(`DELETE FROM duck_near WHERE h = ${q(h)};`);
  if (!lines.length) { console.error('duck-read: nothing new for D1'); console.log('none'); return; }
  const hash = crypto.createHash('sha256').update(JSON.stringify([now, words, near])).digest('hex').slice(0, 16);
  lines.push(`INSERT OR REPLACE INTO duck_meta (k, v) VALUES ('lib', ${q('index:' + hash)});`);
  fs.writeFileSync(OUT, lines.join('\n') + '\n');
  writeJson(path.join(CACHE, 'loaded.next.json'), { hash, files: now, words, near });
  writeJson(path.join(CACHE, 'left.json'), full ? [[0, 1e12]] : left);
  const msg = `Quack library → D1: ${full ? 'whole library' : 'changes only'}, ${files} files, ${rows} pieces of text, ${gone} exam pieces taken out, ${changed} rows of the word index, ${links} of the bridge. ${same.size} pieces are copies, left out of the search.`;
  console.error(msg);
  summary(msg);
  console.log(files || 1);
}

function loaded() {
  const next = path.join(CACHE, 'loaded.next.json');
  if (fs.existsSync(next)) fs.renameSync(next, path.join(CACHE, 'loaded.json'));
}

// how many files and pieces are exams, and where that was seen: names only, as this repository's logs are public
function kinds() {
  const n = { files: 0, pieces: 0, exam: 0, whole: 0, mixed: 0 }, why = {}, folders = {}, rows = [];
  for (const f of readJson(path.join(CACHE, 'list.json'), [])) {
    const ps = textsOf(f);
    if (!ps.length) continue;
    const ks = kindOf(f, ps), ex = ks.filter((k) => k[0] === 'exam').length, cat = (f.path || []).slice(3).join(' / ') || '-';
    n.files++; n.pieces += ps.length; n.exam += ex; if (ex === ps.length) n.whole++; else if (ex) n.mixed++;
    ks.forEach((k) => { if (k[1]) why[k[1]] = (why[k[1]] || 0) + 1; });
    const c = folders[cat] || (folders[cat] = [0, 0, 0]); c[0]++; c[1] += ps.length; c[2] += ex;
    rows.push(['KIND', f.id, f.year, f.subject, cat, f.name, ps.length, ex, ps.map((p, i) => (ks[i][0] === 'exam' && ex < ps.length ? `${p.part}:${ks[i][1]}` : '')).filter(Boolean).slice(0, 6).join(';') || (ex ? ks[0][1] : '')].map((x) => String(x).replace(/\s+/g, ' ')).join('\t'));
  }
  console.log([...rows, 'COUNT\t' + JSON.stringify(n), 'WHY\t' + JSON.stringify(why), 'FOLDERS\t' + JSON.stringify(folders)].join('\n'));
}

// The kept answers that stand on a piece this load takes out, or on the piece before or after it, which went to the model with the one
// cited (withNear). rows: [{ t: table, k, v: its sources }], as wrangler prints them; the questions that led to one go with it
const staleKeys = (rows, left) => {
  const out = (id) => left.some((x) => (Array.isArray(x) ? id >= x[0] && id <= x[1] : id === x));
  return rows.filter((r) => Array.from(String(r.v).matchAll(/"l:(\d+)"/g), (m) => +m[1]).some((id) => [id - 1, id, id + 1].some(out)));
};
function stale(file) {
  const rows = readJson(file, null);
  if (!rows || !rows[0] || !rows[0].success) throw new Error('D1 did not give the kept answers');
  const all = rows.flatMap((x) => x.results || []), bad = staleKeys(all, readJson(path.join(CACHE, 'left.json'), [])), n = (t) => bad.filter((r) => r.t === t).length, sqls = [];
  for (let i = 0; i < bad.length; i += 300) {
    const some = bad.slice(i, i + 300), of = (t) => some.filter((r) => r.t === t).map((r) => q(r.k)).join(', ');
    for (const t of ['duck_cache', 'duck_ready']) if (of(t)) sqls.push(`DELETE FROM ${t} WHERE k IN (${of(t)});`);
    sqls.push(`DELETE FROM duck_sim WHERE k IN (${some.map((r) => q(r.k)).join(', ')});`);
  }
  const msg = `Kept answers: ${all.length} cite the library, ${n('duck_cache')} of them and ${n('duck_ready')} prepared ones stand on a piece taken out: to be deleted with their questions.`;
  console.error(msg); summary(msg);
  if (sqls.length) fs.writeFileSync(new URL('./duck-stale.sql', import.meta.url), sqls.join('\n') + '\n');
  console.log(sqls.length ? bad.length : 'none');
}

// what D1 holds after a load: exactly the pieces it should, no exam's among them, and no bridge to one. rows: [{ t: 'p' | 'n', v }]
function check(file) {
  const rows = readJson(file, []).flatMap((x) => x.results || []), L = readJson(path.join(CACHE, 'loaded.json'), { files: {} }), exam = new Set(), slide = new Set();
  for (const f of readJson(path.join(CACHE, 'list.json'), [])) {
    const no = (L.files[f.id] || {}).no; if (!no) continue;
    const ps = textsOf(f); kindOf(f, ps).forEach((k, i) => (k[0] === 'exam' ? exam : slide).add(no * PER_FILE + i));
  }
  const ids = rows.filter((r) => r.t === 'p').map((r) => +r.v), links = rows.filter((r) => r.t === 'n').flatMap((r) => String(r.v).split(' ').map(Number)), has = new Set(ids);
  const n = { inD1: ids.length, examsInD1: ids.filter((x) => exam.has(x)).length, missing: Array.from(slide).filter((x) => !has.has(x)).length, links: links.length, linksToExams: links.filter((x) => exam.has(x)).length, linksToNothing: links.filter((x) => !has.has(x)).length };
  const msg = 'D1 after the load: ' + JSON.stringify(n);
  console.log(msg); summary(msg);
  if (!ids.length || n.examsInD1 || n.linksToExams) process.exit(1);
}

const cmd = process.argv[2];
if (cmd === 'read') await read();
else if (cmd === 'sql') await sql(process.argv[3] || '');
else if (cmd === 'loaded') loaded();
else if (cmd === 'stale') stale(process.argv[3] || '');
else if (cmd === 'check') check(process.argv[3] || '');
else if (cmd === 'kinds') kinds();
else if (cmd === 'file') {   // try the reading on a file on disk: node duck-read.mjs file slides.pptx
  const ext = { pdf: PDF, docx: DOCX, pptx: PPTX, doc: 'application/msword', ppt: 'application/vnd.ms-powerpoint', txt: 'text/plain' };
  const file = path.resolve(process.argv[3] || '');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'duck-'));
  try { console.log(JSON.stringify(await partsOfFile(file, ext[path.extname(file).slice(1).toLowerCase()] || '', dir), null, 1)); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
else { console.error('usage: node duck-read.mjs read | sql <duck_meta lib> | loaded | stale <rows> | check <rows> | file <path>'); process.exit(2); }
