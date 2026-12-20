/**
 * DuckText.gs — «اسأل البطة» (2026-12-20)
 * extractDuckText(): يقرأ نص كل ملف بورقة tree ويكتبه بقطع بورقة "duck"، عشان البطة تعرف كل المواد مش بس التحديات.
 *   - Google Docs / Slides: بيقرأها مباشرة (السلايدات شريحة شريحة).
 *   - PDF و Word: نسخة مؤقتة كـ Google Doc (Drive بيعمل OCR للممسوح) → النص → النسخة بتنحذف.
 *   - PowerPoint: نسخة مؤقتة كـ Google Slides → النص → بتنحذف.
 *   - ملف ما تغيّر lastModified تبعه ما بيتقرأ مرة تانية؛ ملف انحذف من tree بتنحذف قطعه.
 *
 * محتاج: Advanced Drive Service (Services → Drive API) مفعّل بالسكريبت.
 * زي باقي الدوال: لو خلص الوقت (5 دقايق) بيحفظ مكانه، والتشغيلة الجاية بتكمّل (مشغّل يومي من setupDuckTrigger()).
 * الموقع: workers/transfer/duck-lib.mjs بيقرأ الورقة وقت النشر على الموقع التجريبي ويحطها ببحث الـ worker.
 */

var DUCK_SHEET = 'duck';
var DUCK_HEADERS = ['fileId', 'year', 'subject', 'name', 'part', 'text', 'webViewLink', 'lastModified'];
var DUCK_CHUNK = 1200;            // حروف كل قطعة
var DUCK_MAX_FILE_CHARS = 150000; // ملف أطول من هيك بنقرأ أوله بس
var DUCK_PROP_INDEX = 'duckProgress_index';

function getDuckSheet_() { return getOrCreateSheet_(DUCK_SHEET, DUCK_HEADERS); }

function extractDuckText() {
  var op = 'duck-text';
  var t0 = Date.now();
  try {
    var tree = readTreeRows_().filter(function (r) { return r.fileId; });
    var sheet = getDuckSheet_();
    var props = getProps_();
    var start = getIntProp_(DUCK_PROP_INDEX, 0);

    // what the sheet has now: fileId → lastModified
    var have = {};
    var last = sheet.getLastRow();
    if (last > 1) {
      sheet.getRange(2, 1, last - 1, DUCK_HEADERS.length).getValues().forEach(function (v) { have[String(v[0])] = String(v[7]); });
    }

    var done = 0, skipped = 0, failed = [];
    for (var i = start; i < tree.length; i++) {
      if (Date.now() - t0 > MAX_RUNTIME_MS) {
        props.setProperty(DUCK_PROP_INDEX, String(i));
        logOperation_(op, 'متوقف مؤقتاً', 'وصل للملف ' + i + ' من ' + tree.length + ' (جديد ' + done + ')', '');
        return;
      }
      var row = tree[i];
      var id = String(row.fileId);
      var mod = String(row.lastModified || '');
      if (have[id] !== undefined && have[id] === mod) { skipped++; continue; }
      try {
        var parts = duckPartsOf_(id);
        if (have[id] !== undefined) duckDeleteFile_(sheet, id);
        if (parts.length) {
          var rows = parts.map(function (p) {
            return [id, row.year || '', row.subject || '', row.name || '', p.part, p.text, row.webViewLink || '', mod];
          });
          sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, DUCK_HEADERS.length).setValues(rows);
        }
        have[id] = mod;
        done++;
      } catch (e) {
        failed.push(row.name + ': ' + e.message);
      }
    }

    // files that left the library
    var inTree = {};
    tree.forEach(function (r) { inTree[String(r.fileId)] = true; });
    Object.keys(have).forEach(function (id) { if (!inTree[id]) duckDeleteFile_(sheet, id); });

    props.deleteProperty(DUCK_PROP_INDEX);
    logOperation_(op, failed.length ? 'تحذير' : 'نجاح', 'قرأ ' + done + ' ملف، ' + skipped + ' ما تغيّر', failed.slice(0, 20).join(' | '));
  } catch (e) {
    logOperation_(op, 'فشل', '', e.message);
  }
}

/** one file → [{ part, text }] */
function duckPartsOf_(id) {
  var file = DriveApp.getFileById(id);
  var mime = file.getMimeType();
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

/** run once: extractDuckText() every day at 2 pm (after addNewAndReplaceEdited at noon) */
function setupDuckTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'extractDuckText') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('extractDuckText').timeBased().everyDays(1).atHour(14).create();
}
