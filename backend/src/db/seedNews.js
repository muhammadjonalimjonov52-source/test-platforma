const SEED_NEWS = [
  {
    title: '11 ta yangi xorijiy til va huquqshunoslik fanidan Milliy sertifikat joriy etildi',
    category: 'Milliy sertifikat',
    image_url: '/news/news-01.svg',
    is_pinned: 1,
    days_ago: 0,
    summary:
      'Vazirlar Mahkamasining 411-son qaroriga muvofiq, xitoy, koreys, yapon, ispan, italyan tillari hamda huquqshunoslik fanidan ham Milliy sertifikat imtihonlari yo‘lga qo‘yildi.',
    content:
      'O‘zbekiston Respublikasi Vazirlar Mahkamasining 2026-yil 29-iyuldagi 411-son qarori bilan milliy sertifikatlashtirish tizimi sezilarli darajada kengaytirildi.\n\n2026-yil 1-sentabrdan boshlab xitoy, koreys, yapon, ispan, italyan, fors, dari, pushtu, urdu, hind va uyg‘ur tillari bo‘yicha ko‘p darajali milliy sertifikat imtihonlari o‘tkazilmoqda.\n\nShuningdek, 2026–2027 o‘quv yilidan e’tiboran huquqshunoslik fani bo‘yicha ham bilim darajasini baholovchi milliy sertifikat tizimi ishga tushirildi. Abituriyentlar tegishli darajadagi sertifikat yordamida OTMga kirishda maksimal yoki proporsional ball olish imkoniyatiga ega bo‘ladi.'
  },
  {
    title: 'Maktab va OTMlarda sun’iy intellekt asoslarini o‘qitish rasman boshlanmoqda',
    category: 'Texnologiya & AI',
    image_url: '/news/news-02.svg',
    is_pinned: 1,
    days_ago: 1,
    summary:
      '2027/2028-o‘quv yilidan maktablarda 1-sinfdan boshlab AI mavzulari, texnikum va OTMlarda esa kamida 8 soatlik maxsus AI modullari joriy etiladi.',
    content:
      'Ta’lim tizimini raqamlashtirish strategiyasi doirasida umumta’lim maktablari, texnikumlar va oliy ta’lim muassasalarida sun’iy intellekt (SI) asoslarini tizimli o‘qitish belgilandi.\n\nRejaga ko‘ra, 1–4-sinflarda kamida 4 soat, 5–11-sinflarda esa kamida 8 soat hajmda SI bo‘yicha amaliy mavzular «Informatika» fani dasturiga kiritiladi. OTM bakalavriat va magistratura yo‘nalishlarida ham kamida 8 soatlik maxsus modullar o‘qitiladi.\n\nBundan tashqari, 2027–2030-yillarda maktablarda 13 mingta zamonaviy kompyuter sinflarini tashkil etish va pedagoglar malakasini oshirish rejalashtirilgan.'
  },
  {
    title: 'Milliy sertifikat ballari va OTMga kirish imtiyozlari qanday hisoblanadi?',
    category: 'Oliy ta’lim',
    image_url: '/news/news-03.svg',
    is_pinned: 0,
    days_ago: 2,
    summary:
      'A+ va A daraja egalari mutaxassislik fanidan maksimal ball oladi, B+, B, C+ va C darajalarga esa foiziga mos proporsional ball beriladi.',
    content:
      'Oliy ta’lim muassasalariga kirish sinovlarida Milliy sertifikat natijalari abituriyentlarga katta ustunlik beradi.\n\nAgar abituriyent A+ yoki A darajadagi sertifikatga ega bo‘lsa, unga tegishli fandan maksimal ball avtomatik ravishda beriladi (1-fan uchun 93 ball, 2-fan uchun 63 ball).\n\nB+, B, C+ va C darajadagi sertifikat egalariga esa to‘plagan ball foiziga mos ravishda proporsional ball hisoblanadi. Majburiy blok fanlaridan (ona tili, matematika, tarix) yetarli sertifikati bor abituriyentlar mazkur fan testlaridan ozod etilib, maksimal ballga ega bo‘ladi.'
  },
  {
    title: '29 ta bakalavriat yo‘nalishi uchun chet tili sertifikati majburiy etib belgilandi',
    category: 'Oliy ta’lim',
    image_url: '/news/news-04.svg',
    is_pinned: 0,
    days_ago: 3,
    summary:
      'Fanlar majmuasida chet tili 1-fan bo‘lgan 29 ta yo‘nalishga kirishda milliy yoki xalqaro sertifikatsiz hujjat topshirib bo‘lmaydi.',
    content:
      'Qonunchilikka muvofiq, fanlar majmuasida xorijiy til birinchi fan sifatida belgilangan 29 ta bakalavriat ta’lim yo‘nalishiga kirishda belgilangan darajadagi milliy yoki xalqaro sertifikat majburiy talab qilib qo‘yildi.\n\nMazkur yo‘nalishlarda chet tilidan an’anaviy kirish test sinovlari o‘tkazilmaydi — tanlovda to‘g‘ridan-to‘g‘ri sertifikat ballari hisobga olinadi.\n\nShu sababli abituriyentlarga imtihon mavsumidan kamida 2–3 oy oldin sertifikat sinovlariga ro‘yxatdan o‘tib, tayyorgarlikni tizimli boshlash tavsiya etiladi.'
  },
  {
    title: 'O‘zbekiston OTMlarida zamonaviy sun’iy intellekt laboratoriyalari ochilmoqda',
    category: 'Ilm-fan',
    image_url: '/news/news-05.svg',
    is_pinned: 0,
    days_ago: 4,
    summary:
      'Yangi O‘zbekiston universitetida Seul milliy universiteti bilan hamkorlikda Sun’iy intellekt instituti tashkil etilib, hududiy laboratoriyalarga tayanch bo‘lmoqda.',
    content:
      'Mamlakatimizning yetakchi oliy ta’lim muassasalarida, jumladan Toshkent axborot texnologiyalari universiteti va hududiy universitetlarda zamonaviy sun’iy intellekt ilmiy laboratoriyalari faoliyatini boshladi.\n\nYangi O‘zbekiston universiteti huzurida Janubiy Koreyaning nufuzli Seul milliy universiteti bilan hamkorlikda barpo etilgan Sun’iy intellekt sanoati va tadqiqotlari instituti mamlakat bo‘ylab ochilayotgan laboratoriyalar uchun metodik va ilmiy tayanch markaz vazifasini bajarmoqda.\n\nBu loyihalar talabalar va yosh tadqiqotchilarga real ma’lumotlar bazalari hamda zamonaviy GPU serverlarida ishlash imkoniyatini yaratadi.'
  },
  {
    title: 'Milliy sertifikatga ega o‘qituvchilarga 50% gacha ustama va attestatsiya imtiyozlari',
    category: 'Ta’lim',
    image_url: '/news/news-06.svg',
    is_pinned: 0,
    days_ago: 5,
    summary:
      'Tegishli sertifikatga ega pedagoglar oylik ustamalar olishi va majburiy attestatsiyaning fan bilimi bosqichidan ozod etilishi mumkin.',
    content:
      'Milliy sertifikat tizimi nafaqat abituriyentlar, balki o‘qituvchilar uchun ham muhim moliyaviy va kasbiy imtiyozlarni taqdim etmoqda.\n\nInformatika va axborot texnologiyalari hamda xorijiy tillar va umumta’lim fanlaridan yuqori darajadagi milliy sertifikatga ega pedagoglarga oylik maoshlariga 20% dan 50% gacha ustamalar to‘lanadi.\n\nShuningdek, amaldagi tartibga ko‘ra, milliy yoki unga tenglashtirilgan xalqaro sertifikati mavjud pedagoglar attestatsiyaning fan bilimi bosqichidan ozod etilib, maksimal ballga ega bo‘ladi.'
  },
  {
    title: 'ai.gov.uz milliy portali va 2030-yilga mo‘ljallangan raqamli maqsadlar',
    category: 'Texnologiya & AI',
    image_url: '/news/news-07.svg',
    is_pinned: 0,
    days_ago: 6,
    summary:
      'O‘zbekiston 2030-yilga qadar SI mahsulotlari hajmini 1,5 milliard dollarga yetkazish va jahon reytingida Top-50 talikka kirishni maqsad qilgan.',
    content:
      'Sun’iy intellekt yo‘nalishidagi davlat dasturlari, startaplar va bepul o‘quv kurslarini birlashtiruvchi ai.gov.uz milliy portali ishga tushirildi.\n\nTasdiqlangan strategiyaga muvofiq, 2030-yilga qadar sun’iy intellektga asoslangan dasturiy mahsulotlar va xizmatlar hajmini 1,5 milliard AQSh dollariga yetkazish hamda «Government AI Readiness Index» reytingida kuchli 50 ta davlat qatoriga kirish ko‘zda tutilgan.\n\nMazkur maqsadlarga erishish uchun ilmiy-amaliy tadqiqotlarga mo‘ljallangan milliy Big Data bazalari ham bosqichma-bosqich shakllantirilmoqda.'
  },
  {
    title: 'Platforma yangiligi: «Taqdimot AI» studiyasi ishga tushdi!',
    category: 'Platforma',
    image_url: '/news/news-08.svg',
    is_pinned: 0,
    days_ago: 7,
    summary:
      'Endi talabalar 1 klikda 5–20 slaydli, 10 xil dizayn, grafik va rasmlar bilan boyitilgan taqdimotlarni yaratib, PDF va tahrirlanadigan PPTX da yuklab olishlari mumkin.',
    content:
      'Test Platforma tarkibiga oliy ta’lim talabalari uchun maxsus «Taqdimot AI» bo‘limi qo‘shildi.\n\nEndi fan nomi, mavzu, guruh va slaydlar sonini (5–20 ta) kiritish orqali real internet manbalari asosida tayyorlangan, KPI ko‘rsatkichlari, ustunli/doiraviy/dinamik grafiklar va taqqoslash jadvallariga ega zamonaviy taqdimotlarni soniyalarda yaratishingiz mumkin.\n\nHar safar yangi dizayn avtomatik tanlanadi. Tayyor slaydlarni o‘ng panelda bemalol tahrirlash, bitta slaydni AI bilan qayta yozish va PDF yoki Microsoft PowerPoint (.pptx) formatida yuklab olish imkoniyati mavjud.'
  },
  {
    title: 'Platforma yangiligi: «Qo‘l yozma AI» da formulalar va qo‘lda chizilgan chizmalar',
    category: 'Platforma',
    image_url: '/news/news-09.svg',
    is_pinned: 0,
    days_ago: 8,
    summary:
      'Atrabotka, Mustaqil ish, Amaliy ish va Esselarni 6 xil qo‘l yozuv uslubida, haqiqiy kasr/ildiz formulalari va grafiklar bilan PDF qilib yuklab oling.',
    content:
      'Talabalar qoldirilgan darslarni qayta topshirishi (atrabotka), mustaqil ish va amaliy ishlarni tayyorlashini yengillashtirish maqsadida «Qo‘l yozma AI» bo‘limi yangi bosqichga olib chiqildi.\n\nEndi 6 xil haqiqiy qo‘l yozuvi shriftidan birini tanlash, 1 betdan 30 betgacha hajm belgilash hamda PDF/DOCX/TXT fayllarni yuklab qo‘l yozma shaklga o‘girish mumkin.\n\nMatematika va aniq fanlar uchun kasr, ildiz, daraja, aylana ichidagi masala raqamlari va 8 turdagi qo‘lda chizilgan chizmalar (parabola grafigi, uchburchak, silindr, Venn diagrammasi va boshqalar) bevosita katakli daftarga chiziladi.'
  },
  {
    title: 'Yangi 65 balli QR kodli sertifikat va 2-ustunli PDF test yuklash tizimi',
    category: 'Platforma',
    image_url: '/news/news-10.svg',
    is_pinned: 0,
    days_ago: 9,
    summary:
      'Platformada test topshirib o‘tganlarga yangi BILIM MARKAZI logotipi, markaziy QR kod va 65 balli Milliy sertifikat shkalasi asosida sertifikat beriladi.',
    content:
      'Test Platformaning baholash va sertifikatlashtirish moduli to‘liq yangilandi.\n\nTestdan muvaffaqiyatli o‘tgan har bir ishtirokchi yangi «BILIM MARKAZI» gerbi, 65 balli Milliy sertifikat darajasi (A+, A, B+, B, C+, C) hamda markazda joylashgan skanerlanuvchi QR kodli sertifikatni PDF va PNG ko‘rinishida yuklab oladi.\n\nBundan tashqari, admin paneldagi 2-ustunli PDF parser va kod yuklash moduli takomillashtirilib, javobsiz yuklangan savollar uchun «AI bilan to‘g‘ri javoblarni belgilash» imkoniyati qo‘shildi.'
  }
];

export function ensureNewsSeeded(db) {
  const existingCount = Number(db.prepare('SELECT COUNT(*) AS count FROM news').get()?.count || 0);
  if (existingCount > 0) return;

  const admin = db
    .prepare("SELECT id FROM users WHERE role = 'superadmin' ORDER BY id ASC LIMIT 1")
    .get();
  const authorId = admin ? admin.id : null;

  const insert = db.prepare(
    `INSERT INTO news
       (title, summary, content, category, image_url, is_published, is_pinned, views, author_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, datetime('now', ?), datetime('now', ?))`
  );

  SEED_NEWS.forEach((n, idx) => {
    const offset = `-${n.days_ago} days`;
    const seedViews = 148 + (10 - idx) * 29;
    insert.run(
      n.title,
      n.summary,
      n.content,
      n.category,
      n.image_url,
      n.is_pinned,
      seedViews,
      authorId,
      offset,
      offset
    );
  });
}
