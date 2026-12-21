import { jsonApiService } from './jsonApiService';
import { googleSheetsService } from './googleSheetsService';

const CACHE_KEY = 'jamid_summaries_data';
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

const EMOJI_MAP = {
  'Year 1': '📚',
  'Year 2': '📖',
  'Year 3': '📝',
  'Year 4': '🎓',
  'Year 5': '🏆',
  'Requirements': '⚠️'
};

// المُحلّل القديم كان يقسّم النص سطراً بسطر فقط، وهذا يفشل مع أي خلية تحتوي
// على سطر جديد داخل نص مقتبس. نستخدم الآن المُحلّل الموحّد والمتين الموجود
// في googleSheetsService (يدعم الاقتباس متعدد الأسطر بشكل صحيح).
function parseCSV(csvText) {
  return googleSheetsService.parseCsvToObjects(csvText);
}

// اسم افتراضي يُستخدم عندما يكون عمود ما (semester/subject/category) فارغاً في
// صف من صفوف "tree" حتى لا يُفقد الملف بالكامل من العرض (كان هذا سبب ظهور
// المجلدات الرئيسية فقط بدون الملفات الداخلية سابقاً).
const FALLBACK_LABEL = 'عام';

/* (2026-12-21, owner: «حاول تخفيهم») DuckText.gs makes a temporary Google Doc copy named «duck-tmp-…» next to
   each file it reads and trashes it after; when a run stops first, the copy got into the "tree" tab and showed in
   the library as a new file. Those copies are never library files, so they are skipped wherever the list is read,
   the saved copy on the device included. */
const isTempCopy = (name) => /^duck-tmp-/i.test(String(name || '').trim());
function dropTempCopies(data) {
  if (!data || !Array.isArray(data.hierarchy)) return data;
  const flat = Array.isArray(data.flat) ? data.flat.filter((f) => !(f && isTempCopy(f.name))) : data.flat;
  const hierarchy = data.hierarchy.map((y) => ({
    ...y,
    semesters: (y.semesters || []).map((sm) => ({
      ...sm,
      subjects: (sm.subjects || []).map((sub) => ({
        ...sub,
        categories: (sub.categories || []).map((c) => ({ ...c, files: (c.files || []).filter((f) => !(f && isTempCopy(f.name))) })),
      })),
    })),
  }));
  return { ...data, hierarchy, flat };
}

function organizeDataByHierarchy(flatData) {
  const hierarchy = {};

  flatData.forEach(item => {
    if (!item) return;
    const trim = (v) => (typeof v === 'string' ? v.trim() : v);

    const year = trim(item.year);
    const semester = trim(item.semester) || FALLBACK_LABEL;
    const subject = trim(item.subject) || FALLBACK_LABEL;
    const category = trim(item.category) || FALLBACK_LABEL;
    const name = trim(item.name);
    const itemType = trim(item.itemType);
    const fileId = trim(item.fileId);
    const webViewLink = trim(item.webViewLink);
    const downloadLink = trim(item.downloadLink);
    const path = trim(item.path);
    const isOrphaned = item.isOrphaned;

    // فقط السنة (year) إلزامية لبناء أي مستوى؛ باقي المستويات تُعوَّض بقيمة
    // افتراضية بدلاً من تجاهل الصف بالكامل.
    if (!year) return;

    if (!hierarchy[year]) {
      hierarchy[year] = { id: year, name: year, emoji: EMOJI_MAP[year] || '📚', semesters: {} };
    }

    if (!hierarchy[year].semesters[semester]) {
      hierarchy[year].semesters[semester] = { id: semester, name: semester, subjects: {} };
    }

    if (!hierarchy[year].semesters[semester].subjects[subject]) {
      hierarchy[year].semesters[semester].subjects[subject] = { id: subject, name: subject, categories: {} };
    }

    if (!hierarchy[year].semesters[semester].subjects[subject].categories[category]) {
      hierarchy[year].semesters[semester].subjects[subject].categories[category] = { id: category, name: category, files: [] };
    }

    if (name && !isTempCopy(name)) {
      hierarchy[year].semesters[semester].subjects[subject].categories[category].files.push({
        id: fileId || Math.random().toString(36).substr(2, 9),
        name,
        itemType,
        webViewLink,
        downloadLink,
        path: path || `${year}/${semester}/${subject}/${category}`,
        isOrphaned: !!isOrphaned
      });
    }
  });

  // Convert objects to arrays for easier mapping in components
  return Object.values(hierarchy).map(y => ({
    ...y,
    semesters: Object.values(y.semesters).map(s => ({
      ...s,
      subjects: Object.values(s.subjects).map(sub => ({
        ...sub,
        categories: Object.values(sub.categories)
      }))
    }))
  }));
}

