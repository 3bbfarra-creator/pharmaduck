import { clearGifCache } from '@/utils/gifOptimizer.js';

export const RARITY_MAPPING = {
  'Common': 1,
  'Uncommon': 2,
  'Rare': 3,
  'Unique': 4,
  'Epic': 4,
  'Legendary': 5,
  'Impossible': 6
};

export const DIFFICULTY_MAPPING = {
  'easy': 1,
  'medium': 2,
  'hard': 3,
  'very hard': 4,
  'extreme': 5,
  'impossible': 6
};

export const DIFFICULTY_TRANSLATION = {
  'easy': 'سهل',
  'medium': 'متوسط',
  'hard': 'صعب',
  'very hard': 'صعب جداً',
  'extreme': 'مستحيل',
  'impossible': 'مستحيل'
};

export const ACHIEVEMENTS_DB = [
  { id: 'pharmacist', name: 'الصيدلي الجامد', condition: 'جمع 100% من النصوص المتاحة', message: 'لقد أثبتت جدارتك كصيدلي حقيقي!', target: 100, type: 'inventory' },
  { id: 'bully', name: 'متنمر', condition: 'الإمساك بالكتكوت لمدة دقيقة كاملة', message: 'سيب الكتكوت في حاله!', target: 60, type: 'chick_catch' },
  { id: 'duck_slayer', name: 'مقطعة البطة وذيلها', condition: 'الضغط على البطة 10000 مرة', message: 'ارحم البطة شوية!', target: 10000, type: 'duck_clicks' },
  { id: 'slide_addict', name: 'مدمن سلايدات', condition: 'عرض الملفات 100 مرة', message: 'دحيح الدفعة وصل!', target: 100, type: 'dashboard_views' },
  { id: 'mega_bully', name: 'متنمر مليون', condition: 'شل حركة الكتكوت لمدة دقيقة', message: 'الكتكوت بيستغيث!', target: 60, type: 'chick_paralyze' },
  { id: 'licensed_bully', name: 'متنمر برخصة', condition: 'تفعيل/إلغاء الكتكوت 100 مرة', message: 'أنت مش وراك غير الكتكوت؟', target: 100, type: 'chick_toggle' },
  { id: 'impatient', name: 'غير صبور بالمرة', condition: 'تحديث البيانات 100 مرة', message: 'براحة على السيرفر!', target: 100, type: 'refresh_clicks' },
  { id: 'smurf', name: 'سنفور', condition: 'فتح الشرح 10 مرات', message: 'لسه مش فاهم برضه؟', target: 10, type: 'tutorial_clicks' },
  { id: 'desperate', name: 'يائس', condition: 'تغيير اللغة 15 مرة', message: 'مش هتلاقي لغة تفهمك!', target: 15, type: 'lang_switch' },
  { id: 'annoyed', name: 'متغاظ', condition: 'مقاطعة فرحة الكتكوت 20 مرة', message: 'سيبه يفرح شوية!', target: 20, type: 'chick_interrupt' },
  { id: 'best_technician', name: 'بيست تيكنيشن ايفير ليفد', condition: 'الضغط على ايقونة الملخصات 1000 مرة', message: 'معلش تطلع فوق الطاولة تصلح البروجيكتور', target: 1000, type: 'summaries_icon_clicks' },
  { id: 'precious_for_precious', name: 'الغالي للغالي', condition: 'تجهيز نص فارمسي هب', message: 'Sugar Song to Bitter Step', target: 1, type: 'equip_pharmacy_hub' },
  { id: 'palestine_top', name: 'فلسطين التوب', condition: 'الحصول على نص "شو صار بتسجيل الحضور ؟" و "اخدنا علامة"', message: 'راحت عليك علامة الحضور', target: 1, type: 'palestine_top' },
  { id: 'changed_on_us', name: 'تغيرت علينا', condition: 'الحصول على نص "🤤" و "👈👉"', message: 'عبفورتي غطس', target: 1, type: 'changed_on_us' },
  { id: 'molokhia_method', name: 'طريقة الملوخية', condition: 'الحصول على نص "اكشن في البوتنشيل" و "انتو معانا ولا معاهم"', message: 'مش عايز تعرف كيف بنقعد قعدة الكيمياء العامة ؟', target: 1, type: 'molokhia_method' },
  { id: 'mean_the_subject', name: 'قصدي المادة*', condition: 'تجهيز نص انت حامل', message: 'ايوا اعمل نفسك مصدوم', target: 1, type: 'equip_pregnant' },
  { id: 'still_for_sale', name: 'على فكرة لسا للبيع', condition: 'تجهيز نص سلايد مستخدم للبيع شبه جديد', message: 'دخيلك محتاج', target: 1, type: 'equip_used_slide' },
  { id: 'almost_there_orabi', name: 'هانت يا عرابي', condition: 'تجهيز نص باقي واحد عالدور', message: 'يلا خلينا نفرح فيك', target: 1, type: 'equip_one_left' },
  { id: 'waterfall_sorrow', name: 'شلال احزان', condition: 'الحصول على نص "شلال" و "احزان"', message: 'وملوش خزان', target: 1, type: 'waterfall_sorrow' },
  { id: 'dear_student', name: 'عزيزي الطالب', condition: 'تجهيز نص عليك تسديد ( 90 ) دينار', message: 'يرجى مراجعة الدائرة المالية لتسديد 90 دينار رسوم 12 ساعة قبل الامتحانات النهائية.', target: 1, type: 'equip_pay_90' },
  { id: 'cringe', name: 'كرنج', condition: 'تجهيز نص تخيل تحضر مصطلحات', message: 'شو بتسوي هنا ؟', target: 1, type: 'equip_cringe' },
  { id: 'million_holder', name: 'ممسك بمليون', condition: 'تجهيز نص 📸 وامتلاك الواتس الذهبي', message: 'مين غيرك حيجيبلنا محتوى او حيرسبنا بالمادة', target: 1, type: 'equip_camera_own_whatsapp' },
  { id: 'really', name: 'عنجد ؟', condition: 'تجهيز نص سكانر', message: 'الواحد لما بينسخ الواجب بيغير فيه مش بيبعته زي ما هو للتقييم', target: 1, type: 'equip_scanner' },
  { id: 'come_closer', name: 'تعال قرب', condition: 'الضغط على الكتكوت 200 مرة', message: 'حفهمك غلطك بس', target: 200, type: 'chick_clicks' },
  
  { id: 'colorful_buttons', name: 'ازرار ملونة ؟', condition: 'Click any button from "ان تكون صيدليا هو ان" buttons 20 times total', message: 'اكيد فيه شي هنا', target: 20, type: 'button_clicks' },
  { id: 'whats_happening', name: 'شو بيصير هنا', condition: 'Click any button from "ان تكون صيدليا هو ان" buttons 100 times total', message: 'انا متأكد انه فيه شي هنا', target: 100, type: 'button_clicks' },
  { id: 'party', name: 'حفلة', condition: 'Open MEGA DUCK hidden button 1 time', message: 'حفلةةةةةةةة', target: 1, type: 'mega_duck_opens' },
  { id: 'what_does_it_want', name: 'شو بده مني هاد', condition: 'Open MEGA DUCK hidden button 10 times', message: 'مش فاهم لسا', target: 10, type: 'mega_duck_opens' },
  { id: 'hacker_since_day_one', name: 'من يومي هكر', condition: 'Open SYSTEM OVERRIDE hidden button 1 time', message: 'جربت كود SHRTNMR77', target: 1, type: 'system_override_opens' },
  { id: 'abfara_blike', name: 'عبفرا بلايك', condition: 'Open SYSTEM OVERRIDE hidden button 10 times', message: 'جربت كود ABFEVLIVD77', target: 10, type: 'system_override_opens' },

  // ===== Mega Duck achievements =====
  { id: 'md_oh_shit', name: 'oh shit here we go again', condition: 'أكمل أول موجة في لعبة Mega Duck', message: 'مش خلصنا من موضوع البطة ؟', target: 1, type: 'mega_wave_complete' },
  { id: 'md_relax', name: 'راحة نفسية', condition: 'أكمل 100 موجة إجمالاً في Mega Duck', message: '🫠✨️✨️ =🦆', target: 100, type: 'mega_waves_total' },
  { id: 'md_no_life', name: 'حياة مفيش', condition: 'أكمل المرحلة 5 في Mega Duck', message: 'الموضوع بدا يتطور', target: 1, type: 'mega_stage_5_cleared' },
  { id: 'md_enough', name: 'كفاية دخيلك', condition: 'أكمل المرحلة 8 في Mega Duck', message: 'لا للتنمر', target: 1, type: 'mega_stage_8_cleared' },
  { id: 'md_analgesic_od', name: 'Analgesic overdose', condition: 'استخدم 50 مادة مسكّنة في Mega Duck', message: 'اديني كمان', target: 50, type: 'mega_sedative_used' },
  { id: 'md_wrong_medicine', name: 'that isn\'t even how it works', condition: 'استخدم 10 إبينفرين في Mega Duck', message: 'اديني يا عم انت فاهم الطب غلط', target: 10, type: 'mega_epinephrine_used' },
  { id: 'md_addict', name: 'such an addict', condition: 'افتح 100 أنبوب دوائي إجمالاً في Mega Duck', message: 'قاتشاااااااااا', target: 100, type: 'mega_tubes_opened' },
  { id: 'md_stonks', name: 'stonks', condition: 'بِع 100 تحسين إجمالاً في Mega Duck', message: 'يا عم استثمار , جربت الفوركس ؟', target: 100, type: 'mega_boons_sold' },
  { id: 'md_stop_help', name: 'stop it , get some help', condition: 'أسقط 5 شخصيات بالإرهاق في نفس الوقت في Mega Duck', message: 'وبعدين ؟ ارحمونا !!', target: 5, type: 'mega_fallen_chars' },
  { id: 'md_stonks_x100', name: 'STONKS X100', condition: 'اشترِ 100 كبسولة من المتجر بأي ندرة في Mega Duck', message: 'استثمار مليون', target: 100, type: 'mega_boons_bought' },
  { id: 'md_golden_duck', name: 'golden duck', condition: 'جهّز 3 تحسينات أسطورية في نفس الوقت في Mega Duck', message: 'نشوف اخرها معاكم وين', target: 3, type: 'mega_legendary_boons_equipped' },
  { id: 'md_violent_duck', name: 'البط العنيف', condition: 'اهزم 1000 وحش إجمالاً في Mega Duck', message: 'انا مش شايف فيكم حد', target: 1000, type: 'mega_monsters_killed' },
  { id: 'md_very_violent_duck', name: 'البط العنيف جداً', condition: 'اهزم 10000 وحش إجمالاً في Mega Duck', message: 'easy as a cupcake', target: 10000, type: 'mega_monsters_killed' },
  { id: 'md_not_just_job', name: 'إن  كونك صيدليًا ليس مجرد مهنة', condition: 'جهّز شخصية الشاب الصيني في Mega Duck', message: 'إن  كونك صيدليًا ليس مجرد مهنة', target: 1, type: 'mega_equip_chinese_lad' },
  { id: 'md_falafel', name: 'فلافل', condition: 'جهّز شخصية فارما ميل في Mega Duck', message: 'شايفكم ورا', target: 1, type: 'mega_equip_pharma_meal' },
  { id: 'md_pub_sec', name: 'pub sec', condition: 'جهّز شخصية زي يوان في Mega Duck', message: 'you are under arrest', target: 1, type: 'mega_equip_z_yuan' },
  { id: 'md_umamusume', name: 'umamusumeeeee', condition: 'جهّز شخصية فارما هورس في Mega Duck', message: 'mambo mambo', target: 1, type: 'mega_equip_pharma_horse' },
  { id: 'md_survivalist', name: 'survivalist', condition: 'جهّز شخصية فارما كرايبيبي في Mega Duck', message: 'all you need is a   👉👈 to become whole', target: 1, type: 'mega_equip_pharma_crybaby' },
  { id: 'md_chill_pill', name: 'a chill pill', condition: 'جهّز شخصية فارما أوتر في Mega Duck', message: 'chill dude its just a flask', target: 1, type: 'mega_equip_pharma_otter' },
  { id: 'md_organic', name: 'totally organic', condition: 'جهّز سلاح الفراشة في Mega Duck', message: 'chill dude its just a flask', target: 1, type: 'mega_equip_butterfly' },
  { id: 'md_fight_science', name: 'حارب العلم بالعلم', condition: 'جهّز سلاح الكتاب في Mega Duck', message: 'chill dude its just a flask', target: 1, type: 'mega_equip_book' },

  // ===== Mega Duck Mastery achievements =====
  // 2026-12-19: stages 21–68
  { id: 'md_synapse', name: 'أول شحنة عصبية', condition: 'أكمل المرحلة 21 في Mega Duck', message: 'الإشارة وصلت 🧠', target: 1, type: 'mega_stage_21_cleared' },
  { id: 'md_dopamine', name: 'ميزان الدوبامين', condition: 'أكمل المرحلة 26 في Mega Duck', message: 'لا باركنسون ولا ذهان', target: 1, type: 'mega_stage_26_cleared' },
  { id: 'md_slippery', name: 'تزحلقت بس وصلت', condition: 'أكمل المرحلة 40 في Mega Duck', message: 'في كود مستنيك…', target: 1, type: 'mega_stage_40_cleared' },
  { id: 'md_graduated', name: 'تخرّجت يا دكتور', condition: 'أكمل المرحلة 68 في Mega Duck', message: 'الامتحان النهائي خلص. ولسا البطة ما خلصت', target: 1, type: 'mega_stage_68_cleared' },
  { id: 'md_golden_whats', name: 'وصلتك رسالة', condition: 'استخدم كود الواتس الذهبي في Mega Duck', message: 'seen ✓✓', target: 1, type: 'mega_code_whats' },
  { id: 'md_stone_face', name: 'وجه ما بيتغيّر', condition: 'استخدم كود الصيدلي الجامد في Mega Duck', message: '🗿', target: 1, type: 'mega_code_jamed' },
  { id: 'md_antidote', name: 'ترياق بالثانية', condition: 'لاقي 5 ترياقات صح بمرحلة 44 في Mega Duck', message: 'مركز السموم بيسلّم عليك', target: 5, type: 'mega_antidote_right' },
  { id: 'md_sar', name: 'كيميائي دوائي', condition: 'عدّل الجزيء 5 مرات بمرحلة SAR في Mega Duck', message: 'Lipinski راضي عنك', target: 1, type: 'mega_sar_five' },
  { id: 'md_wrong_receptor', name: 'المستقبل الغلط', condition: 'اضرب 100 وحش برمز غلط بمرحلة المستقبلات', message: 'المفتاح مش لهالقفل', target: 100, type: 'mega_wrong_receptor' },
  { id: 'md_side_products', name: 'نواتج جانبية', condition: 'اعمل 10 نواتج جانبية بمرحلة التفاعلات', message: 'الـ yield انضرب', target: 1, type: 'mega_side_products' },
  { id: 'md_first_pass', name: 'هربت من الكبد', condition: 'خلّص موجة بمرحلة First pass بلا ما يضيع شي', message: 'تحت اللسان دايماً', target: 1, type: 'mega_firstpass_clean' },
  { id: 'md_excreted', name: 'Half-life صفر', condition: 'خلّص مرحلة نصف العمر بلا ما تجمع ولا قوة', message: 'الكلية بتشكرك', target: 1, type: 'mega_excreted' },
  { id: 'md_right_rx', name: 'الوصفة كانت صح!', condition: 'اقتل 10 وحوش ✅ بمرحلة جولات الصيدلي', message: 'رجّع الوصفة يا دكتور', target: 10, type: 'mega_right_rx_killed' },
  { id: 'md_baby_safe', name: 'الجرعة على قد الوزن', condition: 'خلّص مرحلة عيادة الحوامل بلا ما ينضرب الصغير', message: 'Category A بس 🤰', target: 1, type: 'mega_baby_safe' },
  { id: 'md_falls', name: 'كبار السن بيوقعوا', condition: 'وقعت 50 مرة بمرحلة السقوط', message: 'Beers criteria بتحكي', target: 50, type: 'mega_falls' },
  { id: 'md_hba1c', name: 'HbA1c مثالي', condition: 'خلّص مرحلة السكري والسكر بالنص', message: 'أقل من 7 🎯', target: 1, type: 'mega_hba1c' },
  { id: 'md_exam_ten', name: 'حافظ السلايدات', condition: 'جاوب 10 أسئلة صح بقاعة الامتحان', message: 'الدكتور حط نفس أسئلة السنة الماضية', target: 10, type: 'mega_exam_correct' },
  { id: 'md_exam_wrong', name: 'أول سؤال وغلطت', condition: 'غلطت بأول سؤال بقاعة الامتحان', message: 'عادي، كلنا هيك', target: 1, type: 'mega_exam_first_wrong' },
  { id: 'md_back_row', name: 'حجزت آخر القاعة', condition: 'جهّز شخصية سكان اخر القاعة في Mega Duck', message: 'من هون بنشوف كل شي', target: 1, type: 'mega_equip_back_row' },
  { id: 'md_coffee_diet', name: 'بلا سكر لو سمحت', condition: 'جهّز سلاح دايت القهوة في Mega Duck', message: '☕☕☕☕', target: 1, type: 'mega_equip_coffee_diet' },
  { id: 'md_shush', name: 'ششش', condition: 'جهّز سلاح بنفع تسكت في Mega Duck', message: 'بنفع تسكت؟', target: 1, type: 'mega_equip_shush' },
  { id: 'md_china', name: 'شغّال لسا', condition: 'خلّص مرحلة بـ«كله صيني» بعد ما انكسر 3 مرات', message: 'صنع بالصين، تصليح بالأردن', target: 1, type: 'mega_china_survived' },
  { id: 'md_man_up', name: 'خليك زلمي', condition: 'اقتل زعيم بسلاح خليك زلمي', message: 'وقفت ثابت وما رمشت', target: 1, type: 'mega_manup_boss' },
  { id: 'md_all_weapons', name: 'المخزن مليان', condition: 'امتلك كل أسلحة Mega Duck', message: 'بدك رف ثاني', target: 1, type: 'mega_all_weapons' },
  { id: 'md_boss_losses', name: 'قربت… كمان مرة', condition: 'اخسر بموجة الزعيم 20 مرة', message: 'الزعيم بيعرفك بالاسم', target: 20, type: 'mega_boss_losses' },
  { id: 'md_career', name: 'صيدلاني رسمي', condition: 'أكمل المرحلة 70 (آخر مرحلة) في Mega Duck', message: 'Dr. Google انهزم. أخيراً.', target: 1, type: 'mega_stage_70_cleared' },
  { id: 'md_lasa', name: 'عين ما بتغلط', condition: 'اصرف 30 دوا صح بمرحلة صيدلية الامتياز', message: 'Lamictal مش Lamisil', target: 30, type: 'mega_lasa_right' },
  { id: 'md_customers', name: 'زباين دايمين', condition: 'وصّل 50 زبون للكاونتر بمرحلة صيدليتك الأولى', message: 'الحي كله بيعرفك', target: 50, type: 'mega_customers_served' },
  { id: 'md_daily', name: 'كل يوم تحدي', condition: 'افز بتحدي اليوم 7 مرات', message: 'الاستمرارية أهم من الشطارة', target: 7, type: 'mega_daily_won' },
  { id: 'md_endless', name: 'ما في نهاية', condition: 'وصّل للموجة 30 بوضع «بلا نهاية»', message: 'لسا في موجات؟', target: 30, type: 'mega_endless_best' },
  { id: 'md_combo', name: 'تركيبة موفّقة', condition: 'العب 10 مرات بشخصية مع سلاحها (تركيبة)', message: 'كل شخص وسلاحه', target: 10, type: 'mega_combo_played' },
  { id: 'md_no_customer_lost', name: 'ولا زبون راح', condition: 'خلّص مرحلة صيدليتك الأولى بلا ما تخسر ولا زبون', message: 'خدمة خمس نجوم ⭐⭐⭐⭐⭐', target: 1, type: 'mega_no_customer_lost' },
  { id: 'md_master_duck', name: 'master duck', condition: 'صل إلى مستوى الإتقان 10 في Mega Duck', message: 'لسا بنبدا', target: 10, type: 'mega_mastery_level' },
  { id: 'md_master_pharmaduck', name: 'master pharmaduck', condition: 'صل إلى مستوى الإتقان 50 في Mega Duck', message: 'من الواضح انه مفيش حياة', target: 50, type: 'mega_mastery_level' },
  { id: 'md_just_a_crazy_duck', name: 'just a crazy duck', condition: 'صل إلى مستوى الإتقان 100 في Mega Duck', message: 'NO MERCY', target: 100, type: 'mega_mastery_level' }
];

