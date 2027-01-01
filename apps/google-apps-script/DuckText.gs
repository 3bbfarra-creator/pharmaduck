/**
 * DuckText.gs — «اسأل البطة» (2026-12-20). ملف مستقل: بيشتغل لحاله بأي Google Sheet، بدون باقي ملفات المجلد.
 * بيمشي على مجلد المكتبة (سنة → فصل → مادة → فئة → ملف) وبيكتب نص كل ملف بقطع بتبويب "duck":
 *   - Google Docs / Slides: بيقرأها مباشرة (السلايدات شريحة شريحة).
 *   - PDF و Word: نسخة مؤقتة كـ Google Doc (Drive بيعمل OCR للممسوح) → النص → النسخة بتنحذف.
 *   - PowerPoint: نسخة مؤقتة كـ Google Slides → النص → بتنحذف.
 *   - ملف ما تغيّر ما بيتقرأ مرة تانية؛ ملف انحذف من المجلد بتنحذف قطعه.
 *
 * التركيب (مرة وحدة):
 *   1. Sheet جديد → Extensions → Apps Script → الصق هالملف.
 *   2. Services (+) → Drive API → Add.
 *   3. شغّل setupDuck (بيطلب إذن أول مرة) — بيعمل التبويب وبيشغّل القراءة كل ساعة لحد ما تخلص، وبعدين كل يوم.
 *   4. Share → General access: Anyone with the link → Viewer، وابعت رابط الـ Sheet للي بيدير الموقع.
 * الموقع: workers/transfer/duck-lib.mjs بيقرأ التبويب وقت النشر (secret DUCK_SHEET_ID).
 * (2026-12-21) لما يكون في secret DUCK_SA_KEY، القراءة بتصير على GitHub Actions (workers/transfer/duck-read.mjs و
 * .github/workflows/duck-read.yml) وهالسكريبت ما عاد إله لزمة: احذف الـ trigger تبعه من Triggers بالـ Apps Script.
 */

var DUCK_ROOT = '1XDo2pOfeayyAw05k_JWa_jiBzc3sT4Zq';   // مجلد المكتبة
var DUCK_SS = '';   // رقم الـ Sheet (من رابطه)، لو السكريبت مش معمول من جوّا الـ Sheet نفسه
var DUCK_SHEET = 'duck';
var DUCK_HEADERS = ['fileId', 'year', 'subject', 'name', 'part', 'text', 'webViewLink', 'lastModified'];
var DUCK_CHUNK = 1200;             // حروف كل قطعة
var DUCK_MAX_FILE_CHARS = 150000;  // ملف أطول من هيك بنقرأ أوله بس
var DUCK_RUN_MS = 5 * 60 * 1000;   // Apps Script بيوقف بعد 6 دقايق
var DUCK_PROP = 'duckProgress_index';

/** مرة وحدة: التبويب + تشغيل كل ساعة */
function setupDuck() {
  duckSheet_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'extractDuckText') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('extractDuckText').timeBased().everyHours(1).create();
  extractDuckText();
}

function duckSS_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;
  if (!DUCK_SS) throw new Error('اكتب رقم الـ Sheet بـ DUCK_SS، أو اعمل السكريبت من Extensions → Apps Script جوّا الـ Sheet');
  return SpreadsheetApp.openById(DUCK_SS);
}

function duckSheet_() {
  var ss = duckSS_();
  var sh = ss.getSheetByName(DUCK_SHEET) || ss.insertSheet(DUCK_SHEET);
  sh.getRange(1, 1, 1, DUCK_HEADERS.length).setValues([DUCK_HEADERS]);
  sh.setFrozenRows(1);
  return sh;
}

function duckLog_(msg) {
  var ss = duckSS_();
  var sh = ss.getSheetByName('duck-log') || ss.insertSheet('duck-log');
  sh.appendRow([new Date(), msg]);
}

/** every file under the root: [{ file, year, subject }] in a fixed order */
function duckFiles_() {
  var out = [];
  var walk = function (folder, path) {
    var files = [], it = folder.getFiles();
    while (it.hasNext()) files.push(it.next());
    files.sort(function (a, b) { return a.getName().localeCompare(b.getName()); });
    files.forEach(function (f) { out.push({ file: f, year: path[0] || '', subject: path[2] || path[1] || '' }); });
    var subs = [], fi = folder.getFolders();
    while (fi.hasNext()) subs.push(fi.next());
    subs.sort(function (a, b) { return a.getName().localeCompare(b.getName()); });
    subs.forEach(function (s) { walk(s, path.concat([s.getName()])); });
  };
  walk(DriveApp.getFolderById(DUCK_ROOT), []);
  return out;
}

