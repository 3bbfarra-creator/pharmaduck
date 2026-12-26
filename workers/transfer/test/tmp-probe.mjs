const U = 'https://ai-gateway.vercel.sh/v1', H = { Authorization: `Bearer ${process.env.AI_GATEWAY_API_KEY}`, 'Content-Type': 'application/json' };
const L = ['voyage/rerank-3-lite', 'voyage/rerank-3', 'voyage/rerank-2.5-lite', 'cohere/rerank-v5-fast', 'cohere/rerank-v4-fast', 'cohere/rerank-v3.5'];
console.log('KEY', !!process.env.AI_GATEWAY_API_KEY);
await Promise.all([...L, 'amazon/nova-micro'].map(async (m) => {
  const e = await fetch(`${U}/models/${m}/endpoints`).then((r) => r.text()).catch(String);
  let s = `== ${m}\n${e.slice(0, 1500)}\n`;
  if (/rerank/.test(m)) for (let k = 0; k < 9; k++) {
    const t = Date.now(), r = await fetch(`${U}/rerank`, { method: 'POST', headers: H, body: JSON.stringify({ model: m, query: 'ليش الـ warfarin بيتداخل مع vitamin K؟', documents: ['Warfarin blocks vitamin K epoxide reductase', 'Heparin activates antithrombin', 'Asthma is a chronic airway disease'], top_n: 3 }) }), x = await r.text();
    s += `${k} ${r.status} ${Date.now() - t}ms ${x.slice(0, k ? 200 : 900)}\n`;
    if (r.status !== 200) break;
  }
  console.log(s);
}));
