/**
 * Shared.gs
 * أدوات مشتركة: الوصول للأوراق، التسجيل (logging)، الخصائص (Properties)،
 * الاستكشاف الهرمي المفهرس (index-based) لشجرة Drive، وإدارة نقاط التفتيش.
 *
 * الهيكل الهرمي الثابت:
 *   سنة (year) → فصل (semester) → مادة (subject) → فئة (category) → ملفات (files)
 * إذا لم تحتوِ المادة على فئات فرعية، تُعامَل المادة نفسها كفئة واحدة (category='').
 * تُجمَع الملفات داخل الفئة بشكل تكراري (recursive) للحفاظ على أي تعشيش أعمق.
 */

/* ============================================================
 *  أوراق العمل (Sheets)
 * ============================================================ */

function getSpreadsheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('لا يوجد Spreadsheet نشط. اربط السكريبت بجدول بيانات.');
  }
  return ss;
}

function getOrCreateSheet_(name, headers) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (headers && headers.length) {
    var firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    var needsHeader = false;
    for (var i = 0; i < headers.length; i++) {
      if (firstRow[i] !== headers[i]) { needsHeader = true; break; }
    }
    if (needsHeader) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function getTreeSheet_() { return getOrCreateSheet_(OUT_SHEET, TREE_HEADERS); }
function getLogSheet_() { return getOrCreateSheet_(LOG_SHEET, LOG_HEADERS); }

/* ============================================================
 *  التسجيل (Logging)
 * ============================================================ */

/**
 * تسجيل عملية في ورقة logs.
 * @param {string} operation  نوع العملية (build/check/sync/add-replace)
 * @param {string} status     الحالة (نجاح/فشل/متوقف مؤقتاً/تحذير)
 * @param {string} details    تفاصيل نصية
 * @param {string} errorMsg   رسالة الخطأ (اختياري)
 */
function logOperation_(operation, status, details, errorMsg) {
  try {
    getLogSheet_().appendRow([
      new Date(), operation || '', status || '', details || '', errorMsg || ''
    ]);
  } catch (e) {
    Logger.log('فشل التسجيل: ' + e.message);
  }
}

/* ============================================================
 *  الخصائص (PropertiesService) — أدوات عامة
 * ============================================================ */

function getProps_() { return PropertiesService.getScriptProperties(); }

function getIntProp_(key, fallback) {
  var v = getProps_().getProperty(key);
  return (v === null || v === undefined || v === '') ? fallback : parseInt(v, 10);
}

function getGlobalLastId_() { return getIntProp_(PROP_GLOBAL_LAST_ID, 0); }
function setGlobalLastId_(id) { getProps_().setProperty(PROP_GLOBAL_LAST_ID, String(id)); }

/* ============================================================
 *  نقاط تفتيش موحّدة (build/check/sync) — مفهرسة
 * ============================================================ */

/**
 * هل العملية قيد المتابعة؟ (KEYS = BUILD_KEYS / CHECK_KEYS / SYNC_KEYS)
 */
function isInProgress_(KEYS) {
  return getProps_().getProperty(KEYS.isStarted) === 'true';
}

/**
 * تسجيل بدء عملية جديدة من الصفر (تصفير كل الفهارس).
 */
function markStarted_(KEYS, startingId) {
  var obj = {};
  obj[KEYS.isStarted] = 'true';
  obj[KEYS.yearIndex] = '0';
  obj[KEYS.semesterIndex] = '0';
  obj[KEYS.subjectIndex] = '0';
  obj[KEYS.categoryIndex] = '0';
  obj[KEYS.fileIndex] = '-1';
  if (KEYS.currentId !== undefined) obj[KEYS.currentId] = String(startingId || 0);
  if (KEYS.totalFilesAdded !== undefined) obj[KEYS.totalFilesAdded] = '0';
  if (KEYS.addedFilesCount !== undefined) obj[KEYS.addedFilesCount] = '0';
  if (KEYS.newFilesCount !== undefined) obj[KEYS.newFilesCount] = '0';
  if (KEYS.modifiedFilesCount !== undefined) obj[KEYS.modifiedFilesCount] = '0';
  if (KEYS.lastWasNew !== undefined) obj[KEYS.lastWasNew] = '0';
  if (KEYS.lastWasModified !== undefined) obj[KEYS.lastWasModified] = '0';
  getProps_().setProperties(obj, false);
}

/**
 * حفظ نقطة تفتيش دقيقة بعد معالجة ملف (pos تحمل الفهارس + العدادات).
 */
function saveProgress_(KEYS, pos) {
  var obj = {};
  obj[KEYS.isStarted] = 'true';
  obj[KEYS.yearIndex] = String(pos.yearIndex);
  obj[KEYS.semesterIndex] = String(pos.semesterIndex);
  obj[KEYS.subjectIndex] = String(pos.subjectIndex);
  obj[KEYS.categoryIndex] = String(pos.categoryIndex);
  obj[KEYS.fileIndex] = String(pos.fileIndex);
  if (KEYS.currentId !== undefined && pos.currentId !== undefined) obj[KEYS.currentId] = String(pos.currentId);
  if (KEYS.totalFilesAdded !== undefined && pos.totalFilesAdded !== undefined) obj[KEYS.totalFilesAdded] = String(pos.totalFilesAdded);
  if (KEYS.addedFilesCount !== undefined && pos.addedFilesCount !== undefined) obj[KEYS.addedFilesCount] = String(pos.addedFilesCount);
  if (KEYS.newFilesCount !== undefined && pos.newFilesCount !== undefined) obj[KEYS.newFilesCount] = String(pos.newFilesCount);
  if (KEYS.modifiedFilesCount !== undefined && pos.modifiedFilesCount !== undefined) obj[KEYS.modifiedFilesCount] = String(pos.modifiedFilesCount);
  if (KEYS.lastWasNew !== undefined && pos.lastWasNew !== undefined) obj[KEYS.lastWasNew] = String(pos.lastWasNew);
  if (KEYS.lastWasModified !== undefined && pos.lastWasModified !== undefined) obj[KEYS.lastWasModified] = String(pos.lastWasModified);
  getProps_().setProperties(obj, false);
}

/**
 * قراءة نقطة التفتيش المحفوظة. تُرجع null إن لم تكن هناك عملية قيد المتابعة.
 * fileIndex المُعاد هو فهرس آخر ملف مُعالَج فعلاً (الاستئناف يبدأ من fileIndex+1).
 */
function getProgress_(KEYS) {
  if (!isInProgress_(KEYS)) return null;
  var p = {
    yearIndex: getIntProp_(KEYS.yearIndex, 0),
    semesterIndex: getIntProp_(KEYS.semesterIndex, 0),
    subjectIndex: getIntProp_(KEYS.subjectIndex, 0),
    categoryIndex: getIntProp_(KEYS.categoryIndex, 0),
    fileIndex: getIntProp_(KEYS.fileIndex, -1)
  };
  if (KEYS.currentId !== undefined) p.currentId = getIntProp_(KEYS.currentId, 0);
  if (KEYS.totalFilesAdded !== undefined) p.totalFilesAdded = getIntProp_(KEYS.totalFilesAdded, 0);
  if (KEYS.addedFilesCount !== undefined) p.addedFilesCount = getIntProp_(KEYS.addedFilesCount, 0);
  if (KEYS.newFilesCount !== undefined) p.newFilesCount = getIntProp_(KEYS.newFilesCount, 0);
  if (KEYS.modifiedFilesCount !== undefined) p.modifiedFilesCount = getIntProp_(KEYS.modifiedFilesCount, 0);
  if (KEYS.lastWasNew !== undefined) p.lastWasNew = getIntProp_(KEYS.lastWasNew, 0);
  if (KEYS.lastWasModified !== undefined) p.lastWasModified = getIntProp_(KEYS.lastWasModified, 0);
  return p;
}

/**
 * مسح كل مفاتيح عملية معيّنة (يُستدعى عند الاكتمال بنجاح).
 */
function clearProgress_(KEYS) {
  var props = getProps_();
  for (var k in KEYS) {
    if (Object.prototype.hasOwnProperty.call(KEYS, k)) {
      props.deleteProperty(KEYS[k]);
    }
  }
}

/* ============================================================
 *  استكشاف Drive المفهرس
 * ============================================================ */

/**
 * كل المجلدات الفرعية المباشرة، مرتبة أبجدياً بالاسم (ترتيب مستقر عبر التشغيلات).
 */
function getSortedSubFolders_(folder) {
  var out = [];
  var it = folder.getFolders();
  while (it.hasNext()) out.push(it.next());
  out.sort(function (a, b) { return a.getName().localeCompare(b.getName(), 'ar'); });
  return out;
}

/**
 * كل الملفات المباشرة داخل مجلد، مرتبة بالاسم.
 */
function getSortedFiles_(folder) {
  var out = [];
  var it = folder.getFiles();
  while (it.hasNext()) out.push(it.next());
  out.sort(function (a, b) { return a.getName().localeCompare(b.getName(), 'ar'); });
  return out;
}

/**
 * جمع كل الملفات داخل مجلد وكل مجلداته الفرعية بشكل تكراري (ترتيب ثابت).
 */
function getFilesRecursive_(folder) {
  var result = getSortedFiles_(folder);
  var subs = getSortedSubFolders_(folder);
  for (var i = 0; i < subs.length; i++) {
    result = result.concat(getFilesRecursive_(subs[i]));
  }
  return result;
}

/**
 * قيمة lastModified موحّدة (ISO) لملف Drive.
 */
function fileLastModified_(file) {
  try { return file.getLastUpdated().toISOString(); } catch (e) { return ''; }
}

/**
 * بناء صف بيانات (بدون ID) من ملف داخل الهيكل الهرمي.
 */
function buildFileRow_(ctx, file) {
  var id = file.getId();
  return {
    year: ctx.year || '',
    semester: ctx.semester || '',
    subject: ctx.subject || '',
    category: ctx.category || '',
    itemType: 'file',
    name: file.getName(),
    fileId: id,
    webViewLink: 'https://drive.google.com/file/d/' + id + '/view',
    downloadLink: 'https://drive.google.com/uc?export=download&id=' + id,
    path: [ctx.year, ctx.semester, ctx.subject, ctx.category, file.getName()]
      .filter(function (p) { return p; }).join(' / '),
    lastModified: fileLastModified_(file)
  };
}

/**
 * المرور الهرمي المفهرس على كل الشجرة، بدءاً من نقطة تفتيش (start).
 *
 * @param {Object} start  { yearIndex, semesterIndex, subjectIndex, categoryIndex, fileIndex }
 *                        fileIndex هنا هو الفهرس الذي يبدأ منه المرور (أي lastProcessed+1).
 * @param {Function} onFile  callback(rowObj, pos) — pos تحمل كل الفهارس (فهرس الملف الحالي).
 *
 * يعالج فقط الملفات من نقطة الاستئناف فصاعداً. الفهارس الأدنى تُصفَّر بعد أول تكرار في كل مستوى.
 */
function iterateFiles_(start, onFile) {
  var root = getRootFolder_();
  var years = getSortedSubFolders_(root);

  for (var yi = start.yearIndex; yi < years.length; yi++) {
    var yearName = years[yi].getName();
    var semesters = getSortedSubFolders_(years[yi]);
    var siStart = (yi === start.yearIndex) ? start.semesterIndex : 0;

    for (var si = siStart; si < semesters.length; si++) {
      var semName = semesters[si].getName();
      var subjects = getSortedSubFolders_(semesters[si]);
      var jiStart = (yi === start.yearIndex && si === start.semesterIndex) ? start.subjectIndex : 0;

      for (var ji = jiStart; ji < subjects.length; ji++) {
        var subjName = subjects[ji].getName();
        var categories = getSortedSubFolders_(subjects[ji]);
        var hasCategories = categories.length > 0;
        var catFolders = hasCategories ? categories : [subjects[ji]];
        var ciStart = (yi === start.yearIndex && si === start.semesterIndex && ji === start.subjectIndex) ? start.categoryIndex : 0;

        for (var ci = ciStart; ci < catFolders.length; ci++) {
          var catName = hasCategories ? catFolders[ci].getName() : '';
          var files = getFilesRecursive_(catFolders[ci]);
          var fiStart = (yi === start.yearIndex && si === start.semesterIndex &&
                         ji === start.subjectIndex && ci === start.categoryIndex) ? start.fileIndex : 0;
          if (fiStart < 0) fiStart = 0;

          for (var fi = fiStart; fi < files.length; fi++) {
            var ctx = { year: yearName, semester: semName, subject: subjName, category: catName };
            var rowObj = buildFileRow_(ctx, files[fi]);
            onFile(rowObj, {
              yearIndex: yi, semesterIndex: si, subjectIndex: ji,
              categoryIndex: ci, fileIndex: fi
            });
          }
        }
      }
    }
  }
}

/* ============================================================
 *  أدوات ورقة tree
 * ============================================================ */

/**
 * تحويل كائن صف إلى مصفوفة وفق ترتيب TREE_HEADERS.
 */
function rowObjToArray_(obj) {
  return TREE_HEADERS.map(function (h) {
    return (obj[h] !== undefined && obj[h] !== null) ? obj[h] : '';
  });
}

/**
 * قراءة كل صفوف tree ككائنات مع رقم الصف الفعلي في الورقة (__rowIndex).
 */
function readTreeRows_() {
  var sheet = getTreeSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, TREE_HEADERS.length).getValues();
  var rows = [];
  for (var i = 0; i < values.length; i++) {
    var obj = {};
    for (var c = 0; c < TREE_HEADERS.length; c++) obj[TREE_HEADERS[c]] = values[i][c];
    obj.__rowIndex = i + 2;
    rows.push(obj);
  }
  return rows;
}

