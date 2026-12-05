import React, { useState, useEffect } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { X, Trophy, Lock, CheckCircle2 } from 'lucide-react';
import { ACHIEVEMENTS_DB, inventoryService } from '@/services/inventoryService';

const AchievementsModal = ({ isOpen, onClose }) => {
  const [unlockedIds, setUnlockedIds] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    if (isOpen) {
      inventoryService.checkEquipAchievements();
      setUnlockedIds(inventoryService.getUnlockedAchievements());
      setStats(inventoryService.getTrackedStats());
    }
  }, [isOpen]);

  const unlockedCount = unlockedIds.length;
  const totalCount = ACHIEVEMENTS_DB.length;
  const progressPercentage = Math.round((unlockedCount / totalCount) * 100);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl max-h-[85vh] bg-card border border-border/50 shadow-2xl rounded-3xl flex flex-col overflow-hidden z-[151]"
            dir="rtl"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-border/50 bg-muted/10 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2.5 sm:p-3 bg-yellow-500/20 text-yellow-500 rounded-2xl">
                  <Trophy size={24} className="sm:w-7 sm:h-7" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-card-foreground">الإنجازات</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1.5 sm:h-2 w-20 sm:w-24 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-yellow-500 transition-all duration-500" 
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                      {unlockedCount} / {totalCount}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors"
              >
                <X size={20} className="sm:w-6 sm:h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 sm:space-y-4 hide-scrollbar">
              {ACHIEVEMENTS_DB.map((ach) => {
                const isUnlocked = unlockedIds.includes(ach.id);
                const currentProgress = Math.min(stats[ach.type] || 0, ach.target);
                
                return (
                  <div 
                    key={ach.id}
                    className={`relative p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center
                      ${isUnlocked 
                        ? 'bg-yellow-500/5 border-yellow-500/30 shadow-sm' 
                        : 'bg-muted/20 border-border/30'
                      }
                    `}
                  >
                    <div className={`p-2.5 sm:p-3 rounded-xl shrink-0 ${isUnlocked ? 'bg-yellow-500/20 text-yellow-500' : 'bg-muted text-muted-foreground'}`}>
                      {isUnlocked ? <Trophy size={20} className="sm:w-6 sm:h-6" /> : <Lock size={20} className="sm:w-6 sm:h-6" />}
                    </div>
                    
                    <div className="flex-1 min-w-0 w-full">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={`font-bold text-base sm:text-lg ${isUnlocked ? 'text-card-foreground' : 'text-muted-foreground'}`}>
                          {ach.name}
                        </h3>
                        {isUnlocked && <CheckCircle2 className="text-yellow-500 shrink-0" size={18} />}
                      </div>
                      
                      <div className="space-y-1">
                        <p className={`text-xs sm:text-sm ${isUnlocked ? 'text-muted-foreground' : 'text-transparent bg-muted-foreground/20 select-none blur-[4px] rounded'}`}>
                          {ach.condition}
                        </p>
                        <p className={`text-xs sm:text-sm font-medium ${isUnlocked ? 'text-yellow-600 dark:text-yellow-400' : 'text-transparent bg-muted-foreground/20 select-none blur-[4px] rounded w-3/4'}`}>
                          {ach.message}
                        </p>
                      </div>

                      {!isUnlocked && ach.type !== 'inventory' && (
                        <div className="mt-3 flex items-center gap-3">
                          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-muted-foreground/30 transition-all duration-300"
                              style={{ width: `${(currentProgress / ach.target) * 100}%` }}
                            />
                          </div>
                          <span className="text-[10px] sm:text-xs font-medium text-muted-foreground shrink-0">
                            {currentProgress} / {ach.target}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AchievementsModal;