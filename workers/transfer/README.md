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

## Notifications (2026-11-28)

`src/push.js`: students tap «🔔 فعّل الإشعارات» in the site menu (`apps/web/src/lib/push.js`), the browser's push
address is kept in the D1 table `push_subs`, and `public/sw.js` shows the notification. Nothing is ever sent by
itself: only the **Send notification** workflow (`.github/workflows/notify.yml`) sends, either run by hand or by a push
to `main` whose commit message has a `Notify-Title:` line (plus optional `Notify-Body:` and `Notify-Url:`).

One-time setup (GitHub → Settings → Secrets and variables → Actions → Secrets):
- `VAPID_PRIVATE_KEY`: the private half of the key whose public half is `VAPID_PUBLIC_KEY` in `wrangler.toml`.
  Never put it in a file in the repo. Lost it? Make a new pair, put the new public half in `wrangler.toml`
  and the new private half here; everyone then has to tap the button again.
- `PUSH_ADMIN_TOKEN`: a long random password; whoever has it can send to every student.
- `ADMIN_EMAILS` (2026-12-05): the owner's «حسابي» email (comma-separated for more than one). The account must have
  confirmed it; that session then opens «لوحة الأدمن» at `/admin` (src/admin.js). Everybody else gets 404 there.

The next deploy (job `worker`) copies both onto the worker. Then to send: GitHub → Actions → Send notification →
Run workflow → title, text, page (e.g. `/interaction-or-safe`). It waits for a running deploy to finish first.

iPhone: works only from the app on the Home Screen (iOS 16.4+). Chrome on Android and desktop: works in the browser.
Students who turn notifications off are removed automatically on the next send.

## Accounts «حسابي» (2026-11-29)

`src/account.js`: the site's own accounts (username + password; email optional) and each account's progress
(`POST /acct/*`, tables `accounts`, `sessions`, `auth_codes`, `auth_tries` in `schema.sql`). Passwords are PBKDF2
hashes; tokens, recovery codes and email codes are stored as SHA-256 only.

Emails (confirm email, forgot password) go through [Resend](https://resend.com) once it is set up:
1. Resend → Domains → add `pharmaduck.com` and put the DNS records it shows at the domain's DNS provider.
2. Resend → API Keys → create one (sending access).
3. GitHub → Settings → Secrets and variables → Actions → Secrets: `RESEND_API_KEY` = that key. The next deploy copies
   it onto the worker. The sender is `MAIL_FROM` in `wrangler.toml`.

Without `RESEND_API_KEY` accounts still work: every new account gets a recovery code instead of an email code.

Profile photos (2026-11-30): `POST /acct/photo` stores a small JPEG/PNG/WebP (the site shrinks it to 160×160 first) in
table `acct_photo`; `GET /acct/pic/<id>` serves it. To remove one: GitHub → Actions → «Remove a profile photo» → the
username → Run (uses `PUSH_ADMIN_TOKEN`).
