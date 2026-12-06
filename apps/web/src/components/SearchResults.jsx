import React, { useState, useMemo, useRef, useLayoutEffect, useEffect } from 'react';
import { Search, X, MapPin } from 'lucide-react';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { useLanguage } from '@/hooks/useLanguage';
import FileCard from './FileCard';
import { searchFiles } from '@/lib/search';

const SearchResults = ({ data = [], onClear, onFileAction, onNavigateToLocation }) => {
  const [query, setQuery] = useState('');
  const { t, language } = useLanguage();
  const listRef = useRef(null);
  const boxRef = useRef(null);
  const [maxH, setMaxH] = useState(null);

  // smart search (src/lib/search.js): any word order, Arabic spellings, nicknames and small typos
  const { results, total } = useMemo(() => searchFiles(data, query, 50), [query, data]);
  const pathOf = (f) => [f.subject, f.category, f.year].map((x) => (typeof x === 'string' ? x.trim() : '')).filter(Boolean).join(' · ');

  // the list is as tall as two results; the rest scroll inside it
  useLayoutEffect(() => {
    const fit = () => {
      const el = listRef.current; if (!el) return;
      const kids = el.children; if (!kids.length) return;
      const cs = getComputedStyle(el), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), gap = parseFloat(cs.rowGap) || 0;
      const h = kids[0].offsetHeight + (kids[1] ? gap + kids[1].offsetHeight : 0) + pad + 2;
      setMaxH(Math.ceil(h));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [results]);

  // «بحث بيتوهّج» (2026-12-06): the box's edge fills with green as the query grows (--sp, 8 letters = full), and the
  // box gives one gentle shake when a search starts finding nothing (not on every key; never under reduce motion)
  const fill = Math.min(query.trim().length / 8, 1);
  const none = query.trim().length >= 2 && results.length === 0;
  useEffect(() => {
    if (!none) return undefined;
    const tm = setTimeout(() => {
      const el = boxRef.current;
      if (!el || !el.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      el.animate([{ transform: 'none' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }],
        { duration: 420, easing: 'cubic-bezier(.36,.07,.19,.97)' });
    }, 450);
    return () => clearTimeout(tm);
  }, [none]);

  // one box (redesign 2026-11-18): the search field on top and the results growing out of it underneath
  return (
    <div ref={boxRef} className={`pd-sbox${query.trim() ? ' open' : ''}`} style={{ '--sp': fill }}>
      <label className="pd-sbox-row">
        <Search size={20} aria-hidden="true" />
        <input
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          aria-label={t('common.search')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('common.search')}
        />
        {query && (
          <button
            type="button"
            className="pd-sbox-x"
            aria-label={language === 'en' ? 'Clear' : 'مسح'}
            onClick={() => { setQuery(''); if (onClear) onClear(); }}
          >
            <X size={18} />
          </button>
        )}
      </label>

      <AnimatePresence>
        {query.trim() && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="pd-results"
          >
            {results.length > 0 && (
              <p className="pd-rcount">{language === 'en'
                ? `${total} result${total === 1 ? '' : 's'}${total > results.length ? ` · showing the best ${results.length}` : ''}`
                : `${total.toLocaleString('en')} نتيجة${total > results.length ? ` · نعرض أفضل ${results.length}` : ''}`}</p>
            )}
            {results.length > 0 ? (
              <div ref={listRef} className="pd-results-list" style={maxH ? { maxHeight: maxH } : undefined}>
                {results.map((file, idx) => (
                  <div key={file.id || idx} className="pd-ritem">
                    <div className="pd-ritem-main">
                      {pathOf(file) && <p className="pd-rpath">{pathOf(file)}</p>}
                      <FileCard file={file} viewMode="list" onPreview={() => onFileAction(file)} />
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateToLocation(file)}
                      className="pd-ritem-pin"
                      title={t('common.showLocation')}
                      aria-label={t('common.showLocation')}
                    >
                      <MapPin size={19} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pd-rnone">
                {t('common.noResults')} "{query}"
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchResults;