import { useState, useEffect, useCallback } from 'react';
import pb from '@/lib/pocketbaseClient.js';
import { inventoryService } from '@/services/inventoryService.js';

export const useUserProgress = () => {
  const [recordId, setRecordId] = useState(null);
  const [progress, setProgress] = useState({ total_views: 0, folders_opened: 0 });
  const [isInitialized, setIsInitialized] = useState(false);

  const fetchProgress = useCallback(async () => {
    try {
      const records = await pb.collection('global_views').getFullList({ $autoCancel: false });
      
      if (records.length > 0) {
        const record = records[0];
        setRecordId(record.id);
        setProgress({
          total_views: record.total_views || 0,
          folders_opened: record.folders_opened || 0
        });
        setIsInitialized(true);
        return record;
      } else if (pb.authStore.isValid) {
        const newRecord = await pb.collection('global_views').create({
          total_views: parseInt(localStorage.getItem('browsing_stats') || '0', 10),
          folders_opened: parseInt(localStorage.getItem('folders_opened') || '0', 10)
        }, { $autoCancel: false });
        
        setRecordId(newRecord.id);
        setProgress({
          total_views: newRecord.total_views,
          folders_opened: newRecord.folders_opened
        });
        setIsInitialized(true);
        return newRecord;
      }
    } catch (error) {
      console.error('Failed to fetch user progress', error);
    }
    
    setIsInitialized(true);
    return null;
  }, []);

  const updateProgress = useCallback(async (updates) => {
    setProgress(prev => ({ ...prev, ...updates }));
    
    if (recordId && pb.authStore.isValid) {
      try {
        // Fetch latest to ensure we don't overwrite with stale data
        const record = await pb.collection('global_views').getOne(recordId, { $autoCancel: false });
        await pb.collection('global_views').update(recordId, {
          total_views: updates.total_views !== undefined ? updates.total_views : record.total_views,
          folders_opened: updates.folders_opened !== undefined ? updates.folders_opened : record.folders_opened
        }, { $autoCancel: false });
      } catch (error) {
        console.error('Failed to update user progress', error);
      }
    }
  }, [recordId]);

  const resetProgress = useCallback(async () => {
    // 1. Clear all inventory items
    localStorage.removeItem('ownedTexts');
    localStorage.removeItem('wornText');
    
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

    // 5. Update PocketBase in a single operation
    if (recordId && pb.authStore.isValid) {
      try {
        await pb.collection('global_views').update(recordId, {
          total_views: 0,
          folders_opened: 0,
          inventory_state: {},
          achievements_state: [],
          activated_codes: []
        }, { $autoCancel: false });
      } catch (error) {
        // Catch gracefully in case the fields haven't been successfully added via migration yet
        console.warn('Failed to sync progress reset to PocketBase. Fields might be missing.', error);
      }
    }
  }, [recordId]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  return { progress, updateProgress, fetchProgress, isInitialized, resetProgress };
};