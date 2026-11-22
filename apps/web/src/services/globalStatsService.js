const GLOBAL_STATS_KEY = 'jamid_global_stats';
const GAS_URL = 'https://script.google.com/macros/s/AKfycbwM2rGOnKWiSaNB6YKO2QM6aNzYcY9hguXFv1tQqSrlyhz2tXBnN5PNHV0PVbUwTNZ2/exec';

export const globalStatsService = {
  // Legacy local storage method (kept for fallback)
  getGlobalStats: () => {
    try {
      const data = localStorage.getItem(GLOBAL_STATS_KEY);
      return data ? JSON.parse(data) : { totalViews: 0 };
    } catch (error) {
      console.error('Error reading global stats:', error);
      return { totalViews: 0 };
    }
  },

  // Legacy local storage method (kept for fallback)
  incrementGlobalViewCount: () => {
    try {
      const stats = globalStatsService.getGlobalStats();
      stats.totalViews += 1;
      localStorage.setItem(GLOBAL_STATS_KEY, JSON.stringify(stats));
      return stats;
    } catch (error) {
      console.error('Error incrementing global stats:', error);
      return { totalViews: 0 };
    }
  },

  // New Google Apps Script method
  getGlobalViews: async () => {
    try {
      const response = await fetch(`${GAS_URL}?action=get`);
      const data = await response.json();
      return data.views || 0;
    } catch (error) {
      console.error('Error fetching global views from GAS:', error);
      return 0;
    }
  }
};