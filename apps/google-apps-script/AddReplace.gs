/**
 * AddReplace.gs
 * addNewAndReplaceEdited() — تدقيق صفوف tree الحالية مقابل Drive:
 *   - ملف تغيّر lastModified → استبدال الصف في مكانه (مع الحفاظ على نفس الـ ID).
 *   - ملف اختفى من Drive (محذوف/في سلة المهملات) → حذف الصف من tree.
 *
 * دالة مستقلة تماماً: تعتمد فقط على ورقة "tree"، ولا تؤثر ولا تتأثر بـ build/check/sync.
 * تُسجّل النتيجة بالتفصيل في ورقة logs.
 */
function addNewAndReplaceEdited() {
  var op = 'add-replace';
  try {
    var sheet = getTreeSheet_();
    var rows = readTreeRows_();

    var updated = 0;
    var deleted = 0;
    var errors = [];
    var rowsToDelete = []; // أرقام صفوف حقيقية للحذف (نحذف تنازلياً)

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var fid = String(row.fileId || '');
      if (!fid) continue;

      try {
        var file = null;
        try {
          file = DriveApp.getFileById(fid);
          if (file.isTrashed()) file = null;
        } catch (notFound) {
          file = null;
        }

        if (!file) {
          rowsToDelete.push(row.__rowIndex);
          deleted++;
          continue;
        }

        var currentLM = fileLastModified_(file);
        if (String(row.lastModified || '') !== currentLM) {
          var ctx = { year: row.year, semester: row.semester, subject: row.subject, category: row.category };
          var newObj = buildFileRow_(ctx, file);
          newObj.id = row.id; // الحفاظ على المعرّف الأصلي
          sheet.getRange(row.__rowIndex, 1, 1, TREE_HEADERS.length).setValues([rowObjToArray_(newObj)]);
          updated++;
        }
      } catch (rowErr) {
        errors.push('صف ' + row.__rowIndex + ' (' + fid + ') → ' + rowErr.message);
        logOperation_(op, 'خطأ جزئي', 'فشل معالجة الصف ' + row.__rowIndex, rowErr.message);
      }
    }

    // حذف الصفوف المفقودة تنازلياً حتى لا تتغيّر مؤشرات الصفوف.
    rowsToDelete.sort(function (a, b) { return b - a; });
    for (var d = 0; d < rowsToDelete.length; d++) {
      try {
        sheet.deleteRow(rowsToDelete[d]);
      } catch (delErr) {
        errors.push('حذف صف ' + rowsToDelete[d] + ' → ' + delErr.message);
      }
    }

    var details = 'تم فحص: ' + rows.length + ' | مُحدّث: ' + updated +
      ' | محذوف (مفقود من Drive): ' + deleted;
    logOperation_(op, errors.length ? 'نجاح جزئي' : 'نجاح', details, errors.join(' ; '));
  } catch (e) {
    logOperation_(op, 'فشل', 'توقّف التحديث/الاستبدال بسبب خطأ.', e.message + '\n' + (e.stack || ''));
  }
}
