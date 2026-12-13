/* «ابني التحدي كامل» (owner, 2026-12-13): a moving scene for the sections that need one, with no AI.
   1. An existing scene: the site's 101 scenes are indexed by their own words (public/builder/scenes.json, made by
      scripts/pack-builder.py). A section that shares enough of a scene's distinctive words gets that scene, and the
      tab whose name it mentions.
   2. The «الخطوات» template: a section that is a sequence (steps or a flow, 3 to 6 of them) and that no scene fits gets
      scene 'tpl-<id>' with its own steps, played by public/challenge/scenes/steps.js on the owner's figure, diving into
      the organ its words name.
   Pure lists and definitions get no scene (CLAUDE.md). Every pick is listed for the developer to look at. */
const norm = (s) => String(s == null ? '' : s).toLowerCase();
const wordsOf = (s) => new Set(norm(s).match(/[a-z][a-z-]{2,}/g) || []);
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }

let IDX = null;
export async function loadSceneIndex() {
  if (IDX) return IDX;
  IDX = await fetch('/builder/scenes.json?v=20261213a').then((r) => (r.ok ? r.json() : [])).catch(() => []);
  return IDX;
}

const ORGANS = [
  ['brain', /\b(brain|cns|cerebr|seizure|epilep|neuron|dopamin|seroton|gaba|sedat|anxio|depress|psych|parkinson|alzheimer)/],
  ['heart', /\b(heart|cardi|myocard|angina|arrhythm|hypertens|blood pressure|beta[- ]?block|digoxin|atri|ventric)/],
  ['lung', /\b(lung|pulmon|asthma|copd|bronch|respirat|alveol|airway|inhal)/],
  ['liver', /\b(liver|hepat|cyp|bile|cirrho|metaboli[sz]|first[- ]pass|glucuronid|conjugat)/],
  ['kidney', /\b(kidney|renal|nephr|diuret|urine|glomerul|tubul|excret)/],
  ['stomach', /\b(stomach|gastric|ulcer|acid|proton pump|h2|reflux|pylori)/],
  ['gut', /\b(gut|intestin|bowel|colon|diarrh|constipat|absorp|oral)/],
  ['bone', /\b(bone|osteo|calcium|vitamin d|skeletal|fracture|lead)/],
  ['nerve', /\b(nerve|neuromusc|synap|acetylcholin|cholin|autonom|sympath|receptor|axon)/],
];
const sectionText = (s) => [s.en, s.h, ...s.blocks.flatMap((b) => (b.k === 'terms' ? b.i.flat() : b.k === 'vs' ? [...b.th, ...b.rows.flat()] : b.k === 'steps' ? b.i.map((x) => x.join(' ')) : b.k === 'key' ? [b.b] : (b.i || [])))].join(' ');
export const organOf = (s) => { const t = norm(sectionText(s)); const hit = ORGANS.map(([o, re]) => [o, (t.match(new RegExp(re.source, 'g')) || []).length]).sort((a, b) => b[1] - a[1])[0]; return hit && hit[1] ? hit[0] : 'nerve'; };

function stepsOf(s) {
  const b = s.blocks.find((x) => x.k === 'steps' && x.i.length >= 3) || s.blocks.find((x) => x.k === 'flow' && x.i.length >= 3);
  if (!b) return null;
  return b.k === 'steps' ? b.i.map(([t]) => t) : b.i;
}

/* the developer's Arabic for a step: the dictionary's title when it has one, else the English as it is */
export function pickScenes(ch, idx, arTitle) {
  const out = [];
  for (const s of ch.sections) {
    if (s.scene) continue;
    const mine = wordsOf(sectionText(s));
    let best = null, score = 0;
    for (const sc of idx || []) {
      const hits = sc.words.filter((w) => mine.has(w)).length;
      if (hits > score) { score = hits; best = sc; }
    }
    if (best && score >= 5) {
      const tab = best.tabs.find(([ar, en]) => mine.has(norm(en).split(' ')[0]) || norm(sectionText(s)).includes(norm(en)));
      s.scene = tab ? `${best.name}:${tab[2]}` : best.name;
      s.sceneSrc = 'site';
      out.push({ sec: s.id, kind: 'site', scene: s.scene, title: best.title, why: `${score} كلمة مشتركة` });
      continue;
    }
    const st = stepsOf(s);
    if (!st) continue;
    const steps = st.slice(0, 6).map((en) => { const a = arTitle ? arTitle(en) : null; return [a && a.src !== 'translit' ? a.h : '', en]; });
    s.scene = `tpl-${hash(`${ch.slug || ch.en || ''}|${s.id}`)}`;
    s.tpl = { title: s.h || s.en, titleEn: s.en || '', organ: organOf(s), tab: ['الخطوات', 'The steps'], steps };
    s.sceneSrc = 'tpl';
    out.push({ sec: s.id, kind: 'tpl', scene: s.scene, title: s.h || s.en, why: `${steps.length} خطوات، ${s.tpl.organ}` });
  }
  return out;
}
