/**
 * googleSheetsService.js
 * ----------------------
 * الخدمة المسؤولة عن الربط الصحيح بين الموقع وجدول بيانات Google Sheets
 * الذي يبنيه/يحدّثه نظام Google Apps Script (انظر apps/google-apps-script/*.gs).
 *
 * الوضع الحالي في الكود قبل هذا التعديل:
 *  - لا يوجد أي SHEET_ID أو API_KEY معرّف في أي مكان في المشروع.
 *  - `sheetsApi.js` كان يقرأ رابط CSV "منشور للويب" (publish to web) عام واحد فقط،
 *    وهذا الرابط لا يستهدف تبويب "tree" بالاسم — بل يجلب التبويب الافتراضي/المنشور فقط،
 *    وقد لا يتطابق أبداً مع أعمدة tree الحقيقية (year/semester/subject/...).
 *  - `jsonApiService.js` / `useGlobalViews.js` / `globalStatsService.js` تستدعي رابط
 *    Google Apps Script (Web App /exec) — وهذا منطق خارجي (سيرفر Google) لا نراه من الكود،
 *    وهو غير مرتبط مباشرة بتبويبي "tree" أو "logs" بأي معرّف واضح.
 *
 * الحل الصحيح المطبَّق هنا:
 *  نقرأ كل تبويب (sheet tab) بالاسم مباشرة عبر واجهة Google الرسمية "gviz/tq" التي
 *  تدعم تحديد اسم التبويب صراحة (sheet=tree / sheet=logs) دون الحاجة لأي API key،
 *  بشرط أن يكون الشيت مُشاركاً بخيار "Anyone with the link – Viewer" (مشاهدة فقط).
 *
 *  رابط القراءة: 
 *  https://docs.google.com/spreadsheets/d/{GOOGLE_SHEET_ID}/gviz/tq?tqx=out:csv&sheet={اسم_التبويب}
 *
 * لتفعيل هذا الربط: 
 *  1) افتح جدول البيانات في المتصفح، انسخ المعرّف من الرابط:
 *       https://docs.google.com/spreadsheets/d/  <-- هذا هو المعرّف -->  /edit
 *  2) الصقه في GOOGLE_SHEET_ID أدناه.
 *  3) تأكد أن مشاركة الشيت مفعّلة كـ "Anyone with the link" بصلاحية "Viewer".
 *
 * (اختياري) إذا رغبت باستخدام Sheets API v4 الرسمي بدلاً من ذلك، يمكن تمرير
 * GOOGLE_SHEETS_API_KEY واستخدام fetchSheetTabViaApi() بدلاً من fetchSheetTabAsObjects().
 */

// يتم قراءة معرّف جدول البيانات ومفتاح API من متغيرات البيئة (apps/web/.env):
//   VITE_GOOGLE_SHEET_ID=<sheet id>
//   VITE_GOOGLE_API_KEY=<api key optional>
// وذلك حتى لا يحتاج الكود إلى تعديل مباشر عند تغيير الشيت.
const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};

export const GOOGLE_SHEET_ID = (env.VITE_GOOGLE_SHEET_ID || '').trim();

export const GOOGLE_SHEETS_API_KEY = (env.VITE_GOOGLE_API_KEY || env.VITE_GOOGLE_SHEETS_API_KEY || '').trim();

const isConfigured = () => Boolean(GOOGLE_SHEET_ID);

/**
 * تحويل نص CSV إلى مصفوفة كائنات باستخدام صف العناوين الأول.
 */
function parseCsvToRows(csvText) {
  // مُحلّل CSV يدعم الحقول المقتبسة التي تحتوي على فواصل أو أسطر جديدة داخلها
  // (يحدث كثيراً في تصدير gviz لأسماء الملفات التي تحتوي على فواصل عربية).
  const text = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  // آخر حقل/صف متبقٍ في المخزن المؤقت
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter(r => r.some(cell => String(cell).trim().length > 0));
}

function parseCsvToObjects(csvText) {
  const rows = parseCsvToRows(csvText);
  if (rows.length < 1) return [];

  const headers = rows[0].map(h => String(h).trim());
  const dataRows = rows.slice(1);

  return dataRows.map(values => {
    const obj = {};
    headers.forEach((h, idx) => {
      if (!h) return;
      const raw = values[idx] !== undefined ? values[idx] : '';
      obj[h] = String(raw).trim();
    });
    return obj;
  });
}

/**
 * gviz أحياناً يُرجع النص ملفوفاً بجافاسكريبت عندما تُستخدم صيغة out:json،
 * لكن مع out:csv يُرجَع CSV خام مباشرة، فلا حاجة لإزالة أي غلاف هنا.
 */
export async function fetchSheetTabAsObjects(sheetName) {
  if (!isConfigured()) {
    throw new Error(
      `GOOGLE_SHEET_ID غير معرّف في googleSheetsService.js. لا يمكن قراءة تبويب "${sheetName}" من Google Sheet ` +
      `حتى يتم ضبط المعرّف الصحيح لجدول البيانات.`
    );
  }

  const url = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `فشل جلب تبويب "${sheetName}" من Google Sheet (HTTP ${response.status}). ` +
      `تأكد من أن الشيت مُشارك بخيار "Anyone with the link - Viewer" وأن اسم التبويب صحيح.`
    );
  }

  const csvText = await response.text();
  return parseCsvToObjects(csvText);
}

/**
 * قراءة تبويب عبر Sheets API v4 الرسمي (يتطلب API key + الشيت عام للقراءة).
 */
export async function fetchSheetTabViaApi(sheetName) {
  if (!isConfigured() || !GOOGLE_SHEETS_API_KEY) {
    throw new Error('GOOGLE_SHEET_ID أو GOOGLE_SHEETS_API_KEY غير معرّفين في googleSheetsService.js.');
  }

  const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${encodeURIComponent(sheetName)}?key=${GOOGLE_SHEETS_API_KEY}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`فشل الطلب عبر Google Sheets API v4 لتبويب "${sheetName}" (HTTP ${response.status}).`);
  }

  const data = await response.json();
  const values = data.values || [];
  if (values.length < 1) return [];

  const [headers, ...rows] = values;
  return rows.map(row => headers.reduce((obj, h, idx) => {
    obj[h] = row[idx] !== undefined ? row[idx] : '';
    return obj;
  }, {}));
}

/** يقرأ تبويب "tree" (الملفات الدراسية) وفق أعمدة TREE_HEADERS في Config.gs */
export const fetchTreeSheet = () => fetchSheetTabAsObjects('tree');

/** يقرأ تبويب "logs" (سجلات المزامنة/البناء) وفق أعمدة LOG_HEADERS في Config.gs */
export const fetchLogsSheet = () => fetchSheetTabAsObjects('logs');

export const googleSheetsService = {
  isConfigured,
  fetchSheetTabAsObjects,
  fetchSheetTabViaApi,
  fetchTreeSheet,
  fetchLogsSheet,
  parseCsvToObjects,
};

export default googleSheetsService;
