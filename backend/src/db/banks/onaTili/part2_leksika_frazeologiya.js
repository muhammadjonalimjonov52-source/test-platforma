import { makeQ } from './helpers.js';

export const PART2_LEKSIKA_FRAZEOLOGIYA = [
  makeQ(
    89,
    'Qaysi gapda «sovuq» so‘zi o‘z ma’nosida qo‘llangan?',
    [
      'Qishning ilk kunlaridanoq sovuq shamol esa boshladi.',
      'Uning sovuq nigohidan hamma bir zumga jim bo‘lib qoldi.',
      'Do‘stimdan kelgan sovuq xabar ko‘nglimni xira qildi.',
      'Mezbonlar mehmonni juda sovuq kutib oldilar.'
    ],
    0,
    1.1,
    '«Sovuq shamol» birikmasida «sovuq» so‘zi haroratning pastligini bildiruvchi o‘z ma’nosida qo‘llangan. Qolgan gaplarda salbiy ruhiy holatni bildiruvchi ko‘chma ma’noda.'
  ),
  makeQ(
    90,
    '«Oltin qo‘llar» birikmasida qanday ma’no ko‘chishi turi mavjud?',
    [
      'metafora',
      'metonimiya',
      'sinekdoxa',
      'vazifadoshlik'
    ],
    0,
    1.9,
    '«Oltin qo‘llar» — mohir, hunarmand qo‘llar qadr-qimmati jihatidan oltinga o‘xshatilgani uchun metafora asosidagi ko‘chma ma’nodir.'
  ),
  makeQ(
    91,
    '«Auditoriya qarsak chaldi» gapida qanday ma’no ko‘chishi turi qo‘llangan?',
    [
      'metonimiya',
      'metafora',
      'sinekdoxa',
      'kinoya'
    ],
    0,
    1.9,
    'Joy nomi («auditoriya») o‘sha joydagi odamlar (tinglovchilar) ma’nosida ishlatilgan — o‘zaro aloqadorlikka asoslangan bu ko‘chish metonimiyadir.'
  ),
  makeQ(
    92,
    'Qaysi gapda sinekdoxa usuli bilan ma’no ko‘chishi yuz bergan?',
    [
      'Ushbu mahallada yuzdan ortiq tutun yashaydi.',
      'Navoiyni sevib o‘qimaydigan o‘zbek yo‘q.',
      'Qora bulutlar osmonni qoplab oldi.',
      'Shahar ko‘chalari chiroqlar bilan bezatildi.'
    ],
    0,
    1.9,
    '«Tutun» so‘zi butun xonadon, oilani qism orqali ifodalagani uchun sinekdoxadir («Navoiyni o‘qish» — metonimiya).'
  ),
  makeQ(
    93,
    '«Qalam» (yozish quroli) so‘zining «shoirning qalami o‘tkir» gapidagi ko‘chma ma’nosi qaysi ko‘chish turiga kiradi?',
    [
      'metonimiya',
      'sinekdoxa',
      'vazifadoshlik',
      'metafora'
    ],
    0,
    1.9,
    'Qurol nomi («qalam») shu qurol bilan bajariladigan ijod, uslub, mahorat ma’nosida qo‘llanishi metonimiyadir.'
  ),
  makeQ(
    94,
    '«Qushning qanoti» va «samolyotning qanoti» birikmalarida qanday ma’no ko‘chishi mavjud?',
    [
      'vazifadoshlik',
      'metonimiya',
      'sinekdoxa',
      'kinoya'
    ],
    0,
    1.9,
    'Ikki xil narsa (qush va samolyot) bajaradigan vazifaning o‘xshashligi asosida «qanot» so‘zi ko‘chma ma’noga o‘tgan — bu vazifadoshlikdir.'
  ),
  makeQ(
    95,
    '«Uchta bosh qoramol» birikmasida qanday ma’no ko‘chishi kuzatiladi?',
    [
      'sinekdoxa',
      'metafora',
      'metonimiya',
      'mubolag‘a'
    ],
    0,
    1.1,
    'Tirik mavjudotni (butunni) uning bir a’zosi — «bosh» (qism) orqali atash sinekdoxadir.'
  ),
  makeQ(
    96,
    'Qaysi qatordagi barcha so‘zlar bir ma’noli (monosemantik) so‘zlardir?',
    [
      'fonema, morfema, kislorod',
      'ko‘z, bosh, og‘iz',
      'tuz, yo‘l, qosh',
      'ot, yuz, qo‘l'
    ],
    0,
    1.1,
    'Ilmiy atamalar («fonema», «morfema», «kislorod») odatda faqat bitta aniq ma’noni bildiruvchi bir ma’noli so‘zlardir.'
  ),
  makeQ(
    97,
    'Qaysi qatordagi so‘zlar o‘zaro sinonim (ma’nodosh) bo‘la OLMAYDI?',
    [
      'saxiylik — baxillik — ziqnalik',
      'go‘zal — chiroyli — sohibjamol',
      'jasur — botir — mard',
      'tez — chaqqon — ildam'
    ],
    0,
    1.1,
    '«Saxiylik» so‘zi «baxillik» va «ziqnalik» so‘zlariga ma’nodosh emas, balki zid ma’nolidir (antonim).'
  ),
  makeQ(
    98,
    '«Yuz, chehra, aft, bashara, turq» sinonimik qatorida dominant (asosiy) so‘z qaysi?',
    [
      'yuz',
      'chehra',
      'aft',
      'bashara'
    ],
    0,
    1.9,
    'Sinonimik qatorda uslubiy betaraf, eng keng qo‘llanadigan so‘z dominant hisoblanadi. «yuz» betaraf, «chehra» ko‘tarinki, «aft/bashara/turq» salbiy bo‘yoqli.'
  ),
  makeQ(
    99,
    'Qaysi qatordagi so‘zlar ko‘tarinki (poetik) uslubiy bo‘yoqqa ega sinonimdir?',
    [
      'osmon — samo — falak',
      'yuz — aft — turq',
      'ovqat — yemak — yegulik',
      'uxlamoq — mizg‘imoq — uydamoq'
    ],
    0,
    1.9,
    '«samo» va «falak» so‘zlari «osmon» so‘zining badiiy, ko‘tarinki ruhdagi sinonimlaridir.'
  ),
  makeQ(
    100,
    'Qaysi qatorda antonim juftlik TO‘G‘RI berilmagan?',
    [
      'baland — uzun',
      'shirin — achchiq',
      'yosh — qari',
      'yorug‘ — qorong‘i'
    ],
    0,
    1.1,
    '«baland» so‘zining antonimi «past» dir, «uzun» emas («uzun»ning antonimi «qisqa»).'
  ),
  makeQ(
    101,
    '«Yomon o‘rtoqdan yaxshi dushman afzal» maqolida qaysi so‘zlar antonim juftlik hosil qilgan?',
    [
      'yomon — yaxshi, o‘rtoq — dushman',
      'yomon — dushman, yaxshi — o‘rtoq',
      'afzal — yomon, yaxshi — o‘rtoq',
      'bu maqolda antonim yo‘q'
    ],
    0,
    1.9,
    'Maqolda ikkita antonim juftlik mavjud: «yomon — yaxshi» hamda «o‘rtoq — dushman».'
  ),
  makeQ(
    102,
    'Qaysi so‘zlar o‘zaro antonim bo‘la oladigan BIR so‘z turkumiga mansub?',
    [
      'sotmoq — olmoq',
      'tinch — urush',
      'kecha — kunduzgi',
      'go‘zallik — xunuk'
    ],
    0,
    1.9,
    'Haqiqiy antonimlar bir xil so‘z turkumiga mansub bo‘lishi shart. «sotmoq — olmoq» (ikkalasi fe’l); qolgan juftliklarda so‘z turkumlari har xil.'
  ),
  makeQ(
    103,
    'Qaysi qatordagi barcha so‘zlar o‘zbek tilida omonim (shakldosh) sifatida qo‘llanadi?',
    [
      'yoz, qosh, ot, bog‘',
      'maktab, daftar, chiroq, devor',
      'do‘stlik, sadoqat, vafo, mehr',
      'baland, keng, chuqur, uzun'
    ],
    0,
    1.1,
    '«yoz» (fasl / fe’l), «qosh» (a’zo / yon), «ot» (hayvon / ism / fe’l), «bog‘» (mevazor / ip) — barchasi omonim so‘zlardir.'
  ),
  makeQ(
    104,
    '«Tosh» (qattiq jism) va «tosh» (ko‘payib qirg‘oqdan chiqmoq) so‘zlari o‘zaro qanday munosabatda?',
    [
      'omonim (leksik-grammatik)',
      'sinonim',
      'paronim',
      'antonim'
    ],
    0,
    1.1,
    'Bir xil yozilib va talaffuz etilib, butunlay boshqa-boshqa ma’no va turkumni bildiruvchi bu so‘zlar omonimdir (ot va fe’l).'
  ),
  makeQ(
    105,
    '«Yuz» (son), «yuz» (a’zo), «yuz» (suzmoq ma’nosidagi fe’l) so‘zlari haqidagi to‘g‘ri fikrni aniqlang.',
    [
      'Bular turli so‘z turkumlariga mansub omonimlardir.',
      'Bular bir so‘zning ko‘chma ma’nolaridir.',
      'Bular o‘zaro paronim so‘zlardir.',
      'Bular o‘zaro sinonim so‘zlardir.'
    ],
    0,
    1.9,
    'Uchala «yuz» ham shaklan bir xil bo‘lsa-da, ma’no jihatidan aloqasiz va uch xil turkumga (son, ot, fe’l) mansub omonimlardir.'
  ),
  makeQ(
    106,
    '«Yoz» (fasl) va «yoz» (xat yozish) so‘zlari kabi shakldosh bo‘lib, faqat ma’lum grammatik shakldagina bir xil bo‘ladigan so‘zlar nima deyiladi?',
    [
      'omoforma',
      'omograf',
      'omofon',
      'paronim'
    ],
    0,
    1.9,
    'Barcha shakllarida emas, balki ayrim grammatik shakllaridagina (masalan, «yoz» — fasl, «yoz» — buyruq fe’li; «olma» — meva, «olma» — bo‘lishsiz buyruq fe’li) mos keladigan so‘zlar omoforma deyiladi.'
  ),
  makeQ(
    107,
    '«Atlas» (mato) va «atlas» (geografik xaritalar to‘plami) so‘zlari urg‘usi bilan farqlanadi. Bunday hodisa qanday ataladi?',
    [
      'omograf',
      'omofon',
      'sinonim',
      'antonim'
    ],
    0,
    1.9,
    'Yozilishi bir xil, ammo urg‘usi va talaffuzi turlicha bo‘lgan so‘zlar («átlas» — mato, «atlás» — xaritalar) omograf deyiladi.'
  ),
  makeQ(
    108,
    'Qaysi gapda paronim (talaffuzi yaqin, ma’nosi har xil) so‘zni qo‘llashda XATOLIKKA yo‘l qo‘yilgan?',
    [
      'Darsda o‘quvchilarning faol ishtiroki ustozni quvontirdi.',
      'Bu masala bo‘yicha dadamning maslahati juda afzal bo‘ldi.',
      'Tog‘ning eng baland cho‘qqisiga ko‘tarilishimiz abzal edi.',
      'Qishloqda qadimgi me’morchilik obidasi saqlanib qolgan.'
    ],
    2,
    1.9,
    '«abzal» — egar-jabduq, ot anjomi; «afzal» — yaxshiroq, ustunroq demakdir. Uchinchi gapda «afzal» o‘rniga «abzal» xato qo‘llangan.'
  ),
  makeQ(
    109,
    '«Asl» va «asil» paronimlari TO‘G‘RI qo‘llangan javobni aniqlang.',
    [
      'Hujjatning asl nusxasi arxivda saqlanadi; u asil inson ekan.',
      'Hujjatning asil nusxasi arxivda saqlanadi; u asl inson ekan.',
      'Har ikki gapda ham faqat «asil» so‘zi ishlatilishi shart.',
      'Bu ikki so‘z mutlaqo sinonimdir.'
    ],
    0,
    1.9,
    '«asl» — haqiqiy, dastlabki (asl nusxa); «asil» — olijanob, nasli toza, sof (asil inson, asil mato).'
  ),
  makeQ(
    110,
    'Qaysi gapda «shox» va «shoh» paronimlari TO‘G‘RI qo‘llangan?',
    [
      'Daraxt shoxiga qo‘ngan qush shohning bog‘ida sayradi.',
      'Daraxt shohiga qo‘ngan qush shoxning bog‘ida sayradi.',
      'Ertakda adolatli shox xalqqa g‘amxo‘rlik qildi.',
      'Bog‘bon mevali daraxtning qurigan shohlarini kesdi.'
    ],
    0,
    1.1,
    '«shox» — daraxt butog‘i yoki hayvon shoxi; «shoh» — podshoh, hukmdor. Birinchi gapda ikkalasi ham to‘g‘ri qo‘llangan.'
  ),
  makeQ(
    111,
    'Qaysi qatorda «nufuz» va «nufus» so‘zlarining ma’nosi TO‘G‘RI izohlangan?',
    [
      'nufuz — obro‘-e’tibor; nufus — aholi soni',
      'nufuz — aholi soni; nufus — obro‘-e’tibor',
      'nufuz — davlat chegarasi; nufus — millat nomi',
      'nufuz va nufus bir xil ma’noni anglatadi'
    ],
    0,
    1.9,
    '«nufuz» — obro‘-e’tibor, ta’sir kuchi (nufuzli tashkilot); «nufus» — aholi, kishilar soni (shahar nufusi).'
  ),
  makeQ(
    112,
    '«Xush» va «hush» paronimlaridan qaysi gapda NOTO‘G‘RI foydalanilgan?',
    [
      'Bemor bir zumda hushiga keldi.',
      'Bog‘da xushbo‘y gullar ochilib yotibdi.',
      'Do‘stimning hushxabari barchani quvontirdi.',
      'Otam juda xushchaqchaq, ko‘ngli ochiq inson.'
    ],
    2,
    1.1,
    '«xush» — yoqimli, yaxshi (xushxabar, xushbo‘y, xushchaqchaq); «hush» — ong, aql-idrok (hushiga keldi). Demak, «hushxabar» xato.'
  ),
  makeQ(
    113,
    '«Davo» va «da’vo» so‘zlarining farqi qaysi javobda to‘g‘ri berilgan?',
    [
      'davo — shifo, dori; da’vo — talab, shikoyat',
      'davo — talab, shikoyat; da’vo — shifo, dori',
      'ikkalasi ham «kasallik» ma’nosini beradi',
      'davo — qo‘shiq; da’vo — qonun'
    ],
    0,
    1.1,
    '«davo» — dori-darmon, shifo (dardga davo); «da’vo» — biror narsani talab qilish, shikoyat (da’vo arizasi).'
  ),
  makeQ(
    114,
    '«Yod» va «yot» paronimlari ishtirok etgan to‘g‘ri gapni aniqlang.',
    [
      'Bu she’rni yod olgan bola yot yurtlarda ham uni aytib yurdi.',
      'Bu she’rni yot olgan bola yod yurtlarda ham uni aytib yurdi.',
      'U yotlar orasida qoldi va vatanini yot etdi.',
      'Olimning barcha hikmatlari xalq yotida saqlanadi.'
    ],
    0,
    1.1,
    '«yod» — xotira, esda saqlash (yod olmoq); «yot» — begona, notanish (yot yurt).'
  ),
  makeQ(
    115,
    '«Bob» va «bop» paronimlari TO‘G‘RI qo‘llangan gapni toping.',
    [
      'Bu kitobning uchinchi bobi juda qiziqarli, mavzusi ham menga bop.',
      'Bu kitobning uchinchi bopi juda qiziqarli, mavzusi ham menga bob.',
      'U kiygan kostyum uning bo‘yiga juda bob keldi.',
      'Asarning beshinchi bopi mustaqillikka bag‘ishlangan.'
    ],
    0,
    1.9,
    '«bob» — asarning bo‘limi; «bop» — mos, munosib, yarashiqli (menga bop).'
  ),
  makeQ(
    116,
    '«Tepa sochi tikka bo‘lmoq» iborasining ma’nosi nima?',
    [
      'qattiq qo‘rqib ketmoq yoki g‘azablanmoq',
      'juda quvonib ketmoq',
      'boshi aylanmoq',
      'uxlab qolmoq'
    ],
    0,
    1.1,
    '«Tepa sochi tikka bo‘lmoq» frazeologizmi qattiq qo‘rqmoq, dahshatga tushmoq yoki nihoyatda g‘azablanmoq ma’nosini anglatadi.'
  ),
  makeQ(
    117,
    'Quyidagi qaysi iboralar o‘zaro sinonim (ma’nodosh)?',
    [
      'tarvuzi qo‘ltig‘idan tushmoq — hafsalasi pir bo‘lmoq',
      'og‘zi qulog‘iga yetmoq — yuragi orqaga tortmoq',
      'boshi osmonga yetmoq — fig‘oni falakka chiqmoq',
      'ko‘z ochib yumguncha — toshbaqa yurish qilmoq'
    ],
    0,
    1.9,
    '«Tarvuzi qo‘ltig‘idan tushmoq» ham, «hafsalasi pir bo‘lmoq» ham umidsizlanmoq, ruhiy tushkunlikka tushmoq ma’nosini bildiradi.'
  ),
  makeQ(
    118,
    '«Og‘zi qulog‘iga yetmoq» iborasiga antonim bo‘la oladigan iborani aniqlang.',
    [
      'qovog‘idan qor yog‘moq',
      'do‘ppisini osmonga otmoq',
      'yer-u ko‘kka sig‘may ketmoq',
      'yetti osmondan tushmoq'
    ],
    0,
    1.9,
    '«Og‘zi qulog‘iga yetmoq» — juda xursand bo‘lmoq; uning ziddi — «qovog‘idan qor yog‘moq» (qattiq xafa bo‘lmoq, jahli chiqmoq).'
  ),
  makeQ(
    119,
    '«Boshi osmonga yetmoq» iborasini qaysi bir so‘z bilan almashtirish mumkin?',
    [
      'quvonmoq',
      'ranjimoq',
      'qo‘rqmoq',
      'uyalmoq'
    ],
    0,
    1.1,
    '«Boshi osmonga yetmoq» iborasi «nihoyatda quvonmoq, shodlanmoq» ma’nosini anglatadi.'
  ),
  makeQ(
    120,
    '«Mum tishlamoq» iborasining ma’nosini aniqlang.',
    [
      'hech narsa demay jim o‘tirmoq',
      'shirin so‘z aytmoq',
      'sirni oshkor qilmoq',
      'g‘azab bilan baqirmoq'
    ],
    0,
    1.1,
    '«Mum tishlamoq» — lom-mim demaslik, sukut saqlash, jim o‘tirish.'
  ),
  makeQ(
    121,
    '«Ko‘zdan qochirmoq» iborasi qaysi gapda to‘g‘ri qo‘llangan?',
    [
      'Ehtiyotsizlik tufayli muhim tafsilotni ko‘zdan qochirdik.',
      'Ustoz o‘quvchining xatosini ko‘zdan qochirdi va maqtadi.',
      'Men yangi kitobni ko‘zdan qochirib sotib oldim.',
      'Bolalar koptokni deraza orqali ko‘zdan qochirdilar.'
    ],
    0,
    1.1,
    '«Ko‘zdan qochirmoq» — e’tiborsiz qoldirmoq, nazardan chetda qoldirmoq, yo‘qotib qo‘ymoq ma’nosini beradi.'
  ),
  makeQ(
    122,
    '«Yer yorilib, yerga kirmadi» iborasi qanday holatni ifodalaydi?',
    [
      'qattiq uyalish va xijolat tortish',
      'nihoyatda shodlanish',
      'sog‘inch va hijron',
      'hayratlanish'
    ],
    0,
    1.1,
    'Qattiq uyalib, xijolat chekish holati «yer yorilib yerga kirmadi» (yoki «yerga kirgudek bo‘ldi») iborasi bilan ifodalanadi.'
  ),
  makeQ(
    123,
    '«Qulog‘iga quyib olmoq» va «qulog‘idan kirib, narigisidan chiqib ketmoq» iboralari o‘zaro qanday munosabatda?',
    [
      'antonim iboralar',
      'sinonim iboralar',
      'omonim iboralar',
      'paronim so‘zlar'
    ],
    0,
    1.9,
    'Birinchisi «yaxshi eslab qolmoq, uqib olmoq», ikkinchisi esa «umuman e’tibor bermaslik, unutib yubormoq» ma’nosini bildiradi — bular antonim iboralardir.'
  ),
  makeQ(
    124,
    'Qaysi gapda ibora qo‘llangan?',
    [
      'Bu yangilikni eshitib, onamning yuragi joyiga tushdi.',
      'Bola yugurib borib, daraxt ostida to‘xtadi.',
      'Kuz kelib, bog‘dagi barglar sarg‘aya boshladi.',
      'Ustoz doskaga murakkab misol yozdi.'
    ],
    0,
    1.1,
    '«Yuragi joyiga tushmoq» — xavotirdan xalos bo‘lmoq, tinchlanmoq ma’nosidagi turg‘un iboradir.'
  ),
  makeQ(
    125,
    'Qaysi qatordagi so‘zlar tarixiy so‘zlar (istorizmlar) hisoblanadi?',
    [
      'mingboshi, miroxo‘r, sovut, nayza',
      'chehra, ruxsor, oshiq, ma’shuqa',
      'kompyuter, internet, bloger, smartfon',
      'morfema, sintaksis, leksikologiya'
    ],
    0,
    1.9,
    'Hozirgi hayotda o‘sha narsa-hodisaning o‘zi yo‘qolib ketganligi sababli iste’moldan chiqqan so‘zlar («mingboshi, miroxo‘r, sovut, nayza») tarixiy so‘zlar (istorizmlar) dir.'
  ),
  makeQ(
    126,
    'O‘zi mavjud bo‘lgan tushunchaning eski nomi bo‘lib, hozir boshqa zamonaviy so‘z bilan almashtirilgan so‘zlar nima deyiladi?',
    [
      'arxaizmlar',
      'istorizmlar',
      'neologizmlar',
      'dialektizmlar'
    ],
    0,
    1.9,
    'Tushuncha saqlanib qolgan, ammo uning eski nomi («dabir» — kotib, «budun» — xalq) eskirib iste’moldan chiqqan bo‘lsa, bunday so‘zlar arxaizm deyiladi.'
  ),
  makeQ(
    127,
    '«Mingboshi» va «dabir» (kotib) eskirgan so‘zlari haqidagi to‘g‘ri fikrni aniqlang.',
    [
      '«mingboshi» — istorizm, «dabir» — arxaizm',
      '«mingboshi» — arxaizm, «dabir» — neologizm',
      'ikkalasi ham neologizm',
      'ikkalasi ham sheva so‘zi'
    ],
    0,
    2.2,
    '«mingboshi» lavozimining o‘zi yo‘qolgani uchun istorizm; «kotib» tushunchasi mavjud bo‘lsa-da, «dabir» nomi eskirgani uchun arxaizmdir.'
  ),
  makeQ(
    128,
    'Qaysi qatordagi barcha so‘zlar neologizmlar (yangi paydo bo‘lgan so‘zlar) qatoriga kiradi?',
    [
      'podkast, startap, marketpleys, vebinar',
      'ketmon, o‘roq, tegirmon, xirmongoh',
      'xalfana, qozi, amin, zakotchi',
      'chevar, do‘ppido‘z, misgar, temirchi'
    ],
    0,
    1.1,
    'Zamonaviy texnologiya va iqtisodiyot bilan tilimizga kirib kelgan «podkast, startap, marketpleys, vebinar» so‘zlari neologizmlardir.'
  ),
  makeQ(
    129,
    'Qaysi qatordagi so‘zlar faqat bitta fan sohasiga xos atamalar (terminlar) hisoblanadi?',
    [
      'gipotenuza, sinus, kosinus, mediana',
      'bola, uy, daryo, tog‘',
      'yaxshi, chiroyli, tez, baland',
      'bor, kel, yur, tur'
    ],
    0,
    1.1,
    '«Gipotenuza, sinus, kosinus, mediana» matematika (geometriya) faniga xos aniq ilmiy atamalardir.'
  ),
  makeQ(
    130,
    'Atamalar (terminlar) ga xos eng muhim xususiyat qaysi?',
    [
      'bir ma’nolilik va hissiy bo‘yoqdan xolilik',
      'ko‘p ma’nolilik va obrazlilik',
      'faqat og‘zaki nutqda ishlatilish',
      'ma’lum bir hududdagina tushunilish'
    ],
    0,
    1.9,
    'Atama ilmiy tushunchani aniq ifodalaydi, odatda bir ma’noli va emotsional bo‘yoqsiz bo‘ladi.'
  ),
  makeQ(
    131,
    'Sheva so‘zlari (dialektizmlar) bilan adabiy til variantlari TO‘G‘RI moslashtirilgan javobni toping.',
    [
      'shoti — narvon, yumurta — tuxum, kadi — qovoq',
      'kitob — daftar, qalam — ruchka, uy — hovli',
      'xazina — boylik, ilm — ma’rifat, baxt — omad',
      'tez — sekin, issiq — sovuq, oq — qora'
    ],
    0,
    1.9,
    '«shoti» (narvon), «yumurta» (Xorazm lahjasida tuxum), «kadi» (Buxoro/Samarqand shevasida qovoq) adabiy til muqobillaridan farqlanadigan dialektizmlardir.'
  ),
  makeQ(
    132,
    'O‘zbek tilining uchta yirik lahjasini to‘g‘ri ko‘rsating.',
    [
      'qorluq, qipchoq, o‘g‘uz',
      'farg‘ona, samarqand, xorazm',
      'shimoliy, janubiy, sharqiy',
      'shahar, qishloq, tog‘'
    ],
    0,
    1.1,
    'O‘zbek tili uchta asosiy lahjadan tarkib topgan: qorluq (chigil-uyg‘ur), qipchoq va o‘g‘uz lahjalari.'
  ),
  makeQ(
    133,
    'Badiiy asarda mahalliy ruhni berish uchun sheva so‘zlaridan foydalanish qanday maqsadga xizmat qiladi?',
    [
      'qahramon nutqini individuallashtirish va mahalliy kolorit yaratish',
      'matnni rasmiy hujjatga aylantirish',
      'ilmiy aniqlikni ta’minlash',
      'xorijiy so‘zlarni kamaytirish'
    ],
    0,
    1.9,
    'Yozuvchilar badiiy asarda sheva so‘zlarini qahramon xarakterini, yashash muhitini va hududiy koloritni jonli aks ettirish uchun qo‘llaydilar.'
  ),
  makeQ(
    134,
    '«Ko‘zi yumildi» (vafot etdi) kabi qo‘pol yoki noxush ma’noni yumshatib ifodalovchi so‘z va birikmalar nima deyiladi?',
    [
      'evfemizm',
      'vulgarizm',
      'varvarizm',
      'jargon'
    ],
    0,
    1.9,
    'Noxush, qo‘pol yoki tabu tushunchalarni muloyim, madaniyatli shaklda ifodalash evfemizm deyiladi («o‘ldi» o‘rniga «ko‘zi yumildi», «olamdan o‘tdi»).'
  ),
  makeQ(
    135,
    'Qaysi javobda evfemizmga misol keltirilgan?',
    [
      'U kishi omonatini topshirdi.',
      'Uning tili juda uzun.',
      'Men kecha kutubxonadan kitob oldim.',
      'Osmonda oq bulutlar suzib yurardi.'
    ],
    0,
    1.1,
    '«Omonatini topshirdi» — «vafot etdi» ma’nosining yumshatilgan, odobli (evfemistik) ifodasidir.'
  ),
  makeQ(
    136,
    'Nutqning odob doirasidan chiqadigan, qo‘pol, haqoratli so‘zlar qatlami qanday ataladi?',
    [
      'vulgarizmlar',
      'neologizmlar',
      'terminlar',
      'arxaizmlar'
    ],
    0,
    1.1,
    'Qo‘pol, madaniyatsiz, haqoratomuz so‘zlar vulgarizmlar deyiladi.'
  ),
  makeQ(
    137,
    'O‘zbek tilining lug‘at tarkibidagi arabcha o‘zlashma so‘zlar qatorini aniqlang.',
    [
      'kitob, maktab, ilm, hikmat',
      'gul, bahor, daraxt, chaman',
      'teatr, radio, traktor, lampa',
      'tosh, qo‘l, ko‘z, bosh'
    ],
    0,
    1.9,
    '«kitob, maktab, ilm, hikmat» — arab tilidan o‘zlashgan so‘zlar. («gul, bahor, daraxt, chaman» — fors-tojikcha; «tosh, qo‘l, ko‘z, bosh» — sof o‘zbekcha/turkiy).'
  ),
  makeQ(
    138,
    'Fors-tojik tilidan o‘zlashgan so‘zlar qatorini belgilang.',
    [
      'do‘st, daryo, oshno, guvoh',
      'qalam, adabiyot, tarix, ma’rifat',
      'suv, tog‘, yulduz, temir',
      'telefon, kompyuter, printer, skaner'
    ],
    0,
    1.9,
    '«do‘st, daryo, oshno, guvoh» so‘zlari fors-tojik tilidan o‘zlashgan.'
  ),
  makeQ(
    139,
    'Faqat o‘z qatlamga (sof turkiy) oid so‘zlar qatorini aniqlang.',
    [
      'oy, kun, suv, tosh, qo‘l',
      'kitob, daftar, qalam, sinf',
      'gul, bulbul, bog‘, daryo',
      'muzey, teatr, konsert, opera'
    ],
    0,
    1.1,
    'Tabiat, tana a’zolari, oddiy mehnat va kunlik hayotga oid eng qadimgi so‘zlar («oy, kun, suv, tosh, qo‘l») sof o‘zbek (turkiy) qatlamga mansub.'
  ),
  makeQ(
    140,
    'Qaysi gapda «bosh» so‘zi «rahbar, boshliq» ma’nosida qo‘llangan?',
    [
      'Bu xayrli tashabbusga mahalla oqsoqoli bosh bo‘ldi.',
      'Qattiq shamolda daraxtning boshi egilib qoldi.',
      'Mening boshim kechadan beri qattiq og‘riyapti.',
      'Ko‘chaning boshida yangi kutubxona ochildi.'
    ],
    0,
    1.1,
    '«bosh bo‘ldi» — yetakchilik qildi, rahbarlik qildi ma’nosida qo‘llangan.'
  ),
  makeQ(
    141,
    '«Kasb-hunar leksikasi» ga misollar qatorini aniqlang.',
    [
      'randa, iskana, teshikarra, bolg‘a',
      'vafo, sadoqat, iftixor, g‘urur',
      'baland, keng, chuqur, tor',
      'hamisha, doimo, kecha, bugun'
    ],
    0,
    1.1,
    '«randa, iskana, teshikarra, bolg‘a» — duradgorlik kasbiga oid so‘zlar (kasb-hunar leksikasi) dir.'
  )
];
