import React from 'react';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
const ProgressBar = ({
  ownedCount,
  totalCount
}) => {
  const percentage = totalCount > 0 ? ownedCount / totalCount * 100 : 0;
  return <motion.div initial={{
    opacity: 0,
    y: 20
  }} whileInView={{
    opacity: 1,
    y: 0
  }} viewport={{
    once: true
  }} className="w-full max-w-2xl mx-auto mt-12 bg-card/80 backdrop-blur-md border border-border/50 rounded-3xl p-6 md:p-8 shadow-xl">
      <div className="flex justify-between items-end mb-4">
        <span className="text-base font-bold text-card-foreground">ملاحظة ١ : هو + يكون = &nbsp; graduation &nbsp; ، &nbsp;ملاحظة ٢ : ان + صيدلياً = pass mark&nbsp;</span>
        <span className="text-2xl font-black text-primary">{Math.floor(percentage)}%</span>
      </div>
      
      <div className="h-6 bg-muted rounded-full overflow-hidden border border-border/50 relative shadow-inner">
        <motion.div className="absolute top-0 right-0 h-full bg-gradient-to-l from-primary to-primary/70" initial={{
        width: 0
      }} animate={{
        width: `${percentage}%`
      }} transition={{
        duration: 1.5,
        ease: "easeOut"
      }} style={{
        transformOrigin: 'right'
      }} />
        
        {/* Shine effect */}
        <motion.div className="absolute top-0 bottom-0 w-20 bg-white/20 skew-x-12" animate={{
        right: ['-100%', '200%']
      }} transition={{
        repeat: Infinity,
        duration: 2.5,
        ease: "easeInOut",
        repeatDelay: 3
      }} />
      </div>
      
      <div className="text-center mt-5 text-sm md:text-base font-bold text-muted-foreground">
        تم جمع <span className="text-foreground">{ownedCount}</span> من أصل <span className="text-foreground">{totalCount}</span> نص متاح
      </div>
    </motion.div>;
};
export default ProgressBar;