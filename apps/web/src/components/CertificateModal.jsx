import React from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { Award, X, Sparkles } from 'lucide-react';

const CertificateModal = ({ isOpen, onClose, onCollect, isCollected }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-background/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={onClose}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 50, rotateX: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 50, rotateX: -20 }}
              transition={{ type: "spring", damping: 20, stiffness: 100 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-card border-4 border-yellow-500/50 rounded-3xl p-8 md:p-12 shadow-[0_0_100px_rgba(234,179,8,0.2)] overflow-hidden text-center"
            >
              {/* Decorative background elements */}
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.1)_0%,transparent_70%)] pointer-events-none" />
              
              <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground bg-muted/50 hover:bg-muted rounded-full transition-colors z-10"
              >
                <X size={20} />
              </button>

              <motion.div 
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                className="mx-auto w-24 h-24 bg-yellow-500/20 rounded-full flex items-center justify-center mb-6 border-2 border-yellow-500/50 shadow-[0_0_30px_rgba(234,179,8,0.4)]"
              >
                <Award size={48} className="text-yellow-500" />
              </motion.div>

              <h2 className="text-3xl md:text-4xl font-black text-foreground mb-2">
                لقد أصبحت صيدلياً
              </h2>
              
              <div className="flex items-center justify-center gap-3 my-6">
                <Sparkles className="text-yellow-500" size={24} />
                <h3 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 drop-shadow-sm">
                  الصيدلي الجامد
                </h3>
                <Sparkles className="text-yellow-500" size={24} />
              </div>

              <p className="text-muted-foreground font-medium text-lg mb-8 leading-relaxed">
                تهانينا! لقد قمت بجمع جميع النصوص المتاحة وأثبتت جدارتك كصيدلي حقيقي في شعبة الأحزان.
              </p>

              <button
                onClick={isCollected ? onClose : onCollect}
                className="w-full py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black font-black text-lg rounded-xl shadow-lg shadow-yellow-500/25 transition-all active:scale-95"
              >
                {isCollected ? 'إغلاق' : 'استلام الشهادة'}
              </button>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CertificateModal;