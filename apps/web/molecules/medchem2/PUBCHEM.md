# الكيمياء الطبية (2): المركبات اللي بدها تنزيل من PubChem

> اتكتب يوم 2 ديسمبر 2026، من شرائح المادة (275 سلايد) وخمس أوراق امتحانات.

**المطلوب لكل مركب ملفّين** من PubChem:

- `apps/web/molecules/medchem2/<CID>.sdf` — الـ **3D Conformer** (هاد اللي بينعمل منه النموذج ثلاثي الأبعاد)
- `apps/web/molecules/medchem2/2d/<CID>.sdf` — الـ **2D Structure** (منه بتتعمل الرسمة ثنائية الأبعاد وقيم R/S)

لو المركب ما إله 3D conformer بـ PubChem (بيصير مع الجزيئات الكبيرة زي tubocurarine)، نزّل الـ 2D بس
وحطّ `"d2": 1` بمدخله بـ `meta.json` — الرسمة بتصير هي النموذج.

**الأرقام (CIDs) مش مكتوبة هون لأن PubChem محجوب عن بيئة الشغل**، وما بدي أكتب أرقاماً من الذاكرة
وينزل غلط صامت. بدل هيك: شغّل `python3 -I scripts/fetch-medchem2.py` من جهازك — بيقرأ `names.json`،
بيجيب الـ CID لكل اسم من PubChem، بينزّل الملفّين، وبيكتب:

- `apps/web/molecules/medchem2/cids.txt` — جدول `id → CID` (هاد ملف الأرقام)
- `apps/web/molecules/medchem2/meta.json` — جاهز للـ packer، بالترتيب اللي بالشرائح

وبعدها: `python3 -I scripts/pack-molecules.py --med2` ← بيطلّع `medchem2-data.js`.

الأولوية: ★★ = طلع **رسمته** بسؤال امتحان (لازم) · ★ = مذكور بحلّ سؤال · · = من الشرائح بس.

**المجموع: 180 مركب** — منهم 20 بأولوية ★★ و74 بأولوية ★.


## الأدوية الأدرينالية (51)

