// node grade.mjs name [ai: file of grades]: the found of a live run graded again by the code here, with narrow lists as the models write them
import fs from 'node:fs'; import { gradeStudies, aboutOf } from '/home/user/pharmaduck/workers/transfer/src/duckPropCheck.js';
const [,, name, asp] = process.argv, d = JSON.parse(fs.readFileSync(`prop-${name}.json`));
const about = aboutOf({ topic: d.topic, title: d.titleEn, rq: d.rqs && d.rqs.en, pop: d.pop, place: d.place, design: d.design, core: d.core, asp: asp ? JSON.parse(asp) : d.asp, area: d.area });
const old = new Map(d.found.map((s) => [s.k, s.g]));
const list = d.found.map(({ g, pl, ...s }) => s), ask = async (sys, p) => JSON.stringify({ g: p.split('\nStudies:\n')[1].split('\n').map((l, k) => [k + 1, 1]) });
const o = await gradeStudies(list, about, ask);
for (const s of o.list) console.log(s.g, '<-', old.get(s.k), s.pl || 0, s.pmid, s.t.slice(0, 130));
