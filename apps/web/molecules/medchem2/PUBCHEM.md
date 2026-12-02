# الكيمياء الطبية (2): المركبات اللي بدها تنزيل من PubChem

> اتكتب يوم 2 ديسمبر 2026، من شرائح المادة (275 سلايد) وخمس أوراق امتحانات.

**المطلوب لكل مركب ملفّين** من PubChem:

- `apps/web/molecules/medchem2/<CID>.sdf` — الـ **3D Conformer** (هاد اللي بينعمل منه النموذج ثلاثي الأبعاد)
- `apps/web/molecules/medchem2/2d/<CID>.sdf` — الـ **2D Structure** (منه بتتعمل الرسمة ثنائية الأبعاد وقيم R/S)

لو المركب ما إله 3D conformer بـ PubChem (بيصير مع الجزيئات الكبيرة زي tubocurarine)، نزّل الـ 2D بس
وحطّ `"d2": 1` بمدخله بـ `meta.json` — الرسمة بتصير هي النموذج.

**الأرقام (CIDs)**: PubChem محجوب عن بيئة الشغل، فالأرقام انجابت من صندوق معلومات ويكيبيديا
وانتأكّد من **الصيغة الجزيئية** لكل واحد (العمود الأخير). 177 من 180 جاهزين، والتلاتة الباقيين
مكتوبين بآخر `cids.txt` مع سبب وقوفهم.

`cids.txt` هو نفس الجدول كنص عادي. و`python3 -I scripts/fetch-medchem2.py` بينزّل الملفّات
وبيكتب `meta.json` جاهز للـ packer (بيستعمل الـ cid الموجود بـ `names.json` وما بيعيد البحث).

وبعدها: `python3 -I scripts/pack-molecules.py --med2` ← بيطلّع `medchem2-data.js`.

الأولوية: ★★ = طلع **رسمته** بسؤال امتحان (لازم) · ★ = مذكور بحلّ سؤال · · = من الشرائح بس.

**المجموع: 180 مركب** — منهم 20 بأولوية ★★ و74 بأولوية ★.


## الأدوية الأدرينالية (51)

