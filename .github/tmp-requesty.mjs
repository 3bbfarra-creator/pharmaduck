import fs from 'node:fs';
const K = process.env.REQUESTY_API_KEY, B = 'https://router.requesty.ai/v1';
if (!K) { console.log('NO KEY'); process.exit(0); }
const H = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K };
const l = (await (await fetch(B + '/models', { headers: H })).json().catch(() => ({}))).data || [];
console.log('LIST', l.length);
const g = l.find((x) => x.id === 'google/gemma-4-31b-it') || {}; console.log('LIST rest', JSON.stringify(g).slice(600));
const pic = 'data:image/jpeg;base64,' + fs.readFileSync('apps/web/public/og/base.jpg').toString('base64');
const sys = 'You are Quack, a pharmacy study duck. Answer in Palestinian Arabic, drug names in English, 5 short lines at most. Cite [1] after a sentence taken from it.';
const Q = [
  '[1] ACE inhibitors: in bilateral renal artery stenosis GFR depends on angiotensin II constricting the efferent arteriole; blocking it drops GFR and causes acute kidney injury.\n\nQuestion: ليش ACE inhibitors ممنوعة مع bilateral renal artery stenosis؟',
  'Question: مريضة حامل بالأسبوع 37 معها التهاب بول. هل nitrofurantoin مناسب إلها؟ ليش؟ وشو بديل؟'];
const go = async (model, extra, q, img) => {
  const t = Date.now(), n = `${model} ${JSON.stringify(extra)}${img ? ' PIC' : ''}`;
  try {
    const r = await fetch(B + '/chat/completions', { method: 'POST', headers: H, signal: AbortSignal.timeout(45000), body: JSON.stringify({ model, temperature: 0.2, max_tokens: 1800, messages: [{ role: 'system', content: sys }, { role: 'user', content: img ? [{ type: 'text', text: 'What text is in this picture? One line.' }, { type: 'image_url', image_url: { url: pic } }] : q }], ...extra }) });
    const s = await r.text(); let j = null; try { j = JSON.parse(s); } catch { /* text */ }
    const c = j && (j.choices || [])[0];
    const h = [...r.headers].filter(([k]) => /free|limit|cost|remain|reset|retry|provider/i.test(k)).map((x) => x.join('=')).join(' ');
    console.log(`== ${n} · ${r.status} · ${Date.now() - t} ms · ${JSON.stringify(j && j.usage)} · ${c && c.finish_reason} · ${h}\n${c ? c.message.content : s.slice(0, 500)}`);
  } catch (e) { console.log(`== ${n} · ${Date.now() - t} ms · ${e.message}`); }
};
const M = 'google/gemma-4-31b-it';
await Promise.all([[{ reasoning: { enabled: false } }, Q[0]], [{ thinking: { type: 'disabled' } }, Q[0]], [{ chat_template_kwargs: { enable_thinking: false } }, Q[1]], [{ reasoning_effort: 'minimal' }, Q[1]], [{ thinking_config: { thinking_level: 'minimal' } }, Q[1]], [{}, Q[1]]].map(([e, q]) => go(M, e, q)));
for (let i = 0; i < 2; i++) await go(M, {}, Q[i]);
