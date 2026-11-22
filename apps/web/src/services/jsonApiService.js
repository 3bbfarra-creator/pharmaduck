const CACHE_KEY = 'jamid_json_api_data';
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes
const API_URL = 'https://script.google.com/macros/s/AKfycbwM2rGOnKWiSaNB6YKO2QM6aNzYcY9hguXFv1tQqSrlyhz2tXBnN5PNHV0PVbUwTNZ2/exec';

export const jsonApiService = {
  fetchAllData: async (forceRefresh = false) => {
    try {
      if (!forceRefresh) {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < CACHE_TTL) {
            return data;
          }
        }
      }

      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch data from JSON API');
      
      const data = await response.json();
      
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        data,
        timestamp: Date.now()
      }));
      
      return data;
    } catch (error) {
      // a failed refresh keeps the saved copy, however old
      try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) return JSON.parse(cached).data;
      } catch (e) { /* storage may be blocked */ }
      console.error('Error fetching JSON API data:', error);
      throw error;
    }
  },

  getDataByFileId: async (fileId) => {
    try {
      const data = await jsonApiService.fetchAllData();
      const files = Array.isArray(data) ? data : (data.files || data.data || []);
      return files.find(f => f.fileId === fileId || f.id === fileId) || null;
    } catch (error) {
      console.error('Error getting data by file ID:', error);
      return null;
    }
  },

  refreshData: async () => {
    return await jsonApiService.fetchAllData(true);
  },

  classifyOrphanedFiles: async () => {
    try {
      const data = await jsonApiService.fetchAllData();
      const files = Array.isArray(data) ? data : (data.files || data.data || []);
      
      // Identify files that don't follow the strict hierarchical structure
      const orphans = files.filter(f => !f.year || !f.semester || !f.subject || !f.category);
      
      const classified = orphans.map(file => {
        const nameLower = (file.name || '').toLowerCase();
        const pathLower = (file.path || '').toLowerCase();
        const searchStr = `${nameLower} ${pathLower}`;
        
        let year = file.year;
        let semester = file.semester;
        let subject = file.subject;
        let category = file.category;

        // 1. Extract from path if available (e.g., "Year 1/Semester 1/Anatomy/Lectures")
        if (file.path) {
          const parts = file.path.split('/').map(p => p.trim());
          if (!year && parts[0]) year = parts[0];
          if (!semester && parts[1]) semester = parts[1];
          if (!subject && parts[2]) subject = parts[2];
          if (!category && parts[3]) category = parts[3];
        }

        // 2. Heuristic classification based on naming patterns if still missing
        if (!year) {
          if (searchStr.includes('year 1') || searchStr.includes('first')) year = 'Year 1';
          else if (searchStr.includes('year 2') || searchStr.includes('second')) year = 'Year 2';
          else if (searchStr.includes('year 3') || searchStr.includes('third')) year = 'Year 3';
          else if (searchStr.includes('year 4') || searchStr.includes('fourth')) year = 'Year 4';
          else if (searchStr.includes('year 5') || searchStr.includes('fifth')) year = 'Year 5';
          else year = 'Year 1'; // Default fallback
        }

        if (!semester) {
          if (searchStr.includes('sem 2') || searchStr.includes('second half')) semester = 'Semester 2';
          else semester = 'Semester 1';
        }

        if (!subject) {
          if (searchStr.includes('anatomy')) subject = 'Anatomy';
          else if (searchStr.includes('physiology')) subject = 'Physiology';
          else if (searchStr.includes('pathology')) subject = 'Pathology';
          else if (searchStr.includes('pharma')) subject = 'Pharmacology';
          else if (searchStr.includes('micro')) subject = 'Microbiology';
          else if (searchStr.includes('bio')) subject = 'Biochemistry';
          else subject = 'General';
        }

        if (!category) {
          if (searchStr.includes('lec') || searchStr.includes('lecture')) category = 'Lectures';
          else if (searchStr.includes('sum') || searchStr.includes('summary')) category = 'Summaries';
          else if (searchStr.includes('mcq') || searchStr.includes('quiz') || searchStr.includes('exam')) category = 'Questions';
          else if (searchStr.includes('prac') || searchStr.includes('lab')) category = 'Practical';
          else category = 'Others';
        }

        return {
          ...file,
          year,
          semester,
          subject,
          category,
          isOrphaned: true // Flag to identify reclassified files
        };
      });
      
      return classified;
    } catch (error) {
      console.warn('Failed to classify orphaned files:', error);
      return [];
    }
  }
};