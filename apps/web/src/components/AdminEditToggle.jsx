import React, { useState, useEffect } from 'react';
import { Edit3 } from 'lucide-react';
import pb from '@/lib/pocketbaseClient';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminEditToggle() {
  const [isAdmin, setIsAdmin] = useState(pb.authStore.model?.role === 'admin');
  const [isEditMode, setIsEditMode] = useState(window.__EDIT_MODE__ || false);

  useEffect(() => {
    const unsub = pb.authStore.onChange(() => {
      setIsAdmin(pb.authStore.model?.role === 'admin');
    });
    
    const handleEditMode = () => setIsEditMode(window.__EDIT_MODE__ || false);
    window.addEventListener('editModeChanged', handleEditMode);
    
    return () => {
      unsub();
      window.removeEventListener('editModeChanged', handleEditMode);
    };
  }, []);

  if (!isAdmin) return null;

  return (
    <AnimatePresence>
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        onClick={() => {
          window.__EDIT_MODE__ = !isEditMode;
          window.dispatchEvent(new Event('editModeChanged'));
        }}
        className={`fixed bottom-6 right-6 z-[9999] p-4 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center ${
          isEditMode 
            ? 'bg-primary text-primary-foreground shadow-primary/30' 
            : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-accent'
        }`}
        title={isEditMode ? "Disable Content Editing" : "Enable Content Editing"}
      >
        <Edit3 size={24} className={isEditMode ? "animate-pulse" : ""} />
        {isEditMode && (
          <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full border-2 border-background animate-ping" />
        )}
      </motion.button>
    </AnimatePresence>
  );
}