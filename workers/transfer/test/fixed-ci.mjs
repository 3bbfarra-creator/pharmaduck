// The fixed exam from GitHub Actions (test/exam.run), in the real chat page: node test/fixed-ci.mjs <file of questions>:<from>-<to> …
// Each part runs beside the others and its answers are printed, to be read by hand. The children never get the providers' keys.
import { execSync, spawn } from 'node:child_process';
const T = new URL('.', import.meta.url).pathname, ROOT = T + '../../../', PW = '/tmp/pw';
const env = { PATH: process.env.PATH, HOME: process.env.HOME, BASE: process.env.BASE, NODE_PATH: PW + '/node_modules' }, sh = (c, cwd) => execSync(c, { cwd, env, stdio: ['ignore', 'ignore', 'inherit'] });
sh('npx --yes bun install', ROOT);
sh(`mkdir -p ${PW} && cd ${PW} && npm init -y && npm i playwright && npx playwright install --with-deps chromium`, ROOT);
const web = spawn('npx', ['vite', '--port', '3111'], { cwd: ROOT + 'apps/web', env: { ...env, VITE_TEST_SITE: '1', VITE_TRANSFER_URL: 'https://transfer.test' }, stdio: 'ignore', detached: true });
for (let i = 0; i < 60; i++) { try { await fetch('http://localhost:3111/'); break; } catch { await new Promise((ok) => setTimeout(ok, 1000)); } }
const run = (e, ...a) => new Promise((ok) => { let o = ''; const p = spawn('node', a, { cwd: T, env: e }); p.stdout.on('data', (d) => { o += d; }); p.stderr.on('data', (d) => { o += d; }); p.on('close', () => ok(o)); });
await Promise.all(process.argv.slice(2).map(async (x, i) => {
  const [, file, a, b] = x.match(/^(.+):(\d+)-(\d+)$/), e = { ...env, QS: './' + file }, dir = `/tmp/exam${i}`, log = await run(e, 'fixed100.mjs', dir, a, b);
  console.log(`\n===== ${x}\n${log}\n${await run(e, 'fixed100-read.mjs', dir, a, b)}`);
}));
process.kill(-web.pid);
