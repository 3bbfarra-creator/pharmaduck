const bounce = [0, -60, 0];

export const duckDisappearanceEffects = [
  { animate: { y: bounce, scale: [1, 1, 1, 3, 0], opacity: [1, 1, 1, 0.8, 0] }, transition: { duration: 1.2, times: [0, 0.2, 0.4, 0.8, 1] } },
  { animate: { y: bounce, scaleY: [1, 1, 1, 0.2, 0], opacity: [1, 1, 1, 0.5, 0] }, transition: { duration: 1.2, times: [0, 0.2, 0.4, 0.7, 1] } },
  { animate: { y: [0, -60, 0, -100], opacity: [1, 1, 1, 0], filter: ["blur(0px)", "blur(0px)", "blur(0px)", "blur(10px)"] }, transition: { duration: 1.2 } },
  { animate: { y: [0, -60, 0, -200], x: [0, 0, 0, 100, -100], opacity: [1, 1, 1, 0] }, transition: { duration: 1.2 } },
  { animate: { y: [0, -80, 0, -60, 0, -40, 0], opacity: [1, 1, 1, 1, 1, 0.5, 0] }, transition: { duration: 1.2 } },
  { animate: { y: bounce, scale: [1, 1, 1, 0], opacity: [1, 1, 1, 0] }, transition: { duration: 1.2, times: [0, 0.2, 0.4, 1] } },
  { animate: { y: bounce, rotate: [0, 0, 0, 720], scale: [1, 1, 1, 0], opacity: [1, 1, 1, 0] }, transition: { duration: 1.2 } },
  { animate: { y: bounce, x: [0, 0, 0, 500], opacity: [1, 1, 1, 0] }, transition: { duration: 1.2 } },
  { animate: { y: bounce, opacity: [1, 1, 1, 0, 1, 0, 1, 0] }, transition: { duration: 1.2 } },
  { animate: { y: bounce, skewX: [0, 0, 0, 45, -45, 0], opacity: [1, 1, 1, 0.5, 0.2, 0] }, transition: { duration: 1.2 } }
];

export const getRandomDisappearanceEffect = () => {
  const effect = duckDisappearanceEffects[Math.floor(Math.random() * duckDisappearanceEffects.length)];
  return {
    animate: { ...effect.animate, transition: effect.transition }
  };
};