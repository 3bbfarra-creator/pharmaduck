/**
 * Utility to fetch, compress (conceptually via base64 caching), and cache GIFs in localStorage.
 * Falls back to the original URL if fetching fails or localStorage quota is exceeded.
 */
export const getOptimizedGif = async (url) => {
  if (!url) return null;
  
  const cacheKey = `gif_cache_${btoa(url).substring(0, 20)}`;
  
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const { data, expiry } = JSON.parse(cached);
      if (Date.now() < expiry) {
        return data;
      }
      localStorage.removeItem(cacheKey);
    }
  } catch (e) {
    // Ignore parse errors
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response was not ok');
    
    const blob = await response.blob();
    
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result;
        try {
          // Store with 7 days expiration
          localStorage.setItem(cacheKey, JSON.stringify({
            data: base64data,
            expiry: Date.now() + 7 * 24 * 60 * 60 * 1000
          }));
        } catch (e) {
          console.warn('LocalStorage quota exceeded, skipping cache for GIF');
          // If quota exceeded, we might want to clear old caches, but for now just skip caching
        }
        resolve(base64data);
      };
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Failed to fetch and cache GIF:', error);
    return url; // Fallback to original URL
  }
};