export const TEXT_DATABASE = {
  Common: { 
    weight: 0.5, 
    percentage: '50%',
    label: 'شائع', 
    color: 'text-[#cd7f32]', 
    bg: 'bg-[#cd7f32]/10',
    border: 'border-[#cd7f32]/30',
    badge: 'bg-[#cd7f32] text-white',
    texts: [
      'السبايدر مان خربت الدنيا يجدعان', 
      'كله صيني', 
      'صوبة', 
      'قول تفااح', 
      'كم نبتة حنعمل ؟', 
      'علي خلص باع', 
      'كذا مرة الولد', 
      'قلتلك انطم', 
      '🤤🤤🤤', 
      'حفلة', 
      'مش هنفطر اليوم', 
      'مقرتش ولا سؤال اختر', 
      'شفتك بتاكل القلم ورا',
      'فارمسي هب', 
      'ستيكراتنا', 
      'الحق السكر غلي', 
      'واضحححححح', 
      'لم حالك', 
      'ملك الإحصاء', 
      'مساعد صيدلي', 
      'you blocked this contact', 
      'ثلاث دقائق كبيرهم', 
      'الفرعون حقنا', 
      "you're no longer a community admin", 
      'ملك المشاوي', 
      'سك', 
      'ملك شروحات التحليلية', 
      'مشروع الزوم الناجح', 
      'بيدور محتوى', 
      'ولك الوووووو', 
      'احلى راس السنة ولا ايه',
      'كيف بنحل هاد ؟',
      'بلوم',
      'شو صار بتسجيل الحضور ؟',
      'اخدنا علامة',
      'فارمصيصت',
      'Error 404',
      'Will known',
      'سلايد مستخدم للبيع شبه جديد',
      'سكانر'
    ] 
  },
  Uncommon: { 
    weight: 0.2, 
    percentage: '20%',
    label: 'غير شائع', 
    color: 'text-[#22c55e]', 
    bg: 'bg-[#22c55e]/10',
    border: 'border-[#22c55e]/30',
    badge: 'bg-[#22c55e] text-white',
    texts: [
      'انا سأغادر هذا الكوكب', 
      'الفارس تبعنا', 
      'فريزر', 
      'دكتور ممكن سؤال', 
      'مكفاية تنمر', 
      'عيني عليك باردة', 
      'يلا نفطر في المحاضرة', 
      'اول صف', 
      'تخيل تسجل دراسات', 
      'حطيتها فلويد', 
      'محتوى العيد', 
      'ما لحقت توجهها', 
      'نسكر الباب اقل ما فيها', 
      'اذا هادا ابعتها', 
      'لن اتشرف', 
      'سكاكين سكاكين',
      'كم test tube كسرت ؟', 
      'عليك تسديد ( 90 ) دينار', 
      'قيد الإعتماد', 
      'واياك يا دكتر', 
      'مستحيل التمديد', 
      'زرو خمسة تسعة ثمانية اربعة ستة واحد ثلاثة سبعة زيرو', 
      'جرعة الإحباط التوكسيك', 
      'شتان بين مصري ومصري', 
      'لا بس لهداك الولد', 
      'من الشمال ..', 
      'طلع مين بحكي', 
      'حتفتكرها صورة عادية',
      'بوتوكس وشفط وفيلر',
      'جايبة 18 بالعملي مبروووك',
      'tangled',
      "Don't worry guys",
      'الصيدلة أدبي ولا علمي؟',
      'دونت سكرول',
      'تخيل تحضر مصطلحات',
      'مخك أضيق من انه تفهمي الموضوع',
      'متأكدة نفس مستواكي',
      'مش عارف شو لزوم كلمة صيادله بعد كلمة بتبيعوه'
    ] 
  },
  Rare: { 
    weight: 0.1, 
    percentage: '10%',
    label: 'نادر', 
    color: 'text-[#3b82f6]', 
    bg: 'bg-[#3b82f6]/10',
    border: 'border-[#3b82f6]/30',
    badge: 'bg-[#3b82f6] text-white',
    texts: [
      'يلا كتاكيت على النوم', 
      'م خصك', 
      'شات غلط', 
      'هابي نيو سنة', 
      'زي المقبرة بتردش ميت', 
      'سيبوكو من الناس', 
      'ملك التسريبات', 
      'مقضيها نوم بالمحاضرة', 
      'انا بكيت كثير', 
      'دايت القهوة', 
      'مطرود من محاضرة', 
      'كوشي كوماري كوبتا من النظرة الثانية', 
      'سميحة السيد', 
      'ساهر فين اشتقتله',
      'وصل الرسمي', 
      'ملك السوفت بتي حضرتك', 
      'واضححححح واضحححح واضحح', 
      'صب انتصارات صب', 
      'فرج النت عنده قوي', 
      'مطلوب منا نشتغل ك جروبات ؟', 
      'هي رسالة الدكتور', 
      'محاضرة الروزماني', 
      'طب ايش بدقلك', 
      'مش زي اللي اخدناه', 
      'تزديد', 
      'حتى يئس فش ف قاموسي', 
      'طعمية', 
      'Respect +99',
      'اياتو عمك',
      'انا نوفمبرية',
      '👈👉',
      'حياتنا كلها كيميا',
      'هلا فيكم ارحبوا',
      'يو أر سيك يو نيد هيلب',
      'بياع دوا قد الدنيا',
      'باقي واحد عالدور',
      '📸',
      '😶‍🌫️',
      'مخي أضيق من اني ارد عليك والله',
      'حعتزل الدراسة واروح خطة B'
    ] 
  },
  Unique: { 
    weight: 0.05, 
    percentage: '5%',
    label: 'فريد', 
    color: 'text-[#a855f7]', 
    bg: 'bg-[#a855f7]/10',
    border: 'border-[#a855f7]/30',
    badge: 'bg-[#a855f7] text-white',
    texts: [
      'سكان اخر القاعة', 
      'نمورة قلبي', 
      'الواد الصيني', 
      'دوبرمان الكلية (اونلاين بس)', 
      'وينك يا سحر', 
      'اسمي مش فرح بس العلامات علامات', 
      'الغالي اللي بيوزع شوكولاتات', 
      'اللي بيطلع قبل الوقت يعني مخلص كل شي !!!', 
      '🐸', 
      '🦦', 
      'علكة', 
      'سبعة', 
      'الياباني', 
      'من عشاق المكتبية', 
      'خليك زلمي', 
      'لا يعم مش شغلي', 
      'حد يتواصل مع الدكتور يقله ينجحنا', 
      'الساعة 7 ونص الطابق الثالث',
      'من العايدين و الفايزين', 
      'كله من فرج', 
      'حينول ؟', 
      'بليز دونت سكيب مي', 
      'متبقي', 
      'مغامرات ساهر والسنافر ', 
      'قريباً على نتفلكس', 
      'منيح لحالتك', 
      'حلوا عن صدورنا', 
      'بنفع تسكت', 
      'مش من طبعي اطرد', 
      'ثاني مرة بدري عشان نلحق ندرس', 
      'نمر مويس', 
      'شباب الصيدلة الإعلامية',
      'ميابي واقطع',
      'زووووم',
      'انا باخد علامتي على المنظر',
      'مين الاول عالدفعة ؟',
      'متلازمة نيكوماتا وسلاحها',
      'الماركة',
      'دكطورة',
      '👀💔',
      'فلافل',
      'Skoog',
      'شلال',
      'معقول في حدا بلاحظ علي اكثر مني ؟'
    ] 
  },
  Epic: { 
    weight: 0.025, 
    percentage: '2.5%',
    label: 'مميز', 
    color: 'text-[#ffd700]', 
    bg: 'bg-[#ffd700]/10',
    border: 'border-[#ffd700]/30',
    badge: 'bg-[#ffd700] text-black',
    texts: [
      'شفتك', 
      'راقي', 
      'يا دكتور مش فاهمين حاجة', 
      'اطلع بقول', 
      'اللي ما اخد مع بلال حريمة', 
      'كريك', 
      'ساهر القلوب الاحمدي', 
      'عبفراااا', 
      'ممنوع التصوير في حديقة الجامعة', 
      'انك تقول ايه راضي وتمشي اليوم',
      'من i love you', 
      'كندا', 
      'ايمن تعارض', 
      'قيد الدراسة', 
      'الراعي', 
      'ازاي يا حلاوي', 
      'عيني عليك ابرد', 
      'شفاطة ستيكرات', 
      'ايش اسمك ؟', 
      'بالزبططططط', 
      'اللي بتشجع كل فريق وبيخسر', 
      'نعم !! كيف كل اسبوع تقرير !!!',
      'اكشن في البوتنشيل',
      'انتو معانا ولا معاهم',
      'Not normal',
      'وضعكو كرب',
      'احزان',
      'عليه العوض ومنه العوض'
    ] 
  },
  Legendary: { 
    weight: 0.01, 
    percentage: '1%',
    label: 'أسطوري', 
    color: 'text-[#ff0000] drop-shadow-[0_0_8px_rgba(255,0,0,0.8)]', 
    bg: 'bg-[#ff0000]/10',
    border: 'border-[#ff0000]/50',
    badge: 'bg-[#ff0000] text-white shadow-[0_0_10px_rgba(255,0,0,0.5)]',
    texts: [
      'ازالك من المجموعة', 
      '🦆', 
      'عرابي', 
      'ملك الزريعة', 
      'واضحححح واضحححححح', 
      'Chromatography', 
      'العلامات عالية', 
      'المتنسق', 
      'شعبة الاحزان',
      'عبفورتي', 
      'غزة طلبت اهلها', 
      'عدا مختبر بوتني', 
      'علم جديد', 
      'سنافر', 
      'كتاب علم التفسير والمواقف لأحمد عرابي',
      'فرج التوب وكله فتشب',
      'دفعة ال85',
      'ما حدا لحدا',
      'انت حامل',
      'الواتس الذهبي',
      'عفكرة فرج احسن واحد بدفعتكم'
    ] 
  },
  Impossible: {
    weight: 0,
    percentage: '0%',
    label: 'مستحيل',
    color: 'text-[#FFFFFF] drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]',
    bg: 'bg-[#FFFFFF]/10',
    border: 'border-[#FFFFFF]/50',
    badge: 'bg-[#FFFFFF] text-black shadow-[0_0_10px_rgba(255,255,255,0.5)]',
    texts: [
      'الصيدلي الجامد',
      'used ai in exam'
    ]
  }
};

