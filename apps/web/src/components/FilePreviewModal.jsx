import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

const FilePreviewModal = ({ isOpen, onClose, webViewLink, fileName }) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl w-[95vw] h-[85vh] p-0 gap-0 bg-card border-border/50 flex flex-col overflow-hidden" dir="rtl">
        <DialogHeader className="p-4 border-b border-border/50 bg-card/50 backdrop-blur-sm shrink-0">
          <DialogTitle className="text-lg font-bold text-card-foreground truncate pr-6">
            {fileName || 'معاينة الملف'}
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 relative bg-muted/10 w-full h-full">
          {!webViewLink ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
              <p>لا يتوفر رابط معاينة لهذا الملف</p>
            </div>
          ) : (
            <>
              <div className="absolute inset-0 flex items-center justify-center -z-10">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
              <iframe 
                src={webViewLink.replace('/view', '/preview')} 
                className="w-full h-full border-0 relative z-10 bg-white"
                title={`Preview of ${fileName}`}
                allow="autoplay"
              />
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FilePreviewModal;