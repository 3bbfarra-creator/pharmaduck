/**
 * Cleanup.gs (2026-11-27)
 * removeDeletedFiles() — يشيل من ورقة tree كل ملف ما عاد موجود داخل مجلد الموقع، ويصلّح مكان الملف اللي انتقل.
 *
 * ليش؟ addNewAndReplaceEdited() كانت بتشيل الملف بس إذا انحذف نهائياً أو صار بسلة المهملات. فاتها:
 *   - ملف شلته من المجلد وهو ملك لحساب تاني (Drive بيخليه موجود عند صاحبه، مش بالسلة) ← كان يضل عالموقع.
 *   - ملف نقلته لمجلد برا مجلد الموقع ← كان يضل عالموقع.
 *   - ملف نقلته من مادة لمادة ← كان يضل بمكانه القديم.
 *   - وكمان كانت بتفحص كل الصفوف بتشغيل واحد بدون نقطة تفتيش، فلو الملفات كتير بتخلص الـ 6 دقايق قبل ما توصل للحذف.
 *
 * الطريقة: بنمشي على شجرة المجلدات كلها (نفس ترتيب iterateFiles_) ونجمع أرقام الملفات الموجودة فعلاً ومكان كل واحد.
 * أي صف بالـ tree رقمه مش من ضمنهم بينشال، وأي صف مكانه تغيّر بيتصلّح. الكتابة بمرة وحدة (سريعة).
 *
 * أمان:
 *   - إذا ما خلص المشي على كل المجلدات (اقترب الوقت) ما بنشيل ولا صف.
 *   - إذا رح ينشال أكتر من 40% من الملفات بنوقف ونسجّل بالـ logs (ممكن يكون خطأ بالوصول للمجلد).
 *     لو الحذف الكبير مقصود شغّل removeDeletedFilesForce() يدوياً.
 */
var CLEANUP_MAX_SHARE = 0.4;

function removeDeletedFiles() { removeDeletedFiles_(false); }
function removeDeletedFilesForce() { removeDeletedFiles_(true); }