| | id | الاسم بـ PubChem | عربي | العائلة |
|---|---|---|---|---|
| ★ | `norepinephrine` | Norepinephrine | نورإبينفرين | `cat` |
| ★ | `epinephrine` | Epinephrine | إبينفرين | `cat` |
| · | `dopamine` | Dopamine | دوبامين | `cat` |
| ★ | `isoproterenol` | Isoproterenol | إيزوبروتيرينول | `cat` |
| ★ | `phenylephrine` | Phenylephrine | فينيل إفرين | `aag` |
| · | `metaraminol` | Metaraminol | ميتارامينول | `aag` |
| · | `methoxamine` | Methoxamine | ميثوكسامين | `aag` |
| · | `xylometazoline` | Xylometazoline | زايلوميتازولين | `aag` |
| ★★ | `oxymetazoline` | Oxymetazoline | أوكسي ميتازولين | `aag` |
| · | `tetrahydrozoline` | Tetrahydrozoline | تتراهيدروزولين | `aag` |
| · | `naphazoline` | Naphazoline | نافازولين | `aag` |
| ★ | `clonidine` | Clonidine | كلونيدين | `aag` |
| · | `apraclonidine` | Apraclonidine | أبراكلونيدين | `aag` |
| ★ | `methyldopa` | Methyldopa | ميثيل دوبا | `aag` |
| ★★ | `dobutamine` | Dobutamine | دوبوتامين | `cat` |
| · | `metaproterenol` | Metaproterenol | ميتابروتيرينول | `bag` |
| ★ | `terbutaline` | Terbutaline | تيربوتالين | `bag` |
| · | `fenoterol` | Fenoterol | فينوتيرول | `bag` |
| ★★ | `albuterol` | Albuterol | ألبوتيرول (سالبوتامول) | `bag` |
| ★ | `pirbuterol` | Pirbuterol | بيربوتيرول | `bag` |
| ★★ | `salmeterol` | Salmeterol | سالميتيرول | `bag` |
| · | `formoterol` | Formoterol | فورموتيرول | `bag` |
| · | `ritodrine` | Ritodrine | ريتودرين | `bag` |
| · | `amphetamine` | Amphetamine | أمفيتامين | `ind` |
| ★★ | `hydroxyamphetamine` | Hydroxyamphetamine | هيدروكسي أمفيتامين | `ind` |
| ★ | `pseudoephedrine` | Pseudoephedrine | سودوإفدرين | `ind` |
| ★ | `ephedrine` | Ephedrine | إفدرين | `ind` |
| ★★ | `tolazoline` | Tolazoline | تولازولين | `ablk` |
| · | `phentolamine` | Phentolamine | فينتولامين | `ablk` |
| · | `dibenamine` | Dibenamine | ديبين أمين | `ablk` |
| ★ | `phenoxybenzamine` | Phenoxybenzamine | فينوكسي بنزامين | `ablk` |
| ★ | `prazosin` | Prazosin | برازوسين | `ablk` |
| · | `terazosin` | Terazosin | تيرازوسين | `ablk` |
| · | `doxazosin` | Doxazosin | دوكسازوسين | `ablk` |
| ★ | `alfuzosin` | Alfuzosin | ألفوزوسين | `ablk` |
| ★ | `tamsulosin` | Tamsulosin | تامسولوسين | `ablk` |
| ★ | `mirtazapine` | Mirtazapine | ميرتازابين | `ablk` |
| ★ | `dichloroisoproterenol` | Dichloroisoproterenol | ثنائي كلورو إيزوبروتيرينول | `bblk` |
| ★★ | `pronethalol` | Pronethalol | برونيثالول | `bblk` |
| ★ | `propranolol` | Propranolol | بروبرانولول | `bblk` |
| ★ | `nadolol` | Nadolol | نادولول | `bblk` |
| · | `timolol` | Timolol | تيمولول | `bblk` |
| · | `sotalol` | Sotalol | سوتالول | `bblk` |
| · | `practolol` | Practolol | براكتولول | `bblk` |
| · | `acebutolol` | Acebutolol | أسيبوتولول | `bblk` |
| ★ | `atenolol` | Atenolol | أتينولول | `bblk` |
| · | `betaxolol` | Betaxolol | بيتاكسولول | `bblk` |
| · | `bisoprolol` | Bisoprolol | بيزوبرولول | `bblk` |
| ★ | `esmolol` | Esmolol | إزمولول | `bblk` |
| ★ | `labetalol` | Labetalol | لابيتالول | `bblk` |
| ★ | `carvedilol` | Carvedilol | كارفيديلول | `bblk` |

## الأدوية الكولينية (43)