| | CID | id | الاسم بـ PubChem | عربي | العائلة | الصيغة |
|---|---|---|---|---|---|---|
| ★ | `439260` | `norepinephrine` | Norepinephrine | نورإبينفرين | `cat` | C8H11NO3 |
| ★ | `5816` | `epinephrine` | Epinephrine | إبينفرين | `cat` | C9H13NO3 |
| · | `681` | `dopamine` | Dopamine | دوبامين | `cat` | C8H11NO2 |
| ★ | `3779` | `isoproterenol` | Isoproterenol | إيزوبروتيرينول | `cat` | C11H17NO3 |
| ★ | `6041` | `phenylephrine` | Phenylephrine | فينيل إفرين | `aag` | C9H13NO2 |
| · | `5906` | `metaraminol` | Metaraminol | ميتارامينول | `aag` | C9H13NO2 |
| · | `6082` | `methoxamine` | Methoxamine | ميثوكسامين | `aag` | C11H17NO3 |
| · | `5709` | `xylometazoline` | Xylometazoline | زايلوميتازولين | `aag` | C16H24N2 |
| ★★ | `4636` | `oxymetazoline` | Oxymetazoline | أوكسي ميتازولين | `aag` | C16H24N2O |
| · | `5419` | `tetrahydrozoline` | Tetrahydrozoline | تتراهيدروزولين | `aag` | C13H16N2 |
| · | `4436` | `naphazoline` | Naphazoline | نافازولين | `aag` | C14H14N2 |
| ★ | `2803` | `clonidine` | Clonidine | كلونيدين | `aag` | C9H9Cl2N3 |
| · | `2216` | `apraclonidine` | Apraclonidine | أبراكلونيدين | `aag` | C9H10Cl2N4 |
| ★ | `38853` | `methyldopa` | Methyldopa | ميثيل دوبا | `aag` | C10H13NO4 |
| ★★ | `36811` | `dobutamine` | Dobutamine | دوبوتامين | `cat` | C18H23NO3 |
| · | `4086` | `metaproterenol` | Metaproterenol | ميتابروتيرينول | `bag` | C11H17NO3 |
| ★ | `5403` | `terbutaline` | Terbutaline | تيربوتالين | `bag` | C12H19NO3 |
| · | `3343` | `fenoterol` | Fenoterol | فينوتيرول | `bag` | C17H21NO4 |
| ★★ | `2083` | `albuterol` | Albuterol | ألبوتيرول (سالبوتامول) | `bag` | C13H21NO3 |
| ★ | `4845` | `pirbuterol` | Pirbuterol | بيربوتيرول | `bag` | C12H20N2O3 |
| ★★ | `5152` | `salmeterol` | Salmeterol | سالميتيرول | `bag` | C25H37NO4 |
| · | `3083544` | `formoterol` | Formoterol | فورموتيرول | `bag` | C19H24N2O4 |
| · | `33572` | `ritodrine` | Ritodrine | ريتودرين | `bag` | C17H21NO3 |
| · | `3007` | `amphetamine` | Amphetamine | أمفيتامين | `ind` | C9H13N |
| ★★ | `3651` | `hydroxyamphetamine` | Hydroxyamphetamine | هيدروكسي أمفيتامين | `ind` | C9H13NO |
| ★ | `7028` | `pseudoephedrine` | Pseudoephedrine | سودوإفدرين | `ind` | C10H15NO |
| ★ | `9294` | `ephedrine` | Ephedrine | إفدرين | `ind` | C10H15NO |
| ★★ | `5504` | `tolazoline` | Tolazoline | تولازولين | `ablk` | C10H12N2 |
| · | `5775` | `phentolamine` | Phentolamine | فينتولامين | `ablk` | C17H19N3O |
| · | `؟` | `dibenamine` | Dibenamine | ديبين أمين | `ablk` |  |
| ★ | `4768` | `phenoxybenzamine` | Phenoxybenzamine | فينوكسي بنزامين | `ablk` | C18H22ClNO |
| ★ | `4893` | `prazosin` | Prazosin | برازوسين | `ablk` | C19H21N5O4 |
| · | `5401` | `terazosin` | Terazosin | تيرازوسين | `ablk` | C19H25N5O4 |
| · | `3157` | `doxazosin` | Doxazosin | دوكسازوسين | `ablk` | C23H25N5O5 |
| ★ | `2092` | `alfuzosin` | Alfuzosin | ألفوزوسين | `ablk` | C19H27N5O4 |
| ★ | `129211` | `tamsulosin` | Tamsulosin | تامسولوسين | `ablk` | C20H28N2O5S |
| ★ | `4205` | `mirtazapine` | Mirtazapine | ميرتازابين | `ablk` | C17H19N3 |
| ★ | `5806` | `dichloroisoproterenol` | Dichloroisoproterenol | ثنائي كلورو إيزوبروتيرينول | `bblk` | C11H15Cl2NO |
| ★★ | `4930` | `pronethalol` | Pronethalol | برونيثالول | `bblk` | C15H19NO |
| ★ | `4946` | `propranolol` | Propranolol | بروبرانولول | `bblk` | C16H21NO2 |
| ★ | `39147` | `nadolol` | Nadolol | نادولول | `bblk` | C17H27NO4 |
| · | `33624` | `timolol` | Timolol | تيمولول | `bblk` | C13H24N4O3S |
| · | `5253` | `sotalol` | Sotalol | سوتالول | `bblk` | C12H20N2O3S |
| · | `4883` | `practolol` | Practolol | براكتولول | `bblk` | C14H22N2O3 |
| · | `1978` | `acebutolol` | Acebutolol | أسيبوتولول | `bblk` | C18H28N2O4 |
| ★ | `2249` | `atenolol` | Atenolol | أتينولول | `bblk` | C14H22N2O3 |
| · | `2369` | `betaxolol` | Betaxolol | بيتاكسولول | `bblk` | C18H29NO3 |
| · | `2405` | `bisoprolol` | Bisoprolol | بيزوبرولول | `bblk` | C18H31NO4 |
| ★ | `59768` | `esmolol` | Esmolol | إزمولول | `bblk` | C16H25NO4 |
| ★ | `3869` | `labetalol` | Labetalol | لابيتالول | `bblk` | C19H24N2O3 |
| ★ | `2585` | `carvedilol` | Carvedilol | كارفيديلول | `bblk` | C24H26N2O4 |

## الأدوية الكولينية (43)

