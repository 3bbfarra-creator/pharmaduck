/**
 * Config.gs
 * الإعدادات المركزية للنظام الديناميكي الكامل.
 * نظام تتبّع التقدّم يعتمد على الفهارس (indexes) لكل مستوى:
 *   سنة (yearIndex) → فصل (semesterIndex) → مادة (subjectIndex) → فئة (categoryIndex) → ملف (fileIndex)
 */

// رابط المجلد الجذر في Google Drive (يحتوي على جميع السنوات).
var ROOT_FOLDER_URL = 'https://drive.google.com/drive/folders/1XDo2pOfeayyAw05k_JWa_jiBzc3sT4Zq?usp=sharing';

// اسم ورقة البيانات الرئيسية.
var OUT_SHEET = 'tree';

// اسم ورقة السجلات.
var LOG_SHEET = 'logs';

// ترويسة ورقة tree (الترتيب مهم — لا تغيّره بعد البناء الأول).
var TREE_HEADERS = [
  'year', 'semester', 'subject', 'category', 'itemType',
  'name', 'fileId', 'webViewLink', 'downloadLink', 'path',
  'id', 'lastModified'
];

// ترويسة ورقة logs.
var LOG_HEADERS = ['timestamp', 'operation', 'status', 'details', 'error_message'];

// حد زمني آمن قبل انتهاء وقت تنفيذ Apps Script (6 دقائق للحسابات العادية).
var MAX_RUNTIME_MS = 5 * 60 * 1000;

// حجم الدُفعة عند الكتابة في الورقة.
var WRITE_BATCH_SIZE = 500;

/* ============================================================
 *  مفاتيح PropertiesService — معرّفات الـ ID
 * ============================================================ */
var PROP_GLOBAL_LAST_ID = 'GLOBAL_LAST_ID';

/* ============================================================
 *  مفاتيح تتبّع تقدّم البناء (buildProgress_*)
 * ============================================================ */
var BUILD_KEYS = {
  isStarted: 'buildProgress_isStarted',
  yearIndex: 'buildProgress_yearIndex',
  semesterIndex: 'buildProgress_semesterIndex',
  subjectIndex: 'buildProgress_subjectIndex',
  categoryIndex: 'buildProgress_categoryIndex',
  fileIndex: 'buildProgress_fileIndex',
  currentId: 'buildProgress_currentId',
  totalFilesAdded: 'buildProgress_totalFilesAdded'
};

/* ============================================================
 *  مفاتيح تتبّع تقدّم الفحص (checkProgress_*)
 * ============================================================ */
var CHECK_KEYS = {
  isStarted: 'checkProgress_isStarted',
  yearIndex: 'checkProgress_yearIndex',
  semesterIndex: 'checkProgress_semesterIndex',
  subjectIndex: 'checkProgress_subjectIndex',
  categoryIndex: 'checkProgress_categoryIndex',
  fileIndex: 'checkProgress_fileIndex',
  newFilesCount: 'checkProgress_newFilesCount',
  modifiedFilesCount: 'checkProgress_modifiedFilesCount',
  lastWasNew: 'checkProgress_lastWasNew',
  lastWasModified: 'checkProgress_lastWasModified'
};

/* ============================================================
 *  مفاتيح تتبّع تقدّم المزامنة (syncProgress_*)
 * ============================================================ */
var SYNC_KEYS = {
  isStarted: 'syncProgress_isStarted',
  yearIndex: 'syncProgress_yearIndex',
  semesterIndex: 'syncProgress_semesterIndex',
  subjectIndex: 'syncProgress_subjectIndex',
  categoryIndex: 'syncProgress_categoryIndex',
  fileIndex: 'syncProgress_fileIndex',
  currentId: 'syncProgress_currentId',
  addedFilesCount: 'syncProgress_addedFilesCount'
};

/**
 * استخراج معرّف المجلد من رابط Drive.
 */
function extractFolderId_(url) {
  if (!url) return null;
  var m = url.match(/[-\w]{25,}/);
  return m ? m[0] : null;
}

/**
 * الحصول على المجلد الجذر ككائن Folder.
 */
function getRootFolder_() {
  var id = extractFolderId_(ROOT_FOLDER_URL);
  if (!id) throw new Error('تعذّر استخراج معرّف المجلد الجذر من الرابط.');
  return DriveApp.getFolderById(id);
}
