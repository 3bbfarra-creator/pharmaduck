import fs from 'node:fs';
const P = { vaaya: ['https://vaaya.ai/api/llm/v1/chat/completions', process.env.VAAYA_API_KEY], clod: ['https://api.clod.io/v1/chat/completions', process.env.CLOD_API_KEY] };
const pic = 'data:image/jpeg;base64,' + fs.readFileSync('apps/web/public/og/base.jpg').toString('base64');
const sys = 'You are Quack, a pharmacy study duck. Answer in Palestinian Arabic, drug names in English, 5 short lines at most. Cite [1] after a sentence taken from it.';
const q = '[1] ACE inhibitors: in bilateral renal artery stenosis GFR depends on angiotensin II constricting the efferent arteriole; blocking it drops GFR and causes acute kidney injury.\n\nQuestion: ليش ACE inhibitors ممنوعة مع bilateral renal artery stenosis؟';
const go = async (p, model, extra, img) => {
  const t = Date.now();
  if (!P[p][1]) return console.log(`== ${p} NO KEY`);
  try {
    const r = await fetch(P[p][0], { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + P[p][1] }, signal: AbortSignal.timeout(60000),
      body: JSON.stringify({ model, temperature: 0.2, max_tokens: 1800, messages: [{ role: 'system', content: img ? 'Reply in one line.' : sys }, { role: 'user', content: img ? [{ type: 'text', text: 'What text and objects are in this picture?' }, { type: 'image_url', image_url: { url: pic } }] : q }], ...extra }) });
    const s = await r.text(); let j = null; try { j = JSON.parse(s); } catch { /* text */ }
    const c = j && (j.choices || [])[0];
    console.log(`== ${p} ${model} ${JSON.stringify(extra)}${img ? ' PIC' : ''} · ${r.status} · ${Date.now() - t} ms · out ${j && j.usage && j.usage.completion_tokens} · ${c && c.finish_reason}\n${c ? c.message.content : s.slice(0, 400)}`);
  } catch (e) { console.log(`== ${p} ${model} ${JSON.stringify(extra)} · ${Date.now() - t} ms · ${e.message}`); }
};
const G = 'google/gemma-4-26b-a4b-it:free', D = 'deepseek/deepseek-v4.1-flash:free', O = 'openai/gpt-oss-120b:free';
await Promise.all([
  (async () => { for (const a of [[D, {}], [D, { reasoning: { enabled: false } }], [D, { reasoning_effort: 'none' }], [O, { reasoning_effort: 'low' }], [G, {}], [G, {}, true]]) await go('vaaya', ...a); })(),
  (async () => { for (const a of [['clod/gemma-4-31b-it', {}], ['clod/gemma-4-31b-it', { reasoning_effort: 'none' }], ['clod/qwen3p5-9b', { reasoning_effort: 'none' }], ['clod/gemma-4-31b-it', { reasoning_effort: 'none' }, true]]) await go('clod', ...a); })(),
]);