function removeDeletedFiles_(force) {
  var op = 'cleanup';
  var startedAt = new Date();
  try {
    // 1) كل الملفات الموجودة فعلاً داخل مجلد الموقع: fileId -> {year, semester, subject, category}
    var seen = {};
    var count = 0;
    var timedOut = false;
    var root = getRootFolder_();

    function collect(folder, ctx) {
      if ((new Date() - startedAt) > MAX_RUNTIME_MS) { timedOut = true; return; }
      var files = folder.getFiles();
      while (files.hasNext()) {
        var id = files.next().getId();
        if (!seen[id]) { seen[id] = ctx; count++; }
      }
      var subs = folder.getFolders();
      while (subs.hasNext() && !timedOut) collect(subs.next(), ctx);
    }

    var years = getSortedSubFolders_(root);
    for (var yi = 0; yi < years.length && !timedOut; yi++) {
      var semesters = getSortedSubFolders_(years[yi]);
      for (var si = 0; si < semesters.length && !timedOut; si++) {
        var subjects = getSortedSubFolders_(semesters[si]);
        for (var ji = 0; ji < subjects.length && !timedOut; ji++) {
          var base = { year: years[yi].getName(), semester: semesters[si].getName(), subject: subjects[ji].getName(), category: '' };
          var cats = getSortedSubFolders_(subjects[ji]);
          if (!cats.length) { collect(subjects[ji], base); continue; }
          // نفس iterateFiles_: لما يكون في مجلدات فئات، الملفات اللي مباشرة بمجلد المادة مش من الهيكل
          for (var ci = 0; ci < cats.length && !timedOut; ci++) {
            collect(cats[ci], { year: base.year, semester: base.semester, subject: base.subject, category: cats[ci].getName() });
          }
        }
      }
    }

    var walkSec = Math.round((new Date() - startedAt) / 1000);
    if (timedOut) {
      logOperation_(op, 'متوقف', 'ما خلص المشي على المجلدات قبل انتهاء الوقت (' + walkSec + 'ث، ' + count +
        ' ملف) — ما انشال ولا صف. جرّب كمان مرة.', '');
      return;
    }
    if (!count) {
      logOperation_(op, 'متوقف', 'ما لقيت ولا ملف بمجلد الموقع — غالباً مشكلة وصول للمجلد. ما انشال ولا صف.', '');
      return;
    }

    // 2) قارن صفوف tree بالموجود
    var sheet = getTreeSheet_();
    var rows = readTreeRows_();
    var keep = [];
    var removed = [];
    var moved = 0;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var fid = String(r.fileId || '');
      if (!fid) { keep.push(r); continue; }          // صف بدون ملف (مش من صنع السكربت) بنتركه
      var where = seen[fid];
      if (!where) { removed.push(r.name || fid); continue; }
      if (String(r.year) !== where.year || String(r.semester) !== where.semester ||
          String(r.subject) !== where.subject || String(r.category || '') !== where.category) {
        r.year = where.year; r.semester = where.semester; r.subject = where.subject; r.category = where.category;
        r.path = [where.year, where.semester, where.subject, where.category, r.name]
          .filter(function (p) { return p; }).join(' / ');
        moved++;
      }
      keep.push(r);
    }

    if (!removed.length && !moved) {
      logOperation_(op, 'نجاح', 'كل شي مطابق | ملفات بالمجلد: ' + count + ' | صفوف: ' + rows.length +
        ' | المدة: ' + Math.round((new Date() - startedAt) / 1000) + 'ث', '');
      return;
    }
    if (!force && rows.length && removed.length / rows.length > CLEANUP_MAX_SHARE) {
      logOperation_(op, 'متوقف', 'كان رح ينشال ' + removed.length + ' من ' + rows.length +
        ' ملف (أكتر من 40%) فوقفت للأمان. إذا الحذف مقصود شغّل removeDeletedFilesForce().', '');
      return;
    }

    // 3) كتابة بمرة وحدة: الصفوف الباقية بنفس ترتيبها ونفس الـ ID، وتفريغ اللي تحتها
    var out = keep.map(rowObjToArray_);
    if (out.length) sheet.getRange(2, 1, out.length, TREE_HEADERS.length).setValues(out);
    var extra = rows.length - out.length;
    if (extra > 0) sheet.getRange(2 + out.length, 1, extra, TREE_HEADERS.length).clearContent();

    logOperation_(op, 'نجاح', 'انشال: ' + removed.length + ' | انتقل مكانه: ' + moved + ' | باقي: ' + out.length +
      ' | المدة: ' + Math.round((new Date() - startedAt) / 1000) + 'ث' +
      (removed.length ? ' | المشالة: ' + removed.slice(0, 30).join(' ، ') + (removed.length > 30 ? ' …' : '') : ''), '');
  } catch (e) {
    logOperation_(op, 'فشل', 'توقّف التنظيف بسبب خطأ — ما انكتب اشي.', e.message + '\n' + (e.stack || ''));
  }
}

/**
 * شغّلها مرة وحدة يدوياً: بتضيف مشغّل removeDeletedFiles() يومياً الساعة 11 بدون ما تلمس باقي المشغّلات.
 * (setupTriggers() بـ Triggers.gs صارت كمان بتضيفه، فالاثنتين بيوصلوا لنفس النتيجة.)
 */
function addCleanupTrigger() {
  var all = ScriptApp.getProjectTriggers();
  for (var i = 0; i < all.length; i++) {
    if (all[i].getHandlerFunction() === 'removeDeletedFiles') {
      logOperation_('triggers', 'نجاح', 'مشغّل removeDeletedFiles موجود من قبل.', '');
      return;
    }
  }
  ScriptApp.newTrigger('removeDeletedFiles').timeBased().everyDays(1).atHour(11).create();
  logOperation_('triggers', 'نجاح', 'تمت إضافة مشغّل removeDeletedFiles يومياً الساعة 11.', '');
}
