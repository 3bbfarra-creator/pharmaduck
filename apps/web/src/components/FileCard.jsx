import React, { useMemo, useRef, useState, useEffect } from 'react';
import { isNewFile, useNewFiles } from '@/lib/newFiles';
import { useBackClose } from '@/lib/backClose';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { Eye, Link as LinkIcon, Star } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PDFViewer from './PDFViewer';
import { getFileIcon, downloadFile } from '@/utils/fileActions';
import { getCustomIcon } from '@/utils/iconMatcher';
import { useLocalStats } from '@/hooks/useLocalStats';
import { useLanguage } from '@/hooks/useLanguage';
import { play, sparks } from '@/lib/anim';

const renderTextWithParens = (text) => {
  if (!text) return null;
  return text.split(/(\(.*?\))/g).map((part, i) => {
    if (part.startsWith('(') && part.endsWith(')')) {
      return <span key={i} className="text-xs opacity-60 font-medium mx-1">{part}</span>;
    }
    return part;
  });
};

/* ---------- Favorites (المفضلة): files starred on this device ---------- */
const FAV_KEY = 'pdx_favs';
const favKey = (f) => { if (!f) return ''; const link = f.webViewLink || f.downloadLink || ''; return link || f.name ? `${link}|${f.name || ''}` : (f.id || ''); };
export const readFavs = () => { try { const v = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const writeFavs = (list) => {
  try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch { /* storage may be blocked */ }
  window.dispatchEvent(new CustomEvent('pd:favs-changed', { detail: list }));
};
export const useFavorites = () => {
  const [favs, setFavs] = useState(readFavs);
  useEffect(() => {
    const sync = () => setFavs(readFavs());
    const onStorage = (e) => { if (e.key === FAV_KEY) sync(); };
    window.addEventListener('pd:favs-changed', sync);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener('pd:favs-changed', sync); window.removeEventListener('storage', onStorage); };
  }, []);
  const isFav = (f) => favs.some((x) => favKey(x) === favKey(f));
  const toggle = (f) => {
    const k = favKey(f); if (!k) return false;
    const list = readFavs();
    const on = list.some((x) => favKey(x) === k);
    const next = on ? list.filter((x) => favKey(x) !== k) : [{
      id: f.id, name: f.name, itemType: f.itemType, webViewLink: f.webViewLink, downloadLink: f.downloadLink,
      year: f.year, semester: f.semester, subject: f.subject, category: f.category, path: f.path, savedAt: Date.now()
    }, ...list];
    writeFavs(next);
    return !on;
  };
  const remove = (f) => writeFavs(readFavs().filter((x) => favKey(x) !== favKey(f)));
  return { favs, isFav, toggle, remove };
};
export const useFavCount = () => useFavorites().favs.length;

/* list of starred files (used in the favorites window and on the dashboard) */
export const FavoritesList = ({ compact = false }) => {
  const { favs } = useFavorites();
  const { t } = useLanguage();
  const [preview, setPreview] = useState(null);
  if (!favs.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-card border border-border/50 rounded-2xl border-dashed">
        <Star className="w-8 h-8 text-muted-foreground opacity-60 mb-3" />
        <h3 className="text-lg font-medium text-card-foreground mb-1">{t('pd.fav.emptyTitle')}</h3>
        <p className="text-muted-foreground text-sm max-w-sm">{t('pd.fav.emptyText')}</p>
      </div>
    );
  }
  return (
    <>
      <div className={compact ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6'}>
        {favs.map((f, i) => (
          <div key={favKey(f)} className="min-w-0">
            <FileCard file={f} index={Math.min(i, 8)} viewMode={compact ? 'list' : 'grid'} onPreview={() => setPreview(f)} />
            {(f.subject || f.year) && <p className="text-xs text-muted-foreground mt-1.5 px-2 truncate">{[f.year, f.subject, f.category].filter(Boolean).join(' · ')}</p>}
          </div>
        ))}
      </div>
      <PDFViewer isOpen={!!preview} onClose={() => setPreview(null)} file={preview} />
    </>
  );
};

/* the favorites window, opened from anywhere with: window.dispatchEvent(new Event('pd:favs')) */
export const FavoritesPanel = () => {
  const [open, setOpen] = useState(false);
  const { t, language } = useLanguage();
  const { favs } = useFavorites();
  useBackClose(open, () => setOpen(false));
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('pd:favs', onOpen);
    return () => window.removeEventListener('pd:favs', onOpen);
  }, []);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl w-[94vw] max-h-[85vh] overflow-y-auto bg-card border-border/50" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <DialogHeader className="pr-10">
          <DialogTitle className="flex items-center gap-2 text-card-foreground">
            <Star size={20} className="text-primary fill-current" />{t('pd.fav.title')}
            {favs.length > 0 && <span className="text-sm font-normal text-muted-foreground">· {favs.length}</span>}
          </DialogTitle>
        </DialogHeader>
        <p className="text-xs text-muted-foreground -mt-2 mb-1 pr-10">{t('pd.fav.deviceNote')}</p>
        <FavoritesList compact />
      </DialogContent>
    </Dialog>
  );
};

