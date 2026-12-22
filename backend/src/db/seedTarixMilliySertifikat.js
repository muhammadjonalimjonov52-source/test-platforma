import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase, getDb, runInTransaction } from './database.js';
import { PART1_QADIMGI } from './tarixBank/part1_qadimgi.js';
import { PART2_ORTA_ASRLAR_UZB } from './tarixBank/part2_orta_asrlar_uzb.js';
import { PART3_ORTA_ASRLAR_JAHON } from './tarixBank/part3_orta_asrlar_jahon.js';
import { PART4_YANGI_DAVR_19_20 } from './tarixBank/part4_yangi_davr_19_20.js';
import { PART5_ENG_YANGI_DAVR } from './tarixBank/part5_eng_yangi_davr.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..', '..');

const TEST_META = {
  title: 'Tarix — Milliy Sertifikat (400 talik baza)',
  description:
    'Tarix fanidan to‘liq 400 talik test bazasi: 1–55-savollar (namunaviy Milliy sertifikat PDF) hamda 56–400-savollar (Qadimgi dunyodan hozirgi kungacha O‘zbekiston va Jahon tarixi). Testdan oldin 20 / 25 / 30 / Barchasi rejimini tanlab random yechish mumkin.',
  category: 'Tarix — Milliy sertifikat',
  time_limit_minutes: 180,
  pass_percentage: 60,
  is_published: 1,
  source_type: 'pdf'
};

function opts(items, correctLabel) {
  const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
  return items.map((text, idx) => ({
    label: labels[idx],
    option_text: text,
    is_correct: labels[idx] === correctLabel
  }));
}

