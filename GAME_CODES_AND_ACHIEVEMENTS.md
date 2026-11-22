# Game Codes and Achievements Documentation

This document outlines all cheat codes, achievements, and the progress tracking methodology used throughout the application, sourced from `inventoryService.js`, `GameStateContext.jsx`, and `GameProgressManager.js`.

---

## 1. Cheat Codes

The application includes several secret codes that users can input to trigger specific effects, unlock items, or grant resources.

| Code / Keyword | System | Effect / Action | Activation Condition |
| :--- | :--- | :--- | :--- |
| **`PAPERPLANE`** | Inventory / Fun Page | Triggers 1000 'summaries_icon_clicks' internally. Unlocks the "بيست تيكنيشن ايفير ليفد" achievement. | Enter in the System Override code input. |
| **`SELECT ALL 1`** | Inventory / Fun Page | Grants all available texts across all rarities in the `TEXT_DATABASE`. | Enter in the System Override code input. |
| **`SELECT ALL 2`** | Inventory / Fun Page | Unlocks all inventory-related achievements immediately. | Enter in the System Override code input. |
| **`ABFEVLIVD77`** | Inventory / Fun Page | Triggers 1000 'summaries_icon_clicks' internally. Unlocks the "بيست تيكنيشن ايفير ليفد" achievement. | Enter in the System Override code input. |
| **`SHRTNMR77`** | Inventory / Fun Page | Triggers 60 'chick_catch' internally. Unlocks the "متنمر" achievement. | Enter in the System Override code input. |
| **`MEMECOIN`** | Game State Context | Grants the player 10,000 Coins in the mini-game. | Enter in the game's code redemption input. |

---

## 2. Achievements

Achievements are divided into two main categories: **Inventory / Fun Page Achievements** and **Mini-Game Achievements**. 

### 2.1 Inventory / Fun Page Achievements
Tracked via `inventoryService.js`.

| ID | Name | Unlock Condition | Target | Type | Achievement Text / Message |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `pharmacist` | الصيدلي الجامد | جمع 100% من النصوص المتاحة | 100 | `inventory` | لقد أثبتت جدارتك كصيدلي حقيقي! |
| `bully` | متنمر | الإمساك بالكتكوت لمدة دقيقة كاملة | 60 | `chick_catch` | سيب الكتكوت في حاله! |
| `duck_slayer` | مقطعة البطة وذيلها | الضغط على البطة 10000 مرة | 10000 | `duck_clicks` | ارحم البطة شوية! |
| `slide_addict` | مدمن سلايدات | عرض الملفات 100 مرة | 100 | `dashboard_views` | دحيح الدفعة وصل! |
| `mega_bully` | متنمر مليون | شل حركة الكتكوت لمدة دقيقة | 60 | `chick_paralyze` | الكتكوت بيستغيث! |
| `licensed_bully` | متنمر برخصة | تفعيل/إلغاء الكتكوت 100 مرة | 100 | `chick_toggle` | أنت مش وراك غير الكتكوت؟ |
| `impatient` | غير صبور بالمرة | تحديث البيانات 100 مرة | 100 | `refresh_clicks` | براحة على السيرفر! |
| `smurf` | سنفور | فتح الشرح 10 مرات | 10 | `tutorial_clicks` | لسه مش فاهم برضه؟ |
| `desperate` | يائس | تغيير اللغة 15 مرة | 15 | `lang_switch` | مش هتلاقي لغة تفهمك! |
| `annoyed` | متغاظ | مقاطعة فرحة الكتكوت 20 مرة | 20 | `chick_interrupt` | سيبه يفرح شوية! |
| `best_technician` | بيست تيكنيشن ايفير ليفد | الضغط على ايقونة الملخصات 1000 مرة | 1000 | `summaries_icon_clicks` | معلش تطلع فوق الطاولة تصلح البروجيكتور |
| `precious_for_precious` | الغالي للغالي | تجهيز نص فارمسي هب | 1 | `equip_pharmacy_hub` | Sugar Song to Bitter Step |
| `palestine_top` | فلسطين التوب | الحصول على نص "شو صار بتسجيل الحضور ؟" و "اخدنا علامة" | 1 | `palestine_top` | راحت عليك علامة الحضور |
| `changed_on_us` | تغيرت علينا | الحصول على نص "🤤" و "👈👉" | 1 | `changed_on_us` | عبفورتي غطس |
| `molokhia_method` | طريقة الملوخية | الحصول على نص "اكشن في البوتنشيل" و "انتو معانا ولا معاهم" | 1 | `molokhia_method` | مش عايز تعرف كيف بنقعد قعدة الكيمياء العامة ؟ |
| `mean_the_subject` | قصدي المادة* | تجهيز نص انت حامل | 1 | `equip_pregnant` | ايوا اعمل نفسك مصدوم |
| `still_for_sale` | على فكرة لسا للبيع | تجهيز نص سلايد مستخدم للبيع شبه جديد | 1 | `equip_used_slide` | دخيلك محتاج |
| `almost_there_orabi` | هانت يا عرابي | تجهيز نص باقي واحد عالدور | 1 | `equip_one_left` | يلا خلينا نفرح فيك |
| `waterfall_sorrow` | شلال احزان | الحصول على نص "شلال" و "احزان" | 1 | `waterfall_sorrow` | وملوش خزان |
| `dear_student` | عزيزي الطالب | تجهيز نص عليك تسديد ( 90 ) دينار | 1 | `equip_pay_90` | يرجى مراجعة الدائرة المالية لتسديد 90 دينار... |
| `cringe` | كرنج | تجهيز نص تخيل تحضر مصطلحات | 1 | `equip_cringe` | شو بتسوي هنا ؟ |
| `million_holder` | ممسك بمليون | تجهيز نص 📸 وامتلاك الواتس الذهبي | 1 | `equip_camera_own_whatsapp` | مين غيرك حيجيبلنا محتوى او حيرسبنا بالمادة |
| `really` | عنجد ؟ | تجهيز نص سكانر | 1 | `equip_scanner` | الواحد لما بينسخ الواجب بيغير فيه مش بيبعته زي ما هو... |
| `come_closer` | تعال قرب | الضغط على الكتكوت 200 مرة | 200 | `chick_clicks` | حفهمك غلطك بس |
| `colorful_buttons` | ازرار ملونة ؟ | Click "ان تكون صيدليا هو ان" buttons 20 times | 20 | `button_clicks` | اكيد فيه شي هنا |
| `whats_happening` | شو بيصير هنا | Click "ان تكون صيدليا هو ان" buttons 100 times | 100 | `button_clicks` | انا متأكد انه فيه شي هنا |
| `party` | حفلة | Open MEGA DUCK hidden button 1 time | 1 | `mega_duck_opens` | حفلةةةةةةةة |
| `what_does_it_want` | شو بده مني هاد | Open MEGA DUCK hidden button 10 times | 10 | `mega_duck_opens` | مش فاهم لسا |
| `hacker_since_day_one`| من يومي هكر | Open SYSTEM OVERRIDE hidden button 1 time | 1 | `system_override_opens` | جربت كود SHRTNMR77 |
| `abfara_blike` | عبفرا بلايك | Open SYSTEM OVERRIDE hidden button 10 times | 10 | `system_override_opens` | جربت كود ABFEVLIVD77 |

