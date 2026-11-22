import { useState, useEffect, useCallback } from 'react';
import { inventoryService } from '@/services/inventoryService';

export const useChickState = () => {
  const [showChick, setShowChick] = useState(() => {
    try {
      const saved = localStorage.getItem('showChick');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('showChick', JSON.stringify(showChick));
      window.dispatchEvent(new CustomEvent('chickStateChanged', { detail: showChick }));
    } catch (e) {
      console.error('Failed to save chick state', e);
    }
  }, [showChick]);

  useEffect(() => {
    const handleCustomEvent = (e) => {
      if (e.detail !== showChick) {
        setShowChick(e.detail);
      }
    };
    
    const handleStorageChange = (e) => {
      if (e.key === 'showChick') {
        try {
          setShowChick(JSON.parse(e.newValue));
        } catch {}
      }
    };

    window.addEventListener('chickStateChanged', handleCustomEvent);
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('chickStateChanged', handleCustomEvent);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [showChick]);

  const trackAction = useCallback((actionType, amount = 1) => {
    inventoryService.trackAction(actionType, amount);
  }, []);

  return [showChick, setShowChick, trackAction];
};