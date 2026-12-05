import React from 'react';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { Trophy } from 'lucide-react';
const InventoryStats = ({
  ownedCount,
  totalCount
}) => {
  const percentage = totalCount > 0 ? Math.floor(ownedCount / totalCount * 100) : 0;
  return <motion.div initial={{
    opacity: 0,
    y: -20
  }} animate={{
    opacity: 1,
    y: 0
  }} className="w-full max-w-2xl mx-auto bg-card/80 backdrop-blur-md border border-border/50 rounded-3xl p-6 shadow-xl mb-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="p-4 bg-primary/10 rounded-2xl text-primary shadow-inner">
          <Trophy size={32} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-1">النصوص الممتلكة</h3>
          <div className="text-3xl font-black text-card-foreground flex items-baseline gap-2">
            {ownedCount} <span className="text-lg text-muted-foreground font-medium">/ {totalCount}</span>
          </div>
        </div>
      </div>
      <div className="text-right flex flex-col items-end">
        <div className="text-4xl font-black text-primary drop-shadow-sm">{percentage}%</div>
        <div className="text-sm font-bold text-muted-foreground bg-muted px-3 py-1 rounded-full mt-1">مكتمل</div>
      </div>
    </motion.div>;
};
export default InventoryStats;