### 2.2 Game State Achievements
Tracked via `GameStateContext.jsx` and tied to actual mini-game completion.

| ID | Name | Requirement | Unlocks Items |
| :--- | :--- | :--- | :--- |
| `defeat_stage_1` | Defeat Stage 1 | Defeat the Stage 1 boss | Characters: `pharmacist`, `pharmacist_f`. Weapons: `book`, `tube` |
| `defeat_stage_2` | Defeat Stage 2 | Defeat the Stage 2 boss | Characters: `mouse`, `serpent`. Weapons: `darts`, `shotgun` |
| `defeat_stage_3` | Defeat Stage 3 | Defeat the Stage 3 boss | Characters: `dragon`, `legend`. Weapons: `plasma` |

---

## 3. Progress Tracking Methodology

### 3.1 Inventory & Fun Page Tracking (`inventoryService.js`)
Progress for the UI and Fun Page features is logged in a centralized tracker.
* **Storage**: Data is primarily stored in standard browser `localStorage` under `achievement_stats` (a JSON object mapping types to quantities) and `unlocked_achievements` (an array of completed achievement IDs).
* **Tracking Function**: `inventoryService.trackAction(actionType, amount = 1, absolute = false)`
  * `actionType`: The internal type mapping (e.g., `button_clicks`, `chick_catch`).
  * `amount`: The value to add or set.
  * `absolute`: If `true`, the stat is hard-set to the `amount` rather than incremented (useful for cheat codes or one-time equip triggers).
* **Evaluation**: Every time `trackAction` is called, the service loops through `ACHIEVEMENTS_DB`. If an achievement's ID is not in `unlocked_achievements` and the `stats[ach.type] >= ach.target`, it is pushed to the unlocked list, and a `CustomEvent('achievementUnlocked')` is dispatched to the window to trigger the UI toast notification.

### 3.2 Game Session Tracking (`GameStateContext.jsx` & `GameProgressManager.js`)
Progress inside the actual mini-games relies on a hybrid local-first, server-synced model.
* **Initialization**: The context attempts to load data from `GameProgressManager.loadLocalData()` which reads primarily from `megaDuckGameState` and various targeted `localStorage` keys (e.g., `gameProgress_coins`, `backpackGrid`).
* **Database Sync**: If a user is logged in via PocketBase (`pb.authStore.isValid`), their state syncs with the `game_progress` collection. A `progressRecordId` binds their local instance to the remote database.
* **Saving Progress (`saveProgress`)**: 
  1. The hook receives state updates.
  2. Updates are merged into the React Context state.
  3. `GameProgressManager.saveLocalData()` writes the snapshot to `localStorage`.
  4. An asynchronous request is fired to `pb.collection('game_progress').update(...)` to ensure persistence across devices.
* **Continuous Playtime Tracking**: An interval is set in `GameStateContext.jsx` that automatically increments `total_playtime` every 60 seconds.

### 3.3 Combinatory Progress Triggers
Some achievements rely on combinatorial checks rather than standard increments:
* **Text Combinations**: e.g., unlocking `waterfall_sorrow` requires the user to own *both* the "شلال" and "احزان" texts. This is verified natively inside `inventoryService.addOwnedText()` during text acquisition.
* **Equipment Verification**: `inventoryService.checkEquipAchievements()` checks the currently `wornText` against required thresholds (e.g., equipping "انت حامل" instantly tracks 1 towards `equip_pregnant`).