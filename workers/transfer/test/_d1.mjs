import { execSync } from 'node:child_process';
const o = execSync('npx --yes wrangler@4 d1 execute pharmaduck-test --remote --json -c wrangler.test.toml --command "SELECT 1"', { encoding: 'utf8' });
console.log(o.match(/"(?:served_by_region|served_by_colo|region)[^\n]*/g));
const i = execSync('npx --yes wrangler@4 d1 info pharmaduck-test --json -c wrangler.test.toml', { encoding: 'utf8' });
console.log(i.match(/"(?:running_in_region|created_in_region|read_replication|mode)[^\n]*/g));
