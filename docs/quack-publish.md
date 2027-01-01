# Publishing Quack to pharmaduck.com

Nothing here runs before the owner writes «انشر». Quack then reaches the real site for developers alone (`DUCK_OPEN = "dev"`); he opens it to students
with the switch on /dev.

1. Before: the fixed exam has 0 dangerous and fewer than 5 medium mistakes; his word on the sources that wait; the pharmacist's review of the doses.
2. Merge `staging` into `main`. `deploy.yml` then
   - builds the site and drops Quack's kept answers on changed notes (none the first time),
   - makes the tables, deploys the worker beside its database (WEUR) and copies the AI keys onto it,
   - copies the library, the vectors, the prepared answers and the corrections from the test database (`workers/transfer/duck-live.mjs go`, about
     25,000 rows of D1's free 100,000 a day), then makes the vectors still missing.
3. The same day, on `staging` (both sites use the same keys): in `staging.yml` `DUCK_DEV_SHARE:0.2` and `DUCK_SHARE:0.2`, and the night's cron
   `* 0-6 * * *`; `DUCK_VERCEL:off` goes when he says so.
4. Try on pharmaduck.com with a developer's account: a question from the notes, a dose, a follow-up, a presentation. Then the switch on /dev.
5. After: `duck-read.yml` on `main` copies what changes in the library to the real database every 6 hours (`refresh`).

Back: the switch on /dev hides Quack at once; nothing else on the site depends on it.
