export const duckAppearanceEffects = [
  { initial: { opacity: 0, rotate: -90, scale: 0.5 }, animate: { opacity: 1, rotate: 0, scale: 1 }, transition: { duration: 0.6, type: "spring", bounce: 0.5 } },
  { initial: { opacity: 0, y: -200 }, animate: { opacity: 1, y: 0 }, transition: { type: "spring", bounce: 0.6, duration: 0.8 } },
  { initial: { opacity: 0, x: -50, rotate: -20 }, animate: { opacity: 1, x: [50, -30, 20, -10, 0], rotate: 0 }, transition: { duration: 0.6, ease: "easeOut" } },
  { initial: { opacity: 0, scale: 0 }, animate: { opacity: 1, scale: 1 }, transition: { type: "spring", stiffness: 300, damping: 20 } },
  { initial: { opacity: 0, x: -300 }, animate: { opacity: 1, x: 0 }, transition: { type: "spring", stiffness: 100, damping: 12 } },
  { initial: { opacity: 0, x: 300 }, animate: { opacity: 1, x: 0 }, transition: { type: "spring", stiffness: 100, damping: 12 } },
  { initial: { opacity: 0, y: 100 }, animate: { opacity: 1, y: [0, -40, 0, -20, 0] }, transition: { duration: 0.8, ease: "easeOut" } },
  { initial: { opacity: 0, rotate: 720, scale: 0.1 }, animate: { opacity: 1, rotate: 0, scale: 1 }, transition: { duration: 0.8, ease: "easeOut" } },
  { initial: { opacity: 0, scale: 1.5 }, animate: { opacity: [0, 1, 0, 1, 0, 1], scale: 1 }, transition: { duration: 0.6, ease: "linear" } },
  { initial: { opacity: 0, y: 50, skewX: 30 }, animate: { opacity: 1, y: 0, skewX: 0 }, transition: { duration: 0.7, type: "spring" } }
];

export const getRandomAppearanceEffect = () => {
  const effect = duckAppearanceEffects[Math.floor(Math.random() * duckAppearanceEffects.length)];
  return {
    initial: effect.initial,
    animate: { ...effect.animate, transition: effect.transition }
  };
};