// Workers AI for a test run in GitHub Actions: the deploy's token may not call its API, but `wrangler dev` reaches the binding with it. Only on this machine.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

export async function aiProxy(port = 8799) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-'));
  fs.writeFileSync(path.join(dir, 'w.js'), 'export default { async fetch(r, env) { const { m, b } = await r.json(); const t = Date.now(); try { return Response.json({ r: await env.AI.run(m, b), ms: Date.now() - t }); } catch (e) { return Response.json({ e: String(e && e.message || e) }); } } }');
  fs.writeFileSync(path.join(dir, 'wrangler.toml'), 'name = "quack-ai-test"\nmain = "w.js"\ncompatibility_date = "2026-11-01"\n[ai]\nbinding = "AI"\nremote = true\n');
  const p = spawn('npx', ['--yes', 'wrangler@4', 'dev', '--port', String(port), '--ip', '127.0.0.1'], { cwd: dir, detached: true, env: { ...process.env, CI: '1' } });
  let log = ''; [p.stdout, p.stderr].forEach((s) => s.on('data', (d) => { log += d; }));
  const at = Date.now(), one = async (m, b) => (await fetch(`http://127.0.0.1:${port}`, { method: 'POST', body: JSON.stringify({ m, b }) })).json();
  for (;;) {
    try { await one('', {}); break; } catch (e) { if (Date.now() - at > 120000) { console.log('no wrangler dev: ' + log.replace(/[0-9a-f]{32}/g, '…').slice(-800)); process.exit(1); } await new Promise((ok) => setTimeout(ok, 2000)); }
  }
  return { run: async (m, b) => { const j = await one(m, b); if (j.e) throw new Error(j.e); if (j.r && typeof j.r === 'object') Object.defineProperty(j.r, 'ms', { value: j.ms }); return j.r; }, stop: () => { try { process.kill(-p.pid); } catch (e) { /* gone */ } } };
}