function extractDuckText() {
  var t0 = Date.now();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;   // a run is still going
  try {
    var sheet = duckSheet_();
    var props = PropertiesService.getScriptProperties();
    var start = parseInt(props.getProperty(DUCK_PROP) || '0', 10) || 0;
    var list = duckFiles_();

    var have = {};   // fileId → lastModified already in the sheet
    var last = sheet.getLastRow();
    if (last > 1) sheet.getRange(2, 1, last - 1, DUCK_HEADERS.length).getValues().forEach(function (v) { have[String(v[0])] = String(v[7]); });

    var done = 0, failed = [];
    for (var i = start; i < list.length; i++) {
      if (Date.now() - t0 > DUCK_RUN_MS) {
        props.setProperty(DUCK_PROP, String(i));
        duckLog_('وصلت للملف ' + i + ' من ' + list.length + ' (قرأت ' + done + ' هالمرة) — بكمّل بالتشغيلة الجاية');
        return;
      }
      var f = list[i].file, id = f.getId(), mod = String(f.getLastUpdated().getTime());
      if (have[id] === mod) continue;
      try {
        var parts = duckPartsOf_(f);
        if (have[id] !== undefined) duckDeleteFile_(sheet, id);
        if (parts.length) {
          var rows = parts.map(function (p) { return [id, list[i].year, list[i].subject, f.getName(), p.part, p.text, f.getUrl(), mod]; });
          sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, DUCK_HEADERS.length).setValues(rows);
        }
        have[id] = mod;
        done++;
      } catch (e) {
        failed.push(f.getName() + ': ' + e.message);
      }
    }

    var inFolder = {};
    list.forEach(function (x) { inFolder[x.file.getId()] = true; });
    Object.keys(have).forEach(function (id) { if (!inFolder[id]) duckDeleteFile_(sheet, id); });

    props.deleteProperty(DUCK_PROP);
    duckLog_('خلصت: ' + list.length + ' ملف (جديد ' + done + ')' + (failed.length ? ' — ما انقرأ: ' + failed.slice(0, 15).join(' | ') : ''));
    // the first full pass is over: once a day is enough from now on
    ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'extractDuckText') ScriptApp.deleteTrigger(t); });
    ScriptApp.newTrigger('extractDuckText').timeBased().everyDays(1).atHour(3).create();
  } finally {
    lock.releaseLock();
  }
}

/** one file → [{ part, text }] */
function duckPartsOf_(file) {
  var id = file.getId(), mime = file.getMimeType();
  if (mime === MimeType.GOOGLE_SLIDES) return duckSlides_(SlidesApp.openById(id));
  if (mime === MimeType.GOOGLE_DOCS) return duckChunks_(DocumentApp.openById(id).getBody().getText());
  if (mime === MimeType.PDF || mime === MimeType.MICROSOFT_WORD || mime === 'application/msword') {
    return duckViaCopy_(id, MimeType.GOOGLE_DOCS, function (cid) { return duckChunks_(DocumentApp.openById(cid).getBody().getText()); });
  }
  if (mime === MimeType.MICROSOFT_POWERPOINT || mime === 'application/vnd.ms-powerpoint') {
    return duckViaCopy_(id, MimeType.GOOGLE_SLIDES, function (cid) { return duckSlides_(SlidesApp.openById(cid)); });
  }
  return [];
}

function duckViaCopy_(id, toMime, read) {
  var copy = Drive.Files.copy({ name: 'duck-tmp-' + id, mimeType: toMime }, id, { ocrLanguage: 'en' });
  try { return read(copy.id); } finally { try { DriveApp.getFileById(copy.id).setTrashed(true); } catch (e) { /* already gone */ } }
}

function duckSlides_(deck) {
  var out = [], buf = '', from = 0;
  var slides = deck.getSlides();
  for (var n = 0; n < slides.length; n++) {
    var txt = [];
    slides[n].getShapes().forEach(function (s) { try { var t = s.getText().asString().trim(); if (t) txt.push(t); } catch (e) { /* no text */ } });
    slides[n].getTables().forEach(function (tb) {
      for (var r = 0; r < tb.getNumRows(); r++) {
        var cells = [];
        for (var c = 0; c < tb.getNumColumns(); c++) { try { cells.push(tb.getCell(r, c).getText().asString().trim()); } catch (e) { /* merged */ } }
        txt.push(cells.join(' | '));
      }
    });
    var s = txt.join('\n').replace(/\n{2,}/g, '\n').trim();
    if (!s) continue;
    if (!buf) from = n + 1;
    buf += (buf ? '\n' : '') + s;
    if (buf.length >= DUCK_CHUNK * 0.7) { out.push({ part: duckRange_(from, n + 1), text: buf.slice(0, DUCK_CHUNK * 2) }); buf = ''; }
  }
  if (buf) out.push({ part: duckRange_(from, slides.length), text: buf.slice(0, DUCK_CHUNK * 2) });
  return out;
}
function duckRange_(a, b) { return a === b ? 'ش ' + a : 'ش ' + a + '–' + b; }

function duckChunks_(text) {
  text = String(text || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, DUCK_MAX_FILE_CHARS);
  var out = [], buf = '';
  text.split('\n').forEach(function (line) {
    if (buf.length + line.length > DUCK_CHUNK && buf) { out.push(buf); buf = ''; }
    buf += (buf ? '\n' : '') + line.slice(0, DUCK_CHUNK);
  });
  if (buf.trim()) out.push(buf);
  return out.map(function (t, k) { return { part: 'جزء ' + (k + 1), text: t }; });
}

function duckDeleteFile_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 2) return;
  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var r = ids.length - 1; r >= 0; r--) { if (String(ids[r][0]) === id) sheet.deleteRow(r + 2); }
}
