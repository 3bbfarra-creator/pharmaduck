import { useState, useEffect, useCallback } from 'react';
import pb from '@/lib/pocketbaseClient';
import { useUserProgress } from './useUserProgress';
import { inventoryService } from '@/services/inventoryService';

const defaultStats = {
  total_files_viewed: 0,
  most_viewed_section: 'لا يوجد',
  most_active_class: 'لا يوجد',
  viewing_history: []
};

export const useLocalStats = () => {
  const [stats, setStats] = useState(defaultStats);
  const [browsingStats, setBrowsingStats] = useState(0);
  const [foldersOpened, setFoldersOpened] = useState(0);

  const { progress, updateProgress, fetchProgress, isInitialized } = useUserProgress();

  const getUserId = useCallback(() => {
    return pb.authStore.model?.id || 'guest';
  }, []);

  const getStatsKey = useCallback(() => {
    return `userFiles_${getUserId()}`;
  }, [getUserId]);

  const calculateStats = useCallback((history) => {
    if (!history || history.length === 0) {
      return defaultStats;
    }

    const sectionCounts = {};
    const classCounts = {};

    history.forEach(item => {
      const section = item.category || item.section || 'عام';
      const semester = item.semester || item.class || 'عام';
      
      if (section !== 'عام') {
        sectionCounts[section] = (sectionCounts[section] || 0) + 1;
      }
      if (semester !== 'عام') {
        classCounts[semester] = (classCounts[semester] || 0) + 1;
      }
    });

    const getMostFrequent = (counts) => {
      let max = 0;
      let mostFrequent = 'لا يوجد';
      for (const [key, value] of Object.entries(counts)) {
        if (value > max) {
          max = value;
          mostFrequent = key;
        }
      }
      return mostFrequent;
    };

    return {
      total_files_viewed: history.length,
      most_viewed_section: getMostFrequent(sectionCounts),
      most_active_class: getMostFrequent(classCounts),
      viewing_history: history
    };
  }, []);

  const getStats = useCallback(() => {
    try {
      const data = localStorage.getItem(getStatsKey());
      if (!data) return defaultStats;
      const history = JSON.parse(data);
      return calculateStats(history);
    } catch (e) {
      console.error('Failed to read local stats', e);
      return defaultStats;
    }
  }, [getStatsKey, calculateStats]);

  const saveHistory = useCallback((history) => {
    try {
      localStorage.setItem(getStatsKey(), JSON.stringify(history));
      setStats(calculateStats(history));
    } catch (e) {
      console.error('Failed to save local stats', e);
    }
  }, [getStatsKey, calculateStats]);

  // Sync local storage with PocketBase progress once initialized
  useEffect(() => {
    if (isInitialized) {
      const localBrowsing = parseInt(localStorage.getItem('browsing_stats') || '0', 10);
      const localFolders = parseInt(localStorage.getItem('folders_opened') || '0', 10);

      const finalBrowsing = Math.max(progress.total_views || 0, localBrowsing);
      const finalFolders = Math.max(progress.folders_opened || 0, localFolders);

      setBrowsingStats(finalBrowsing);
      setFoldersOpened(finalFolders);

      localStorage.setItem('browsing_stats', finalBrowsing.toString());
      localStorage.setItem('folders_opened', finalFolders.toString());

      // If local was higher, sync up to DB
      if (finalBrowsing > (progress.total_views || 0) || finalFolders > (progress.folders_opened || 0)) {
        updateProgress({ total_views: finalBrowsing, folders_opened: finalFolders });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitialized]);

  const incrementBrowsingStats = useCallback(() => {
    setBrowsingStats(prev => {
      const nextValue = prev + 1;
      localStorage.setItem('browsing_stats', nextValue.toString());
      updateProgress({ total_views: nextValue });
      return nextValue;
    });
    inventoryService.trackAction('dashboard_views', 1);
  }, [updateProgress]);

  const incrementFoldersOpened = useCallback(() => {
    setFoldersOpened(prev => {
      const nextValue = prev + 1;
      localStorage.setItem('folders_opened', nextValue.toString());
      updateProgress({ folders_opened: nextValue });
      return nextValue;
    });
  }, [updateProgress]);

  const trackFileView = useCallback((fileData) => {
    const currentKey = getStatsKey();
    const data = localStorage.getItem(currentKey);
    let history = data ? JSON.parse(data) : [];
    
    // Remove if exists to put at top
    history = history.filter(f => (f.fileId || f.id) !== (fileData.fileId || fileData.id));
    
    const newFile = {
      ...fileData,
      timestamp: new Date().toISOString()
    };
    
    history.unshift(newFile);
    
    // Keep only last 50
    if (history.length > 50) history = history.slice(0, 50);
    
    saveHistory(history);
    incrementBrowsingStats(); // Increment total interactions count for any file view
  }, [getStatsKey, saveHistory, incrementBrowsingStats]);

  const removeFile = useCallback((fileId) => {
    const currentKey = getStatsKey();
    const data = localStorage.getItem(currentKey);
    if (!data) return;
    let history = JSON.parse(data);
    history = history.filter(f => (f.fileId || f.id) !== fileId);
    saveHistory(history);
  }, [getStatsKey, saveHistory]);

  const clearHistory = useCallback(() => {
    saveHistory([]);
  }, [saveHistory]);

  useEffect(() => {
    setStats(getStats());
  }, [getStats]);

  return { 
    stats, 
    getStats, 
    trackFileView, 
    removeFile, 
    clearHistory,
    browsingStats,
    incrementBrowsingStats,
    foldersOpened,
    incrementFoldersOpened,
    fetchGlobalStats: fetchProgress
  };
};