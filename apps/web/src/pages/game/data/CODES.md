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
| `DEVDUCK68` / `DEVDUCK70` | **Developers' and the owner's signed-in accounts only** (owner, 2026-12-21; test site and pharmaduck.com; anyone in local dev). Opens every character and weapon (secret ones too) and the whole codex, +50000 coins — **not the stages** (nor «بلا نهاية»). Works every time. | Yes        |
| `GOLDENWHATS40`    | Opens the weapon **الواتس الذهبي** — only once stage 40 is cleared (shown in a pop-up then). Tracks `mega_code_whats`.         | No         |
| `JAMED60`          | Opens the character **الصيدلي الجامد** — only once stage 60 is cleared (shown in a pop-up then). Tracks `mega_code_jamed`.     | No         |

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

### Stages 21–70 (2026-12-19)

29 more `md_` entries. Stage clears use the generic `mega_stage_<id>_cleared` (any stage above 20, from
`applyStageResult`); the rest come from the stage rules in `stageRules.js` (`A.track`) or from `useGameSave.js`.

| Achievement id      | Track type                 | Target | Triggered by |
|---------------------|----------------------------|--------|---------------|
| `md_synapse`        | `mega_stage_21_cleared`    | 1      | Clearing stage 21 |
| `md_dopamine`       | `mega_stage_26_cleared`    | 1      | Clearing stage 26 |
| `md_slippery`       | `mega_stage_40_cleared`    | 1      | Clearing stage 40 |
| `md_graduated`      | `mega_stage_68_cleared`    | 1      | Clearing stage 68 |
| `md_golden_whats`   | `mega_code_whats`          | 1      | Code `GOLDENWHATS40` |
| `md_stone_face`     | `mega_code_jamed`          | 1      | Code `JAMED60` |
| `md_antidote`       | `mega_antidote_right`      | 5      | Right antidote picked in stage 44 |
| `md_sar`            | `mega_sar_five`            | 1      | Five SAR changes in stage 54 |
| `md_wrong_receptor` | `mega_wrong_receptor`      | 100    | Hits with the wrong symbol in stage 55 |
| `md_side_products`  | `mega_side_products`       | 1      | 10 side products in stage 56 |
| `md_first_pass`     | `mega_firstpass_clean`     | 1      | A wave of stage 58 with nothing lost |
| `md_excreted`       | `mega_excreted`            | 1      | Stage 60 cleared without a power orb |
| `md_right_rx`       | `mega_right_rx_killed`     | 10     | Killing ✅ monsters in stage 63 |
| `md_baby_safe`      | `mega_baby_safe`           | 1      | Stage 65 cleared without the little duck being hit |
| `md_falls`          | `mega_falls`               | 50     | Falls in stage 66 |
| `md_hba1c`          | `mega_hba1c`               | 1      | Stage 67 cleared with the sugar in range |
| `md_exam_ten`       | `mega_exam_correct`        | 10     | Right answers in stage 68 |
| `md_exam_wrong`     | `mega_exam_first_wrong`    | 1      | Wrong first answer in stage 68 |
| `md_back_row`       | `mega_equip_back_row`      | 1      | Equipping سكان اخر القاعة |
| `md_coffee_diet`    | `mega_equip_coffee_diet`   | 1      | Equipping دايت القهوة |
| `md_shush`          | `mega_equip_shush`         | 1      | Equipping بنفع تسكت |
| `md_china`          | `mega_china_survived`      | 1      | Clearing a stage with كله صيني after 3 broken stats |
| `md_man_up`         | `mega_manup_boss`          | 1      | Killing a boss with خليك زلمي |
| `md_all_weapons`    | `mega_all_weapons`         | 1      | Owning every weapon |
| `md_boss_losses`    | `mega_boss_losses`         | 20     | Losing in the boss wave |
| `md_career`         | `mega_stage_70_cleared`    | 1      | Clearing stage 70, the last one |
| `md_lasa`           | `mega_lasa_right`          | 30     | Right drug dispensed in stage 69 |
| `md_customers`      | `mega_customers_served`    | 50     | Customers walked to the counter in stage 70 |
| `md_no_customer_lost` | `mega_no_customer_lost`  | 1      | Stage 70 cleared, 5+ served and none lost |
| `md_daily`          | `mega_daily_won`           | 7      | «تحدي اليوم» won 7 times (the 600 🪙 comes once a day) |
| `md_endless`        | `mega_endless_best`        | 30     | Wave 30 in «بلا نهاية» (absolute: best wave) |
| `md_combo`          | `mega_combo_played`        | 10     | A run with a character and its own weapon (`data/combos.js`) |

---

## 4. Developers' codes (2026-12-13)

Developers make more codes on the site at `/dev/codes` («الأكواد والنصوص»), for either game, choosing what each one
gives. They are not listed here on purpose: the words live only on the server (`code:` tweaks, see `lib/devCodes.js`)
and are checked after the codes above. The same page adds new texts to «أن تكون صيدلياً».
