import React, { useState, useEffect, useRef } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { getRandomAppearanceEffect } from '@/utils/game/DuckAppearanceEffects.js';
import { getRandomDisappearanceEffect } from '@/utils/game/DuckDisappearanceEffects.js';

const DUAS = [
  "سبحان الله وبحمده",
  "سبحان الله العظيم",
  "الحمد لله رب العالمين",
  "لا إله إلا الله",
  "الله أكبر",
  "لا حول ولا قوة إلا بالله",
  "أستغفر الله العظيم وأتوب إليه",
  "اللهم صل وسلم على نبينا محمد",
  "حسبي الله ونعم الوكيل",
  "رضينا بالله ربا وبالإسلام دينا",
  "اللهم إنك عفو تحب العفو فاعف عني",
  "يا مقلب القلوب ثبت قلبي على دينك",
  "اللهم آتنا في الدنيا حسنة وفي الآخرة حسنة",
  "رب اغفر لي ولوالدي",
  "لا إله إلا أنت سبحانك إني كنت من الظالمين",
  "اللهم إني أسألك الجنة وأعوذ بك من النار",
  "رب اشرح لي صدري ويسر لي أمري",
  "اللهم أعني على ذكرك وشكرك وحسن عبادتك",
  "رب زدني علما",
  "اللهم إني أسألك العفو والعافية",
  "بسم الله الذي لا يضر مع اسمه شيء",
  "أعوذ بكلمات الله التامات من شر ما خلق",
  "اللهم أجرني من النار",
  "رب هب لي من لدنك ذرية طيبة",
  "اللهم اغفر للمؤمنين والمؤمنات",
  "يا حي يا قيوم برحمتك أستغيث",
  "اللهم ارزقني حسن الخاتمة",
  "رب اجعلني مقيم الصلاة ومن ذريتي",
  "اللهم باعد بيني وبين خطاياي",
  "الحمد لله الذي بنعمته تتم الصالحات"
];

const AnimatedDuck = React.memo(({ isVisible = true }) => {
  const [position, setPosition] = useState({ x: 50, y: 0 });
  const [isKicked, setIsKicked] = useState(false);
  const [isStopped, setIsStopped] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [currentDua, setCurrentDua] = useState(null);
  const [effects, setEffects] = useState([]);
  const [facingRight, setFacingRight] = useState(true);
  
  const [appearance] = useState(() => getRandomAppearanceEffect());
  const [disappearance] = useState(() => getRandomDisappearanceEffect());

  const kickTimeoutRef = useRef(null);
  const stopTimeoutRef = useRef(null);
  const duaTimeoutRef = useRef(null);
  const moveIntervalRef = useRef(null);

  useEffect(() => {
    if (isStopped) {
      if (moveIntervalRef.current) clearInterval(moveIntervalRef.current);
      return;
    }

    const moveDuck = () => {
      const maxX = typeof window !== 'undefined' ? window.innerWidth - 80 : 300;
      const newX = Math.max(20, Math.floor(Math.random() * maxX));
      const newY = Math.floor(Math.random() * 40) - 20;
      
      setPosition(prev => {
        setFacingRight(newX > prev.x);
        return { x: newX, y: newY };
      });
    };

    moveDuck();
    const intervalTime = isKicked ? 800 : 3000;
    moveIntervalRef.current = setInterval(moveDuck, intervalTime);

    return () => {
      if (moveIntervalRef.current) clearInterval(moveIntervalRef.current);
    };
  }, [isKicked, isStopped]);

  useEffect(() => {
    const handleScroll = () => {
      if (isStopped) return;
      setIsKicked(true);
      
      if (kickTimeoutRef.current) clearTimeout(kickTimeoutRef.current);
      kickTimeoutRef.current = setTimeout(() => {
        setIsKicked(false);
      }, 5000);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('touchmove', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('touchmove', handleScroll);
      if (kickTimeoutRef.current) clearTimeout(kickTimeoutRef.current);
    };
  }, [isStopped]);

  const handleClick = (e) => {
    if (isStopped) return;

    const newEffect = {
      id: Date.now(),
      x: e.clientX,
      y: e.clientY,
      color: ['#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6'][Math.floor(Math.random() * 5)]
    };
    
    setEffects(prev => [...prev, newEffect]);
    setTimeout(() => {
      setEffects(prev => prev.filter(eff => eff.id !== newEffect.id));
    }, 1000);

    const newCount = clickCount + 1;
    setClickCount(newCount);

    if (newCount >= 5) {
      setIsStopped(true);
      setClickCount(0);
      setCurrentDua(DUAS[Math.floor(Math.random() * DUAS.length)]);

      if (duaTimeoutRef.current) clearTimeout(duaTimeoutRef.current);
      duaTimeoutRef.current = setTimeout(() => {
        setCurrentDua(null);
      }, 5000);

      if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = setTimeout(() => {
        setIsStopped(false);
      }, 15000);
    }
  };

  useEffect(() => {
    return () => {
      if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current);
      if (duaTimeoutRef.current) clearTimeout(duaTimeoutRef.current);
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {effects.map(effect => (
          <motion.div
            key={effect.id}
            initial={{ opacity: 1, scale: 0.5, y: 0 }}
            animate={{ opacity: 0, scale: 2, y: -50 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="fixed pointer-events-none z-50 rounded-full gpu-accel"
            style={{
              left: effect.x - 10,
              top: effect.y - 10,
              width: 20,
              height: 20,
              backgroundColor: effect.color,
              boxShadow: `0 0 10px ${effect.color}`
            }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={appearance.initial}
            animate={appearance.animate}
            exit={disappearance.animate}
            className="fixed bottom-6 z-40 touch-none pointer-events-none gpu-accel contain-layout"
          >
            <motion.div
              animate={{ 
                x: position.x, 
                y: position.y,
                scaleX: facingRight ? -1 : 1
              }}
              transition={{ 
                type: "spring", 
                stiffness: isKicked ? 150 : 50, 
                damping: isKicked ? 15 : 20,
                mass: 1
              }}
              onClick={handleClick}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="cursor-pointer select-none pointer-events-auto"
            >
              <div className="relative flex items-center justify-center w-16 h-16">
                <AnimatePresence>
                  {currentDua && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.8 }}
                      animate={{ opacity: 1, y: -20, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 whitespace-nowrap bg-card border border-border/50 shadow-lg rounded-2xl px-4 py-2 z-50 gpu-accel"
                      style={{ scaleX: facingRight ? -1 : 1 }}
                    >
                      <p className="text-sm md:text-base font-bold text-primary m-0">
                        {currentDua}
                      </p>
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-card border-b border-r border-border/50 rotate-45" />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="text-4xl md:text-5xl drop-shadow-md filter emoji-display" style={{ transform: 'scaleX(-1)', display: 'inline-block' }}>
                  🦆
                </div>
                
                <AnimatePresence>
                  {isKicked && !isStopped && (
                    <motion.div
                      initial={{ opacity: 0, x: facingRight ? -20 : 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="absolute top-1/2 -translate-y-1/2 text-xl opacity-50 emoji-display gpu-accel"
                      style={{ 
                        left: facingRight ? '-30px' : 'auto',
                        right: facingRight ? 'auto' : '-30px',
                        scaleX: facingRight ? -1 : 1
                      }}
                    >
                      💨
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});

AnimatedDuck.displayName = 'AnimatedDuck';
export default AnimatedDuck;