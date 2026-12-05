import React from 'react';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { FileText, Trash2, Eye, Download, MapPin, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { inventoryService } from '@/services/inventoryService';

const renderTextWithParens = (text) => {
  if (!text) return null;
  return text.split(/(\(.*?\))/g).map((part, i) => {
    if (part.startsWith('(') && part.endsWith(')')) {
      return <span key={i} className="text-xs opacity-60 font-medium mx-1">{part}</span>;
    }
    return part;
  });
};

const RecentFilesCard = ({ file, onDelete, onView, onDownload, onNavigate, onBack }) => {
  const { t } = useLanguage();
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-card border border-border/50 rounded-2xl p-4 sm:p-5 flex flex-col items-center justify-center gap-4 hover:border-primary/50 transition-colors group text-center h-full"
    >
      <div className="flex flex-col items-center justify-center gap-3 w-full relative">
        <button
          onClick={() => onDelete(file.fileId || file.id)}
          className="absolute top-0 right-0 p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors shrink-0"
          title={t('common.delete')}
        >
          <Trash2 size={18} />
        </button>
        
        <div className="p-3 bg-primary/10 text-primary rounded-xl shrink-0 mb-2">
          <FileText size={28} />
        </div>
        <div className="flex-1 min-w-0 w-full flex flex-col items-center justify-center">
          <h4 className="font-bold text-card-foreground whitespace-pre-wrap break-words text-center w-full leading-relaxed" title={file.name || file.fileName}>
            {renderTextWithParens(file.name || file.fileName)}
          </h4>
          <div className="text-xs text-muted-foreground mt-2 whitespace-pre-wrap break-words text-center w-full">
            {file.subject || file.section || t('common.general')} • {file.semester || file.class || t('common.general')}
          </div>
        </div>
      </div>
      
      <div className="flex flex-wrap items-center justify-center gap-2 mt-auto pt-4 border-t border-border/30 w-full">
        <button
          onClick={() => onView(file)}
          className="flex-1 min-w-[80px] flex items-center justify-center gap-2 py-2 bg-accent/50 hover:bg-accent text-accent-foreground rounded-xl transition-colors text-xs font-medium"
        >
          <Eye size={16} />
          {t('common.preview')}
        </button>
        <button
          onClick={() => onDownload(file)}
          className="flex-1 min-w-[80px] flex items-center justify-center gap-2 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-colors text-xs font-medium"
        >
          <Download size={16} />
          {t('common.download')}
        </button>
        {onNavigate && (
          <button
            onClick={() => onNavigate(file)}
            className="flex-1 min-w-[80px] flex items-center justify-center gap-2 py-2 bg-secondary/50 hover:bg-secondary text-secondary-foreground rounded-xl transition-colors text-xs font-medium"
            title={t('common.showLocation')}
          >
            <MapPin size={16} />
            {t('common.location')}
          </button>
        )}
        <button
          onClick={() => {
            inventoryService.trackAction('tutorial_back_clicks', 1);
            if (onBack) onBack();
          }}
          className="flex-1 min-w-[80px] flex items-center justify-center gap-2 py-2 bg-muted hover:bg-muted/80 text-muted-foreground rounded-xl transition-colors text-xs font-medium"
          title={t('common.back') || 'رجوع'}
        >
          <ArrowRight size={16} />
          {t('common.back') || 'رجوع'}
        </button>
      </div>
    </motion.div>
  );
};

export default RecentFilesCard;