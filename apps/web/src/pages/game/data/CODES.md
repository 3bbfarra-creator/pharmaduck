# Mega Duck & Fun Page — Developer Code Reference

This file is a **developer-only** reference of every redeemable code in the game,
where it is entered, and what it does. It is intentionally **not** shown in the UI;
players must discover codes on their own.

Codes are case-insensitive (they are uppercased before matching). Some codes are
single-use per player (tracked in `localStorage` under `activated_codes` for the
Fun page, and `save.cheatCodesUsed` for Mega Duck).

---

## 1. Fun Page — System Override codes

Entered in the "SYSTEM OVERRIDE" panel on the Fun page (`/fun`), which appears
after the hidden trash-bin / chick-collision sequence. All codes are stored in
`apps/web/src/pages/FunPage.jsx` (`handleCodeSubmit`).

| Code                  | Effect                                                                                          | Repeatable |
|-----------------------|-------------------------------------------------------------------------------------------------|------------|
| `PAPERPLANE`          | Sets `summaries_icon_clicks` to 1000 (unlocks "بيست تيكنيشن ايفير ليفد" achievement).              | No         |
| `GIMMEALL 1`          | Grants **all** inventory texts of every rarity (replaces the old `SELECT ALL 1`).               | No         |
| `SCRAPE DOON 2`       | Unlocks **all** Fun-page achievements (replaces the old `SELECT ALL 2`).                        | No         |
| `I JUST WANT TO PLAY MAN` | Grants only two specific texts: `نص الصيدلي الجامدة` (Impossible) and `عليك تسديد ( 90 ) دينار` (Uncommon). | No  |
| `ABFEVLIVD77`         | Sets `summaries_icon_clicks` to 1000 (unlocks "بيست تيكنيشن ايفير ليفد" achievement).              | No         |
| `SHRTNMR77`           | Sets `chick_catch` to 60 (unlocks "متنمر" achievement).                                          | No         |

---

## 2. Mega Duck — Options screen cheat codes

Entered in the Options screen of the Mega Duck game (`/mega-duck`). All codes are
handled in `apps/web/src/pages/game/useGameSave.js` (`useCheatCode`). The canonical
list also lives in `apps/web/src/pages/game/data/gameData.js` under `CHEAT_CODES`.

| Code               | Effect                                                                                                                       | Repeatable |
|--------------------|------------------------------------------------------------------------------------------------------------------------------|------------|
| `TEST3001`         | Grants 9,000 coins.                                                                                                          | Yes        |
| `PASSINGMARK60`    | Grants 6,000 coins (one time only).                                                                                          | No         |
| `REVEALALLMOD`     | Unlocks every Codex entry (characters, weapons, monsters, bosses, upgrades, modifiers, activity). One time only.             | No         |
| `GIVEMEALL7772`    | Unlocks all non-locked characters, weapons, and stages. One time only.                                                       | No         |
| `DAPHARMADUCK772`  | Unlocks the secret legendary character **فارما ليجند** (Pharma Legend). One time only.                                       | No         |

---

## 3. Fun Page achievements tied to Mega Duck

The 21 achievements added in this update live in
`apps/web/src/services/inventoryService.js` (`ACHIEVEMENTS_DB`, ids prefixed
`md_`). They are unlocked through `inventoryService.trackAction(type, amount,
absolute)`, which Mega Duck calls from `useGameSave.js` and `GameStage.jsx`.

| Achievement id              | Track type                          | Target | Triggered by |
|-----------------------------|-------------------------------------|--------|---------------|
| `md_oh_shit`                | `mega_wave_complete`                | 1      | Completing any wave (startPrep / boss clear) |
| `md_relax`                  | `mega_waves_total`                  | 100    | Each completed wave increments by 1 |
| `md_no_life`                | `mega_stage_5_cleared`              | 1      | Clearing stage 5 |
| `md_enough`                 | `mega_stage_8_cleared`              | 1      | Clearing stage 8 |
| `md_analgesic_od`           | `mega_sedative_used`                | 50     | Using the المسكّن (sedative) consumable |
| `md_wrong_medicine`         | `mega_epinephrine_used`             | 10     | Using the الإبينفرين (epinephrine) consumable |
| `md_addict`                 | `mega_tubes_opened`                 | 100    | Cracking open a medicine tube |
| `md_stonks`                 | `mega_boons_sold`                   | 100    | Selling a boon |
| `md_stop_help`              | `mega_fallen_chars`                 | 5      | Number of stress-fallen characters (absolute) |
| `md_stonks_x100`            | `mega_boons_bought`                 | 100    | Buying a capsule from the shop |
| `md_golden_duck`            | `mega_legendary_boons_equipped`     | 3      | Equipping legendary boons (absolute count) |
| `md_violent_duck`           | `mega_monsters_killed`              | 1000   | Cumulative monster kills |
| `md_very_violent_duck`      | `mega_monsters_killed`              | 10000  | Cumulative monster kills |
| `md_not_just_job`           | `mega_equip_chinese_lad`            | 1      | Equipping الشاب الصيني |
| `md_falafel`                | `mega_equip_pharma_meal`            | 1      | Equipping فارما ميل |
| `md_pub_sec`                | `mega_equip_z_yuan`                 | 1      | Equipping زي يوان |
| `md_umamusume`              | `mega_equip_pharma_horse`           | 1      | Equipping فارما هورس |
| `md_survivalist`            | `mega_equip_pharma_crybaby`         | 1      | Equipping فارما كرايبيبي |
| `md_chill_pill`             | `mega_equip_pharma_otter`           | 1      | Equipping فارما أوتر |
| `md_organic`                | `mega_equip_butterfly`              | 1      | Equipping الفراشة weapon |
| `md_fight_science`          | `mega_equip_book`                   | 1      | Equipping الكتاب weapon |

---

## 4. Developers' codes (2026-12-13)

Developers make more codes on the site at `/dev/codes` («الأكواد والنصوص»), for either game, choosing what each one
gives. They are not listed here on purpose: the words live only on the server (`code:` tweaks, see `lib/devCodes.js`)
and are checked after the codes above. The same page adds new texts to «أن تكون صيدلياً».
