/* «ابني التحدي كامل» (owner, 2026-12-13): a moving scene for the sections that need one, with no AI.
   1. An existing scene: the site's 101 scenes are indexed by their own words (public/builder/scenes.json, made by
      scripts/pack-builder.py). A section that shares enough of a scene's distinctive words gets that scene, and the
      tab whose name it mentions.
   2. Otherwise one of four templates, played by public/challenge/scenes/steps.js on the owner's figure, diving into the
      organ its words name (scene 'tpl-<id>', its data in s.tpl):
        cycle   «الدورة»        a sequence (3 to 6 steps or a flow) whose words say it comes round (cycle, loop, recycling)
        steps   «الخطوات»       any other sequence
        compare «المقارنة»      a comparison table with two columns and at least two rows
        organ   «العضو المتأثر» a section about harm to one organ (toxicity, damage, adverse effects) with a short list of effects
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
const CYCLE = /\b(cycle|cyclic|loop|recycl|regenerat|turnover|round again|back to the start)/;
const HARM = /\b(toxic|damage|injur|adverse|side[- ]effect|failure|necros|poison|harm|lesion)/;
const organHits = (s) => { const t = norm(sectionText(s)); return ORGANS.reduce((n, [, re]) => n + (t.match(new RegExp(re.source, 'g')) || []).length, 0); };
const shortList = (s) => s.blocks.find((b) => (b.k === 'pts' || b.k === 'chips') && b.i.length >= 3 && b.i.length <= 6 && b.i.every((x) => String(x).split(/\s+/).length <= 8));
const NAMES = { steps: 'الخطوات', cycle: 'الدورة', compare: 'المقارنة', organ: 'العضو المتأثر' };
export const tplName = (s) => NAMES[(s && s.tpl && s.tpl.kind) || 'steps'];

/* the template for a section, or null. ar(en) gives the developer's Arabic for a short English phrase ('' when unknown) */
function templateOf(s, ar) {
  const base = { title: s.h || s.en, titleEn: s.en || '', organ: organOf(s) };
  const st = stepsOf(s);
  if (st) {
    const kind = CYCLE.test(norm(sectionText(s))) ? 'cycle' : 'steps';
    return { ...base, kind, tab: [NAMES[kind], kind === 'cycle' ? 'The cycle' : 'The steps'], steps: st.slice(0, 6).map((en) => [ar(en), en]) };
  }
  const vs = s.blocks.find((b) => b.k === 'vs' && b.th.length >= 3 && b.rows.length >= 2);
  if (vs) {
    const rows = vs.rows.filter((r) => r[0] && (r[1] || r[2])).slice(0, 4).map((r) => [ar(r[0]) || r[0], r[1] || '—', r[2] || '—']);
    if (rows.length >= 2) return { ...base, kind: 'compare', tab: [NAMES.compare, 'Side by side'], cols: [[ar(vs.th[1]), vs.th[1]], [ar(vs.th[2]), vs.th[2]]], rows };
  }
  const list = shortList(s);
  if (list && organHits(s) >= 2 && HARM.test(norm(sectionText(s)))) {
    return { ...base, kind: 'organ', tab: [NAMES.organ, 'The organ'], fx: list.i.slice(0, 5).map((en) => [ar(en), en]) };
  }
  return null;
}

// at most 2 scenes a chapter (owner, 2026-12-13: «56 مشهد، كل شي مخربط»): the site's own scenes first, by words shared, then templates
export const MAX_SCENES = 2;
export function pickScenes(ch, idx, arTitle) {
  const ar = (en) => { const a = arTitle ? arTitle(en) : null; return a && a.src !== 'translit' ? a.h : ''; };
  const cands = [];
  const taken = {};
  for (const s of ch.sections) {
    if (s.scene) { taken[s.ch || ''] = (taken[s.ch || ''] || 0) + 1; continue; }
    const mine = wordsOf(sectionText(s));
    let best = null, score = 0;
    for (const sc of idx || []) {
      const hits = sc.words.filter((w) => mine.has(w)).length;
      if (hits > score) { score = hits; best = sc; }
    }
    if (best && score >= 6) { cands.push({ s, site: best, score: 100 + score, mine }); continue; }
    const tpl = templateOf(s, ar);
    if (!tpl) continue;
    const n = (tpl.steps || tpl.rows || tpl.fx).length;
    cands.push({ s, tpl, score: n + (tpl.kind === 'compare' ? 0 : 2) });
  }
  const out = [];
  const used = new Set();
  cands.sort((x, y) => y.score - x.score).forEach((c) => {
    const k = c.s.ch || '';
    if ((taken[k] || 0) >= MAX_SCENES) return;
    if (c.site && used.has(c.site.name)) return;        // the same site scene once in a challenge
    taken[k] = (taken[k] || 0) + 1;
    const s = c.s;
    if (c.site) {
      used.add(c.site.name);
      const tab = c.site.tabs.find(([, en]) => c.mine.has(norm(en).split(' ')[0]) || norm(sectionText(s)).includes(norm(en)));
      s.scene = tab ? `${c.site.name}:${tab[2]}` : c.site.name;
      s.sceneSrc = 'site';
      out.push({ sec: s.id, kind: 'site', scene: s.scene, title: c.site.title, why: `${c.score - 100} كلمة مشتركة` });
      return;
    }
    const tpl = c.tpl;
    s.scene = `tpl-${hash(`${ch.slug || ch.en || ''}|${s.id}`)}`;
    s.tpl = tpl;
    s.sceneSrc = 'tpl';
    const n = (tpl.steps || tpl.rows || tpl.fx).length;
    out.push({ sec: s.id, kind: 'tpl', tpl: tpl.kind, scene: s.scene, title: s.h || s.en, why: `${NAMES[tpl.kind]}، ${n} ${tpl.kind === 'compare' ? 'صفوف' : tpl.kind === 'organ' ? 'تأثيرات' : 'خطوات'}، ${tpl.organ}` });
  });
  const order = new Map(ch.sections.map((s, i) => [s.id, i]));
  return out.sort((x, y) => order.get(x.sec) - order.get(y.sec));
}
