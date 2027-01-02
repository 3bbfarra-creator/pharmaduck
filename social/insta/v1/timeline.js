// Every moment of video 1, in seconds. The picture and cues.json both read this file.
import { rng } from '../lib/time.js';
export const DUR = 16.5;
export const RUN_W = 16;                                 // leg speed: a foot is down every π/16 s
export const T = {
  skid: 0.95, stop: 1.5,
  fall: 2.45,                                            // the first booklet hits the floor
  crouch: 5.3, take1: 5.62, stomp: 6.3,                  // the jump that throws the papers up
  cards: [7.15, 8.65, 10.15], flip: 0.2,                 // each card turns; its face shows after `flip`
  gather: 11.65, take2: 11.95, logo: 12.6, land: 12.78, shine: 13.35,
};
export const LINES = { who: [0, 2.15], lost: [2.75, 5.35] };
const r = rng(7);
// what falls: k = booklet | sheet, x/z where it rests, at = when it touches, lvl = height in its pile
export const PAPERS = [
  { k: 'b', x: 2.15, z: -1.5, at: T.fall, lvl: 0, c: 0 },
  { k: 'b', x: -2.2, z: -1.7, at: 3.05, lvl: 0, c: 1 },
  { k: 'b', x: 2.3, z: -1.55, at: 3.3, lvl: 1, c: 2 },
  { k: 'b', x: -2.1, z: -1.65, at: 3.6, lvl: 1, c: 0 },
  { k: 'b', x: 2.1, z: -1.5, at: 3.82, lvl: 2, c: 1 },
  { k: 'b', x: -2.3, z: -1.75, at: 4.1, lvl: 2, c: 2 },
  { k: 'b', x: 2.25, z: -1.6, at: 4.3, lvl: 3, c: 0 },
  ...[[-1.9, 1.5, 3.2], [1.5, 1.6, 3.4], [-0.5, 2.1, 3.7], [2.5, 0.9, 3.9], [-2.7, 0.5, 4.0], [0.7, 1.3, 4.15], [-1.2, -1.9, 3.5], [0.9, -2.1, 4.2], [-1.0, 1.7, 4.45], [2.0, 1.9, 4.55]]
    .map(([x, z, at]) => ({ k: 's', x, z, at, lvl: 0 })),
  { k: 'h', at: 4.72 },                                  // the one that lands on her head
].map((p, i) => ({ ...p, i, rot: (r() - 0.5) * 1.1, sway: 0.5 + r() * 0.7, ph: r() * 6, slot: i % 3, go: 0.02 + r() * 0.16, len: 0.5 + r() * 0.16 }));
export const arrive = (p) => T.stomp + p.go + p.len;
// the event list for the sound: [time, what moves, kind, strength 0..1]
export const CUES = [
  ...[1, 2, 3, 4].map((n) => [n * Math.PI / RUN_W, 'foot on the floor ' + n, 'step', 0.45]),
  [T.skid, 'she brakes', 'skid', 0.6],
  [T.fall, 'first booklet hits the floor', 'thump', 0.9],
  [T.fall + 0.17, 'she startles', 'quack', 0.6],
  [3.05, 'booklet on the left', 'thump', 0.6],
  [3.4, 'loose sheets come down', 'paper', 0.5],
  [3.82, 'booklet on the pile', 'thump', 0.7],
  [4.72, 'sheet lands on her head', 'paper', 0.55],
  [T.stomp, 'she lands hard, papers jump', 'hit', 1],
  [T.stomp + 0.32, 'papers fly into three piles', 'whoosh', 0.7],
  ...T.cards.map((c, i) => [c + T.flip / 2, 'card ' + (i + 1) + ' turns', 'card', 0.7]),
  [T.logo, 'cards slam into the wordmark', 'logo', 1],
  [T.shine + 0.3, 'light crosses the wordmark', 'shine', 0.4],
];
