// خدمة تصنيف وترتيب الملفات بشكل ديناميكي بناءً على أسماء محددة داخل اسم الملف.
// تُستخدم في جميع أنحاء الموقع (لوحة التحكم، صفحة الملفات، نتائج البحث...)
// لضمان ترتيب موحّد: سنة اولى → سنة ثانية → سنة ثالثة → سنة رابعة → سنة خامسة
// → متطلبات → باقي الملفات (أبجدياً).

// ترتيب الأولويات: كل مفتاح هو جزء (substring) يتم البحث عنه داخل اسم الملف
// بشكل غير حساس لحالة الأحرف. الأولوية الأقل رقماً تظهر أولاً.
const PRIORITY_KEYWORDS = [
  'سنة اولى',
  'سنة ثانية',
  'سنة ثالثة',
  'سنة رابعة',
  'سنة خامسة',
  'متطلبات'
];

/**
 * يحدد رقم الأولوية لملف بناءً على اسمه.
 * @param {string} name - اسم الملف.
 * @returns {number} رقم الأولوية (1 إلى PRIORITY_KEYWORDS.length، أو الأولوية الأخيرة + 1 لباقي الملفات).
 */
const getPriority = (name) => {
  const normalized = (name || '').toString().toLowerCase();
  // الترتيب معكوس: الملفات الأخرى أولاً (أولوية 1)، ثم متطلبات، ثم سنة خامسة ...
  // وصولاً إلى سنة اولى في النهاية.
  for (let i = 0; i < PRIORITY_KEYWORDS.length; i++) {
    if (normalized.includes(PRIORITY_KEYWORDS[i].toLowerCase())) {
      return PRIORITY_KEYWORDS.length - i + 1;
    }
  }
  return 1;
};

/**
 * يستخرج اسم الملف من مفاتيح شائعة مختلفة (name, fileName...).
 * @param {object} file
 * @returns {string}
 */
const getFileName = (file) => {
  if (!file) return '';
  return file.name || file.fileName || file.title || '';
};

/**
 * يصنّف ويرتّب مصفوفة من الملفات بناءً على الأولويات المحددة، ثم أبجدياً
 * ضمن نفس الأولوية. لا يُغيّر المصفوفة الأصلية.
 * @param {Array<object>} files
 * @returns {Array<object>} مصفوفة جديدة مرتّبة.
 */
export const classifyAndSortFiles = (files) => {
  if (!Array.isArray(files)) return [];

  return [...files].sort((a, b) => {
    const nameA = getFileName(a);
    const nameB = getFileName(b);

    const priorityA = getPriority(nameA);
    const priorityB = getPriority(nameB);

    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }

    return nameA.localeCompare(nameB, 'ar', { sensitivity: 'base', numeric: true });
  });
};

export const fileClassificationService = {
  classifyAndSortFiles,
  getPriority,
  getFileName
};

export default fileClassificationService;
