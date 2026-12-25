const K = process.env.RUNCRATE_API_KEY, B = 'https://api.runcrate.ai/v1';
if (!K) { console.log('NO KEY'); process.exit(0); }
const H = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K };
const l = await (await fetch(B + '/models', { headers: H })).json().catch(() => ({}));
const M = ['deepseek-ai/DeepSeek-V4.1-Flash', 'zai-org/GLM-5.3-Flash', 'zai-org/GLM-5.3', 'Qwen/Qwen3.8-Flash', 'openai/gpt-oss-120b'];
for (const m of (l.data || []).filter((x) => M.includes(x.id) || /free/i.test(x.id))) console.log('LIST', JSON.stringify(m).slice(0, 500));
const sys = 'You are Quack, a pharmacy study duck. Answer in Palestinian Arabic, drug names in English, 5 short lines at most. Cite [1] after a sentence taken from it.';
const Q = [
  '[1] ACE inhibitors: in bilateral renal artery stenosis GFR depends on angiotensin II constricting the efferent arteriole; blocking it drops GFR and causes acute kidney injury.\n\nQuestion: ليش ACE inhibitors ممنوعة مع bilateral renal artery stenosis؟',
  'Question: مريضة حامل بالأسبوع 37 معها التهاب بول. هل nitrofurantoin مناسب إلها؟ ليش؟ وشو بديل؟'];
const go = async (model, extra, q) => {
  const t = Date.now();
  try {
    const r = await fetch(B + '/chat/completions', { method: 'POST', headers: H, signal: AbortSignal.timeout(50000), body: JSON.stringify({ model, temperature: 0.2, max_tokens: 1800, messages: [{ role: 'system', content: sys }, { role: 'user', content: q }], ...extra }) });
    const s = await r.text(); let j = null; try { j = JSON.parse(s); } catch { /* text */ }
    const c = j && (j.choices || [])[0];
    const h = [...r.headers].filter(([k]) => /free|limit|cost|remain|reset|retry|provider|tier/i.test(k)).map((x) => x.join('=')).join(' ');
    console.log(`== ${model} ${JSON.stringify(extra)} · ${r.status} · ${Date.now() - t} ms · ${JSON.stringify(j && j.usage)} · ${c && c.finish_reason} · ${h}\n${c ? c.message.content : s.slice(0, 500)}`);
  } catch (e) { console.log(`== ${model} ${JSON.stringify(extra)} · ${Date.now() - t} ms · ${e.message}`); }
};
await Promise.all(M.map(async (m) => { await go(m, {}, Q[0]); await go(m, { reasoning_effort: m.includes('gpt') ? 'low' : 'none' }, Q[0]); await go(m, { reasoning_effort: m.includes('gpt') ? 'low' : 'none' }, Q[1]); }));
