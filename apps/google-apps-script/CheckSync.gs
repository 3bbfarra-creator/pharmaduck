/**
 * CheckSync.gs
 * checkAllYears() — دالة ذكية واحدة لكشف الملفات الجديدة والمعدّلة (بدون تعديل البيانات).
 * syncAllYears()  — دالة ذكية واحدة لإضافة الملفات الجديدة فقط إلى tree.
 *
 * كلتاهما:
 *   - إذا كان هناك تشغيل قيد المتابعة: تُكمل من حيث توقفت بالضبط.
 *   - إذا لم يكن هناك تشغيل قيد المتابعة: تبدأ من الصفر.
 *   - تعتمد على البيانات الموجودة في ورقة "tree" (عبر فهرسة fileId).
 *   - تحفظ نقاط تفتيش مفهرسة دقيقة، وتُسجّل بالتفصيل في ورقة logs.
 *   - كل دالة مستقلة تماماً؛ فشل إحداها لا يؤثر على الأخرى.
 *
 * "جديد"  = ملف في Drive غير موجود في tree (حسب fileId).
 * "معدّل" = ملف موجود في tree لكن lastModified اختلف.
 */

/* ============================================================
 *  ب) الفحص — checkAllYears()
 * ============================================================ */
function checkAllYears() {
  var op = 'check';
  var startedAt = new Date();

  try {
    var existing = indexTreeByFileId_();
    var resume = getProgress_(CHECK_KEYS);
    var isResume = !!resume;

    var start, totalNew, totalModified;

    if (isResume) {
      // إعادة الفحص من نقطة التفتيش فما بعده بدون تكرار النتائج:
      //   - نُعيد فحص ملف نقطة التفتيش نفسه (fileIndex بدون +1).
      //   - نطرح تصنيف ملف نقطة التفتيش من العدّادات ليُعاد احتسابه بدون تكرار.
      start = {
        yearIndex: resume.yearIndex,
        semesterIndex: resume.semesterIndex,
        subjectIndex: resume.subjectIndex,
        categoryIndex: resume.categoryIndex,
        fileIndex: resume.fileIndex
      };
      totalNew = resume.newFilesCount - (resume.lastWasNew || 0);
      totalModified = resume.modifiedFilesCount - (resume.lastWasModified || 0);
      logOperation_(op, 'متابعة', 'استئناف فحص متوقف بإعادة الفحص من نقطة التفتيش فما بعده: سنة#' +
        start.yearIndex + ' فصل#' + start.semesterIndex + ' مادة#' + start.subjectIndex +
        ' فئة#' + start.categoryIndex + ' ملف#' + start.fileIndex, '');
    } else {
      markStarted_(CHECK_KEYS, 0);
      start = { yearIndex: 0, semesterIndex: 0, subjectIndex: 0, categoryIndex: 0, fileIndex: 0 };
      totalNew = 0;
      totalModified = 0;
      logOperation_(op, 'بدء', 'بدء فحص جديد لجميع السنوات.', '');
    }

    var timedOut = false;
    var lastPos = null;

    try {
      iterateFiles_(start, function (rowObj, pos) {
        var fid = String(rowObj.fileId);
        var prev = existing[fid];
        var isNewFile = 0, isModifiedFile = 0;
        if (!prev) {
          totalNew++;
          isNewFile = 1;
        } else if (String(rowObj.lastModified) !== prev.lastModified) {
          totalModified++;
          isModifiedFile = 1;
        }
        lastPos = pos;

        saveProgress_(CHECK_KEYS, {
          yearIndex: pos.yearIndex, semesterIndex: pos.semesterIndex,
          subjectIndex: pos.subjectIndex, categoryIndex: pos.categoryIndex,
          fileIndex: pos.fileIndex, newFilesCount: totalNew, modifiedFilesCount: totalModified,
          lastWasNew: isNewFile, lastWasModified: isModifiedFile
        });

        if ((new Date() - startedAt) > MAX_RUNTIME_MS) {
          timedOut = true;
          throw new Error('__TIMEOUT__');
        }
      });
    } catch (innerErr) {
      if (!innerErr || innerErr.message !== '__TIMEOUT__') throw innerErr;
    }

    var durationSec = Math.round((new Date() - startedAt) / 1000);

    if (timedOut) {
      logOperation_(op, 'متوقف مؤقتاً',
        'توقّف الفحص مؤقتاً (اقتراب انتهاء وقت التنفيذ)' +
        ' | جديد حتى الآن: ' + totalNew + ' | معدّل حتى الآن: ' + totalModified +
        ' | آخر موقع: سنة#' + lastPos.yearIndex + ' فصل#' + lastPos.semesterIndex +
        ' مادة#' + lastPos.subjectIndex + ' فئة#' + lastPos.categoryIndex + ' ملف#' + lastPos.fileIndex +
        ' | المدة: ' + durationSec + 'ث | أعِد استدعاء checkAllYears() للمتابعة.', '');
      return;
    }

    clearProgress_(CHECK_KEYS);
    logOperation_(op, 'نجاح',
      'اكتمل الفحص بالكامل | ملفات جديدة: ' + totalNew +
      ' | ملفات معدّلة: ' + totalModified + ' | المدة: ' + durationSec + 'ث', '');
  } catch (e) {
    logOperation_(op, 'فشل',
      'توقّف الفحص بسبب خطأ. التقدّم المحفوظ (إن وُجد) لا يزال صالحاً — أعِد استدعاء checkAllYears() للمتابعة.',
      e.message + '\n' + (e.stack || ''));
  }
}