| | CID | id | الاسم بـ PubChem | عربي | العائلة | الصيغة |
|---|---|---|---|---|---|---|
| ★ | `187` | `acetylcholine` | Acetylcholine | أستيل كولين | `cag` | C7H16NO2+ |
| · | `6114` | `methacholine` | Methacholine | ميثاكولين | `cag` | C8H18NO2+ |
| ★ | `5831` | `carbachol` | Carbachol | كارباكول | `cag` | C6H15ClN2O2 |
| · | `2370` | `bethanechol` | Bethanechol | بيثانيكول | `cag` | C7H17N2O2+ |
| ★★ | `5910` | `pilocarpine` | Pilocarpine | بيلوكاربين | `cag` | C11H16N2O2 |
| · | `9308` | `muscarine` | Muscarine | مسكارين | `cag` | C9H20NO2+ |
| · | `89594` | `nicotine` | Nicotine | نيكوتين | `cag` | C10H14N2 |
| · | `2230` | `arecoline` | Arecoline | أريكولين | `cag` | C8H13NO2 |
| · | `305` | `choline` | Choline | كولين | `cag` | C5H14NO+ |
| ★ | `5983` | `physostigmine` | Physostigmine | فيزوستيغمين | `ache` | C15H21N3O2 |
| ★ | `4456` | `neostigmine` | Neostigmine | نيوستيغمين | `ache` | C12H19N2O2+ |
| · | `4991` | `pyridostigmine` | Pyridostigmine | بيريدوستيغمين | `ache` | C9H13N2O2+ |
| · | `8307` | `edrophonium` | Edrophonium | إدروفونيوم | `ache` | C10H16NO+ |
| ★ | `77991` | `rivastigmine` | Rivastigmine | ريفاستيغمين | `ache` | C14H22N2O2 |
| ★ | `991` | `parathion` | Parathion | باراثيون | `ache` | C10H14NO5PS |
| · | `9395` | `paraoxon` | Paraoxon | باراأوكسون | `ache` | C10H14NO6P |
| · | `4004` | `malathion` | Malathion | مالاثيون | `ache` | C10H19O6PS2 |
| · | `10547` | `echothiophate` | Echothiophate | إيكوثيوفات | `ache` | C9H23INO3PS |
| · | `5936` | `isoflurophate` | Isoflurophate | إيزوفلوروفوسفات | `ache` | C6H14FO3P |
| ★ | `4884` | `pralidoxime` | Pralidoxime | برالي دوكسيم | `ache` | C7H9N2O+ |
| ★ | `174174` | `atropine` | Atropine | أتروبين | `anti` | C17H23NO3 |
| ★ | `154417` | `hyoscyamine` | Hyoscyamine | هيوسيامين | `anti` | C17H23NO3 |
| · | `؟` | `scopolamine` | Scopolamine | سكوبولامين | `anti` |  |
| · | `6321423` | `homatropine` | Homatropine | هوماتروبين | `anti` | C16H21NO3 |
| ★ | `657308` | `ipratropium` | Ipratropium | إبراتروبيوم | `anti` | C20H30BrNO3 |
| ★ | `8424` | `tropine` | Tropine | تروبين | `anti` | C8H15NO |
| · | `10726` | `tropic-acid` | Tropic acid | حمض التروبيك | `anti` | C9H10O3 |
| · | `446220` | `cocaine` | Cocaine | كوكايين | `anti` | C17H21NO4 |
| · | `91460` | `ecgonine` | Ecgonine | إكغونين | `anti` | C9H15NO3 |
| ★ | `2784` | `clidinium` | Clidinium bromide | كليدينيوم | `anti` | C22H26NO3+ |
| · | `2905` | `cyclopentolate` | Cyclopentolate | سيكلوبنتولات | `anti` | C17H25NO3 |
| · | `1201549` | `benztropine` | Benztropine | بنزتروبين | `anti` | C21H25NO |
| ★ | `4601` | `orphenadrine` | Orphenadrine | أورفينادرين | `anti` | C18H23NO |
| ★ | `3100` | `diphenhydramine` | Diphenhydramine | ديفينهيدرامين | `h1` | C17H21NO |
| · | `2381` | `biperiden` | Biperiden | بيبريدين | `anti` | C21H29NO |
| · | `20299` | `tridihexethyl` | Tridihexethyl chloride | تراي ديهيكسيثيل | `anti` | C21H36NO+ |
| · | `5572` | `trihexyphenidyl` | Trihexyphenidyl | تراي هيكسي فينيديل | `anti` | C20H31NO |
| ★ | `3775` | `isopropamide` | Isopropamide iodide | إيزوبروباميد | `anti` | C23H33N2O+ |
| ★ | `4680` | `papaverine` | Papaverine | بابافيرين | `anti` | C20H21NO4 |
| · | `6000` | `tubocurarine` | Tubocurarine | توبوكورارين | `anti` | C37H42Cl2N2O6 |
| · | `3604` | `hexamethonium` | Hexamethonium | هيكساميثونيوم | `anti` | C12H30N2+2 |
| · | `22475` | `succinylcholine` | Succinylcholine | سكسينيل كولين | `anti` | C14H30Cl2N2O4 |
| · | `10921` | `decamethonium` | Decamethonium | ديكاميثونيوم | `anti` | C16H38N2+2 |