const QUESTIONS = [
  // 1
  {
    question_text:
      '1. Buyuk Ipak yo‘lining ochilishi qaysi tarixiy jarayon ortida yuz bergan?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation:
      'Xitoy imperatori U Di xunn qabilalarining shimoliy tumanlarga hujumlariga qarshi ittifoqchi izlab Chjan Szyanni G‘arbga (O‘rta Osiyoga) elchi qilib yuborgan va shu tariqa Buyuk Ipak yo‘liga asos solingan.',
    options: opts(
      [
        'yuechji qabilalari tomonidan Yunon-Baqtriya davlatining bosib olinishi',
        'xitoyliklarning boshqa mamlakatlarga ko‘proq ipak sotishga intilishlari',
        'xunn qabilalarining Xitoyning shimoliy tumanlarini talon-taroj qilishlari',
        'Xitoyda dunyo bozorida xaridorgir bo‘lgan qog‘ozning kashf etilishi'
      ],
      'C'
    )
  },
  // 2
  {
    question_text:
      '2. Puni urushining Rim davlati uchun muhim ahamiyatga ega bo‘lgan jihatini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      'Karfagen ustidan qozonilgan g‘alaba (Puni urushlari natijasida) Rimning O‘rtayer dengizidagi so‘nggi yirik raqibini yo‘q qilib, mintaqada mutlaq hukmronlikka chiqishini ta’minladi.',
    options: opts(
      [
        'Rim davlatining Karfagenga qarshi urushda mag‘lub bo‘lishi',
        'Rim O‘rtayer dengizida hukmronlik qilish yo‘lidagi o‘zining so‘nggi dushmanini mag‘lub etishi',
        'Rim-Finikiya madaniy va savdo almashinuvining boshlanishi',
        'Gannibalning fillar bilan Alp tog‘idan oshib o‘tishi va Rim hududiga bostirib kirishi'
      ],
      'B'
    )
  },
  // 3
  {
    question_text:
      '3. X asrda Germaniya qirolligida hukmronlik qilgan sulolani aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation:
      'X asrda (919–1024-yillar) Germaniya qirolligida Saksoniyaliklar sulolasi (Genrix I, Otton I va boshqalar) hukmronlik qilgan.',
    options: opts(
      ['Gabsburglar', 'Shtaufenlar', 'Frankoniyaliklar', 'Saksoniyaliklar'],
      'D'
    )
  },
  // 4
  {
    question_text: [
      '4. Quyidagi tarixiy voqealar (ma’lumotlar) to‘g‘ri xronologik ketma-ketlikda ko‘rsatilgan javobni toping.',
      '1) Turkiya (Usmonli davlati) da qabul qilingan konstitutsiyaga ko‘ra, mamlakatda ikki palatali parlament joriy etildi;',
      '2) Fransiya-Prussiya urushi boshlandi;',
      '3) Vena Kongressi bo‘lib o‘tdi;',
      '4) Sudanda mustaqil mahdiylar davlati tuzildi;',
      '5) Ingliz-bur urushi boshlandi;',
      '6) Braziliyada monarxiya quladi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 3.2,
    explanation:
      'To‘g‘ri xronologiya: 3) Vena kongressi (1814–1815) → 2) Fransiya-Prussiya urushi (1870) → 1) Usmonli konstitutsiyasi (1876) → 4) Sudanda mahdiylar davlati (1885) → 6) Braziliyada monarxiya qulashi (1889) → 5) Ingliz-bur urushi (1899).',
    options: opts(
      ['5, 6, 1, 4, 3, 2', '6, 2, 1, 4, 5, 3', '3, 2, 1, 4, 6, 5', '3, 4, 6, 1, 5, 2'],
      'C'
    )
  },
  // 5
  {
    question_text: [
      '5. Quyida berilgan atamalar va ularning izohi to‘g‘ri moslashtirilgan javobni toping.',
      '',
      'Atamalar:',
      'I — Liberalizm',
      'II — Patsifizm',
      'III — Xartiya',
      'IV — Izolatsionizm',
      '',
      'Izohlar:',
      'a) parlamentarizm, demokratik erkinliklar va xususiy tadbirkorlik tarafdorlarini birlashtirgan ijtimoiy-siyosiy oqim',
      'b) majburiy kuchga ega bo‘lmagan xalqaro aktning umumiy qoidalari va maqsadlarini ifodalaydigan hujjat',
      'c) davlatlar o‘rtasida olib borilayotgan urushga qo‘shilmaslik imkonini ta’minlovchi huquqiy maqom',
      'd) biron-bir davlatning xalqaro muammolarni hal qilishda ishtirok etishdan bosh tortish siyosati',
      'e) zo‘ravonlikni bartaraf etish uchun unga qarshi kurash mafkurasi',
      'f) urushayotgan tomonlardan birining urush harakatlarini, qurolli qarshilik ko‘rsatishni davom ettirishdan voz kechishi'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 3.2,
    explanation:
      'Liberalizm — a, Patsifizm — e (zo‘ravonlik va urushga qarshi mafkura), Xartiya — b, Izolatsionizm — d.',
    options: opts(
      [
        'I-c, II-e, III-f, IV-d',
        'I-a, II-f, III-b, IV-c',
        'I-c, II-f, III-b, IV-c',
        'I-a, II-e, III-b, IV-d'
      ],
      'D'
    )
  },
  // 6
  {
    question_text: [
      '6. Quyida berilgan atamalar va ularning izohi to‘g‘ri moslashtirilgan javobni toping.',
      '',
      'Atamalar:',
      'I — Delimitatsiya',
      'II — Proteksionizm',
      'III — Dotatsiya',
      'IV — Integratsiya',
      '',
      'Izohlar:',
      'a) davlat chegaralarini tuzilgan shartnomaga muvofiq tavsiflash va xaritalashtirish asosida belgilash',
      'b) qarorlar qabul qilish bo‘yicha vakolat va majburiyatlarni markazdan boshqa tashkilotlarga o‘tkazish',
      'c) ma’lum xarajatlarni qoplash uchun iqtisodiyotning bir subyekti tomonidan ikkinchisiga qaytarib bermaslik sharti bilan pul mablag‘i berilishi',
      'd) ichki bozorni ma’lum cheklovlar orqali chet el raqobatidan himoya qilishga qaratilgan siyosat',
      'e) suveren davlatlar o‘rtasida tovarlar, xizmatlar, moliya, investitsiya, ishchi kuchi erkin harakatlanadigan iqtisodiy kenglikni tashkil qilish maqsadida birlashish jarayoni',
      'f) Milliy valutaning amaldagi kurs bo‘yicha boshqa xorijiy valutalarga erkin va cheklanmagan miqdorda almashtirilishi'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 3.2,
    explanation:
      'Delimitatsiya — a, Proteksionizm — d, Dotatsiya — c, Integratsiya — e.',
    options: opts(
      [
        'I-a, II-b, III-f, IV-c',
        'I-a, II-c, III-d, IV-e',
        'I-b, II-d, III-f, IV-c',
        'I-a, II-d, III-c, IV-e'
      ],
      'D'
    )
  },
  // 7
  {
    question_text: [
      '7. Tarixiy shaxsni aniqlang.',
      'XX asrning birinchi choragida Farg‘ona vodiysida sovet hokimiyatiga qarshi harakat rahbarlaridan biri edi. Uning qo‘shini 1919-yil Jalolobod va O‘sh shaharlarini egallab, Eski Marg‘ilon shahrini sovet qo‘shinlaridan ozod qildi. U boshchiligidagi qo‘shinning 1919-yilgi hujumlari Farg‘ona vodiysini larzaga keltirdi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      '1919-yilda O‘sh, Jalolobod va Eski Marg‘ilon shaharlarini egallagan Farg‘ona vodiysidagi istiqlolchilik harakati qo‘rboshisi — Madaminbek.',
    options: opts(
      ['Fayzulla Xo‘jayev', 'Dukchi eshon', 'Madaminbek', 'Mustafo Cho‘qay'],
      'C'
    )
  },
  // 8
  {
    question_text: [
      '8. Tarixiy shaxsni aniqlang.',
      'U 1922-yilda hukumat boshlig‘i etib tayinlandi. Dastlab mavjud siyosiy partiyalar va kasaba uyushmalari faoliyatini taqiqlamadi. 1938-yil irqiy qonunlar chiqardi, 1939-yil boshida esa Deputatlar palatasini tarqatib yuborib, uning o‘rniga Katta fashistik kengash tuzdi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      'Italiya fashistlari yetakchisi Benito Mussolini 1922-yilda bosh vazir bo‘lgan, 1938-yilda irqiy qonunlar qabul qilgan va Katta fashistik kengash tuzgan.',
    options: opts(
      ['Benito Mussolini', 'Nevill Chemberlen', 'Eduard Daladye', 'Adolf Gitler'],
      'A'
    )
  },
  // 9
  {
    question_text: [
      '9. Tarixiy davlatni aniqlang.',
      'Ushbu davlatda Burjua inqilobi XVIII asrning so‘nggi choragida boshlandi. Bu inqilob butun dunyo tarixi uchun ham ma’lum ma’noda burilish nuqtasi bo‘ldi. U olg‘a surgan "Ozodlik, Tenglik, Birodarlik!" g‘oyalari butun dunyo xalqlarining keyingi rivojiga arzigulik ta’sir ko‘rsatdi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      '1789-yilda boshlangan Buyuk fransuz burjua inqilobi "Ozodlik, Tenglik, Birodarlik!" shiorini ilgari surgan.',
    options: opts(['Germaniya', 'AQSh', 'Buyuk Britaniya', 'Fransiya'], 'D')
  },
  // 10
  {
    question_text: [
      '10. Quyida berilgan ma’lumotlar qaysi tarixiy davlat haqida ekanligini aniqlang.',
      'Ushbu davlat IV asrning 70-yillaridan V asrning ikkinchi yarmigacha O‘rta Osiyoda hukmronlik qilgan. Bu davlatga turkiy qabilalardan biri asos solgan bo‘lib, davlatning markazi Zarafshon vohasida bo‘lgan. Dastlab Zarafshon vohasini egallab, Janubga harakat qilgan va ancha zaiflashib qolgan Kushon podsholigi o‘rnini egallagan. Bu davlat 120 yildan oshiqroq faoliyat yuritgan.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      'IV asrning 70-yillaridan V asr ikkinchi yarmigacha (120 yildan ortiq) hukmronlik qilgan va markazi Zarafshon vohasi bo‘lgan davlat — Xioniylar davlati.',
    options: opts(
      ['Tohiriylar davlati', 'Somoniylar davlati', 'Xioniylar davlati', 'Eftallar davlati'],
      'C'
    )
  },
  // 11
  {
    question_text: [
      '11. Ma’lumki, Qo‘qon xoni Umarxon davrida Buxoro amiri Haydar Usmonli davlati sultoni Mahmud II ga Xiva va Qo‘qon xonliklari ustidan arz qilib xat jo‘natgan. Amir Haydar o‘z xatida ma’lum bir hududlar avvaldan Buxoroga bo‘ysunib kelganligini, Qo‘qon va Xiva xonlari esa Buxoro amirligining oliy hokimiyatini tan olmayotganligini qayd etgan.',
      'Quyida keltirilganlardan ushbu xatda qayd etilgan hududlarni aniqlang.',
      '1) Movarounnahr; 2) Sharqiy Turkiston; 3) Qo‘qon; 4) Dashti Qipchoq; 5) Xorazm; 6) Marv; 7) Hirot; 8) Balx; 9) Ko‘lob; 10) Badaxshon.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 3.2,
    explanation:
      'Amir Haydar maktubida Buxoroga azaldan bo‘ysungan hududlar sifatida Movarounnahr (1), Qo‘qon (3), Dashti Qipchoq (4), Marv (6), Balx (8), Ko‘lob (9) va Badaxshon (10) qayd etilgan.',
    options: opts(
      [
        '1, 4, 5, 6, 7, 9, 10',
        '1, 3, 4, 6, 8, 9, 10',
        '2, 3, 4, 5, 6, 7, 8',
        '2, 3, 5, 7, 8, 9, 10'
      ],
      'B'
    )
  },
  // 12
  {
    question_text:
      '12. Quyida berilgan ma’lumotlardan qaysi biri XIX asr O‘rta Osiyo davlatlari tarixi uchun xos?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation:
      '1868-yilgi shartnomaga ko‘ra Buxoro amirligi Rossiya imperiyasining protektoratiga (qaram davlatiga) aylantirilgan. Qolgan voqealar XV–XVIII asrlarga tegishli.',
    options: opts(
      [
        'Xorazmning Muhammad Shayboniyxon tomonidan bosib olinishi',
        'Buxoro amirligining chor Rossiyasi tomonidan protektoratga aylantirilishi',
        'Buxoro xonligining Eron shohi Nodirshoh tomonidan bosib olinishi',
        'Abulxayrxon tomonidan "O‘zbek ulusi" davlatiga asos solinishi'
      ],
      'B'
    )
  },
  // 13
  {
    question_text: [
      '13. 1924-yil 31-oktabrda Fayzullo Xo‘jayev raisligida tashkil etilgan O‘zbekiston SSR Muvaqqat inqilobiy komiteti (Markaziy revkom) tarkibiga kiritilgan shaxslarni aniqlang.',
      '1) Rustam Islomov; 2) Usmonxo‘ja Po‘latxo‘jayev; 3) Abdulla Rahimboyev; 4) Is’hoqxo‘ja Xo‘jayev; 5) Sulton Qori; 6) Rafiq Nishonov; 7) Vladimir Ivanov; 8) A.N.Kuropatkin.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 3.2,
    explanation:
      'Markaziy revkom tarkibiga Rustam Islomov (1), Abdulla Rahimboyev (3), Sulton Qori (5) va Vladimir Ivanov (7) kiritilgan.',
    options: opts(
      ['2, 3, 5, 8', '1, 3, 5, 7', '1, 4, 6, 8', '2, 4, 6, 7'],
      'B'
    )
  },
  // 14
  {
    question_text:
      '14. 1992-yilning 8-dekabrigacha mustaqil O‘zbekiston Respublikasining vaqtinchalik konstitutsiyasi vazifasini bajargan hujjatni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation:
      '1991-yil 31-avgustda qabul qilingan "O‘zbekiston Respublikasining Davlat mustaqilligi asoslari to‘g‘risida"gi qonunga konstitutsiyaviy maqom berilib, 1992-yil 8-dekabrgacha muvaqqat konstitutsiya vazifasini bajargan.',
    options: opts(
      [
        'O‘zbekiston Respublikasining Davlat mustaqilligi to‘g‘risidagi Oliy Kengash Bayonoti',
        'O‘zbekiston SSR Konstitutsiyasiga o‘zgartirish va qo‘shimchalar kiritish to‘g‘risidagi qonun',
        'O‘zbekiston Respublikasining Davlat mustaqilligi asoslari to‘g‘risidagi qonun',
        'O‘zbekiston SSRning Mustaqillik Deklaratsiyasi'
      ],
      'C'
    )
  },
  // 15
  {
    question_text: [
      '15. Mustaqil O‘zbekiston tarixi bilan bog‘liq to‘g‘ri berilgan ma’lumotlarni aniqlang.',
      '1) Viloyat hokimlari va Toshkent shahar hokimi O‘zbekiston Prezidentining shu joylardagi vakili hisoblanadi;',
      '2) 2000-yildan boshlab mamlakatimiz tarixida ilk bor O‘zbekiston Respublikasi Oliy Majlisi ikki palatadan — Qonunchilik palatasi (quyi palata) va Senatdan (yuqori palata) iborat tarzda ish boshladi;',
      '3) Vazirlar Mahkamasi O‘zbekiston Respublikasining hukumati hisoblanib, Oliy Majlisning qonunlari, O‘zbekiston Respublikasi Prezidentining farmonlari, qarorlari va farmoyishlari bajarilishida rahbarlikni ta’minlovchi O‘zbekiston Respublikasining ijro etuvchi hokimiyat organidir;',
      '4) 1995–2004-yillarda Oliy Kengash nomi bilan atalgan 150 deputatdan iborat bir palatali parlament shakllantirildi;',
      '5) O‘zbekiston Respublikasi Konstitutsiyasining XXI bobi "Mahalliy davlat hokimiyat asoslari" deb nomlanib, unda mahalliy davlat hokimiyati organlarining tizimi, vazifalari, tuzilish tartibi mustahkamlangan;',
      '6) O‘zbekiston Respublikasi Konstitutsiyasining 106-moddasiga ko‘ra, O‘zbekiston Respublikasida sud hokimiyati qonun chiqaruvchi va ijro etuvchi hokimiyatlarga bo‘ysungan holda ish yuritadi;',
      '7) O‘zbekiston Xalq demokratik partiyasi tashkil etilgandan hozirgi kunga qadar Prezident saylovlarida hamda parlament saylovlarida ishtirok etib, parlamentda o‘z fraksiyasini tashkil etishga erishgan.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      '1, 3, 5, 7-bandlar to‘g‘ri. Xatolar: 2) ikki palatali parlament 2005-yildan (2000-yil emas) ish boshlagan; 4) 1995–2004-yillardagi parlament 250 deputatli Oliy Majlis bo‘lgan; 6) sud hokimiyati boshqa hokimiyatlardan mustaqildir.',
    options: opts(
      ['1, 3, 5, 7', '2, 3, 5, 6', '2, 4, 5, 7', '1, 4, 6, 7'],
      'A'
    )
  },
  // 16
  {
    question_text: [
      '16. Quyidagi tarixiy voqealar (ma’lumotlar) to‘g‘ri xronologik ketma-ketlikda ko‘rsatilgan javobni toping.',
      '1) Movarounnahrda Shayboniylar sulolasi hokimiyat tepasiga keldi;',
      '2) G‘aznaviylar davlati Sharqning eng qudratli davlatlaridan biriga aylandi;',
      '3) Buxoro amirligiga asos solindi;',
      '4) Qutayba ibn Muslim boshliq arab qo‘shinlari Movarounnahrga harbiy yurishini boshladi;',
      '5) Safforiylar davlatiga asos solindi;',
      '6) Tohiriylar davlatiga asos solindi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      '4) Qutayba yurishlari (VIII asr boshi, 705-yil) → 6) Tohiriylar (821) → 5) Safforiylar (873) → 2) G‘aznaviylar qudrati (X–XI asrlar) → 1) Shayboniylar (1500) → 3) Buxoro amirligi (1756).',
    options: opts(
      ['2, 1, 3, 4, 6, 5', '4, 6, 5, 2, 1, 3', '5, 2, 1, 3, 4, 6', '1, 3, 4, 6, 5, 2'],
      'B'
    )
  },
  // 17 (with map SVG)
  {
    question_text: [
      '17. Xaritada yulduzcha ostida berilgan davlat (hudud) tarixiga oid ma’lumotlarni toping.',
      '',
      '1) 1811-yilda mustaqil deb e’lon qilindi;',
      '2) 1822-yilda mustaqil deb e’lon qilindi;',
      '3) mustaqil deb e’lon qilingunga qadar Ispaniya mustamlakasi bo‘lgan;',
      '4) mustaqil deb e’lon qilingunga qadar Portugaliya mustamlasi bo‘lgan;',
      '5) XIX asr oxirida Buyuk Markaziy Amerika Respublikasi tarkibiga kirdi;',
      '6) XIX asr oxiriga kelib mamlakatda monarxiya tuzumi quladi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '/uploads/questions/tarix-q17-xarita.svg',
    points: 2.2,
    explanation:
      'Xaritada yulduzcha bilan ko‘rsatilgan davlat — Braziliya. U 1822-yilda mustaqil deb e’lon qilingan (2), ilgari Portugaliya mustamlakasi bo‘lgan (4) va 1889-yilda monarxiya tuzumi qulagan (6).',
    options: opts(['1, 3, 5', '2, 4, 5', '2, 4, 6', '1, 3, 6'], 'C')
  },
  // 18
  {
    question_text: [
      '18. Tarixiy voqea va uning natijasi o‘zaro mos berilgan qatorlarni aniqlang.',
      '',
      '1. "Ems depeshasi" — Fransiya-Prussiya urushi boshlandi',
      '2. "Qrim urushi" — Turkiya ustidan amalda G‘arb davlatlarining "homiyligi"ni o‘rnatgan Parij tinchlik shartnomasi imzolandi',
      '3. Meksikada Dias diktaturasining o‘rnatilishi — mamlakat chet el davlatlarining yarimmustamlakasiga aylandi',
      '4. Ispaniyada fuqarolar urushi — mamlakatda general Primo de Rivera diktaturasi o‘rnatildi',
      '5. Boqi Muhammadning hokimiyatga kelishi — Buxoro xonligida Ashtarxoniylar sulolasi hukmronligi boshlandi',
      '6. Birinchi afyun urushi — Buyuk Britaniya Bengaliyani bosib oldi',
      '7. Yapon-Xitoy urushi (1894–1895) — Uzoq Sharqda Yaponiya gegemonligi uchun yo‘l ochildi'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      '1, 2, 3, 5, 7-qatorlar mos. Xatolar: 4) Primo de Rivera diktaturasi 1923-yilda (fuqarolar urushidan oldin) o‘rnatilgan; 6) Birinchi afyun urushi Xitoy bilan bo‘lib, Bengaliya bilan bog‘liq emas.',
    options: opts(
      ['1, 2, 3, 5, 7', '2, 3, 4, 5, 6', '2, 4, 5, 6, 7', '1, 3, 4, 6, 7'],
      'A'
    )
  },
  // 19
  {
    question_text: [
      '19. Jadvalda harflar bilan belgilangan kataklarga quyida berilgan ma’lumotlardan moslarini qo‘yib to‘g‘ri javobni toping.',
      '',
      'Jadval:',
      '• Asr: [a] | O‘zbekiston tarixi: Yettisuv o‘lkasida Qarluqlar davlatining tashkil topishi | Jahon tarixi: [b]',
      '• Asr: [c] | O‘zbekiston tarixi: [d] | Jahon tarixi: Angliyada «Qizil va oq gullar» urushi',
      '• Asr: X | O‘zbekiston tarixi: [e] | Jahon tarixi: [f]',
      '• Asr: [g] | O‘zbekiston tarixi: Anushteginiylar sulolasidan bo‘lgan xorazmshoh Takash hukmronligining boshlanishi | Jahon tarixi: [h]',
      '• Asr: [i] | O‘zbekiston tarixi: [j] | Jahon tarixi: Angliyaning Respublika deb e’lon qilinishi',
      '• Asr: XIX | O‘zbekiston tarixi: [k] | Jahon tarixi: [l]',
      '',
      'Ma’lumotlar:',
      '1) Xorazmda afrig‘iylar sulolasi hukmronligining barham topishi; 2) VIII asr; 3) Simonoseki sulhining imzolanishi; 4) XII asr; 5) Buyuk Karlning Ispaniyaga qarshi yurishining muvaffaqiyatsiz tugashi; 6) Abulg‘ozi Bahodirxonning Xiva xonligi taxtiga chiqishi; 7) XVIII asr; 8) Angliya qiroli Ioann hukmronligining boshlanishi; 9) XV asr; 10) Said Olimxonning Buxoro amirligi taxtini egallashi; 11) Angliya va Shotlandiya o‘rtasidagi uniya(ittifoq)ning parlament tomonidan qonuniylashtirilishi; 12) XVII asr; 13) Yettisuvgacha bo‘lgan yerlarning Xorazmshohlar davlati tasarrufiga o‘tishi; 14) Muhammad Aminxonning Xiva xonligi taxtiga chiqishi; 15) XVI asr; 16) Abu Said Mirzoning turkmanlarga qarshi jangda halok bo‘lishi; 17) Xitoyda Min sulolasi hukmronligining boshlanishi; 18) Chexiya davlatining tashkil topishi; 19) Angliya taxtida turgan oranyelar sulolasining oxirgi vakilining vafot etishi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 3.2,
    explanation:
      'VIII asr (a-2, b-5: Buyuk Karl 778); XV asr (c-9, d-16: Abu Said 1469); X asr (e-1: afrig‘iylar tugashi 995, f-18: Chexiya davlati X asr); XII asr (g-4, h-8: Ioann 1199); XVII asr (i-12, j-6: Abulg‘ozi 1643); XIX asr (k-14: Muhammad Aminxon 1845, l-3: Simonoseki sulhi 1895).',
    options: opts(
      [
        'a-2, b-1, c-15, d-16, e-5, f-19, g-4, h-3, i-12, j-6, k-6, l-11',
        'a-4, b-8, c-9, d-16, e-1, f-17, g-2, h-5, i-12, j-6, k-10, l-3',
        'a-4, b-18, c-7, d-6, e-13, f-5, g-2, h-8, i-15, j-16, k-14, l-11',
        'a-2, b-5, c-9, d-16, e-1, f-18, g-4, h-8, i-12, j-6, k-14, l-3'
      ],
      'D'
    )
  },
  // 20 (with Euler-Venn diagram SVG)
  {
    question_text: [
      '20. Quyida berilgan ma’lumotlarni tahlil qilib Eyler-Venn diagrammasiga mos keladigan javoblarni aniqlang.',
      '(I — Buyuk Britaniya, II — Fransiya, III — umumiy)',
      '',
      'a) Millatlar Ligasi nomidan Osiyo va Afrikadagi katta hududlarni boshqarishga mandat olgan;',
      'b) Entoni Bler hukumati davrida mamlakat Iroqqa qarshi koalitsiyada ishtirok etdi;',
      'c) Madagaskarni o‘z mustamlakasi deb e’lon qildi;',
      'd) "Monro doktrinasi" ga tayanib Samoa orollarini qo‘lga kiritdi;',
      'e) Panama kanali qurilishi huquqini AQShga berdi;',
      'f) Uchinchi Respublika Konstitutsiyasi qabul qilindi;',
      'g) Ikkinchi jahon urushi davrida AQSh bilan Atlantik xartiyani imzoladi;',
      'h) mamlakatda Milliy blok deb ataluvchi burjua partiyalaridan iborat guruh tuzildi;',
      'i) Misr ustidan o‘z protektoratini bekor qilib, uning to‘liq mustaqilligini tan oldi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '/uploads/questions/tarix-q20-venn.svg',
    points: 3.2,
    explanation:
      'Buyuk Britaniya (I): e (1901-yilgi shartnoma), g (Atlantik xartiya, 1941), i (Misr mustaqilligi, 1922). Fransiya (II): c (Madagaskar), f (Uchinchi Respublika, 1875), h (Milliy blok). Umumiy (III): a (Millatlar Ligasi mandatlari).',
    options: opts(
      [
        'I-d, f, h; II-b, c, i; III-g',
        'I-e, g, i; II-c, f, h; III-a',
        'I-b, e, i; II-c, f, g; III-a',
        'I-c, f, g; II-b, i, h; III-d'
      ],
      'B'
    )
  },
  // 21
  {
    question_text:
      '21. G‘arbiy Yevropada XIII–XV asrlarda Ispaniya, Italiya, Janubiy Fransiyani dengiz orqali Vizantiya hamda Osiyo mamlakatlari bilan bog‘lash uchun xizmat qilgan savdo yo‘lining nomini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation:
      'O‘rtayer dengizi orqali G‘arbiy Yevropani Vizantiya va Sharq (Osiyo) bilan bog‘lovchi savdo yo‘li — Levant yo‘li.',
    options: opts(['Shimoliy yo‘l', 'Shvabiya', 'Ganza', 'Levant'], 'D')
  },
  // 22
  {
    question_text: [
      '22. XIX asrning 70–80-yillarida Germaniya iqtisodiyoti gurkirab rivojlana boshladi. Quyida keltirilgan omillardan qaysilari Germaniyaning iqtisodiy taraqqiyotiga sabab BO‘LMAGAN?',
      '1) Germaniyaning birlashtirilganligi;',
      '2) Fransiyaning talanishi;',
      '3) Panama kanalining ochilishi;',
      '4) Porfirio Dias diktaturasining o‘rnatilishi;',
      '5) sanoatning tez sur’atlar bilan harbiylashtirilishi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      'Panama kanalining ochilishi (1914) va Meksikadagi Porfirio Dias diktaturasi Germaniya iqtisodiy taraqqiyotiga aloqador emas (3, 4).',
    options: opts(['1, 2', '3, 4', '2, 4', '3, 5'], 'B')
  },
  // 23
  {
    question_text: [
      '23. Quyida berilgan davlatlardan qaysilari 2002-yil Kopengagen (Daniya) da bo‘lib o‘tgan uchrashuvda Yevroittifoqqa qabul qilingan?',
      '1) Turkiya; 2) Kipr; 3) Belorus; 4) Malta; 5) Vengriya; 6) Ukraina.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      '2002-yilgi Kopengagen sammitida Kipr (2), Malta (4), Vengriya (5) va boshqa 7 ta davlatni 2004-yilda Yevropa Ittifoqiga qabul qilish haqida qaror qabul qilingan.',
    options: opts(['1, 3, 5', '1, 4, 6', '2, 4, 5', '2, 3, 6'], 'C')
  },
  // 24
  {
    question_text:
      '24. Buxoro xonligida davlat muassasalari, qo‘shin va xon xonadoni xarajatlarini qoplash uchun to‘lanadigan soliq qanday atalgan?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation:
      'Buxoro xonligida davlat muassasalari, qo‘shin va xon xonadoni xarajatlarini qoplash uchun olinadigan soliq "ixrojot" deb atalgan.',
    options: opts(['ixrojot', 'madadi lashkar', 'zobitona', 'zakot'], 'A')
  },
  // 25
  {
    question_text:
      '25. Buxoro amirligida mavjud bo‘lgan dorug‘ayi muzd qanday yig‘im bo‘lgan?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation:
      'Dorug‘ayi muzd — xirmonlarni xatga olgani uchun amaldor (dorug‘a)ga qo‘shimcha maosh sifatida yig‘iladigan mablag‘.',
    options: opts(
      [
        'xirmonlarni xatga olgani uchun amaldorga qo‘shimcha maosh uchun yig‘iladigan mablag‘',
        'bog‘lar va polizlardan olingan daromadlar uchun alohida yig‘iladigan mablag‘',
        'xon farmonlarini e’lon qiluvchi jarchi foydasiga yig‘iladigan mablag‘',
        'soliq haqidagi xabarni yetkazganlik uchun yig‘iladigan mablag‘'
      ],
      'A'
    )
  },
  // 26
  {
    question_text: [
      '26. Ikkinchi jahon urushi yillarida butun O‘zbekiston mehnatkashlarining kuchlari bilan barpo etilgan kanallarni aniqlang.',
      '1) Shimoliy Farg‘ona; 2) Kosonsoy; 3) So‘x-Shohimardon; 4) Uchqo‘rg‘on; 5) Rudasoy; 6) Xonbandi; 7) Yuqori Chirchiq.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      'Ikkinchi jahon urushi yillarida qurilgan yirik kanallar: Shimoliy Farg‘ona (1), So‘x-Shohimardon (3), Uchqo‘rg‘on (4) va Yuqori Chirchiq (7).',
    options: opts(
      ['2, 4, 5, 6', '2, 3, 4, 5', '1, 5, 6, 7', '1, 3, 4, 7'],
      'D'
    )
  },
  // 27
  {
    question_text: [
      '27. O‘zaro muvofiqlik saqlangan javobni toping.',
      'I. Qadimgi Misr; II. Qadimgi Yunoniston; III. Mesopotamiya; IV. Qadimgi Rim;',
      'a) Mars; b) Sina; c) Anubis; d) Demetra;',
      '1) marhumlar va mumiyolanganlar xudosi; 2) dehqonchilik va hosildorlik ilohasi; 3) Urush xudosi; 4) Oy xudosi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      'Qadimgi Misr — Anubis (marhumlar xudosi, I-c-1); Yunoniston — Demetra (dehqonchilik ilohasi, II-d-2); Mesopotamiya — Sina/Sin (Oy xudosi, III-b-4); Rim — Mars (urush xudosi, IV-a-3).',
    options: opts(
      [
        'I−c−1; II−d−2; III−b−4; IV−a−3',
        'I−d−1; II−a−3; III−b−4; IV−c−2',
        'I−c−2; II−d−1; III−a−3; IV−b−4',
        'I−a−4; II−d−2; III−c−1; IV−b−3'
      ],
      'A'
    )
  },
  // 28
  {
    question_text:
      '28. Muqaddas Rim imperiyasi imperatori Fridrix II tomonidan qaysi universitetga asos solingan?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation:
      'Fridrix II 1224-yilda Neapol universitetiga (dunyodagi ilk davlat universitetlaridan biriga) asos solgan.',
    options: opts(['Bolonya', 'Neapol', 'Sevilya', 'Parij'], 'B')
  },
  // 29
  {
    question_text:
      '29. Chingizxonning Movarounnahr istilosi, chingiziylar hukmronligining o‘rnatilishi, Dashti Qipchoqda Abulxayrxon davlatining tashkil etilishi, Shayboniyxonning harbiy yurishlari, uning o‘limidan so‘ng Movarounnahrda vujudga kelgan ahvol, Abdullaxon II ning mamlakatni siyosiy jihatdan birlashtirish yo‘lida olib borgan kurashi tarixiga bag‘ishlangan asar nomi va uning muallifini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation:
      'Abdullaxon II davri tarixiga bag‘ishlangan "Abdullanoma" ("Sharafnomayi shohiy") asarining muallifi — Hofiz Tanish al-Buxoriy.',
    options: opts(
      [
        '"Fathnomayi sultoniy", Mir Olim Buxoriy',
        '"Shayboniynoma", Kamoliddin Binoiy',
        '"Abdullanoma", Hofiz Tanish al-Buxoriy',
        '"Yilnomalar to‘plami", Muhammad Hakimxon'
      ],
      'C'
    )
  },
  // 30
  {
    question_text: [
      '30. Mualliflar va ularning asarlari to‘g‘ri moslashtirilgan javobni toping.',
      '',
      'Mualliflar:',
      '1. Muhammad Sharif Buxoriy',
      '2. Muhammad Husayni Buxoriy',
      '3. Muhammad Amin Buxoriy',
      '',
      'Asarlar:',
      'a) "Xoqonga foydali maslahatlar"',
      'b) "Shayboniynoma"',
      'c) "Fathnomayi sultoniy"',
      'd) "Qibla tomonini topish ma’rifati"',
      'e) "Yilnomalar to‘plami"',
      'f) "Ubaydullanoma"'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      'Muhammad Sharif Buxoriy — "Xoqonga foydali maslahatlar" (1-a); Muhammad Husayni Buxoriy — "Qibla tomonini topish ma’rifati" (2-d); Muhammad Amin Buxoriy — "Ubaydullanoma" (3-f).',
    options: opts(
      [
        '1-a, 2-d, 3-f',
        '1-d, 2-f, 3-e',
        '1-a, 2-f, 3-c',
        '1-d, 2-b, 3-f'
      ],
      'A'
    )
  },
  // 31
  {
    question_text: [
      '31. Chizmada nomi keltirilgan shaxslar va ularga tegishli ma’lumotlar to‘g‘ri moslashtirilgan javobni toping.',
      '',
      'Shaxslar:',
      '1. V. Grinyar',
      '2. P. Griss',
      '3. S. Arrenius',
      '',
      'Ma’lumotlar:',
      'a) gidratlanish reaksiyasini kashf etdi',
      'b) xilma-xil organik moddalarni sintez qilish usulini kashf etdi',
      'c) yorug‘likning elektromagnit nazariyasini isbotladi',
      'd) diazotlash reaksiyasini kashf etdi',
      'e) metallurgiyada avtomatlashtirishni yaratdi',
      'f) elektrolitik dissotsiatsiya nazariyasini yaratdi'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      'V. Grinyar — organik moddalar sintezi (1-b); P. Griss — diazotlash reaksiyasi (2-d); S. Arrenius — elektrolitik dissotsiatsiya nazariyasi (3-f).',
    options: opts(
      [
        '1-b, 2-d, 3-f',
        '1-a, 2-d, 3-f',
        '1-b, 2-e, 3-c',
        '1-a, 2-e, 3-c'
      ],
      'A'
    )
  },
  // 32
  {
    question_text:
      '32. 1928-yilda ixtirochilar Boris Grabovskiy va Ivan Belyanskiylar tarixda ilk bor harakatlanuvchi tasvirni elektron-nur trubkasi yordamida masofaga uzatishni qaysi shaharda amalga oshirganlar?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation:
      'Boris Grabovskiy va Ivan Belyanskiy 1928-yilda dunyoda ilk bor elektron-nur trubkasi yordamida harakatlanuvchi tasvirni Toshkent shahrida masofaga uzatgan.',
    options: opts(['Parijda', 'Nyu-Yorkda', 'Moskvada', 'Toshkentda'], 'D')
  },
  // 33–35 (matching block A–F)
  {
    question_text:
      '33. (33–35-topshiriqlar bloki) Berilgan voqealardan qaysi biri eng avval sodir bo‘lgan?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      'Fransiya tomonidan Tunisning bosib olinishi 1881-yilda sodir bo‘lgan — bu berilgan barcha voqealar ichida eng avvalgisidir.',
    options: opts(
      [
        'Prezident Taft tomonidan "dollar diplomatiyasi" e’lon qilindi.',
        'Myunxen kelishuvi imzolandi.',
        'Fransiya tomonidan Tunis bosib olindi.',
        '"Sayudis" tashkiloti tuzildi.',
        'Germaniya bilan Versal tinchlik bitimi imzolandi.',
        'Harbiy to‘ntarishdan keyin Parvez Musharraf hokimiyat tepasiga keldi.'
      ],
      'C'
    )
  },
  {
    question_text:
      '34. (33–35-topshiriqlar bloki) Qaysi voqea natijasida Sudet viloyati Germaniyaga berildi?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      '1938-yil sentabrdagi Myunxen kelishuvi natijasida Chexoslovakiyaning Sudet viloyati Germaniyaga berilgan.',
    options: opts(
      [
        'Prezident Taft tomonidan "dollar diplomatiyasi" e’lon qilindi.',
        'Myunxen kelishuvi imzolandi.',
        'Fransiya tomonidan Tunis bosib olindi.',
        '"Sayudis" tashkiloti tuzildi.',
        'Germaniya bilan Versal tinchlik bitimi imzolandi.',
        'Harbiy to‘ntarishdan keyin Parvez Musharraf hokimiyat tepasiga keldi.'
      ],
      'B'
    )
  },
  {
    question_text:
      '35. (33–35-topshiriqlar bloki) Boltiqbo‘yi davlatlaridan biri tarixida yuz bergan voqeani aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation:
      '"Sayudis" milliy-demokratik harakati 1988-yilda Litvada (Boltiqbo‘yi davlati) tuzilgan.',
    options: opts(
      [
        'Prezident Taft tomonidan "dollar diplomatiyasi" e’lon qilindi.',
        'Myunxen kelishuvi imzolandi.',
        'Fransiya tomonidan Tunis bosib olindi.',
        '"Sayudis" tashkiloti tuzildi.',
        'Germaniya bilan Versal tinchlik bitimi imzolandi.',
        'Harbiy to‘ntarishdan keyin Parvez Musharraf hokimiyat tepasiga keldi.'
      ],
      'D'
    )
  },
  // 36a, 36b
  {
    question_text:
      '36-a. Muqaddas Rim imperiyasi 962–1806-yillarda mavjud bo‘lgan.\nUshbu imperiya asoschisini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: '962-yilda Muqaddas Rim imperiyasiga Germaniya qiroli Otton I (Buyuk Otton) asos solgan.',
    options: opts(['Buyuk Karl', 'Otton I (Buyuk Otton)', 'Fridrix II', 'Genrix IV'], 'B')
  },
  {
    question_text:
      '36-b. Muqaddas Rim imperiyasi 962–1806-yillarda mavjud bo‘lgan.\nUshbu imperiyada eng uzoq muddat hukmronlik qilgan sulola nomini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: 'Gabsburglar sulolasi Muqaddas Rim imperiyasida eng uzoq (XV asrdan 1806-yilgacha) hukmronlik qilgan.',
    options: opts(['Shtaufenlar', 'Gabsburglar', 'Saksoniyaliklar', 'Frankoniyaliklar'], 'B')
  },
  // 37a, 37b
  {
    question_text:
      '37-a. XX asrning boshida Usmonli davlatiga qarshi urush boshlagan Bolqon ittifoqi tuzildi.\nBu urush tarixga qaysi nom bilan kirgan?',
    code_snippet: '',
    image_url: '',
    points: 1.5,
    explanation: '1912–1913-yillarda Bolqon ittifoqi davlatlarining Usmonli imperiyasiga qarshi urushi Birinchi Bolqon urushi deb ataladi.',
    options: opts(['Qrim urushi', 'Birinchi Bolqon urushi', 'Birinchi jahon urushi', 'Italiya-Turkiya urushi'], 'B')
  },
  {
    question_text:
      '37-b. XX asrning boshida Usmonli davlatiga qarshi urush boshlagan Bolqon ittifoqi tuzildi.\nUshbu urush natijasida 1912-yilning 28-noyabrida mustaqillikni qo‘lga kiritgan davlatni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation: '1912-yil 28-noyabrda Albaniya Usmonli imperiyasidan mustaqilligini e’lon qilgan.',
    options: opts(['Bolgariya', 'Serbiya', 'Albaniya', 'Chernogoriya'], 'C')
  },
  // 38a, 38b
  {
    question_text:
      '38-a. 1970-yillar oxiri — 1980-yillar boshlarida Lotin Amerikasi mamlakatlarida diktatorlik rejimlariga qarshi kurash faollashdi.\nQaysi davlatda bu kurash 1979-yilda inqilobga aylandi?',
    code_snippet: '',
    image_url: '',
    points: 1.5,
    explanation: '1979-yilda Nikaraguada Sandinistlar inqilobi g‘alaba qozonib, Somosa diktaturasi ag‘darilgan.',
    options: opts(['Chili', 'Argentina', 'Nikaragua', 'Braziliya'], 'C')
  },
  {
    question_text:
      '38-b. 1970-yillar oxiri — 1980-yillar boshlarida Lotin Amerikasi mamlakatlarida diktatorlik rejimlariga qarshi kurash faollashdi.\nUshbu kurashning natijasi o‘laroq 1980-yillarning oxirida Chilida kimning diktaturasi yakun topdi?',
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation: '1973–1990-yillarda Chilida hukmronlik qilgan general Augusto Pinochet diktaturasi 1980-yillar oxirida yakun topgan.',
    options: opts(['Anastasio Somosa', 'Augusto Pinochet', 'Fidel Kastro', 'Xuan Peron'], 'B')
  },
  // 39a, 39b
  {
    question_text:
      '39-a. XX–XXI asrlar chegarasida Fransiya barcha muhim ko‘rsatkichlar bo‘yicha dunyoning eng rivojlangan davlatlari qatoriga kirdi.\n2012-yil Fransiyada prezidentlik saylovlarida g‘olib chiqqan shaxsni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.5,
    explanation: '2012-yilgi Fransiya prezidentlik saylovlarida Fransua Olland Nikolya Sarkozini mag‘lub etib g‘olib chiqqan.',
    options: opts(['Nikolya Sarkozi', 'Jak Shirak', 'Fransua Olland', 'Emmanuel Makron'], 'C')
  },
  {
    question_text:
      '39-b. XX–XXI asrlar chegarasida Fransiya barcha muhim ko‘rsatkichlar bo‘yicha dunyoning eng rivojlangan davlatlari qatoriga kirdi.\n2012-yilgi saylovda g‘alaba qozongan shaxs qaysi partiya yetakchisi bo‘lgan?',
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation: 'Fransua Olland Fransiya Sotsialistik partiyasi yetakchisi bo‘lgan.',
    options: opts(
      [
        'Xalq harakati uchun ittifoq',
        'Fransiya Sotsialistik partiyasi',
        'Milliy front',
        'Respublikachilar partiyasi'
      ],
      'B'
    )
  },
  // 40a, 40b
  {
    question_text:
      '40-a. VIII asr o‘rtalarida Yettisuv o‘lkasida qarluqlar o‘z davlatiga asos soldi.\nQarluq qabilalarining boshqa turkiy qabilalar bilan yagona ittifoqqa birlashuvi natijasida X asrda vujudga kelgan davlat nomini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: 'Qarluq, chigil va yag‘mo qabilalarining birlashuvi natijasida X asrda Qoraxoniylar davlati tashkil topgan.',
    options: opts(['Somoniylar davlati', 'Qoraxoniylar davlati', 'Saljuqiylar davlati', 'Xorazmshohlar davlati'], 'B')
  },
  {
    question_text:
      '40-b. VIII asr o‘rtalarida Yettisuv o‘lkasida qarluqlar o‘z davlatiga asos soldi.\nXI asr boshlarida Qoraxoniylar davlati G‘aznaviylar bilan qaysi hudud uchun kurash olib borgan?',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: 'XI asr boshlarida Qoraxoniylar va G‘aznaviylar o‘rtasida Xuroson uchun (xususan 1006–1008-yillarda) qattiq kurash kechgan.',
    options: opts(['Xuroson', 'Xorazm', 'Dashti Qipchoq', 'Yettisuv'], 'A')
  },
  // 41a, 41b
  {
    question_text:
      '41-a. Arab adibi Johiz "Manoqib al-atrok" asarida: "Sosoniy-forslar barcha xalqlardan ... (a) sohasida, xitoyliklar — hunarmandchilikda, yunonlar — ilm-fanda, turklar — ... (b) sohasida ustundirlar", — deb yozadi.\n(a) nuqtalar o‘rniga mos keluvchi javobni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: 'Al-Johiz asarida sosoniy-forslar barcha xalqlardan "davlatni boshqarish" sohasida ustun ekani ta’kidlanadi.',
    options: opts(['savdo-sotiq', 'davlatni boshqarish', 'harbiy ish', 'dehqonchilik'], 'B')
  },
  {
    question_text:
      '41-b. Arab adibi Johiz "Manoqib al-atrok" asarida: "Sosoniy-forslar barcha xalqlardan ... (a) sohasida, xitoyliklar — hunarmandchilikda, yunonlar — ilm-fanda, turklar — ... (b) sohasida ustundirlar", — deb yozadi.\n(b) nuqtalar o‘rniga mos keluvchi javobni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: 'Al-Johiz turkiy xalqlar "harbiy ish" sohasida barcha xalqlardan ustun ekanini qayd etgan.',
    options: opts(['adabiyot', 'harbiy ish', 'me’morchilik', 'savdo-sotiq'], 'B')
  },
  // 42a, 42b
  {
    question_text:
      '42-a. 1512-yilda shayboniylar Movarounnahrni ikkinchi marta egalladi.\nQaysi shayboniy sulton mamlakat viloyatlarini qayta taqsimladi?',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: '1512-yilda Movarounnahr viloyatlarini shayboniy sultonlar o‘rtasida qayta taqsimlash Jonibek sulton boshchiligida/tavsiyasida amalga oshirilgan.',
    options: opts(['Abdullaxon II', 'Jonibek sulton', 'Ubaydullaxon', 'Suyunchxo‘jaxon'], 'B')
  },
  {
    question_text:
      '42-b. 1512-yilda shayboniylar Movarounnahrni ikkinchi marta egalladi.\nUshbu taqsimotda Ko‘chkunchixonga qaysi hudud meros mulk qilib berildi?',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: '1512-yilgi taqsimotga ko‘ra: Samarqand — Ko‘chkunchixonga, Buxoro — Ubaydullaxonga, Toshkent — Suyunchxo‘jaxonga, Miyonqol — Jonibek sultonga berilgan.',
    options: opts(['Buxoro', 'Toshkent', 'Samarqand', 'Miyonqol'], 'C')
  },
  // 43a, 43b
  {
    question_text:
      '43-a. 1873-yilning avgustida Xiva xoni K.P.Kaufman tomonidan taklif etilgan sulh shartnomasini imzolashga majbur bo‘ldi. Ushbu shartnoma Xiva xoni Rossiya imperiyasi tobeligiga o‘tganligini ko‘rsatardi.\nUshbu davrda Xiva xonligida hukmronlik qilgan xon nomini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: '1864–1910-yillarda Xiva xonligini boshqargan hukmdor — Muhammad Rahimxon II (Feruz).',
    options: opts(['Said Abdullaxon', 'Muhammad Aminxon', 'Muhammad Rahimxon II (Feruz)', 'Asfandiyorxon'], 'C')
  },
  {
    question_text:
      '43-b. 1873-yilning avgustida Xiva xoni K.P.Kaufman tomonidan taklif etilgan sulh shartnomasini imzolashga majbur bo‘ldi.\nXiva xoni va fon Kaufman tomonidan imzolangan ushbu shartnomaning nomini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: '1873-yil 12-avgustda imzolangan va Xiva xonligini Rossiya protektoratiga aylantirgan shartnoma — Gandimiyon shartnomasi.',
    options: opts(['Parij shartnomasi', 'Zirabuloq shartnomasi', 'Gandimiyon shartnomasi', 'Turkmanchoy shartnomasi'], 'C')
  },
  // 44a, 44b
  {
    question_text: [
      '44-a. Turkiston fronti qo‘mondoni M.Frunze so‘zlariga ko‘ra: "...Turkiston marvaridi bo‘lgan Farg‘ona ikki yildan ortiqroq vaqtdan beri qonli urush maydoni holatidadir... Bu yerdagi sovet hokimiyati ilk tuzilish davrida... yerli mehnatkash xalqning tub manfaatlari bilan hisoblashmadi... Harakat shu asosda vujudga keldi".',
      'Ushbu harakatning sovet davridagi rasmiy nomini aniqlang.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: 'Sovet davri tarixshunosligida Turkistondagi milliy-ozodlik (istiqlolchilik) harakati rasman "bosmachilik" harakati deb atalgan.',
    options: opts(['Jadidchilik harakati', '"Bosmachilik" harakati', 'Chertichilar harakati', 'G‘azavot qo‘zg‘oloni'], 'B')
  },
  {
    question_text:
      '44-b. Turkiston fronti qo‘mondoni M.Frunze tilga olgan Farg‘ona vodiysidagi istiqlolchilik ("bosmachilik") harakatining yetakchilaridan birini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: 'Farg‘ona vodiysidagi asosiy qo‘rboshilar — Madaminbek, Kichik Ergash, Katta Ergash, Shermuhammadbek va boshqalar.',
    options: opts(['Junaidxon', 'Madaminbek', 'Ibrohimbek', 'M.Frunze'], 'B')
  },
  // 45a, 45b
  {
    question_text:
      '45-a. XV asrda Movarounnahrda islohotlar, ichki va tashqi savdoni rivojlantirishga juda katta ahamiyat berilgan.\n1428-yilda fulusiy pullar islohotini amalga oshirgan hukmdor nomini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: '1428-yilda Movarounnahrda fulusiy (mis) pullar islohotini Mirzo Ulug‘bek amalga oshirgan.',
    options: opts(['Shohrux Mirzo', 'Mirzo Ulug‘bek', 'Amir Temur', 'Abu Said Mirzo'], 'B')
  },
  {
    question_text:
      '45-b. 1428-yildagi fulusiy pullar islohoti davrida Mirzo Ulug‘bek qaysi shaharda zarbxona tashkil etib, bir xil vazndagi salmoqdor fuluslarni zarb ettirgan?',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation: '1428-yilgi islohotda zarbxonalar Buxoro, Samarqand, Toshkent, Shohruxiya, Andijon, Qarshi va Termiz shaharlarida tashkil etilgan.',
    options: opts(['Buxoro', 'Hirot', 'Xiva', 'Isfahon'], 'A')
  }
];

// Combine 55 PDF items + 345 new items (56–400) = 400 total
const ALL_QUESTIONS = [
  ...QUESTIONS,
  ...PART1_QADIMGI,
  ...PART2_ORTA_ASRLAR_UZB,
  ...PART3_ORTA_ASRLAR_JAHON,
  ...PART4_YANGI_DAVR_19_20,
  ...PART5_ENG_YANGI_DAVR
];

// Validate question count, uniqueness & answers before writing
if (QUESTIONS.length !== 55) {
  throw new Error(`Expected 55 PDF questions, got ${QUESTIONS.length}`);
}
if (ALL_QUESTIONS.length !== 400) {
  throw new Error(`Expected 400 total questions, got ${ALL_QUESTIONS.length}`);
}
const pdfPoints = Math.round(QUESTIONS.reduce((sum, q) => sum + Number(q.points), 0) * 10) / 10;
if (pdfPoints !== 100) {
  throw new Error(`Expected PDF subset points = 100, got ${pdfPoints}`);
}

const seenTexts = new Set();
ALL_QUESTIONS.forEach((q, idx) => {
  const key = q.question_text.trim().toLowerCase();
  if (seenTexts.has(key)) {
    throw new Error(`Duplicate question detected at #${idx + 1}: ${q.question_text.slice(0, 60)}`);
  }
  seenTexts.add(key);
  if (!q.options || q.options.length < 4) {
    throw new Error(`Question #${idx + 1} has fewer than 4 options`);
  }
  if (q.options.some((o) => !String(o.option_text || '').trim())) {
    throw new Error(`Question #${idx + 1} has an empty option`);
  }
  const correctCount = q.options.filter((o) => o.is_correct).length;
  if (correctCount !== 1) {
    throw new Error(`Question #${idx + 1} must have exactly 1 correct option, got ${correctCount}`);
  }
  if (!String(q.explanation || '').trim()) {
    throw new Error(`Question #${idx + 1} is missing an explanation`);
  }
});

const totalPoints = Math.round(ALL_QUESTIONS.reduce((sum, q) => sum + Number(q.points), 0) * 10) / 10;

function exportJsonBackup() {
  const jsonOutPath = path.join(backendRoot, 'data', 'tarix-milliy-sertifikat.json');
  fs.mkdirSync(path.dirname(jsonOutPath), { recursive: true });
  fs.writeFileSync(
    jsonOutPath,
    JSON.stringify(
      {
        ...TEST_META,
        is_published: true,
        questions: ALL_QUESTIONS
      },
      null,
      2
    ),
    'utf8'
  );
  return jsonOutPath;
}

function writeTarixQuestions(tx, testId) {
  const insertQ = tx.prepare(
    `INSERT INTO questions (test_id, order_index, question_text, code_snippet, image_url, explanation, points)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertOpt = tx.prepare(
    `INSERT INTO options (question_id, label, option_text, is_correct)
     VALUES (?, ?, ?, ?)`
  );

  ALL_QUESTIONS.forEach((q, idx) => {
    const qRes = insertQ.run(
      testId,
      idx,
      q.question_text,
      q.code_snippet || '',
      q.image_url || '',
      q.explanation || '',
      q.points
    );
    const qId = Number(qRes.lastInsertRowid);
    for (const opt of q.options) {
      insertOpt.run(qId, opt.label, opt.option_text, opt.is_correct ? 1 : 0);
    }
  });
}

export function ensureTarixMilliySertifikatSeeded(db) {
  const existing = db
    .prepare("SELECT id FROM tests WHERE title LIKE 'Tarix — Milliy Sertifikat%' LIMIT 1")
    .get();
  if (existing) {
    return existing.id;
  }

  const superadmin = db
    .prepare("SELECT id FROM users WHERE role = 'superadmin' ORDER BY id ASC LIMIT 1")
    .get();
  const creatorId = superadmin?.id ?? null;

  return runInTransaction((tx) => {
    const info = tx
      .prepare(
        `INSERT INTO tests
           (title, description, category, time_limit_minutes, pass_percentage, is_published, source_type, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        TEST_META.title,
        TEST_META.description,
        TEST_META.category,
        TEST_META.time_limit_minutes,
        TEST_META.pass_percentage,
        TEST_META.is_published,
        TEST_META.source_type,
        creatorId
      );
    const testId = Number(info.lastInsertRowid);
    writeTarixQuestions(tx, testId);
    return testId;
  });
}

export function upsertTarixMilliySertifikat(db) {
  const jsonOutPath = exportJsonBackup();

  const superadmin = db
    .prepare("SELECT id FROM users WHERE role = 'superadmin' ORDER BY id ASC LIMIT 1")
    .get();
  const creatorId = superadmin?.id ?? null;

  const resultTestId = runInTransaction((tx) => {
    const existing = tx
      .prepare("SELECT id FROM tests WHERE title LIKE 'Tarix — Milliy Sertifikat%' ORDER BY id ASC LIMIT 1")
      .get();

    let testId;
    if (existing) {
      testId = existing.id;
      tx.prepare(
        `UPDATE tests
         SET title = ?, description = ?, category = ?, time_limit_minutes = ?, pass_percentage = ?,
             is_published = ?, source_type = ?, updated_at = datetime('now')
         WHERE id = ?`
      ).run(
        TEST_META.title,
        TEST_META.description,
        TEST_META.category,
        TEST_META.time_limit_minutes,
        TEST_META.pass_percentage,
        TEST_META.is_published,
        TEST_META.source_type,
        testId
      );
      tx.prepare('DELETE FROM questions WHERE test_id = ?').run(testId);
    } else {
      const info = tx
        .prepare(
          `INSERT INTO tests
             (title, description, category, time_limit_minutes, pass_percentage, is_published, source_type, created_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          TEST_META.title,
          TEST_META.description,
          TEST_META.category,
          TEST_META.time_limit_minutes,
          TEST_META.pass_percentage,
          TEST_META.is_published,
          TEST_META.source_type,
          creatorId
        );
      testId = Number(info.lastInsertRowid);
    }

    writeTarixQuestions(tx, testId);
    return testId;
  });

  return { testId: resultTestId, jsonOutPath };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  initDatabase();
  const db = getDb();
  const { testId, jsonOutPath } = upsertTarixMilliySertifikat(db);
  console.log(`Seeded test ID: ${testId}`);
  console.log(`Title: ${TEST_META.title}`);
  console.log(`Questions: ${ALL_QUESTIONS.length} (55 PDF + 345 expanded), Total points: ${totalPoints}`);
  console.log(`JSON exported: ${jsonOutPath}`);
}
