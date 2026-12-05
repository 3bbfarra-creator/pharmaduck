import React, { useState, useEffect } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { Trophy, X } from 'lucide-react';

const AchievementUnlockedCard = () => {
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    const handleUnlock = (e) => {
      const newAchievement = { ...e.detail, uniqueId: Date.now() + Math.random() };
      setAchievements(prev => [...prev, newAchievement]);
      
      // Auto dismiss after 5 seconds
      setTimeout(() => {
        setAchievements(prev => prev.filter(a => a.uniqueId !== newAchievement.uniqueId));
      }, 5000);
    };

    window.addEventListener('achievementUnlocked', handleUnlock);
    return () => window.removeEventListener('achievementUnlocked', handleUnlock);
  }, []);

  const dismiss = (id) => {
    setAchievements(prev => prev.filter(a => a.uniqueId !== id));
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] flex flex-col gap-3 pointer-events-none w-full max-w-sm px-4">
      <AnimatePresence>
        {achievements.map((ach) => (
          <motion.div
            key={ach.uniqueId}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className="pointer-events-auto relative overflow-hidden bg-card/90 backdrop-blur-xl border border-yellow-500/30 rounded-2xl p-4 shadow-[0_10px_40px_-10px_rgba(234,179,8,0.3)] flex items-center gap-4 cursor-pointer"
            onClick={() => dismiss(ach.uniqueId)}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 to-transparent pointer-events-none" />
            
            <div className="p-3 bg-yellow-500/20 rounded-xl text-yellow-500 shrink-0">
              <Trophy size={24} />
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-yellow-500 uppercase tracking-wider mb-1">إنجاز جديد!</p>
              <h4 className="text-base font-bold text-card-foreground truncate">{ach.name}</h4>
              <p className="text-sm text-muted-foreground truncate">{ach.message}</p>
            </div>

            <button 
              onClick={(e) => {
                e.stopPropagation();
                dismiss(ach.uniqueId);
              }}
              className="p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition-colors shrink-0"
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default AchievementUnlockedCard;