## الهستامين ومضادات الهستامين (37)

| | CID | id | الاسم بـ PubChem | عربي | العائلة | الصيغة |
|---|---|---|---|---|---|---|
| ★ | `774` | `histamine` | Histamine | هستامين | `h1` | C5H9N3 |
| · | `6274` | `histidine` | L-Histidine | هيستيدين | `h1` | C6H9N3O2 |
| · | `13751` | `phenbenzamine` | Phenbenzamine | فينبنزامين | `h1` | C17H22N2 |
| ★ | `5587` | `tripelennamine` | Tripelennamine | تراي بيلين أمين | `h1` | C16H21N3 |
| · | `4992` | `pyrilamine` | Pyrilamine | بيريلامين | `h1` | C17H23N3O |
| · | `25295` | `chloropyramine` | Chloropyramine | كلوروبيرامين | `h1` | C16H20ClN3 |
| · | `5457` | `thonzylamine` | Thonzylamine | ثونزيل أمين | `h1` | C16H22N4O |
| · | `3162` | `doxylamine` | Doxylamine | دوكسيل أمين | `h1` | C17H22N2O |
| · | `2564` | `carbinoxamine` | Carbinoxamine | كاربينوكسامين | `h1` | C16H19ClN2O |
| · | `26987` | `clemastine` | Clemastine | كليماستين | `h1` | C21H26ClNO |
| · | `3103` | `diphenylpyraline` | Diphenylpyraline | ديفينيل بيرالين | `h1` | C19H23NO |
| ★ | `4761` | `pheniramine` | Pheniramine | فينيرامين | `h1` | C16H20N2 |
| ★ | `2725` | `chlorpheniramine` | Chlorpheniramine | كلورفينيرامين | `h1` | C16H19ClN2 |
| · | `6834` | `brompheniramine` | Brompheniramine | بروم فينيرامين | `h1` | C16H19BrN2 |
| ★ | `6726` | `cyclizine` | Cyclizine | سيكليزين | `h1` | C18H22N2 |
| ★★ | `4034` | `meclizine` | Meclizine | ميكليزين | `h1` | C25H27ClN2 |
| ★★ | `6729` | `buclizine` | Buclizine | بوكليزين | `h1` | C28H33ClN2 |
| · | `3658` | `hydroxyzine` | Hydroxyzine | هيدروكسيزين | `h1` | C21H27ClN2O2 |
| ★ | `2678` | `cetirizine` | Cetirizine | سيتيريزين | `h1` | C21H25ClN2O3 |
| · | `1549000` | `levocetirizine` | Levocetirizine | ليفوسيتيريزين | `h1` | C21H25ClN2O3 |
| ★ | `4927` | `promethazine` | Promethazine | بروميثازين | `h1` | C17H20N2S |
| ★ | `2913` | `cyproheptadine` | Cyproheptadine | سيبروهيبتادين | `h1` | C21H21N |
| · | `19861` | `azatadine` | Azatadine | أزاتادين | `h1` | C20H22N2 |
| · | `2247` | `astemizole` | Astemizole | أستيميزول | `h1` | C28H31FN4O |
| · | `5405` | `terfenadine` | Terfenadine | تيرفينادين | `h1` | C32H41NO2 |
| · | `3348` | `fexofenadine` | Fexofenadine | فيكسوفينادين | `h1` | C32H39NO4 |
| · | `3957` | `loratadine` | Loratadine | لوراتادين | `h1` | C22H23ClN2O2 |
| ★ | `124087` | `desloratadine` | Desloratadine | ديسلوراتادين | `h1` | C19H19ClN2 |
| · | `2756` | `cimetidine` | Cimetidine | سيميتيدين | `h2` | C10H16N6S |
| ★ | `3001055` | `ranitidine` | Ranitidine | رانيتيدين | `h2` | C13H22N4O3S |
| ★ | `3325` | `famotidine` | Famotidine | فاموتيدين | `h2` | C8H15N7O2S3 |
| · | `3033637` | `nizatidine` | Nizatidine | نيزاتيدين | `h2` | C12H21N5O2S2 |
| ★★ | `4594` | `omeprazole` | Omeprazole | أوميبرازول | `h2` | C17H19N3O3S |
| · | `9579578` | `esomeprazole` | Esomeprazole | إيزوميبرازول | `h2` | C17H19N3O3S |
| · | `3883` | `lansoprazole` | Lansoprazole | لانسوبرازول | `h2` | C16H14F3N3O2S |
| · | `4679` | `pantoprazole` | Pantoprazole | بانتوبرازول | `h2` | C16H15F2N3O4S |
| · | `5029` | `rabeprazole` | Rabeprazole | رابيبرازول | `h2` | C18H21N3O3S |