/* ============================================================
 *  ج) المزامنة — syncAllYears()
 * ============================================================ */
function syncAllYears() {
  var op = 'sync';
  var startedAt = new Date();

  try {
    var sheet = getTreeSheet_();
    var existing = indexTreeByFileId_();
    var resume = getProgress_(SYNC_KEYS);
    var isResume = !!resume;

    var start, globalId, totalAdded;

    if (isResume && resume.addedFilesCount > 0) {
      // متابعة بحذف وإعادة الكتابة من نقطة التفتيش فما بعده لتجنّب تكرار الملفات:
      //   - نحذف كل الصفوف التي id >= currentId (الملف المُضاف عند نقطة التفتيش وما بعده).
      //   - نُعيد المعالجة بدءاً من آخر ملف مُضاف (fileIndex بدون +1) ليُعاد ترقيمه بنفس القيم.
      var deletedRows = deleteTreeRowsFromId_(resume.currentId);
      start = {
        yearIndex: resume.yearIndex,
        semesterIndex: resume.semesterIndex,
        subjectIndex: resume.subjectIndex,
        categoryIndex: resume.categoryIndex,
        fileIndex: resume.fileIndex
      };
      globalId = resume.currentId - 1;
      totalAdded = resume.addedFilesCount - 1;
      setGlobalLastId_(globalId);
      logOperation_(op, 'متابعة',
        'استئناف مزامنة متوقفة: حُذف ' + deletedRows + ' صف من نقطة التفتيش فما بعده (ID>=' +
        resume.currentId + ') وإعادة الكتابة من: سنة#' + start.yearIndex +
        ' فصل#' + start.semesterIndex + ' مادة#' + start.subjectIndex +
        ' فئة#' + start.categoryIndex + ' ملف#' + start.fileIndex +
        ' | استئناف من ID: ' + resume.currentId, '');
    } else {
      globalId = getGlobalLastId_();
      markStarted_(SYNC_KEYS, globalId);
      start = { yearIndex: 0, semesterIndex: 0, subjectIndex: 0, categoryIndex: 0, fileIndex: 0 };
      totalAdded = 0;
      logOperation_(op, 'بدء', 'بدء مزامنة جديدة (إضافة الملفات الجديدة فقط). آخر ID: ' + globalId, '');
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
        lastPos = pos;
        var fid = String(rowObj.fileId);

        if (!existing[fid]) {
          globalId++;
          rowObj.id = globalId;
          buffer.push(rowObjToArray_(rowObj));
          existing[fid] = { lastModified: String(rowObj.lastModified), rowIndex: -1, id: globalId };
          totalAdded++;
          if (buffer.length >= WRITE_BATCH_SIZE) flush();

          // نحفظ نقطة التفتيش فقط عند إضافة ملف فعلياً، ليكون fileIndex/currentId متطابقين
          // مع آخر صف مكتوب ويصحّ الحذف وإعادة الكتابة من نقطة التفتيش بدون تكرار.
          saveProgress_(SYNC_KEYS, {
            yearIndex: pos.yearIndex, semesterIndex: pos.semesterIndex,
            subjectIndex: pos.subjectIndex, categoryIndex: pos.categoryIndex,
            fileIndex: pos.fileIndex, currentId: globalId, addedFilesCount: totalAdded
          });
        }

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
        'توقّفت المزامنة مؤقتاً (اقتراب انتهاء وقت التنفيذ)' +
        ' | ملفات مُضافة حتى الآن: ' + totalAdded + ' | آخر ID: ' + globalId +
        ' | آخر موقع: سنة#' + lastPos.yearIndex + ' فصل#' + lastPos.semesterIndex +
        ' مادة#' + lastPos.subjectIndex + ' فئة#' + lastPos.categoryIndex + ' ملف#' + lastPos.fileIndex +
        ' | المدة: ' + durationSec + 'ث | أعِد استدعاء syncAllYears() للمتابعة.', '');
      return;
    }

    clearProgress_(SYNC_KEYS);
    logOperation_(op, 'نجاح',
      'اكتملت المزامنة بالكامل | ملفات مُضافة: ' + totalAdded +
      ' | آخر ID: ' + globalId + ' | المدة: ' + durationSec + 'ث', '');
  } catch (e) {
    logOperation_(op, 'فشل',
      'توقّفت المزامنة بسبب خطأ. التقدّم المحفوظ (إن وُجد) لا يزال صالحاً — أعِد استدعاء syncAllYears() للمتابعة.',
      e.message + '\n' + (e.stack || ''));
  }
}
