import { useState, useEffect, useCallback } from 'react';

const GAS_URL = 'https://script.google.com/macros/s/AKfycbwM2rGOnKWiSaNB6YKO2QM6aNzYcY9hguXFv1tQqSrlyhz2tXBnN5PNHV0PVbUwTNZ2/exec';

export const useGlobalViews = () => {
  const [globalViews, setGlobalViews] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchViews = useCallback(async () => {
    try {
      const response = await fetch(`${GAS_URL}?action=get`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      if (data && typeof data.views === 'number') {
        setGlobalViews(data.views);
      }
    } catch (error) {
      console.error('Failed to fetch global views:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch initial count and set up polling
  useEffect(() => {
    fetchViews();
    
    const intervalId = setInterval(() => {
      fetchViews();
    }, 10000); // 10 seconds

    return () => clearInterval(intervalId);
  }, [fetchViews]);

  // Increment function
  const incrementViews = useCallback(async () => {
    // Optimistic UI update
    setGlobalViews((prev) => prev + 1);
    
    try {
      const response = await fetch(`${GAS_URL}?action=inc`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      if (data && typeof data.views === 'number') {
        setGlobalViews(data.views);
      }
    } catch (error) {
      // Revert optimistic update on failure
      setGlobalViews((prev) => prev - 1);
      console.error('Failed to increment global views:', error);
    }
  }, []);

  return { globalViews, incrementViews, isLoading };
};