import React, { useMemo } from 'react';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { useIsMobile } from '@/hooks/use-mobile';

export const DamageTextEffect = ({ particle }) => {
  const { x, y, damage, isCrit, effect } = particle;
  const isMobile = useIsMobile();
  
  const colorClass = effect ? effect.colorClass : (isCrit ? 'text-yellow-400' : 'text-white');
  const animClass = effect ? effect.animationClass : '';
  const baseColor = effect ? 'rgba(255, 255, 255, 0.8)' : (isCrit ? 'rgba(234, 179, 8, 0.8)' : 'rgba(255, 255, 255, 0.5)');

  // Memoize random drifts so they don't recalculate on re-renders, causing jitter
  // Task 2: Scale drift distances based on mobile viewport
  const motionConfig = useMemo(() => {
    const driftX = (Math.random() - 0.5) * (isMobile ? 40 : 80);
    const driftY = (isMobile ? -40 : -80) - Math.random() * (isMobile ? 20 : 40);
    return { driftX, driftY };
  }, [isMobile]);

  // Task 2: Apply mobile-specific scaling to the entire effect
  const scaleFactor = isMobile ? 0.75 : 1;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 * scaleFactor, x: '-50%', y: '-50%' }}
      animate={{ 
        opacity: [0, 1, 1, 0], 
        scale: [0.5 * scaleFactor, 1.2 * scaleFactor, 0.9 * scaleFactor, 0.9 * scaleFactor],
        x: ['-50%', `calc(-50% + ${motionConfig.driftX}px)`],
        y: ['-50%', `calc(-50% + ${motionConfig.driftY}px)`]
      }}
      transition={{ duration: 1.2, ease: "easeOut", times: [0, 0.15, 0.8, 1] }}
      className="absolute pointer-events-none z-[9999] flex flex-col items-center justify-center font-black drop-shadow-lg"
      style={{ 
        left: x, 
        top: y,
        textShadow: `0 0 10px ${baseColor}, 0 0 20px ${baseColor}, 0 4px 6px rgba(0,0,0,0.5)`
      }}
    >
      <div className={`flex flex-col items-center ${animClass}`}>
        {effect && effect.message && (
          <span className={`text-xs md:text-base mb-1 whitespace-nowrap font-bold tracking-wider ${colorClass}`}>
            {effect.message}
          </span>
        )}
        {!effect && isCrit && (
          <span className="text-xs md:text-base text-red-500 mb-1 drop-shadow-[0_0_8px_rgba(255,0,0,0.8)] whitespace-nowrap">
            CRITICAL HIT!
          </span>
        )}
        <div className="flex items-center gap-1 md:gap-2">
          <span className={`${isCrit ? 'text-3xl md:text-5xl' : 'text-xl md:text-3xl'} ${colorClass}`} dir="ltr">
            -{damage}
          </span>
          {effect && effect.emoji && (
            <span className="text-xl md:text-3xl emoji-display">
              {effect.emoji}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default DamageTextEffect;