// The collection (2026-11-26): only texts that are really in TEXT_DATABASE count, each once.
// "All collected" = every standard text (not «مستحيل»). The total the player sees = the standard texts + the
// «الصيدلي الجامد» certificate; the code-only text «used ai in exam» joins the count only once the player has it.
// Before, any owned text counted: with «used ai in exam» (or an old text that is no longer in the list) one text short
// already looked like "all collected".
export const CERT_TEXT = 'الصيدلي الجامد';
export const SECRET_TEXT = 'used ai in exam';
export const getCollectionStats = (owned) => {
  const have = new Set((owned || []).map((t) => t.text));
  let standardTotal = 0, standardOwned = 0;
  Object.entries(TEXT_DATABASE).forEach(([key, d]) => {
    if (key === 'Impossible') return;
    d.texts.forEach((x) => { standardTotal++; if (have.has(x)) standardOwned++; });
  });
  const cert = have.has(CERT_TEXT), secret = have.has(SECRET_TEXT);
  return {
    standardOwned, standardTotal, cert, secret,
    allStandard: standardTotal > 0 && standardOwned === standardTotal,
    owned: standardOwned + (cert ? 1 : 0) + (secret ? 1 : 0),
    total: standardTotal + 1 + (secret ? 1 : 0),
  };
};

