import React, { useState, useEffect, useRef, useCallback } from 'react';
import { m as motion, AnimatePresence, useMotionValue } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { createPortal } from 'react-dom';

// the screen's usable bottom: above the phone bottom bar when it shows (2026-11-19)
const floorY = () => window.innerHeight - (document.body.classList.contains('pd-bnav-on') && window.innerWidth <= 768 ? 84 : 0);
import { inventoryService } from '@/services/inventoryService';
import DustCloud from './DustCloud';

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

const AnimatedChick = ({ isVisible = true, keepInGame = false }) => {
  const [localTitle, setLocalTitle] = useState('');
  const [draggingState, setDraggingState] = useState(false);
  const [dragEnabled, setDragEnabled] = useState(true);
  const [clickEffects, setClickEffects] = useState([]);
  const [jumpEffects, setJumpEffects] = useState([]);
  const [collisions, setCollisions] = useState([]);
  const [confetti, setConfetti] = useState([]);
  const [sparkles, setSparkles] = useState([]);
  const [clickCount, setClickCount] = useState(0);
  const [isHidden, setIsHidden] = useState(false);
  const [currentDua, setCurrentDua] = useState(null);
  const [isBoosted, setIsBoosted] = useState(false);
  const [isHappy, setIsHappy] = useState(false);
  const [isParalyzed, setIsParalyzed] = useState(false);
  const [isEgg, setIsEgg] = useState(false);
  const [dustCloud, setDustCloud] = useState({ visible: false, x: 0, y: 0 });
  
  // Physics state
  const x = useMotionValue(typeof window !== 'undefined' ? window.innerWidth / 2 - 40 : 0);
  const y = useMotionValue(typeof window !== 'undefined' ? floorY() - 120 : 0);
  const rotate = useMotionValue(0);
  
  const vel = useRef({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const isFrozen = useRef(false);
  const grabTimer = useRef(null);
  const boostTimer = useRef(null);
  const inactivityTimer = useRef(null);
  const paralysisTimer = useRef(null);
  const eggTimer = useRef(null);
  const isFirstRender = useRef(true);

  // Track Grab Time (bully achievement)
  useEffect(() => {
    let interval;
    if (draggingState) {
      interval = setInterval(() => {
        inventoryService.trackAction('chick_catch', 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [draggingState]);

  // Handle external visibility toggle with Dust Cloud
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (!isVisible) setIsHidden(true);
      return;
    }

    if (isVisible) {
      // Chick is being enabled
      const spawnX = window.innerWidth / 2;
      const spawnY = 150;
      
      setDustCloud({ visible: true, x: spawnX, y: spawnY });
      
      // Delay chick appearance slightly to sync with cloud
      setTimeout(() => {
        x.set(spawnX - 40);
        y.set(spawnY - 40);
        vel.current = { x: 0, y: 0 };
        setIsHidden(false);
      }, 200);

      setTimeout(() => {
        setDustCloud(prev => ({ ...prev, visible: false }));
      }, 800);
    } else {
      // Chick is being disabled
      setDustCloud({ visible: true, x: x.get() + 40, y: y.get() + 40 });
      
      setTimeout(() => {
        setIsHidden(true);
      }, 200);

      setTimeout(() => {
        setDustCloud(prev => ({ ...prev, visible: false }));
      }, 800);
    }
  }, [isVisible, x, y]);

  const resetInactivityTimer = useCallback(() => {
    setIsHappy(false);
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      setIsHappy(true);
    }, 10000);
  }, []);

  useEffect(() => {
    resetInactivityTimer();
    return () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [resetInactivityTimer]);

  // Fetch equipped title from FunPage inventory (wornText)
  useEffect(() => {
    const updateTitle = () => {
      try {
        const stored = localStorage.getItem('wornText');
        if (stored && stored !== localTitle) {
          setLocalTitle(stored);
        } else if (!stored && localTitle) {
          setLocalTitle('');
        }
      } catch (e) {
        console.error('Failed to read worn text', e);
      }
    };

    // read when the worn text changes (pd:worn from FunPage, storage from another tab), not every second (2026-11-26)
    updateTitle();
    window.addEventListener('storage', updateTitle);
    window.addEventListener('pd:worn', updateTitle);
    
    return () => {
      window.removeEventListener('storage', updateTitle);
      window.removeEventListener('pd:worn', updateTitle);
    };
  }, [localTitle]);

  // Custom Cursor during grab
  useEffect(() => {
    if (draggingState) {
      document.body.style.cursor = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" style="font-size:24px"><text y="24">✋</text></svg>') 16 16, grabbing`;
    } else {
      document.body.style.cursor = '';
    }
    return () => { document.body.style.cursor = ''; };
  }, [draggingState]);

  // Auto-Respawn Logic
  useEffect(() => {
    if (isHidden && isVisible) {
      const timer = setTimeout(() => {
        handleReset();
      }, 10000); // 10 seconds auto-respawn
      return () => clearTimeout(timer);
    }
  }, [isHidden, isVisible]);

  const triggerJumpEffect = (cx, cy) => {
    const id = Date.now() + Math.random();
    setJumpEffects(prev => [...prev, { id, x: cx, y: cy }]);
    setTimeout(() => {
      setJumpEffects(prev => prev.filter(e => e.id !== id));
    }, 1000);
  };

  const triggerCollision = (cx, cy, type) => {
    const id = Date.now() + Math.random();
    setCollisions(prev => [...prev, { id, x: cx, y: cy, type }]);
    setTimeout(() => {
      setCollisions(prev => prev.filter(c => c.id !== id));
    }, 5000);
  };

  const triggerConfetti = (cx, cy) => {
    const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
    const particles = Array.from({ length: 25 }).map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 60 + Math.random() * 120;
      return {
        id: Date.now() + i + Math.random(),
        x: cx,
        y: cy,
        color: colors[Math.floor(Math.random() * colors.length)],
        tx: cx + Math.cos(angle) * velocity,
        ty: cy + Math.sin(angle) * velocity - 50, // slight upward bias
      };
    });
    
    setConfetti(prev => [...prev, ...particles]);
    setTimeout(() => {
      setConfetti(prev => prev.filter(p => !particles.find(np => np.id === p.id)));
    }, 1500);
  };

  const triggerSparkle = (cx, cy) => {
    const id = Date.now() + Math.random();
    const newSparkles = Array.from({length: 1}).map((_, i) => ({
      id: id + i,
      x: cx + (Math.random() - 0.5) * 40,
      y: cy + (Math.random() - 0.5) * 40,
      tx: cx + (Math.random() - 0.5) * 100,
      ty: cy - 60 - Math.random() * 60
    }));
    
    setSparkles(prev => [...prev, ...newSparkles]);
    setTimeout(() => {
      setSparkles(prev => prev.filter(s => !newSparkles.find(ns => ns.id === s.id)));
    }, 2500);
  };

  const handleEscape = (cx, cy) => {
    triggerConfetti(cx, cy);
    setIsBoosted(true);
    
    if (boostTimer.current) clearTimeout(boostTimer.current);
    boostTimer.current = setTimeout(() => {
      setIsBoosted(false);
    }, 3000);
  };

  // Mouse/Touch Avoidance Logic
  useEffect(() => {
    if (isHidden) return;

    let lastAvoidTime = 0;

    const handleAvoidance = (clientX, clientY) => {
      resetInactivityTimer();
      if (isDragging.current || !dragEnabled || isFrozen.current || isParalyzed) return;
      const now = Date.now();
      
      const cooldown = isBoosted ? 800 : 1000; 
      if (now - lastAvoidTime < cooldown) return;

      const cx = x.get() + 40;
      const cy = y.get() + 40;
      const dx = cx - clientX;
      const dy = cy - clientY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 150) {
        if (isHappy) {
          inventoryService.trackAction('chick_interrupt', 1);
        }

        if (isBoosted) {
          vel.current.x = (dx / dist) * 25; 
          vel.current.y = -22; 
          lastAvoidTime = now;
          triggerJumpEffect(cx, cy + 40);
          triggerSparkle(cx, cy);
        } else {
          isFrozen.current = true;
          lastAvoidTime = now + 300;
          
          setTimeout(() => {
            if (isDragging.current || isHidden || isParalyzed) {
              isFrozen.current = false;
              return;
            }
            isFrozen.current = false;
            vel.current.x = (dx / dist) * 12;
            vel.current.y = -10.8;
            triggerJumpEffect(x.get() + 40, y.get() + 80);
            triggerSparkle(x.get() + 40, y.get() + 40);
          }, 300);
        }
      }
    };

    const handleMouseMove = (e) => handleAvoidance(e.clientX, e.clientY);
    const handleTouchMove = (e) => {
      if (e.touches[0]) {
        handleAvoidance(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isHidden, dragEnabled, x, y, isBoosted, resetInactivityTimer, isParalyzed, isHappy]);

  // Physics Loop
  // (2026-11-26) battery: a chick resting on the floor is checked 8 times a second instead of every frame, and the loop
  // stops while the app is in the background or a game is open (unless this chick belongs to the game: keepInGame)
  useEffect(() => {
    if (isHidden || isParalyzed) return undefined;   // nothing moves: no loop (the effect starts again when this changes)
    let raf = 0, to = 0;
    const blocked = () => document.hidden || (window.pdPause && !keepInGame);
    const updatePhysics = () => {
      if (!isDragging.current && !isHidden) {
        if (isParalyzed) {
          vel.current = { x: 0, y: 0 };
        } else {
          vel.current.y += 0.6;
          
          const size = 80;
          const maxX = window.innerWidth - size;
          const maxY = floorY() - size - 20;
          
          let newX = x.get() + vel.current.x;
          let newY = y.get() + vel.current.y;

          if (newY >= maxY) {
            newY = maxY;
            vel.current.y *= -0.55; 
            
            if (Math.abs(vel.current.y) < 1.5) {
              vel.current.y = 0;
            }
            
            vel.current.x *= 0.85;
            
            if (Math.abs(vel.current.y) > 8) {
              triggerCollision(newX, newY, 'ripple');
            }
          } else {
            vel.current.x *= 0.98;
            vel.current.y *= 0.99;
          }

          if (newY < 0) {
            newY = 0;
            if (vel.current.y < 0) {
              vel.current.y *= -0.8;
              if (Math.abs(vel.current.y) > 5) {
                triggerCollision(newX, 0, 'crack');
              }
            }
          }
          if (newX > maxX) {
            newX = maxX;
            vel.current.x *= -0.8;
            if (Math.abs(vel.current.x) > 5) {
              triggerCollision(maxX, newY, 'crack');
            }
          }
          if (newX < 0) {
            newX = 0;
            vel.current.x *= -0.8;
            if (Math.abs(vel.current.x) > 5) {
              triggerCollision(0, newY, 'crack');
            }
          }

          x.set(newX);
          y.set(newY);
          rotate.set(vel.current.x * 1.5);
        }
      }
      // resting: on the floor, not moving, not held
      return !isDragging.current && vel.current.y === 0 && Math.abs(vel.current.x) < 0.05 && y.get() >= floorY() - 100.5;
    };
    const loop = () => {
      raf = 0;
      if (blocked()) return;   // wake() starts it again
      if (updatePhysics()) to = setTimeout(() => { to = 0; raf = requestAnimationFrame(loop); }, 120);
      else raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf && !to && !blocked()) raf = requestAnimationFrame(loop); };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('pd:power', wake);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(to);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('pd:power', wake);
    };
  }, [x, y, rotate, isHidden, isParalyzed, keepInGame]);

  // Random Jumping Logic
  useEffect(() => {
    if (isHidden) return;

    let timeoutId;
    const scheduleNextJump = () => {
      const nextInterval = Math.random() * 4800 + 200;
      
      timeoutId = setTimeout(() => {
        if (!isDragging.current && dragEnabled && !isFrozen.current && !isParalyzed) {
          const currentY = y.get();
          const maxY = floorY() - 100;
          
          if (currentY >= maxY - 10 || isBoosted) {
            const jumpChance = isBoosted ? 0.8 : 0.4;
            
            if (Math.random() < jumpChance) {
              vel.current.y = -(Math.random() * (isBoosted ? 20 : 15) + (isBoosted ? 20 : 15));
              vel.current.x = (Math.random() - 0.5) * (isBoosted ? 25 : 15);
              triggerJumpEffect(x.get() + 40, y.get() + 80);
              triggerSparkle(x.get() + 40, y.get() + 40);
            }
          }
        }
        scheduleNextJump();
      }, nextInterval);
    };

    scheduleNextJump();

    return () => clearTimeout(timeoutId);
  }, [isHidden, y, x, dragEnabled, isBoosted, isParalyzed]);

  // Scroll Kick Interaction
  useEffect(() => {
    if (isHidden) return;
    
    let lastScrollY = window.scrollY;
    
    const handleScroll = () => {
      resetInactivityTimer();
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY;
      
      if (delta < 0 && !isDragging.current && !isFrozen.current && !isParalyzed) {
        const kickForce = Math.min(Math.abs(delta) * 0.2, 25);
        vel.current.y -= kickForce;
        vel.current.x += (Math.random() - 0.5) * 5;
      }
      
      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHidden, x, y, resetInactivityTimer, isParalyzed]);

  const handleClick = (e) => {
    resetInactivityTimer();
    if (draggingState || isHidden) return;

    inventoryService.trackAction('chick_clicks', 1);
    inventoryService.trackAction('chick_paralyze', 1);

    setIsParalyzed(true);
    vel.current = { x: 0, y: 0 };
    if (paralysisTimer.current) clearTimeout(paralysisTimer.current);
    paralysisTimer.current = setTimeout(() => {
      setIsParalyzed(false);
    }, 1000);

    const emojis = ['✨', '⭐', '💫', '🌟', '💖'];
    const colors = ['#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6'];
    
    const newEffect = {
      id: Date.now(),
      x: e.clientX,
      y: e.clientY,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      color: colors[Math.floor(Math.random() * colors.length)]
    };
    
    setClickEffects(prev => [...prev, newEffect]);
    setTimeout(() => {
      setClickEffects(prev => prev.filter(eff => eff.id !== newEffect.id));
    }, 1000);

    const newCount = clickCount + 1;
    
    if (newCount >= 5) {
      setDustCloud({ visible: true, x: x.get() + 40, y: y.get() + 40 });
      setTimeout(() => {
        setIsHidden(true);
        setCurrentDua(DUAS[Math.floor(Math.random() * DUAS.length)]);
      }, 200);
      setTimeout(() => {
        setDustCloud(prev => ({ ...prev, visible: false }));
      }, 800);
      setClickCount(0);
    } else {
      setClickCount(newCount);
    }
  };

  const handleReset = () => {
    const spawnX = window.innerWidth / 2;
    const spawnY = 150;
    
    setDustCloud({ visible: true, x: spawnX, y: spawnY });
    
    setTimeout(() => {
      setIsHidden(false);
      setCurrentDua(null);
      setIsBoosted(false);
      isFrozen.current = false;
      setIsParalyzed(false);
      setIsEgg(false);
      if (eggTimer.current) clearTimeout(eggTimer.current);
      resetInactivityTimer();
      
      x.set(spawnX - 40);
      y.set(spawnY - 40);
      vel.current = { x: 0, y: 0 };
      rotate.set(0);
    }, 200);

    setTimeout(() => {
      setDustCloud(prev => ({ ...prev, visible: false }));
    }, 800);
  };

  // drawn straight on the page (portal), so the top bar and the footer can't cover it (2026-11-19)
  return createPortal(
    <>
      <DustCloud x={dustCloud.x} y={dustCloud.y} isVisible={dustCloud.visible} />

      {/* Collision Effects */}
      <AnimatePresence>
        {collisions.map(c => (
          <motion.div
            key={c.id}
            initial={c.type === 'ripple' ? { opacity: 0.8, scale: 0.5 } : { opacity: 1, scale: 0.5, rotate: Math.random() * 360 }}
            animate={c.type === 'ripple' ? { opacity: 0, scale: 3 } : { opacity: 0, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: c.type === 'ripple' ? 5 : 1, ease: "easeOut" }}
            className={`fixed z-40 pointer-events-none ${
              c.type === 'ripple' 
                ? 'rounded-[100%] border-4 border-blue-400/50' 
                : 'text-4xl drop-shadow-lg emoji-display'
            }`}
            style={{ 
              left: c.x + 40, 
              top: c.type === 'ripple' ? c.y + 80 : c.y + 40, 
              width: c.type === 'ripple' ? 80 : 'auto', 
              height: c.type === 'ripple' ? 20 : 'auto', 
              x: "-50%", 
              y: "-50%" 
            }}
          >
            {c.type === 'crack' && '💥'}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Confetti Effects */}
      <AnimatePresence>
        {confetti.map(c => (
          <motion.div
            key={c.id}
            initial={{ opacity: 1, x: c.x - 6, y: c.y - 6, scale: 0.5 }}
            animate={{ 
              opacity: 0, 
              x: c.tx - 6, 
              y: c.ty - 6, 
              scale: 1, 
              rotate: 360 
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="fixed z-50 pointer-events-none w-3 h-3 rounded-sm"
            style={{ backgroundColor: c.color, left: 0, top: 0 }}
          />
        ))}
      </AnimatePresence>

      {/* Sparkle Effects */}
      <AnimatePresence>
        {sparkles.map(s => (
          <motion.div
            key={s.id}
            initial={{ opacity: 1, scale: 0.5, x: s.x - 12, y: s.y - 12 }}
            animate={{ opacity: 0, scale: 1.5, x: s.tx - 12, y: s.ty - 12 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.5, ease: "easeOut" }}
            className="fixed z-40 pointer-events-none text-2xl drop-shadow-lg emoji-display"
            style={{ left: 0, top: 0 }}
          >
            ✨
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Jump Effects */}
      <AnimatePresence>
        {jumpEffects.map(j => (
          <motion.div
            key={j.id}
            initial={{ opacity: 0.8, scale: 0.5, y: 0 }}
            animate={{ opacity: 0, scale: 2, y: 20 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="fixed z-40 pointer-events-none rounded-full bg-white/40 blur-sm"
            style={{ 
              left: j.x, 
              top: j.y, 
              width: 40, 
              height: 10, 
              x: "-50%", 
              y: "-50%" 
            }}
          />
        ))}
      </AnimatePresence>

      {/* Click Effects */}
      <AnimatePresence>
        {clickEffects.map(effect => (
          <motion.div
            key={effect.id}
            initial={{ opacity: 1, scale: 0.5, y: 0 }}
            animate={{ opacity: 0, scale: 2, y: -50 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="fixed pointer-events-none z-50 text-2xl select-none emoji-display"
            style={{
              left: effect.x - 15,
              top: effect.y - 15,
              color: effect.color,
              textShadow: `0 0 10px ${effect.color}`
            }}
          >
            {effect.emoji}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Islamic Text Modal / Bubble */}
      <AnimatePresence>
        {isHidden && currentDua && isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-card/95 backdrop-blur-md border-2 border-primary/50 shadow-2xl rounded-3xl p-8 md:p-12 max-w-2xl w-full text-center pointer-events-auto">
              <p className="text-2xl md:text-4xl font-bold text-primary leading-relaxed mb-8">
                {currentDua}
              </p>
              <div className="text-6xl mb-4 animate-bounce emoji-display">🐣</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reset Button */}
      <AnimatePresence>
        {isHidden && isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
          >
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-full shadow-lg hover:bg-primary/90 hover:scale-105 transition-all active:scale-95 flex items-center gap-2"
            >
              <span>إعادة ظهور الكتكوت</span>
              <span className="text-xl emoji-display">🐣</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The Chick */}
      {!isHidden && (
        <motion.div
          id="animated-chick"
          style={{ 
            x, 
            y, 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            zIndex: 52, 
            touchAction: 'none' 
          }}
          drag={dragEnabled}
          dragMomentum={false}
          dragConstraints={{ 
            top: 0, 
            left: 0, 
            right: typeof window !== 'undefined' ? window.innerWidth - 80 : 0, 
            bottom: typeof window !== 'undefined' ? floorY() - 100 : 0 
          }}
          dragElastic={0}
          onDragStart={() => {
            resetInactivityTimer();
            isDragging.current = true;
            setDraggingState(true);
            isFrozen.current = false;
            vel.current = { x: 0, y: 0 };
            rotate.set(0);

            setIsParalyzed(false);
            if (paralysisTimer.current) clearTimeout(paralysisTimer.current);

            if (eggTimer.current) clearTimeout(eggTimer.current);
            eggTimer.current = setTimeout(() => {
              setIsEgg(true);
            }, 1000);

            grabTimer.current = setTimeout(() => {
              setDragEnabled(false);
              setDraggingState(false);
              isDragging.current = false;
              
              if (eggTimer.current) clearTimeout(eggTimer.current);
              setIsEgg(false);
              
              vel.current = { x: (Math.random() - 0.5) * 30, y: -30 };
              triggerJumpEffect(x.get() + 40, y.get() + 80);
              handleEscape(x.get() + 40, y.get() + 40);
              
              const enableDrag = () => {
                setDragEnabled(true);
                window.removeEventListener('pointerup', enableDrag);
                window.removeEventListener('touchend', enableDrag);
              };
              window.addEventListener('pointerup', enableDrag);
              window.addEventListener('touchend', enableDrag);
            }, 3000);
          }}
          onDragEnd={(e, info) => {
            clearTimeout(grabTimer.current);
            
            if (eggTimer.current) clearTimeout(eggTimer.current);
            setIsEgg(false);

            if (!dragEnabled) return;

            isDragging.current = false;
            setDraggingState(false);
            vel.current = { 
              x: Math.max(-40, Math.min(40, info.velocity.x / 40)), 
              y: Math.max(-40, Math.min(40, info.velocity.y / 40)) 
            };
            triggerJumpEffect(x.get() + 40, y.get() + 80);

            if (Math.abs(vel.current.x) > 15 || Math.abs(vel.current.y) > 15) {
              handleEscape(x.get() + 40, y.get() + 40);
            }
          }}
          onClick={handleClick}
        >
          <motion.div style={{ rotate }} className="relative flex flex-col items-center justify-center w-20 h-20">
            <AnimatePresence>
              {localTitle && draggingState && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-full mb-2 whitespace-nowrap bg-card/90 backdrop-blur-sm border border-border/50 px-3 py-1.5 rounded-xl text-xs md:text-sm font-bold text-primary shadow-md pointer-events-none z-50"
                >
                  {localTitle}
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-card/90 border-b border-r border-border/50 rotate-45" />
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {isHappy && !draggingState && !isBoosted && !isParalyzed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: -10 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute -top-8 left-1/2 -translate-x-1/2 text-2xl drop-shadow-lg z-50 pointer-events-none flex gap-1"
                >
                  <motion.span className="emoji-display" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}>❤️</motion.span>
                  <motion.span className="emoji-display" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.3, ease: "easeInOut" }}>✨</motion.span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {isBoosted && !isParalyzed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute -top-4 -right-2 text-3xl drop-shadow-lg z-50 pointer-events-none emoji-display"
                >
                  💢
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {isParalyzed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1.2, rotate: 360 }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ duration: 0.6, rotate: { repeat: Infinity, duration: 0.2, ease: "linear" } }}
                  className="absolute -top-8 left-1/2 -translate-x-1/2 text-3xl drop-shadow-lg z-50 pointer-events-none emoji-display"
                >
                  🌀
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {draggingState && !isParalyzed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 2,
                    rotate: [-20, 20, -20]
                  }}
                  transition={{ 
                    scale: { duration: 3, ease: "easeIn" },
                    rotate: { repeat: Infinity, duration: 0.05 },
                    opacity: { duration: 0.2 }
                  }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute -top-6 -left-6 text-4xl drop-shadow-lg z-50 pointer-events-none emoji-display"
                >
                  ‼️
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              animate={
                isParalyzed 
                  ? { scale: 0.85, rotate: 0, x: [-2, 2, -2] }
                  : draggingState 
                    ? { rotate: [-15, 15, -15], scale: 1.1, x: 0 } 
                    : { rotate: 0, scale: 1, x: 0 }
              }
              transition={
                isParalyzed
                  ? { x: { repeat: Infinity, duration: 0.05 }, scale: { type: 'spring', stiffness: 400, damping: 15 } }
                  : draggingState 
                    ? { repeat: Infinity, duration: 0.1 } 
                    : { type: 'spring', stiffness: 300, damping: 20 }
              }
              className="cursor-grab active:cursor-grabbing relative flex items-center justify-center w-full h-full"
            >
              <AnimatePresence>
                {isEgg ? (
                  <motion.span
                    key="egg"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute text-5xl md:text-6xl drop-shadow-md filter select-none emoji-display"
                  >
                    🥚
                  </motion.span>
                ) : (
                  <motion.span
                    key="chick"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute text-5xl md:text-6xl drop-shadow-md filter select-none emoji-display"
                  >
                    🐣
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </>,
    document.body
  );
};

export default AnimatedChick;