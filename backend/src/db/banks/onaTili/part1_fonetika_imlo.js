import { makeQ } from './helpers.js';

export const PART1_FONETIKA_IMLO = [
  makeQ(
    36,
    'Faqat til oldi (old qator) va lablanmagan unli tovushlardan tuzilgan so‘zlar qatorini aniqlang.',
    [
      'kitob, daftar, qalam',
      'ertalab, chizgich, deraza',
      'o‘rik, uzum, behi',
      'shahar, ko‘cha, maydon'
    ],
    1,
    1.1,
    '«ertalab», «chizgich», «deraza» so‘zlaridagi barcha unlilar (e, a, i) til oldi va lablanmagan unlilardir. Qolgan qatorlarda o, u yoki o‘ kabi lablangan, til orqa unlilari uchraydi.'
  ),
  makeQ(
    37,
    'Qaysi qatordagi barcha so‘zlarda faqat tor unli tovushlar ishtirok etgan?',
    [
      'tuzuk, bilim, uchish',
      'bahor, quyosh, yulduz',
      'ko‘ngil, dengiz, osmon',
      'ishonch, o‘rmon, daryo'
    ],
    0,
    1.1,
    'O‘zbek tilida tor unlilar «i» va «u» dir. «tuzuk», «bilim», «uchish» so‘zlarida faqat shu unlilar qatnashgan.'
  ),
  makeQ(
    38,
    'Qaysi qatordagi barcha so‘zlar faqat o‘rta keng unlilardan tashkil topgan?',
    [
      'ko‘z, kel, ber, o‘t',
      'osh, tol, non, bor',
      'ish, tuz, bir, yuz',
      'qora, bola, lola, dara'
    ],
    0,
    1.1,
    'O‘rta keng unlilar «e» va «o‘» tovushlaridir. «ko‘z, kel, ber, o‘t» so‘zlarida faqat o‘rta keng unlilar bor.'
  ),
  makeQ(
    39,
    '«Ko‘ngil» va «shahar» so‘zlaridagi unli tovushlarga xos umumiy jihat qaysi javobda to‘g‘ri ko‘rsatilgan?',
    [
      '«Ko‘ngil»da ham, «shahar»da ham lablangan unli yo‘q.',
      'Ikkala so‘zda ham keng unli ishtirok etgan.',
      'Ikkala so‘z ham ikki bo‘g‘inli bo‘lib, urg‘u ikkinchi bo‘g‘inga tushadi.',
      'Har ikkala so‘zda faqat til oldi unlilari qatnashgan.'
    ],
    2,
    1.9,
    '«Ko‘n-gil» va «sha-har» ikki bo‘g‘inli so‘zlar bo‘lib, urg‘usi oxirgi (ikkinchi) bo‘g‘inga tushadi. «Ko‘ngil»da lablangan til orqa o‘ unlisi bor, keng unli esa yo‘q.'
  ),
  makeQ(
    40,
    'Qaysi so‘zda chuqur til orqa undosh tovushi ishtirok ETMAGAN?',
    [
      'qishloq',
      'bog‘bon',
      'xotira',
      'huzur'
    ],
    3,
    1.1,
    'Chuqur til orqa undoshlar — q, g‘, x. «huzur» so‘zidagi «h» chuqur til orqa emas, bo‘g‘iz undoshidir.'
  ),
  makeQ(
    41,
    'Faqat jarangli undosh tovushlardan tuzilgan so‘zlar qatorini aniqlang.',
    [
      'daryo, gulzor, maydon',
      'maktab, daftar, qalam',
      'bog‘cha, chiroq, shamol',
      'temir, bozor, savat'
    ],
    0,
    1.9,
    '«daryo» (d, r, y), «gulzor» (g, l, z, r), «maydon» (m, y, d, n) so‘zlaridagi barcha undoshlar jaranglidir.'
  ),
  makeQ(
    42,
    'Qaysi so‘zda jarangsiz undoshlar soni jarangli undoshlar sonidan ko‘p?',
    [
      'haqiqat',
      'bolalik',
      'manzara',
      'zavod'
    ],
    0,
    1.1,
    '«haqiqat» so‘zidagi barcha 4 ta undosh (h, q, q, t) jarangsizdir, jarangli undosh yo‘q. Qolgan so‘zlarda jarangli undoshlar ko‘p.'
  ),
  makeQ(
    43,
    'Qaysi qatordagi so‘zlarning barchasida juftsiz jarangsiz undosh qatnashgan?',
    [
      'qahva, haqiqat, hujjat',
      'kitob, daftar, maktab',
      'salom, ravon, chiroy',
      'paxta, shaxta, taxta'
    ],
    0,
    1.9,
    'O‘zbek tilida juftsiz jarangsiz undoshlar «q» va «h» dir. «qahva» (q, h), «haqiqat» (h, q), «hujjat» (h) so‘zlarining barchasida ular ishtirok etgan.'
  ),
  makeQ(
    44,
    'Qaysi so‘zda «j» harfi sirg‘aluvchi tovushni ifodalaydi?',
    [
      'jahon',
      'jurnal',
      'jamoa',
      'jasur'
    ],
    1,
    1.1,
    '«jurnal» so‘zidagi «j» o‘zlashma qatlamga xos sirg‘aluvchi [j] tovushidir. «jahon», «jamoa», «jasur» so‘zlarida esa qorishiq portlovchi [dj] tovushi talaffuz etiladi.'
  ),
  makeQ(
    45,
    'Faqat sonor undoshlardan tashkil topgan harflar qatorini belgilang.',
    [
      'm, n, ng, l, r',
      'b, d, g, z, v',
      'p, t, k, s, f',
      'q, g‘, x, h, y'
    ],
    0,
    1.1,
    'O‘zbek tilida sonor (ovoz ustun) undoshlar 5 ta: burun undoshlari (m, n, ng), yon undosh (l) va titroq undosh (r).'
  ),
  makeQ(
    46,
    'Qaysi so‘zda ikki tovushni bildiruvchi harf birikmasi ishtirok etgan emas, balki harf birikmasi bitta tovushni ifodalagan?',
    [
      'senga',
      'ko‘ngil',
      'qo‘ng‘iz',
      'menga'
    ],
    1,
    1.9,
    '«ko‘ngil» so‘zida «ng» harf birikmasi bitta burun tovushi [ŋ] ni ifodalaydi. «senga» va «menga» so‘zlarida «n» va «g» alohida tovushlardir (sen-ga, men-ga). «qo‘ng‘iz»da esa n va g‘ alohida tovushlardir.'
  ),
  makeQ(
    47,
    'Lab-tish undoshlari juftligi to‘g‘ri berilgan javobni aniqlang.',
    [
      'b — p',
      'v — f',
      'm — n',
      'g‘ — x'
    ],
    1,
    1.1,
    'Hosil bo‘lish o‘rniga ko‘ra v (jarangli) va f (jarangsiz) undoshlari lab-tish undoshlaridir.'
  ),
  makeQ(
    48,
    'Qaysi so‘zda titroq undosh tovushi mavjud?',
    [
      'sabo',
      'yulduz',
      'barg',
      'qalb'
    ],
    2,
    1.1,
    '«barg» so‘zida «r» titroq undoshi ishtirok etgan. Qolgan so‘zlarda «r» tovushi yo‘q.'
  ),
  makeQ(
    49,
    '«Muvaffaqiyat» so‘zidagi nechta harf va nechta bo‘g‘in bor?',
    [
      '12 ta harf, 5 ta bo‘g‘in',
      '11 ta harf, 4 ta bo‘g‘in',
      '12 ta harf, 4 ta bo‘g‘in',
      '13 ta harf, 5 ta bo‘g‘in'
    ],
    0,
    1.9,
    'm-u-v-a-f-f-a-q-i-y-a-t — 12 ta harf; mu-vaf-fa-qi-yat — 5 ta unli (u, a, a, i, a) bo‘lgani uchun 5 ta bo‘g‘in.'
  ),
  makeQ(
    50,
    'Qaysi qatordagi barcha so‘zlar faqat yopiq bo‘g‘inlardan tuzilgan?',
    [
      'gulzor, maktab, daftar',
      'bola, lola, ona',
      'daraxt, kitob, olma',
      'vatan, baxt, qalam'
    ],
    0,
    1.9,
    '«gul-zor», «mak-tab», «daf-tar» so‘zlarining har bir bo‘g‘ini undosh bilan tugaydi, ya’ni barchasi yopiq bo‘g‘inlardir.'
  ),
  makeQ(
    51,
    'Qaysi qatordagi so‘z bo‘g‘inga ko‘chirish qoidasiga ko‘ra NOTO‘G‘RI bo‘lingan?',
    [
      'sin-gil',
      'ma’-no',
      'ta-a-ssuf',
      'o‘r-toq'
    ],
    2,
    1.9,
    'Qo‘sh undoshli so‘zlar ko‘chirilganda undoshlarning biri oldingi, ikkinchisi keyingi qatorda qolishi kerak: ta-as-suf («ta-a-ssuf» noto‘g‘ri).'
  ),
  makeQ(
    52,
    'Quyidagi so‘zlarning qaysi birida bitta unlidan iborat ochiq va berkitilmagan bo‘g‘in mavjud?',
    [
      'oila',
      'shamol',
      'daftar',
      'gulshan'
    ],
    0,
    1.1,
    '«o-i-la» so‘zida «o» va «i» bo‘g‘inlari bitta unlidan iborat bo‘lib, ham ochiq (unli bilan tugagan), ham berkitilmagan (unli bilan boshlangan) bo‘g‘inlardir.'
  ),
  makeQ(
    53,
    'Qaysi so‘z keyingi qatorga bo‘g‘inlab ko‘chirilMAYDI?',
    [
      'aka',
      'kitob',
      'daftar',
      'vatan'
    ],
    0,
    1.1,
    '«a-ka» ikki bo‘g‘inli bo‘lsa-da, birinchi bo‘g‘in yolg‘iz unlidan iborat bo‘lgani uchun qator oxirida qoldirilmaydi va so‘z ko‘chirilmaydi.'
  ),
  makeQ(
    54,
    'Qaysi qatordagi so‘zlarda urg‘u birinchi bo‘g‘inga tushadi?',
    [
      'hamma, albatta, barcha',
      'kitob, qalam, daftar',
      'Vatan, diyor, o‘lka',
      'yozgi, kuzgi, bahorgi'
    ],
    0,
    1.9,
    'O‘zbek tilida aksariyat so‘zlarda urg‘u oxirgi bo‘g‘inga tushadi, biroq «hamma», «albatta», «barcha» kabi belgilash va modal so‘zlarda urg‘u birinchi bo‘g‘inga tushadi.'
  ),
  makeQ(
    55,
    'Urg‘u qo‘llanishiga ko‘ra ma’nosi o‘zgaradigan so‘zlar juftligi qaysi javobda berilgan?',
    [
      'olma (meva) — olma (fe’l)',
      'tosh (jism) — bosh (a’zo)',
      'ot (hayvon) — ot (ism)',
      'yoz (fasl) — kuz (fasl)'
    ],
    0,
    1.1,
    '«olmá» (urg‘u 2-bo‘g‘inda — meva) va «ólma» (urg‘u 1-bo‘g‘inda — olmaslik buyruq fe’li) urg‘u orqali ma’nosi farqlanadi.'
  ),
  makeQ(
    56,
    'Quyidagi qo‘shimchalarning qaysi biri odatda urg‘u OLMAYDI?',
    [
      '-ma (bo‘lishsizlik qo‘shimchasi)',
      '-lar (ko‘plik qo‘shimchasi)',
      '-chi (ot yasovchi qo‘shimcha)',
      '-zor (o‘rin ot yasovchisi)'
    ],
    0,
    1.9,
    'Fe’lning bo‘lishsizlik qo‘shimchasi «-ma» urg‘u olmaydi, urg‘u undan oldingi bo‘g‘inga tushadi (masalan: óqima, bórma).'
  ),
  makeQ(
    57,
    '«Yangi» so‘ziga «-roq» qo‘shimchasi qo‘shilganda urg‘u qaysi bo‘g‘inga tushadi?',
    [
      '1-bo‘g‘inga',
      '2-bo‘g‘inga',
      '3-bo‘g‘inga',
      'urg‘u tushmaydi'
    ],
    2,
    1.1,
    'Qiyosiy daraja qo‘shimchasi «-roq» urg‘u oladi: yan-gi-róq (3-bo‘g‘in).'
  ),
  makeQ(
    58,
    'Quyidagi so‘zlarning qaysi birida tovush tushishi hodisasi yuz bergan?',
    [
      'shahar + i → shahri',
      'maktab + ga → maktabga',
      'kitob + lar → kitoblar',
      'bog‘ + ga → bog‘ga'
    ],
    0,
    1.1,
    'Ikkinchi bo‘g‘inida tor «i/u» yoki «a» unlisi bo‘lgan ayrim so‘zlarga egalik qo‘shimchasi qo‘shilganda o‘zakdagi unli tushib qoladi: shahar + i → shahri.'
  ),
  makeQ(
    59,
    'Qaysi so‘zda tovush almashishi hodisasi yuz bergan?',
    [
      'son + a → sana',
      'burun + i → burni',
      'o‘g‘il + im → o‘g‘lim',
      'parvo + i → parvoyi'
    ],
    0,
    1.9,
    '«son» otidan «-a» qo‘shimchasi bilan «sana» fe’li yasalganida o unlisi a unlisiga almashgan. «burni», «o‘g‘lim»da tovush tushishi, «parvoyi»da tovush ortishi yuz bergan.'
  ),
  makeQ(
    60,
    'Qaysi javobda tovush ortishi hodisasiga misol keltirilgan?',
    [
      'orzu + im → orzuyim',
      'qorin + i → qorni',
      'yosh + a → yasha',
      'qishloq + ga → qishloqqa'
    ],
    0,
    1.1,
    'Unli bilan tugagan «orzu» so‘ziga «-im» qo‘shimchasi qo‘shilganda orada «y» tovushi orttiriladi: orzuyim.'
  ),
  makeQ(
    61,
    '«Ketdi» so‘zining og‘zaki nutqda [ketti] tarzida talaffuz qilinishi qanday fonetik hodisa hisoblanadi?',
    [
      'tovush tushishi',
      'jarangsizlanish (progressiv assimilatsiya)',
      'metateza (tovushlar o‘rin almashishi)',
      'tovush ortishi'
    ],
    1,
    1.9,
    'Jarangsiz «t» ta’sirida o‘zidan keyingi jarangli «d» ning jarangsiz [t] ga aylanishi progressiv assimilatsiya (moslashuv) dir.'
  ),
  makeQ(
    62,
    '«Tuproq» so‘zining sheva yoki og‘zaki nutqda «turpoq» shaklida aytilishi qaysi hodisaga misol?',
    [
      'metateza',
      'eliziya',
      'dissimilatsiya',
      'tovush ortishi'
    ],
    0,
    1.9,
    'So‘z tarkibidagi tovushlarning o‘zaro o‘rin almashishi (tuproq — turpoq, ahvol — avhol) metateza deyiladi.'
  ),
  makeQ(
    63,
    '«sariq + ay → sarg‘ay» yasalishida qaysi fonetik o‘zgarishlar ro‘y bergan?',
    [
      'tovush tushishi va tovush almashishi',
      'faqat tovush ortishi',
      'faqat metateza',
      'hech qanday o‘zgarish bo‘lmagan'
    ],
    0,
    2.2,
    '«sariq + ay → sarg‘ay» yasalishida «i» unlisi tushib qolgan (tovush tushishi) hamda «q» undoshi «g‘» ga almashgan (tovush almashishi).'
  ),
  makeQ(
    64,
    'Qaysi qatordagi barcha so‘zlar tutuq belgisi bilan yoziladi?',
    [
      'sur’at, qal’a, mash’al',
      'surat, qala, mashal',
      'ma’no, davo, shahar',
      'e’lon, taqvim, tahsin'
    ],
    0,
    1.1,
    '«sur’at» (tezlik), «qal’a» (istehkom), «mash’al» so‘zlarining barchasida undoshni unlidan ajratish uchun tutuq belgisi (’) qo‘yiladi.'
  ),
  makeQ(
    65,
    'Qaysi qatordagi so‘zda tutuq belgisi NOTO‘G‘RI qo‘yilgan?',
    [
      'me’yor',
      'sa’y-harakat',
      'ma’qul',
      'su’rat'
    ],
    3,
    1.9,
    '«surat» (rasm) so‘zida tutuq belgisi qo‘yilmaydi; «sur’at» (tezlik) so‘zida esa «r» dan keyin qo‘yiladi. Demak, «su’rat» noto‘g‘ri yozilgan.'
  ),
  makeQ(
    66,
    'Qaysi gapda tutuq belgisi tushib qolgani natijasida ma’no buzilgan?',
    [
      'Askarlar qadimiy qalani himoya qildilar.',
      'Rassom devorga chiroyli surat chizdi.',
      'Ustoz bizga muhim vazifa topshirdi.',
      'Bolalar bog‘da meva terdilar.'
    ],
    0,
    1.9,
    '«Qala» — biror narsani ustma-ust qalamoq; «qal’a» esa istehkom, qo‘rg‘on demakdir. Demak, birinchi gapda tutuq belgisi tushib qolgan.'
  ),
  makeQ(
    67,
    'Tutuq belgisi unli tovushdan keyin kelib, uning cho‘ziqroq talaffuz qilinishini bildiradigan so‘zlar qatorini aniqlang.',
    [
      'ma’no, she’r, e’tiqod',
      'sur’at, mas’ul, jur’at',
      'san’at, qat’iy, in’om',
      'ash’or, qal’a, mash’al'
    ],
    0,
    1.9,
    'Unli tovushdan keyin kelganda tutuq belgisi o‘sha unlining biroz cho‘ziqroq aytilishini bildiradi: ma’no, she’r, e’tiqod. Qolgan qatorlarda u undoshdan keyin ajratish vazifasida kelgan.'
  ),
  makeQ(
    68,
    '«x» va «h» harflari imloviy jihatdan TO‘G‘RI yozilgan so‘zlar qatorini aniqlang.',
    [
      'xulosa, hasad, muhim',
      'hulosa, xasad, muxim',
      'xulosa, xasad, muxim',
      'hulosa, hasad, muhim'
    ],
    0,
    1.1,
    'To‘g‘ri imlo: xulosa («x»), hasad («h»), muhim («h»).'
  ),
  makeQ(
    69,
    'Qaysi qatordagi barcha so‘zlarda «h» harfi yoziladi?',
    [
      'havas, hikmat, huquq',
      'xavas, xikmat, huquq',
      'harakat, xayol, hisob',
      'hidoyat, xorij, xotira'
    ],
    0,
    1.1,
    '«havas», «hikmat», «huquq» so‘zlarining barchasi bo‘g‘iz undoshi «h» bilan yoziladi. «xayol», «xorij», «xotira» so‘zlari esa «x» bilan yoziladi.'
  ),
  makeQ(
    70,
    'Imloviy jihatdan XATO yozilgan so‘zni aniqlang.',
    [
      'muvaffaqiyat',
      'mutaxassis',
      'ziddiyat',
      'tashabus'
    ],
    3,
    1.1,
    '«tashabbus» so‘zi qo‘sh «b» bilan yoziladi («tashabus» xato). Qolgan so‘zlar to‘g‘ri yozilgan.'
  ),
  makeQ(
    71,
    'Qaysi qatordagi qo‘shma so‘zlarning barchasi qo‘shib yoziladi?',
    [
      'belbog‘, oshqozon, dunyoqarash',
      'sotib olmoq, olib kelmoq, qabul qilmoq',
      'tarjimayi hol, nuqtayi nazar, oliy nav',
      'har kim, hech qachon, bir zum'
    ],
    0,
    1.9,
    'Qo‘shma otlar — «belbog‘», «oshqozon», «dunyoqarash» — qo‘shib yoziladi. Qo‘shma fe’llar va izofali birikmalar esa ajratib yoziladi.'
  ),
  makeQ(
    72,
    'Izofali birikmalar imloviy jihatdan TO‘G‘RI yozilgan qatorni aniqlang.',
    [
      'nuqtayi nazar, tarjimayi hol, dardi bedavo',
      'nuqtai-nazar, tarjimai-hol, dardi-bedavo',
      'nuqtayi-nazar, tarjimayi-hol, dardibedavo',
      'nuqtainazar, tarjimaihol, dardibedavo'
    ],
    0,
    1.9,
    'Amaldagi lotin imlo qoidalariga ko‘ra izofa «-i / -yi» bilan birikkan «nuqtayi nazar», «tarjimayi hol», «dardi bedavo» kabi birikmalar ajratib yoziladi.'
  ),
  makeQ(
    73,
    'Qaysi qatordagi barcha juft so‘zlar chiziqcha bilan TO‘G‘RI yozilgan?',
    [
      'oldi-sotdi, yosh-qari, gap-so‘z',
      'oldi-sotdi, yosh-u qari, gap so‘z',
      'oldi sotdi, yosh-qari, gap-u so‘z',
      'oldi-sotdi, yoshqari, gap-so‘z'
    ],
    0,
    1.1,
    'Juft so‘zlar o‘zaro chiziqcha bilan yoziladi: oldi-sotdi, yosh-qari, gap-so‘z.'
  ),
  makeQ(
    74,
    'Qaysi qatordagi takroriy va juft so‘zlar orasida imloviy xatoga yo‘l qo‘yilgan?',
    [
      'sekin-asta',
      'rang-barang',
      'xilma xil',
      'ketma-ket'
    ],
    2,
    1.1,
    '«-ma-» va «-ba-» elementlari orqali tuzilgan «xilma-xil», «rang-barang», «ketma-ket» so‘zlari chiziqcha bilan yoziladi («xilma xil» xato).'
  ),
  makeQ(
    75,
    '«Hech», «har», «alla» so‘zlari bilan bog‘liq imloviy xato qaysi javobda bor?',
    [
      'allaqachon',
      'har qanday',
      'hechqachon',
      'allakim'
    ],
    2,
    1.1,
    '«alla-» qo‘shilib yoziladi (allaqachon, allakim), «har» va «hech» esa ajratib yoziladi (har qanday, hech qachon). Demak, «hechqachon» xato.'
  ),
  makeQ(
    76,
    'Qaysi qatorda bosh harf imlosiga QAT’IY rioya qilingan?',
    [
      'O‘zbekiston Respublikasi Vazirlar Mahkamasi',
      'O‘zbekiston respublikasi Vazirlar mahkamasi',
      'O‘zbekiston Respublikasi vazirlar mahkamasi',
      'O‘zbekiston respublikasi vazirlar mahkamasi'
    ],
    0,
    1.9,
    'Davlat va oliy hukumat idoralarining rasmiy nomidagi barcha so‘zlar bosh harf bilan boshlanadi: O‘zbekiston Respublikasi Vazirlar Mahkamasi.'
  ),
  makeQ(
    77,
    'Bayram nomlari to‘g‘ri yozilgan qatorni aniqlang.',
    [
      'Xotira va qadrlash kuni, Navro‘z bayrami',
      'Xotira Va Qadrlash Kuni, navro‘z bayrami',
      'Xotira va Qadrlash Kuni, Navro‘z Bayrami',
      'xotira va qadrlash kuni, Navro‘z bayrami'
    ],
    0,
    1.9,
    'Muhim sanalar va bayram nomlarida birinchi so‘z bosh harf bilan, qolganlari (atoqli ot bo‘lmasa) kichik harf bilan yoziladi: Xotira va qadrlash kuni, Navro‘z bayrami.'
  ),
  makeQ(
    78,
    'Bosh harf imlosiga ko‘ra TO‘G‘RI yozilgan javobni belgilang.',
    [
      'Orol dengizi, Buyuk ipak yo‘li',
      'Orol Dengizi, Buyuk Ipak Yo‘li',
      'orol dengizi, Buyuk ipak yo‘li',
      'Orol dengizi, buyuk Ipak yo‘li'
    ],
    0,
    1.9,
    'Geografik va tarixiy nomlarda turdosh otlar kichik harf bilan, atoqli qism (birinchi so‘z) bosh harf bilan yoziladi: Orol dengizi, Buyuk ipak yo‘li.'
  ),
  makeQ(
    79,
    'Orden, medal va faxriy unvon nomlari imlosi TO‘G‘RI berilgan qatorni aniqlang.',
    [
      '«Buyuk xizmatlari uchun» ordeni, O‘zbekiston xalq shoiri',
      '«Buyuk Xizmatlari Uchun» Ordeni, O‘zbekiston Xalq Shoiri',
      'Buyuk xizmatlari uchun ordeni, o‘zbekiston xalq shoiri',
      '«Buyuk xizmatlari Uchun» ordeni, O‘zbekiston xalq Shoiri'
    ],
    0,
    2.2,
    'Orden va medal nomlari qo‘shtirnoqqa olinib, birinchi so‘zi bosh harf bilan yoziladi; «ordeni» so‘zi kichik harf bilan. Faxriy unvonda esa faqat davlat nomi bosh harf bilan: O‘zbekiston xalq shoiri.'
  ),
  makeQ(
    80,
    'Qaysi qatordagi badiiy asar nomi va turdosh so‘z TO‘G‘RI yozilgan?',
    [
      '«Mehrobdan chayon» romani',
      '«Mehrobdan Chayon» romani',
      'Mehrobdan chayon Romani',
      '«Mehrobdan chayon» Romani'
    ],
    0,
    1.1,
    'Asar nomlari qo‘shtirnoq ichida, birinchi so‘zi bosh harf bilan yoziladi, janr nomi (romani) kichik harf bilan beriladi.'
  ),
  makeQ(
    81,
    'Qaysi qatordagi so‘zlarning barchasi imloviy jihatdan TO‘G‘RI yozilgan?',
    [
      'hissiyot, milliy, ma’rifat',
      'hisiyot, miliy, ma’rifat',
      'hissiyot, milliy, marifat',
      'xissiyot, milliy, ma’rifat'
    ],
    0,
    1.1,
    '«hissiyot» (h va qo‘sh s), «milliy» (qo‘sh l), «ma’rifat» (tutuq belgisi bilan) to‘g‘ri yozilgan.'
  ),
  makeQ(
    82,
    'Qaysi javobda talaffuzda yuz beradigan tovush o‘zgarishi yozuvda AKS ETMAYDI?',
    [
      'maktab + ga → maktabga',
      'qishloq + ga → qishloqqa',
      'ko‘k + ga → ko‘kka',
      'tara + q → taroq'
    ],
    0,
    1.9,
    '«maktabga» so‘zi og‘zaki nutqda [maktapka] tarzida jarangsizlashib talaffuz etilsa-da, yozuvda asli «maktabga» shaklida saqlanadi. Qolganlarida o‘zgarish yozuvda ham aks etgan.'
  ),
  makeQ(
    83,
    'Qaysi qatordagi so‘zga «-gach» qo‘shimchasi qo‘shilganda qo‘sh «q» yoki qo‘sh «k» hosil bo‘ladi?',
    [
      'chiq + gach → chiqqach',
      'ol + gach → olgach',
      'yoz + gach → yozgach',
      'bor + gach → borgach'
    ],
    0,
    1.1,
    'Jarangsiz «q» bilan tugagan fe’lga «-gach» qo‘shilganda «g» tovushi «q» ga aylanadi va yozuvda «chiqqach» shaklida yoziladi.'
  ),
  makeQ(
    84,
    'Qaysi qatordagi barcha so‘zlar qo‘shib yozilishi SHART?',
    [
      'gultojixo‘roz, qorako‘l, sovuqqon',
      'bir necha, har bir, shu qadar',
      'ish haqi, o‘quv yili, ona tili',
      'yordam bermoq, xabar qilmoq, duo qilmoq'
    ],
    0,
    1.9,
    '«gultojixo‘roz», «qorako‘l», «sovuqqon» — ma’no jihatidan birikib ketgan qo‘shma ot va sifatlar bo‘lib, qo‘shib yoziladi.'
  ),
  makeQ(
    85,
    'Qaysi qatordagi barcha so‘zlarga egalik qo‘shimchasi qo‘shilganda o‘zak oxiridagi «k» yoki «q» tovushi jaranglilashib «g» yoki «g‘» ga almashadi?',
    [
      'eshik, qishloq, yurak',
      'ishtirok, axloq, huquq',
      'nok, quloq, xalq',
      'qishloq, tok, huquq'
    ],
    0,
    2.2,
    '«eshik → eshigi», «qishloq → qishlog‘i», «yurak → yuragi» so‘zlarining barchasida jaranglilashuv ro‘y beradi. «ishtiroki, axloqi, huquqi, noki, xalqi, toki» so‘zlarida esa almashish bo‘lmaydi.'
  ),
  makeQ(
    86,
    'Qaysi qatordagi barcha so‘zlar o‘zlashma qatlamga xos bo‘lib, «ts» o‘rnida «s» yozilishi TO‘G‘RI qo‘llangan?',
    [
      'sirk, sivilizatsiya, sement',
      'tsirk, tsivilizatsiya, tsement',
      'sirk, sivilisasiya, sement',
      'sirk, sivilizasiya, tsement'
    ],
    0,
    1.9,
    'Amaldagi lotin yozuviga ko‘ra so‘z boshida «ts» o‘rniga «s» (sirk, sement), so‘z o‘rtasida unlidan keyin esa «ts» (sivilizatsiya) yoziladi.'
  ),
  makeQ(
    87,
    'Chiziqcha bilan yozilishi kerak bo‘lgan so‘zlar qatorini aniqlang.',
    [
      'yil-o‘n ikki oy, bordi-keldi, o‘qish-yozish',
      'katta ko‘cha, o‘rta maktab, qora choy',
      'tinchliksevar, vatanparvar, mehnatkash',
      'allaqanday, allanechuk, allaqayer'
    ],
    0,
    1.1,
    '«yil-o‘n ikki oy» (vaqt ma’nosidagi murakkab juft ifoda), «bordi-keldi», «o‘qish-yozish» chiziqcha bilan yoziladi.'
  ),
  makeQ(
    88,
    'Qaysi qatordagi so‘zda unli tovushlarning soni 4 ta, undosh tovushlarning soni 4 ta?',
    [
      'bolalari',
      'o‘quvchi',
      'qaldirg‘och',
      'mutaxassis'
    ],
    0,
    1.9,
    '«bolalari» so‘zida 4 ta unli (o, a, a, i) va 4 ta undosh (b, l, l, r) mavjud. «o‘quvchi»da 3:3, «qaldirg‘och»da 3:6, «mutaxassis»da 4:5.'
  )
];
