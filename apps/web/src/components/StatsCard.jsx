import React from 'react';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { FolderOpen, Activity, MousePointerClick } from 'lucide-react';

const StatsCard = ({ browsingStats, foldersOpened }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col p-5 bg-card border border-border/50 rounded-2xl hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 bg-primary/10 rounded-xl text-primary shrink-0">
          <Activity size={24} />
        </div>
        <h4 className="font-bold text-card-foreground text-lg">
          إحصائيات التصفح
        </h4>
      </div>
      
      <div className="flex flex-col gap-3 mt-2">
        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl border border-border/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
              <MousePointerClick size={18} />
            </div>
            <span className="font-medium text-sm text-card-foreground">إجمالي التفاعلات</span>
          </div>
          <span className="font-bold text-lg text-primary">{browsingStats}</span>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl border border-border/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg">
              <FolderOpen size={18} />
            </div>
            <span className="font-medium text-sm text-card-foreground">المجلدات المفتوحة</span>
          </div>
          <span className="font-bold text-lg text-primary">{foldersOpened}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default StatsCard;