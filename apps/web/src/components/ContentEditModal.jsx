import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient.js';
import { updateContentCache, useContent, createContentRecord } from '@/hooks/useContent.js';

const ContentEditModal = ({ isOpen, onClose, contentKey, currentText }) => {
  const [text, setText] = useState(currentText);
  const [isSaving, setIsSaving] = useState(false);
  const { id } = useContent(contentKey);

  useEffect(() => {
    setText(currentText);
  }, [currentText, isOpen]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!text.trim()) {
      toast.error('Content cannot be empty');
      return;
    }

    setIsSaving(true);
    try {
      if (id) {
        const updated = await pb.collection('content_strings').update(id, { text }, { $autoCancel: false });
        updateContentCache(contentKey, updated);
      } else {
        const page = contentKey.split('_')[0] || 'general';
        const category = 'manual_edit';
        await createContentRecord(contentKey, text, page, category);
      }
      toast.success('Content updated successfully');
      onClose();
    } catch (err) {
      toast.error(err?.response?.message || 'Failed to update content. Are you an admin?');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="bg-card border border-border/50 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col gpu-accel animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <div>
            <h3 className="font-bold text-lg text-card-foreground">Edit Content</h3>
            <p className="text-xs text-muted-foreground font-mono mt-1">{contentKey}</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-4 flex-1">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-40 p-4 bg-background border border-input rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground transition-all"
            placeholder="Enter content here..."
          />
          <div className="text-xs text-muted-foreground mt-3 text-right font-medium">
            {text.length} characters
          </div>
        </div>
        
        <div className="p-4 border-t border-border/50 flex justify-end gap-3 bg-muted/30">
          <button 
            onClick={onClose} 
            className="px-5 py-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-transform active:scale-95 disabled:opacity-50 disabled:pointer-events-none shadow-md shadow-primary/20"
          >
            {isSaving ? 'Saving...' : <><Save size={18} /> Save Changes</>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContentEditModal;