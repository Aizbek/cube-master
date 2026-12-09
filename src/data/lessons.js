import { t } from '@/i18n';
const LESSONS = [
  {
    id: 1,
    title: t('1-dars: Rubik kubigi bilan tanishish'),
    shortTitle: t('Tanishuv'),
    description: t('Rubik kubigining tuzilishi va standart xalqaro ranglar tartibi.'),
    theory: t(
      "3x3 Rubik kubigi 1974-yilda venger haykaltaroshi Erno Rubik tomonidan ixtiro qilingan.\nKubik 6 ta yuzdan iborat bo'lib, har bir yuzda 9 ta katak (jami 54 ta rangli katak) bor.\n\nStandart (G'arbiy) ranglar tartibi:\n- Oq (tepada) qarama-qarshisi — Sariq (pastda)\n- Yashil (oldinda) qarama-qarshisi — Ko'k (orqada)\n- Qizil (o'ngda) qarama-qarshisi — To'q sariq (chapda)\n\nMuhim: Oq tepada va Yashil oldinda turganda, o'ng qo'lingiz tarafida albatta Qizil, chap qo'lingiz tarafida esa To'q sariq rang bo'ladi.",
    ),
    algorithm: '',
    moves: [],
    quiz: {
      question: t(
        "Oq yuz tepada va Yashil yuz oldinda turganda, o'ng va chap tomonlarda qaysi ranglar joylashadi?",
      ),
      options: [
        t("O'ngda Ko'k, chapda Sariq"),
        t("O'ngda To'q sariq, chapda Qizil"),
        t("O'ngda Qizil, chapda To'q sariq"),
        t("O'ngda Sariq, chapda Qizil"),
      ],
      correctIndex: 2,
      explanation: t(
        "Standart G'arbiy (BOY) kubikda Oq tepada va Yashil oldinda bo'lsa, o'ngda doimo Qizil, chapda esa To'q sariq joylashadi.",
      ),
    },
    challenge: {
      instruction: t(
        "3D kubikni sichqoncha bilan aylantirib, barcha 6 tomon ranglarini (Oq, Sariq, Yashil, Ko'k, Qizil, To'q sariq) ko'zdan kechiring va istalgan 1 ta burilish bajaring.",
      ),
      setupMoves: [],
      checkType: 'any-move',
    },
  },
  {
    id: 2,
    title: t('2-dars: Markaz, qirra va burchak qismlari'),
    shortTitle: t('Kubik qismlari'),
    description: t('Kubikning 3 xil tarkibiy elementlari bilan tanishish.'),
    theory: t(
      "Kubik 26 ta alohida bo'lakdan iborat:\n1. Markazlar — 6 ta. Har birining 1 tadan rangi bor va ular hech qachon o'z o'rnini o'zgartirmaydi! Markaz qaysi rangda bo'lsa, o'sha tomon shu rangga yig'iladi.\n2. Qirralar — 12 ta. Har birining 2 tadan rangi bor va ular ikki markaz orasida turadi.\n3. Burchaklar — 8 ta. Har birining 3 tadan rangi bor va ular kubikning uchlarida joylashadi.",
    ),
    algorithm: '',
    moves: [],
    quiz: {
      question: t("Kubik yig'ishda tomonning qaysi rangga yig'ilishini nima belgilab beradi?"),
      options: [
        t("Burchak bo'laklarning joylashuvi"),
        t("O'rtadagi markaziy bo'lak rangi"),
        t("Eng ko'p uchraydigan rangli kataklar"),
        t("Qirra bo'laklarning yo'nalishi"),
      ],
      correctIndex: 1,
      explanation: t(
        "Markazlar o'z o'rnidan hech qachon siljimaydi, shuning uchun butun tomon aynan markaz rangiga yig'iladi.",
      ),
    },
    challenge: {
      instruction: t(
        "Markaziy bo'laklar o'z o'rnidan siljimasligini tekshirish uchun U va R harakatlarini bajaring.",
      ),
      setupMoves: [],
      checkType: 'min-moves-2',
    },
  },
  {
    id: 3,
    title: t('3-dars: Tomonlarning belgilanishi (Notatsiya)'),
    shortTitle: t('Notatsiya'),
    description: t("Xalqaro belgilanishlar: U, D, F, B, R, L va ularning ma'nolari."),
    theory: t(
      "Kubik harakatlari xalqaro bosh harflar bilan belgilanadi:\n- U (Yuqori) — eng ustki qatlam\n- D (Pastki) — eng pastki qatlam\n- F (Old) — sizga qarab turgan qatlam\n- B (Orqa) — eng orqa qatlam\n- R (O'ng) — o'ng qo'l tarafdagi qatlam\n- L (Chap) — chap qo'l tarafdagi qatlam\n\nOddiy harf (masalan, R) — o'sha tomonga qaraganda soat yo'nalishida 90° burish.\nApostrofli harf (masalan, R') — soat yo'nalishiga qarshi 90° burish.\n«2» qo'shilsa (masalan, R2) — 180° burish.",
    ),
    algorithm: "R U R' U'",
    moves: ['R', 'U', "R'", "U'"],
    quiz: {
      question: t("Algoritmdagi R' belgisi qanday burilishni anglatadi?"),
      options: [
        t("O'ng qatlamni soat yo'nalishida 90° burish"),
        t('Old qatlamni teskari 90° burish'),
        t("O'ng qatlamni 180° ga aylantirish"),
        t("O'ng qatlamni soat yo'nalishiga qarshi 90° burish"),
      ],
      correctIndex: 3,
      explanation: t(
        "Apostrof (') belgisi har doim soat yo'nalishiga qarshi 90° burishni bildiradi, R esa O'ng qatlamdir.",
      ),
    },
    challenge: {
      instruction: t('Kubikda R, U va F harakatlarini ketma-ket bajaring (3 ta harakat).'),
      setupMoves: [],
      checkType: 'exact-moves',
      expectedMoves: ['R', 'U', 'F'],
    },
  },
  {
    id: 4,
    title: t('4-dars: Asosiy 4 ta harakat (Pif-Paf)'),
    shortTitle: t('Asosiy 4 harakat'),
    description: t('Kubik yechishdagi eng mashhur va muhim 4 talik kombinatsiya.'),
    theory: t(
      "«Pif-Paf» (Asosiy 4 talik harakat) — R U R' U' algoritmi.\nBu harakatlar kombinatsiyasi burchaklarni joylashtirishdan tortib oxirgi bosqichlargacha juda ko'p ishlatiladi.\nQizig'i shundaki, agar yechilgan kubikda R U R' U' harakatini ketma-ket 6 marta takrorlasangiz, kubik yana to'liq yechilgan asl holatiga qaytadi!",
    ),
    algorithm: "R U R' U'",
    moves: ['R', 'U', "R'", "U'"],
    quiz: {
      question: t(
        "R U R' U' (Pif-Paf) ketma-ketligi necha marta bajarilganda kubik yana asl holatiga qaytadi?",
      ),
      options: [t('6 marta'), t('4 marta'), t('8 marta'), t('12 marta')],
      correctIndex: 0,
      explanation: t(
        "R U R' U' (Pif-Paf) kombinatsiyasining tartibi 6 ga teng: roppa-rosa 6 marta takrorlansa barcha bo'laklar asl joyiga qaytadi.",
      ),
    },
    challenge: {
      instruction: t("Kubikda 1 marta to'liq Pif-Paf (R U R' U') ni bajaring."),
      setupMoves: [],
      checkType: 'exact-moves',
      expectedMoves: ['R', 'U', "R'", "U'"],
    },
  },
  {
    id: 5,
    // Lesson videos by interface language: English plays its part of J Perm's tutorial (start/end in
    // seconds, end null = to the end); Uzbek plays a whole video from the Uzbek playlist.
    video: {
      en: { id: '7Ron6MN45LY', start: 0, end: 104 },
      uz: { id: 'eZi2nAKfK88' },
    },
    title: t("5-dars: Oq xochni yig'ish"),
    shortTitle: t('Oq xoch'),
    description: t("Oq xochni intuitiv (mantiqiy) tarzda to'g'ri shakllantirish."),
    theory: t(
      "Oq xoch maxsus uzun formulalar bilan emas, balki MANTIQIY (intuitiv) tarzda yig'iladi!\nAsosiy qoida: 4 ta oq qirra tepaga chiqishi va ularning yon ranglari markazlar bilan bir xil bo'lishi kerak (oq-yashil qirra yashil markazga, oq-qizil qirra qizil markazga).\n\nQanday yig'iladi:\n1. Oq qirrani pastki yoki o'rta qatlamdan toping.\n2. Uni o'zining yon markazi ostiga olib kelib, F2 (yoki R, L) bilan tepaga ko'taring.\n3. Oldingi qirralarni buzmaslik qoidasi: Agar tepaga ko'tarayotganda boshqa tayyor oq qirra xalaqit bersa, avval tepani (U) bo'sh joyga burib turing, qirrani ko'taring, so'ng tepani (U') joyiga qaytaring!\n4. Agar qirra ag'darilib qolgan bo'lsa (oq rangi oldinda, yashil rangi tepada), uni F R' F' R bilan to'g'rilab qo'ying.",
    ),
    algorithm: "F R' F' R",
    moves: ['F', "R'", "F'", 'R'],
    quiz: {
      question: t("Oq xochni yig'ishda qaysi shart bajarilishi shart?"),
      options: [
        t("Barcha burchaklar ham oq bo'lishi kerak"),
        t("Oq xoch maxsus sariq xoch formulasi bilan yig'iladi"),
        t('Oq qirralarning yon ranglari yon markazlarga mos kelishi kerak'),
        t("Oq markaz pastga qaratib yig'ilishi shart"),
      ],
      correctIndex: 2,
      explanation: t(
        "Oq xoch to'g'ri bo'lishi uchun oq qirralarning ikkinchi rangi yon markazlar bilan bir xil bo'lishi shart, aks holda burchaklarni qo'yib bo'lmaydi.",
      ),
    },
    challenge: {
      instruction: t(
        "Amaliy sinov: Old (Yashil) tarafdagi oq qirra F2 bilan pastga tushirilgan. Uni joyiga qaytarib, to'liq Oq xochni tiklang!",
      ),
      setupMoves: ['F2'],
      checkType: 'white-cross',
    },
  },
  {
    id: 6,
    // Lesson videos by interface language: English plays its part of J Perm's tutorial (start/end in
    // seconds, end null = to the end); Uzbek plays a whole video from the Uzbek playlist.
    video: {
      en: { id: '7Ron6MN45LY', start: 105, end: 239 },
      uz: { id: 'CNCHDzUiMCU' },
    },
    title: t('6-dars: Oq burchaklarni joylashtirish'),
    shortTitle: t('Oq burchaklar'),
    description: t('Birinchi qatlam burchaklarini Pif-Paf orqali joyiga tushirish.'),
    theory: t(
      "Endi Oq markaz TEPADA turgan holda 4 ta oq burchakni o'z joyiga qo'yamiz (3 ta rangli qismlar).\nBurchakning 3 ta rangiga qarab, uni o'sha uchta markaz orasidagi ustun (o'ng-old) bo'ylab pastga yoki tepaga keltiring.\nKeyin Pif-Paf (R U R' U') ni 1 dan 5 martagacha takrorlang — oq rang tepaga qarab to'g'ri tushishi bilan to'xtang.",
    ),
    algorithm: "R U R' U'",
    moves: ['R', 'U', "R'", "U'"],
    quiz: {
      question: t("Noto'g'ri buralgan oq burchakni joyiga qo'yish uchun nima qilinadi?"),
      options: [
        t("Burchakni chap-orqaga qo'yib F2 qilinadi"),
        t("R U R' U' (Pif-Paf) to'g'ri tushguncha takrorlanadi"),
        t("Sariq xoch formulasi qo'llaniladi"),
        t('Faqat pastki qatlam D2 bilan aylantiriladi'),
      ],
      correctIndex: 1,
      explanation: t(
        "Pif-Paf (R U R' U') burchakni o'z ustunida aylantirib, oq rangi tepaga qarab tushguncha joyiga qo'yadi.",
      ),
    },
    challenge: {
      instruction: t(
        "Amaliy sinov: Old-O'ng (Oq-Yashil-Qizil) burchak buralib qolgan. R U R' U' ni qo'llab 1-qatlam burchagini joyiga tushiring!",
      ),
      setupMoves: ['R', 'U', "R'", "U'"],
      checkType: 'first-layer',
    },
  },
  {
    id: 7,
    title: t('7-dars: Birinchi qatlamni tekshirish va tuzatish'),
    shortTitle: t('1-qatlam yakuni'),
    description: t('Birinchi qatlamdagi xatolarni aniqlash va tiqilib qolgan burchakni chiqarish.'),
    theory: t(
      "To'rtala oq burchak joyiga tushgach, 1-qatlam tayyor bo'ladi.\nQanday tekshiriladi:\n1. Oq yuz to'liq oq bo'lishi kerak.\n2. Har bir yon tomonning yuqori qatori o'z markazi bilan bir xil rangda («T» shakli) bo'lishi shart.\n\nAgar burchak noto'g'ri joyda tiqilib qolgan bo'lsa, uni chiqarib olish uchun o'ng-oldga qo'yib 1 marta R U R' U' (Pif-Paf) bajaring.\n\nMUHIM BURILISH (8-darsdan oldin):\n1-qatlam to'liq yig'ilgandan so'ng, kubikni butunlay TO'NTARING — endi OQ TOMON PASTGA (D), SARIQ MARKAZ ESA TEPAGA (U) qarab tursin!",
    ),
    algorithm: "R U R' U'",
    moves: ['R', 'U', "R'", "U'"],
    quiz: {
      question: t("Agar oq burchak noto'g'ri joyda tiqilib qolgan bo'lsa, uni qanday chiqarib olish mumkin?"),
      options: [
        t('Markazni boshqa tomonga burish orqali'),
        t('Pastki qatlamni 4 marta aylantirish orqali'),
        t('Butun kubikni boshidan aralashtirish orqali'),
        t("Uni o'ng-oldga keltirib R U R' U' bajarish orqali"),
      ],
      correctIndex: 3,
      explanation: t(
        "Tiqilib qolgan burchakni chiqarish uchun kubikni buzish shart emas — uni o'ng-oldga olib 1 marta R U R' U' bajarish kifoya.",
      ),
    },
    challenge: {
      instruction: t(
        "Amaliy sinov: Bitta burchak noto'g'ri holatda. Uni Pif-Paf orqali to'g'rilab, 1-qatlamni yakunlang!",
      ),
      setupMoves: ['U', 'R', "U'", "R'"],
      checkType: 'first-layer',
    },
  },
  {
    id: 8,
    // Lesson videos by interface language: English plays its part of J Perm's tutorial (start/end in
    // seconds, end null = to the end); Uzbek plays a whole video from the Uzbek playlist.
    video: {
      en: { id: '7Ron6MN45LY', start: 241, end: 343 },
      uz: { id: 'yng7ovUTekk' },
    },
    title: t("8-dars: Ikkinchi qatlamni yig'ish"),
    shortTitle: t("2-qatlam (O'rta)"),
    description: t("O'rta qatlam qirralarini o'ng yoki chap tomonga tushirish."),
    theory: t(
      "7-dars oxirida kubikni ag'darganimizdek, endi Oq tomon PASTDA, Sariq markaz TEPADA turadi. Yuqori qatlamdan SARIQ rangi bo'lmagan qirrani toping va uning old rangini o'z markaziga moslang.\n- Qirrani o'ngga tushirish: U R U' R' U' F' U F\n- Qirrani chapga tushirish: U' L' U L U F U' F'\n\nAgar qirra o'rta qatlamda noto'g'ri/ag'darilgan turgan bo'lsa, yuqoridagi formulani 1 marta qo'llab uni tepaga chiqarib oling, so'ng qayta joylang.",
    ),
    algorithm: "U R U' R' U' F' U F",
    moves: ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
    quiz: {
      question: t("2-qatlamni yig'ishda yuqoridan qanday qirralar qidiriladi?"),
      options: [
        t('Oq rangi bor barcha qirralar'),
        t('Faqat sariq rangli qirralar'),
        t("Sariq rangi bo'lmagan qirralar"),
        t('Ikkala tomoni ham qizil qirralar'),
      ],
      correctIndex: 2,
      explanation: t(
        "Sariq rangli qirralar eng yuqori (3-qatlam) ga tegishli, 2-qatlamga esa faqat sariq rangi yo'q qirralar tushadi.",
      ),
    },
    challenge: {
      instruction: t(
        "Amaliy sinov: O'rta qatlam qirralarini joyiga tushirish uchun F' U' F U R U R' U' teskarisi bilan kubikni tiklang!",
      ),
      setupMoves: ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
      checkType: 'second-layer',
    },
  },
  {
    id: 9,
    // Lesson videos by interface language: English plays its part of J Perm's tutorial (start/end in
    // seconds, end null = to the end); Uzbek plays a whole video from the Uzbek playlist.
    video: {
      en: { id: '7Ron6MN45LY', start: 345, end: 388 },
      uz: { id: 'KVViH4fM5k8' },
    },
    title: t('9-dars: Sariq xoch hosil qilish'),
    shortTitle: t('Sariq xoch'),
    description: t("Nuqta, «L» burchak va Chiziq holatlarini to'g'ri ushlab sariq xoch yasash."),
    theory: t(
      "Sariq yuz tepada turganda 3 xil holat bo'lishi mumkin. Bu yerda kubikni TO'G'RI USHLASH hal qiluvchi ahamiyatga ega:\n1. Nuqta (faqat markaz sariq): Xohlagan tomondan F R U R' U' F' bajaring → «L» burchagi chiqadi.\n2. «L» shakli (burchak): Burchakni CHAP VA ORQA TOMONGA (soat 9:00 holatida) qaratib ushlang! So'ng F R U R' U' F' bajaring → Chiziq chiqadi.\n3. Gorizontal chiziq: Chiziqni CHAP-O'NG (gorizontal) qilib ushlang (vertikal emas!) va F R U R' U' F' bajaring → Sariq xoch tayyor!",
    ),
    algorithm: "F R U R' U' F'",
    moves: ['F', 'R', 'U', "R'", "U'", "F'"],
    quiz: {
      question: t(
        "Sariq yuzda «L» (burchak) shakli chiqqanda F R U R' U' F' dan oldin kubik qanday ushlanadi?",
      ),
      options: [
        t('Burchak chap va orqa tomonga (soat 9:00) qaratiladi'),
        t("Burchak o'ng va old tomonga (soat 3:00) qaratiladi"),
        t("Kubikni qanday ushlashning farqi yo'q"),
        t('Oq markaz tepaga qaratib ushlanadi'),
      ],
      correctIndex: 0,
      explanation: t(
        "«L» shaklini soat 9:00 ga (chap va orqaga) qaratib ushlamasangiz, F R U R' U' F' dan keyin chiziq hosil bo'lmaydi.",
      ),
    },
    challenge: {
      instruction: t(
        "Amaliy sinov: Kubikda F R U R' U' F' ni bajarib sariq/yuqori xoch o'zgarishini sinab ko'ring.",
      ),
      setupMoves: [],
      checkType: 'exact-moves',
      expectedMoves: ['F', 'R', 'U', "R'", "U'", "F'"],
    },
  },
  {
    id: 10,
    // Lesson videos by interface language: English plays its part of J Perm's tutorial (start/end in
    // seconds, end null = to the end); Uzbek plays a whole video from the Uzbek playlist.
    video: {
      en: { id: '7Ron6MN45LY', start: 509, end: null },
      uz: { id: '9hWdz82WV78' },
    },
    title: t("10-dars: Sariq yuzni to'liq to'ldirish (Baliqcha)"),
    shortTitle: t('Sariq yuz (Baliqcha)'),
    description: t("Baliqcha holatini to'g'ri ushlash va Sariq yuzni to'liq yig'ish."),
    theory: t(
      "Sariq xoch tayyor bo'lgach, yuqori yuzni to'liq sariq qilish uchun «Baliqcha» algoritmi ishlatiladi: R U R' U R U2 R'.\n\nKUBIKNI QANDAY USHLASH KERAK:\n- «Baliqcha» (1 ta burchak sariq) chiqqanda: Baliqchaning boshi (o'sha bitta sariq burchak) CHAP-OLD burchakka qarab turishi shart!\n- Boshqa holatlar (masalan, 2 ta burchak — Toshbaqa/Kapalak) chiqsa: chap-old burchakning chap yonida sariq rang bo'ladigan tomondan R U R' U R U2 R' ni 1–2 marta bajaring, albatta Baliqcha chiqadi!",
    ),
    algorithm: "R U R' U R U2 R'",
    moves: ['R', 'U', "R'", 'U', 'R', 'U2', "R'"],
    quiz: {
      question: t(
        "Baliqcha algoritmini (R U R' U R U2 R') bajarishdan oldin baliqchaning boshi qayerga qarashi kerak?",
      ),
      options: [
        t("O'ng-orqa burchakka"),
        t("O'ng-old burchakka"),
        t('Chap-orqa burchakka'),
        t('Chap-old burchakka'),
      ],
      correctIndex: 3,
      explanation: t(
        "Baliqcha algoritmi (R U R' U R U2 R') to'g'ri ishlashi uchun baliqcha boshi chap-old burchakka qarashi shart.",
      ),
    },
    challenge: {
      instruction: t(
        "Amaliy sinov: Kubikda R U2 R' U' R U' R' bilan hosil qilingan Baliqcha holatini Baliqcha algoritmi (R U R' U R U2 R') bilan yeching!",
      ),
      setupMoves: ['R', 'U2', "R'", "U'", 'R', "U'", "R'"],
      checkType: 'solved',
    },
  },
  {
    id: 11,
    // Lesson videos by interface language: English plays its part of J Perm's tutorial (start/end in
    // seconds, end null = to the end); Uzbek plays a whole video from the Uzbek playlist.
    video: {
      en: { id: '7Ron6MN45LY', start: 438, end: 507 },
      uz: { id: '9hWdz82WV78' },
    },
    title: t('11-dars: Oxirgi qatlam burchaklarini joylashtirish'),
    shortTitle: t('Burchaklarni tekislash'),
    description: t("«Faralar» (ikki qo'shni bir xil burchak) va farasiz holatni yechish."),
    theory: t(
      "«FARALAR» NIMA? Biror yon tomonning yuqori chap va o'ng burchaklari bir xil rangda bo'lsa (o'rtadagi qirra boshqa rangda bo'lishi mumkin), bu «faralar» deyiladi.\n\nIkki xil holat uchraydi:\n1. Faralar BOR bo'lsa: Faralarni ORQAGA qaratib ushlang va R' F R' B2 R F' R' B2 R2 bajaring.\n2. Faralar YO'Q bo'lsa (hamma burchaklar har xil): Xohlagan tomondan ushlab ushbu formulani 1 marta bajaring — shunda albatta faralar paydo bo'ladi! Keyin faralarni orqaga qo'yib yana 1 marta bajaring.",
    ),
    algorithm: "R' F R' B2 R F' R' B2 R2",
    moves: ["R'", 'F', "R'", 'B2', 'R', "F'", "R'", 'B2', 'R2'],
    quiz: {
      question: t('Oxirgi qatlamda umuman «faralar» (bir xil yon burchaklar) topilmasa nima qilish kerak?'),
      options: [
        t("Kubikni qayta yig'ish kerak"),
        t('Formulasini xohlagan tomondan 1 marta bajarib, faralar hosil qilish kerak'),
        t('Faqat U2 va D2 harakatlarini bajarish kerak'),
        t("Faralar faqat markazlarda bo'ladi"),
      ],
      correctIndex: 1,
      explanation: t(
        "Faralar bo'lmagan diagonal holatda formulani xohlagan tomondan 1 marta bajarsangiz, albatta 1 ta tomonda faralar paydo bo'ladi.",
      ),
    },
    challenge: {
      instruction: t(
        "Amaliy sinov: Burchaklar joyini to'g'rilash uchun R' F R' B2 R F' R' B2 R2 algoritmini bajaring.",
      ),
      setupMoves: ['R2', 'B2', 'R', 'F', "R'", 'B2', 'R', "F'", 'R'],
      checkType: 'solved',
    },
  },
  {
    id: 12,
    // Lesson videos by interface language: English plays its part of J Perm's tutorial (start/end in
    // seconds, end null = to the end); Uzbek plays a whole video from the Uzbek playlist.
    video: {
      en: { id: '7Ron6MN45LY', start: 390, end: 436 },
      uz: { id: '9hWdz82WV78' },
    },
    title: t("12-dars: Kubikni to'liq yechish! (Oxirgi qirralar)"),
    shortTitle: t("Yakuniy g'alaba!"),
    description: t('Oxirgi qirralarni joylashtirishning barcha holatlari.'),
    theory: t(
      "Eng oxirgi qadam! Burchaklar joyida, faqat 3 yoki 4 ta qirra almashishi kerak:\n\n1. 1 ta yon tomon to'liq yig'ilgan bo'lsa: Yig'ilgan tomonni ORQAGA qarating.\n   - Agar qirralar soat yo'nalishiga qarshi aylanishi kerak bo'lsa: R U' R U R U R U' R' U' R2\n   - Agar teskari (soat yo'nalishida) bo'lsa, shu formulani 2 marta bajaring (yoki R2 U R U R' U' R' U' R' U R').\n2. Hech bir tomon to'liq yig'ilmagan (4 ta qirra almashgan) bo'lsa: Xohlagan tomondan formulani 1 marta bajaring — 1 ta to'liq tomon hosil bo'ladi, so'ng uni orqaga qaratib kubikni to'liq yeching!",
    ),
    algorithm: "R U' R U R U R U' R' U' R2",
    moves: ['R', "U'", 'R', 'U', 'R', 'U', 'R', "U'", "R'", "U'", 'R2'],
    quiz: {
      question: t(
        "Oxirgi bosqichda hech bir yon tomon to'liq yig'ilmagan (4 ta qirra almashishi kerak) bo'lsa nima qilinadi?",
      ),
      options: [
        t("Yig'ilmagan tomon bo'lmasa, oq xochni buzish kerak"),
        t('Faqat burchaklarni yana bir marta almashtirish kerak'),
        t("Xohlagan tomondan qirra formulasini 1 marta bajarib, 1 ta to'liq tomon hosil qilinadi"),
        t("Kubikda bunday holat bo'lishi mumkin emas"),
      ],
      correctIndex: 2,
      explanation: t(
        "4 ta qirra almashgan holatda formulani 1 marta bajarish 1 ta yon tomonni to'liq yig'adi, shundan so'ng uni orqaga qaratib kubik yechiladi.",
      ),
    },
    challenge: {
      instruction: t("Yakuniy sinov: Oxirgi 3 ta qirrani joyiga qo'yib kubikni to'liq yeching!"),
      setupMoves: ['R2', 'U', 'R', 'U', "R'", "U'", "R'", "U'", "R'", 'U', "R'"],
      checkType: 'solved',
    },
  },
];
export { LESSONS };
