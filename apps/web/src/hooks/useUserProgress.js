import { useState, useEffect, useCallback } from 'react';
import { inventoryService } from '@/services/inventoryService.js';

export const useUserProgress = () => {
  const [progress, setProgress] = useState({ total_views: 0, folders_opened: 0 });
  const [isInitialized, setIsInitialized] = useState(false);

  // Counters live on the device only (localStorage).
  const fetchProgress = useCallback(async () => {
    const local = {
      total_views: parseInt(localStorage.getItem('browsing_stats') || '0', 10) || 0,
      folders_opened: parseInt(localStorage.getItem('folders_opened') || '0', 10) || 0
    };
    setProgress(local);
    setIsInitialized(true);
    return local;
  }, []);

  const updateProgress = useCallback(async (updates) => {
    setProgress(prev => ({ ...prev, ...updates }));
  }, []);

  const resetProgress = useCallback(async () => {
    // 1. Clear all inventory items
    localStorage.removeItem('ownedTexts');
    localStorage.removeItem('wornText');
    window.dispatchEvent(new Event('pd:worn'));
    
    // 2. Clear all achievements
    localStorage.removeItem('unlocked_achievements');
    localStorage.removeItem('achievement_stats');
    localStorage.removeItem('totalClicks');

    // 3. Clear activated codes
    if (inventoryService && inventoryService.resetActivatedCodes) {
      inventoryService.resetActivatedCodes();
    }

    // 4. Reset all progress counters to 0 locally
    localStorage.setItem('browsing_stats', '0');
    localStorage.setItem('folders_opened', '0');
    setProgress({ total_views: 0, folders_opened: 0 });

  }, []);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  return { progress, updateProgress, fetchProgress, isInitialized, resetProgress };
};