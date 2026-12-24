import { makeQ } from './helpers.js';

export const PART4_SINTAKSIS_USLUBIYAT = [
  makeQ(
    195,
    'Qaysi javobda so‘z birikmasi emas, balki predikativ (gap) munosabat berilgan?',
    [
      'Quyosh chiqdi.',
      'go‘zal bahor',
      'kitobni o‘qimoq',
      'maktabning bog‘i'
    ],
    0,
    1.1,
    '«Quyosh chiqdi» — ega va kesimdan iborat tugallangan fikr bildiruvchi gap (predikativ birlik). Qolganlari tobe-hokim munosabatli so‘z birikmalaridir.'
  ),
  makeQ(
    196,
    'Qaysi qatordagi barcha so‘z birikmalari bitishuv yo‘li bilan bog‘langan?',
    [
      'baland bino, tez yugurmoq, yozgi ta’til',
      'kitobni o‘qimoq, uyga bormoq, qalamda yozmoq',
      'maktabning hovlisi, mening do‘stim, shaharning markazi',
      'do‘stim bilan suhbatlashmoq, ko‘chadan o‘tmoq, bolalarga bermoq'
    ],
    0,
    1.9,
    'Tobe qism hokim qismga faqat ma’no va ohang orqali (hech qanday grammatik vositasiz) bog‘lansa, bitishuv deyiladi: baland bino, tez yugurmoq, yozgi ta’til.'
  ),
  makeQ(
    197,
    '«Ukamga sovg‘a oldim» gapidagi «ukamga oldim» so‘z birikmasi qaysi bog‘lanish usulida tuzilgan?',
    [
      'boshqaruv',
      'moslashuv',
      'bitishuv',
      'teng bog‘lanish'
    ],
    0,
    1.1,
    'Hokim so‘z («oldim») tobe so‘zning ma’lum kelishikda («-ga» jo‘nalish kelishigida) turishini talab qiladi — bu boshqaruv usulidir.'
  ),
  makeQ(
    198,
    'Qaysi javobda moslashuv usulidagi so‘z birikmasi berilgan?',
    [
      'bizning Vatanimiz',
      'tinch osmon',
      'bog‘da o‘tirmoq',
      'Vatan uchun kurashmoq'
    ],
    0,
    1.1,
    'Qaratqich kelishigi (-ning) va egalik qo‘shimchasi (-imiz) orqali shaxs-sonda moslashib bog‘langan birikma moslashuvdir: bizning Vatanimiz.'
  ),
  makeQ(
    199,
    '«Yosh avlodni asramoq» va «tezda yetib kelmoq» so‘z birikmalari hokim so‘zining turkumiga ko‘ra qaysi turga kiradi?',
    [
      'fe’lli birikmalar',
      'otli birikmalar',
      'sifatli birikmalar',
      'ravishli birikmalar'
    ],
    0,
    1.1,
    'Ikkala birikmada ham hokim so‘z fe’l («asramoq», «yetib kelmoq») bo‘lgani uchun bular fe’lli so‘z birikmalaridir.'
  ),
  makeQ(
    200,
    '«Toshkent — O‘zbekistonning poytaxti» gapida kesim qanday kesim turiga kiradi?',
    [
      'ot kesim',
      'fe’l kesim',
      'murakkab fe’l kesim',
      'kengaygan aniqlovchi'
    ],
    0,
    1.1,
    'Kesim fe’ldan boshqa so‘z turkumi (ot — «poytaxti») bilan ifodalangani uchun ot kesimdir.'
  ),
  makeQ(
    201,
    'Qaysi gapda kesim bog‘lama yordamida ifodalangan ot kesimdir?',
    [
      'Ustozimizning nutqi juda ta’sirli edi.',
      'Bog‘da qushlar tinimsiz sayrar edi.',
      'O‘quvchilar inshoni chiroyli yozdilar.',
      'Ertaga sinfimiz muzeyga boradi.'
    ],
    0,
    1.9,
    '«ta’sirli edi» — sifat + «edi» to‘liqsiz fe’l-bog‘lamasidan tuzilgan ot kesimdir. («sayrar edi» — fe’l kesim).'
  ),
  makeQ(
    202,
    '«Shifokor Ahmadjonov bugun ertaroq keldi» gapidagi «shifokor» so‘zi qanday gap bo‘lagi?',
    [
      'izohlovchi',
      'sifatlovchi aniqlovchi',
      'qaratqich aniqlovchi',
      'vositasiz to‘ldiruvchi'
    ],
    0,
    1.9,
    'Shaxsning kasbi, unvonini boshqa bir ot orqali izohlab kelgan «shifokor» so‘zi aniqlovchining izohlovchi turidir.'
  ),
  makeQ(
    203,
    'Qaysi gapda vositasiz to‘ldiruvchi ishtirok etgan?',
    [
      'Biz kecha juda qiziqarli film tomosha qildik.',
      'O‘quvchi ustoziga savol berdi.',
      'Do‘stim bilan uzoq suhbatlashdik.',
      'Bolalar hovlidan bog‘ga yugurdilar.'
    ],
    0,
    1.1,
    '«(nimani?) film» — belgisiz tushum kelishigidagi vositasiz to‘ldiruvchidir. Qolgan gaplarda vositali to‘ldiruvchi yoki o‘rin holi bor.'
  ),
  makeQ(
    204,
    '«Mardlik tufayli u barcha sinovlardan muvaffaqiyatli o‘tdi» gapidagi «mardlik tufayli» birikmasi qanday hol?',
    [
      'sabab holi',
      'maqsad holi',
      'to‘siqsiz hol',
      'ravish holi'
    ],
    0,
    1.9,
    '«Nima sababdan?» so‘rog‘iga javob bo‘lgan «mardlik tufayli» birikmasi sabab holidir.'
  ),
  makeQ(
    205,
    'Qaysi gapda maqsad holi qo‘llangan?',
    [
      'Kitob olish uchun kutubxonaga bordim.',
      'Qor ko‘p yog‘gani sababli yo‘llar yopildi.',
      'Qish sovuq bo‘lsa ham, biz sayrga chiqdik.',
      'Ustozning gaplarini diqqat bilan tingladik.'
    ],
    0,
    1.1,
    '«Nima maqsadda?» so‘rog‘iga javob bo‘luvchi «kitob olish uchun» birikmasi maqsad holidir.'
  ),
  makeQ(
    206,
    '«Charchaganiga qaramay, u ishni oxiriga yetkazdi» gapida «charchaganiga qaramay» qanday gap bo‘lagi?',
    [
      'to‘siqsiz hol',
      'shart holi',
      'sabab holi',
      'vositali to‘ldiruvchi'
    ],
    0,
    1.9,
    '«Nimaga qaramay?» so‘rog‘iga javob bo‘lib, harakatning biror to‘siqqa qaramay bajarilganini bildiruvchi bu bo‘lak to‘siqsiz holdir.'
  ),
  makeQ(
    207,
    'Qaysi gapda uyushgan bo‘laklar va ularni umumlashtiruvchi so‘z ishtirok etgan?',
    [
      'Bozordan hamma narsa oldik: olma, anor, uzum va shaftoli.',
      'Bahor keldi, daraxtlar gulladi va qushlar qaytdi.',
      'Darsda o‘quvchilar diqqat bilan tinglab, daftarga yozdilar.',
      'Men, ya’ni guruh sardori, barcha mas’uliyatni olaman.'
    ],
    0,
    1.9,
    '«hamma narsa» — umumlashtiruvchi so‘z, «olma, anor, uzum va shaftoli» — uyushgan to‘ldiruvchilardir. Umumlashtiruvchi so‘z oldin kelgani uchun undan keyin ikki nuqta qo‘yilgan.'
  ),
  makeQ(
    208,
    'Qaysi gapda ajratilgan izohlovchi qo‘llangan?',
    [
      'Alisher Navoiy, buyuk o‘zbek shoiri, «Xamsa» asarini yaratgan.',
      'Bolalar hovlida quvnoq kulib o‘ynashardi.',
      'Men kecha do‘stimdan uzoq kutilgan xat oldim.',
      'Quyosh botishi bilan havo salqinlashdi.'
    ],
    0,
    1.9,
    '«buyuk o‘zbek shoiri» — «Alisher Navoiy» egasining ma’nosini izohlab, ikki tomondan vergul bilan ajratilgan izohlovchidir.'
  ),
  makeQ(
    209,
    'Qaysi gapda undalma ishtirok etgan?',
    [
      'Aziz do‘stlarim, bugungi bayramingiz muborak bo‘lsin!',
      'Balki, ertaga havo ochilib ketar.',
      'Darhaqiqat, bilim — eng katta boylikdir.',
      'Menimcha, bu qaror juda to‘g‘ri bo‘ldi.'
    ],
    0,
    1.1,
    '«Aziz do‘stlarim» — nutq qaratilgan shaxsni bildiruvchi undalmadir. Qolgan gaplardagi ajratilgan so‘zlar kirish so‘zlardir.'
  ),
  makeQ(
    210,
    '«Darhaqiqat, ona tilini asrash har birimizning burchimizdir» gapidagi «darhaqiqat» qanday vazifada?',
    [
      'tasdiq ma’nosidagi kirish so‘z',
      'gumon ma’nosidagi kirish so‘z',
      'undalma',
      'hol'
    ],
    0,
    1.1,
    '«darhaqiqat» so‘zlovchining fikrga qat’iy ishonchini va tasdig‘ini bildiruvchi kirish so‘zdir (modal so‘z).'
  ),
  makeQ(
    211,
    'Kiritma gap qaysi javobda to‘g‘ri ajratilgan?',
    [
      'Sardor (u mening bolalikdagi do‘stim edi) musobaqada g‘olib bo‘ldi.',
      'Sardor, mening bolalikdagi do‘stim, musobaqada g‘olib bo‘ldi.',
      'Ey Sardor, musobaqada albatta g‘olib bo‘l!',
      'Sardor musobaqada g‘olib bo‘ldi, shuning uchun xursand edi.'
    ],
    0,
    1.9,
    'Asosiy gap ichida qo‘shimcha ma’lumot beruvchi va qavs (yoki tire) bilan ajratiladigan mustaqil tuzilishli qism kiritma gap deyiladi.'
  ),
  makeQ(
    212,
    '«Qaniydi tezroq yozgi ta’til boshlansa!» gapi ifoda maqsadi va ohangiga ko‘ra qanday gap?',
    [
      'istak-orzu ma’nosidagi undov (his-hayajon) gap',
      'so‘roq gap',
      'buyruq gap',
      'oddiy darak gap'
    ],
    0,
    1.1,
    'Kuchli istak va his-hayajon bilan aytilgan bu gap undov (his-hayajon) gapdir.'
  ),
  makeQ(
    213,
    '«Tuzilishiga ko‘ra sodda yig‘iq gap» ni aniqlang.',
    [
      'Yomg‘ir yog‘moqda.',
      'Mayin bahor yomg‘iri yog‘moqda.',
      'Kecha kechqurun kuchli yomg‘ir yog‘di.',
      'Yomg‘ir yog‘di va havo salqinlashdi.'
    ],
    0,
    1.1,
    'Faqat bosh bo‘laklardan (ega va kesimdan) tashkil topgan gap sodda yig‘iq gapdir: «Yomg‘ir yog‘moqda».'
  ),
  makeQ(
    214,
    '«Yetti o‘lchab, bir kes» gapi bosh bo‘laklarning ishtirokiga ko‘ra qanday gap?',
    [
      'shaxsi umumlashgan gap',
      'shaxsi noma’lum gap',
      'atov gap',
      'shaxssiz gap'
    ],
    0,
    1.9,
    'Harakat hammaga — barcha kishilarga qarata aytilgan maqol va hikmatli so‘zlar shaxsi umumlashgan gaplar sirasiga kiradi.'
  ),
  makeQ(
    215,
    '«Kechki salqinda hamma yoqqa suv sepib chiqildi» gapi qanday bir bosh bo‘lakli gap?',
    [
      'shaxsi noma’lum gap',
      'shaxsi ma’lum (egasi topiladigan) gap',
      'atov gap',
      'to‘liqsiz gap'
    ],
    0,
    1.9,
    'Kesimi majhul nisbatda («sepib chiqildi») bo‘lib, harakatni bajaruvchi shaxs noaniq bo‘lgan gap shaxsi noma’lum gapdir.'
  ),
  makeQ(
    216,
    '«Bu masalani bugun hal qilish kerak» gapi bir bosh bo‘lakli gaplarning qaysi turiga kiradi?',
    [
      'shaxssiz gap',
      'atov gap',
      'shaxsi umumlashgan gap',
      'undov gap'
    ],
    0,
    1.9,
    'Kesimi «kerak, lozim, zarur, mumkin» kabi so‘zlar bilan ifodalanib, egasi mavjud bo‘lmaydigan va tiklab ham bo‘lmaydigan gap shaxssiz gapdir.'
  ),
  makeQ(
    217,
    '«Oltin kuz! Sokin shahar!» gaplari sintaktik jihatdan qaysi turga kiradi?',
    [
      'atov (nominativ) gap',
      'shaxssiz gap',
      'to‘liqsiz gap',
      'qo‘shma gap'
    ],
    0,
    1.1,
    'Narsa yoki hodisaning mavjudligini tasdiqlab atab keluvchi bir bosh bo‘lakli gap atov gapdir.'
  ),
  makeQ(
    218,
    'Qaysi javobda so‘z-gapga misol berilgan?',
    [
      '— Ertaga kutubxonaga borasizmi? — Albatta!',
      'Quyosh chiqdi, tun chekindi.',
      'Ustoz darsni boshladi.',
      'Tashqarida sovuq shamol esmoqda.'
    ],
    0,
    1.9,
    'Bo‘laklarga ajralmaydigan, o‘zi alohida gap o‘rnida keluvchi «Albatta!» (yoki «Ha!», «Yo‘q!», «Balli!») so‘z-gapdir.'
  ),
  makeQ(
    219,
    '«Quyosh botdi, ammo hali kun yorug‘ edi» gapi qanday qo‘shma gap?',
    [
      'zidlov bog‘lovchili bog‘langan qo‘shma gap',
      'ergashgan qo‘shma gap',
      'bog‘lovchisiz qo‘shma gap',
      'ayiruv bog‘lovchili bog‘langan qo‘shma gap'
    ],
    0,
    1.1,
    'Ikki teng huquqli sodda gap «ammo» zidlov bog‘lovchisi yordamida bog‘langani uchun zidlov bog‘lovchili bog‘langan qo‘shma gapdir.'
  ),
  makeQ(
    220,
    '«Goh chaqmoq chaqar, goh momaqaldiroq gumburlar edi» gapi qaysi turga kiradi?',
    [
      'ayiruv bog‘lovchili bog‘langan qo‘shma gap',
      'biriktiruv bog‘lovchili bog‘langan qo‘shma gap',
      'ergashgan qo‘shma gap',
      'sodda yoyiq gap'
    ],
    0,
    1.1,
    '«goh...goh» ayiruv bog‘lovchisi bilan bog‘langan bu gap ayiruv bog‘lovchili bog‘langan qo‘shma gapdir.'
  ),
  makeQ(
    221,
    '«Kim ko‘p o‘qisa, u ko‘p biladi» gapi ergashgan qo‘shma gapning qaysi turiga kiradi?',
    [
      'ega ergash gapli qo‘shma gap',
      'payt ergash gapli qo‘shma gap',
      'sabab ergash gapli qo‘shma gap',
      'o‘rin ergash gapli qo‘shma gap'
    ],
    0,
    1.9,
    'Ergash gap («kim ko‘p o‘qisa») bosh gapdagi «u» egasining ma’nosini izohlab kelgan — bu ega ergash gapli qo‘shma gapdir.'
  ),
  makeQ(
    222,
    '«Shamol kuchaygani uchun derazalarni yopdik» gapi ergashgan qo‘shma gapning qaysi turiga mansub?',
    [
      'sabab ergash gapli qo‘shma gap',
      'maqsad ergash gapli qo‘shma gap',
      'shart ergash gapli qo‘shma gap',
      'to‘siqsiz ergash gapli qo‘shma gap'
    ],
    0,
    1.1,
    '«Shamol kuchaygani uchun» bosh gapdagi harakatning sababini bildiradi.'
  ),
  makeQ(
    223,
    '«Agar vaqtida yo‘lga chiqsak, poyezdga ulguramiz» gapi qanday ergash gapli qo‘shma gap?',
    [
      'shart ergash gapli qo‘shma gap',
      'payt ergash gapli qo‘shma gap',
      'natija ergash gapli qo‘shma gap',
      'o‘xshatish ergash gapli qo‘shma gap'
    ],
    0,
    1.1,
    '«Agar ... chiqsak» bosh gapdagi ish-harakatning bajarilish shartini ifodalaydi.'
  ),
  makeQ(
    224,
    '«Qancha qiyin bo‘lmasin, biz maqsadimizga yetdik» gapi qanday ergash gapli qo‘shma gap?',
    [
      'to‘siqsiz ergash gapli qo‘shma gap',
      'sabab ergash gapli qo‘shma gap',
      'payt ergash gapli qo‘shma gap',
      'aniqlovchi ergash gapli qo‘shma gap'
    ],
    0,
    1.9,
    'To‘siqqa qaramay bosh gapdagi harakat ro‘yobga chiqqanini bildirgani uchun to‘siqsiz ergash gapli qo‘shma gapdir.'
  ),
  makeQ(
    225,
    '«Shunday qattiq shamol turdiki, ko‘chadagi shoxlar sinib ketdi» gapi qanday ergash gapli qo‘shma gap?',
    [
      'natija (yoki miqdor-daraja) ergash gapli qo‘shma gap',
      'shart ergash gapli qo‘shma gap',
      'o‘rin ergash gapli qo‘shma gap',
      'maqsad ergash gapli qo‘shma gap'
    ],
    0,
    2.2,
    'Bosh gapdagi «shunday» ko‘rsatish olmoshi va «-ki» bog‘lovchisi orqali harakat darajasi va undan kelib chiqqan natija ifodalangan.'
  ),
  makeQ(
    226,
    '«Bahor keldi: daraxtlar gullay boshladi» gapi tuzilishiga ko‘ra qaysi turga kiradi?',
    [
      'bog‘lovchisiz qo‘shma gap',
      'ergashgan qo‘shma gap',
      'bog‘langan qo‘shma gap',
      'sodda gap'
    ],
    0,
    1.1,
    'Ikki sodda gap bog‘lovchilarsiz, faqat ohang (yozuvda ikki nuqta) orqali birikkan — bu bog‘lovchisiz qo‘shma gapdir.'
  ),
  makeQ(
    227,
    'Qaysi gapda ko‘chirma gap TO‘G‘RI tinish belgilari bilan berilgan?',
    [
      'Ustoz dedi: «Ilm — eng bebaho xazinadir».',
      'Ustoz dedi; «Ilm — eng bebaho xazinadir.»',
      'Ustoz dedi, «Ilm — eng bebaho xazinadir».',
      'Ustoz dedi — «Ilm — eng bebaho xazinadir»!'
    ],
    0,
    1.9,
    'Muallif gapi ko‘chirma gapdan oldin kelganda undan keyin ikki nuqta qo‘yiladi, ko‘chirma gap qo‘shtirnoqqa olinib, nuqta qo‘shtirnoqdan tashqariga qo‘yiladi.'
  ),
  makeQ(
    228,
    'Ko‘chirma gap muallif gapidan oldin kelgan o‘rinda qaysi tinish belgilari qo‘llanadi?',
    [
      '«Men bugun kutubxonaga boraman», — dedi Anvar.',
      '«Men bugun kutubxonaga boraman»: dedi Anvar.',
      '«Men bugun kutubxonaga boraman». — dedi Anvar.',
      '«Men bugun kutubxonaga boraman», dedi Anvar!'
    ],
    0,
    1.9,
    'Darak mazmunidagi ko‘chirma gap muallif gapidan oldin kelganda qo‘shtirnoqdan keyin vergul va tire qo‘yiladi, muallif gapi kichik harf bilan boshlanadi.'
  ),
  makeQ(
    229,
    '«Ustoz ertaga nazorat ishi bo‘lishini aytdi» gapi qanday gap?',
    [
      'o‘zlashtirma gap',
      'ko‘chirma gap',
      'atov gap',
      'so‘z-gap'
    ],
    0,
    1.1,
    'Birovning gapi aynan emas, mazmuni saqlangan holda muallif tomonidan qayta bayon qilingan — bu o‘zlashtirma gapdir.'
  ),
  makeQ(
    230,
    'Ko‘chirma gapni o‘zlashtirma gapga aylantirganda qaysi o‘zgarish yuz beradi?',
    [
      'undalma, undov va qo‘shtirnoqlar tushib qoladi, shaxs olmoshlari o‘zgaradi',
      'faqat ikki nuqta tirega almashadi',
      'hech qanday grammatik o‘zgarish bo‘lmaydi',
      'barcha so‘zlar ko‘plik shakliga o‘tadi'
    ],
    0,
    1.9,
    'O‘zlashtirma gapda ko‘chirma gapga xos qo‘shtirnoq, undalma va undovlar olib tashlanib, shaxs olmoshlari va fe’l kesim III shaxsga muvofiq o‘zgaradi.'
  ),
  makeQ(
    231,
    'Qaysi gapda ikki nuqta qo‘yish qoidasi BUZILGAN?',
    [
      'Men: kecha bozordan olma, nok va uzum sotib oldim.',
      'Stolda hamma anjom bor edi: qalam, daftar, chizg‘ich.',
      'Otam shunday nasihat qildi: «Halol mehnat — baxt kaliti».',
      'Kechikishimizning sababi shu edi: avtobus buzilib qoldi.'
    ],
    0,
    1.9,
    '«Men» egasidan keyin hech qanday umumlashtiruvchi so‘z yoki izoh yo‘q, shuning uchun ikki nuqta qo‘yish mutlaqo xatodir.'
  ),
  makeQ(
    232,
    'Qaysi gapda tire noto‘g‘ri qo‘yilgan?',
    [
      'O‘quvchi — bugun darsga juda erta keldi.',
      'Bilim — qorong‘u yo‘ldagi chiroqdir.',
      'O‘qish, yozish, sanash — barchasi muhim ko‘nikmadir.',
      'Toshkent — Samarqand poyezdi o‘z vaqtida jo‘nadi.'
    ],
    0,
    1.1,
    'Birinchi gapda «O‘quvchi» egasi bilan «keldi» fe’l kesimi orasida tire qo‘yilmaydi.'
  ),
  makeQ(
    233,
    'Nuqtali vergul (;) qaysi vaziyatda qo‘llanadi?',
    [
      'tarkibida vergullari bor bo‘lgan bog‘lovchisiz qo‘shma gap qismlari orasida',
      'faqat gap oxirida so‘roq ohangini berish uchun',
      'undalmani gapdan ajratish uchun',
      'ega va ot kesim orasida'
    ],
    0,
    1.9,
    'Ichida o‘z vergullari bor bo‘lgan kengaytirilgan uyushgan bo‘laklar yoki bog‘lovchisiz qo‘shma gap qismlarini ajratish uchun nuqtali vergul qo‘yiladi.'
  ),
  makeQ(
    234,
    'Qaysi gapda vergul qo‘yilishi SHART?',
    [
      'Ustoz albatta bu ishni qadrlaydi.',
      'Bugun havo ochiq va quyoshli bo‘ldi.',
      'Men ertaga buvimnikiga bormoqchiman.',
      'Bog‘bon daraxtlarga ko‘p suv quydi.'
    ],
    0,
    1.9,
    '«albatta» kirish so‘zi gap o‘rtasida kelgani uchun ikki tomondan vergul bilan ajratilishi shart: «Ustoz, albatta, bu ishni qadrlaydi».'
  ),
  makeQ(
    235,
    '«Ey Vatan, sening quchog‘ingda ulg‘aydim!» gapida vergul nima uchun qo‘yilgan?',
    [
      'undalmani ajratish uchun',
      'kirish so‘zni ajratish uchun',
      'uyushgan bo‘laklarni ajratish uchun',
      'ergash gapni bosh gapdan ajratish uchun'
    ],
    0,
    1.1,
    '«Ey Vatan» undalmasi asosiy gapdan vergul bilan ajratilgan.'
  ),
  makeQ(
    236,
    '«Qor yog‘di, ammo havo uncha sovimadi» gapida vergul qaysi qoida asosida qo‘yilgan?',
    [
      'zidlov bog‘lovchisidan oldin qo‘shma gap qismlarini ajratish uchun',
      'undalmani ajratish uchun',
      'kiritma gapni ajratish uchun',
      'ajratilgan aniqlovchini belgilash uchun'
    ],
    0,
    1.1,
    '«ammo, lekin, biroq» zidlov bog‘lovchilaridan oldin vergul qo‘yiladi.'
  ),
  makeQ(
    237,
    'O‘zbek tilining funksional nutq uslublari nechta va ular qaysilar?',
    [
      '5 ta: so‘zlashuv, badiiy, rasmiy-idoraviy, ilmiy, publitsistik',
      '3 ta: og‘zaki, yozma, aralash',
      '4 ta: she’riy, nasriy, dramatik, epik',
      '2 ta: adabiy va sheva'
    ],
    0,
    1.1,
    'Hozirgi o‘zbek adabiy tilida 5 ta funksional uslub farqlanadi: so‘zlashuv, badiiy, rasmiy-idoraviy, ilmiy va publitsistik uslublar.'
  ),
  makeQ(
    238,
    '«Ariza», «buyruq», «shartnoma», «tushuntirish xati» qaysi nutq uslubiga xos hujjat turlari?',
    [
      'rasmiy-idoraviy uslub',
      'publitsistik uslub',
      'ilmiy uslub',
      'badiiy uslub'
    ],
    0,
    1.1,
    'Rasmiy hujjatlar qoliplashgan iboralar, aniqlik va hissiy bo‘yoqsizligi bilan rasmiy-idoraviy uslubga kiradi.'
  ),
  makeQ(
    239,
    '«Uchburchakning ichki burchaklari yig‘indisi 180° ga teng» jumlasi qaysi nutq uslubiga xos?',
    [
      'ilmiy uslub',
      'badiiy uslub',
      'so‘zlashuv uslubi',
      'rasmiy uslub'
    ],
    0,
    1.1,
    'Atamalar («uchburchak», «ichki burchak») va qat’iy mantiqiy aniqlik ilmiy uslub belgilaridir.'
  ),
  makeQ(
    240,
    'Gazeta-jurnal maqolalari, tele-radio sharhlar, dolzarb ijtimoiy chaqiriqlar qaysi uslubga mansub?',
    [
      'publitsistik uslub',
      'rasmiy-idoraviy uslub',
      'ilmiy uslub',
      'so‘zlashuv uslubi'
    ],
    0,
    1.1,
    'Ijtimoiy-siyosiy dolzarb mavzularni keng omma uchun ta’sirchan yoritish publitsistik uslub vazifasidir.'
  ),
  makeQ(
    241,
    'Badiiy uslubning eng asosiy ajralib turuvchi xususiyati qaysi?',
    [
      'obrazlilik, hissiy-ekspressivlik va tasviriy vositalarga boylik',
      'qoliplashgan qonun-qoida bandlaridan iboratlik',
      'faqat formula va terminlarga tayanish',
      'to‘liqsiz dialoglar bilan cheklanish'
    ],
    0,
    1.1,
    'Badiiy uslub o‘quvchida estetik zavq va his-tuyg‘u uyg‘otish uchun metafora, tashbeh, sifatlash kabi badiiy vositalardan keng foydalanadi.'
  ),
  makeQ(
    242,
    'Qaysi gap so‘zlashuv uslubiga xos?',
    [
      '— Hoy, bugun kechqurun biznikiga o‘tasizmi-a?',
      'Mazkur qaror e’lon qilingan kundan boshlab kuchga kiradi.',
      'Suv 100°C haroratda qaynash jarayoniga o‘tadi.',
      'Yurtimizning barcha hududlarida keng ko‘lamli bunyodkorlik ishlari davom etmoqda.'
    ],
    0,
    1.1,
    'Undov so‘z, qisqartma-erkin tuzilish va dialogik ohang («Hoy, o‘tasizmi-a?») so‘zlashuv uslubiga xos.'
  ),
  makeQ(
    243,
    'Qaysi gapda so‘z tartibi (inversiya) badiiy ta’sirchanlik yaratish uchun o‘zgartirilgan?',
    [
      'Qaydadir uzoqda eshitildi mayin qo‘shiq sadosi.',
      'Mayin qo‘shiq sadosi uzoqda eshitildi.',
      'Men kecha kutubxonadan ikkita kitob oldim.',
      'O‘quvchilar sinfxonada darsga tayyorgarlik ko‘rishdi.'
    ],
    0,
    1.9,
    'Odatda kesim gap oxirida keladi. Kesimning («eshitildi») egadan oldinga o‘tkazilishi inversiya (o‘zgargan tartib) bo‘lib, badiiy ifodaviylikni kuchaytiradi.'
  ),
  makeQ(
    244,
    'Qaysi gapda uslubiy xatolik (ortiqcha so‘z takrori — pleonazm) mavjud?',
    [
      'U o‘zining shaxsiy avtobiografiyasini o‘qib berdi.',
      'Men kecha yangi qiziqarli kitob sotib oldim.',
      'Sinfimiz o‘quvchilari musobaqada g‘olib bo‘ldilar.',
      'Kuz kelishi bilan bog‘larda hosil yig‘imi boshlandi.'
    ],
    0,
    1.9,
    '«avtobiografiya» so‘zining o‘zi «shaxsiy tarjimayi hol» degan ma’noni anglatadi; uning oldiga «o‘zining shaxsiy» qo‘shish ortiqcha takrordir (pleonazm).'
  ),
  makeQ(
    245,
    'Rasmiy ish qog‘ozlaridan «Tavsifnoma» da nima aks ettiriladi?',
    [
      'biror shaxsning o‘qish, mehnat faoliyati va axloqiy fazilatlari',
      'xodimning o‘z xohishiga ko‘ra ishdan ketish iltimosi',
      'do‘kondan sotib olingan mahsulotlar ro‘yxati',
      'yig‘ilishda qabul qilingan qarorlar bayoni'
    ],
    0,
    1.9,
    'Tavsifnomada xodim yoki o‘quvchining mehnat/o‘qish faoliyati, jamoatchilikdagi o‘rni va shaxsiy fazilatlari xolis yoritiladi.'
  ),
  makeQ(
    246,
    'Qaysi gapda «bosh bo‘laklar moslashuvi» ga oid uslubiy xato bor?',
    [
      'Barcha o‘quvchilar darsni diqqat bilan tingladim.',
      'O‘quvchilar darsni diqqat bilan tingladilar.',
      'Men darsni diqqat bilan tingladim.',
      'Biz darsni diqqat bilan tingladik.'
    ],
    0,
    1.1,
    'Ega III shaxs ko‘plikda («o‘quvchilar»), kesim esa I shaxs birlikda («tingladim») — ega va kesim o‘zaro moslashmagan.'
  ),
  makeQ(
    247,
    'Qaysi gapda qo‘shma gapning ergash gapi bosh gapdan OLDIN kelgan?',
    [
      'Quyosh chiqqach, dalalarda ish qizib ketdi.',
      'Biz ertaga safarga chiqamiz, chunki vaqtimiz kam qoldi.',
      'U shunday gapirdiki, hamma lol qoldi.',
      'Men ishonamanki, siz albatta g‘olib bo‘lasiz.'
    ],
    0,
    1.9,
    '«Quyosh chiqqach» payt ergash gapi bosh gapdan («dalalarda ish qizib ketdi») oldin kelgan. Qolganlarida ergash gap bosh gapdan keyin joylashgan.'
  )
];