## المسكّنات الأفيونية (27)

| | CID | id | الاسم بـ PubChem | عربي | العائلة | الصيغة |
|---|---|---|---|---|---|---|
| ★★ | `5288826` | `morphine` | Morphine | مورفين | `opi` | C17H19NO3 |
| ★ | `5284371` | `codeine` | Codeine | كودايين | `opi` | C18H21NO3 |
| ★ | `5462328` | `heroin` | Heroin | هيروين | `opi` | C21H23NO5 |
| ★ | `5284570` | `hydromorphone` | Hydromorphone | هيدرومورفون | `opi` | C17H19NO3 |
| ★★ | `5284569` | `hydrocodone` | Hydrocodone | هيدروكودون | `opi` | C18H21NO3 |
| · | `5284603` | `oxycodone` | Oxycodone | أوكسي كودون | `opi` | C18H21NO4 |
| · | `5284604` | `oxymorphone` | Oxymorphone | أوكسي مورفون | `opi` | C17H19NO4 |
| · | `5462508` | `normorphine` | Normorphine | نورمورفين | `opi` | C16H17NO3 |
| ★ | `5359272` | `levorphanol` | Levorphanol | ليفورفانول | `opi` | C17H23NO |
| ★ | `5360696` | `dextromethorphan` | Dextromethorphan | ديكستروميثورفان | `opi` | C18H25NO |
| ★ | `441278` | `pentazocine` | Pentazocine | بنتازوسين | `opi` | C19H27NO |
| ★ | `4058` | `meperidine` | Meperidine | ميبيريدين | `opi` | C15H21NO2 |
| · | `؟` | `normeperidine` | Normeperidine | نورميبيريدين | `opi` |  |
| ★★ | `3345` | `fentanyl` | Fentanyl | فنتانيل | `opi` | C22H28N2O |
| · | `41693` | `sufentanil` | Sufentanil | سوفنتانيل | `opi` | C22H30N2O2S |
| ★★ | `51263` | `alfentanil` | Alfentanil | ألفنتانيل | `opi` | C21H32N6O3 |
| · | `60815` | `remifentanil` | Remifentanil | ريميفنتانيل | `opi` | C20H28N2O5 |
| ★ | `4095` | `methadone` | Methadone | ميثادون | `opi` | C21H27NO |
| ★★ | `3955` | `loperamide` | Loperamide | لوبيراميد | `opi` | C29H33ClN2O2 |
| · | `13505` | `diphenoxylate` | Diphenoxylate | ديفينوكسيلات | `opi` | C30H32N2O2 |
| ★ | `33741` | `tramadol` | Tramadol | ترامادول | `opi` | C16H25NO2 |
| ★ | `5311304` | `nalbuphine` | Nalbuphine | نالبوفين | `opi` | C21H27NO4 |
| ★★ | `5361092` | `butorphanol` | Butorphanol | بوتورفانول | `opi` | C21H29NO2 |
| ★ | `5284596` | `naloxone` | Naloxone | نالوكسون | `opi` | C19H21NO4 |
| ★ | `5360515` | `naltrexone` | Naltrexone | نالتريكسون | `opi` | C20H23NO4 |
| ★ | `5284594` | `nalmefene` | Nalmefene | نالميفين | `opi` | C21H25NO3 |
| · | `5361918` | `methylnaltrexone` | Methylnaltrexone | ميثيل نالتريكسون | `opi` | C21H26NO4+ |

