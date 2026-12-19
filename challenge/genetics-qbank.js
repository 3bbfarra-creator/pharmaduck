/* PharmaDuck — علم الوراثة الجزيئي — بنك الأسئلة window.PD_GEN_QBANK (2026-12-06)
   أسئلة مرجعية بأسلوب كتب الأسئلة المعروفة بالمادة (Weaver «Molecular Biology»، Brooker «Genetics»، Lippincott)،
   بصياغتنا. السؤال بالإنجليزي، والتوضيح بالعربي وآخره رقم الشريحة (رقم صفحة الـ PDF).
   لكل محاضرة 4 مراحل: 1 الأساسيات · 2 الآليات · 3 التطبيق (تسلسلات وحالات) · 4 الزعيم (مختلط وأصعب).
   الصف: [مرحلة، رقم القسم بشرح المحاضرة (من 1)، السؤال، الخيارات، رقم الصح، التوضيح]
   أسئلة الامتحانات السابقة (ميد وفاينل 2026) بملف لحالها: genetics-past.js. */
(() => {
  const R = {
    intro: [
      [1, 1, 'Molecular genetics is best described as the study of:', ['The structure and function of genes at the molecular level', 'The classification of organisms by their outward appearance', 'The inheritance of traits using only family pedigrees', 'The chemical structure of proteins and enzymes alone'], 0, 'دراسة تركيب الجين ووظيفته وتعبيره على المستوى الجزيئي · شريحة 4.'],
      [1, 2, 'Mendel published his work on inheritance in the garden pea in:', ['1865', '1869', '1910', '1953'], 0, 'مندل 1865، سبع صفات بالبازيلاء · شريحة 6.'],
      [1, 2, 'Before Mendel, inheritance was thought to occur by:', ['Blending of the parents’ traits', 'Transfer of discrete particles', 'Crossing over between chromosomes', 'Transformation by DNA'], 0, 'كانوا مفكرين الصفات بتختلط (blending)، ومندل أثبت إنها جسيمية · شريحة 6.'],
      [1, 2, 'Different forms of the same gene are called:', ['Alleles', 'Loci', 'Codons', 'Autosomes'], 0, 'الأليلات = أشكال مختلفة لنفس الجين · شريحة 7.'],
      [1, 3, 'Morgan provided the first definitive evidence for the chromosome theory using:', ['The fruit fly Drosophila melanogaster', 'The garden pea Pisum sativum', 'The bacterium Streptococcus pneumoniae', 'Human blood cells from bandages'], 0, 'مورغان 1910 على ذبابة الفاكهة · شريحة 8.'],
      [1, 4, 'Friedrich Miescher named the phosphorus-rich substance he isolated from pus-cell nuclei:', ['Nuclein', 'Chromatin', 'Histone', 'Ribose'], 0, 'ميشر 1869 سمّاها nuclein، وأغلبها كروماتين · شرائح 10، 17.'],
      [1, 5, 'Who found that three bases make up a code word (codon)?', ['Nirenberg and Khorana', 'Meselson and Stahl', 'Watson and Crick', 'Avery and colleagues'], 0, 'نيرنبرغ وخورانا: الكودون تلات قواعد · شريحة 14.'],

      [2, 2, 'A heterozygote usually shows the characteristic dictated by:', ['The dominant allele', 'The recessive allele', 'Both alleles blended equally', 'Neither allele'], 0, 'الـ heterozygote بيبيّن صفة الأليل السائد · شريحة 7.'],
      [2, 2, 'What happens to a recessive allele in a heterozygote?', ['It is not lost and can show itself when paired with another recessive allele', 'It is destroyed during meiosis and never reaches the next generation', 'It converts into the dominant allele after a few generations', 'It blends with the dominant allele to form an intermediate one'], 0, 'المتنحي ما بيضيع؛ بيبيّن بالـ homozygote · شريحة 7.'],
      [2, 3, 'Why was Drosophila more convenient than the pea for genetic studies?', ['Small size, short generation time and many offspring', 'Large chromosomes that are visible without staining', 'It reproduces only asexually, so lines stay pure', 'It has a single chromosome in every body cell'], 0, 'حجم صغير، جيل قصير، نسل كتير · شريحة 8.'],
      [2, 3, 'Morgan assumed that genes are arranged on chromosomes:', ['In a linear fashion, like beads on a string', 'Randomly in clusters that change every division', 'Only on the sex chromosomes', 'In circles around the centromere'], 0, 'الجينات بخط، زي الخرز على الخيط · شريحة 9.'],
      [2, 4, 'In Griffith’s experiment, the avirulent R strain of pneumococcus lacks:', ['A polysaccharide capsule', 'A cell wall', 'Ribosomes', 'Its chromosome'], 0, 'الـ R طافرة بلا كبسولة، فالكريات البيض بتبلعها · شريحة 18.'],
      [2, 5, 'Watson and Crick built their double-helix model mainly from the X-ray diffraction data of:', ['Rosalind Franklin and Maurice Wilkins', 'Meselson and Stahl', 'Nirenberg and Khorana', 'Gregor Mendel'], 0, 'من صور فرانكلين وويلكنز بالأشعة السينية · شريحة 12.'],
      [2, 5, 'The two steps needed to make a polypeptide from a gene are:', ['Transcription and translation', 'Replication and transcription', 'Transformation and transduction', 'Splicing and replication'], 0, 'من الجين للبروتين: transcription ثم translation · شريحة 14.'],

      [3, 4, 'Heat-killed S cells mixed with live R cells killed mice, and live S cells were recovered. This shows:', ['A transforming substance from dead S cells changed R cells into S cells', 'The heat-killed S cells came back to life inside the mice', 'R cells were virulent all along and the capsule was irrelevant', 'The mouse immune system created the capsule on R cells'], 0, 'مادة من البكتيريا الميتة حوّلت R لـ S: transformation · شريحة 18.'],
      [3, 4, 'Avery and colleagues (1944) concluded that the transforming principle was:', ['DNA', 'Protein', 'RNA', 'Polysaccharide capsule'], 0, 'آفري أثبت إنه المادة الوراثية DNA · شريحة 10.'],
      [3, 5, 'Garrod noticed that alkaptonuria behaves as a Mendelian recessive trait. This first linked:', ['A defective gene to a defective enzyme (metabolic step)', 'DNA replication to cell division', 'Chromosomes to sex determination', 'RNA to protein synthesis'], 0, 'مرض من جين معطوب ← تفاعل كيميائي معطوب: بداية فكرة جين-إنزيم · شريحة 11.'],
      [3, 5, 'Meselson and Stahl (1958) showed that DNA replication in bacteria is:', ['Semiconservative', 'Conservative', 'Dispersive', 'Unidirectional'], 0, 'كل جزيء جديد فيه سلسلة قديمة وجديدة · شريحة 12.'],
      [3, 5, 'The finished sequence of the human genome was reported in:', ['2003', '1990', '1975', '2010'], 0, '2003 تسلسل الجينوم البشري كامل · شريحة 15.'],
      [3, 3, 'Most chromosomes that occur in pairs and are not sex chromosomes are called:', ['Autosomes', 'Alleles', 'Gametes', 'Homologues of X'], 0, 'الكروموسومات الجسمية autosomes · شريحة 9.'],

      [4, 5, 'Arrange: (1) chromosome theory proven (2) DNA double helix (3) Mendel’s laws (4) DNA as genetic material. Correct order:', ['3 → 1 → 4 → 2', '3 → 4 → 1 → 2', '1 → 3 → 2 → 4', '4 → 3 → 1 → 2'], 0, 'مندل 1865 ← مورغان 1910 ← آفري 1944 ← واتسون وكريك 1953 · شرائح 6–15.'],
      [4, 5, 'Isolating a gene and placing it in a new organism, developed since the 1970s, is called:', ['Gene cloning', 'Gene mapping', 'Crossing over', 'Transformation'], 0, 'نقل الجين لكائن جديد = gene cloning · شريحة 14.'],
      [4, 5, 'Discovery of crossing over is dated in the course summary to:', ['1909–1911', '1880s', '1944–1952', '1903'], 0, 'العبور 1909–1911 · شريحة 15.'],
      [4, 1, 'Which of these is NOT listed as a topic of molecular genetics?', ['Classification of plant species by flower color', 'Control of gene expression', 'DNA cloning', 'DNA markers'], 0, 'المواضيع: الجينوم، المادة الوراثية، التعبير وتنظيمه، الأدوات، الاستنساخ، الواسمات · شريحة 5.'],
      [4, 4, 'Nuclein, isolated by Miescher, is mostly:', ['Chromatin: DNA with chromosomal proteins', 'Pure RNA from ribosomes', 'Phospholipid from the nuclear envelope', 'Glycogen stored in white cells'], 0, 'النيوكلين أغلبه كروماتين = DNA + بروتينات · شريحة 17.'],
      [4, 2, 'The word “phenotype” comes from a Greek root meaning:', ['Appearance', 'Inheritance', 'Particle', 'Change'], 0, 'من phenomenon = المظهر · شريحة 7.']
    ],

    dna: [
      [1, 1, 'The monomer of nucleic acids is the:', ['Nucleotide', 'Nucleoside', 'Amino acid', 'Histone'], 0, 'النيوكليوتيد وحدة البناء · شريحة 22.'],
      [1, 1, 'A nucleoside consists of:', ['A base and a sugar', 'A base, a sugar and a phosphate', 'A sugar and a phosphate', 'Two bases joined by hydrogen bonds'], 0, 'Nucleoside = قاعدة + سكر؛ زيد فوسفات بيصير nucleotide · شريحة 32.'],
      [1, 1, 'Nucleotides within one DNA strand are joined by:', ['Phosphodiester bonds', 'Hydrogen bonds', 'Peptide bonds', 'Ionic bonds'], 0, 'الفوسفات بيربط السكر عبر 5′ و3′ هيدروكسيل · شرائح 19، 50.'],
      [1, 2, 'Which bases are purines?', ['Adenine and guanine', 'Cytosine and thymine', 'Thymine and uracil', 'Cytosine and uracil'], 0, 'البيورينات A وG، حلقتين · شريحة 25.'],
      [1, 2, 'Guanine pairs with cytosine through:', ['Three hydrogen bonds', 'Two hydrogen bonds', 'One covalent bond', 'Four hydrogen bonds'], 0, 'G≡C تلاتة، A=T اتنين · شرائح 29، 31.'],
      [1, 3, 'The two strands of the DNA double helix are:', ['Antiparallel', 'Parallel', 'Covalently linked base to base', 'Identical in sequence'], 0, 'سلسلة 5′→3′ والتانية 3′→5′ · شريحة 33.'],
      [1, 4, 'The biologically most common form of DNA is:', ['B-DNA', 'A-DNA', 'Z-DNA', 'H-DNA'], 0, 'B-DNA الأشيع والأثبت فيزيولوجياً · شريحة 37.'],

      [2, 2, 'Pyrimidines differ from purines in having:', ['A single six-membered ring', 'A six-membered ring fused to a five-membered ring', 'No nitrogen atoms in the ring', 'A phosphate group attached to the ring'], 0, 'البيريميدين حلقة سداسية وحدة · شريحة 25.'],
      [2, 3, 'In the double helix, the sugar-phosphate backbone is located:', ['On the outside, with the bases pointing inward', 'In the center, with the bases outside', 'Only on one strand', 'Inside the major groove'], 0, 'العمود الفقري برّا والقواعد لجوّا · شريحة 33.'],
      [2, 3, 'Proteins can recognize a particular DNA sequence without unwinding it by binding:', ['Within the major and minor grooves', 'To the phosphodiester bonds only', 'To the free 3′-OH ends', 'Between the two sugar molecules'], 0, 'البروتينات بتقرأ القواعد من الأخاديد · شريحة 35.'],
      [2, 4, 'Z-DNA is described as:', ['Left-handed with a zigzag backbone, about 12 bp per turn', 'Right-handed and wider, about 11 bp per turn', 'Right-handed with about 10 bp per turn', 'Single-stranded and unpaired'], 0, 'Z يساري، متعرّج، 12 زوج باللفّة، ملح عالي · شريحة 40.'],
      [2, 4, 'A-DNA is favored under:', ['Dehydrating (low-water) conditions', 'High salt concentration', 'Plenty of surrounding water', 'Very high temperature'], 0, 'A-DNA لما يقلّ الماء · شريحة 39.'],
      [2, 5, 'Histones bind DNA tightly mainly because:', ['Histones are positively charged and DNA is negatively charged', 'Both are hydrophobic and avoid water', 'Histones form phosphodiester bonds with DNA', 'DNA is positively charged at physiologic pH'], 0, 'الهستونات موجبة والفوسفات سالب · شريحة 45.'],
      [2, 5, 'The nucleosome core contains:', ['Eight histones: two of each of four types', 'Four histones: one of each type', 'Twelve histones in three layers', 'One histone wrapped by DNA once'], 0, '8 هستونات، والـ DNA ملفوف مرتين حواليهم · شرائح 43، 45.'],

      [3, 2, 'A double-stranded DNA contains 30% adenine. What percentage is guanine?', ['20%', '30%', '40%', '70%'], 0, 'A=T=30% ← 60%؛ الباقي 40% بين G وC ← G = 20% · شريحة 29.'],
      [3, 2, 'A dsDNA sample has 22% cytosine. Its thymine content is:', ['28%', '22%', '44%', '56%'], 0, 'C=G=22% ← 44%؛ الباقي 56% ← T = 28% · شريحة 29.'],
      [3, 3, 'If one strand reads 5′-ATGCCA-3′, the complementary strand reads:', ['5′-TGGCAT-3′', '5′-TACGGT-3′', '5′-ATGCCA-3′', '3′-TGGCAT-5′'], 0, 'المكمّل 3′-TACGGT-5′، وبالقراءة 5′→3′ = TGGCAT · شرائح 29، 33.'],
      [3, 3, 'A B-DNA segment of 1,000 bp is about how long?', ['340 nm', '34 nm', '3.4 μm', '100 nm'], 0, '0.34 nm لكل زوج × 1000 = 340 nm · شريحة 37.'],
      [3, 4, 'A B-DNA molecule makes 50 complete turns. It contains about:', ['500 bp', '50 bp', '120 bp', '1,000 bp'], 0, '10 أزواج باللفّة × 50 = 500 · شريحة 37.'],
      [3, 6, 'Azidothymidine (AZT) blocks viral DNA synthesis because it:', ['Lacks a 3′-OH, so no further nucleotide can be added', 'Breaks the hydrogen bonds between strands', 'Binds histones and prevents packaging', 'Adds an extra phosphate to every nucleotide'], 0, 'بلا 3′-OH ← chain terminator؛ AZT وddI ضد الفيروسات القهقرية · شريحة 48.'],
      [3, 6, 'Which pair are base analogs used as anticancer agents?', ['5-Fluorouracil and 6-mercaptopurine', 'Azidothymidine and dideoxyinosine', 'Ethidium bromide and bromouracil', 'Quinolones and rifampin'], 0, '5-FU و6-MP ضد السرطان؛ AZT وddI ضد الفيروسات القهقرية · شريحة 48.'],

      [4, 4, 'Which feature correctly matches B-DNA?', ['Wide, deep major groove and narrow, shallow minor groove', 'Narrow, deep major groove and broad minor groove', 'No discernible major groove', 'Left-handed helix with 12 bp per turn'], 0, 'B: الكبير عريض وعميق، الصغير ضيق وضحل · شريحة 38.'],
      [4, 4, 'A-DNA has been observed at the active site of DNA polymerase and in:', ['Gram-positive bacteria undergoing sporulation', 'Mitochondria under high salt', 'Active genes being transcribed', 'Histone-bound chromatin'], 0, 'A-DNA: موقع البوليميراز وبالبكتيريا موجبة غرام وقت التبوّغ · شريحة 39.'],
      [4, 4, 'The finding that parts of active genes form Z-DNA suggests that Z-DNA may:', ['Play a role in regulating gene transcription', 'Be the main form used for packaging', 'Replace RNA in protein synthesis', 'Act as the replication origin'], 0, 'جينات نشطة فيها Z ← ممكن دور بالتنظيم · شريحة 40.'],
      [4, 5, 'Arrange DNA packing from smallest to largest: (1) 30-nm fiber (2) nucleosome (3) looped domains (4) double helix', ['4 → 2 → 1 → 3', '2 → 4 → 1 → 3', '4 → 1 → 2 → 3', '1 → 2 → 4 → 3'], 0, 'حلزون ← نيوكليوسوم (خرز على خيط) ← ليف 30 nm ← حلقات · شرائح 47، 52.'],
      [4, 5, 'Prokaryotic DNA differs from eukaryotic DNA in packaging because it is:', ['Naked, not organized around histones into nucleosomes', 'Wrapped twice around eight histones', 'Always single-stranded', 'Packed into 80S particles'], 0, 'بالبدائيات الـ DNA عاري بلا نيوكليوسومات · شريحة 43.'],
      [4, 3, 'The overall helix repeat in B-DNA is about 33–34 Å. This corresponds to:', ['About 10 base pairs per turn', 'About 3 base pairs per turn', 'About 20 base pairs per turn', 'One base pair per turn'], 0, '3.4 Å بين الأزواج × 10 = لفّة · شريحة 21.']
    ],

    rna: [
      [1, 1, 'The sugar in RNA is:', ['Ribose', 'Deoxyribose', 'Glucose', 'Fructose'], 0, 'RNA = ribose، DNA = deoxyribose · شريحة 54.'],
      [1, 1, 'Which base replaces thymine in RNA?', ['Uracil', 'Cytosine', 'Adenine', 'Guanine'], 0, 'U بدل T، وبيتزاوج مع A · شريحة 54.'],
      [1, 2, 'The most abundant type of RNA in the cell is:', ['rRNA', 'mRNA', 'tRNA', 'snRNA'], 0, 'rRNA حوالي 75% · شريحة 56.'],
      [1, 2, 'Which RNA carries information from DNA to the ribosomes?', ['mRNA', 'tRNA', 'rRNA', 'snRNA'], 0, 'الـ mRNA الرسول · شرائح 56–57.'],
      [1, 5, 'The part of tRNA that pairs with the codon is the:', ['Anticodon', 'Acceptor stem', 'D loop', 'TΨC loop'], 0, 'الـ anticodon تلات قواعد مكمّلة · شرائح 67، 69.'],
      [1, 6, 'Mitochondrial ribosomes resemble:', ['Prokaryotic ribosomes', 'Eukaryotic cytosolic ribosomes', 'Viral capsids', 'Nucleosomes'], 0, 'ريبوسومات الميتوكوندريا بتشبه البدائيات · شريحة 71.'],
      [1, 4, 'Precursor eukaryotic mRNA (hnRNA) contains both:', ['Exons and introns', 'Codons and anticodons', 'Histones and DNA', 'Promoters and terminators only'], 0, 'الـ hnRNA فيه exons وintrons · شرائح 65، 74.'],

      [2, 3, 'The genetic code is “degenerate” means that:', ['More than one codon can specify the same amino acid', 'One codon can specify more than one amino acid', 'Codons overlap by one base', 'The code differs between species'], 0, 'degenerate = أكتر من كودون لنفس الحمض؛ non-ambiguous = الكودون إله حمض واحد · شريحة 57.'],
      [2, 3, 'mRNA is read by the ribosome in the direction:', ['5′ → 3′', '3′ → 5′', 'Both directions at once', 'From the poly(A) tail inward'], 0, 'الرسالة بتنقرا 5′→3′ · شريحة 57.'],
      [2, 2, 'In eukaryotes, mRNA is transcribed by:', ['RNA polymerase II', 'RNA polymerase I', 'RNA polymerase III', 'DNA primase'], 0, 'pol II للـ mRNA · شريحة 59.'],
      [2, 4, 'The 5′ cap of eukaryotic mRNA:', ['Helps the ribosome bind and protects the mRNA', 'Signals the end of translation', 'Removes introns from the transcript', 'Carries the first amino acid'], 0, 'القبعة بتسهّل الربط وبتعطي ثبات · شريحة 63.'],
      [2, 5, 'The amino acid attaches to tRNA at the:', ['3′ end of the acceptor stem', 'Anticodon loop', 'D loop', '5′ phosphate end'], 0, 'الحمض على طرف الـ acceptor (3′) برابطة إستر · شرائح 67، 69.'],
      [2, 5, 'Which modified nucleotides are characteristic of tRNA?', ['Pseudouridine, dihydrouridine and ribothymidine', 'Deoxyadenosine and deoxyguanosine', '5-fluorouracil and azidothymidine', 'Methylated histones'], 0, 'tRNA فيه ψ وD وT · شريحة 68.'],
      [2, 6, 'The eukaryotic small ribosomal subunit contains which rRNA?', ['18S', '16S', '23S', '28S'], 0, '40S فيه 18S؛ 16S للبدائيات · شريحة 71.'],

      [3, 3, 'Coding (sense) strand: 5′-AGCTGA-3′. The mRNA is:', ['5′-AGCUGA-3′', '5′-UCGACU-3′', '5′-TCAGCT-3′', '3′-AGCUGA-5′'], 0, 'الـ mRNA نفس الـ coding strand بس U بدل T · شرائح 60، 129.'],
      [3, 3, 'Template strand: 3′-TACGGT-5′. The mRNA is:', ['5′-AUGCCA-3′', '5′-TACGGT-3′', '5′-UACGGU-3′', '3′-AUGCCA-5′'], 0, 'المكمّل للقالب مع U: 5′-AUGCCA-3′ · شريحة 60.'],
      [3, 3, 'Translation can begin while bacterial mRNA is still being transcribed because:', ['Prokaryotes have no nucleus separating the two processes', 'Bacterial mRNA has a long poly(A) tail', 'Bacteria splice introns very quickly', 'Bacterial ribosomes bind the 5′ cap'], 0, 'ما في نواة، فالريبوسوم بيرتبط بالـ 5′ والـ 3′ لسا على الـ DNA · شريحة 61.'],
      [3, 3, 'In prokaryotic mRNA, ribosomes bind at the:', ['Shine-Dalgarno sequence', '5′ cap', 'Poly(A) tail', 'TATA box'], 0, 'Shine-Dalgarno بالبدائيات بس · شريحة 62.'],
      [3, 6, 'An antibiotic that targets the 30S subunit binds the ribosomal subunit containing:', ['16S rRNA', '23S rRNA', '18S rRNA', '28S rRNA'], 0, '30S فيه 16S · شريحة 71.'],
      [3, 4, 'The particles that remove introns from hnRNA are:', ['snRNPs (snurps)', 'Histones', 'Release factors', 'Sigma factors'], 0, 'الـ snRNP بيقصّوا الإنترونات · شريحة 74.'],

      [4, 2, 'In prokaryotes, rRNA, mRNA and tRNA are all synthesized by:', ['A single RNA polymerase', 'Three different RNA polymerases', 'DNA polymerase III', 'Primase'], 0, 'بالبدائيات بوليميراز وحيد؛ بالحقيقيات I وII وIII · شريحة 59.'],
      [4, 6, 'The eukaryotic large ribosomal subunit (60S) contains:', ['28S, 5.8S and 5S rRNA', '23S and 5S rRNA', '18S rRNA only', '16S and 5S rRNA'], 0, '60S = 28S + 5.8S + 5S · شرائح 71، 73.'],
      [4, 1, 'Which statement about RNA compared with DNA is FALSE?', ['RNA is less abundant than DNA in the cell', 'RNA is usually single-stranded', 'RNA molecules are much smaller', 'RNA contains ribose'], 0, 'الـ RNA أكتر بكتير من الـ DNA · شريحة 54.'],
      [4, 5, 'A typical tRNA has about how many nucleotides, and what overall shape?', ['~75; L-shaped tertiary structure', '~1,500; linear', '~20; circular', '~300; double helix'], 0, 'حوالي 75 نيوكليوتيد بشكل L · شرائح 67–68.'],
      [4, 4, 'The poly(A) tail of eukaryotic mRNA is added:', ['After transcription, at the 3′ end', 'Before transcription, at the promoter', 'At the 5′ end with the cap', 'In the cytoplasm on the ribosome'], 0, 'الذيل بعد النسخ على الـ 3′، وبيعطي ثبات · شريحة 65.'],
      [4, 1, 'A gene may be transcribed into an RNA that is never translated. Such RNA is called:', ['Non-coding RNA (ncRNA)', 'Messenger RNA', 'Complementary DNA', 'Antisense DNA'], 0, 'RNA غير مشفّر إله وظيفة مباشرة · شريحة 53.']
    ],

    repl: [
      [1, 1, 'In eukaryotes, DNA replication occurs during:', ['S phase', 'G1 phase', 'G2 phase', 'M phase'], 0, 'S = Synthesis · شريحة 76.'],
      [1, 2, 'DNA replication is described as:', ['Semiconservative and bidirectional', 'Conservative and unidirectional', 'Dispersive and bidirectional', 'Semiconservative and unidirectional'], 0, 'شبه محافظ وثنائي الاتجاه · شرائح 78، 80.'],
      [1, 3, 'The enzyme that unwinds the DNA helix at the fork is:', ['Helicase', 'Ligase', 'Primase', 'Topoisomerase'], 0, 'الـ helicase بيفكّ · شريحة 81.'],
      [1, 3, 'The enzyme that synthesizes RNA primers during replication is:', ['Primase', 'Helicase', 'Ligase', 'RNA polymerase II'], 0, 'الـ primase بيعمل بادئ حوالي 10 نيوكليوتيد · شريحة 82.'],
      [1, 3, 'Okazaki fragments are joined by:', ['DNA ligase', 'Primase', 'Helicase', 'Topoisomerase'], 0, 'الـ ligase بيلزقهم · شريحة 89.'],
      [1, 5, 'In prokaryotes, the main replicative enzyme is:', ['DNA polymerase III', 'DNA polymerase I', 'DNA polymerase II', 'DNA polymerase γ'], 0, 'pol III الرئيسي · شريحة 86.'],
      [1, 7, 'In eukaryotes, the ends of linear chromosomes are called:', ['Telomeres', 'Centromeres', 'Origins', 'Okazaki fragments'], 0, 'التيلوميرات · شريحة 240.'],

      [2, 3, 'DNA polymerase cannot start a new strand on its own because it:', ['Needs a primer with a free 3′-OH', 'Cannot read the template strand', 'Requires ribonucleotides', 'Works only on single nucleotides'], 0, 'لازم بادئ فيه 3′-OH · شريحة 82.'],
      [2, 3, 'Single-strand binding proteins at the fork:', ['Keep the separated strands single-stranded', 'Join Okazaki fragments together', 'Make the RNA primers', 'Proofread new DNA'], 0, 'بيمسكوا السلسلة مفتوحة · شريحة 81.'],
      [2, 3, 'Topoisomerases at the replication fork:', ['Relieve supercoiling by breaking and rejoining DNA', 'Synthesize the leading strand', 'Remove RNA primers', 'Unwind the helix by breaking hydrogen bonds'], 0, 'بيمنعوا الالتفاف الزايد بالقطع واللزق · شريحة 81.'],
      [2, 4, 'The lagging strand is synthesized discontinuously because:', ['Polymerase works only 5′→3′ and this template runs away from the fork', 'Primase works too slowly on this strand', 'Ligase is absent from the lagging side', 'Helicase unwinds only one strand'], 0, 'البناء 5′→3′ بس، والقالب هاد بيمشي بعكس الشوكة · شريحة 88.'],
      [2, 5, 'Which eukaryotic polymerase is the lead enzyme on the leading strand?', ['Polymerase ε', 'Polymerase δ', 'Polymerase α', 'Polymerase β'], 0, 'ε قائدة، δ متأخرة، α بادئات · شريحة 87.'],
      [2, 5, 'Eukaryotic DNA polymerase γ functions:', ['Exclusively in mitochondria', 'Exclusively in repair', 'To make primers', 'On the lagging strand'], 0, 'γ بالميتوكوندريا بس · شريحة 87.'],
      [2, 6, 'Proofreading during replication is carried out by a:', ['3′→5′ exonuclease activity of the polymerase', '5′→3′ helicase activity', 'Ligase that checks base pairs', 'Primase that re-reads the template'], 0, 'نشاط 3′→5′ exonuclease · شريحة 91.'],

      [3, 6, 'Ciprofloxacin kills bacteria but spares human cells because it inhibits:', ['DNA gyrase, a topoisomerase found only in prokaryotes', 'Human DNA polymerase α', 'Telomerase in bacterial chromosomes', 'RNA primase in mitochondria'], 0, 'الكينولونات بتثبّط DNA gyrase اللي بالبكتيريا بس · شريحة 91.'],
      [3, 4, 'Okazaki fragments in E. coli are about how long?', ['1,000–2,000 nucleotides', '100–200 nucleotides', '10 nucleotides', '10,000 nucleotides'], 0, 'البدائيات 1000–2000، الحقيقيات 100–200 · شرائح 89، 116.'],
      [3, 7, 'Human somatic cells shorten their chromosomes with each division mainly because:', ['The last RNA primer on the lagging strand cannot be replaced', 'Helicase damages the chromosome ends', 'Ligase is inactive in adult cells', 'Polymerase ε cannot copy the leading strand'], 0, 'مشكلة الأطراف: آخر بادئ بيروح وما بينعبّى · شريحة 240.'],
      [3, 7, 'Telomerase activity is high in:', ['Embryonic and childhood development', 'Most adult somatic cells', 'Bacterial cells', 'Red blood cells'], 0, 'عالي بالجنين والطفولة، قليل بأغلب خلايا البالغ · شريحة 240.'],
      [3, 2, 'After one round of replication in heavy (15N) DNA moved to light medium, each daughter molecule has:', ['One heavy and one light strand', 'Two heavy strands', 'Two light strands', 'Mixed heavy-light fragments in each strand'], 0, 'شبه محافظ: سلسلة قديمة + جديدة · شرائح 12، 80.'],
      [3, 7, 'Why is eukaryotic replication fast enough despite a slower fork speed?', ['Each chromosome has many origins of replication', 'Eukaryotic forks move 1,000 nt/s', 'Only half the genome is copied', 'Okazaki fragments are longer'], 0, 'أصول كتير على كل كروموسوم · شرائح 78، 114.'],

      [4, 3, 'Arrange the enzymes in order of action: (1) ligase (2) helicase (3) primase (4) DNA polymerase', ['2 → 3 → 4 → 1', '3 → 2 → 4 → 1', '2 → 4 → 3 → 1', '1 → 2 → 3 → 4'], 0, 'فكّ ← بادئ ← بناء ← لزق · شرائح 81–89.'],
      [4, 4, 'RNA primers are removed by:', ['Nucleases such as RNase H (and pol I in bacteria)', 'Ligase', 'Primase itself', 'Topoisomerase'], 0, 'RNase H بيشيل البادئات · شريحة 88.'],
      [4, 5, 'In prokaryotes, DNA polymerase I is mainly involved in:', ['Repair and synthesis on the lagging strand', 'Leading-strand synthesis', 'Making RNA primers', 'Mitochondrial replication'], 0, 'pol I إصلاح وعلى المتأخرة · شريحة 86.'],
      [4, 6, 'The overall error rate of DNA replication is about:', ['10⁻⁹ to 10⁻¹⁰', '10⁻³ to 10⁻⁴', '1 in 100', '10⁻⁵'], 0, 'غلطة بالمليار تقريباً · شريحة 91.'],
      [4, 7, 'Bacterial replication terminates at:', ['A single site midway around the circular chromosome', 'Many sites along a linear chromosome', 'The telomeres', 'The origin itself'], 0, 'موقع واحد بنص الكروموسوم الدائري · شريحة 117.'],
      [4, 7, 'Which is TRUE of eukaryotic compared with prokaryotic replication?', ['Shorter Okazaki fragments and slower fork movement', 'One origin per chromosome', 'Occurs in the cytoplasm', 'Uses DNA gyrase sensitive to quinolones'], 0, 'الحقيقيات: قطع 100–200، ~50 nt/s، أصول كتير بالنواة · شرائح 112–117.']
    ],

    transc: [
      [1, 1, 'Transcription is the synthesis of:', ['RNA from a DNA template', 'DNA from an RNA template', 'Protein from mRNA', 'DNA from a DNA template'], 0, 'نسخ جزء من الـ DNA لـ RNA · شريحة 95.'],
      [1, 1, 'Which is NOT needed for transcription?', ['A primer', 'A DNA template', 'Ribonucleoside triphosphates', 'RNA polymerase'], 0, 'النسخ ما بيحتاج بادئ · شريحة 94.'],
      [1, 2, 'The DNA sequence where RNA polymerase binds to start transcription is the:', ['Promoter', 'Terminator', 'Operator', 'Enhancer'], 0, 'الـ promoter · شريحة 96.'],
      [1, 3, 'The bacterial sigma factor is responsible for:', ['Promoter recognition', 'Chain elongation', 'Termination', 'Proofreading'], 0, 'σ بيعرف الـ promoter · شريحة 102.'],
      [1, 3, 'The Pribnow box sequence is:', ['TATAAT', 'TTGACA', 'TATATAA', 'GGGCGG'], 0, 'Pribnow −10 = TATAAT · شرائح 98–99.'],
      [1, 6, 'The splice point at the 5′ end of an intron usually has the sequence:', ['GU', 'AG', 'AUG', 'TATA'], 0, 'بداية الإنترون GU · شريحة 108.'],
      [1, 6, 'Exons are:', ['Sequences that remain in the mature mRNA', 'Sequences removed during splicing', 'Proteins of the spliceosome', 'Termination signals'], 0, 'الإكسونات بتضل، الإنترونات بتنقص · شريحة 107.'],

      [2, 1, 'Which difference between replication and transcription is correct?', ['Transcription has no proofreading', 'Transcription copies the entire genome', 'Transcription uses deoxyribonucleotides', 'Transcription pairs T with A'], 0, 'ما في proofreading بالنسخ · شريحة 94.'],
      [2, 2, 'The “open complex” forms when RNA polymerase:', ['Unwinds about 10–15 bp of DNA at the promoter', 'Binds the terminator', 'Releases the sigma factor', 'Adds the poly(A) tail'], 0, 'بيفتح 10–15 زوج = الفقاعة · شريحة 96.'],
      [2, 3, 'The bacterial RNA polymerase core enzyme consists of:', ['α2ββ′', 'α2ββ′σ', 'αβ only', 'Six TFII factors'], 0, 'الـ core = 2α + β + β′؛ مع σ بيصير holoenzyme · شرائح 98، 102.'],
      [2, 4, 'Rho-independent termination depends on:', ['A G-C-rich hairpin in the new RNA', 'The Rho protein pulling RNA away', 'A poly(A) signal', 'Release factors'], 0, 'hairpin غني بالـ GC · شريحة 104.'],
      [2, 5, 'The eukaryotic TATA box is also known as the:', ['Hogness box', 'Pribnow box', 'CAAT box', 'Shine-Dalgarno box'], 0, 'Hogness = TATATAA بالحقيقيات · شريحة 106.'],
      [2, 5, 'Enhancers are DNA sequences that:', ['Stimulate the rate of transcription', 'Terminate transcription', 'Are removed by splicing', 'Code for histones'], 0, 'بتزيد معدّل النسخ؛ والـ silencers بتقلّله · شريحة 106.'],
      [2, 6, 'snRNPs function in:', ['Splicing of hnRNA', 'Capping of mRNA', 'Polyadenylation', 'Translation initiation'], 0, 'snRNP = الـ spliceosome · شرائح 108–109.'],

      [3, 2, 'Template strand 3′-TACGGATCC-5′ is transcribed into:', ['5′-AUGCCUAGG-3′', '5′-TACGGATCC-3′', '5′-UACGGAUCC-3′', '5′-ATGCCTAGG-3′'], 0, 'مكمّل القالب مع U · شرائح 98، 129.'],
      [3, 3, 'A mutation in the −35 region of a bacterial promoter would most likely affect:', ['Binding of RNA polymerase holoenzyme (via sigma)', 'Splicing of the transcript', 'Translation termination', 'Poly(A) addition'], 0, 'الـ −35 والـ −10 للتعرّف على الـ promoter · شريحة 99.'],
      [3, 3, 'After transcription starts in bacteria, sigma:', ['Is released while the core enzyme continues', 'Stays bound until termination', 'Becomes the Rho factor', 'Binds the hairpin loop'], 0, 'σ بيفلّ بعد البداية · شريحة 110.'],
      [3, 6, 'A transcript is capped, polyadenylated and spliced. Where does this happen?', ['In the nucleus', 'In the cytoplasm', 'On the ribosome', 'In the mitochondria'], 0, 'المعالجة بالنواة، وبعدين بيطلع من الثقوب · شريحة 108.'],
      [3, 6, 'The enzyme that adds the modified guanine to the 5′ end of mRNA is:', ['Guanylyl transferase', 'Poly(A) polymerase', 'Ligase', 'Helicase'], 0, 'guanylyl transferase بيضيف الـ G للقبعة · شريحة 108.'],
      [3, 4, 'Which protein causes termination by destabilizing the RNA–DNA interaction?', ['Rho', 'Sigma', 'TFIID', 'CAP'], 0, 'Rho-dependent termination · شريحة 104.'],

      [4, 5, 'Which general transcription factors assemble with RNA polymerase II?', ['TFIIA, TFIIB, TFIID, TFIIE, TFIIF, TFIIH', 'σ70 and Rho', 'EF-Tu and EF-G', 'CAP and cAMP'], 0, 'عوامل TFII مع pol II · شريحة 106.'],
      [4, 1, 'Only a portion of the genome is copied during transcription, whereas during replication:', ['The entire genome is copied', 'Only the promoters are copied', 'Only exons are copied', 'Only one strand of each gene is copied'], 0, 'التضاعف بينسخ كل الجينوم · شريحة 94.'],
      [4, 6, 'The poly(A) tail added to eukaryotic transcripts is about:', ['20–200 nucleotides', '5 nucleotides', '1,000–2,000 nucleotides', '75 nucleotides'], 0, '20–200 حسب الشريحة · شريحة 108.'],
      [4, 3, 'The nontemplate strand of DNA is also called the:', ['Sense (coding) strand', 'Antisense strand', 'Lagging strand', 'Primer strand'], 0, 'nontemplate = sense = coding · شريحة 129.'],
      [4, 5, 'Which eukaryotic promoter elements are listed with the TATA box?', ['CAAT box and GC boxes', 'Pribnow box and −35', 'Shine-Dalgarno and AUG', 'Operator and regulator'], 0, 'TATA + CAAT + GC boxes · شريحة 106.'],
      [4, 1, 'The precursors of the RNA chain are:', ['ATP, GTP, UTP and CTP', 'dATP, dGTP, dTTP and dCTP', 'Amino acids and tRNA', 'NAD and FAD'], 0, 'الـ NTPs هي المواد الأولية · شريحة 129.']
    ],

    transl: [
      [1, 1, 'Translation of mRNA into protein takes place on:', ['Ribosomes', 'Nucleosomes', 'Histones', 'The nuclear envelope'], 0, 'على الريبوسومات بالسيتوبلازم · شريحة 128.'],
      [1, 1, 'The start codon is:', ['AUG', 'UAA', 'UGA', 'UAG'], 0, 'AUG = ميثيونين · شريحة 128.'],
      [1, 3, 'Which is a stop codon?', ['UAG', 'AUG', 'GUG', 'UGG'], 0, 'الوقف UAA، UAG، UGA · شريحة 123.'],
      [1, 2, 'The incoming aminoacyl-tRNA binds at the:', ['A site', 'P site', 'E site', 'Shine-Dalgarno site'], 0, 'A = aminoacyl · شريحة 122.'],
      [1, 2, 'The energy for chain elongation is provided by:', ['GTP', 'UTP', 'NADH', 'dATP'], 0, 'GTP للإطالة · شريحة 128.'],
      [1, 4, 'Several ribosomes translating one mRNA at the same time form a:', ['Polysome', 'Nucleosome', 'Spliceosome', 'Proteasome'], 0, 'polysome · شريحة 129.'],
      [1, 4, 'tRNAs are charged with their amino acids by:', ['Aminoacyl-tRNA synthetases', 'Peptidyl transferase', 'Release factors', 'RNA polymerase III'], 0, 'aminoacyl-tRNA synthetase · شريحة 129.'],

      [2, 1, 'Which binds first to the small ribosomal subunit in initiation?', ['Initiator methionyl-tRNA (with mRNA)', 'The large subunit', 'A release factor', 'EF-Tu with GTP'], 0, 'Met-tRNAi على الوحدة الصغيرة، وبعدين الكبيرة · شريحة 120.'],
      [2, 2, 'The three repeated steps of elongation in order are:', ['Aminoacyl-tRNA binding, peptide bond formation, translocation', 'Translocation, binding, peptide bond formation', 'Peptide bond formation, binding, release', 'Binding, release, translocation'], 0, 'دخول بالـ A ← رابطة ← انتقال · شريحة 122.'],
      [2, 2, 'During translocation, the peptidyl-tRNA moves:', ['From the A site to the P site', 'From the P site to the A site', 'From the E site to the A site', 'Out of the ribosome'], 0, 'بعد الرابطة السلسلة على tRNA الـ A، وبالانتقال بيصير بالـ P · شريحة 122.'],
      [2, 3, 'At a stop codon, the polypeptide is released by:', ['Release factors causing hydrolysis from the tRNA', 'A special stop tRNA', 'Rho protein', 'Ligase'], 0, 'release factors ← تحلّل مائي · شريحة 123.'],
      [2, 2, 'The polypeptide chain grows in which direction?', ['Amino to carboxyl terminus', 'Carboxyl to amino terminus', 'Both directions', 'From the middle outward'], 0, 'N → C · شريحة 121.'],
      [2, 2, 'The elongation factor that brings aminoacyl-tRNA in prokaryotes is:', ['EF-Tu', 'eEF-1', 'Sigma', 'IF-3 only'], 0, 'EF-Tu بالبدائيات وeEF-1 بالحقيقيات · شريحة 122.'],
      [2, 1, 'What happens to the initiating methionine?', ['It is usually removed later from the N-terminus', 'It stays as the C-terminal residue', 'It becomes the stop signal', 'It is converted to tryptophan'], 0, 'بينشال بعدين من الطرف الأميني · شريحة 120.'],

      [3, 4, 'mRNA 5′-AUG-UUU-GGC-UAA-3′ is translated into how many amino acids?', ['3', '4', '2', '12'], 0, 'AUG وUUU وGGC، وUAA وقف · شرائح 123، 127.'],
      [3, 4, 'Using the code, which codon specifies tryptophan?', ['UGG', 'UGA', 'UUU', 'GUG'], 0, 'UGG = Trp؛ UGA وقف · شريحة 127.'],
      [3, 4, 'A codon in mRNA is 5′-GCA-3′. The tRNA anticodon (written 5′→3′) is:', ['UGC', 'CGU', 'GCA', 'ACG'], 0, 'المكمّل 3′-CGU-5′ = 5′-UGC-3′ · شريحة 128.'],
      [3, 5, 'An antibiotic blocks the bacterial 70S ribosome but not human 80S cytosolic ribosomes. Which human ribosomes might still be affected?', ['Mitochondrial ribosomes', 'Nucleolar ribosomes', 'Rough ER ribosomes', 'None at all'], 0, 'ريبوسومات الميتوكوندريا بتشبه البدائيات · شريحة 71.'],
      [3, 5, 'Bacterial mRNA is positioned on the ribosome by the Shine-Dalgarno sequence, whereas eukaryotic mRNA uses its:', ['5′ cap', 'Poly(A) tail', 'Intron', 'TATA box'], 0, 'الفرق بالبداية: مكان ربط الـ mRNA · شرائح 62–63.'],
      [3, 4, 'How many codons specify amino acids?', ['61', '64', '20', '3'], 0, '64 − 3 وقف = 61 · شريحة 127.'],

      [4, 1, 'Which are required for formation of the initiation complex?', ['Initiation factors, ATP and GTP', 'Release factors and GTP', 'Sigma factor and ATP', 'Histones and ATP'], 0, 'عوامل البداية وATP وGTP · شريحة 120.'],
      [4, 2, 'The site that holds the tRNA about to leave the ribosome is the:', ['E (exit) site', 'A site', 'P site', 'Decoding site'], 0, 'E = exit (الشريحة كاتبة ejection) · شريحة 120.'],
      [4, 3, 'After release of the polypeptide at termination:', ['The ribosomal subunits dissociate from the mRNA', 'The mRNA is spliced', 'A new initiator tRNA binds the A site', 'The polypeptide re-enters the P site'], 0, 'الوحدتين بيفلّوا · شريحة 123.'],
      [4, 4, 'Each aminoacyl-tRNA combines with the complementary codon in mRNA through its:', ['Anticodon', 'Acceptor stem', 'D loop', 'Amino acid'], 0, 'الـ anticodon · شريحة 128.'],
      [4, 5, 'Transcription and translation occur simultaneously in:', ['Bacteria', 'Human liver cells', 'Yeast nuclei', 'Plant chloroplast stroma only'], 0, 'البكتيريا بلا نواة · شرائح 61، 168.'],
      [4, 2, 'In the ribosome, the peptide bond forms between:', ['The chain on the P-site tRNA and the amino acid on the A-site tRNA', 'Two amino acids in the E site', 'The mRNA and the tRNA', 'The small and large subunits'], 0, 'السلسلة من tRNA الـ P بتنتقل لحمض tRNA الـ A · شرائح 121–122.']
    ],

    cycle: [
      [1, 2, 'Cyclin-dependent kinases (CDKs) are active only when:', ['Bound to a cyclin', 'Bound to DNA', 'Dephosphorylated by p53', 'Located in the mitochondria'], 0, 'الـ CDK غير فعّال إلا مع cyclin · شريحة 135.'],
      [1, 2, 'The G1 checkpoint is called the restriction point in animal cells and, in yeast:', ['Start', 'Stop', 'Spindle checkpoint', 'G0'], 0, 'Restriction point بالحيوان وStart بالخميرة · شريحة 132.'],
      [1, 3, 'PDGF and EGF are examples of:', ['Mitogens', 'Cyclins', 'Tumor suppressors', 'Carcinogens'], 0, 'Mitogens بترفع الفرامل بـ G1 · شريحة 134.'],
      [1, 4, 'The TP53 gene is located on:', ['The short arm of chromosome 17', 'The long arm of chromosome 13', 'Chromosome 21', 'The X chromosome'], 0, 'TP53 على 17p · شريحة 143.'],
      [1, 5, 'A malignant neoplasm differs from a benign one in that it:', ['Invades neighboring tissue and can metastasize', 'Is always encapsulated', 'Never spreads to distant sites', 'Grows only when the body needs it'], 0, 'الخبيث مش مغلّف وبيغزو وبينتشر · شريحة 141.'],
      [1, 5, 'The formation of new blood vessels that feed a tumor is called:', ['Angiogenesis', 'Metastasis', 'Apoptosis', 'Dysplasia'], 0, 'angiogenesis · شريحة 150.'],
      [1, 7, 'A specialist in radiation therapy is called a:', ['Radiation oncologist', 'Medical geneticist', 'Pathologist', 'Radiographer'], 0, 'radiation oncologist · شريحة 152.'],

      [2, 1, 'In the absence of a “continue” signal after G1, cells enter:', ['G0, a resting phase', 'S phase immediately', 'M phase', 'Apoptosis always'], 0, 'بيدخلوا G0 · شريحة 132.'],
      [2, 1, 'Contact inhibition means that:', ['Cells stop dividing when neighboring cells touch', 'Cells divide faster when crowded', 'Cells invade neighbors on contact', 'Cells lose their nucleus on contact'], 0, 'لمس الجيران ← إشارة توقّف · شريحة 132.'],
      [2, 2, 'The M (spindle assembly) checkpoint checks:', ['Attachment of chromosomes to the spindle', 'Nutrient availability', 'Completion of DNA replication', 'Cell size before S phase'], 0, 'تعلّق الكروموسومات بالمغزل · شريحة 136.'],
      [2, 2, 'The G2 checkpoint mainly checks:', ['Cell size and completed DNA replication', 'Spindle attachment', 'Growth factors only', 'Whether the cell is in G0'], 0, 'G2: الحجم وتضاعف الـ DNA، وبتطلق M · شرائح 132، 136.'],
      [2, 4, 'When DNA damage is minor, p53:', ['Halts the cycle until the damage is repaired', 'Immediately triggers cell death', 'Speeds up DNA replication', 'Activates oncogenes'], 0, 'ضرر بسيط ← توقيف وإصلاح، كبير ← وقف نهائي · شريحة 142.'],
      [2, 3, 'Survival factors are signals that:', ['Prevent apoptosis', 'Trigger mitosis directly', 'Degrade cyclins', 'Cause contact inhibition'], 0, 'بتمنع الـ apoptosis · شريحة 134.'],
      [2, 6, 'Which statement about inheritance of cancer is correct?', ['A person inherits a greater susceptibility, not cancer itself', 'Cancer is inherited as a dominant trait in all families', 'Cancer cannot have any hereditary component', 'Only viruses can be inherited as cancer'], 0, 'بيورث القابلية مش السرطان · شريحة 144.'],

      [3, 6, 'Human papillomavirus is mentioned as a cause of which cancer?', ['Cervical cancer', 'Lung cancer', 'Breast cancer', 'Leukemia'], 0, 'فيروس الورم الحليمي وسرطان عنق الرحم · شريحة 144.'],
      [3, 6, 'A worker exposed to asbestos and benzene who also smokes has:', ['A higher risk than from occupational exposure alone', 'No added risk from smoking', 'Protection from the occupational agents', 'A risk limited to skin cancer'], 0, 'خطر التعرّض المهني بيزيد مع التدخين · شريحة 146.'],
      [3, 5, 'Arrange the stages of tumor development: (1) invasive cancer (2) hyperplasia (3) dysplasia (4) in situ cancer', ['2 → 3 → 4 → 1', '3 → 2 → 4 → 1', '2 → 4 → 3 → 1', '4 → 2 → 3 → 1'], 0, 'Hyperplasia ← Dysplasia ← In situ ← Invasive · شريحة 149.'],
      [3, 7, 'Chemotherapy given before surgery is used to:', ['Shrink the tumor', 'Replace surgery entirely', 'Prevent hair loss', 'Increase metastasis'], 0, 'قبل الجراحة لتصغير الورم · شريحة 151.'],
      [3, 7, 'A stage I cancer is usually:', ['Localized to one part of the body and curable', 'Spread throughout the body', 'Locally advanced', 'Untreatable'], 0, 'المرحلة الأولى محصورة وغالباً بتشفى · شريحة 148.'],
      [3, 7, 'Screening to diagnose cancer early is an example of:', ['Secondary prevention', 'Primary prevention', 'Palliative therapy', 'Radiotherapy'], 0, 'الفحص المبكر = وقاية ثانوية · شريحة 153.'],

      [4, 2, 'Cyclins are proteins that:', ['Are synthesized and degraded in each cell cycle', 'Are stable throughout the life of the cell', 'Phosphorylate DNA directly', 'Are found only in G0 cells'], 0, 'بتنصنع وبتنكسر كل دورة · شريحة 135.'],
      [4, 2, 'Which is checked at the G1 checkpoint?', ['Cell size, nutrients, growth factors and DNA damage', 'Spindle attachment only', 'Completion of mitosis', 'Telomere length only'], 0, 'G1: الحجم، الغذاء، عوامل النمو، ضرر الـ DNA · شريحة 136.'],
      [4, 6, 'Tobacco is linked to cancers of all of these EXCEPT:', ['Skin of the hands', 'Larynx', 'Bladder', 'Pancreas'], 0, 'التبغ: رئة، حنجرة، فم، بلعوم، مريء، مثانة، بنكرياس وغالباً كلية · شريحة 145.'],
      [4, 6, 'Alcohol contributes to about what percentage of all cancer deaths?', ['3%', '30%', '0.3%', '50%'], 0, 'حوالي 3% · شريحة 145.'],
      [4, 5, 'Over how many different forms of cancer exist?', ['100', '10', '1,000', '20'], 0, 'أكتر من 100 نوع · شريحة 139.'],
      [4, 6, 'According to the slides, cancer cells may affect the immune system by:', ['Making proteins that tell it to leave them alone and even help them grow', 'Destroying all lymphocytes directly', 'Producing antibodies against themselves', 'Raising body temperature'], 0, 'التوتر والمناعة: بروتينات بتقول للمناعة تتركها · شريحة 147.']
    ],

    reg: [
      [1, 1, 'Housekeeping genes are:', ['Expressed at a fixed rate regardless of cell conditions', 'Expressed only when an inducer is present', 'Always repressed in adult cells', 'Found only in bacteria'], 0, 'Constitutive بمعدّل ثابت · شريحة 155.'],
      [1, 1, 'A molecule that increases gene expression in positive regulation is a(n):', ['Activator', 'Repressor', 'Corepressor', 'Silencer'], 0, 'الموجب = activator، السالب = repressor · شريحة 156.'],
      [1, 2, 'An operon is:', ['A cluster of genes under one promoter and operator', 'A single gene with many introns', 'A protein that binds DNA', 'A type of RNA polymerase'], 0, 'جينات جنب بعض تحت promoter وoperator واحد · شرائح 159–160.'],
      [1, 2, 'The repressor protein binds to the:', ['Operator', 'Promoter of the regulator gene', 'Structural genes', 'Terminator'], 0, 'الـ operator = مكان الـ repressor · شريحة 160.'],
      [1, 3, 'The inducer of the lac operon is:', ['Allolactose', 'Glucose', 'Tryptophan', 'cAMP'], 0, 'الـ allolactose · شريحة 164.'],
      [1, 5, 'The trp operon is:', ['Repressible', 'Inducible', 'Constitutive', 'Absent in E. coli'], 0, 'الـ trp قابل للكبت · شريحة 162.'],
      [1, 6, 'Transcriptionally inactive, tightly packed chromatin is:', ['Heterochromatin', 'Euchromatin', 'An enhancer', 'A nucleolus'], 0, 'heterochromatin مشدود وغير فعّال · شريحة 173.'],

      [2, 3, 'The lacZ gene product (β-galactosidase):', ['Converts lactose to glucose and galactose', 'Transports lactose into the cell', 'Acetylates galactosides', 'Represses the operator'], 0, 'lacZ يكسر اللاكتوز؛ lacY permease؛ lacA transacetylase · شريحة 164.'],
      [2, 3, 'When lactose is present, the lac repressor:', ['Binds allolactose, changes shape and leaves the operator', 'Binds the operator more tightly', 'Is destroyed by β-galactosidase', 'Becomes an activator of the trp operon'], 0, 'الـ allolactose بيغيّر شكل الـ repressor فبيفلّ · شريحة 165.'],
      [2, 4, 'When glucose levels fall in E. coli, cAMP levels:', ['Rise', 'Fall', 'Stay the same', 'Become zero'], 0, 'جلوكوز ↓ ← cAMP ↑ · شريحة 167.'],
      [2, 4, 'The CAP–cAMP complex:', ['Binds near the promoter and helps RNA polymerase bind', 'Binds the operator and blocks transcription', 'Degrades lactose', 'Removes the repressor from DNA'], 0, 'تنظيم موجب: بيساعد البوليميراز · شريحة 167.'],
      [2, 5, 'In the trp operon, tryptophan acts as a:', ['Corepressor that activates the repressor', 'Inducer that removes the repressor', 'Activator binding CAP', 'Sigma factor'], 0, 'التريبتوفان corepressor · شريحة 162.'],
      [2, 5, 'When the ara repressor binds arabinose, it:', ['Becomes an activator that recruits RNA polymerase', 'Binds the operator more tightly', 'Is degraded', 'Converts arabinose into glucose'], 0, 'بالـ ara: تحكّم موجب · شريحة 166.'],
      [2, 6, 'Histone acetylases (HATs) generally:', ['Loosen chromatin and increase transcription', 'Tighten chromatin and silence genes', 'Methylate cytosine', 'Cut DNA at enhancers'], 0, 'الأستلة بترخّي ← نسخ أكتر؛ HDAC العكس · شريحة 173.'],

      [3, 4, 'E. coli is grown with glucose but no lactose. The lac operon is:', ['Off, because the repressor sits on the operator', 'Fully on', 'On at a low level', 'Permanently deleted'], 0, 'بلا لاكتوز الـ repressor قاعد ← مطفي · شرائح 165، 167.'],
      [3, 4, 'E. coli is grown with lactose and no glucose. The lac operon is:', ['Highly expressed', 'Off', 'Expressed at a low level only', 'Repressed by tryptophan'], 0, 'لاكتوز بيشيل الـ repressor وcAMP عالي ← أعلى تعبير · شريحة 167.'],
      [3, 4, 'With both glucose and lactose present, lac expression is low because:', ['cAMP is low, so CAP does not help RNA polymerase', 'The repressor is bound to the operator', 'Lactose cannot enter the cell', 'Glucose binds the operator'], 0, 'الكبت بالجلوكوز: cAMP واطي · شريحة 167.'],
      [3, 5, 'Bacteria grown in medium full of tryptophan will:', ['Turn off the trp operon', 'Turn on the trp operon', 'Turn on the lac operon', 'Stop all transcription'], 0, 'تريبتوفان كتير ← repressor فعّال ← مطفي · شريحة 162.'],
      [3, 6, 'Cancer cells exposed to methotrexate become resistant by:', ['Amplifying the dihydrofolate reductase gene', 'Deleting the DHFR gene', 'Methylating all promoters', 'Switching to Z-DNA'], 0, 'تضخيم جين DHFR ← مقاومة · شريحة 172.'],
      [3, 6, 'Steroid hormones activate specific genes by:', ['Entering cells, binding receptors and acting on chromatin', 'Binding the operator in the nucleus', 'Acting as sigma factors', 'Removing introns'], 0, 'inducers بيدخلوا، بيرتبطوا بمستقبل، وبيشغّلوا جينات · شريحة 174.'],

      [4, 6, 'Eukaryotic enhancers can be located:', ['Upstream, downstream or within the gene', 'Only within 40 bp upstream', 'Only inside introns', 'Only on other chromosomes'], 0, 'وين ما كان، وبتعطي تعبير خاص بالنسيج · شريحة 171.'],
      [4, 6, 'Heme increases globin synthesis by:', ['Preventing phosphorylation and inactivation of eIF-2', 'Activating RNA polymerase II', 'Binding the globin operator', 'Methylating the globin gene'], 0, 'الهيم بيمنع فسفرة eIF-2 · شريحة 175.'],
      [4, 6, 'Which is NOT one of the six levels of eukaryotic gene regulation listed?', ['DNA replication', 'RNA processing', 'mRNA transport', 'Protein degradation'], 0, 'الست: نسخ، معالجة، نقل، ترجمة، تكسير الـ mRNA، تكسير البروتين · شريحة 169.'],
      [4, 5, 'Attenuation in bacteria relies on the fact that:', ['Transcription and translation occur simultaneously', 'mRNA has a 5′ cap', 'Ribosomes are in the nucleus', 'Repressors bind enhancers'], 0, 'النسخ والترجمة سوا ← الترجمة السريعة بتوقّف النسخ · شريحة 168.'],
      [4, 2, 'Regulation of an operon by a small molecule that stimulates transcription is:', ['Induction', 'Repression', 'Attenuation', 'Amplification'], 0, 'induction بالـ inducer، repression بالـ corepressor · شريحة 161.'],
      [4, 6, 'Basal (core) promoters in eukaryotes reside within about:', ['40 bp upstream of the start site', '200 bp downstream', '5,000 bp upstream', 'The last exon'], 0, 'basal ضمن 40 bp؛ upstream لحد 200 bp · شريحة 170.']
    ],

    human: [
      [1, 1, 'Human somatic cells contain how many chromosomes?', ['46', '23', '44', '92'], 0, '46 = 23 زوج · شريحة 177.'],
      [1, 1, 'A display of all chromosomes from a cell in metaphase is a:', ['Karyotype', 'Pedigree', 'Genotype', 'Phenotype'], 0, 'الكاريوتايب · شريحة 177.'],
      [1, 1, 'The observable traits of an individual are the:', ['Phenotype', 'Genotype', 'Karyotype', 'Locus'], 0, 'الـ phenotype = جينات + بيئة · شريحة 181.'],
      [1, 3, 'A chromosome with its centromere in the middle is:', ['Metacentric', 'Acrocentric', 'Submetacentric', 'Telocentric'], 0, 'metacentric بالنص · شريحة 194.'],
      [1, 3, 'The short arm of a chromosome is designated:', ['p', 'q', 't', 'r'], 0, 'p قصير وq طويل · شريحة 196.'],
      [1, 4, 'Down syndrome is:', ['Trisomy 21', 'Trisomy 18', 'Trisomy 13', 'Monosomy X'], 0, 'داون 21، إدواردز 18، باتو 13 · شريحة 201.'],
      [1, 2, 'Males are said to be ___ for genes on the X chromosome.', ['Hemizygous', 'Homozygous', 'Heterozygous', 'Diploid'], 0, 'نسخة وحدة = hemizygous · شريحة 188.'],

      [2, 2, 'In autosomal dominant inheritance, an affected heterozygous parent transmits the trait to:', ['50% of offspring', '25% of offspring', '100% of offspring', 'Only male offspring'], 0, '50% لكل ولد · شريحة 184.'],
      [2, 2, 'Two carrier parents of an autosomal recessive disease: chance of an affected child?', ['25%', '50%', '75%', '0%'], 0, 'واحد من أربعة مصاب، واتنين حاملين · شريحة 186.'],
      [2, 2, 'A hallmark of X-linked recessive pedigrees is:', ['No male-to-male transmission', 'Affected fathers pass it to all sons', 'Both sexes equally affected', 'The trait appears in every generation'], 0, 'ما في انتقال من ذكر لذكر · شريحة 188.'],
      [2, 2, 'An affected male with an X-linked dominant disorder passes it to:', ['All his daughters and none of his sons', 'All his sons and none of his daughters', 'Half of all his children', 'None of his children'], 0, 'الـ X بيروح لكل البنات · شريحة 189.'],
      [2, 4, 'Nondisjunction is:', ['Failure of chromosomes to separate properly in meiosis I or II', 'Exchange of segments between non-homologous chromosomes', 'Loss of a telomere', 'Breaking of a chromosome into two arms'], 0, 'عدم الانفصال ← عدد غلط · شريحة 198.'],
      [2, 5, 'Robertsonian translocations occur between:', ['Acrocentric chromosomes (13, 14, 15, 21, 22)', 'Metacentric chromosomes only', 'The X and Y chromosomes', 'Any two telocentric chromosomes'], 0, 'بين الـ acrocentric، والأذرع القصيرة بتروح · شريحة 208.'],
      [2, 5, 'An isochromosome contains:', ['Two p arms or two q arms', 'A ring formed by fused ends', 'An inverted middle segment', 'Three copies of one gene'], 0, 'ذراعين متشابهين من انقسام سنترومير غلط · شريحة 205.'],

      [3, 4, 'A karyotype reads 47,XXY. The diagnosis is:', ['Klinefelter syndrome', 'Turner syndrome', 'Down syndrome', 'Edwards syndrome'], 0, '47,XXY = كلاينفلتر · شريحة 200.'],
      [3, 4, 'A karyotype reads 45,X. The diagnosis is:', ['Turner syndrome', 'Klinefelter syndrome', 'Patau syndrome', 'Triploidy'], 0, 'monosomy X = تيرنر · شريحة 200.'],
      [3, 2, 'A disease appears in every generation, affects both sexes equally, and an affected father has an affected son. Most likely:', ['Autosomal dominant', 'Autosomal recessive', 'X-linked recessive', 'X-linked dominant'], 0, 'كل جيل + ذكر لذكر ← جسمي سائد · شريحة 184.'],
      [3, 2, 'A trait skips generations and appears in a child of two unaffected parents of both sexes equally. Most likely:', ['Autosomal recessive', 'Autosomal dominant', 'X-linked dominant', 'Y-linked'], 0, 'بيقفز أجيال والأبوين حاملين ← جسمي متنحّي · شريحة 186.'],
      [3, 3, '46,XY,del(4)(p14) means:', ['Deletion on the short arm of chromosome 4 at band 14', 'Duplication of the long arm of chromosome 4', 'Translocation between 4 and 14', 'An extra chromosome 4'], 0, 'del = حذف، p14 بالذراع القصير · شريحة 211.'],
      [3, 5, 'A phenotypically normal woman has repeated miscarriages and carries a balanced reciprocal translocation. Why?', ['Her gametes may carry unbalanced chromosome sets', 'She has lost essential genes in her own cells', 'Her uterus rejects all embryos', 'She is triploid'], 0, 'الحامل طبيعي، بس الأمشاج ممكن تطلع غير متوازنة · شريحة 206.'],

      [4, 1, 'Codominant traits are those in which:', ['Both alleles are expressed in the heterozygote', 'Only the recessive allele is expressed', 'The trait appears only in males', 'Neither allele is expressed'], 0, 'الاتنين بيبيّنوا · شريحة 182.'],
      [4, 2, 'In each female cell one X chromosome is inactivated and condensed as a:', ['Barr body', 'Centromere', 'Nucleosome', 'Telomere'], 0, 'Barr body · شريحة 189.'],
      [4, 3, '14q32 refers to:', ['Chromosome 14, long arm, region 3, band 2', 'Chromosome 32, short arm, region 14', 'Chromosome 14, short arm, band 32', 'A translocation between 14 and 32'], 0, 'كروموسوم 14، q، منطقة 3، شريط 2 · شريحة 196.'],
      [4, 4, 'Triploidy in humans is:', ['Incompatible with life', 'The cause of Down syndrome', 'A normal finding in liver cells only', 'Equivalent to aneuploidy'], 0, 'الـ triploidy والـ tetraploidy ما بيعيشوا · شريحة 198.'],
      [4, 5, 'Microdeletions smaller than five megabases are usually detected by:', ['FISH', 'Routine light microscopy only', 'Gram staining', 'Western blot'], 0, 'FISH · شريحة 210.'],
      [4, 1, 'The principle of Mendelian genetics illustrated by meiosis is:', ['Independent assortment of chromosomes', 'Blending inheritance', 'Semiconservative replication', 'Codominance'], 0, 'التوزّع المستقل · شريحة 178.']
    ],

    mut: [
      [1, 1, 'A mutation in a somatic cell:', ['Is not passed to offspring', 'Is always passed to offspring', 'Occurs only in gametes', 'Cannot affect the individual'], 0, 'الجسمية ما بتنتقل؛ الجنسية بتنتقل · شريحة 214.'],
      [1, 2, 'A frameshift mutation occurs when the number of bases inserted or deleted is:', ['Not a multiple of three', 'Exactly three', 'A multiple of three', 'Zero'], 0, 'مش مضاعف 3 ← الإطار بينزاح · شريحة 221.'],
      [1, 3, 'A mutation that changes a codon to a stop codon is:', ['Nonsense', 'Missense', 'Silent', 'Frameshift'], 0, 'nonsense ← بروتين مقطوع · شريحة 224.'],
      [1, 3, 'A mutation that does not change the amino acid sequence is:', ['Silent', 'Missense', 'Nonsense', 'Frameshift'], 0, 'silent · شريحة 224.'],
      [1, 4, 'Sickle cell anemia results from:', ['A point mutation replacing glutamate with valine in β-globin', 'Deletion of the whole β-globin gene', 'A frameshift in α-globin', 'Trisomy of chromosome 11'], 0, 'GAG → GTG، Glu → Val بالموقع 6 · شريحة 229.'],
      [1, 5, 'Ethidium bromide is mutagenic because it:', ['Intercalates (wedges) within the DNA double helix', 'Replaces thymine as a base analog', 'Forms thymine dimers', 'Breaks histone bonds'], 0, 'بيدخل بين الأزواج · شريحة 238.'],
      [1, 6, 'Thymine dimers are caused mainly by:', ['UV light', 'X-rays only', 'Ethidium bromide', 'Bromouracil'], 0, 'الـ UV · شريحة 241.'],

      [2, 3, 'CGA (Arg) → CCA (Pro) is an example of a:', ['Missense mutation', 'Silent mutation', 'Nonsense mutation', 'Frameshift'], 0, 'حمض مكان حمض · شريحة 224.'],
      [2, 3, 'CGA (Arg) → CGG (Arg) is:', ['Silent', 'Missense', 'Nonsense', 'Frameshift'], 0, 'الاتنين أرجينين · شريحة 224.'],
      [2, 2, 'Point mutations according to the slides include:', ['Substitutions and inversions', 'Insertions and deletions', 'Translocations', 'Polyploidy'], 0, 'نقطية: تبديل وقلب؛ إزاحة الإطار: إدخال وحذف · شريحة 217.'],
      [2, 1, 'A transition mutation is:', ['A purine replaced by a purine, or pyrimidine by a pyrimidine', 'A purine replaced by a pyrimidine', 'Insertion of a base', 'Loss of a chromosome'], 0, 'Transition: نفس الصنف؛ Transversion: صنف لصنف · شريحة 246.'],
      [2, 4, 'Phenylketonuria results from deficiency of:', ['Phenylalanine hydroxylase', 'Tyrosinase', 'β-globin', 'Hypoxanthine phosphoribosyltransferase'], 0, 'الشريحة كاتبة «hydroxide»؛ الصح hydroxylase · شريحة 231.'],
      [2, 4, 'Albinism results from a lack of:', ['Melanocyte tyrosinase', 'Phenylalanine hydroxylase', 'Adenosine deaminase', 'Factor VIII'], 0, 'ما في tyrosinase ← ما في ميلانين · شريحة 233.'],
      [2, 6, 'Photoreactivation (photorepair) of thymine dimers uses:', ['Photolyase and visible light', 'UvrABC excision', 'DNA ligase only', 'Telomerase'], 0, 'photolyase مع الضوء المرئي، إصلاح خاص · شريحة 242.'],

      [3, 3, 'Sense: 5′-ATGCCCTATCACTGA-3′ becomes 5′-ATGCCCTAACACTGA-3′. The mutated codon TAA causes:', ['A nonsense mutation (premature stop)', 'A silent mutation', 'A missense mutation', 'A frameshift'], 0, 'TAT (Tyr) ← TAA = stop · شريحة 226.'],
      [3, 2, 'Deleting one base near the start of a gene most likely:', ['Changes every downstream codon', 'Changes only one amino acid', 'Has no effect', 'Adds one amino acid'], 0, 'إزاحة إطار، كل اللي بعده بيتغيّر · شرائح 221، 223.'],
      [3, 2, 'Inserting three bases into a coding sequence most likely:', ['Adds one amino acid without shifting the frame', 'Shifts the reading frame', 'Creates a stop codon every time', 'Deletes the gene'], 0, '3 = كودون كامل، الإطار ما بينزاح · شريحة 221.'],
      [3, 4, 'A child has very pale skin that fails to tan, white hair and photophobia. The defect is in:', ['Tyrosinase (albinism)', 'Phenylalanine hydroxylase (PKU)', 'CFTR (cystic fibrosis)', 'β-globin (sickle cell)'], 0, 'الألبينو · شريحة 233.'],
      [3, 4, 'In β-thalassemia, the imbalance is:', ['An excess of α-globin chains', 'An excess of β-globin chains', 'Loss of all globin genes', 'A frameshift in α-globin only'], 0, 'β-thal = α زيادة · شريحة 230.'],
      [3, 4, 'Cystic fibrosis is linked to a gene on chromosome:', ['7', '17', '21', 'X'], 0, 'كروموسوم 7 · شريحة 235.'],

      [4, 5, 'Huntington disease shows itself in the first generation that inherits it because it is:', ['Dominant', 'Recessive', 'X-linked recessive', 'Mitochondrial'], 0, 'الأغلب متنحّي، بس هنتنغتون سائد والهيموفيليا مرتبطة بالجنس · شريحة 237.'],
      [4, 5, '5-Bromouracil causes mutations because it:', ['Resembles a normal base and is inserted in its place', 'Intercalates between base pairs', 'Breaks the sugar-phosphate backbone', 'Forms thymine dimers'], 0, 'base analog · شريحة 238.'],
      [4, 6, 'Which repair system is nonspecific and can fix many kinds of damage?', ['Excision repair', 'Photorepair', 'Alkyltransferase repair', 'Telomerase'], 0, 'excision عام؛ photorepair خاص · شرائح 241–242.'],
      [4, 5, 'Spontaneous deamination of cytosine produces:', ['Uracil', 'Thymine', 'Guanine', 'Adenine'], 0, 'C ← U بالـ deamination · شريحة 300.'],
      [4, 5, 'Plant breeders use failure of chromosomes to separate in meiosis to produce:', ['Polyploid (3N or 4N) organisms', 'Haploid seeds only', 'Point mutations', 'Transgenic bacteria'], 0, 'polyploidy مفيدة بالنبات · شريحة 239.'],
      [4, 6, 'In nucleotide excision repair, after the damaged segment is cut out:', ['DNA polymerase fills the gap and ligase seals it', 'Photolyase reverses the dimer', 'The cell enters apoptosis', 'Telomerase extends the strand'], 0, 'قصّ ← تعبئة ← لزق · شريحة 242.']
    ],

    therapy: [
      [1, 1, 'Gene therapy is the:', ['Introduction of genetic material into cells for therapeutic purposes', 'Use of antibiotics to repair DNA', 'Surgical removal of defective chromosomes', 'Use of proteins as vaccines'], 0, 'إدخال مادة وراثية لهدف علاجي · شريحة 254.'],
      [1, 2, 'Germ-line gene therapy involves introducing genes into:', ['Sperm and ova', 'Liver cells', 'Blood cells', 'Muscle cells'], 0, 'الخلايا الجنسية · شريحة 257.'],
      [1, 3, 'In ex vivo gene therapy, cells are:', ['Removed, modified in the laboratory and returned', 'Modified inside the body by direct injection', 'Destroyed and replaced by donor cells', 'Never returned to the patient'], 0, 'طلّع، عدّل، رجّع · شرائح 285، 292.'],
      [1, 4, 'Introducing genetic material into cells using viruses is called:', ['Transduction', 'Transformation', 'Transfection', 'Lipofection'], 0, 'transduction بالفيروسات · شريحة 266.'],
      [1, 4, 'Lipofection uses:', ['Liposomes', 'Retroviruses', 'Bacteria', 'Electric current only'], 0, 'الليبوسومات · شريحة 266.'],
      [1, 7, 'The first approved gene therapy (1990) treated:', ['ADA deficiency causing SCID', 'Cystic fibrosis', 'Hemophilia A', 'Sickle cell anemia'], 0, 'ADA-SCID، أشانتي ديسيلفا · شرائح 291، 315.'],
      [1, 6, 'Antisense therapy works by:', ['Binding a complementary strand to the mRNA and inactivating it', 'Replacing the whole chromosome', 'Inserting a gene into sperm', 'Cutting the protein directly'], 0, 'سلسلة مكمّلة بتعطّل الـ mRNA · شريحة 289.'],

      [2, 2, 'Germ-line gene therapy is not accepted in humans because of:', ['Ethical and safety reasons', 'Its very low cost', 'Its lack of any effect', 'Its use in transgenic animals'], 0, 'أخلاق وأمان؛ بس بيستعملوه لحيوانات المختبر · شريحة 258.'],
      [2, 3, 'Which is an advantage of in vivo over ex vivo gene therapy?', ['Non-invasive and lower cost', 'Higher specificity', 'Higher transfection efficiency', 'Easier to control contamination in culture'], 0, 'in vivo: رخيص، مش جراحي، تلوّث أقل؛ بس نوعية وكفاءة أقل · شريحة 261.'],
      [2, 3, 'Organs less suited to ex vivo therapy include:', ['Brain, heart and lungs', 'Bone marrow', 'Blood lymphocytes', 'Skin fibroblasts'], 0, 'بيستعملوا in vivo للدماغ والقلب والرئة · شريحة 262.'],
      [2, 4, 'In stable gene transfer, the foreign DNA:', ['Integrates into the genome or replicates as an episome', 'Is degraded within days', 'Is diluted out with each mitosis', 'Stays outside the cell'], 0, 'stable بيندمج أو episome؛ transient بيتكسّر أو بيخفّ · شريحة 267.'],
      [2, 5, 'The replacement strategy applies best to:', ['Diseases caused by a single gene defect', 'Complex multigene disorders', 'Infections by RNA viruses', 'All cancers'], 0, 'مرض من جين واحد · شريحة 311.'],
      [2, 5, 'Suicide gene therapy introduces a gene that:', ['Converts a non-toxic prodrug into a toxic metabolite', 'Restores a missing enzyme', 'Blocks mRNA with an antisense strand', 'Makes cells resistant to drugs'], 0, 'prodrug ← مادة سامة (ganciclovir triphosphate) · شريحة 319.'],
      [2, 6, 'Antisense therapy is considered:', ['A genetically mediated therapy, not strictly gene therapy', 'The same as germ-line therapy', 'A form of radiotherapy', 'A replacement strategy'], 0, 'مش علاج جيني حرفياً · شريحة 290.'],

      [3, 7, 'Why was ADA deficiency a good first target?', ['Single-gene defect, gene already cloned, and blood stem cells easy to handle', 'It affects many genes at once', 'It can be cured by diet alone', 'The patients had no immune cells to modify'], 0, 'جين واحد، انعزل 1983، والخلايا سهلة · شريحة 316.'],
      [3, 7, 'In the 1990 ADA trial, cells were transduced with:', ['A retroviral vector carrying the ADA gene', 'An adenovirus carrying CFTR', 'Liposomes carrying factor VIII', 'Naked plasmid DNA in sperm'], 0, 'retrovirus فيه ADA · شريحة 315.'],
      [3, 5, 'Which pair correctly matches gene and disease for the replacement strategy?', ['CFTR — cystic fibrosis', 'Factor IX — hemophilia A', 'ADA — emphysema', 'β-globin — SCID'], 0, 'CFTR = CF؛ IX = B؛ ADA = SCID؛ β-globin = sickle · شريحة 313.'],
      [3, 5, 'In suicide gene therapy, neighboring untransfected tumor cells also die. This is the:', ['Bystander effect', 'Placebo effect', 'Founder effect', 'Position effect'], 0, 'bystander effect · شريحة 319.'],
      [3, 1, 'A cancer is driven by overproduction of a harmful protein. The gene-therapy approach is to:', ['Inhibit or block the harmful protein', 'Introduce more copies of the same gene', 'Replace the patient’s germ cells', 'Add a poly(A) tail to its mRNA'], 0, 'بروتين ضار ← ثبّطه · شريحة 255.'],
      [3, 4, 'Introducing genetic material into cultured human fibroblasts with chemical reagents is:', ['Transfection', 'Transformation', 'Transduction', 'Conjugation'], 0, 'لخلايا حقيقية النواة = transfection · شريحة 266.'],

      [4, 5, 'Which is NOT a requirement for the replacement strategy?', ['The disease must involve many genes', 'The gene defect must be known', 'A functional copy of the gene must be available', 'Target cells must allow long-term expression'], 0, 'الشروط التلاتة: عيب معروف، نسخة متوفّرة، خلايا مناسبة · شريحة 312.'],
      [4, 4, 'Which viruses are listed as gene-therapy vectors?', ['Adenoviruses, herpes viruses and retroviruses', 'Bacteriophages only', 'Influenza and measles', 'HIV and hepatitis B only'], 0, 'adeno وherpes وretro (وAAV) · شرائح 286، 295.'],
      [4, 5, 'Areas of the influence strategy in cancer include all EXCEPT:', ['Replacement of a missing clotting factor', 'Enhancement of anti-tumor response', 'Introduction of drug-sensitivity genes', 'Replacement of tumor suppressor genes'], 0, 'عامل التخثّر = replacement · شريحة 318.'],
      [4, 1, 'Advantages of gene therapy listed include:', ['Specificity, localization and low immunogenicity', 'Low cost and no need for vectors', 'Permanent effect in every case', 'Avoidance of all clinical trials'], 0, 'نوعية، مؤقت أو دائم، موضعي، مناعة قليلة · شريحة 256.'],
      [4, 3, 'Disadvantages of ex vivo gene therapy include:', ['Invasive, time-consuming, contamination risk, not all cells can be grown', 'Low specificity and low efficiency', 'It cannot be used in clinical trials', 'It requires germ cells'], 0, 'ex vivo: جراحي، تعب، تلوّث، مش كل خلية بتنزرع · شريحة 259.'],
      [4, 7, 'In the first trial, the recovery of normal ADA in the patient’s T cells was about:', ['25%', '100%', '5%', '75%'], 0, '25% · شريحة 315.']
    ],

    extra: [
      [1, 1, 'RNA interference (RNAi) is mediated mainly by:', ['siRNA', 'tRNA', 'rRNA', 'hnRNA'], 0, 'siRNA بيقصّ الـ mRNA المكمّل · من خارج الشرائح.'],
      [1, 1, 'Which RNA is involved in removing introns from pre-mRNA?', ['snRNA', 'miRNA', 'tRNA', 'mRNA'], 0, 'snRNA بالـ spliceosome · شريحة 108.'],
      [1, 2, 'Intron retention is a type of:', ['Alternative splicing', 'Transcription', 'Constitutive splicing', 'Translation'], 0, 'الإنترون بيضل = alternative splicing · من خارج الشرائح.'],
      [1, 3, 'p53 is commonly called the “guardian of the”:', ['Genome', 'Cell membrane', 'Mitochondria', 'Ribosome'], 0, 'حارس الجينوم · شرائح 142–143.'],
      [1, 3, 'Loss of BRCA1 function is associated with:', ['Hereditary breast and ovarian cancer', 'Retinoblastoma', 'Familial colon polyposis', 'Von Hippel-Lindau disease'], 0, 'BRCA1/2: ثدي ومبيض · من خارج الشرائح.'],
      [1, 4, 'The systematic study of all proteins and their interactions in a cell is:', ['Proteomics', 'Genomics', 'Transcriptomics', 'Metabolomics'], 0, 'proteomics · من خارج الشرائح.'],
      [1, 4, 'A major advantage of protein microarrays is:', ['High throughput', 'Low sensitivity', 'Very slow analysis', 'Need for large samples'], 0, 'آلاف البروتينات بنفس الوقت · من خارج الشرائح.'],

      [2, 1, 'siRNA differs from miRNA in that siRNA usually:', ['Pairs perfectly and cleaves its target mRNA', 'Is encoded by the cell’s own genes and pairs partially', 'Removes introns', 'Carries amino acids'], 0, 'siRNA تطابق كامل ← قصّ؛ miRNA جزئي ← وقف ترجمة · من خارج الشرائح.'],
      [2, 1, 'The enzyme that cuts long double-stranded RNA into siRNAs is:', ['Dicer', 'Ligase', 'Helicase', 'Primase'], 0, 'Dicer ← siRNA ← RISC · من خارج الشرائح.'],
      [2, 3, 'p16 (CDKN2A) suppresses tumors by:', ['Inhibiting cyclin-dependent kinases (CDK4/6)', 'Repairing double-strand breaks', 'Activating RAS', 'Degrading p53'], 0, 'بيثبّط CDK4/6 ← توقف بـ G1 · من خارج الشرائح.'],
      [2, 3, 'Oncogenes typically arise by:', ['Gain-of-function mutations in proto-oncogenes', 'Loss of both copies of a tumor suppressor', 'Deletion of telomeres only', 'Silent mutations'], 0, 'كسب وظيفة بنسخة وحدة · من خارج الشرائح.'],
      [2, 3, 'Besides apoptosis and cell-cycle arrest, p53 also inhibits:', ['Angiogenesis', 'Transcription of all genes', 'Glycolysis completely', 'Mitosis of normal cells only'], 0, 'p53 بيمنع تكوين أوعية جديدة · من خارج الشرائح.'],
      [2, 4, 'In a protein microarray, a linker molecule is used for:', ['Immobilizing proteins on the surface', 'Separating proteins by size', 'Amplifying the signal', 'Denaturing proteins'], 0, 'الـ linker بيثبّت · من خارج الشرائح.'],
      [2, 4, 'A reference (control) protein in a microarray experiment serves to:', ['Provide a control for comparison', 'Bind every target protein', 'Amplify signals', 'Denature samples'], 0, 'مرجع للمقارنة · من خارج الشرائح.'],

      [3, 3, 'A family has kidney cancer, retinal and brain hemangioblastomas. Which gene is most likely mutated?', ['VHL', 'MEN1', 'BRCA1', 'APC'], 0, 'Von Hippel-Lindau · من خارج الشرائح.'],
      [3, 3, 'A patient has tumors of the parathyroid, pituitary and pancreas. The gene is:', ['MEN1', 'VHL', 'PTEN', 'RB1'], 0, 'MEN1: 3 P · من خارج الشرائح.'],
      [3, 3, 'Lynch syndrome is caused by mutations in:', ['DNA mismatch repair genes (MLH1, MSH2)', 'BRCA1', 'MEN1', 'TP53 only'], 0, 'Lynch = mismatch repair · من خارج الشرائح.'],
      [3, 2, 'A gene with 4 exons produces mRNAs containing exons 1-2-3-4 and 1-2-4. This is:', ['Exon skipping (alternative splicing)', 'Intron retention', 'Constitutive splicing', 'Frameshift mutation'], 0, 'الإكسون 3 بيطلع مع الإنترونات · من خارج الشرائح.'],
      [3, 1, 'A drug made of a short double-stranded RNA silences a liver gene. It works through:', ['RNA interference', 'Gene replacement', 'Germ-line editing', 'Transcription activation'], 0, 'siRNA = RNAi · من خارج الشرائح.'],
      [3, 4, 'A reverse-phase protein array spots onto the slide:', ['The sample lysates themselves', 'Antibodies only', 'DNA probes', 'Free amino acids'], 0, 'RPPA: العيّنات على الشريحة · من خارج الشرائح.'],

      [4, 4, 'A known limitation of protein microarrays is:', ['Limited dynamic range and nonspecific binding', 'Low throughput', 'Need for huge sample volumes', 'Inability to use antibodies'], 0, 'dynamic range محدود وارتباط غير نوعي · من خارج الشرائح.'],
      [4, 3, 'Which tumor suppressor is associated with Cowden syndrome?', ['PTEN', 'APC', 'RB1', 'VHL'], 0, 'PTEN · من خارج الشرائح.'],
      [4, 1, 'Which is NOT a real class of RNA?', ['siDNA', 'piRNA', 'miRNA', 'hnRNA'], 0, 'siDNA مش RNA · من خارج الشرائح.'],
      [4, 3, 'Tumor suppressor genes usually require which to cause cancer?', ['Loss of both alleles (two hits)', 'One gain-of-function allele', 'Amplification of the gene', 'A silent mutation'], 0, 'الاتنين لازم يخربوا · من خارج الشرائح.'],
      [4, 2, 'Splicing enhancers and silencers are regulatory elements that:', ['Promote or repress use of nearby splice sites', 'Control the start of transcription', 'Signal translation termination', 'Mark the origin of replication'], 0, 'بتشجّع أو بتمنع موقع القصّ · من خارج الشرائح.'],
      [4, 3, 'Most cancers are primarily caused by:', ['Accumulated genetic mutations', 'Viral infections only', 'Aging alone', 'Hormonal imbalance only'], 0, 'طفرات متراكمة · من خارج الشرائح.']
    ]
  };
  const out = [];
  Object.keys(R).forEach((ch) => R[ch].forEach(([l, sec, q, o, a, e]) => out.push({ c: 'gen', ch, l, sec, q, o, a, e })));
  window.PD_GEN_QBANK = out;
})();
