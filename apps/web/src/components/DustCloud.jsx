import React, { useMemo } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows

const DustCloud = ({ x, y, isVisible }) => {
  // Generate stable random particles for the cloud
  const particles = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => {
      const angle = (i / 12) * Math.PI * 2 + (Math.random() * 0.5);
      const distance = Math.random() * 50 + 20;
      return {
        id: i,
        angle,
        distance,
        size: Math.random() * 40 + 40,
        delay: Math.random() * 0.1,
        duration: Math.random() * 0.3 + 0.5
      };
    });
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'fixed',
            left: x,
            top: y,
            width: 0,
            height: 0,
            zIndex: 60,
            pointerEvents: 'none'
          }}
        >
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ 
                x: 0, 
                y: 0, 
                scale: 0.2, 
                opacity: 0 
              }}
              animate={{ 
                x: Math.cos(p.angle) * p.distance, 
                y: Math.sin(p.angle) * p.distance,
                scale: 1,
                opacity: 0.8
              }}
              exit={{ 
                x: Math.cos(p.angle) * (p.distance + 30), 
                y: Math.sin(p.angle) * (p.distance + 30),
                scale: 1.5,
                opacity: 0
              }}
              transition={{ 
                duration: p.duration, 
                delay: p.delay,
                ease: "easeOut" 
              }}
              style={{
                position: 'absolute',
                width: p.size,
                height: p.size,
                marginLeft: -p.size / 2,
                marginTop: -p.size / 2,
                backgroundColor: p.id % 3 === 0 ? '#e5e7eb' : '#d1d5db',
                borderRadius: '50%',
                filter: 'blur(8px)',
              }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DustCloud;