## مضادات الالتهاب غير الستيرويدية (22)

| | CID | id | الاسم بـ PubChem | عربي | العائلة | الصيغة |
|---|---|---|---|---|---|---|
| ★ | `2244` | `aspirin` | Aspirin | أسبرين | `nsaid` | C9H8O4 |
| · | `338` | `salicylic-acid` | Salicylic acid | حمض الساليسيليك | `nsaid` | C7H6O3 |
| ★ | `5161` | `salsalate` | Salsalate | سالسالات | `nsaid` | C14H10O5 |
| ★ | `3059` | `diflunisal` | Diflunisal | ديفلونيسال | `nsaid` | C13H8F2O3 |
| ★ | `5147` | `salicylamide` | Salicylamide | ساليسيل أميد | `nsaid` | C7H7NO2 |
| · | `16760658` | `sodium-salicylate` | Sodium salicylate | ساليسيلات الصوديوم | `nsaid` | C7H5NaO3 |
| ★ | `3715` | `indomethacin` | Indomethacin | إندوميثاسين | `nsaid` | C19H16ClNO4 |
| ★ | `1548887` | `sulindac` | Sulindac | سولينداك | `nsaid` | C20H17FO3S |
| ★ | `3308` | `etodolac` | Etodolac | إيتودولاك | `nsaid` | C17H21NO3 |
| ★★ | `3672` | `ibuprofen` | Ibuprofen | إيبوبروفين | `nsaid` | C13H18O2 |
| ★★ | `156391` | `naproxen` | Naproxen | نابروكسين | `nsaid` | C14H14O3 |
| · | `3825` | `ketoprofen` | Ketoprofen | كيتوبروفين | `nsaid` | C16H14O3 |
| ★ | `4614` | `oxaprozin` | Oxaprozin | أوكسابروزين | `nsaid` | C18H15NO3 |
| · | `4409` | `nabumetone` | Nabumetone | نابوميتون | `nsaid` | C15H16O2 |
| ★ | `4044` | `mefenamic-acid` | Mefenamic acid | حمض الميفيناميك | `nsaid` | C15H15NO2 |
| · | `4037` | `meclofenamate` | Meclofenamate | ميكلوفيناميك | `nsaid` | C14H11Cl2NO2 |
| · | `3033` | `diclofenac` | Diclofenac | ديكلوفيناك | `nsaid` | C14H11Cl2NO2 |
| ★ | `54676228` | `piroxicam` | Piroxicam | بيروكسيكام | `nsaid` | C15H13N3O4S |
| · | `54677470` | `meloxicam` | Meloxicam | ميلوكسيكام | `nsaid` | C14H13N3O4S2 |
| ★ | `2662` | `celecoxib` | Celecoxib | سيليكوكسيب | `nsaid` | C17H14F3N3O2S |
| ★★ | `1983` | `paracetamol` | Acetaminophen | باراسيتامول | `nsaid` | C8H9NO2 |
| ★ | `12035` | `acetylcysteine` | Acetylcysteine | أسيتيل سيستئين | `nsaid` | C5H9NO3S |

## ملاحظات

- `diphenhydramine` بينحسب مرة وحدة، بس بيظهر بفصل الكولينية كمان (الشرائح بتقارنه بـ orphenadrine).
- الأسماء بالعمود التالت هي اللي بينبحث فيها بـ PubChem؛ لو اسم ما طلع، السكريبت بيطبعه وبتدوّر عليه بالإيد.
- `fam` بيطابق تبويبات العائلات بـ `medchem2-quiz.js` (PD_MED2_FAMS).
- بعد ما تنزل الجزيئات: بدها تعبئة `PD_MED2_FEAT` و`PD_MED2_OVR` و`PD_MED2_PAIRS` بـ `medchem2-quiz.js`
  (أسماء الأجزاء بتطلع من `pack-molecules.py` وبتنحطّ بـ `medchem2-data.js`)، وكمان `medchem2-train.js` لـ «R أو S؟».