// Saving the collected texts (2026-11-29). If the site's storage is full the write throws; before, the error was only
// logged and the game kept showing a text that was never saved, so after «ابدأ من جديد» the count went 95 -> 94.
// Now: free the space the old tutorial-GIF cache took and try again; if it still fails, return what is really saved.
const OWNED_KEY = 'ownedTexts';
const saveOwnedTexts = (owned) => {
  const json = JSON.stringify(owned);
  try { localStorage.setItem(OWNED_KEY, json); return true; } catch (e) { /* storage full: free space and retry */ }
  if (clearGifCache() > 0) {
    try { localStorage.setItem(OWNED_KEY, json); return true; } catch (e) { /* still full */ }
  }
  console.error('Failed to save owned texts: storage is full');
  return false;
};
clearGifCache();   // what the old tutorial left behind

export const inventoryService = {
  checkDailyReset: () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const lastReset = localStorage.getItem('lastResetDate');
      if (lastReset !== today) {
        localStorage.setItem('lastResetDate', today);
      }
    } catch (e) {
      console.error("Failed to check daily reset", e);
    }
  },

  getAchievementStats: (textString) => {
    if (!textString) return { rarity: 'Common', difficulty: 'easy', rarityScore: 1, difficultyScore: 1 };
    
    let rarity = 'Common';
    for (const [r, data] of Object.entries(TEXT_DATABASE)) {
      if (data.texts.includes(textString)) {
        rarity = r;
        break;
      }
    }

    if (rarity === 'Impossible') {
      return {
        rarity,
        difficulty: 'impossible',
        rarityScore: RARITY_MAPPING[rarity],
        difficultyScore: DIFFICULTY_MAPPING['impossible']
      };
    }

    const hash = textString.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const diffScore = (hash % 5) + 1;
    const diffMap = { 1: 'easy', 2: 'medium', 3: 'hard', 4: 'very hard', 5: 'extreme' };
    const difficulty = diffMap[diffScore];

    return {
      rarity,
      difficulty,
      rarityScore: RARITY_MAPPING[rarity] || 1,
      difficultyScore: diffScore
    };
  },

  getOwnedTexts: () => {
    try {
      const owned = JSON.parse(localStorage.getItem('ownedTexts') || '[]');
      const legacyText = owned.find(item => item.text === 'نص الصيدلي الجامدة');
      if (legacyText) {
        legacyText.text = 'used ai in exam';
        localStorage.setItem('ownedTexts', JSON.stringify(owned));
      }
      // 2026-12-07: the first wording of this text (out for a few minutes as «نادر») becomes the final one, «مميز»
      const renamed = owned.filter(item => item.text === 'بأن تكون صيدليا "عليه العوض ومنه العوض"');
      if (renamed.length) {
        renamed.forEach((item) => { item.text = 'عليه العوض ومنه العوض'; item.rarity = 'Epic'; });
        localStorage.setItem('ownedTexts', JSON.stringify(owned));
      }
      return owned;
    } catch {
      return [];
    }
  },

  // start the texts over: clears every collected text except the «مستحيل» ones (the two certificates).
  // Tap count and achievements are not touched. Returns the texts that are kept.
  resetTexts: () => {
    const impossible = (TEXT_DATABASE.Impossible && TEXT_DATABASE.Impossible.texts) || [];
    const kept = inventoryService.getOwnedTexts().filter(t => t.rarity === 'Impossible' || impossible.includes(t.text));
    try {
      saveOwnedTexts(kept);
      const worn = localStorage.getItem('wornText');
      if (worn && !kept.some(t => t.text === worn)) { localStorage.removeItem('wornText'); window.dispatchEvent(new Event('pd:worn')); }
    } catch (e) {
      console.error('Failed to reset texts', e);
    }
    return kept;
  },

  getTextCount: (textId) => {
    const owned = inventoryService.getOwnedTexts();
    return owned.filter(t => t.text === textId).length;
  },

  canAcquireText: (textId) => {
    if (TEXT_DATABASE.Impossible && TEXT_DATABASE.Impossible.texts.includes(textId)) {
      return inventoryService.getTextCount(textId) < 1;
    }
    return inventoryService.getTextCount(textId) < 5;
  },

  getRandomText: () => {
    const availableTiers = Object.entries(TEXT_DATABASE).map(([rarity, data]) => {
      const availableTexts = data.texts.filter(t => inventoryService.canAcquireText(t));
      return { rarity, weight: data.weight, texts: availableTexts };
    }).filter(tier => tier.texts.length > 0 && tier.weight > 0);

    if (availableTiers.length === 0) {
      return null;
    }

    const totalWeight = availableTiers.reduce((sum, tier) => sum + tier.weight, 0);
    const rand = Math.random() * totalWeight;
    let cumulative = 0;
    let selectedTier = availableTiers[0];
    
    for (const tier of availableTiers) {
      cumulative += tier.weight;
      if (rand <= cumulative) {
        selectedTier = tier;
        break;
      }
    }
    
    const text = selectedTier.texts[Math.floor(Math.random() * selectedTier.texts.length)];
    return { text, rarity: selectedTier.rarity };
  },

  addOwnedText: (text, rarity) => {
    const owned = inventoryService.getOwnedTexts();
    owned.unshift({ text, rarity, timestamp: Date.now(), id: Date.now() + Math.random() });
    if (!saveOwnedTexts(owned)) return inventoryService.getOwnedTexts();   // not saved: show what is really kept
    try {
      
      if (getCollectionStats(owned).allStandard) {
        inventoryService.trackAction('inventory', 100, true); 
      }

      const ownedTextsList = owned.map(t => t.text);
      
      if (ownedTextsList.includes('شو صار بتسجيل الحضور ؟') && ownedTextsList.includes('اخدنا علامة')) {
        inventoryService.trackAction('palestine_top', 1, true);
      }
      
      if ((ownedTextsList.includes('🤤') || ownedTextsList.includes('🤤🤤🤤')) && ownedTextsList.includes('👈👉')) {
        inventoryService.trackAction('changed_on_us', 1, true);
      }

      if (ownedTextsList.includes('اكشن في البوتنشيل') && ownedTextsList.includes('انتو معانا ولا معاهم')) {
        inventoryService.trackAction('molokhia_method', 1, true);
      }

      if (ownedTextsList.includes('شلال') && ownedTextsList.includes('احزان')) {
        inventoryService.trackAction('waterfall_sorrow', 1, true);
      }
      
    } catch (e) {
      console.error("Failed to check text combo achievements", e);
    }
    return owned;
  },

  incrementTextCount: (textId, rarity) => {
    return inventoryService.addOwnedText(textId, rarity);
  },

  getTotalClicks: () => {
    try {
      return parseInt(localStorage.getItem('totalClicks') || '0', 10);
    } catch {
      return 0;
    }
  },

  incrementTotalClicks: () => {
    const clicks = inventoryService.getTotalClicks() + 1;
    try {
      localStorage.setItem('totalClicks', clicks.toString());
      inventoryService.trackAction('duck_clicks', 1);
    } catch (e) {
      console.error("Failed to increment total clicks", e);
    }
    return clicks;
  },

  // a prize of many clicks at once (2026-11-27, the shared one-time code): counts for the duck-click achievements too
  addTotalClicks: (n) => {
    const add = Math.max(0, Math.floor(Number(n) || 0));
    const clicks = inventoryService.getTotalClicks() + add;
    try {
      localStorage.setItem('totalClicks', clicks.toString());
      if (add) inventoryService.trackAction('duck_clicks', add);
    } catch (e) {
      console.error("Failed to add clicks", e);
    }
    return clicks;
  },

  resetTotalClicks: () => {
    try {
      localStorage.setItem('totalClicks', '0');
    } catch (e) {
      console.error("Failed to reset total clicks", e);
    }
  },

  getTrackedStats: () => {
    try {
      return JSON.parse(localStorage.getItem('achievement_stats') || '{}');
    } catch {
      return {};
    }
  },
  
  getUnlockedAchievements: () => {
    try {
      return JSON.parse(localStorage.getItem('unlocked_achievements') || '[]');
    } catch {
      return [];
    }
  },

  trackAction: (actionType, amount = 1, absolute = false) => {
    try {
      let stats = inventoryService.getTrackedStats();
      
      if (absolute) {
        stats[actionType] = amount;
      } else {
        stats[actionType] = (stats[actionType] || 0) + amount;
      }
      
      localStorage.setItem('achievement_stats', JSON.stringify(stats));

      let unlocked = inventoryService.getUnlockedAchievements();
      let newlyUnlocked = [];

      ACHIEVEMENTS_DB.forEach(ach => {
        if (!unlocked.includes(ach.id)) {
          let conditionMet = false;
          if (stats[ach.type] !== undefined) {
             conditionMet = stats[ach.type] >= ach.target;
          }
          
          if (conditionMet) {
            unlocked.push(ach.id);
            newlyUnlocked.push(ach);
          }
        }
      });

      if (newlyUnlocked.length > 0) {
        localStorage.setItem('unlocked_achievements', JSON.stringify(unlocked));
        newlyUnlocked.forEach(ach => {
          window.dispatchEvent(new CustomEvent('achievementUnlocked', { detail: ach }));
        });
      }
      
      return stats[actionType];
    } catch (e) {
      console.error("Failed to track action", e);
      return 0;
    }
  },

  checkEquipAchievements: () => {
    try {
      const wornText = localStorage.getItem('wornText');
      const ownedTexts = inventoryService.getOwnedTexts().map(t => t.text);

      if (wornText === 'عليك تسديد ( 90 ) دينار') {
        inventoryService.trackAction('equip_pay_90', 1, true);
      }
      if (wornText === 'تخيل تحضر مصطلحات') {
        inventoryService.trackAction('equip_cringe', 1, true);
      }
      if (wornText === 'سكانر') {
        inventoryService.trackAction('equip_scanner', 1, true);
      }
      if (wornText === 'فارمسي هب') {
        inventoryService.trackAction('equip_pharmacy_hub', 1, true);
      }
      if (wornText === 'انت حامل') {
        inventoryService.trackAction('equip_pregnant', 1, true);
      }
      if (wornText === 'سلايد مستخدم للبيع شبه جديد') {
        inventoryService.trackAction('equip_used_slide', 1, true);
      }
      if (wornText === 'باقي واحد عالدور') {
        inventoryService.trackAction('equip_one_left', 1, true);
      }
      if (wornText === '📸' && ownedTexts.includes('الواتس الذهبي')) {
        inventoryService.trackAction('equip_camera_own_whatsapp', 1, true);
      }
      if (ownedTexts.includes('شلال') && ownedTexts.includes('احزان')) {
        inventoryService.trackAction('waterfall_sorrow', 1, true);
      }
    } catch (e) {
      console.error("Failed to check equip achievements", e);
    }
  },

  trackChickAnger: () => {
    return inventoryService.trackAction('chick_anger', 1);
  },

  trackChickClick: () => {
    return inventoryService.trackAction('chick_clicks', 1);
  },

  grantAllTexts: () => {
    try {
      const allTexts = [];
      Object.entries(TEXT_DATABASE).forEach(([rarity, data]) => {
        data.texts.forEach(text => {
          allTexts.push({ text, rarity, timestamp: Date.now(), id: Date.now() + Math.random() });
        });
      });
      localStorage.setItem('ownedTexts', JSON.stringify(allTexts));
      inventoryService.trackAction('inventory', 100, true);
      return allTexts;
    } catch (e) {
      console.error("Failed to grant all texts", e);
      return [];
    }
  },

  grantAllAchievements: () => {
    try {
      const allIds = ACHIEVEMENTS_DB.map(ach => ach.id);
      localStorage.setItem('unlocked_achievements', JSON.stringify(allIds));

      let stats = inventoryService.getTrackedStats();
      ACHIEVEMENTS_DB.forEach(ach => {
        stats[ach.type] = ach.target;
      });
      localStorage.setItem('achievement_stats', JSON.stringify(stats));

      ACHIEVEMENTS_DB.forEach(ach => {
        window.dispatchEvent(new CustomEvent('achievementUnlocked', { detail: ach }));
      });
    } catch (e) {
      console.error("Failed to grant all achievements", e);
    }
  },

  getActivatedCodes: () => {
    try {
      return JSON.parse(localStorage.getItem('activated_codes') || '[]');
    } catch {
      return [];
    }
  },

  isCodeActivated: (codeId) => {
    const codes = inventoryService.getActivatedCodes();
    return codes.includes(codeId);
  },

  activateCode: (codeId) => {
    const codes = inventoryService.getActivatedCodes();
    if (!codes.includes(codeId)) {
      codes.push(codeId);
      try {
        localStorage.setItem('activated_codes', JSON.stringify(codes));
      } catch (e) {
        console.error("Failed to save activated code", e);
      }
    }
  },

  resetActivatedCodes: () => {
    try {
      localStorage.removeItem('activated_codes');
    } catch (e) {
      console.error("Failed to reset activated codes", e);
    }
  }
};