/* Saved copy first (approved 2026-11-17): the file list is shown at once from the saved copy, however old,
   and refreshed quietly in the background when it is older than CACHE_TTL. A failed refresh never deletes
   the saved copy, so a weak connection no longer turns into an error screen. When a background refresh
   brings a new list, 'pd:data-updated' is fired with it. */
let refreshing = null;

/* Shrink guard (2026-11-29): the Drive indexer empties the "tree" tab and refills it in batches, so for a while
   the sheet holds only part of the files. A list much smaller than the saved copy does not replace it; it is
   accepted only if it is still that small SHRINK_WAIT later (files really removed). */
const SHRINK_KEY = 'jamid_summaries_shrink';
const SHRINK_SHARE = 0.6, SHRINK_WAIT = 6 * 60 * 60 * 1000;
const fileCount = (data) => (data && Array.isArray(data.flat) ? data.flat.filter((x) => x && x.name).length : 0);
function acceptNewList(result) {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { /* unreadable copy */ }
  const before = fileCount(saved && saved.data), after = fileCount(result);
  if (!before || after >= before * SHRINK_SHARE) { try { localStorage.removeItem(SHRINK_KEY); } catch (e) { /* ignore */ } return true; }
  let first = 0;
  try { first = +localStorage.getItem(SHRINK_KEY) || 0; if (!first) localStorage.setItem(SHRINK_KEY, String(Date.now())); } catch (e) { /* ignore */ }
  if (first && Date.now() - first > SHRINK_WAIT) { try { localStorage.removeItem(SHRINK_KEY); } catch (e) { /* ignore */ } return true; }
  console.warn(`[sheetsApi] new list has ${after} files, saved copy ${before}: keeping the saved copy (sheet probably being rebuilt)`);
  return false;
}

// The Apps Script list of loose files is slow (a cold Apps Script call takes seconds) and adds almost nothing now
// that the tree is read correctly, so it loads alongside the sheet, and once the sheet is in it gets at most
// ORPHANS_EXTRA more before the list is shown without it (2026-11-29; before, the list waited for it every time).
const ORPHANS_EXTRA = 800;

async function loadFromNetwork() {
  let flatData;
  const orphansP = jsonApiService.classifyOrphanedFiles().catch((e) => { console.warn('Could not load loose files:', e); return []; });

  if (googleSheetsService.isConfigured()) {
    // الطريقة الصحيحة: قراءة تبويب "tree" بالاسم مباشرة من جدول البيانات
    // (يطابق أعمدة TREE_HEADERS في apps/google-apps-script/Config.gs).
    flatData = await googleSheetsService.fetchTreeSheet();
  } else {
    // احتياطي (Legacy): رابط CSV منشور للويب عام لا يستهدف تبويب "tree" بالاسم.
    console.warn(
      '[sheetsApi] VITE_GOOGLE_SHEET_ID غير مضبوط في apps/web/.env — ' +
      'يتم استخدام رابط CSV احتياطي قديم لا يضمن قراءة تبويب "tree" بدقة ولا يحتوي على الملفات الداخلية.'
    );
    const url = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQ2YAKewLGvm3Siaav7hl4DNHo0TVygLM3zid7ki5Kx0XlmULGmHVtKqxX7VDro9mnl0sTKjQd67JMK/pub?output=csv';
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch data from Google Sheets');
    const csvText = await response.text();
    flatData = parseCSV(csvText);
  }

  // (2026-11-29) an empty sheet means it is being rebuilt (buildFullDatabase clears the "tree" tab first).
  // Before, the few "orphan" files from the JSON API were then shown alone as the whole site (Year 1, 5 files).
  if (!Array.isArray(flatData) || !flatData.some((r) => r && String(r.year || '').trim())) throw new Error('Sheet is empty');

  // Integrate orphaned files classification
  try {
    const orphanedFiles = await Promise.race([orphansP, new Promise((resolve) => setTimeout(() => resolve([]), ORPHANS_EXTRA))]);
    if (orphanedFiles && orphanedFiles.length > 0) {
      // (2026-11-29) only files the tree doesn't already have, and only into a year the tree has: files with no
      // year of their own were all put under a made-up "Year 1" that showed as a second, almost empty Year 1.
      const years = new Set(flatData.map((r) => String(r.year || '').trim()).filter(Boolean));
      const ids = new Set(flatData.map((r) => String(r.fileId || '').trim()).filter(Boolean));
      const extra = orphanedFiles.filter((f) => years.has(String(f.year || '').trim()) && !ids.has(String(f.fileId || f.id || '').trim()));
      flatData = [...flatData, ...extra];
    }
  } catch (orphanError) {
    console.warn('Could not merge orphaned files during fetch:', orphanError);
  }

  if (!Array.isArray(flatData) || !flatData.length) throw new Error('Empty file list');
  flatData = flatData.filter((r) => !(r && isTempCopy(r.name)));
  const organizedData = organizeDataByHierarchy(flatData);
  return { hierarchy: organizedData, flat: flatData };
}

