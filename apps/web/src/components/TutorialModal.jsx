import React, { useState, useEffect } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { X, ChevronRight, ChevronLeft, Loader2 } from 'lucide-react';
import { getOptimizedGif } from '@/utils/gifOptimizer';

const TutorialModal = ({ isOpen, onClose, cards = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadedGifs, setLoadedGifs] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(0);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const loadCurrentGif = async () => {
      if (!cards[currentIndex]?.gif) return;
      
      setIsLoading(true);
      const currentUrl = cards[currentIndex].gif;
      
      if (!loadedGifs[currentUrl]) {
        const optimizedData = await getOptimizedGif(currentUrl);
        setLoadedGifs(prev => ({ ...prev, [currentUrl]: optimizedData }));
      }
      setIsLoading(false);
    };

    if (isOpen && cards.length > 0) {
      loadCurrentGif();
    }
  }, [currentIndex, isOpen, cards, loadedGifs]);

  if (!isOpen || cards.length === 0) return null;

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const currentCard = cards[currentIndex];
  const currentGifData = loadedGifs[currentCard.gif];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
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
            transition={{ type: "spring", duration: 0.5 }}
            className="relative w-full max-w-lg bg-card border border-border/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 bg-background/50 hover:bg-background/80 backdrop-blur-md rounded-full text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={20} />
            </button>

            <div className="relative w-full aspect-video bg-muted/30 flex items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  {isLoading && !currentGifData ? (
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  ) : (
                    <img 
                      src={currentGifData || currentCard.gif} 
                      alt="Tutorial step" 
                      className="w-full h-full object-cover"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="p-6 sm:p-8 flex flex-col gap-6">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-base sm:text-lg text-card-foreground text-center leading-relaxed min-h-[3rem]"
                >
                  {currentCard.text}
                </motion.p>
              </AnimatePresence>

              <div className="flex items-center justify-between mt-2">
                <div className="flex gap-1.5">
                  {cards.map((_, idx) => (
                    <div 
                      key={idx} 
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === currentIndex ? 'w-6 bg-primary' : 'w-2 bg-primary/20'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex gap-3">
                  {currentIndex > 0 && (
                    <button
                      onClick={handlePrev}
                      className="p-2.5 rounded-xl bg-secondary/50 text-secondary-foreground hover:bg-secondary transition-colors active:scale-95"
                    >
                      <ChevronLeft size={20} />
                    </button>
                  )}
                  <button
                    onClick={handleNext}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium active:scale-95"
                  >
                    {currentIndex === cards.length - 1 ? 'Done' : 'Next'}
                    {currentIndex < cards.length - 1 && <ChevronRight size={18} />}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TutorialModal;