import { useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient.js';

let cache = {};
let isInitialized = false;
let initPromise = null;
const listeners = new Set();

const notify = () => listeners.forEach(l => l());

export const fetchAllContent = async () => {
  if (initPromise) return initPromise;
  
  initPromise = (async () => {
    try {
      const records = await pb.collection('content_strings').getFullList({ $autoCancel: false });
      records.forEach(r => { cache[r.key] = r; });
      isInitialized = true;
      notify();
    } catch (e) {
      console.error('Error fetching content strings', e);
      // Fail gracefully, allow defaults to show
    }
  })();
  
  return initPromise;
};

export const updateContentCache = (key, data) => {
  if (!key || !data) return;
  cache[key] = { ...(cache[key] || {}), ...data };
  notify();
};

export const createContentRecord = async (key, text, page = 'general', category = 'general') => {
  try {
    const record = await pb.collection('content_strings').create({
      key,
      text,
      page,
      category
    }, { $autoCancel: false });
    
    updateContentCache(key, record);
    return record;
  } catch (err) {
    console.error(`Failed to create content record for key: ${key}`, err);
    // Use fallback object structure so UI can render without crashing
    const fallbackRecord = { key, text, page, category, id: null };
    updateContentCache(key, fallbackRecord);
    throw err;
  }
};

export const useContent = (key, defaultText = '') => {
  const [content, setContent] = useState(cache[key]);
  const [isLoading, setIsLoading] = useState(!isInitialized);

  useEffect(() => {
    if (!isInitialized) {
      fetchAllContent().then(() => {
        setContent(cache[key]);
        setIsLoading(false);
      });
    } else {
      setContent(cache[key]);
      setIsLoading(false);
    }

    const handleUpdate = () => {
      setContent(cache[key]);
    };
    
    listeners.add(handleUpdate);
    return () => listeners.delete(handleUpdate);
  }, [key]);

  return {
    text: content?.text ?? defaultText,
    id: content?.id,
    isLoading,
    error: null
  };
};

// Initialize early
fetchAllContent();