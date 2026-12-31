/* A trial, on the test site only (owner, 2026-12-31: «هنا ما نقدر نحلها ونخلي كل طالب ياخد 200؟»): Kilo's free models count 200 requests an hour for each
   address with no key, so the student's own browser asks one of them instead of our server. The worker searches, writes the prompt and hands it over
   (`need`); what comes back from here goes to it again (`wrote`) and passes every check an answer of ours passes. Nothing is kept for other students.
   Turned on by /ask-duck?kilo=<model id>, off by ?kilo=0 */
const K = 'pd_kilo', URL_K = 'https://api.kilo.ai/api/gateway/chat/completions';
export function kiloModel() {
  if (!import.meta.env.VITE_TEST_SITE) return '';
  try {
    const p = new URLSearchParams(window.location.search).get('kilo');
    if (p !== null) sessionStorage.setItem(K, p === '0' ? '' : p);
    return sessionStorage.getItem(K) || '';
  } catch { return ''; }
}
export async function kiloWrite({ sys, prompt, max }, model) {
  const t = Date.now(), r = await fetch(URL_K, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(30000),
    body: JSON.stringify({ model, messages: [{ role: 'system', content: sys }, { role: 'user', content: prompt }], temperature: 0.2, max_tokens: max || 1800 }) });
  const x = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${x.slice(0, 160)}`);
  const m = (JSON.parse(x).choices || [{}])[0].message || {}, a = String(m.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  if (!a) throw new Error('empty');
  return { a, ms: Date.now() - t };
}
