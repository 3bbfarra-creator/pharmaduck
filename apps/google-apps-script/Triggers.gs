/**
 * Triggers.gs
 * إدارة المشغّلات التلقائية المنفصلة (Time-driven triggers).
 *
 * شغّل setupTriggers() مرة واحدة يدوياً لتثبيت المشغّلات الأربعة:
 *   - buildFullDatabase()      يومياً 7:00 صباحاً (اختياري — إعادة بناء كاملة)
 *   - checkAllYears()          يومياً 8:00 صباحاً
 *   - syncAllYears()           يومياً 10:00 صباحاً
 *   - addNewAndReplaceEdited() يومياً 12:00 ظهراً
 *
 * كل دالة مستقلة تماماً وذكية (تبدأ من الصفر أو تكمل عملية متوقفة تلقائياً).
 * إذا حدث timeout في أي منها، أعِد استدعاء نفس الدالة (يدوياً أو عبر مشغّل اليوم التالي)
 * وستُكمل من حيث توقفت بالضبط عبر نقاط التفتيش المحفوظة في PropertiesService.
 *
 * ملاحظة: مشغّل البناء (7 صباحاً) اختياري — احذفه إن كنت تكتفي بـ check/sync/add-replace.
 */

var MANAGED_TRIGGERS = ['buildFullDatabase', 'checkAllYears', 'syncAllYears', 'addNewAndReplaceEdited'];

/**
 * تثبيت المشغّلات الأربعة (يحذف القديمة أولاً لتجنّب التكرار).
 */
function setupTriggers() {
  try {
    removeManagedTriggers_();

    ScriptApp.newTrigger('buildFullDatabase')
      .timeBased().everyDays(1).atHour(7).create();

    ScriptApp.newTrigger('checkAllYears')
      .timeBased().everyDays(1).atHour(8).create();

    ScriptApp.newTrigger('syncAllYears')
      .timeBased().everyDays(1).atHour(10).create();

    ScriptApp.newTrigger('addNewAndReplaceEdited')
      .timeBased().everyDays(1).atHour(12).create();

    logOperation_('triggers', 'نجاح',
      'تم تثبيت 4 مشغّلات منفصلة: build@7 , check@8 , sync@10 , add-replace@12', '');
  } catch (e) {
    logOperation_('triggers', 'فشل', 'تعذّر تثبيت المشغّلات.', e.message);
  }
}

/**
 * تثبيت المشغّلات الثلاثة فقط (بدون البناء الكامل التلقائي).
 */
function setupTriggersWithoutBuild() {
  try {
    removeManagedTriggers_();

    ScriptApp.newTrigger('checkAllYears')
      .timeBased().everyDays(1).atHour(8).create();

    ScriptApp.newTrigger('syncAllYears')
      .timeBased().everyDays(1).atHour(10).create();

    ScriptApp.newTrigger('addNewAndReplaceEdited')
      .timeBased().everyDays(1).atHour(12).create();

    logOperation_('triggers', 'نجاح',
      'تم تثبيت 3 مشغّلات منفصلة (بدون build): check@8 , sync@10 , add-replace@12', '');
  } catch (e) {
    logOperation_('triggers', 'فشل', 'تعذّر تثبيت المشغّلات.', e.message);
  }
}

/**
 * حذف كل المشغّلات المُدارة (للدوال الأربع فقط).
 */
function removeManagedTriggers_() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    var fn = triggers[i].getHandlerFunction();
    if (MANAGED_TRIGGERS.indexOf(fn) !== -1) {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
}

/**
 * إزالة كل المشغّلات المُدارة يدوياً (اختياري).
 */
function removeAllTriggers() {
  removeManagedTriggers_();
  logOperation_('triggers', 'نجاح', 'تم حذف كل المشغّلات المُدارة.', '');
}