| | id | الاسم بـ PubChem | عربي | العائلة |
|---|---|---|---|---|
| ★ | `acetylcholine` | Acetylcholine | أستيل كولين | `cag` |
| · | `methacholine` | Methacholine | ميثاكولين | `cag` |
| ★ | `carbachol` | Carbachol | كارباكول | `cag` |
| · | `bethanechol` | Bethanechol | بيثانيكول | `cag` |
| ★★ | `pilocarpine` | Pilocarpine | بيلوكاربين | `cag` |
| · | `muscarine` | Muscarine | مسكارين | `cag` |
| · | `nicotine` | Nicotine | نيكوتين | `cag` |
| · | `arecoline` | Arecoline | أريكولين | `cag` |
| · | `choline` | Choline | كولين | `cag` |
| ★ | `physostigmine` | Physostigmine | فيزوستيغمين | `ache` |
| ★ | `neostigmine` | Neostigmine | نيوستيغمين | `ache` |
| · | `pyridostigmine` | Pyridostigmine | بيريدوستيغمين | `ache` |
| · | `edrophonium` | Edrophonium | إدروفونيوم | `ache` |
| ★ | `rivastigmine` | Rivastigmine | ريفاستيغمين | `ache` |
| ★ | `parathion` | Parathion | باراثيون | `ache` |
| · | `paraoxon` | Paraoxon | باراأوكسون | `ache` |
| · | `malathion` | Malathion | مالاثيون | `ache` |
| · | `echothiophate` | Echothiophate | إيكوثيوفات | `ache` |
| · | `isoflurophate` | Isoflurophate | إيزوفلوروفوسفات | `ache` |
| ★ | `pralidoxime` | Pralidoxime | برالي دوكسيم | `ache` |
| ★ | `atropine` | Atropine | أتروبين | `anti` |
| ★ | `hyoscyamine` | Hyoscyamine | هيوسيامين | `anti` |
| · | `scopolamine` | Scopolamine | سكوبولامين | `anti` |
| · | `homatropine` | Homatropine | هوماتروبين | `anti` |
| ★ | `ipratropium` | Ipratropium | إبراتروبيوم | `anti` |
| ★ | `tropine` | Tropine | تروبين | `anti` |
| · | `tropic-acid` | Tropic acid | حمض التروبيك | `anti` |
| · | `cocaine` | Cocaine | كوكايين | `anti` |
| · | `ecgonine` | Ecgonine | إكغونين | `anti` |
| ★ | `clidinium` | Clidinium bromide | كليدينيوم | `anti` |
| · | `cyclopentolate` | Cyclopentolate | سيكلوبنتولات | `anti` |
| · | `benztropine` | Benztropine | بنزتروبين | `anti` |
| ★ | `orphenadrine` | Orphenadrine | أورفينادرين | `anti` |
| ★ | `diphenhydramine` | Diphenhydramine | ديفينهيدرامين | `h1` |
| · | `biperiden` | Biperiden | بيبريدين | `anti` |
| · | `tridihexethyl` | Tridihexethyl chloride | تراي ديهيكسيثيل | `anti` |
| · | `trihexyphenidyl` | Trihexyphenidyl | تراي هيكسي فينيديل | `anti` |
| ★ | `isopropamide` | Isopropamide iodide | إيزوبروباميد | `anti` |
| ★ | `papaverine` | Papaverine | بابافيرين | `anti` |
| · | `tubocurarine` | Tubocurarine | توبوكورارين | `anti` |
| · | `hexamethonium` | Hexamethonium | هيكساميثونيوم | `anti` |
| · | `succinylcholine` | Succinylcholine | سكسينيل كولين | `anti` |
| · | `decamethonium` | Decamethonium | ديكاميثونيوم | `anti` |

## الهستامين ومضادات الهستامين (37)