/* the new-files window, opened from the home page chip with: window.dispatchEvent(new Event('pd:newfiles')) */
export const NewFilesPanel = () => {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const { t, language } = useLanguage();
  const list = useNewFiles();
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('pd:newfiles', onOpen);
    return () => window.removeEventListener('pd:newfiles', onOpen);
  }, []);
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl w-[94vw] max-h-[85vh] overflow-y-auto bg-card border-border/50" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          <DialogHeader className="pr-10">
            <DialogTitle className="flex items-center gap-2 text-card-foreground">
              <span className="pd-newdot" aria-hidden="true" />{t('pd.newFiles')}
              {list.length > 0 && <span className="text-sm font-normal text-muted-foreground">· {list.length}</span>}
            </DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground -mt-2 mb-1 pr-10">{language === 'en' ? 'Added since your last visits (they stay here for 7 days).' : 'انضافت من آخر زياراتك، وبتضل هون 7 أيام.'}</p>
          <div className="grid grid-cols-1 gap-3">
            {list.map((f, i) => (
              <div key={(f.webViewLink || f.name) + i} className="min-w-0">
                <FileCard file={f} index={Math.min(i, 8)} viewMode="list" onPreview={() => setPreview(f)} />
                <p className="text-xs text-muted-foreground mt-1.5 px-2 truncate">{[f.year, f.subject, f.category].filter(Boolean).join(' · ')}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
      <PDFViewer isOpen={!!preview} onClose={() => setPreview(null)} file={preview} />
    </>
  );
};

/* «زر التحميل بيأكدلك» (2026-12-24): the arrow goes down into the tray and turns into a ✓ once the download has started */
const DlIcon = ({ done, ...p }) => {
  const svg = useRef(null);
  useEffect(() => {
    if (!done || !svg.current) return;
    play(svg.current.querySelector('.a'), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-3px)', opacity: 1, offset: 0.3 }, { transform: 'translateY(8px)', opacity: 0 }], 650, 200);
    play(svg.current.querySelector('.v'), [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0.9, opacity: 1, offset: 0.1 }, { strokeDashoffset: 0, opacity: 1 }], 380, 850);
  }, [done]);
  return (
    <svg ref={svg} width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
      <path className="a" d="M12 3v11m-4-4 4 4 4-4" opacity={done ? 0 : 1} />
      {done && <path className="v" d="m7 10 3.5 4L17 5" pathLength="1" strokeDasharray="1" />}
    </svg>
  );
};

