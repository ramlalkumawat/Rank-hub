import { PrismaClient, Difficulty, Language, QuestionType, TestStatus, TestType, UserRoleCode } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding RankHub database (DEMO CONTENT clearly flagged)...');

  // 1. Roles
  const roleSeeds = [
    { code: UserRoleCode.STUDENT, name: 'Student', description: 'Standard aspirant account' },
    { code: UserRoleCode.CONTENT_EDITOR, name: 'Content Editor', description: 'Reserved role (no portal UI)' },
    { code: UserRoleCode.ADMIN, name: 'Administrator', description: 'Reserved owner role (no portal UI)' },
  ];
  for (const r of roleSeeds) {
    await prisma.role.upsert({
      where: { code: r.code },
      update: { name: r.name, description: r.description },
      create: r,
    });
  }

  // 2. Question Difficulty Levels
  const difficultySeeds = [
    { code: Difficulty.EASY, labelEn: 'Easy', labelHi: 'आसान', weight: 1 },
    { code: Difficulty.MEDIUM, labelEn: 'Medium', labelHi: 'मध्यम', weight: 2 },
    { code: Difficulty.HARD, labelEn: 'Hard', labelHi: 'कठिन', weight: 3 },
  ];
  const difficultyMap = new Map<Difficulty, string>();
  for (const d of difficultySeeds) {
    const rec = await prisma.questionDifficultyLevel.upsert({
      where: { code: d.code },
      update: { labelEn: d.labelEn, labelHi: d.labelHi, weight: d.weight },
      create: d,
    });
    difficultyMap.set(d.code, rec.id);
  }

  // 3. System Settings (Free launch policy)
  const settings = [
    { key: 'PAYMENTS_ENABLED', value: false, description: 'Monetization disabled for initial free launch' },
    { key: 'SUBSCRIPTIONS_ENABLED', value: false, description: 'No subscriptions at launch' },
    { key: 'EVALUATION_ASYNC_MODE', value: false, description: 'Sync evaluation by default; flip during burst spikes' },
    { key: 'PREDICTED_AIR_MIN_PARTICIPANTS', value: 50, description: 'Minimum ranked participants before AIR estimate' },
  ];
  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { value: s.value, description: s.description },
      create: s,
    });
  }

  // 4. Test Categories
  const testCategories = [
    { slug: 'full-length', nameEn: 'Full-Length Mocks', nameHi: 'पूर्ण लंबाई मॉक टेस्ट', displayOrder: 1 },
    { slug: 'sectional', nameEn: 'Sectional Tests', nameHi: 'अनुभागीय टेस्ट', displayOrder: 2 },
    { slug: 'topic-wise', nameEn: 'Topic-Wise Tests', nameHi: 'विषय-वार टेस्ट', displayOrder: 3 },
    { slug: 'previous-year', nameEn: 'Previous-Year Papers', nameHi: 'पिछले वर्ष के प्रश्नपत्र', displayOrder: 4 },
  ];
  const testCatMap = new Map<string, string>();
  for (const tc of testCategories) {
    const rec = await prisma.testCategory.upsert({
      where: { slug: tc.slug },
      update: { nameEn: tc.nameEn, nameHi: tc.nameHi, displayOrder: tc.displayOrder },
      create: tc,
    });
    testCatMap.set(tc.slug, rec.id);
  }

  // 5. 12 Exam Categories
  const categories = [
    { slug: 'ssc', nameEn: 'SSC Examinations', nameHi: 'एसएससी परीक्षाएँ', iconName: 'Landmark', displayOrder: 1 },
    { slug: 'banking', nameEn: 'Banking Examinations', nameHi: 'बैंकिंग परीक्षाएँ', iconName: 'Building2', displayOrder: 2 },
    { slug: 'railway', nameEn: 'Railway Examinations', nameHi: 'रेलवे परीक्षाएँ', iconName: 'Train', displayOrder: 3 },
    { slug: 'upsc', nameEn: 'UPSC Examinations', nameHi: 'यूपीएससी परीक्षाएँ', iconName: 'Scale', displayOrder: 4 },
    { slug: 'state-psc', nameEn: 'State PSC Examinations', nameHi: 'राज्य लोक सेवा आयोग', iconName: 'Award', displayOrder: 5 },
    { slug: 'state-govt', nameEn: 'State Government Exams', nameHi: 'राज्य सरकार भर्ती', iconName: 'MapPin', displayOrder: 6 },
    { slug: 'teaching', nameEn: 'Teaching Examinations', nameHi: 'शिक्षक भर्ती परीक्षाएँ', iconName: 'GraduationCap', displayOrder: 7 },
    { slug: 'defence', nameEn: 'Defence Examinations', nameHi: 'रक्षा परीक्षाएँ', iconName: 'Shield', displayOrder: 8 },
    { slug: 'police', nameEn: 'Police & Paramilitary', nameHi: 'पुलिस और अर्धसैनिक', iconName: 'BadgeCheck', displayOrder: 9 },
    { slug: 'engineering', nameEn: 'Engineering Recruitment', nameHi: 'इंजीनियरिंग भर्ती', iconName: 'Cpu', displayOrder: 10 },
    { slug: 'gate', nameEn: 'GATE Examinations', nameHi: 'गेट परीक्षाएँ', iconName: 'Compass', displayOrder: 11 },
    { slug: 'other', nameEn: 'Other Competitive Exams', nameHi: 'अन्य प्रतियोगी परीक्षाएँ', iconName: 'BookOpen', displayOrder: 12 },
  ];
  const catMap = new Map<string, string>();
  for (const c of categories) {
    const rec = await prisma.examCategory.upsert({
      where: { slug: c.slug },
      update: { nameEn: c.nameEn, nameHi: c.nameHi, iconName: c.iconName, displayOrder: c.displayOrder },
      create: c,
    });
    catMap.set(c.slug, rec.id);
  }

  // 6. Core Examinations (explicitly marked DEMO CONTENT for initial catalog)
  const exams = [
    { slug: 'ssc-cgl', cat: 'ssc', shortName: 'SSC CGL', nameEn: 'SSC Combined Graduate Level', nameHi: 'एसएससी संयुक्त स्नातक स्तर (CGL)', body: 'Staff Selection Commission', popular: true },
    { slug: 'ssc-chsl', cat: 'ssc', shortName: 'SSC CHSL', nameEn: 'SSC Combined Higher Secondary Level', nameHi: 'एसएससी संयुक्त उच्चतर माध्यमिक स्तर (CHSL)', body: 'Staff Selection Commission', popular: true },
    { slug: 'ssc-mts', cat: 'ssc', shortName: 'SSC MTS', nameEn: 'SSC Multi-Tasking Staff', nameHi: 'एसएससी एमटीएस', body: 'Staff Selection Commission', popular: false },
    { slug: 'ssc-gd', cat: 'ssc', shortName: 'SSC GD', nameEn: 'SSC GD Constable', nameHi: 'एसएससी जीडी कांस्टेबल', body: 'Staff Selection Commission', popular: false },
    { slug: 'ibps-po', cat: 'banking', shortName: 'IBPS PO', nameEn: 'IBPS Probationary Officer', nameHi: 'आईबीपीएस पीओ', body: 'Institute of Banking Personnel Selection', popular: true },
    { slug: 'ibps-clerk', cat: 'banking', shortName: 'IBPS Clerk', nameEn: 'IBPS Clerical Cadre', nameHi: 'आईबीपीएस क्लर्क', body: 'Institute of Banking Personnel Selection', popular: false },
    { slug: 'sbi-po', cat: 'banking', shortName: 'SBI PO', nameEn: 'SBI Probationary Officer', nameHi: 'एसबीआई पीओ', body: 'State Bank of India', popular: true },
    { slug: 'sbi-clerk', cat: 'banking', shortName: 'SBI Clerk', nameEn: 'SBI Junior Associates', nameHi: 'एसबीआई क्लर्क', body: 'State Bank of India', popular: false },
    { slug: 'rrb-ntpc', cat: 'railway', shortName: 'RRB NTPC', nameEn: 'RRB Non-Technical Popular Categories', nameHi: 'आरआरबी एनटीपीसी', body: 'Railway Recruitment Boards', popular: true },
    { slug: 'rrb-group-d', cat: 'railway', shortName: 'RRB Group D', nameEn: 'RRB Level-1 Group D', nameHi: 'आरआरबी ग्रुप डी', body: 'Railway Recruitment Boards', popular: false },
    { slug: 'upsc-cse', cat: 'upsc', shortName: 'UPSC CSE', nameEn: 'UPSC Civil Services Examination', nameHi: 'यूपीएससी सिविल सेवा परीक्षा', body: 'Union Public Service Commission', popular: true },
    { slug: 'rpsc-ras', cat: 'state-psc', shortName: 'RPSC RAS', nameEn: 'Rajasthan Administrative Service', nameHi: 'आरपीएससी आरएएस', body: 'Rajasthan Public Service Commission', popular: false },
    { slug: 'reet', cat: 'teaching', shortName: 'REET', nameEn: 'Rajasthan Eligibility Exam for Teachers', nameHi: 'रीट शिक्षक पात्रता परीक्षा', body: 'RBSE', popular: false },
    { slug: 'ctet', cat: 'teaching', shortName: 'CTET', nameEn: 'Central Teacher Eligibility Test', nameHi: 'सीटीईटी', body: 'CBSE', popular: true },
    { slug: 'gate', cat: 'gate', shortName: 'GATE', nameEn: 'Graduate Aptitude Test in Engineering', nameHi: 'गेट (GATE)', body: 'IISc / IITs', popular: true },
  ];

  const examMap = new Map<string, string>();
  for (const e of exams) {
    const rec = await prisma.examination.upsert({
      where: { slug: e.slug },
      update: { shortName: e.shortName, nameEn: e.nameEn, nameHi: e.nameHi, isPopular: e.popular },
      create: {
        categoryId: catMap.get(e.cat)!,
        slug: e.slug,
        shortName: e.shortName,
        nameEn: e.nameEn,
        nameHi: e.nameHi,
        conductingBody: e.body,
        descriptionEn: `[DEMO CONTENT] Structured preparation hub for ${e.nameEn}. Replace with verified official exam details before production launch.`,
        descriptionHi: `[डेमो सामग्री] ${e.nameHi} के लिए संरचित तैयारी केंद्र।`,
        languagesAvailable: [Language.EN, Language.HI],
        isDemoContent: true,
        isVerifiedContent: false,
        isPopular: e.popular,
        isActive: true,
      },
    });
    examMap.set(e.slug, rec.id);
  }

  // 7. Subjects & Topics
  const subjectDefs = [
    { slug: 'quantitative-aptitude', nameEn: 'Quantitative Aptitude', nameHi: 'संख्यात्मक अभियोग्यता', topics: [
      { slug: 'percentage', nameEn: 'Percentage', nameHi: 'प्रतिशत' },
      { slug: 'profit-loss', nameEn: 'Profit & Loss', nameHi: 'लाभ और हानि' },
      { slug: 'ratio-proportion', nameEn: 'Ratio & Proportion', nameHi: 'अनुपात और समानुपात' },
      { slug: 'time-work', nameEn: 'Time & Work', nameHi: 'समय और कार्य' },
    ]},
    { slug: 'reasoning', nameEn: 'General Intelligence & Reasoning', nameHi: 'सामान्य बुद्धिमत्ता और तर्कशक्ति', topics: [
      { slug: 'analogy', nameEn: 'Analogy', nameHi: 'सादृश्यता' },
      { slug: 'number-series', nameEn: 'Number Series', nameHi: 'संख्या श्रृंखला' },
      { slug: 'coding-decoding', nameEn: 'Coding & Decoding', nameHi: 'कोडिंग और डिकोडिंग' },
    ]},
    { slug: 'english', nameEn: 'English Comprehension', nameHi: 'अंग्रेजी बोधगम्यता', topics: [
      { slug: 'synonyms-antonyms', nameEn: 'Synonyms & Antonyms', nameHi: 'पर्यायवाची और विलोम' },
      { slug: 'error-spotting', nameEn: 'Error Spotting', nameHi: 'त्रुटि पहचान' },
    ]},
    { slug: 'general-awareness', nameEn: 'General Awareness', nameHi: 'सामान्य जागरूकता', topics: [
      { slug: 'indian-polity', nameEn: 'Indian Polity', nameHi: 'भारतीय राजव्यवस्था' },
      { slug: 'modern-history', nameEn: 'Modern Indian History', nameHi: 'आधुनिक भारतीय इतिहास' },
    ]},
  ];

  const subjectMap = new Map<string, string>();
  const topicMap = new Map<string, string>();
  for (let i = 0; i < subjectDefs.length; i++) {
    const s = subjectDefs[i]!;
    const sub = await prisma.examSubject.upsert({
      where: { slug: s.slug },
      update: { nameEn: s.nameEn, nameHi: s.nameHi, displayOrder: i + 1 },
      create: { slug: s.slug, nameEn: s.nameEn, nameHi: s.nameHi, displayOrder: i + 1 },
    });
    subjectMap.set(s.slug, sub.id);
    for (let j = 0; j < s.topics.length; j++) {
      const t = s.topics[j]!;
      const top = await prisma.examTopic.upsert({
        where: { subjectId_slug: { subjectId: sub.id, slug: t.slug } },
        update: { nameEn: t.nameEn, nameHi: t.nameHi, displayOrder: j + 1 },
        create: { subjectId: sub.id, slug: t.slug, nameEn: t.nameEn, nameHi: t.nameHi, displayOrder: j + 1 },
      });
      topicMap.set(t.slug, top.id);
    }
  }

  // 8. Demo SSC CGL Stage + Pattern + Syllabus + Demo Mock Test (idempotent check)
  const sscCglId = examMap.get('ssc-cgl')!;
  const tier1 = await prisma.examStage.upsert({
    where: { examinationId_slug: { examinationId: sscCglId, slug: 'tier-1-demo' } },
    update: {},
    create: { examinationId: sscCglId, slug: 'tier-1-demo', nameEn: 'Tier 1 (Demo Blueprint)', nameHi: 'टियर 1 (डेमो प्रारूप)', displayOrder: 1 },
  });

  const existingPatterns = await prisma.examPattern.count({ where: { examinationId: sscCglId } });
  if (existingPatterns === 0) {
    await prisma.examPattern.createMany({
      data: [
        { examinationId: sscCglId, stageId: tier1.id, sectionNameEn: 'General Intelligence & Reasoning', sectionNameHi: 'सामान्य बुद्धिमत्ता और तर्कशक्ति', totalQuestions: 25, totalMarks: 50, negativeMarks: 0.5, displayOrder: 1 },
        { examinationId: sscCglId, stageId: tier1.id, sectionNameEn: 'General Awareness', sectionNameHi: 'सामान्य जागरूकता', totalQuestions: 25, totalMarks: 50, negativeMarks: 0.5, displayOrder: 2 },
        { examinationId: sscCglId, stageId: tier1.id, sectionNameEn: 'Quantitative Aptitude', sectionNameHi: 'संख्यात्मक अभियोग्यता', totalQuestions: 25, totalMarks: 50, negativeMarks: 0.5, displayOrder: 3 },
        { examinationId: sscCglId, stageId: tier1.id, sectionNameEn: 'English Comprehension', sectionNameHi: 'अंग्रेजी बोधगम्यता', totalQuestions: 25, totalMarks: 50, negativeMarks: 0.5, displayOrder: 4 },
      ],
    });
  }

  // 9. Demo Bilingual Questions + 1 Demo Practice Mini-Mock (only if no demo test exists yet)
  const demoTestSlug = 'demo-ssc-cgl-starter-mock';
  const existingTest = await prisma.test.findUnique({ where: { slug: demoTestSlug } });
  if (!existingTest) {
    const q1 = await prisma.question.create({
      data: {
        type: QuestionType.SINGLE_CHOICE,
        difficultyLevelId: difficultyMap.get(Difficulty.EASY)!,
        isDemoContent: true,
        isPublicSample: true,
        translations: {
          create: [
            { language: Language.EN, stemText: '[DEMO] If 20% of a number is 48, what is 35% of that number?' },
            { language: Language.HI, stemText: '[डेमो] यदि किसी संख्या का 20%, 48 है, तो उस संख्या का 35% क्या होगा?' },
          ],
        },
        explanations: {
          create: [
            { language: Language.EN, body: 'Let the number be $x$. Then $0.20x = 48 \\implies x = 240$. Therefore, $35\\%$ of $240 = 0.35 \\times 240 = 84$.' },
            { language: Language.HI, body: 'माना संख्या $x$ है। $0.20x = 48 \\implies x = 240$। अतः $240$ का $35\\% = 84$।' },
          ],
        },
        options: {
          create: [
            { label: 'A', textEn: '72', textHi: '72', isCorrect: false, displayOrder: 1 },
            { label: 'B', textEn: '84', textHi: '84', isCorrect: true, displayOrder: 2 },
            { label: 'C', textEn: '96', textHi: '96', isCorrect: false, displayOrder: 3 },
            { label: 'D', textEn: '108', textHi: '108', isCorrect: false, displayOrder: 4 },
          ],
        },
        subjectMappings: { create: [{ subjectId: subjectMap.get('quantitative-aptitude')! }] },
        topicMappings: { create: [{ topicId: topicMap.get('percentage')! }] },
      },
    });

    const q2 = await prisma.question.create({
      data: {
        type: QuestionType.SINGLE_CHOICE,
        difficultyLevelId: difficultyMap.get(Difficulty.MEDIUM)!,
        isDemoContent: true,
        isPublicSample: true,
        translations: {
          create: [
            { language: Language.EN, stemText: '[DEMO] Find the next number in the series: 2, 6, 12, 20, 30, ?' },
            { language: Language.HI, stemText: '[डेमो] श्रृंखला में अगली संख्या ज्ञात कीजिए: 2, 6, 12, 20, 30, ?' },
          ],
        },
        explanations: {
          create: [
            { language: Language.EN, body: 'Differences are $+4, +6, +8, +10$. Next difference is $+12$, so $30 + 12 = 42$ (pattern $n(n+1)$).' },
            { language: Language.HI, body: 'अंतर $+4, +6, +8, +10$ हैं। अगला अंतर $+12$ होगा, अतः $30 + 12 = 42$।' },
          ],
        },
        options: {
          create: [
            { label: 'A', textEn: '40', textHi: '40', isCorrect: false, displayOrder: 1 },
            { label: 'B', textEn: '42', textHi: '42', isCorrect: true, displayOrder: 2 },
            { label: 'C', textEn: '44', textHi: '44', isCorrect: false, displayOrder: 3 },
            { label: 'D', textEn: '48', textHi: '48', isCorrect: false, displayOrder: 4 },
          ],
        },
        subjectMappings: { create: [{ subjectId: subjectMap.get('reasoning')! }] },
        topicMappings: { create: [{ topicId: topicMap.get('number-series')! }] },
      },
    });

    const q3 = await prisma.question.create({
      data: {
        type: QuestionType.SINGLE_CHOICE,
        difficultyLevelId: difficultyMap.get(Difficulty.EASY)!,
        isDemoContent: true,
        isPublicSample: true,
        translations: {
          create: [
            { language: Language.EN, stemText: '[DEMO] Which Article of the Constitution of India guarantees Equality before Law?' },
            { language: Language.HI, stemText: '[डेमो] भारतीय संविधान का कौन सा अनुच्छेद कानून के समक्ष समानता की गारंटी देता है?' },
          ],
        },
        explanations: {
          create: [
            { language: Language.EN, body: 'Article 14 guarantees equality before law and equal protection of laws within the territory of India.' },
            { language: Language.HI, body: 'अनुच्छेद 14 भारत के राज्यक्षेत्र में कानून के समक्ष समानता की गारंटी देता है।' },
          ],
        },
        options: {
          create: [
            { label: 'A', textEn: 'Article 14', textHi: 'अनुच्छेद 14', isCorrect: true, displayOrder: 1 },
            { label: 'B', textEn: 'Article 19', textHi: 'अनुच्छेद 19', isCorrect: false, displayOrder: 2 },
            { label: 'C', textEn: 'Article 21', textHi: 'अनुच्छेद 21', isCorrect: false, displayOrder: 3 },
            { label: 'D', textEn: 'Article 32', textHi: 'अनुच्छेद 32', isCorrect: false, displayOrder: 4 },
          ],
        },
        subjectMappings: { create: [{ subjectId: subjectMap.get('general-awareness')! }] },
        topicMappings: { create: [{ topicId: topicMap.get('indian-polity')! }] },
      },
    });

    const test = await prisma.test.create({
      data: {
        examinationId: sscCglId,
        testCategoryId: testCatMap.get('sectional')!,
        slug: demoTestSlug,
        titleEn: '[DEMO] SSC CGL Starter Mini Mock Test',
        titleHi: '[डेमो] एसएससी सीजीएल स्टार्टर मिनी मॉक टेस्ट',
        descriptionEn: 'Demo starter test with 3 sample bilingual questions to verify CBT exam engine timing, autosave, negative marking, and evaluation.',
        descriptionHi: 'CBT परीक्षा इंजन परीक्षण हेतु 3 द्विभाषी डेमो प्रश्नों का स्टार्टर टेस्ट।',
        instructionsEn: 'Each correct answer carries +2 marks. Each wrong answer deducts 0.50 marks. Unattempted questions carry 0 marks.',
        instructionsHi: 'प्रत्येक सही उत्तर पर +2 अंक। प्रत्येक गलत उत्तर पर 0.50 अंक कटेंगे।',
        type: TestType.PRACTICE,
        status: TestStatus.PUBLISHED,
        difficulty: Difficulty.EASY,
        totalQuestions: 3,
        totalMarks: 6,
        durationSeconds: 300,
        languagesAvailable: [Language.EN, Language.HI],
        isDemoContent: true,
        isFeatured: true,
      },
    });

    const sec = await prisma.testSection.create({
      data: {
        testId: test.id,
        titleEn: 'Mixed Demo Section',
        titleHi: 'मिश्रित डेमो अनुभाग',
        displayOrder: 1,
        questionCount: 3,
        maxMarks: 6,
      },
    });

    await prisma.testQuestion.createMany({
      data: [
        { testId: test.id, sectionId: sec.id, questionId: q1.id, displayOrder: 1, marksPositive: 2, marksNegative: 0.5 },
        { testId: test.id, sectionId: sec.id, questionId: q2.id, displayOrder: 2, marksPositive: 2, marksNegative: 0.5 },
        { testId: test.id, sectionId: sec.id, questionId: q3.id, displayOrder: 3, marksPositive: 2, marksNegative: 0.5 },
      ],
    });
  }

  console.log('Seed completed cleanly.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