| | id | الاسم بـ PubChem | عربي | العائلة |
|---|---|---|---|---|
| ★ | `histamine` | Histamine | هستامين | `h1` |
| · | `histidine` | L-Histidine | هيستيدين | `h1` |
| · | `phenbenzamine` | Phenbenzamine | فينبنزامين | `h1` |
| ★ | `tripelennamine` | Tripelennamine | تراي بيلين أمين | `h1` |
| · | `pyrilamine` | Pyrilamine | بيريلامين | `h1` |
| · | `chloropyramine` | Chloropyramine | كلوروبيرامين | `h1` |
| · | `thonzylamine` | Thonzylamine | ثونزيل أمين | `h1` |
| · | `doxylamine` | Doxylamine | دوكسيل أمين | `h1` |
| · | `carbinoxamine` | Carbinoxamine | كاربينوكسامين | `h1` |
| · | `clemastine` | Clemastine | كليماستين | `h1` |
| · | `diphenylpyraline` | Diphenylpyraline | ديفينيل بيرالين | `h1` |
| ★ | `pheniramine` | Pheniramine | فينيرامين | `h1` |
| ★ | `chlorpheniramine` | Chlorpheniramine | كلورفينيرامين | `h1` |
| · | `brompheniramine` | Brompheniramine | بروم فينيرامين | `h1` |
| ★ | `cyclizine` | Cyclizine | سيكليزين | `h1` |
| ★★ | `meclizine` | Meclizine | ميكليزين | `h1` |
| ★★ | `buclizine` | Buclizine | بوكليزين | `h1` |
| · | `hydroxyzine` | Hydroxyzine | هيدروكسيزين | `h1` |
| ★ | `cetirizine` | Cetirizine | سيتيريزين | `h1` |
| · | `levocetirizine` | Levocetirizine | ليفوسيتيريزين | `h1` |
| ★ | `promethazine` | Promethazine | بروميثازين | `h1` |
| ★ | `cyproheptadine` | Cyproheptadine | سيبروهيبتادين | `h1` |
| · | `azatadine` | Azatadine | أزاتادين | `h1` |
| · | `astemizole` | Astemizole | أستيميزول | `h1` |
| · | `terfenadine` | Terfenadine | تيرفينادين | `h1` |
| · | `fexofenadine` | Fexofenadine | فيكسوفينادين | `h1` |
| · | `loratadine` | Loratadine | لوراتادين | `h1` |
| ★ | `desloratadine` | Desloratadine | ديسلوراتادين | `h1` |
| · | `cimetidine` | Cimetidine | سيميتيدين | `h2` |
| ★ | `ranitidine` | Ranitidine | رانيتيدين | `h2` |
| ★ | `famotidine` | Famotidine | فاموتيدين | `h2` |
| · | `nizatidine` | Nizatidine | نيزاتيدين | `h2` |
| ★★ | `omeprazole` | Omeprazole | أوميبرازول | `h2` |
| · | `esomeprazole` | Esomeprazole | إيزوميبرازول | `h2` |
| · | `lansoprazole` | Lansoprazole | لانسوبرازول | `h2` |
| · | `pantoprazole` | Pantoprazole | بانتوبرازول | `h2` |
| · | `rabeprazole` | Rabeprazole | رابيبرازول | `h2` |

## المسكّنات الأفيونية (27)

| | id | الاسم بـ PubChem | عربي | العائلة |
|---|---|---|---|---|
| ★★ | `morphine` | Morphine | مورفين | `opi` |
| ★ | `codeine` | Codeine | كودايين | `opi` |
| ★ | `heroin` | Heroin | هيروين | `opi` |
| ★ | `hydromorphone` | Hydromorphone | هيدرومورفون | `opi` |
| ★★ | `hydrocodone` | Hydrocodone | هيدروكودون | `opi` |
| · | `oxycodone` | Oxycodone | أوكسي كودون | `opi` |
| · | `oxymorphone` | Oxymorphone | أوكسي مورفون | `opi` |
| · | `normorphine` | Normorphine | نورمورفين | `opi` |
| ★ | `levorphanol` | Levorphanol | ليفورفانول | `opi` |
| ★ | `dextromethorphan` | Dextromethorphan | ديكستروميثورفان | `opi` |
| ★ | `pentazocine` | Pentazocine | بنتازوسين | `opi` |
| ★ | `meperidine` | Meperidine | ميبيريدين | `opi` |
| · | `normeperidine` | Normeperidine | نورميبيريدين | `opi` |
| ★★ | `fentanyl` | Fentanyl | فنتانيل | `opi` |
| · | `sufentanil` | Sufentanil | سوفنتانيل | `opi` |
| ★★ | `alfentanil` | Alfentanil | ألفنتانيل | `opi` |
| · | `remifentanil` | Remifentanil | ريميفنتانيل | `opi` |
| ★ | `methadone` | Methadone | ميثادون | `opi` |
| ★★ | `loperamide` | Loperamide | لوبيراميد | `opi` |
| · | `diphenoxylate` | Diphenoxylate | ديفينوكسيلات | `opi` |
| ★ | `tramadol` | Tramadol | ترامادول | `opi` |
| ★ | `nalbuphine` | Nalbuphine | نالبوفين | `opi` |
| ★★ | `butorphanol` | Butorphanol | بوتورفانول | `opi` |
| ★ | `naloxone` | Naloxone | نالوكسون | `opi` |
| ★ | `naltrexone` | Naltrexone | نالتريكسون | `opi` |
| ★ | `nalmefene` | Nalmefene | نالميفين | `opi` |
| · | `methylnaltrexone` | Methylnaltrexone | ميثيل نالتريكسون | `opi` |