const FileCard = ({ file, index, viewMode = 'grid', onPreview }) => {
  const isList = viewMode === 'list';
  const { trackFileView, incrementBrowsingStats } = useLocalStats();
  const { t } = useLanguage();

  const customEmoji = useMemo(() => getCustomIcon(file.name, null), [file.name]);
  const { isFav, toggle } = useFavorites();
  const fav = isFav(file);
  const onStar = (e) => {
    e.stopPropagation();
    const on = toggle(file);
    if (on) {
      const svg = e.currentTarget.querySelector('svg');
      play(svg, [{ transform: 'scale(1)' }, { transform: 'scale(.6)', offset: 0.25 }, { transform: 'scale(1.3) rotate(18deg)', offset: 0.6 }, { transform: 'none' }], 600);
      sparks(svg);
    }
    toast(on ? t('pd.fav.added') : t('pd.fav.removed'));
  };

  const handlePreviewClick = () => {
    incrementBrowsingStats();
    trackFileView({
      fileName: file.name,
      section: file.category || file.subject || t('common.general'),
      class: file.semester || file.year || t('common.general'),
      timestamp: new Date().toISOString()
    });
    onPreview(file);
  };

  const [got, setGot] = useState(false);
  const gotT = useRef(0);
  useEffect(() => () => clearTimeout(gotT.current), []);
  const handleDownloadClick = () => {
    incrementBrowsingStats();
    trackFileView({
      fileName: file.name,
      section: file.category || file.subject || t('common.general'),
      class: file.semester || file.year || t('common.general'),
      timestamp: new Date().toISOString()
    });
    if (downloadFile(file.downloadLink || file.webViewLink, file.name)) { setGot(true); clearTimeout(gotT.current); gotT.current = setTimeout(() => setGot(false), 3200); }
  };

  /* list view = a compact 72px row (approved 2026-11-18): type badge, the name without its extension, and
     44px star / preview / download buttons; tapping the row opens the preview */
  if (isList) {
    const m = String(file.name || '').match(/\.([a-z0-9]{2,5})$/i);
    const ext = m ? m[1].toUpperCase() : (file.itemType && file.itemType !== 'file' ? String(file.itemType).toUpperCase().slice(0, 4) : 'PDF');
    const shown = m ? String(file.name).slice(0, -m[0].length).trim() : String(file.name || '');
    const typeWord = /^(PDF)$/.test(ext) ? 'PDF' : /^(PPTX?|KEY)$/.test(ext) ? 'سلايدات' : /^(DOCX?)$/.test(ext) ? 'Word' : /^(JPE?G|PNG|WEBP)$/.test(ext) ? 'صورة' : ext;
    return (
      <div
        style={index != null ? { animationDelay: `${(0.5 + Math.min(index, 12) * 0.07).toFixed(2)}s` } : undefined}
        className="pd-frow cd group flex items-center gap-2 min-h-[72px] ps-2.5 pe-1.5 py-1.5 bg-card border border-border/50 rounded-2xl transition-colors hover:border-primary/40"
      >
        <button
          type="button"
          onClick={handlePreviewClick}
          className="flex-1 min-w-0 flex items-center gap-3 min-h-[56px] text-start"
          aria-label={`${t('common.preview')}: ${shown}`}
        >
          <span aria-hidden="true" className="shrink-0 w-10 h-11 rounded-[10px] grid place-items-center text-primary text-[10.5px] font-bold tracking-wide" style={{ background: 'rgba(52,211,153,.12)' }}>
            {customEmoji ? <span className="text-xl">{customEmoji}</span> : ext}
          </span>
          <span className="flex-1 min-w-0">
            <span className="block font-semibold text-[14px] leading-snug text-card-foreground group-hover:text-primary transition-colors line-clamp-2 break-words"><bdi>{shown}</bdi></span>
            <span className="flex items-center gap-1.5 mt-0.5 text-xs text-muted-foreground">
              {isNewFile(file) && <span className="pd-newchip">{t('pd.new')}</span>}
              <span>{typeWord}</span>
              {file.isOrphaned && (
                <span className="inline-flex items-center gap-1 text-accent" title={t('common.reclassified')}><LinkIcon size={12} />{t('common.reclassified')}</span>
              )}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={onStar}
          aria-pressed={fav}
          aria-label={fav ? t('pd.fav.remove') : t('pd.fav.add')}
          title={fav ? t('pd.fav.remove') : t('pd.fav.add')}
          className={`pd-star shrink-0 w-11 h-11 flex items-center justify-center rounded-full transition-colors ${fav ? 'text-amber-300 bg-amber-300/10' : 'text-muted-foreground hover:text-amber-300 hover:bg-amber-300/10'}`}
        >
          <Star size={22} strokeWidth={1.8} style={fav ? { fill: '#FACC15', stroke: '#CA8A04' } : undefined} className={fav ? 'fill-current' : ''} />
        </button>
        <button
          type="button"
          onClick={handlePreviewClick}
          aria-label={t('common.preview')}
          title={t('common.preview')}
          className="hidden sm:flex shrink-0 w-11 h-11 items-center justify-center rounded-xl border border-border/60 bg-background/40 text-accent-foreground hover:bg-accent transition-colors"
        >
          <Eye size={18} />
        </button>
        <button
          type="button"
          onClick={handleDownloadClick}
          aria-label={t('common.download')}
          title={t('common.download')}
          className="shrink-0 w-11 h-11 flex items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <DlIcon done={got} />
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`group relative bg-card border border-border/50 rounded-2xl card-hover-effect card-hover-gradient flex ${isList ? 'flex-col sm:flex-row items-center p-4 gap-4' : 'flex-col items-center p-4 sm:p-5 h-full'}`}
    >
      <button
        type="button"
        onClick={onStar}
        aria-pressed={fav}
        aria-label={fav ? t('pd.fav.remove') : t('pd.fav.add')}
        title={fav ? t('pd.fav.remove') : t('pd.fav.add')}
        className={`pd-star absolute top-2 end-2 z-10 w-11 h-11 flex items-center justify-center rounded-full transition-colors ${fav ? 'text-amber-300 bg-amber-300/10' : 'text-muted-foreground hover:text-amber-300 hover:bg-amber-300/10'}`}
      >
        <Star size={22} strokeWidth={1.8} style={fav ? { fill: '#FACC15', stroke: '#CA8A04' } : undefined} className={fav ? 'fill-current' : ''} />
      </button>
      <div className={`card-content-relative flex flex-col items-center justify-center gap-3 sm:gap-4 w-full ${isList ? 'flex-1 min-w-0' : 'mb-4 sm:mb-6'}`}>
        <div className="p-2.5 sm:p-3 bg-primary/10 rounded-xl text-primary shrink-0 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center w-12 h-12">
          {customEmoji ? (
            <span className="text-2xl drop-shadow-sm">{customEmoji}</span>
          ) : (
            getFileIcon(file.name, file.itemType)
          )}
        </div>
        <div className="flex-1 min-w-0 flex flex-col items-center justify-center gap-2 w-full text-center">
          <h4 
            className="font-bold text-sm sm:text-base text-card-foreground group-hover:text-primary transition-colors whitespace-pre-wrap break-words text-center w-full leading-relaxed" 
          >
            <bdi>{renderTextWithParens(String(file.name || '').replace(/\.(pdf|docx?|pptx?|xlsx?)$/i, ''))}</bdi>
          </h4>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className="inline-block px-2 py-0.5 text-[10px] sm:text-xs font-medium bg-muted text-muted-foreground rounded-md">
              {(String(file.name || '').match(/\.([a-z0-9]{2,5})$/i) || [])[1]?.toUpperCase() || (file.itemType && file.itemType !== 'file' ? file.itemType : 'PDF')}
            </span>
            {isNewFile(file) && <span className="pd-newchip">{t('pd.new')}</span>}
            {file.isOrphaned && (
              <div 
                className="p-1.5 bg-accent/10 text-accent rounded-lg shrink-0 cursor-help transition-colors hover:bg-accent/20"
                title={t('common.reclassified')}
              >
                <LinkIcon size={14} />
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className={`card-content-relative flex items-center justify-center gap-2 w-full ${isList ? 'sm:w-auto shrink-0 mt-3 sm:mt-0' : 'mt-auto pt-4 border-t border-border/30'}`}>
        <button
          onClick={handlePreviewClick}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 bg-accent/50 hover:bg-accent text-accent-foreground rounded-xl transition-colors text-xs sm:text-sm font-medium min-h-[44px] ${isList ? 'flex-1 sm:flex-none p-2 sm:px-4 sm:py-2' : 'flex-1 py-2 sm:py-2.5'}`}
          title={t('common.preview')}
        >
          <Eye size={16} className="sm:w-[18px] sm:h-[18px]" />
          <span className={isList ? 'inline sm:inline' : ''}>{t('common.preview')}</span>
        </button>
        <button
          onClick={handleDownloadClick}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-colors text-xs sm:text-sm font-medium min-h-[44px] ${isList ? 'flex-1 sm:flex-none p-2 sm:px-4 sm:py-2' : 'flex-1 py-2 sm:py-2.5'}`}
          title={t('common.download')}
        >
          <DlIcon done={got} width={22} height={22} />
          <span className={isList ? 'inline sm:inline' : ''}>{t('common.download')}</span>
        </button>
      </div>
    </motion.div>
  );
};

export default FileCard;