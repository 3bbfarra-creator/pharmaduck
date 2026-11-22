import { googleSheetsService } from './googleSheetsService';

const CACHE_KEY = 'jamid_sync_logs_data';
const CACHE_TTL = 2 * 60 * 1000; // 2 minutes

export const logsApi = {
  getCachedLogs: () => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return null;
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp > CACHE_TTL) {
        localStorage.removeItem(CACHE_KEY);
        return null;
      }
      return data;
    } catch (e) {
      return null;
    }
  },

  setCachedLogs: (data) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
    } catch (e) {
      console.error('Failed to cache logs data', e);
    }
  },

  /**
   * يقرأ تبويب "logs" من Google Sheet (timestamp, operation, status, details, error_message)
   * ويُرجّع أحدث السجلات أولاً.
   */
  fetchLogs: async (forceRefresh = false) => {
    if (!googleSheetsService.isConfigured()) {
      throw new Error(
        'VITE_GOOGLE_SHEET_ID غير مضبوط في apps/web/.env — ' +
        'لا يمكن قراءة تبويب "logs" حتى يتم ضبط معرّف جدول البيانات الصحيح.'
      );
    }

    if (!forceRefresh) {
      const cached = logsApi.getCachedLogs();
      if (cached) return cached;
    }

    const rows = await googleSheetsService.fetchLogsSheet();
    const sorted = [...rows].reverse(); // أحدث سجل أولاً (يُفترض أن السجلات تُضاف بالترتيب الزمني)
    logsApi.setCachedLogs(sorted);
    return sorted;
  }
};

export default logsApi;
