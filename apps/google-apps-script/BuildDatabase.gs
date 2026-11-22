/**
 * BuildDatabase.gs
 * buildFullDatabase() — دالة ذكية واحدة:
 *   - إذا كان هناك بناء قيد المتابعة (checkpoint محفوظ): تُكمل من حيث توقفت بالضبط.
 *   - إذا لم يكن هناك بناء قيد المتابعة: تبدأ من الصفر (حذف كل البيانات ثم إعادة البناء).
 *
 * دالة مستقلة تماماً: أي خطأ فيها لا يؤثر على check/sync/add-replace.
 * تحفظ نقاط تفتيش دقيقة (مفهرسة) بعد كل ملف، وتُسجّل بالتفصيل في ورقة logs.
 */
function buildFullDatabase() {
  var op = 'build';
  var startedAt = new Date();

  try {
    var sheet = getTreeSheet_();
    var resume = getProgress_(BUILD_KEYS); // null إذا لا يوجد بناء قيد المتابعة
    var isResume = !!resume;

    var start, globalId, totalAdded;

    if (isResume && resume.currentId > 0) {
      // متابعة بحذف وإعادة الكتابة من نقطة التفتيش فما بعده لتجنّب التكرار:
      //   - نحذف كل الصفوف التي id >= currentId (صف نقطة التفتيش وما بعده).
      //   - نُعيد المعالجة بدءاً من ملف نقطة التفتيش نفسه (fileIndex بدون +1).
      //   - نُرجِع العدّاد ومعرّف الـ ID خطوة واحدة للخلف ليُعاد ترقيمها بنفس القيم.
      var deletedRows = deleteTreeRowsFromId_(resume.currentId);
      start = {
        yearIndex: resume.yearIndex,
        semesterIndex: resume.semesterIndex,
        subjectIndex: resume.subjectIndex,
        categoryIndex: resume.categoryIndex,
        fileIndex: resume.fileIndex
      };
      globalId = resume.currentId - 1;
      totalAdded = resume.totalFilesAdded - 1;
      setGlobalLastId_(globalId);
      logOperation_(op, 'متابعة',
        'استئناف بناء متوقف: حُذف ' + deletedRows + ' صف من نقطة التفتيش فما بعده (ID>=' +
        resume.currentId + ') وإعادة الكتابة من: سنة#' + start.yearIndex +
        ' فصل#' + start.semesterIndex + ' مادة#' + start.subjectIndex +
        ' فئة#' + start.categoryIndex + ' ملف#' + start.fileIndex +
        ' | استئناف من ID: ' + resume.currentId, '');
    } else {
      // بناء من الصفر: حذف كل البيانات (مع الإبقاء على الترويسة).
      var lastRow = sheet.getLastRow();
      if (lastRow > 1) sheet.getRange(2, 1, lastRow - 1, TREE_HEADERS.length).clearContent();
      setGlobalLastId_(0);
      markStarted_(BUILD_KEYS, 0);
      start = { yearIndex: 0, semesterIndex: 0, subjectIndex: 0, categoryIndex: 0, fileIndex: 0 };
      globalId = 0;
      totalAdded = 0;
      logOperation_(op, 'بدء', 'بدء بناء جديد لقاعدة البيانات من الصفر.', '');
    }

    var buffer = [];
    var timedOut = false;
    var lastPos = null;

    function flush() {
      if (!buffer.length) return;
      var startRow = sheet.getLastRow() + 1;
      sheet.getRange(startRow, 1, buffer.length, TREE_HEADERS.length).setValues(buffer);
      buffer = [];
    }

    try {
      iterateFiles_(start, function (rowObj, pos) {
        globalId++;
        rowObj.id = globalId;
        buffer.push(rowObjToArray_(rowObj));
        totalAdded++;
        lastPos = pos;

        if (buffer.length >= WRITE_BATCH_SIZE) flush();

        saveProgress_(BUILD_KEYS, {
          yearIndex: pos.yearIndex, semesterIndex: pos.semesterIndex,
          subjectIndex: pos.subjectIndex, categoryIndex: pos.categoryIndex,
          fileIndex: pos.fileIndex, currentId: globalId, totalFilesAdded: totalAdded
        });

        if ((new Date() - startedAt) > MAX_RUNTIME_MS) {
          timedOut = true;
          throw new Error('__TIMEOUT__');
        }
      });
    } catch (innerErr) {
      if (!innerErr || innerErr.message !== '__TIMEOUT__') throw innerErr;
    }

    flush();
    setGlobalLastId_(globalId);

    var durationSec = Math.round((new Date() - startedAt) / 1000);

    if (timedOut) {
      logOperation_(op, 'متوقف مؤقتاً',
        'توقّف البناء مؤقتاً (اقتراب انتهاء وقت التنفيذ)' +
        ' | ملفات مكتوبة في هذا التشغيل حتى الآن: ' + totalAdded +
        ' | آخر ID: ' + globalId +
        ' | آخر موقع: سنة#' + lastPos.yearIndex + ' فصل#' + lastPos.semesterIndex +
        ' مادة#' + lastPos.subjectIndex + ' فئة#' + lastPos.categoryIndex + ' ملف#' + lastPos.fileIndex +
        ' | المدة: ' + durationSec + 'ث | أعِد استدعاء buildFullDatabase() للمتابعة.', '');
      return;
    }

    clearProgress_(BUILD_KEYS);
    logOperation_(op, 'نجاح',
      'اكتمل بناء قاعدة البيانات بالكامل' +
      ' | إجمالي الملفات المضافة: ' + totalAdded +
      ' | آخر ID: ' + globalId +
      ' | المدة: ' + durationSec + 'ث', '');
  } catch (e) {
    logOperation_(op, 'فشل',
      'توقّف بناء قاعدة البيانات بسبب خطأ. التقدّم المحفوظ (إن وُجد) لا يزال صالحاً — أعِد استدعاء buildFullDatabase() للمتابعة.',
      e.message + '\n' + (e.stack || ''));
  }
}
