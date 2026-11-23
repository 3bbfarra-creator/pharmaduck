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
