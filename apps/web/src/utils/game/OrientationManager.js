// Strictly handles visual layout state changes.
// NO game logic, speeds, or properties should depend on these values.
let currentOrientation = localStorage.getItem('game_orientation') || 'LANDSCAPE';
const listeners = new Set();

export const setOrientation = (mode) => {
  currentOrientation = mode;
  localStorage.setItem('game_orientation', mode);
  // Notify listeners (UI components) of the layout change
  listeners.forEach(cb => cb(mode));
};

export const getOrientation = () => currentOrientation;

export const subscribeToOrientationChange = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};