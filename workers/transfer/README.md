# Transfer Worker

Short codes for «نقل تقدمي». Runs free on Cloudflare (Workers + D1).
Not part of the Bun workspace, so it does not change `bun.lock`.

## First deploy

```bash
cd workers/transfer
npx wrangler login
npx wrangler d1 create pharmaduck-transfer        # copy the database_id into wrangler.toml
npx wrangler d1 execute pharmaduck-transfer --remote --file=schema.sql
npx wrangler deploy                               # prints https://pharmaduck-transfer.<you>.workers.dev
```

Then on GitHub → Settings → Secrets and variables → Actions → Variables:
`VITE_TRANSFER_URL` = the address `wrangler deploy` printed.

## Later

- New allowed site: edit `ALLOWED_ORIGINS` in `wrangler.toml`, then `npx wrangler deploy`.
- Test locally: `npx wrangler d1 execute pharmaduck-transfer --local --file=schema.sql && npx wrangler dev`

## Leaderboard (2026-11-26)

`src/leaderboard.js`: `POST /lb/submit` and `POST /lb/top` (Mega Duck and «أن تكون صيدلياً», this week and all time).
New table `lb_players` in `schema.sql`.

Deploy automatically from GitHub Actions (job `worker` in `.github/workflows/deploy.yml`):
1. Cloudflare dashboard → My Profile → API Tokens → Create Token → template «Edit Cloudflare Workers», and add the
   permission Account → D1 → Edit. Copy the token.
2. GitHub → Settings → Secrets and variables → Actions → Secrets: `CLOUDFLARE_API_TOKEN` = the token,
   `CLOUDFLARE_ACCOUNT_ID` = the account id (Cloudflare dashboard → Workers & Pages, right side).
3. Push to `main` (or run the workflow): it creates the table and deploys the worker.

By hand instead: `npx wrangler d1 execute pharmaduck-transfer --remote --file=schema.sql && npx wrangler deploy`.