/**
 * حذف جميع صفوف tree التي يكون معرّفها (id) أكبر من أو يساوي fromId.
 * يُستخدم عند الاستئناف من نقطة تفتيش: نحذف كل ما كُتب من نقطة التفتيش فما بعده
 * ثم نُعيد كتابته بدون تكرار.
 * الحذف يتم من الأسفل للأعلى لتجنّب مشاكل انزياح الفهارس.
 * @param {number} fromId  أصغر id سيُحذف (شامل).
 * @return {number} عدد الصفوف المحذوفة.
 */
function deleteTreeRowsFromId_(fromId) {
  var sheet = getTreeSheet_();
  var rows = readTreeRows_();
  var targetRowIndexes = [];
  for (var i = 0; i < rows.length; i++) {
    var idv = parseInt(rows[i].id, 10);
    if (!isNaN(idv) && idv >= fromId) targetRowIndexes.push(rows[i].__rowIndex);
  }
  if (!targetRowIndexes.length) return 0;
  // ترتيب تصاعدي ثم الحذف من الأسفل للأعلى.
  targetRowIndexes.sort(function (a, b) { return a - b; });
  for (var j = targetRowIndexes.length - 1; j >= 0; j--) {
    sheet.deleteRow(targetRowIndexes[j]);
  }
  return targetRowIndexes.length;
}

/**
 * فهرسة صفوف tree الحالية حسب fileId.
 * @return {Object} خريطة fileId -> { lastModified, rowIndex, id }
 */
function indexTreeByFileId_() {
  var rows = readTreeRows_();
  var map = {};
  for (var i = 0; i < rows.length; i++) {
    var fid = String(rows[i].fileId || '');
    if (fid) {
      map[fid] = {
        lastModified: String(rows[i].lastModified || ''),
        rowIndex: rows[i].__rowIndex,
        id: rows[i].id
      };
    }
  }
  return map;
}
