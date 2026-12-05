import React from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { AlertTriangle, Check, X } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

const TermsModal = ({ isOpen, onAgree, onDecline }) => {
  const { t } = useLanguage();
  
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-card border border-border/50 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden"
          >
            <div className="p-6 md:p-8 text-center">
              <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={32} />
              </div>
              <h2 className="text-2xl font-bold text-card-foreground mb-4">
                {t('terms.title')}
              </h2>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                {t('terms.description')}
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={onDecline}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-border/50 text-muted-foreground hover:bg-accent/50 transition-colors font-medium"
                >
                  <X size={20} />
                  {t('terms.decline')}
                </button>
                <button
                  onClick={onAgree}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-bold shadow-lg shadow-primary/20"
                >
                  <Check size={20} />
                  {t('terms.agree')}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TermsModal;