import React, { useState, useRef, useEffect } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { X, Crown, RotateCcw, Lock, ChevronDown, Trophy } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { TEXT_DATABASE, inventoryService, getCollectionStats } from '@/services/inventoryService';
import ProgressBar from './ProgressBar';
import DraggableInventoryNavigation from './DraggableInventoryNavigation';

const InventorySidebar = ({ isOpen, onClose, ownedTexts, wornText, onSelectText, onResetGame, targetCategory, onViewCertificate, onOpenAchievements }) => {
  // the site top bar / bottom bar sit above this panel, so hide them while it is open
  useEffect(() => {
    document.body.classList.toggle('pd-panel-open', !!isOpen);
    return () => document.body.classList.remove('pd-panel-open');
  }, [isOpen]);
  const { t } = useLanguage();
  const categoryRefs = useRef({});
  
  const [expandedCategories, setExpandedCategories] = useState(
    Object.keys(TEXT_DATABASE).reduce((acc, key) => ({ ...acc, [key]: true }), {})
  );

  useEffect(() => {
    if (targetCategory && isOpen) {
      setExpandedCategories(prev => ({ ...prev, [targetCategory]: true }));
      setTimeout(() => {
        categoryRefs.current[targetCategory]?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }, 300);
    }
  }, [targetCategory, isOpen]);

  const toggleCategory = (key) => {
    setExpandedCategories(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectCategory = (categoryId) => {
    setExpandedCategories(prev => ({ ...prev, [categoryId]: true }));
    categoryRefs.current[categoryId]?.scrollIntoView({ 
      behavior: 'smooth', 
      block: 'start' 
    });
  };

  const collection = getCollectionStats(ownedTexts);   // same count as under the duck (only texts in the list, each once)
  
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-2xl bg-card border-l border-border/50 shadow-2xl z-[101] flex flex-col"
            style={{ direction: document.documentElement.dir }}
          >
            <div className="p-6 border-b border-border/50 flex items-center justify-between bg-background/50">
              <h2 className="text-2xl font-bold text-card-foreground flex items-center gap-3">
                <Crown className="text-primary" />
                {t('fun.inventory')}
              </h2>
              <button
                onClick={onClose}
                className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-xl transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6 hide-scrollbar">
              
              {/* Progress Bar */}
              <div className="mt-0">
                <ProgressBar ownedCount={collection.owned} totalCount={collection.total} />
              </div>

              {/* Draggable Navigation */}
              <DraggableInventoryNavigation onSelectCategory={handleSelectCategory} />

              {/* Rarities List */}
              {Object.entries(TEXT_DATABASE).map(([rarityKey, rarityData]) => {
                const categoryTexts = rarityData.texts;
                const acquiredTextsInCategory = categoryTexts.filter(text => 
                  ownedTexts.some(o => o.text === text)
                );
                const acquiredCount = acquiredTextsInCategory.length;
                const totalCount = categoryTexts.length;
                const completionPercentage = Math.round((acquiredCount / totalCount) * 100);
                const isExpanded = expandedCategories[rarityKey];
                const isImpossible = rarityKey === 'Impossible';

                return (
                  <div 
                    key={rarityKey} 
                    ref={el => categoryRefs.current[rarityKey] = el}
                    className="bg-background/30 border border-border/50 rounded-2xl overflow-hidden"
                  >
                    {/* Category Header (Always Visible) */}
                    <div 
                      onClick={() => toggleCategory(rarityKey)}
                      className="flex items-center justify-between cursor-pointer p-4 hover:bg-muted/50 transition-colors select-none"
                    >
                      <div className="flex items-center gap-3">
                        <h3 className={`font-bold text-lg ${rarityData.color}`}>
                          {rarityData.label}
                        </h3>
                        <span className={`text-xs font-bold px-2 py-1 rounded-md ${rarityData.bg} ${rarityData.color}`}>
                          {rarityData.percentage}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end">
                          <span className="text-sm font-bold text-primary">{completionPercentage}%</span>
                          <span className="text-xs font-medium text-muted-foreground">
                            {acquiredCount} / {totalCount}
                          </span>
                        </div>
                        <div className={`p-1.5 rounded-full bg-muted transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                          <ChevronDown size={18} className="text-muted-foreground" />
                        </div>
                      </div>
                    </div>

                    {/* Collapsible Content */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                        >
                          <div className="p-4 pt-0 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border/30 mt-2">
                            {categoryTexts.map((text, idx) => {
                              const isOwned = ownedTexts.some(o => o.text === text);
                              const isWorn = wornText === text;

                              if (isOwned) {
                                return (
                                  <div 
                                    key={idx}
                                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${isWorn && !isImpossible ? 'border-primary shadow-[0_0_15px_rgba(234,179,8,0.15)] bg-primary/5' : `${rarityData.border} ${rarityData.bg} hover:brightness-110`}`}
                                  >
                                    <div className="flex-1 min-w-0">
                                      <span className={`font-bold text-sm md:text-base ${rarityData.color} block break-words`}>
                                        {text}
                                      </span>
                                    </div>
                                    {isImpossible ? (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (onViewCertificate) onViewCertificate();
                                        }}
                                        className="w-full sm:w-auto px-4 py-2 rounded-xl font-bold transition-colors shrink-0 text-sm bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30"
                                      >
                                        عرض الشهادة
                                      </button>
                                    ) : (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          const isEquipping = !isWorn;
                                          onSelectText(isWorn ? null : text);
                                          if (isEquipping && text === 'فارمسي هب') {
                                            inventoryService.trackAction('equip_pharmacy_hub', 1);
                                          }
                                        }}
                                        className={`w-full sm:w-auto px-4 py-2 rounded-xl font-bold transition-colors shrink-0 text-sm ${isWorn ? 'bg-destructive/10 text-destructive hover:bg-destructive/20' : 'bg-primary/10 text-primary hover:bg-primary/20'}`}
                                      >
                                        {isWorn ? t('fun.unequip') : t('fun.equip')}
                                      </button>
                                    )}
                                  </div>
                                );
                              }

                              return (
                                <div 
                                  key={idx}
                                  className="p-4 rounded-2xl border border-border/30 bg-muted/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 opacity-60 grayscale"
                                >
                                  <div className="flex items-center gap-2 text-muted-foreground flex-1 min-w-0">
                                    <Lock size={16} className="shrink-0" />
                                    <span className="font-medium tracking-widest truncate">؟؟؟؟؟؟؟؟؟؟</span>
                                  </div>
                                  <button disabled className="w-full sm:w-auto px-4 py-2 rounded-xl font-bold bg-muted text-muted-foreground cursor-not-allowed shrink-0 text-sm">
                                    {isImpossible ? 'مغلق' : t('fun.equip')}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
            
            <div className="p-6 border-t border-border/50 bg-background/50 flex gap-3">
              <button
                onClick={onOpenAchievements}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 rounded-xl font-bold transition-colors"
              >
                <Trophy size={20} />
                الإنجازات
              </button>
              <button
                onClick={() => {
                  if (window.confirm(t('fun.resetConfirm'))) {
                    onResetGame();
                  }
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-destructive/10 text-destructive hover:bg-destructive/20 rounded-xl font-bold transition-colors"
              >
                <RotateCcw size={20} />
                {t('fun.resetGame')}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default InventorySidebar;