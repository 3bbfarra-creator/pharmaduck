// The taps, the answer, the hops and the wordmark are on the music's beat (2.45 + n * 0.4078).
// Every moment of video 2, in seconds. The picture, the capture of the game and cues.json all read this file.
export const DUR = 18.6;
export const CAP0 = 2.0;                                  // the capture's first frame
export const T = {
  lamp: 0, open: 0.3, bang: 0.62, hop: 0.72,              // the doors swing, hit the wall, she jumps
  leave: 1.95, land: 2.55,                                // through the doorway; she lands beside the phone
  phone: 2.45, scroll1: 3.95, drug: 5.3, go: 6.11, dose: 7.74,   // the phone stops; the three taps
  clock: 8.4, better: 10.1, card: 11.42,                  // «بعد يومين», the numbers go down, the game's answer (as captured)
  drop: 13.35, hop1: 13.86, hop2: 14.27,                  // the phone goes, she takes the middle
  gather: 14.75, take: 15.05, logo: 15.5, lock: 15.68, shine: 16.25,
};
export const LINES = { hook: [0, 1.95], who: [2.35, 4.7], pick: [4.9, 8.2], see: [9.4, 13.1], ok: [13.6, 15.1] };
// the event list for the sound: [time, what moves, kind, strength 0..1]
export const CUES = [
  [T.open, 'the doors swing open', 'door', 0.8],
  [T.bang, 'the doors hit the wall', 'hit', 1],
  [T.hop + 0.3, 'she lands from the startle', 'step', 0.5],
  [T.leave + 0.1, 'through the doorway, the phone comes up', 'whoosh', 0.7],
  [T.phone, 'the phone stops', 'thump', 0.7],
  [T.land + 0.45, 'monitor alarm', 'beep', 0.4],
  [T.drug, 'tap on the drug', 'tap', 0.7],
  [T.go, 'tap on propose', 'tap', 0.7],
  [T.dose, 'tap on the dose', 'tap', 0.7],
  [T.clock, 'two days pass', 'clock', 0.5],
  [T.card, 'the answer is right', 'chime', 0.8],
  [T.drop, 'the phone drops away', 'whoosh', 0.5],
  [T.hop1, 'she lands in the middle', 'step', 0.7],
  [T.hop1 + 0.04, 'she celebrates', 'quack', 0.6],
  [T.logo, 'the wordmark hits', 'logo', 1],
  [T.shine + 0.3, 'light crosses the wordmark', 'shine', 0.4],
];