## مضادات الالتهاب غير الستيرويدية (22)

| | id | الاسم بـ PubChem | عربي | العائلة |
|---|---|---|---|---|
| ★ | `aspirin` | Aspirin (عنا: CID 2244) | أسبرين | `nsaid` |
| · | `salicylic-acid` | Salicylic acid (عنا: CID 338) | حمض الساليسيليك | `nsaid` |
| ★ | `salsalate` | Salsalate | سالسالات | `nsaid` |
| ★ | `diflunisal` | Diflunisal | ديفلونيسال | `nsaid` |
| ★ | `salicylamide` | Salicylamide | ساليسيل أميد | `nsaid` |
| · | `sodium-salicylate` | Sodium salicylate | ساليسيلات الصوديوم | `nsaid` |
| ★ | `indomethacin` | Indomethacin | إندوميثاسين | `nsaid` |
| ★ | `sulindac` | Sulindac | سولينداك | `nsaid` |
| ★ | `etodolac` | Etodolac | إيتودولاك | `nsaid` |
| ★★ | `ibuprofen` | Ibuprofen | إيبوبروفين | `nsaid` |
| ★★ | `naproxen` | Naproxen | نابروكسين | `nsaid` |
| · | `ketoprofen` | Ketoprofen | كيتوبروفين | `nsaid` |
| ★ | `oxaprozin` | Oxaprozin | أوكسابروزين | `nsaid` |
| · | `nabumetone` | Nabumetone | نابوميتون | `nsaid` |
| ★ | `mefenamic-acid` | Mefenamic acid | حمض الميفيناميك | `nsaid` |
| · | `meclofenamate` | Meclofenamate | ميكلوفيناميك | `nsaid` |
| · | `diclofenac` | Diclofenac | ديكلوفيناك | `nsaid` |
| ★ | `piroxicam` | Piroxicam | بيروكسيكام | `nsaid` |
| · | `meloxicam` | Meloxicam | ميلوكسيكام | `nsaid` |
| ★ | `celecoxib` | Celecoxib (عنا: CID 2662) | سيليكوكسيب | `nsaid` |
| ★★ | `paracetamol` | Acetaminophen (عنا: CID 1983) | باراسيتامول | `nsaid` |
| ★ | `acetylcysteine` | Acetylcysteine | أسيتيل سيستئين | `nsaid` |

## ملاحظات

- `diphenhydramine` بينحسب مرة وحدة، بس بيظهر بفصل الكولينية كمان (الشرائح بتقارنه بـ orphenadrine).
- الأسماء بالعمود التالت هي اللي بينبحث فيها بـ PubChem؛ لو اسم ما طلع، السكريبت بيطبعه وبتدوّر عليه بالإيد.
- `fam` بيطابق تبويبات العائلات بـ `medchem2-quiz.js` (PD_MED2_FAMS).
- بعد ما تنزل الجزيئات: بدها تعبئة `PD_MED2_FEAT` و`PD_MED2_OVR` و`PD_MED2_PAIRS` بـ `medchem2-quiz.js`
  (أسماء الأجزاء بتطلع من `pack-molecules.py` وبتنحطّ بـ `medchem2-data.js`)، وكمان `medchem2-train.js` لـ «R أو S؟».
