/**
 * Tutorial GIFs (2026-11-29): returned as plain URLs; the browser's own cache keeps them.
 * They used to be copied into localStorage as base64 (several MB). That filled the site's storage so the
 * pharmacist game could no longer save new texts: after «ابدأ من جديد» the count went up to 95 and fell back to 94,
 * because each new text was shown but never saved. The cache key was also the same for every GIF
 * (the first 20 characters of btoa(url) are the shared CDN prefix), so a tutorial could show the wrong GIF.
 * clearGifCache() removes what the old version left behind.
 */
export const clearGifCache = () => {
  try {
    const old = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('gif_cache_')) old.push(k);
    }
    old.forEach((k) => localStorage.removeItem(k));
    return old.length;
  } catch (e) {
    return 0;
  }
};

export const getOptimizedGif = async (url) => {
  clearGifCache();
  return url || null;
};
