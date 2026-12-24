import { makeQ } from './helpers.js';

export const PART3_MORFOLOGIYA = [
  makeQ(
    142,
    'Qaysi qatordagi barcha so‘zlar tarkibiga ko‘ra yasama so‘zlardir?',
    [
      'bog‘bon, do‘stlik, yozuvchi',
      'kitob, daftar, qalam',
      'ota-ona, aka-uka, opa-singil',
      'oshqozon, belbog‘, qo‘lqop'
    ],
    0,
    1.1,
    '«bog‘-bon», «do‘st-lik», «yoz-uvchi» so‘zlari so‘z yasovchi qo‘shimchalar (-bon, -lik, -uvchi) yordamida hosil bo‘lgan yasama so‘zlardir.'
  ),
  makeQ(
    143,
    '«Ishchilarimizdan» so‘zining morfemik (qo‘shimchalar) tarkibi qaysi javobda TO‘G‘RI ko‘rsatilgan?',
    [
      'asos + so‘z yasovchi + ko‘plik + egalik + chiqish kelishigi',
      'asos + lug‘aviy shakl + so‘z yasovchi + kelishik',
      'asos + ikkita so‘z yasovchi + egalik',
      'asos + sintaktik shakl + lug‘aviy shakl'
    ],
    0,
    1.9,
    '«ish» (asos) + «-chi» (so‘z yasovchi) + «-lar» (ko‘plik — lug‘aviy shakl) + «-imiz» (egalik — sintaktik shakl) + «-dan» (chiqish kelishigi — sintaktik shakl).'
  ),
  makeQ(
    144,
    'Qaysi so‘zda ketma-ket ikkita so‘z yasovchi qo‘shimcha qatnashgan?',
    [
      'bilimdon',
      'kitoblarimiz',
      'yozmoqchi',
      'maktabdan'
    ],
    0,
    1.9,
    '«bil» (asos) + «-im» (1-so‘z yasovchi → bilim) + «-don» (2-so‘z yasovchi → bilimdon).'
  ),
  makeQ(
    145,
    'Qaysi qo‘shimcha lug‘aviy shakl yasovchi qo‘shimcha hisoblanadi?',
    [
      '-roq (sifatning qiyosiy daraja qo‘shimchasi)',
      '-ni (tushum kelishigi qo‘shimchasi)',
      '-imiz (egalik qo‘shimchasi)',
      '-man (shaxs-son qo‘shimchasi)'
    ],
    0,
    1.9,
    '«-roq» qo‘shimchasi so‘zning lug‘aviy ma’nosiga noziklik qo‘shib, uni boshqa so‘zga bog‘lamaydi — bu lug‘aviy shakl yasovchi qo‘shimchadir. Kelishik, egalik va shaxs-son esa sintaktik shakl yasovchilardir.'
  ),
  makeQ(
    146,
    '«Toshbaqa», «oybolta», «karnaygul» so‘zlari tuzilishiga ko‘ra qaysi turga kiradi?',
    [
      'qo‘shma so‘zlar',
      'juft so‘zlar',
      'takroriy so‘zlar',
      'sodda yasama so‘zlar'
    ],
    0,
    1.1,
    'Ikki mustaqil asosning birikib, bitta yaxlit ma’no bildirishidan hosil bo‘lgan bu so‘zlar qo‘shma so‘zlardir.'
  ),
  makeQ(
    147,
    'Qaysi qatorda faqat mavhum otlar berilgan?',
    [
      'sevgi, sadoqat, tinchlik, jasorat',
      'stol, stul, kitob, deraza',
      'shamol, yomg‘ir, qor, do‘l',
      'shifokor, muallim, dehqon, rassom'
    ],
    0,
    1.1,
    '«sevgi, sadoqat, tinchlik, jasorat» — sezgi a’zolari bilan idrok qilinmaydigan, tafakkur orqali anglashiladigan mavhum otlardir.'
  ),
  makeQ(
    148,
    '«-lar» qo‘shimchasi qaysi gapda ko‘plikni emas, hurmat ma’nosini ifodalagan?',
    [
      'Buvim bu yil sakson yoshga kirdilar.',
      'Bog‘da turfa gullar ochilib yotibdi.',
      'O‘quvchilar yangi darsliklarni oldilar.',
      'Kutubxonaga ko‘p kitoblar keltirildi.'
    ],
    0,
    1.1,
    '«Buvim ... kirdilar» gapida ega birlikda (bitta kishi), ammo «-lar» hurmat ma’nosini ifodalash uchun qo‘llangan.'
  ),
  makeQ(
    149,
    '«Dadangning do‘sti» birikmasida ajratib ko‘rsatilmagan «-ning» va «-i» qo‘shimchalari mos ravishda qanday qo‘shimchalar?',
    [
      'qaratqich kelishigi va III shaxs egalik qo‘shimchasi',
      'tushum kelishigi va sifat yasovchi qo‘shimcha',
      'chiqish kelishigi va ko‘plik qo‘shimchasi',
      'o‘rin-payt kelishigi va so‘z yasovchi qo‘shimcha'
    ],
    0,
    1.1,
    '«dadamning/dadangning» dagi «-ning» qaratqich kelishigi, «do‘sti» dagi «-i» III shaxs birlik egalik qo‘shimchasidir.'
  ),
  makeQ(
    150,
    'Qaysi gapda tushum kelishigi belgili holda qo‘llangan?',
    [
      'Men bu hikoyani juda tez o‘qib chiqdim.',
      'Onam dasturxonga issiq non qo‘ydilar.',
      'Bog‘bon bog‘da olma terdi.',
      'Uka singlisiga ertak aytib berdi.'
    ],
    0,
    1.1,
    '«hikoyani» so‘zida tushum kelishigi qo‘shimchasi «-ni» ochiq (belgili) holda qo‘llangan; qolgan gaplarda non, olma, ertak belgisiz tushum kelishigida.'
  ),
  makeQ(
    151,
    'Qaysi qatordagi barcha so‘zlar ot yasovchi «-zor» qo‘shimchasiga ega bo‘lib, o‘rin otini yasagan?',
    [
      'gulzor, paxtazor, o‘rikzor',
      'tezkor, mehnatkor, san’atkor',
      'yozuvchi, o‘qituvchi, haydovchi',
      'temirchilik, duradgorlik, tikuvchilik'
    ],
    0,
    1.1,
    '«-zor» qo‘shimchasi narsa-o‘simlik mo‘l bo‘lgan joyni (o‘rin otini) yasaydi: gulzor, paxtazor, o‘rikzor.'
  ),
  makeQ(
    152,
    '«Barcha qushlar janubga uchib ketdi» gapida «janubga» so‘zi qaysi kelishikda?',
    [
      'jo‘nalish kelishigida',
      'chiqish kelishigida',
      'o‘rin-payt kelishigida',
      'qaratqich kelishigida'
    ],
    0,
    1.1,
    '«Qayerga?» so‘rog‘iga javob bo‘lgan «janubga» so‘zi «-ga» jo‘nalish kelishigidadir.'
  ),
  makeQ(
    153,
    'Qaysi qatorda faqat kichraytirish-erkalash qo‘shimchalari bilan shakllangan otlar berilgan?',
    [
      'qizaloq, bolakay, qo‘zichoq',
      'guldon, qalamdon, tuzdon',
      'bog‘bon, darvozabon, saroybon',
      'bilim, oqim, bosim'
    ],
    0,
    1.9,
    '«-aloq», «-kay», «-choq» otning lug‘aviy shakl yasovchi kichraytirish-erkalash qo‘shimchalaridir.'
  ),
  makeQ(
    154,
    'Qaysi qatorda sifatning faqat nisbiy sifatlardan iborat guruhi berilgan?',
    [
      'temir (darvoza), yog‘och (eshik), yozgi (kiyim)',
      'oq, qora, shirin, achchiq',
      'katta, kichik, baland, past',
      'go‘zal, mehribon, aqlli, kamtar'
    ],
    0,
    1.9,
    'Darajalanmaydigan, narsaning boshqa narsaga, materialga yoki paytga munosabatini bildiruvchi sifatlar nisbiy sifatlar deyiladi («temir, yog‘och, yozgi»).'
  ),
  makeQ(
    155,
    '«Qip-qizil», «juda baland», «eng yaxshi» birikmalarida sifatning qaysi darajasi ifodalangan?',
    [
      'orttirma daraja',
      'ozaytirma daraja',
      'qiyosiy daraja',
      'oddiy daraja'
    ],
    0,
    1.1,
    'Belgining me’yordan ortiqligini ko‘rsatuvchi takroriy kuchaytirish («qip-qizil») hamda «juda», «eng» ravishlari orttirma daraja hosil qiladi.'
  ),
  makeQ(
    156,
    'Qaysi qatordagi sifatlarning barchasi ozaytirma darajada?',
    [
      'qizg‘ish, sarg‘imtir, ko‘kimtir',
      'qizilroq, kattaroq, kichikroq',
      'yam-yashil, sap-sariq, o‘ta aqlli',
      'tiniq, shirin, issiq'
    ],
    0,
    1.1,
    '«-ish», «-mtir», «-imtir» qo‘shimchalari rang-belgining kamroqligini bildirib, ozaytirma darajani yasaydi.'
  ),
  makeQ(
    157,
    'Qaysi gapda sifat otlashib (substantivatsiyalanib) ega vazifasida kelgan?',
    [
      'Bilimli mingni yiqar, bilagi zo‘r — birni.',
      'Keng ko‘chadan katta avtobus o‘tdi.',
      'Shirin olma bog‘dagi eng yaxshi meva edi.',
      'Men baland daraxtning soyasida dam oldim.'
    ],
    0,
    1.9,
    '«Bilimli (odam)» sifat bo‘lib, ot o‘rnida qo‘llangan (otlashgan) va gapda ega vazifasini bajargan.'
  ),
  makeQ(
    158,
    '«Uchtadan», «beshtadan», «o‘ntadan» so‘zlari sonning qaysi ma’no turiga kiradi?',
    [
      'taqsim son',
      'chama son',
      'jamlovchi son',
      'dona son'
    ],
    0,
    1.1,
    '«-tadan» qo‘shimchasi narsalarning teng bo‘lib taqsimlanishini bildiruvchi taqsim son yasaydi.'
  ),
  makeQ(
    159,
    'Qaysi qatordagi sonlarning barchasi jamlovchi sonlardir?',
    [
      'ikkov, uchov, to‘rtala',
      'ikkinchi, uchinchi, to‘rtinchi',
      'o‘nlab, yuzlab, minglarcha',
      'uchta, beshta, yettita'
    ],
    0,
    1.1,
    '«-ov» va «-ala» qo‘shimchalari shaxslarni jamlab ko‘rsatuvchi jamlovchi sonlarni hosil qiladi (ikkov, uchov, to‘rtala).'
  ),
  makeQ(
    160,
    '«Yuzlab», «yigirmatacha», «o‘n-o‘n besh» so‘zlari qaysi son turiga mansub?',
    [
      'chama son',
      'kasr son',
      'taqsim son',
      'tartib son'
    ],
    0,
    1.1,
    'Miqdorni taxminan, chamalab bildiruvchi bu so‘zlar chama sonlardir.'
  ),
  makeQ(
    161,
    'Rim raqamlari va oylar bilan kelgan sanalarda tartib son qo‘shimchasi qanday yoziladi?',
    [
      'Rim raqamidan keyin chiziqcha qo‘yilmaydi (XXI asr), arab raqamidan keyin qo‘yiladi (1-sentabr).',
      'Rim raqamidan keyin ham chiziqcha qo‘yiladi (XXI-asr)',
      'arab raqamidan keyin hech qachon chiziqcha qo‘yilmaydi',
      'har doim ikkita chiziqcha qo‘yiladi'
    ],
    0,
    1.9,
    'Imlo qoidasiga ko‘ra arab raqamlaridan keyin «-» chiziqcha qo‘yiladi (1-sentabr, 5-sinf), Rim raqamlaridan keyin esa chiziqcha qo‘yilmaydi (XXI asr, IX bob).'
  ),
  makeQ(
    162,
    'Qaysi gapda hisob so‘zi (numerativ) ishtirok etgan?',
    [
      'Do‘kondan uch kilogramm olma va ikki tup ko‘chat oldik.',
      'Maktab hovlisida yigirmata daraxt bor.',
      'Sinfimizda o‘ttiz besh o‘quvchi tahsil oladi.',
      'U birinchi o‘rinni egallab, oltin medal oldi.'
    ],
    0,
    1.9,
    '«kilogramm» (o‘lchov) va «tup» (dona-hisob so‘zi) miqdor sonlari bilan kelib, hisob so‘zi (numerativ) vazifasini bajargan.'
  ),
  makeQ(
    163,
    'Qaysi qatorda faqat belgilash olmoshlari berilgan?',
    [
      'hamma, barcha, bari, har kim',
      'kim, nima, qanday, qancha',
      'hech kim, hech nima, hech qachon',
      'allakim, allanima, biror, allaqanday'
    ],
    0,
    1.1,
    '«hamma, barcha, bari, har kim» — narsa va shaxslarni jamlab yoki ajratib belgilovchi belgilash olmoshlaridir.'
  ),
  makeQ(
    164,
    '«Bu», «shu», «u», «o‘sha» ko‘rsatish olmoshlariga jo‘nalish, o‘rin-payt va chiqish kelishiklari qo‘shilganda qanday tovush o‘zgarishi yuz beradi?',
    [
      'bitta «n» tovushi orttiriladi (bunga, shunda, undan)',
      'bitta «y» tovushi orttiriladi (buyga, shuyga)',
      'unli tovush tushib qoladi',
      'hech qanday o‘zgarish bo‘lmaydi'
    ],
    0,
    1.9,
    'Ko‘rsatish olmoshlariga -ga, -da, -dan qo‘shilganda o‘zak va qo‘shimcha orasida bitta «n» orttiriladi: bunga, shunda, undan, o‘shanga.'
  ),
  makeQ(
    165,
    '«Men» va «sen» kishilik olmoshlariga qaratqich kelishigi qo‘shilganda qanday o‘zgarish sodir bo‘ladi?',
    [
      'bitta «n» tovushi tushib qoladi (mening, sening)',
      'bitta «n» tovushi ortadi (menning, senning)',
      '«e» unlisi «i» ga almashadi',
      'hech qanday tovush o‘zgarmaydi'
    ],
    0,
    1.1,
    '«men + ning → mening», «sen + ning → sening» tarzida bitta «n» tovushi tushib qoladi (tushum kelishigida ham: meni, seni).'
  ),
  makeQ(
    166,
    'Qaysi gapda gumon olmoshi ishtirok etgan?',
    [
      'Eshikni allakim taqillatgandek bo‘ldi.',
      'Hech kim bu savolga javob bera olmadi.',
      'Hamma o‘quvchilar zalga yig‘ildilar.',
      'Men o‘z ishimni vaqtida tugatdim.'
    ],
    0,
    1.1,
    '«allakim» noaniq shaxsni bildiruvchi gumon olmoshidir («hech kim» — bo‘lishsizlik, «hamma» — belgilash, «o‘z» — o‘zlik).'
  ),
  makeQ(
    167,
    'Qaysi gapda «o‘zlik» olmoshi qatnashgan?',
    [
      'Har bir inson o‘z xatosini anglashi kerak.',
      'U kecha kutubxonadan qiziqarli kitob oldi.',
      'Biz ertaga shahar bo‘ylab sayohatga chiqamiz.',
      'Qaysi kitobni o‘qishni maslahat berasiz?'
    ],
    0,
    1.1,
    'O‘zbek tilida o‘zlik olmoshi «o‘z» so‘zidir («o‘z xatosini»).'
  ),
  makeQ(
    168,
    'Qaysi qatordagi barcha fe’llar o‘timli fe’llardir?',
    [
      'o‘qimoq, yozmoq, ko‘rmoq, sotmoq',
      'uxlamoq, kulmoq, yig‘lamoq, yurmoq',
      'turmoq, o‘tirmoq, yotmoq, bormoq',
      'qaytmoq, uchmoq, shoshmoq, oqmoq'
    ],
    0,
    1.9,
    'Tushum kelishigidagi (-ni) so‘zni talab qila oladigan fe’llar o‘timli fe’llardir: (kitobni) o‘qimoq, (xatni) yozmoq, (do‘stni) ko‘rmoq, (molni) sotmoq.'
  ),
  makeQ(
    169,
    '«Yozildi», «qurildi», «ochildi» fe’llari fe’lning qaysi nisbatida?',
    [
      'majhul nisbatda',
      'o‘zlik nisbatda',
      'orttirma nisbatda',
      'birgalik nisbatda'
    ],
    0,
    1.1,
    'Harakatni bajaruvchi noma’lum bo‘lib, harakat obyektning o‘ziga o‘tganini bildiradigan bu shakllar majhul nisbatdagi fe’llardir.'
  ),
  makeQ(
    170,
    'Qaysi gapda o‘zlik nisbatidagi fe’l qo‘llangan?',
    [
      'Qizcha bayramga chiroyli kiyinib, oynaga qarandi.',
      'Yangi maktab binosi bir yilda qurildi.',
      'O‘quvchilar devoriy gazeta chiqarishdi.',
      'Ona bolasiga issiq choy damlatdi.'
    ],
    0,
    1.9,
    '«kiyinib» va «qarandi» fe’llarida harakat bajaruvchining (qizchaning) o‘ziga qaytgan — bu o‘zlik nisbati. («qurildi» — majhul, «chiqarishdi» — birgalik, «damlatdi» — orttirma).'
  ),
  makeQ(
    171,
    '«O‘qitdi», «yozdirdi», «kuldirgan» fe’llari qaysi nisbat shakllari bilan yasalgan?',
    [
      'orttirma nisbat (-t, -dir)',
      'majhul nisbat (-l, -il)',
      'o‘zlik nisbat (-n, -in)',
      'birgalik nisbat (-sh, -ish)'
    ],
    0,
    1.1,
    '«-t», «-dir» qo‘shimchalari harakatning boshqa bir shaxs orqali bajarilishini bildiruvchi orttirma nisbatni hosil qiladi.'
  ),
  makeQ(
    172,
    '«Barcha do‘stlar birlashib, daraxt ekishdi» gapidagi «ekishdi» fe’li qaysi nisbatda?',
    [
      'birgalik nisbatda',
      'majhul nisbatda',
      'o‘zlik nisbatda',
      'aniq nisbatda'
    ],
    0,
    1.1,
    'Harakatning bir necha shaxs tomonidan birgalikda bajarilganini bildiruvchi «-ish» qo‘shimchasi birgalik nisbatini hosil qilgan.'
  ),
  makeQ(
    173,
    '«Agar vaqtida kelsang, birga dars tayyorlaymiz» gapidagi «kelsang» fe’li qaysi maylda?',
    [
      'shart maylida',
      'buyruq-istak maylida',
      'ijro (aniqlik) maylida',
      'shaxs-son mayli (bunday mayl yo‘q)'
    ],
    0,
    1.1,
    '«-sa» qo‘shimchasi bilan yasalgan «kelsang» fe’li shart maylidadir.'
  ),
  makeQ(
    174,
    'Qaysi gapda buyruq-istak maylidagi fe’l qo‘llangan?',
    [
      'Keling, bugun kutubxonaga birga boraylik.',
      'Men kecha bu kitobni tugatdim.',
      'Agar yomg‘ir yog‘sa, uyda qolamiz.',
      'Ertaga havo iliq bo‘ladi.'
    ],
    0,
    1.1,
    '«Keling» va «boraylik» fe’llari iltimos, da’vat va istak ma’nosidagi buyruq-istak maylida qo‘llangan.'
  ),
  makeQ(
    175,
    '«O‘qigan edi», «kelgan edi» kabi fe’l shakllari qaysi zamon turini bildiradi?',
    [
      'uzoq o‘tgan zamon',
      'yaqin o‘tgan zamon',
      'hozirgi-kelasi zamon',
      'kelasi maqsad zamoni'
    ],
    0,
    1.9,
    '«-gan + edi» shakli nutq paytidan ancha ilgari bo‘lib o‘tgan ish-harakatni — uzoq o‘tgan zamonni ifodalaydi.'
  ),
  makeQ(
    176,
    'Qaysi qatorda hozirgi davom zamon fe’li berilgan?',
    [
      'o‘qiyapman, yozmoqdaman, kelyapti',
      'o‘qidim, yozdim, keldim',
      'o‘qimoqchiman, yozarman, keladi',
      'o‘qigan, yozgan, kelgan'
    ],
    0,
    1.1,
    '«-yap», «-moqda», «-yotir» qo‘shimchalari aynan nutq so‘zlanib turgan paytdagi harakatni — hozirgi davom zamonni bildiradi.'
  ),
  makeQ(
    177,
    '«U ertaga Toshkentga jo‘namoqchi» gapidagi «jo‘namoqchi» fe’li qaysi zamon turiga kiradi?',
    [
      'kelasi maqsad zamoni',
      'kelasi gumon zamoni',
      'hozirgi davom zamon',
      'o‘tgan zamon hikoya fe’li'
    ],
    0,
    1.9,
    '«-moqchi» qo‘shimchasi ish-harakatning kelajakda bajarilish maqsadini (kelasi maqsad zamonini) bildiradi.'
  ),
  makeQ(
    178,
    'Qaysi qatorda faqat sifatdoshlar berilgan?',
    [
      'o‘qigan, yozayotgan, keladigan',
      'o‘qib, yozgach, kelguncha',
      'o‘qish, yozmoq, keluv',
      'o‘qidi, yozdi, keldi'
    ],
    0,
    1.1,
    '«-gan», «-ayotgan», «-adigan» qo‘shimchalari harakatga xos belgini bildiruvchi sifatdosh shakllarini yasaydi.'
  ),
  makeQ(
    179,
    '«Kitobni o‘qib bo‘lgach, do‘stiga qaytardi» gapidagi «o‘qib» va «bo‘lgach» fe’llari qaysi vazifa shaklida?',
    [
      'ravishdosh',
      'sifatdosh',
      'harakat nomi',
      'sof fe’l'
    ],
    0,
    1.1,
    '«-b/-ib» va «-gach» qo‘shimchalari bilan yasalib, boshqa fe’lga ergashgan shakllar ravishdoshlardir.'
  ),
  makeQ(
    180,
    '«O‘qish — ulg‘ayish demakdir» gapida «o‘qish» va «ulg‘ayish» so‘zlari fe’lning qaysi vazifa shaklida?',
    [
      'harakat nomi',
      'sifatdosh',
      'ravishdosh',
      'buyruq mayli'
    ],
    0,
    1.1,
    '«-sh/-ish» qo‘shimchasi bilan yasalgan va ot kabi ega hamda kesim vazifasida kelgan fe’l shakllari harakat nomidir.'
  ),
  makeQ(
    181,
    'Qaysi gapda ko‘makchi fe’lli so‘z qo‘shilmasi mavjud?',
    [
      'Ustozning hikoyasini hamma diqqat bilan tinglab o‘tirdi.',
      'Biz maktabda yangi she’r yodladik.',
      'Bog‘bon bog‘ni suv bilan sug‘ordi.',
      'U tezda uyga qaytib, dars tayyorladi.'
    ],
    0,
    1.9,
    '«tinglab o‘tirdi» birikmasida «tinglab» yetakchi fe’l, «o‘tirdi» esa harakatning davomiyligini ifodalovchi ko‘makchi fe’ldir.'
  ),
  makeQ(
    182,
    'Qaysi qatordagi barcha so‘zlar payt ravishlari hisoblanadi?',
    [
      'bugun, indin, bultur, hamisha',
      'tez, asta, piyoda, mardona',
      'oldinda, orqada, yuqorida, ichkarida',
      'ancha, ozgina, ko‘p, xiyla'
    ],
    0,
    1.1,
    '«bugun, indin, bultur, hamisha» so‘zlari «qachon?» so‘rog‘iga javob bo‘luvchi payt ravishlaridir.'
  ),
  makeQ(
    183,
    '«Piyoda yurmoq», «mardona kurashmoq», «qahramonlarcha halok bo‘lmoq» birikmalaridagi ravishlar qaysi ma’no turiga kiradi?',
    [
      'holat (tarz) ravishi',
      'o‘rin ravishi',
      'payt ravishi',
      'miqdor-daraja ravishi'
    ],
    0,
    1.1,
    '«Qanday? Qay tarzda?» so‘rog‘iga javob beruvchi «piyoda, mardona, qahramonlarcha» so‘zlari holat (tarz) ravishlaridir.'
  ),
  makeQ(
    184,
    '«Ataylab», «jo‘rttaga», «qasddan» ravishlari qaysi ma’no turini ifodalaydi?',
    [
      'maqsad ravishi',
      'o‘rin ravishi',
      'payt ravishi',
      'miqdor ravishi'
    ],
    0,
    1.9,
    'Ish-harakatning bajarilish maqsadini («nima maqsadda?») bildiruvchi «ataylab, jo‘rttaga, qasddan» so‘zlari maqsad ravishlaridir.'
  ),
  makeQ(
    185,
    'Qaysi qatorda faqat sof ko‘makchilar berilgan?',
    [
      'bilan, uchun, kabi, sayin',
      'oldida, ostida, tagida, ustida',
      'va, hamda, ammo, lekin',
      'hatto, faqat, nahotki, axir'
    ],
    0,
    1.9,
    'Mustaqil ma’nosini butunlay yo‘qotgan, faqat yordamchi vazifada keluvchi «bilan, uchun, kabi, sayin» so‘zlari sof ko‘makchilardir. («oldida, ostida» — vazifadosh ot-ko‘makchilar).'
  ),
  makeQ(
    186,
    '«Kabi», «singari», «yanglig‘» ko‘makchilari gapda qanday ma’no munosabatini ifodalaydi?',
    [
      'o‘xshatish, qiyoslash',
      'sabab va maqsad',
      'chegara va vaqt',
      'vosita va hamkorlik'
    ],
    0,
    1.1,
    '«kabi, singari, yanglig‘» ko‘makchilari ikki narsa-hodisani o‘zaro o‘xshatish va qiyoslash ma’nosini beradi.'
  ),
  makeQ(
    187,
    'Qaysi bog‘lovchilar zidlov bog‘lovchilari guruhiga kiradi?',
    [
      'ammo, lekin, biroq',
      'va, hamda, -u/-yu',
      'yo, yoki, goh...goh',
      'chunki, zero, negaki'
    ],
    0,
    1.1,
    '«ammo, lekin, biroq» — o‘zaro qarama-qarshi fikrlarni bog‘lovchi teng bog‘lovchilarning zidlov turidir.'
  ),
  makeQ(
    188,
    '«Goh yomg‘ir yog‘ardi, goh quyosh charaqlardi» gapidagi «goh... goh» bog‘lovchisi qaysi turga kiradi?',
    [
      'ayiruv bog‘lovchisi',
      'biriktiruv bog‘lovchisi',
      'zidlov bog‘lovchisi',
      'ergashtiruvchi bog‘lovchi'
    ],
    0,
    1.1,
    '«yo...yo, yoki, goh...goh, dam...dam, ba’zan...ba’zan» ayiruv bog‘lovchilari hisoblanadi.'
  ),
  makeQ(
    189,
    '«Chunki», «shuning uchun», «agar», «toki» so‘zlari qaysi bog‘lovchi turiga mansub?',
    [
      'ergashtiruvchi bog‘lovchilar',
      'teng bog‘lovchilar',
      'ayiruv yuklamalari',
      'sof ko‘makchilar'
    ],
    0,
    1.1,
    'Ergash gapni bosh gapga tobelab bog‘laydigan bu so‘zlar ergashtiruvchi bog‘lovchilardir.'
  ),
  makeQ(
    190,
    'Qaysi qatorda faqat ayiruv va chegaralov yuklamalari berilgan?',
    [
      'faqat, yolg‘iz, -gina/-kina/-qina',
      '-mi, -chi, nahotki',
      'hatto, ham, -u/-yu',
      'aslo, sira, hech'
    ],
    0,
    1.9,
    '«faqat, yolg‘iz, -gina/-kina/-qina» biror narsani boshqalaridan ajratib ko‘rsatuvchi ayiruv-chegaralov yuklamalaridir.'
  ),
  makeQ(
    191,
    '«Nahotki u bu haqda hech narsa bilmasa?» gapidagi «nahotki» yuklamasi qaysi ma’no turiga kiradi?',
    [
      'so‘roq va taajjub yuklamasi',
      'inkor yuklamasi',
      'ayiruv yuklamasi',
      'o‘xshatish yuklamasi'
    ],
    0,
    1.1,
    '«nahotki» so‘roq va hayrat, taajjub ma’nosini ifodalovchi yuklamadir.'
  ),
  makeQ(
    192,
    'Qaysi gapda taqlid so‘z qo‘llangan?',
    [
      'Qars etib daraxt shoxi sindi va hamma cho‘chib ketdi.',
      'Oh, qanday go‘zal bahor tongi otdi!',
      'Ehtimol, bugun kechqurun qor yog‘ar.',
      'Albatta, biz bu vazifani o‘z vaqtida bajaramiz.'
    ],
    0,
    1.1,
    '«qars» so‘zi tabiatdagi qattiq tovushga taqlid qilib aytilgan sof taqlid so‘zdir. («Oh» — undov, «ehtimol, albatta» — modal so‘z).'
  ),
  makeQ(
    193,
    '«Yalt-yult», «lip-lip», «milt-milt» so‘zlari taqlid so‘zlarning qaysi turiga kiradi?',
    [
      'holatga (obrazga) taqlid so‘zlar',
      'tovushga taqlid so‘zlar',
      'his-hayajon undovlari',
      'modal so‘zlar'
    ],
    0,
    1.9,
    'Ko‘z bilan ko‘riladigan yorug‘lik, harakat va ko‘rinishga taqlid qiluvchi «yalt-yult, lip-lip, milt-milt» so‘zlari holatga (obrazga) taqlid so‘zlardir.'
  ),
  makeQ(
    194,
    'Qaysi qatorda faqat gumon va taxmin ma’nosini bildiruvchi modal so‘zlar berilgan?',
    [
      'ehtimol, balki, shekilli, chamasi',
      'albatta, shubhasiz, so‘zsiz, haqiqatan',
      'afsuski, essiz, xayriyatki',
      'demak, xullas, binobarin'
    ],
    0,
    1.9,
    '«ehtimol, balki, shekilli, chamasi» so‘zlari so‘zlovchining fikrga gumon/taxmin munosabatini ifodalaydigan modal so‘zlardir.'
  )
];
