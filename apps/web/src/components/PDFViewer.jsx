import React, { useEffect } from 'react';
import { X, ExternalLink, Download } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { getFileIcon, downloadFile } from '@/utils/fileActions';
import { useLocalStats } from '@/hooks/useLocalStats';
import { useOnline, needsNetwork } from '@/lib/utils';

const PDFViewer = ({ isOpen, onClose, file }) => {
  const { trackFileView } = useLocalStats();
  const { t, language } = useLanguage();
  const online = useOnline();
  // offline: the file lives on Google Drive, so show the "needs internet" window instead of a broken viewer
  useEffect(() => { if (isOpen && !online) { needsNetwork(); onClose(); } }, [isOpen, online, onClose]);

  // the page under the sheet does not scroll
  useEffect(() => {
    if (!isOpen) return undefined;
    document.body.classList.add('pd-sheet-lock');
    return () => document.body.classList.remove('pd-sheet-lock');
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Increment views when PDF is loaded/displayed
  useEffect(() => {
    if (isOpen && file) {
      trackFileView({
        fileName: file.name,
        section: file.category || file.subject || 'عام',
        class: file.semester || file.year || 'عام',
        timestamp: new Date().toISOString()
      });
    }
  }, [isOpen, file, trackFileView]);

  if (!isOpen || !file || !online) return null;

  const isImage = file.name?.match(/\.(jpg|jpeg|png|gif|webp)$/i) || file.itemType?.toLowerCase().includes('image');
  const isText = file.name?.match(/\.(txt|csv)$/i);
  const previewUrl = file.webViewLink ? file.webViewLink.replace('/view', '/preview') : null;

  const handleDownloadClick = () => {
    trackFileView({
      fileName: file.name,
      section: file.category || file.subject || 'عام',
      class: file.semester || file.year || 'عام',
      timestamp: new Date().toISOString()
    });
    downloadFile(file.downloadLink || file.webViewLink, file.name);
  };

  // bottom sheet (redesign 2026-11-18): slides up over a dimmed, blurred page
  const L = (k) => t(`pd.r3.${k}`);
  return createPortal(
    <div className="pd pd-sheet-root" dir={language === 'en' ? 'ltr' : 'rtl'}>
      <div className="pd-sheet-dim" onClick={onClose} aria-hidden="true" />
      <section className="pd-sheet" role="dialog" aria-modal="true" aria-label={L('preview')}>
        <i className="pd-sheet-grip" aria-hidden="true" />
        <div className="pd-sheet-head">
          <span className="pd-sheet-ic" aria-hidden="true">{getFileIcon(file.name, file.itemType)}</span>
          <b title={file.name}><bdi>{file.name || L('preview')}</bdi></b>
          <button type="button" className="pd-round" onClick={onClose} aria-label={L('close')} title={L('close')}><X size={18} /></button>
        </div>
        <div className="pd-sheet-body fd" style={{ animationDelay: '.25s' }}>
          {isImage && file.downloadLink ? (
            <img
              src={file.downloadLink}
              alt={file.name}
              onError={(e) => { e.target.style.display = 'none'; if (e.target.nextSibling) e.target.nextSibling.style.display = 'block'; }}
            />
          ) : null}
          {previewUrl ? (
            <iframe
              src={previewUrl}
              title={`${L('preview')}: ${file.name}`}
              allow="autoplay"
              style={{ display: isImage && file.downloadLink ? 'none' : 'block' }}
            />
          ) : (
            <div className="pd-sheet-none">
              <span aria-hidden="true">{getFileIcon(file.name, file.itemType)}</span>
              <b>{L('noPreview')}</b>
              <p>{L('noPreviewSub')}</p>
            </div>
          )}
        </div>
        <div className="pd-sheet-foot fd" style={{ animationDelay: '.35s' }}>
          <button type="button" className="pd-sheet-dl" onClick={handleDownloadClick}><Download size={18} />{L('download')}</button>
          {file.webViewLink && <a className="pd-sheet-open" href={file.webViewLink} target="_blank" rel="noopener noreferrer"><ExternalLink size={17} />{L('openNew')}</a>}
        </div>
      </section>
    </div>,
    document.body
  );
};

export default PDFViewer;