export const sheetsApi = {
  // the saved copy, however old: { data, fresh } or null
  readCache: () => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return null;
      const { data, timestamp } = JSON.parse(cached);
      if (!data || !Array.isArray(data.hierarchy) || !data.hierarchy.length) return null;
      // (2026-11-29) copies saved before f09a011 can hold a made-up year made only of loose files (the empty
      // "Year 1"): drop it from what is shown and refresh now instead of waiting for the copy to age.
      const phantom = (y) => {
        const files = (y.semesters || []).flatMap((s) => (s.subjects || []).flatMap((sub) => (sub.categories || []).flatMap((c) => c.files || [])));
        return files.length > 0 && files.every((f) => f && f.isOrphaned);
      };
      if (data.hierarchy.length > 1 && data.hierarchy.some(phantom)) {
        const clean = { ...data, hierarchy: data.hierarchy.filter((y) => !phantom(y)), flat: (data.flat || []).filter((f) => !(f && f.isOrphaned)) };
        if (clean.hierarchy.length) return { data: dropTempCopies(clean), fresh: false };
      }
      return { data: dropTempCopies(data), fresh: Date.now() - timestamp <= CACHE_TTL };
    } catch (e) {
      return null;
    }
  },

  getCachedData: () => {
    const c = sheetsApi.readCache();
    return c ? c.data : null;
  },

  // (2026-11-29) a phone whose storage was full (old tutorial-GIF cache) could save a tiny list but not the full one,
  // so it kept opening on an old, wrong copy. Now a failed save drops the old copy (freeing its space) and tries once
  // more; if it still can't save, there is no stale copy left to show and the next visit loads fresh.
  setCachedData: (data) => {
    const json = JSON.stringify({ data, timestamp: Date.now() });
    try { localStorage.setItem(CACHE_KEY, json); return; } catch (e) { /* storage full */ }
    try { localStorage.removeItem(CACHE_KEY); localStorage.setItem(CACHE_KEY, json); } catch (e) {
      console.error('Failed to cache data', e);
    }
  },

  // one network load at a time; the saved copy is replaced only by a good result
  refresh: () => {
    if (!refreshing) {
      refreshing = loadFromNetwork()
        .then((result) => {
          if (!acceptNewList(result)) throw new Error('New list much smaller than the saved copy');
          sheetsApi.setCachedData(result);
          return result;
        })
        .finally(() => { refreshing = null; });
    }
    return refreshing;
  },

  // force: skip the saved copy (the Refresh button). Throws only when there is nothing to show.
  fetchSheetsData: async ({ force = false } = {}) => {
    const cached = sheetsApi.readCache();
    if (cached && !force) {
      if (!cached.fresh) {
        sheetsApi.refresh()
          .then((result) => window.dispatchEvent(new CustomEvent('pd:data-updated', { detail: result })))
          .catch((e) => console.warn('[sheetsApi] background refresh failed, keeping the saved copy', e));
      }
      return cached.data;
    }
    try {
      return await sheetsApi.refresh();
    } catch (error) {
      console.error('Error fetching sheets data:', error);
      throw error;
    }
  }
};
