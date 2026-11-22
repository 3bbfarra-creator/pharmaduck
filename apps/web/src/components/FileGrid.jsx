import React, { useState } from 'react';
import { LayoutGrid, List, Link as LinkIcon } from 'lucide-react';
import FileCard from './FileCard';
import PDFViewer from './PDFViewer';
import { useLocalStats } from '@/hooks/useLocalStats';
import { classifyAndSortFiles } from '@/services/fileClassificationService';

const FileGrid = ({ category, onFileAction }) => {
  const [previewFile, setPreviewFile] = useState(null);
  // compact list by default; the choice is remembered on this device (pdx_view)
  const [viewMode, setViewMode] = useState(() => { try { return localStorage.getItem('pdx_view') === 'grid' ? 'grid' : 'list'; } catch (e) { return 'list'; } });
  const { incrementBrowsingStats } = useLocalStats();

  const files = category?.files || [];
  
  // Separate primary files from orphaned (reclassified) files
  const primaryFiles = classifyAndSortFiles(files.filter(f => !f.isOrphaned));
  const orphanedFiles = classifyAndSortFiles(files.filter(f => f.isOrphaned));

  const handlePreview = (file) => {
    incrementBrowsingStats();
    if (onFileAction) onFileAction(file);
    setPreviewFile(file);
  };

  const handleViewModeChange = (mode) => {
    incrementBrowsingStats();
    setViewMode(mode);
    try { localStorage.setItem('pdx_view', mode); } catch (e) { /* storage blocked */ }
  };

  const gridClass = viewMode === 'grid' 
    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6" 
    : "pd-rows";

  return (
    <div className="pd-files">
      {/* Controls */}
      <div className="pd-fbar fd" style={{ animationDelay: '.5s' }}>
        <span className="pd-fbar-n">
          {files.length} ملفات
        </span>
        <div className="pd-fbar-sw">
          <button
            onClick={() => handleViewModeChange('list')}
            className={viewMode === 'list' ? 'on' : ''}
            title="عرض قائمة"
            aria-label="عرض قائمة"
            aria-pressed={viewMode === 'list'}
          >
            <List size={18} />
          </button>
          <button
            onClick={() => handleViewModeChange('grid')}
            className={viewMode === 'grid' ? 'on' : ''}
            title="عرض شبكي"
            aria-label="عرض شبكي"
            aria-pressed={viewMode === 'grid'}
          >
            <LayoutGrid size={18} />
          </button>
        </div>
      </div>

      {/* Files Container */}
      {files.length > 0 ? (
        <div className="space-y-8">
          {/* Primary Files */}
          {primaryFiles.length > 0 && (
            <div className={gridClass}>
              {primaryFiles.map((file, index) => (
                <FileCard 
                  key={file.id || index} 
                  file={file} 
                  index={index} 
                  viewMode={viewMode}
                  onPreview={() => handlePreview(file)} 
                />
              ))}
            </div>
          )}

          {/* Orphaned / Reclassified Files */}
          {orphanedFiles.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px flex-1 bg-border/50"></div>
                <span className="text-xs font-medium text-muted-foreground bg-muted/30 px-4 py-1.5 rounded-full flex items-center gap-2">
                  <LinkIcon size={14} className="text-accent" />
                  ملفات مقترحة (تم إعادة تصنيفها)
                </span>
                <div className="h-px flex-1 bg-border/50"></div>
              </div>
              <div className={gridClass}>
                {orphanedFiles.map((file, index) => (
                  <FileCard 
                    key={file.id || index} 
                    file={file} 
                    index={index} 
                    viewMode={viewMode}
                    onPreview={() => handlePreview(file)} 
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-card border border-border/50 rounded-2xl border-dashed">
          <div className="p-4 bg-muted/20 rounded-full mb-4">
            <LayoutGrid className="w-8 h-8 text-muted-foreground opacity-50" />
          </div>
          <h3 className="text-lg font-medium text-card-foreground mb-2">لا توجد ملفات</h3>
          <p className="text-muted-foreground">لم يتم العثور على ملفات في هذا القسم حالياً.</p>
        </div>
      )}

      {/* Preview Modal */}
      <PDFViewer 
        isOpen={!!previewFile} 
        onClose={() => setPreviewFile(null)} 
        file={previewFile}
      />
    </div>
  );
};

export default FileGrid;