import React, { useState, useEffect, useRef } from 'react';
import { m as motion } from 'framer-motion';   // m = motion without its features; LazyMotion in App.jsx loads them after the page shows
import { Play, Users, Sword, BookOpen, Backpack, ShoppingBag, Settings, HelpCircle, Coins, Sparkles, Trophy, Home, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MONSTERS, getCharacter, computeOverallCompletion } from './data/gameData.js';
const MONSTER_EMOJIS = MONSTERS.map(m => m.emoji);

// Bonus drops that occasionally appear with a label over the buttons
const BONUS_DROPS = [{
  emoji: '🪙',
  label: 'عملة'
}, {
  emoji: '🧬',
  label: 'أنبوب دواء'
}, {
  emoji: '🔮',
  label: 'كبسولة'
}, {
  emoji: '✨',
  label: 'تحسين'
}];

// Floating glowing orbs for a lively backdrop
const ORBS = [{
  color: '#fbbf24',
  size: 220,
  x: '8%',
  y: '18%',
  delay: 0
}, {
  color: '#f59e0b',
  size: 180,
  x: '78%',
  y: '12%',
  delay: 1.2
}, {
  color: '#eab308',
  size: 200,
  x: '70%',
  y: '70%',
  delay: 0.6
}, {
  color: '#facc15',
  size: 160,
  x: '15%',
  y: '72%',
  delay: 1.8
}];
export default function MainHub({
  save,
  onNavigate,
  onStartPlay
}) {
  const navigate = useNavigate();
  const char = getCharacter(save.equippedCharacter);
  const fallen = char?.canStress && (save.stress[char.id] || 0) >= 1;
  const stress = char?.canStress ? save.stress[char.id] || 0 : 0;
  const [drops, setDrops] = useState([]);
  const dropId = useRef(0);
  const overlayRef = useRef(null);
  const charRef = useRef(null);
  const buttonsRef = useRef(null);
  useEffect(() => {
    let raf;
    const spawn = () => {
      setDrops(prev => {
        if (prev.length >= 8) return prev; // cap at 8 to avoid lag
        const id = ++dropId.current;
        const isBonus = Math.random() < 0.25;
        const bonus = isBonus ? BONUS_DROPS[Math.floor(Math.random() * BONUS_DROPS.length)] : null;
        const emoji = bonus ? bonus.emoji : MONSTER_EMOJIS[Math.floor(Math.random() * MONSTER_EMOJIS.length)];
        const x = 4 + Math.random() * 92;
        const size = 18 + Math.floor(Math.random() * 36);
        // gentle varied fall speeds for smooth motion
        const fallSpeed = 130 + Math.random() * 130 + size * 0.4;
        const newItem = {
          id,
          emoji,
          x,
          y: -50,
          vy: fallSpeed,
          vx: (Math.random() - 0.5) * 25,
          size,
          label: bonus?.label,
          bounces: 0,
          age: 0,
          maxAge: 2.0
        };
        return [...prev, newItem];
      });
    };
    const spawnInterval = setInterval(spawn, 320);
    let lastTs = 0;
    const loop = ts => {
      if (!lastTs) lastTs = ts;
      let dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (dt > 0.05) dt = 0.05;
      const overlay = overlayRef.current;
      if (overlay) {
        const rect = overlay.getBoundingClientRect();
        const obstacles = [];
        if (charRef.current) {
          const cr = charRef.current.getBoundingClientRect();
          obstacles.push({
            left: cr.left,
            right: cr.right,
            top: cr.top,
            bottom: cr.bottom
          });
        }
        if (buttonsRef.current) {
          buttonsRef.current.querySelectorAll('button').forEach(b => {
            const br = b.getBoundingClientRect();
            obstacles.push({
              left: br.left,
              right: br.right,
              top: br.top,
              bottom: br.bottom
            });
          });
        }
        setDrops(prev => {
          if (!prev.length) return prev;
          const next = [];
          for (const d of prev) {
            d.vy += 18 * dt; // mild gravity for smoother fall
            d.y += d.vy * dt;
            d.x += d.vx * dt / rect.width * 100;
            if (d.x < 2) {
              d.x = 2;
              d.vx = Math.abs(d.vx);
            }
            if (d.x > 98) {
              d.x = 98;
              d.vx = -Math.abs(d.vx);
            }
            const dpx = d.x / 100 * rect.width;
            const dCenterX = rect.left + dpx;
            const dCenterY = rect.top + d.y;
            for (const ob of obstacles) {
              if (dCenterX > ob.left - d.size * 0.3 && dCenterX < ob.right + d.size * 0.3 && dCenterY > ob.top && dCenterY < ob.bottom) {
                d.y = ob.top - rect.top - d.size * 0.4;
                d.vy = -Math.abs(d.vy) * 0.45; // gentler bounce, stays alive longer
                d.vx = (Math.random() - 0.5) * 50;
                d.bounces = (d.bounces || 0) + 1;
                break;
              }
            }
            // disappear after 1.5s regardless of bounce
            d.age += dt;
            if (d.age >= d.maxAge) continue;
            if (d.y < rect.height + 100) next.push(d);
          }
          return next;
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      clearInterval(spawnInterval);
      cancelAnimationFrame(raf);
    };
  }, []);
  const buttons = [{
    id: 'play',
    label: 'العب',
    icon: Play,
    primary: true
  }, {
    id: 'characters',
    label: 'الشخصيات',
    icon: Users
  }, {
    id: 'weapons',
    label: 'الأسلحة',
    icon: Sword
  }, {
    id: 'codex',
    label: 'الموسوعة',
    icon: BookOpen
  }, {
    id: 'gear',
    label: 'المعدات',
    icon: Backpack
  }, {
    id: 'shop',
    label: 'الصيدلية',
    icon: ShoppingBag
  }];
  return <div className="md-hub min-h-[100dvh] pt-14 sm:pt-16 pb-10 sm:pb-12 px-4 flex flex-col items-center relative overflow-hidden" dir="rtl">
      {/* Lively animated background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <motion.div className="md-hub-bg absolute inset-0" style={{
        background: 'linear-gradient(135deg, #0a0a0a 0%, #050505 35%, #080808 65%, #0c0c0c 100%)'
      }} animate={{
        backgroundPosition: ['0% 0%', '100% 100%', '0% 0%']
      }} transition={{
        duration: 18,
        repeat: Infinity,
        ease: 'linear'
      }} />
        {/* floating glowing orbs */}
        {ORBS.map((o, i) => <motion.div key={i} className="absolute rounded-full blur-3xl" style={{
        width: o.size,
        height: o.size,
        left: o.x,
        top: o.y,
        background: o.color,
        opacity: 0.18
      }} animate={{
        y: [0, -28, 0],
        x: [0, 16, 0],
        scale: [1, 1.12, 1]
      }} transition={{
        duration: 7 + i,
        repeat: Infinity,
        ease: 'easeInOut',
        delay: o.delay
      }} />)}
        {/* subtle moving sparkles */}
        {Array.from({
        length: 14
      }).map((_, i) => <motion.div key={`sp${i}`} className="absolute text-primary/40" style={{
        left: `${i * 37 % 100}%`,
        top: `${i * 53 % 100}%`
      }} animate={{
        opacity: [0, 0.8, 0],
        scale: [0.5, 1.2, 0.5]
      }} transition={{
        duration: 3 + i % 4,
        repeat: Infinity,
        delay: i * 0.4
      }}>
            <Sparkles size={14} />
          </motion.div>)}
      </div>

      {/* coins top */}
      <div className="absolute top-4 left-4 z-30">
        <div className="flex items-center gap-1.5 bg-card/80 backdrop-blur border border-primary/40 rounded-full px-3 py-1.5 text-sm font-bold text-primary shadow-[0_0_15px_rgba(234,179,8,0.25)]">
          <Coins size={16} /> <span>{save.coins.toLocaleString()}</span>
        </div>
      </div>

      {/* tutorial + options top-right */}
      <div className="absolute top-4 right-4 z-30 flex gap-2">
        <button onClick={() => onNavigate('tutorial')} className="w-10 h-10 bg-card/80 backdrop-blur border border-primary/30 rounded-xl flex items-center justify-center text-foreground hover:bg-primary/15 hover:scale-105 transition-all">
          <HelpCircle size={20} />
        </button>
        <button onClick={() => onNavigate('options')} className="w-10 h-10 bg-card/80 backdrop-blur border border-primary/30 rounded-xl flex items-center justify-center text-foreground hover:bg-primary/15 hover:scale-105 transition-all">
          <Settings size={20} />
        </button>
      </div>

      {/* Title */}
      <motion.h1 initial={{
      opacity: 0,
      y: -20
    }} animate={{
      opacity: 1,
      y: 0
    }} className="text-2xl sm:text-3xl md:text-5xl font-black gold-gradient-text text-center mt-2 sm:mt-4 mb-1 z-10 drop-shadow-[0_0_25px_rgba(234,179,8,0.4)]">
        Mega Duck
      </motion.h1>
      <motion.p initial={{
      opacity: 0
    }} animate={{
      opacity: 1
    }} transition={{
      delay: 0.2
    }} className="text-xs sm:text-sm font-bold text-primary/80 mb-3 sm:mb-4 z-10 flex items-center gap-1.5"><Sparkles size={14} /> طريق التخرج مش سهل<Sparkles size={14} /></motion.p>

      {/* Overall completion counter */}
      {(() => {
      const comp = computeOverallCompletion(save);
      return <div className="z-10 mb-3 sm:mb-4 w-full max-w-md mx-auto">
            <div className="bg-card/80 backdrop-blur border border-primary/40 rounded-2xl px-4 py-2.5 shadow-[0_0_18px_rgba(234,179,8,0.25)]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-primary flex items-center gap-1.5"><Trophy size={14} /> الإنجاز الكلي</span>
                <span className="text-sm font-black gold-gradient-text">{comp.pct}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <motion.div initial={{
              width: 0
            }} animate={{
              width: `${comp.pct}%`
            }} transition={{
              duration: 0.8,
              ease: 'easeOut'
            }} className="h-full bg-gradient-to-r from-yellow-600 to-yellow-300 rounded-full" />
              </div>
              <div className="flex flex-wrap gap-x-2 gap-y-0.5 mt-1.5 justify-center">
                {comp.categories.map(c => <span key={c.label} className="text-[10px] text-muted-foreground whitespace-nowrap">{c.label} {c.got}/{c.total}</span>)}
              </div>
            </div>
          </div>;
    })()}

      {/* Mastery level + its bonuses, one row (2026-11-29: it used to be pushed up into the progress card and overlap it) */}
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="z-10 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 mb-1 sm:mb-2">
        <div className="flex items-center gap-1.5 bg-card/90 backdrop-blur border border-primary/50 rounded-full px-3 py-1 shadow-[0_0_15px_rgba(234,179,8,0.3)]">
          <Trophy size={14} className="text-primary" />
          <span className="text-[11px] font-bold text-primary">إتقان</span>
          <span className="text-sm font-black gold-gradient-text">{save.mastery || 0}</span>
        </div>
        <span className="text-[10px] font-bold text-yellow-400">+{((save.mastery || 0) * 0.4).toFixed(1)}% ضرر</span>
        <span className="text-[10px] font-bold text-cyan-400">+{((save.mastery || 0) * 0.5).toFixed(1)}% سرعة</span>
        <span className="text-[10px] font-bold text-green-400">+{((save.mastery || 0) * 1).toFixed(0)}% درع</span>
      </motion.div>

      {/* Character display with monster drops */}
      <div className="relative w-full max-w-md h-48 sm:h-64 flex items-center justify-center mb-3 sm:mb-6 z-10">
        {/* glowing aura behind character */}
        <motion.div animate={{
        scale: [1, 1.15, 1],
        opacity: [0.4, 0.7, 0.4]
      }} transition={{
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut'
      }} className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full blur-2xl pointer-events-none" style={{
        background: fallen ? 'rgba(120,120,120,0.4)' : 'radial-gradient(circle, rgba(234,179,8,0.5), rgba(245,158,11,0.25) 60%, transparent 70%)'
      }} />

        {/* monster drops (moved to full-screen overlay below) */}

        {/* depressing aura if fallen */}
        {fallen && <motion.div animate={{
        opacity: [0.3, 0.6, 0.3],
        scale: [1, 1.1, 1]
      }} transition={{
        duration: 3,
        repeat: Infinity
      }} className="absolute inset-0 rounded-full bg-gray-700/30 blur-2xl pointer-events-none" />}

        {/* active character (the Mastery line now sits in its own row above this box) */}
        <div className="relative flex flex-col items-center z-20">

          {/* active character hovering */}
          <motion.div ref={charRef} animate={{
          y: [0, -14, 0]
        }} transition={{
          repeat: Infinity,
          duration: 2.4,
          ease: 'easeInOut'
        }} className={`relative ${fallen ? 'grayscale opacity-50' : ''}`}>
            <motion.div animate={fallen ? {
            rotate: [0, -3, 3, 0]
          } : {}} transition={{
            repeat: Infinity,
            duration: 4
          }} className="text-7xl sm:text-8xl md:text-9xl drop-shadow-2xl">
              {char?.emoji || '🦆'}
            </motion.div>
            {fallen && <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl">💔</span>
              </div>}
          </motion.div>
        </div>

        {/* animated exhaustion meter directly under the active character */}
        {char?.canStress ? <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 z-10">
            <div className="flex items-center justify-between mb-1 px-0.5">
              <span className="text-[10px] font-bold text-muted-foreground">الإرهاق</span>
              <span className={`text-[10px] font-black ${fallen ? 'text-red-400' : 'text-muted-foreground'}`}>{Math.round(stress * 100)}%</span>
            </div>
            <motion.div className="relative h-2.5 bg-black/50 rounded-full overflow-hidden border border-border" animate={stress > 0.5 ? {
          boxShadow: ['0 0 6px rgba(239,68,68,0.4)', '0 0 14px rgba(239,68,68,0.8)', '0 0 6px rgba(239,68,68,0.4)']
        } : {}} transition={{
          duration: 1.2,
          repeat: Infinity,
          ease: 'easeInOut'
        }}>
              <motion.div className={`h-full rounded-full ${fallen ? 'bg-gradient-to-r from-red-800 to-red-500' : 'bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500'}`} initial={{
            width: 0
          }} animate={{
            width: `${stress * 100}%`
          }} transition={{
            duration: 0.6,
            ease: 'easeOut'
          }} />
              {/* shimmer overlay while not fallen */}
              {!fallen && stress > 0 && <motion.div className="absolute inset-0 rounded-full" style={{
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)'
          }} animate={{
            x: ['-100%', '200%']
          }} transition={{
            duration: 1.6,
            repeat: Infinity,
            ease: 'linear'
          }} />}
            </motion.div>
            {fallen && <motion.span animate={{
          opacity: [1, 0.4, 1]
        }} transition={{
          duration: 1,
          repeat: Infinity
        }} className="block text-center text-[10px] font-bold text-red-400 mt-1">
                سقطت من الإرهاق!
              </motion.span>}
          </div> : <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10">
            <motion.span animate={{
          opacity: [0.7, 1, 0.7]
        }} transition={{
          duration: 2.4,
          repeat: Infinity,
          ease: 'easeInOut'
        }} className="text-[10px] font-bold text-green-400 bg-black/40 rounded-full px-2 py-0.5">
              ♾️ لا تُصاب بالإرهاق
            </motion.span>
          </div>}
      </div>

      {/* character name */}
      <div className="text-center mb-3 sm:mb-6 z-10">
        <div className="font-bold text-base sm:text-lg text-foreground">{char?.name}</div>
      </div>

      {/* nav buttons */}
      <div ref={buttonsRef} className="grid grid-cols-3 gap-2 sm:gap-3 w-full max-w-md z-10">
        {buttons.map((b, i) => {
        const Icon = b.icon;
        return <motion.button key={b.id} initial={{
          opacity: 0,
          y: 20
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: 0.05 * i
        }} onClick={() => b.id === 'play' ? onStartPlay() : onNavigate(b.id)} className={`relative flex flex-col items-center gap-1 sm:gap-1.5 py-3 sm:py-4 rounded-2xl border-2 transition-all overflow-hidden ${b.primary ? 'border-primary bg-gradient-to-br from-primary/30 to-primary/10 text-primary hover:from-primary/40 hover:to-primary/20 shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 'border-border bg-card/70 text-foreground hover:border-primary/50 hover:bg-primary/10'}`}>
              {b.primary && <motion.span className="absolute inset-0 pointer-events-none" animate={{
            opacity: [0.3, 0.6, 0.3]
          }} transition={{
            duration: 2,
            repeat: Infinity
          }} style={{
            background: 'radial-gradient(circle at 50% 50%, rgba(234,179,8,0.25), transparent 70%)'
          }} />}
              <Icon size={22} className="relative z-10" />
              <span className="text-xs font-bold relative z-10">{b.label}</span>
            </motion.button>;
      })}
      </div>

      {/* leaderboard (2026-11-26) */}
      <button onClick={() => navigate('/leaderboard?game=mega')} className="md-hub-lb w-full max-w-md z-10 mt-2 sm:mt-3 flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-2xl border-2 font-black text-sm transition-all hover:scale-[1.01]" style={{ borderColor: '#A16207', background: 'linear-gradient(90deg, #1F1A07, #2A2208)', color: '#FACC15' }}>
        <span aria-hidden="true">🏆</span><span>المتصدرين</span>
      </button>

      {/* site buttons (the site top bar is hidden inside the game) */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 w-full max-w-md z-10 mt-2 sm:mt-3">
        <button onClick={() => navigate('/')} className="flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-2xl border-2 border-border bg-card/70 text-foreground hover:border-primary/50 hover:bg-primary/10 transition-all">
          <Home size={20} /><span className="text-xs font-bold">الموقع</span>
        </button>
        <button onClick={() => window.dispatchEvent(new Event('pd:menu'))} className="flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-2xl border-2 border-border bg-card/70 text-foreground hover:border-primary/50 hover:bg-primary/10 transition-all">
          <Menu size={20} /><span className="text-xs font-bold">القائمة</span>
        </button>
      </div>

      {/* floating drops overlay — physics-driven, varied speeds, bounce off buttons & character */}
      <div ref={overlayRef} className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
        {drops.map(d => <div key={d.id} className="absolute flex flex-col items-center gpu-accel" style={{
        left: `${d.x}%`,
        top: 0,
        transform: `translate(-50%, ${d.y}px)`,
        fontSize: d.size,
        opacity: Math.max(0, 1 - Math.max(0, d.age - 1.7) / 0.3)
      }}>
            <span style={{
          filter: 'drop-shadow(0 0 6px rgba(234,179,8,0.4))'
        }}>{d.emoji}</span>
            {d.label && <span className="text-[9px] font-bold text-primary bg-black/60 rounded px-1 mt-0.5 whitespace-nowrap">{d.label}</span>}
          </div>)}
      </div>

    </div>;
}