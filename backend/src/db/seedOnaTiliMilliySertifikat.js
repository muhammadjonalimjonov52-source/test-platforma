import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase, getDb, runInTransaction } from './database.js';
import { ONA_TILI_EXTRA_265 } from './banks/onaTili/index.js';

const __filename = fileURLToPath(import.meta.url);

function opts(items, correctLabel) {
  const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
  return items.map((text, idx) => ({
    label: labels[idx],
    option_text: text,
    is_correct: labels[idx] === correctLabel
  }));
}

const MERKURIY_PASSAGE = [
  'Matn (Merkuriy sayyorasi):',
  'Quyosh tizimidagi eng kichik sayyora — Merkuriy. Sayyora Rim xudosi Merkuriy nomi bilan atalgan. Merkuriyni kuzatgan birinchi astronom Galiley Galelio edi. [1]Merkuriyning o‘ziga xos jihatlaridan biri boshqa barcha sayyoralardan kichik ekanligidir. Merkuriy atmosferasining asosiy kimyoviy elementi geliy bo‘lganligi bois u yulduz singari yorqin. Oddiy teleskop yordamida ham ushbu ajoyib sayyorani ko‘rish mumkin. Ertalab Quyosh chiqqanida yoki kechqurun Quyosh botishida esa teleskopsiz ham kuzatish mumkin. Merkuriy Quyoshga boshqa sayyoralardan ko‘ra yaqin. U Yerga nisbatan yetti barobar ko‘p Quyosh energiyasini oladi. [2]Merkuriy yuzasi Oy yuzasiga o‘xshaydi: ko‘p sonli kraterlar mavjud, ularning ba’zilari ancha chuqur. Astronomlar Merkuriyning yadrosida temir mavjud degan taxminni ilgari surgan edilar. Keyinchalik esa Merkuriy yadrosida temirning ulushi boshqa sayyoralarga qaraganda yuqori ekanligi aniqlandi.',
  'Merkuriy o‘zining magnit maydoniga ega, ammo Yerdan bir necha marta kuchsizroq. Bu shuni ko‘rsatadiki, yadro suyuq bo‘lishi mumkin. Merkuriyda tabiiy yo‘ldoshlar yo‘q. Orbitada sayyora notekis harakat qiladi. Merkuriyda bo‘lish va Quyoshga qarash imkoni bo‘lganida edi, uning teskari yo‘nalishda harakat qilishini ko‘rish mumkin bo‘lar edi. [3]Bu tabiiy jarayon afsonalarda Joshuaning Quyoshni to‘xtatgani voqeasi bilan izohlanadi.',
  'Sayyora evolyutsiyasiga Quyosh katta ta’sir ko‘rsatdi. Taxminan bir asr oldin Merkuriy sirtining yarmi muntazam issiq bo‘ladi degan faraz paydo bo‘lgan edi, chunki sayyoraning bir tomoni doimo Quyoshga qarab turadi. Ammo bu da’vo noto‘g‘ri edi. Merkuriy kuchsiz tortishish kuchiga ega. Atmosferaning siyrakligi sayyorani meteoritlar, shamollar va boshqa tabiat hodisalariga qarshi himoyasiz qiladi. Merkuriyning kometaga o‘xshash dumi bor. Uning uzunligi 2,5 million km. Merkuriy tekis mintaqasi tufayli yosh deb qaraladi. Yuqori haroratga qaramay, sayyorada suv muzlarining ulkan zaxiralari mavjud. U chuqur kraterlar va qutbli nuqtalarning pastki qismida joylashgan. Muzlar hech qachon erimaydi, chunki baland devorlar ularni Quyosh nurlaridan to‘sib turadi. Ilgari Merkuriy Veneraning yo‘ldoshi degan gipoteza mavjud edi. [4]Merkuriy yil davomida Quyosh atrofida 4 marta va o‘z o‘qi atrofida 6 marta aylanadi. Radiusi kichik ekanligiga qaramay Merkuriyning massasi ulkan sayyoralardan, masalan Titan va Ganimedan ham ortiqdir. Bu katta yadroga ega ekanligi bilan bog‘liq.'
].join('\n\n');

const TANHO_QAYIQ_PASSAGE = [
  'Matn: TANHO QAYIQ (Orol bobodan dramatik rivoyat — qisqartma):',
  'Kechki payt. Hovli kimsasiz. Ota-o‘g‘il — qo‘lida «diplomat» portfel, bashang kiyingan Qalimbet, uning ortidan kundalik yengil-boshda Orol bobo kirib keladi.',
  'Orol bobo (qo‘l siltab): Qo‘y, Qalimbet, qarigan chog‘imda sarson qilib yurma odamni. O‘z uyim — o‘lan to‘shagim debdilar...',
  'Qalimbet: Hamma jihozi muhayyo! ... Hukumat bobo qurgan uni! Puli to‘lansa bas... Yurasizmi endi bu cho‘l-u biyobonda! El-ulus bizni ayb qilyapti-ku, otalari huv bir ovloqda qarovsiz qolib ketgan, deb...',
  'Orol bobo: Cho‘l-u yobon deysan... Onang mana shu yerda yotibdi, bobo-momolaring shu yerda... Bu yoqda qayiqlarim, Orol...',
  'Qalimbet: O‘zingiz bilasiz-ku, ota, u endi hech qachon o‘zaniga qaytmaydi, to‘lmaydi. Qayiqlaringiz ham birovga keraksiz...',
  'Orol bobo: Chunki baring foydani ko‘zlaysan! Orol g‘irrom emas, senlar g‘irrom, ha! Xudo senlarga insof bergan kuni u o‘z-o‘zidan suvga to‘ladi! ... Mabodo bir kun ajalim yetib, suv kelganini ko‘rmay ketar bo‘lsam, jasadimni qayiqqa solib, Orolga eltib tashlaysan! Mayli, baliqlarga yem bo‘lay!',
  '[1] Qalimbet (sapchib tushgudek): Iye-iye, ota, bu nima deganingiz?! Axir, musulmonchiligimiz qayoqda qoladi unda?',
  'Qalimbet: Ishlarim yomonmas-u, orqaga ketgandayroq. Bir xizrsifat odam maslahat berib qoldi: borib otangizning ko‘nglini ovlab, duosini olib kelsangiz, bari yurishib ketadi, deydi...',
  'Orol bobo: [2] Shunday dedimi o‘sha xizrsifating? Bo‘pti, mana, duosi bizdan: iloyim, ishlaring birdan yurishib ketsin! (U yuziga fotiha tortib qo‘yadi.) Shunga keldim de?',
  'Qalimbet: Ha, aytganday, eshitdingizmi — Gulxadichamiz Jo‘qorg‘i Kengesga deputat bo‘lmoqchi! ... O‘zimizdan chiqqani yaxshi-da, foydasi tegib turadi: sizga ham, menga ham, o‘ziga ham... To‘ldirib berar... (kulib) gap bilan!'
].join('\n');

const GAZAL_PASSAGE = [
  'G‘azal (Alisher Navoiy):',
  '1. Ko‘ngillar nolasi zulfing kamandin¹ nogahon ko‘rgach,\n   Erur andoqki, qushlar qichqirishqaylar yilon ko‘rgach.',
  '2. Ko‘ngil chokin ko‘zumda ashki² rangin elga fosh etdi,\n   Balig‘ zaxmini fahm aylarlar el daryoda qon ko‘rgach.',
  '3. Ko‘zum qon yosh to‘kar, netib ko‘ngil zaxmin yashuraykim,\n   Toparlar yerda zaxmin sayd³ qonidin nishon ko‘rgach.',
  '4. Bo‘yolg‘on qon aro jon pardasi yetgach g‘ami hajring,\n   Ko‘ngil bog‘ida bargedurki, ol o‘lmish xazon ko‘rgach.',
  '5. Xadanging⁴ zaxmi ichindin balolarni yug‘on yoshim\n   Erur tifle⁵ki, olg‘ay qush bolasin oshyon ko‘rgach.',
  '6. Ko‘ngillar naqdini toroj etarga yopmog‘ing burqa’⁶,\n   Aningdekdurki, toz bog‘lar qaroqchi karvon ko‘rgach.',
  '7. Yuzin zulf ichra to ko‘rdim, o‘lib vasliga yetmasmen,\n   G‘alat ermish yuz urmoq, kecha o‘tni har qayon ko‘rgach.',
  '8. Erur chun olam ichra joh⁷ foniy, yaxshi ot boqiy,\n   Bas, el komin⁸ ravo ayla, o‘zingni komron ko‘rgach.',
  '9. Navoiy, xurdai⁹ nazmingni andoq aylading tahrir,\n   Ki sochqay xurda boshing uzra shohi xurdadon ko‘rgach.',
  "LUG‘AT: kamand¹ — arqon; ashk² — ko‘zyosh; sayd³ — ov, o‘lja; xadang⁴ — o‘q; tifl⁵ — yosh bola; burqa’⁶ — yuzga tutilgan parda; joh⁷ — boylik, davlat; kom⁸ — maqsad, orzu; xurda⁹ — nozik, yashirin, sir."
].join('\n');

const VARIANTLI_META = {
  title: 'Ona tili va adabiyot — Milliy Sertifikat (300 talik baza)',
  description:
    "Ona tili va adabiyot fanidan to‘liq 300 talik test bazasi: 1–35-savollar (rasmiy Milliy sertifikat PDF) hamda 36–300-savollar (fonetika, imlo, leksika, morfologiya, sintaksis, uslubiyat va adabiyot). Testdan oldin 20 / 25 / 30 / Barchasi rejimini tanlab random yechish mumkin. Yopiq testlar (36–45 + Esse) alohida «Yopiq testlar» bo‘limida joylashtirilgan.",
  category: 'Ona tili va adabiyot',
  time_limit_minutes: 150,
  pass_percentage: 60,
  is_published: 1,
  source_type: 'pdf'
};

const VARIANTLI_QUESTIONS = [
  // 1
  {
    question_text: '1. Imloviy jihatdan to‘g‘ri yozilgan so‘zlar qatorini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation:
      "D) variantidagi barcha so‘zlar to‘g‘ri yozilgan: maishiy, tafovut, tafakkur. (A: murojaatnoma; B: ma’dan; C: taassurot bo‘lishi kerak).",
    options: opts(
      [
        'taassuf, murojatnoma, tabiiy',
        'tanazzul, muassasa, ma’dad',
        'muvofiq, taasurot, taalluqli',
        'maishiy, tafovut, tafakkur'
      ],
      'D'
    )
  },
  // 2
  {
    question_text: '2. Imloviy jihatdan to‘g‘ri yozilgan so‘zlar qatorini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation:
      "A) qatorida barcha juft so‘zlar imlo qoidalariga muvofiq to‘g‘ri yozilgan: o‘zidan-o‘zi, voy-voy, baxt-u saodat.",
    options: opts(
      [
        'o‘zidan-o‘zi, voy-voy, baxt-u saodat',
        'o‘z-o‘zidan, voy-voylamoq, hol-ahvol',
        'o‘z-o‘zicha, voy-voyiga, baxt-saodatli',
        'o‘z-o‘zligicha, voyvoyak, tarjimayi-hol'
      ],
      'A'
    )
  },
  // 3
  {
    question_text: '3. Qaysi gapda «ochiq» so‘zi o‘z ma’nosida qo‘llangan?',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation:
      "«Ochiq deraza» birikmasida «ochiq» so‘zi jismoniy holatni bildiruvchi o‘z (bosh) ma’nosida qo‘llangan. Qolgan gaplarda ko‘chma ma’noda.",
    options: opts(
      [
        'Nafisa o‘z fikrlarini ko‘pchilik oldida ham ochiq ifoda qila olardi.',
        'Yig‘ilishda aytilgan anchagina muammolar ochiq qoldi.',
        'Haftaning dushanba kuni ochiq eshiklar kuni deb e’lon qilindi.',
        'Ismat ota ochiq derazadan boshini chiqarib, o‘g‘lini chaqirdi.'
      ],
      'D'
    )
  },
  // 4
  {
    question_text: '4. Chizmadagi so‘zlar orasidan o‘zaro ma’nodoshlik hosil qila oladigan so‘zlarni aniqlang.',
    code_snippet: '',
    image_url: '/uploads/questions/ona-tili-q4-manodosh.svg',
    points: 1.7,
    explanation:
      "C) variantidagi «turfa — g‘alati — ajoyib» so‘zlari o‘zaro ma’nodoshlik (sinonimlik) qatorini hosil qila oladi (A: noo‘xshash sifat, farq/tafovut ot; B: basavlat sifat, sumbat/gavda ot; D: qasoskor sifat, o‘ch/intiqom ot).",
    options: opts(
      [
        'noo‘xshash — farq — tafovut',
        'basavlat — sumbat — gavda',
        'turfa — g‘alati — ajoyib',
        'qasoskor — o‘ch — intiqom'
      ],
      'C'
    )
  },
  // 5
  {
    question_text: '5. Qaysi gapda qo‘shimcha qo‘llash bilan bog‘liq uslubiy xatolik mavjud EMAS?',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation:
      "D) gapda barcha qo‘shimchalar to‘g‘ri qo‘llangan. (A: sersamaradorlik — ortiqcha ser-; B: bo‘yoqdorlilik — ortiqcha -lik; C: nopisandsizlik — ortiqcha -siz).",
    options: opts(
      [
        'Iqtisodiy islohotlarning sersamaradorligini ta’minlash uchun ishlar olib borilmoqda.',
        'So‘zlarimizning ma’noviy bo‘yoqdorliligi nutqimiz jozibasini yanada oshiradi.',
        'Qadriyatlarimizga nopisandsizlik bilan munosabatda bo‘lish milliy fojiamizdir.',
        'Olimlarimiz havola etayotgan ushbu loyiha yashash sifatini oshirishga qaratilgan.'
      ],
      'D'
    )
  },
  // 6
  {
    question_text: '6. Qaysi gapda «g‘urur» so‘zi «kibr» ma’nosida qo‘llangan?',
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation:
      "A) gapda «g‘ururga berilmang, g‘urur g‘urbatga solar» birikmasida «g‘urur» salbiy «kibr, manmanlik» ma’nosida qo‘llangan.",
    options: opts(
      [
        'Gapingizni qarang, bunchalik g‘ururga berilmang, g‘urur g‘urbatga solar.',
        'Do‘ppi — o‘zbek xalqining milliy iftixori va milliy g‘ururi hisoblanadi.',
        'G‘ofur aka yuragi g‘ururga to‘la chin inson va otashnafas shoir edi.',
        'Uning yigitlik g‘ururi yordam so‘rab borishga yo‘l qo‘ymadi.'
      ],
      'A'
    )
  },
  // 7
  {
    question_text:
      '7. Qaysi gapda nuqtalar o‘rnida so‘z yasovchi, lug‘aviy shakl yasovchi va sintaktik shakl yasovchi qo‘shimcha qo‘llanadi?',
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "D) ko‘rsat-kich (so‘z yasovchi), bora-yotgan (lug‘aviy shakl yasovchi — sifatdosh), ber-adi (sintaktik shakl yasovchi — kesimlik qo‘shimchasi).",
    options: opts(
      [
        'Vatan ravnaq... yo‘lida xizmat qil... barchamizning sharafli burchimiz... .',
        'Ta’lim tiz...ining barcha bo‘g‘in...i o‘zaro hamjihatlik bilan ishla...i kerak.',
        'Boy...ing bo‘lma... ham, do‘stlaring ko‘p bo‘lsin, ular kulfatda madad... bo‘lishadi.',
        'Sohada sifat ko‘rsat...larining o‘sib bora...i ijobiy o‘zgarishlardan dalolat ber... .'
      ],
      'D'
    )
  },
  // 8
  {
    question_text: [
      '8. Har uchala parchada ham ishtirok etgan fe’l shakllarini aniqlang.',
      '',
      'I. Yomon holga tushganning shod et dilin,\n   Unutma, yomon kun kelib qolmasin.',
      'II. Shirin so‘zli shilgay g‘anim po‘stini,\n    Dag‘al so‘zli dushman qilur do‘stini.',
      'III. Shirin so‘zni o‘rgan mudom Sa’diydan,\n     Dag‘al so‘zli odam o‘tar g‘am bilan.',
      '',
      '1) buyruq maylidagi fe’l;',
      '2) qo‘shma fe’l;',
      '3) ko‘makchi fe’lli so‘z qo‘shilmasi;',
      '4) sifatdosh;',
      '5) III shaxs birlikdagi fe’l;',
      '6) sof fe’l'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.5,
    explanation:
      "Har uchala parchada III shaxs birlikdagi fe’l (qolmasin, shilgay/qilur, o‘tar) va sof fe’l (kesim vazifasidagi fe’llar) mavjud: 5 va 6.",
    options: opts(['1 va 5', '3 va 4', '2 va 6', '5 va 6'], 'D')
  },
  // 9
  {
    question_text: [
      '9. Berilgan gapda ishtirok etgan ko‘makchi qanday mazmuniy munosabat ifodalagan?',
      '',
      '«Buyuk bobolarimizning ma’naviy merosi xususida so‘z yuritganimizda Alisher Navoiyning “Xamsa” asarini alohida tilga olamiz.»'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "«Xususida» ko‘makchisi gapda «fikr mavzusi» (nima haqida?) mazmuniy munosabatini ifodalagan.",
    options: opts(
      ['vosita ma’nosini', 'fikr mavzusi ma’nosini', 'tarz, holat ma’nosini', 'yo‘nalish ma’nosini'],
      'B'
    )
  },
  // 10
  {
    question_text: [
      '10. Berilgan gap haqidagi to‘g‘ri fikrni aniqlang.',
      '',
      '«Xalqimizning asrlar davomida shakllangan qadimiy madaniyati va qadriyatlarini asrab qolishimiz uchun yosh avlodni milliy ruhda tarbiya qilishimiz lozim.»'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "«milliy ruhda» ravish holi «tarbiya qilishimiz lozim» ot kesimiga to‘g‘ridan to‘g‘ri tobelangan.",
    options: opts(
      [
        'Ravish holi ot kesimga to‘g‘ridan to‘g‘ri tobelangan.',
        'Payt holi fe’l kesimga to‘g‘ridan to‘g‘ri tobelangan.',
        'Maqsad holi vositasiz to‘ldiruvchiga tobelangan.',
        'To‘ldiruvchi aniqlovchiga kelishik yordamida tobelangan.'
      ],
      'A'
    )
  },
  // 11
  {
    question_text: [
      '11. Gapdagi so‘zlarning mazmun va grammatik jihatdan bog‘lanishi to‘g‘ri ko‘rsatilgan javobni aniqlang.',
      '',
      '«Bizning qadimiy va go‘zal diyorimiz nafaqat Sharq, balki jahon sivilizatsiyasi beshiklaridan biri ekanligi, o‘ylaymanki, bugun keng jamoatchilik uchun sir emas.»'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "«qadimiy va go‘zal» teng bog‘langan uyushgan aniqlovchilar hamda «bugun sir emas» (payt holi + kesim) to‘g‘ri bog‘lanishdir.",
    options: opts(
      [
        'qadimiy Sharq, go‘zal diyor',
        'qadimiy va go‘zal, bugun sir emas',
        'beshiklaridan ekanligi, nafaqat Sharq',
        'bizning Sharq, keng jamoatchilik'
      ],
      'B'
    )
  },
  // 12
  {
    question_text: [
      '12. Qaysi gaplarda tire o‘zaro bir xil punktuatsion qoida asosida qo‘yilgan?',
      '',
      '1. Negadir o‘z noroziligini keskin ifodaladi: "Soni bor — sifati yo‘q".',
      '2. Biroz o‘ylanib javob berdi: "Islohotlardan maqsad — sifatli ta’lim".',
      '3. "Avvalo, Vatan muqaddas sajdagohdir", — derdi adabiyot ustozimiz.',
      '4. Insonning qattiqqo‘l ustozi — hayot, aqlli tarbiyachisi esa kitobdir.',
      '5. Til, adabiyot va madaniyat — barchasi millatning borligidan dalolatdir.',
      '6. Rassom inson ruhiyatini — uning qalbini o‘z ijodida aks ettiradi.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 2.5,
    explanation:
      "2- va 4-gaplarda tire bog‘lamasiz ot kesim bilan ega orasida qo‘yilgan (maqsad — sifatli ta’lim; ustozi — hayot).",
    options: opts(['2 va 3', '1 va 2', '5 va 6', '2 va 4'], 'D')
  },
  // 13
  {
    question_text: [
      '13. She’riy parcha haqidagi to‘g‘ri hukmni aniqlang.',
      '',
      'Mengiz yo ravzayi rizvonmudur bu?',
      'Og‘iz yo g‘unchayi xandonmudur bu?'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "Atoiy g‘azalining ushbu matla’sida «rizvon / xandon» qofiyadosh so‘zlaridagi «-mudur bu» qism radif bo‘lib, dasturlardagi rasmiy kalitda «r undoshi raviy vazifasini bajargan» (B) varianti berilgan.",
    options: opts(
      [
        'Mutlaq va muqayyad qofiya qo‘llangan.',
        'r undoshi raviy vazifasini bajargan.',
        'Yoyiq va yig‘iq radif qo‘llangan.',
        'u unlisi raviy vazifasini bajargan.'
      ],
      'B'
    )
  },
  // 14
  {
    question_text: [
      '14. She’riy parcha haqidagi to‘g‘ri hukmni aniqlang.',
      '',
      'Labingdin chun suchuklik qand o‘g‘urlar,',
      'Solurlar el ani suvg‘a yalang‘och.'
    ].join('\n'),
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "Lutfiy baytida qandni choyga/suvga solib eritishning tabiiy sababi o‘rniga «yorning labidan shirinlik o‘g‘irlagani uchun jazolandi» degan go‘zal shoirona sabab keltirilgan — bu husni ta’lil san’ati.",
    options: opts(
      [
        'El suvga tashbeh qilingan.',
        'Suv tashxis asosida tasvirlangan.',
        'Husni ta’lil san’ati aks etgan.',
        'Tardi aks san’ati aks etgan.'
      ],
      'C'
    )
  },
  // 15
  {
    question_text: '15. “Ot egasi” hikoyasining asosiy g‘oyasi qaysi javobda to‘g‘ri izohlangan?',
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "Shukur Xolmirzayevning “Ot egasi” hikoyasida milliy qadriyatlar, ota merosi, do‘stlik va jonivorga sadoqat ulug‘langan.",
    options: opts(
      [
        'Yurt sog‘inchi, Vatanga muhabbat kuylangan.',
        'Qadriyatlar, do‘stlik va sadoqat ulug‘langan.',
        'Ilm-ma’rifatga, o‘zlikni anglashga da’vat etilgan.',
        'Erk va ozodlik uchun kurashga da’vat etilgan.'
      ],
      'B'
    )
  },
  // 16
  {
    question_text: '16. “Kecha va kunduz” romanida quyidagi qaysi tarixiy voqea qalamga olinmagan?',
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "Cho‘lponning “Kecha va kunduz” romanida Birinchi jahon urushi, jadidlar faoliyati va 1916-yilgi mardikorlikka olish siyosati tasvirlangan; 1937–1938-yillardagi millat ziyolilari qatag‘oni qalamga olinmagan.",
    options: opts(
      [
        'millat ziyolilarining qatag‘on qilinishi',
        'birinchi jahon urushi voqealari',
        'jadid ma’rifatparvarlarining faoliyati',
        'mardikorlikka safarbar qilish siyosati'
      ],
      'A'
    )
  },
  // 17
  {
    question_text: '17. “Ikki eshik orasi” romani voqealari XATO izohlangan javobni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "O‘tkir Hoshimovning “Ikki eshik orasi” romanida mustaqillikning dastlabki yillaridagi voqealar tasvirlanmagan (voqealar Ikkinchi jahon urushi, urushdan keyingi davr va 1966-yilgi Toshkent zilzilasi atrofida kechadi).",
    options: opts(
      [
        'Ikkinchi jahon urushi, front va front orti voqealari tasvirlangan.',
        'Toshkent ahli boshiga kulfat solgan zilzila haqida so‘z borgan.',
        'Mustaqillikning dastlabki yillaridagi voqealar qalamga olingan.',
        'Oddiy qishloq muallimining qatag‘on qilinishi haqida so‘z borgan.'
      ],
      'C'
    )
  },
  // 18–22 (Merkuriy passage)
  {
    question_text: `${MERKURIY_PASSAGE}\n\n---\n18. Matn mazmuniga mos to‘g‘ri shakllantirilgan gapni aniqlang.`,
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "Matnda «Merkuriy yuzasi Oy yuzasiga o‘xshaydi» hamda «Merkuriyning kometaga o‘xshash dumi bor» deyilgan.",
    options: opts(
      [
        'Merkuriy tashqi ko‘rinishi jihatidan oyga ham, kometaga ham o‘xshaydi.',
        'Merkuriy Quyosh atrofida Veneraga nisbatan uzoqroq masofada aylanadi.',
        'Merkuriyni tadqiq etishga urinish XX asrning 20-30-yillarida boshlangan.',
        'Ulkan sayyoralar kabi Merkuriyning massasi ham uning hajmi bilan mutanosib.'
      ],
      'A'
    )
  },
  {
    question_text: `${MERKURIY_PASSAGE}\n\n---\n19. Raqamlab ko‘rsatilgan qaysi gap matnning mazmuniy tuzilishida uslubiy xatolikni yuzaga keltirgan?`,
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "[1]-gap birinchi gapdagi «Quyosh tizimidagi eng kichik sayyora — Merkuriy» fikrini ortiqcha takrorlab, uslubiy (tavtologik) xatolik yuzaga keltirgan.",
    options: opts(['4', '2', '1', '3'], 'C')
  },
  {
    question_text: `${MERKURIY_PASSAGE}\n\n---\n20. Matn mazmunida aks etgan ma’lumotni aniqlang.`,
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "Matnda «Merkuriy yil davomida Quyosh atrofida 4 marta aylanadi» deyilgan — demak u Yerga nisbatan kamroq muddatda aylanib chiqadi.",
    options: opts(
      [
        'Merkuriy hajm juhatdan Titan va Ganime kabi ulkan sayyoralardan ham yirik.',
        'Merkuriy Quyosh atrofida Yerga nisbatan kamroq muddatda aylanib chiqadi.',
        'Merkuriy yuzasining teng yarmi ulkan suv muzlari zaxiralari bilan qoplangan.',
        'Merkuriyning yadrosida temirning ulushi boshqa barcha moddalardan ko‘p.'
      ],
      'B'
    )
  },
  {
    question_text: `${MERKURIY_PASSAGE}\n\n---\n21. Matn mazmuniga mos to‘g‘ri ifodalangan ma’lumotni aniqlang.`,
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "Matnda aynan «Merkuriy atmosferasining asosiy kimyoviy elementi geliy bo‘lganligi bois...» deb ta’kidlangan.",
    options: opts(
      [
        'Merkuriy atmosferasi tarkibida boshqa kimyoviy elementlarga nisbatan geliy elementi ko‘p.',
        'Merkuriy sayyorasining orbitasi Quyoshga Yer orbitasiga nisbatan yetti barobar yaqin.',
        'Sayyora yadrosining suyuq ekanligi tortishish kuchi nisbatan kam bo‘lishiga sabab bo‘lgan.',
        'Atmosfera ekologiyasining yomonligi sayyorani turli tabiat hodisalaridan himoyasiz qoldiradi.'
      ],
      'A'
    )
  },
  {
    question_text: `${MERKURIY_PASSAGE}\n\n---\n22. Quyidagi qaysi faraz o‘z isbotini topgan?`,
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "Matnda «Astronomlar Merkuriyning yadrosida temir mavjud degan taxminni ilgari surgan edilar. Keyinchalik esa Merkuriy yadrosida temirning ulushi boshqa sayyoralarga qaraganda yuqori ekanligi aniqlandi» deyiladi.",
    options: opts(
      [
        'Merkuriy Veneraning yo‘ldoshi ekanligi haqidagi',
        'Merkuriyning yadrosida temir mavjudligi haqidagi',
        'Merkuriy sirtining yarmi hamisha issiq bo‘lishi haqidagi',
        'Merkuriyning yadrosi suyuq bo‘lishi mumkinligi haqidagi'
      ],
      'B'
    )
  },
  // 23–27 ("Tanho qayiq")
  {
    question_text: `${TANHO_QAYIQ_PASSAGE}\n\n---\n23. Asar nomi orqali qanday badiiy maqsad ifoda etilgan?`,
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation:
      "«Tanho qayiq» ramziy nomi orqali jamiyat, hatto o‘z yaqinlari ham yolg‘izlatib qo‘ygan, e’tiqodiga sodiq insonlar taqdiriga ishora qilingan.",
    options: opts(
      [
        'Ekologik fojiaga yuz tutayotgan Orol dengizining nochorligiga e’tibor qaratilgan.',
        'Jamiyat, hatto yaqinlari ham yolg‘izlatib qo‘ygan insonlarga ishora qilingan.',
        'Qalimbet singari ayrim kimsalarga jamiyatda o‘rin yo‘qligiga ishora qilingan.',
        'Gulxadichaning o‘z maslagi yo‘lida yolg‘iz kurashayotganiga e’tibor qaratilgan.'
      ],
      'B'
    )
  },
  {
    question_text: `${TANHO_QAYIQ_PASSAGE}\n\n---\n24. Orol bobo obraziga mos ta’rif berilgan javobni aniqlang.`,
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation:
      "Orol bobo ota-bobolar xoki, Orol va halollik kabi azaliy qadriyatlarga sodiq, e’tiqodida sobit inson sifatida tasvirlangan.",
    options: opts(
      [
        'ota-bobolariga sadoqatli bo‘lsa-da, mehrsiz ota',
        'e’tiqodida sobit, qadriyatlarga sadoqatli inson',
        'Vatan sog‘inchi bilan yashagan inson',
        'jamiyatdagi o‘zgarishlarga loqayd inson'
      ],
      'B'
    )
  },
  {
    question_text: `${TANHO_QAYIQ_PASSAGE}\n\n---\n25. Qalimbet obraziga mos ta’rif berilgan javobni aniqlang.`,
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation:
      "Qalimbet faqat o‘z manfaati, obro‘si («el-ulus ayb qilyapti», «ishlarim yurishsin») uchun harakat qiladigan, qadriyatlarni mensimaydigan kimsa.",
    options: opts(
      [
        'shaxsiy manfaati uchun o‘z otasi va singlisiga qarshi bo‘lgan, ularga zulm yetkazgan kishi',
        'insoniy burchini ado etish va otasining roziligini olish uchun intilgan sadoqatli farzand',
        'qadriyatlarni mensimaydigan, shaxsiy manfaatlarini har narsadan ustun qo‘yadigan kimsa',
        'singlisiga ko‘maklashish uchun har qanday mushkul ishni ham uddalashga urinadigan aka'
      ],
      'C'
    )
  },
  {
    question_text: `${TANHO_QAYIQ_PASSAGE}\n\n---\n26. [1] raqami bilan ajratib ko‘rsatilgan qismda tasvirlangan qahramon holati qaysi javobda to‘g‘ri izohlangan?`,
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation:
      "Oldinroq «Biz sharmanda bo‘lib qolmaylik deyman-da» degan Qalimbet otasining vasiyatini eshitib, odamlardan malomatga qolishini o‘ylab cho‘chib ketadi.",
    options: opts(
      [
        'Otasining shakkoklik bilan aytgan gaplari uni larzaga soladi.',
        'Otasi asl maqsadini fosh qilib qo‘yganidan mulzam bo‘lib qolgan edi.',
        'Odamlardan malomatga qolishini o‘ylab cho‘chib ketadi.',
        'Otasining o‘ta nochor ahvoliga juda achinib ketgan edi.'
      ],
      'C'
    )
  },
  {
    question_text: `${TANHO_QAYIQ_PASSAGE}\n\n---\n27. [2] raqami bilan ajratib ko‘rsatilgan gapda qanday uslubiy ma’no ifoda etilgan?`,
    code_snippet: '',
    image_url: '',
    points: 1.1,
    explanation:
      "«Shunday dedimi o‘sha xizrsifating? Bo‘pti, mana, duosi bizdan...» gapida ochiq kinoya va kesatiq ohangi ifodalangan.",
    options: opts(['kinoya, kesatiq', 'malomat, ta’na', 'alam, qahr', 'kibr, jahl'], 'A')
  },
  // 28–32 (Navoiy ghazal)
  {
    question_text: `${GAZAL_PASSAGE}\n\n---\n28. G‘azal matla’si haqidagi NOTO‘G‘RI hukmni aniqlang.`,
    code_snippet: '',
    image_url: '',
    points: 2.5,
    explanation:
      "Matla’da qushlar «tuzoqdan ozod bo‘la olmayotgan» emas, balki ilon ko‘rib qo‘rquvda qichqirayotgan qushlarga qiyoslangan — demak C) noto‘g‘ri.",
    options: opts(
      [
        'Oshiqning ko‘ngli qo‘rquvda qolgan qushlarga qiyoslangan.',
        'Yor zulfining halqalari tuzoq misolidir deya tashbeh qilingan.',
        'Oshiq nolasi tuzoqdan ozod bo‘la olmayotgan qushlarga qiyoslangan.',
        'Yorning zulfi qushlarga qo‘rquv solgan ilonga qiyoslangan.'
      ],
      'C'
    )
  },
  {
    question_text: `${GAZAL_PASSAGE}\n\n---\n29. 2-bayt mazmunida AKS ETMAGAN fikrni aniqlang.`,
    code_snippet: '',
    image_url: '',
    points: 2.5,
    explanation:
      "2-baytda daryoda qon ko‘rib «baliq bor-yo‘qligi» emas, balki «baliqning yaralanganini (zaxmini)» fahmlashlari haqida aytilgan.",
    options: opts(
      [
        'Oshiqning qonli ko‘zyoshlari daryoning suviga tashbeh qilingan.',
        'Qalb jarohati tufayli oshiqning ko‘zlaridan qonli yosh oqadi.',
        'Oshiqning ko‘ngil jarohatini ko‘z yoshlari elga ma’lum aylaydi.',
        'El daryo suviga qarab unda baliq bor yoki yo‘qligini bilib oladi.'
      ],
      'D'
    )
  },
  {
    question_text: `${GAZAL_PASSAGE}\n\n---\n30. 4-bayt mazmuni to‘g‘ri izohlangan javobni belgilang.`,
    code_snippet: '',
    image_url: '',
    points: 2.5,
    explanation:
      "4-baytda xazon faslini ko‘rib qizg‘ish rangga kirgan barglar kabi, hijron g‘ami yetgach oshiqning jon pardasi qon tusiga kirgani tasvirlangan.",
    options: opts(
      [
        'Ko‘ngil bog‘ida barglar hech qachon xazon ofatiga yuz tutmaydi, shu bois oshiq qon yutsa ham, hajr g‘amiga yengilmaydi.',
        'Xazon faslida bog‘dagi barglar qizg‘ish rangga kirgani kabi yor hajrida qolgan oshiqning jon pardasi qon tusiga kirdi.',
        'Ko‘ngil xazonga yuz tutgan bog‘ning barglari kabi qizg‘ish rangdadir, shu bois jon pardasi ham hamisha qon tusida bo‘ladi.',
        'Agar jon pardasi qon rangiga bo‘yalsa, oshiq qalbi hajr g‘amiga botadi, zero barglar qizg‘ish tusga kirsa, xazon fasli boshlanadi.'
      ],
      'B'
    )
  },
  {
    question_text: `${GAZAL_PASSAGE}\n\n---\n31. G‘azalda quyidagi qaysi o‘xshatish mavjud EMAS?`,
    code_snippet: '',
    image_url: '',
    points: 2.5,
    explanation:
      "3-baytda qon iziga qarab o‘ljasini (saydni) topish haqida aytilgan, lekin oshiq qalbi «o‘zi yaralangan ovchiga» qiyoslanmagan.",
    options: opts(
      [
        'Yor karvonni talash uchun shaylanib yuziga niqob tortgan qaroqchiga qiyos qilingan.',
        'Yorning sochlari tunga, yuzi ana shu zulmatni nurafshon etuvchi olovga qiyoslangan.',
        'Oshiqning ko‘z yoshlari qush bolalarini inidan olib sho‘xlik qiladigan bolalarga qiyoslangan.',
        'Oshiqning jarohat yetgan qalbi o‘lja ketidan borib, o‘zi yaralangan ovchiga qiyoslangan.'
      ],
      'D'
    )
  },
  {
    question_text: `${GAZAL_PASSAGE}\n\n---\n32. Quyidagi qaysi fikr 8-baytda AKS ETMAGAN?`,
    code_snippet: '',
    image_url: '',
    points: 2.5,
    explanation:
      "8-baytda boylik o‘tkinchi, yaxshi nom boqiy, shuning uchun xalqning murod-maqsadini amalga oshir deyilgan — «baxt va davlatdan yuz o‘gir» deyilmagan.",
    options: opts(
      [
        'Baxt va davlatdan yuz o‘gir, o‘zingga bino qo‘yma.',
        'Elning murod-maqsadiga erishishi uchun xizmat qil.',
        'O‘zingdan yaxshi nom qoldirish uchun harakat qil.',
        'Bu olamda davlat o‘tkinchidir, unga ruju’ qo‘yma.'
      ],
      'A'
    )
  },
  // 33–35 (Matching A–F)
  {
    question_text: '33. (33–35-moslashtirish) «Vatan! Qadrdon maskan!» gapining sintaktik turini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "«Vatan! Qadrdon maskan!» — bosh bo‘lagi ot bilan ifodalangan va mavjudlikni tasdiqlovchi atov (nominativ) gap.",
    options: opts(
      [
        'atov gap',
        'shaxsi (egasi) umumlashgan gap',
        'to‘liqsiz gap',
        'ikki bosh bo‘lakli gap',
        'shaxsi (egasi) noma’lum gap',
        'kiritmali gap'
      ],
      'A'
    )
  },
  {
    question_text:
      '34. (33–35-moslashtirish) «Inson uchun o‘zi tug‘ilib ulg‘aygan tuproqdan-da qadrliroq joy bormikan?!» gapining sintaktik turini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "Gapda ham ega («joy»), ham kesim («bormikan») mavjud — bu ikki bosh bo‘lakli gap.",
    options: opts(
      [
        'atov gap',
        'shaxsi (egasi) umumlashgan gap',
        'to‘liqsiz gap',
        'ikki bosh bo‘lakli gap',
        'shaxsi (egasi) noma’lum gap',
        'kiritmali gap'
      ],
      'D'
    )
  },
  {
    question_text:
      '35. (33–35-moslashtirish) «Donishmanddan so‘radilar: "Bu yorug‘ olamda halovat topmoq uchun qay go‘zal maskandan, qay ulug‘ diyordan makon tutay?" Javob ayladi: "Vatandan!"» — «Vatandan!» gapining sintaktik turini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.7,
    explanation:
      "«Vatandan!» javob gapida oldingi so‘roq gapdan ma’lum bo‘lgan «makon tutay» bo‘lagi tushirib qoldirilgan — bu to‘liqsiz gap.",
    options: opts(
      [
        'atov gap',
        'shaxsi (egasi) umumlashgan gap',
        'to‘liqsiz gap',
        'ikki bosh bo‘lakli gap',
        'shaxsi (egasi) noma’lum gap',
        'kiritmali gap'
      ],
      'C'
    )
  }
];

const CLOSED_META = {
  title: "Ona tili va adabiyot — Yopiq testlar to‘plami (36–45 + Esse)",
  description:
    "Milliy sertifikat namunaviy topshiriqlarining yozma javobli yopiq qismi: 36–44-topshiriqlar (avtomatik tekshiruv, 16,9 ball) va 45-topshiriq ESSE (AI Gemini baholashi, 24 ball). Jami: 40,9 ball.",
  category: 'Ona tili va adabiyot',
  time_limit_minutes: 90,
  pass_percentage: 60,
  is_published: 1
};

const ESSAY_RUBRIC = [
  "I. Kirish (2–3 jumla): vaziyat matnini aynan ko‘chirmasdan mavzuga kirish.",
  "II. Asosiy qism (kamida 3 xatboshi): qarama-qarshi fikrlar, shaxsiy qarash va hayotiy misollar/dalillar.",
  "III. Xulosa (2–3 jumla): fikrlarni umumlashtirish.",
  "Publitsistik uslub, mantiqiy izchillik, imlo va grammatik savodxonlik (reja va epigraf qo‘yilmaydi)."
].join('\n');

const CLOSED_QUESTIONS = [
  {
    question_code: '36',
    question_type: 'short_text',
    prompt_text: 'Ajratib ko‘rsatilgan har uchala so‘z bilan ma’nodoshlik hosil qila oluvchi so‘zni yozing (chizmaga qarang).',
    image_url: '/uploads/questions/ona-tili-q36-manodosh.svg',
    accepted_answers: { exact: ['yaqin', 'yaqin sozi', "yaqin so'zi"] },
    display_answer: 'yaqin',
    explanation:
      '«Yaqin» so‘zi uchala birikmada ham ma’nodoshlik hosil qiladi: yaqin orada (tez orada), yaqin o‘rtoqlar (qadrdon o‘rtoqlar), ko‘ngilga yaqin (ko‘ngilga tanish).',
    points: 1.7,
    rubric_text: ''
  },
  {
    question_code: '37',
    question_type: 'short_text',
    prompt_text:
      'Berilgan gapda qo‘llanilishi lozim bo‘lgan tinish belgilarining to‘g‘ri ketma-ketligini yozing:\n\nSa’diy Sheroziy o‘zining Bo‘ston asarida shunday yozadi Shuni unutmaki badaxloq do‘st yovuz dushmandan xavfliroq\n\nDiqqat! Javobni faqat tinish belgilari bilan kiriting (masalan: " " : " , " .)',
    image_url: '',
    accepted_answers: {
      exact: ['" " : " , " .', '"" : " , " .', '"":" , ".', '"" : "," .', '": ",".', '"" : ","', ': , .', '" " : , .'],
      punctOnly: ['"":",". ', '"":",".']
    },
    display_answer: '" " : " , " .',
    explanation:
      "Sa’diy Sheroziy o‘zining «Bo‘ston» asarida shunday yozadi: «Shuni unutmaki, badaxloq do‘st yovuz dushmandan xavfliroq».",
    points: 2.5,
    rubric_text: ''
  },
  {
    question_code: '38',
    question_type: 'short_text',
    prompt_text:
      'Gapda qaysi qo‘shimchaning qo‘llanishi bilan bog‘liq uslubiy xatolik kuzatilgan?\n\n«Ma’naviyat — insonni ruhan poklanishga chorlaydigan, odamning ichki dunyosini boyitadigan, irodasini baquvvat, iymon-e’tiqodini butun qiladigan, vijdonini uyg‘otadigan, qalban __ulg‘ayadigan__ beqiyos kuchdir.»',
    image_url: '',
    accepted_answers: {
      exact: [
        '-tir', 'tir', '-tir-', 'orttirma nisbat', 'orttirma nisbat qoshimchasi', "orttirma nisbat qo'shimchasi",
        '-ishga', 'ishga', '-adigan', 'adigan', 'ulgaytiradigan', "ulg'aytiradigan", 'ulgayishga', "ulg'ayishga",
        'nisbat', 'nisbat qoshimchasi', "nisbat qo'shimchasi"
      ]
    },
    display_answer: '-tir (yoki -ishga / ulg‘aytiradigan)',
    explanation:
      "Islom Karimovning asl iborasi «ruhan poklanishga, qalban ulg‘ayishga chorlaydigan» tarzida (yoki sifatdosh qatorida orttirma nisbatli «ulg‘aytiradigan» shaklida) qo‘llanishi kerak.",
    points: 1.7,
    rubric_text: ''
  },
  {
    question_code: '39',
    question_type: 'short_text',
    prompt_text:
      'Gapni sintaktik tahlil qiling va qaysi gap bo‘lagi uyushganini yozing:\n\n«Ota-bobolarimiz necha asrlar mobaynida shu bepoyon mintaqada qanday hamjihat bo‘lib, qanday qadriyatlar asosida yashab kelgan bo‘lsa, bugun ham, ta’bir joiz bo‘lsa, hayotning o‘zi bizni — butun O‘rta Osiyo xalqlarini — aynan ana shunday hamkorlik ruhida hayot kechirishga da’vat etmoqda.»',
    image_url: '',
    accepted_answers: { exact: ['hol', 'ravish holi', 'tarz holi', 'hollar', 'hol uyushgan', 'ravish hol'] },
    display_answer: 'hol (ravish holi)',
    explanation:
      "«qanday hamjihat bo‘lib, qanday qadriyatlar asosida» birikmalari «yashab kelgan bo‘lsa» fe’liga tobelanib, uyushgan hol (ravish holi) vazifasini bajargan.",
    points: 1.7,
    rubric_text: ''
  },
  {
    question_code: '40-a',
    question_type: 'short_text',
    prompt_text:
      'Gapdagi so‘zlarning mazmun va grammatik jihatdan bog‘lanishini tahlil qiling:\n\n«Chinakam ma’naviyatli va ma’rifatli inson deyilganda biz inson qadrini biladigan, milliy o‘zligini __anglay oladigan__, erkin va ozod jamiyatni qurish uchun, mustaqil davlatimizning jahon hamjamiyatida o‘ziga munosib o‘rin egallashi uchun fidoiylik bilan kurasha oladigan insonni tushunamiz.»\n\na) gapda ajratib ko‘rsatilgan so‘z tobelanib bog‘langan so‘zni yozing.',
    image_url: '',
    accepted_answers: { exact: ['insonni', 'inson'] },
    display_answer: 'insonni',
    explanation:
      "«milliy o‘zligini anglay oladigan» sifatdosh birikmasi gap oxiridagi «insonni» so‘ziga aniqlovchi sifatida tobelanib bog‘langan.",
    points: 1.2,
    rubric_text: ''
  },
  {
    question_code: '40-b',
    question_type: 'short_text',
    prompt_text:
      '40-topshiriq (davomi):\nb) gapda ajratib ko‘rsatilgan «__anglay oladigan__» so‘zi bilan teng munosabatda bog‘langan so‘zni yozing.',
    image_url: '',
    accepted_answers: {
      exact: [
        'biladigan', 'kurasha oladigan', 'biladigan, kurasha oladigan',
        'biladigan va kurasha oladigan', 'inson qadrini biladigan'
      ]
    },
    display_answer: 'biladigan (yoki kurasha oladigan)',
    explanation:
      "«(inson qadrini) biladigan», «(milliy o‘zligini) anglay oladigan» va «(fidoiylik bilan) kurasha oladigan» uyushgan aniqlovchilar bo‘lib, o‘zaro teng bog‘langan.",
    points: 1.3,
    rubric_text: ''
  },
  {
    question_code: '41-a',
    question_type: 'short_text',
    prompt_text:
      'Berilgan gaplarni grammatik jihatdan to‘g‘ri bog‘lang:\n1. Yaxshi ustoz ham hikmatli kitob singaridir.\n2. Har ikkisi inson ruhini tarbiyalaydi.\n\na) birinchi va ikkinchi gapni qanday grammatik vosita yordamida to‘g‘ri bog‘lash mumkin?',
    image_url: '',
    accepted_answers: {
      exact: [
        'chunki', 'zero', 'negaki', 'sabab boglovchisi', "sabab bog'lovchisi",
        'ergashtiruvchi boglovchi', "ergashtiruvchi bog'lovchi", 'boglovchi', "bog'lovchi",
        'ohang', 'intonatsiya', 'va', 'ham... ham'
      ]
    },
    display_answer: 'chunki (yoki negaki / zero / ohang)',
    explanation:
      "Ikkinchi gap birinchi gapdagi fikrning sababini izohlayotgani uchun ularni «chunki» («negaki», «zero») ergashtiruvchi bog‘lovchisi yoki ohang yordamida bog‘lash mumkin.",
    points: 0.8,
    rubric_text: ''
  },
  {
    question_code: '41-b',
    question_type: 'short_text',
    prompt_text:
      '41-topshiriq (davomi):\nb) natijada qo‘shma gapning qaysi turi hosil bo‘ladi?',
    image_url: '',
    accepted_answers: {
      exact: [
        "ergashgan qo'shma gap", 'ergashgan qoshma gap', 'ergashgan',
        "sabab ergash gapli qo'shma gap", 'sabab ergash gapli qoshma gap',
        "bog'lovchisiz qo'shma gap", 'boglovchisiz qoshma gap',
        "bog'langan qo'shma gap", 'boglangan qoshma gap'
      ]
    },
    display_answer: 'ergashgan qo‘shma gap (sabab ergash gapli)',
    explanation:
      "«chunki / zero / negaki» bilan bog‘langanda sabab ergash gapli ergashgan qo‘shma gap hosil bo‘ladi (ohang bilan bog‘lansa bog‘lovchisiz qo‘shma gap).",
    points: 0.9,
    rubric_text: ''
  },
  {
    question_code: '42-a',
    question_type: 'short_text',
    prompt_text:
      'She’riy parchadagi ajratib ko‘rsatilgan «__Ya’qubtek__» so‘zi yordamida ifodalangan she’riy san’atlarni aniqlang va yozing:\n\nSolib borma meni, ey Yusufi husn,\nBukun __Ya’qubtek__ bayt ul-xazanda.\n\na) birinchi she’riy san’at:',
    image_url: '',
    accepted_answers: {
      exact: ['talmeh', 'talmih', 'tashbeh', 'oxshatish', "o'xshatish"],
      pairGroup: 'q42'
    },
    display_answer: 'talmeh (talmih)',
    explanation:
      "«Ya’qubtek» so‘zida ikkita badiiy san’at jamlangan: Ya’qub payg‘ambar qissasiga ishora — talmeh (talmih) hamda «-tek» qo‘shimchasi orqali o‘xshatish — tashbeh.",
    points: 0.8,
    rubric_text: ''
  },
  {
    question_code: '42-b',
    question_type: 'short_text',
    prompt_text:
      '42-topshiriq (davomi — «__Ya’qubtek__» so‘zi):\nb) ikkinchi she’riy san’at:',
    image_url: '',
    accepted_answers: {
      exact: ['tashbeh', 'oxshatish', "o'xshatish", 'talmeh', 'talmih'],
      pairGroup: 'q42'
    },
    display_answer: 'tashbeh (o‘xshatish)',
    explanation:
      "Birinchi va ikkinchi javob sifatida «talmeh» va «tashbeh» (istalgan tartibda) yozilganda har ikkisi to‘liq baholanadi.",
    points: 0.9,
    rubric_text: ''
  },
  {
    question_code: '43-a',
    question_type: 'short_text',
    prompt_text:
      'She’riy parchaning qofiyasini tahlil qiling va yozing:\n\nKimki falak sori otar __toshini__,\nTosh ila ozurda etar __boshini__.\n\na) ajratib ko‘rsatilgan qofiyadosh so‘zlardagi raviyni yozing.',
    image_url: '',
    accepted_answers: { exact: ['sh', '-sh', 'sh undoshi', 'sh tovushi', 'sh harfi'] },
    display_answer: 'sh',
    explanation:
      "«tosh» va «bosh» o‘zaklaridagi asosiy tirgak undosh — «sh» raviydir (-ini qismi radif/qo‘shimcha vazifasida).",
    points: 0.8,
    rubric_text: ''
  },
  {
    question_code: '43-b',
    question_type: 'short_text',
    prompt_text:
      '43-topshiriq (davomi):\nb) ajratib ko‘rsatilgan so‘zlar raviyning o‘rniga ko‘ra qofiyaning qaysi turini hosil qilgan?',
    image_url: '',
    accepted_answers: { exact: ['mutlaq', 'mutlaq qofiya', 'mutloq', 'mutloq qofiya'] },
    display_answer: 'mutlaq qofiya',
    explanation:
      "Raviy («sh») dan keyin tovushlar (-ini) qo‘shilib kelgani uchun bu mutlaq qofiyadir.",
    points: 0.9,
    rubric_text: ''
  },
  {
    question_code: '44-a',
    question_type: 'short_text',
    prompt_text:
      'Quyidagi qit’a mazmunini tahlil qiling va savollarga javob yozing:\n\nDebon bergan kishi erdur, va lekin\nDemay berganga erlik bil musallam.\nNe deb, ne bersa bilgil ani xotun,\nDebon bermasni xotundin dag‘i kam.\n\na) qit’ada qanday illat qoralangan?',
    image_url: '',
    accepted_answers: {
      keywords: ['baxil', 'xasis', 'vada', "va'da", 'yolgon', "yolg'on", 'minnat', 'nomard', 'subutsiz', 'bermas', 'aldov', 'quruq']
    },
    display_answer: 'baxillik / xasislik / va’dabozlik / yolg‘onchilik / minnat',
    explanation:
      "Alisher Navoiy qit’asida va’da berib bajarmaslik (va’dabozlik, yolg‘onchilik), baxillik va minnat qilish illati qattiq qoralangan.",
    points: 0.8,
    rubric_text: ''
  },
  {
    question_code: '44-b',
    question_type: 'short_text',
    prompt_text:
      '44-topshiriq (davomi):\nb) qit’ada qanday fazilat ulug‘langan?',
    image_url: '',
    accepted_answers: {
      keywords: ['saxovat', 'saxiy', 'mard', 'ehson', 'begaraz', "beg'araz", 'yaxshilik', 'himmat', 'oliyjanob', 'minnatsiz', 'jomard', "jo'mard", 'erlik']
    },
    display_answer: 'saxovat / saxiylik / mardlik / beg‘araz yaxshilik',
    explanation:
      "Qit’ada hech qanday va’da, shov-shuv va minnatsiz yaxshilik qiluvchi haqiqiy saxovat (saxiylik) va mardlik ulug‘langan.",
    points: 0.9,
    rubric_text: ''
  },
  {
    question_code: '45',
    question_type: 'essay',
    prompt_text:
      "ESSE — Quyidagi vaziyat yuzasidan o‘z munosabatingizni yozma bayon qiling:\n\n«Bugungi kunda televideniye orqali namoyish qilinadigan turli mahsulotlar reklamalariga ko‘pchilik salbiy munosabat bildiradi. Ayrimlar esa bunday reklamalarni kerakli deb hisoblashadi.»\n\n• Fikr-mulohazalaringizni publitsistik uslubda bayon qiling.\n• Fikrlaringizni mantiqiy izchillikda, adabiy til me’yorlariga amal qilgan holda ifodalang.\n• Esse uch tarkibiy qismdan iborat bo‘lsin: Kirish (2–3 jumla), Asosiy qism (kamida 3 xatboshi, hayotiy misollar bilan), Xulosa (2–3 jumla).\n• DIQQAT! Esse uchun reja tuzilmaydi, epigraf qo‘yilmaydi.",
    image_url: '',
    accepted_answers: {},
    display_answer: 'AI Gemini orqali Milliy sertifikat mezonlari asosida 0–24 ball oralig‘ida baholanadi.',
    explanation:
      'Esse tuzilishi (kirish, 3+ xatboshili asosiy qism, xulosa), dalillash, publitsistik uslub hamda imlo va grammatik me’yorlar bo‘yicha tekshiriladi.',
    points: 24,
    rubric_text: ESSAY_RUBRIC
  }
];

function validateAll() {
  if (VARIANTLI_QUESTIONS.length !== 35) {
    throw new Error(`Expected 35 variantli Ona tili questions, got ${VARIANTLI_QUESTIONS.length}`);
  }
  const vSum = Math.round(VARIANTLI_QUESTIONS.reduce((s, q) => s + q.points, 0) * 10) / 10;
  if (vSum !== 59.1) {
    throw new Error(`Expected variantli points = 59.1, got ${vSum}`);
  }
  VARIANTLI_QUESTIONS.forEach((q, i) => {
    const correct = q.options.filter((o) => o.is_correct).length;
    if (correct !== 1) {
      throw new Error(`Ona tili Q${i + 1} must have exactly 1 correct option, got ${correct}`);
    }
  });
  if (CLOSED_QUESTIONS.length !== 15) {
    throw new Error(`Expected 15 closed Ona tili items, got ${CLOSED_QUESTIONS.length}`);
  }
  const cSum = Math.round(CLOSED_QUESTIONS.reduce((s, q) => s + q.points, 0) * 10) / 10;
  if (cSum !== 40.9) {
    throw new Error(`Expected closed points = 40.9, got ${cSum}`);
  }
  if (ALL_QUESTIONS.length !== 300) {
    throw new Error(`Expected 300 total Ona tili questions, got ${ALL_QUESTIONS.length}`);
  }
  const seen = new Set();
  ALL_QUESTIONS.forEach((q, i) => {
    const norm = String(q.question_text || '')
      .replace(/^\d+\.\s*/, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
    const optSig = (q.options || [])
      .map((o) => String(o.option_text || '').trim().toLowerCase())
      .sort()
      .join('|');
    const sig = `${norm}||${optSig}`;
    if (seen.has(sig)) {
      throw new Error(`Ona tili duplicate question at index ${i + 1}: ${norm.slice(0, 60)}`);
    }
    seen.add(sig);
    if (!Array.isArray(q.options) || q.options.length < 4) {
      throw new Error(`Ona tili Q${i + 1} must have at least 4 options`);
    }
    const optSet = new Set(q.options.map((o) => String(o.option_text || '').trim()));
    if (optSet.size !== q.options.length) {
      throw new Error(`Ona tili Q${i + 1} has duplicate options`);
    }
    const correct = q.options.filter((o) => o.is_correct).length;
    if (correct !== 1) {
      throw new Error(`Ona tili Q${i + 1} must have exactly 1 correct option, got ${correct}`);
    }
  });
}

const ALL_QUESTIONS = [...VARIANTLI_QUESTIONS, ...ONA_TILI_EXTRA_265];
validateAll();

function appendQuestions(tx, testId, questions, startIndex = 0) {
  const insertQ = tx.prepare(
    `INSERT INTO questions (test_id, order_index, question_text, code_snippet, image_url, explanation, points)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertOpt = tx.prepare(
    `INSERT INTO options (question_id, label, option_text, is_correct)
     VALUES (?, ?, ?, ?)`
  );

  questions.forEach((q, idx) => {
    const qRes = insertQ.run(
      testId,
      startIndex + idx,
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

export function ensureOnaTiliSeeded(db) {
  const existing = db
    .prepare("SELECT id FROM tests WHERE title LIKE 'Ona tili va adabiyot — Milliy Sertifikat%' LIMIT 1")
    .get();
  if (existing) {
    const currentCount = Number(
      db.prepare('SELECT COUNT(*) AS cnt FROM questions WHERE test_id = ?').get(existing.id).cnt
    );
    if (currentCount >= ALL_QUESTIONS.length) {
      return existing.id;
    }
    return runInTransaction((tx) => {
      tx.prepare(
        `UPDATE tests
         SET title = ?, description = ?, time_limit_minutes = ?, updated_at = datetime('now')
         WHERE id = ?`
      ).run(
        VARIANTLI_META.title,
        VARIANTLI_META.description,
        VARIANTLI_META.time_limit_minutes,
        existing.id
      );
      appendQuestions(tx, existing.id, ALL_QUESTIONS.slice(currentCount), currentCount);
      return existing.id;
    });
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
        VARIANTLI_META.title,
        VARIANTLI_META.description,
        VARIANTLI_META.category,
        VARIANTLI_META.time_limit_minutes,
        VARIANTLI_META.pass_percentage,
        VARIANTLI_META.is_published,
        VARIANTLI_META.source_type,
        creatorId
      );
    const testId = Number(info.lastInsertRowid);
    appendQuestions(tx, testId, ALL_QUESTIONS, 0);
    return testId;
  });
}

export function ensureOnaTiliClosedTestSeeded(db) {
  const existing = db
    .prepare("SELECT id FROM closed_tests WHERE title LIKE 'Ona tili va adabiyot — Yopiq testlar%' LIMIT 1")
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
        `INSERT INTO closed_tests
           (title, description, category, time_limit_minutes, pass_percentage, is_published, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        CLOSED_META.title,
        CLOSED_META.description,
        CLOSED_META.category,
        CLOSED_META.time_limit_minutes,
        CLOSED_META.pass_percentage,
        CLOSED_META.is_published,
        creatorId
      );
    const closedTestId = Number(info.lastInsertRowid);

    const insertQ = tx.prepare(
      `INSERT INTO closed_questions
         (closed_test_id, order_index, question_code, question_type, prompt_text,
          image_url, accepted_answers_json, display_answer, explanation, points, rubric_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    CLOSED_QUESTIONS.forEach((q, idx) => {
      insertQ.run(
        closedTestId,
        idx,
        q.question_code,
        q.question_type,
        q.prompt_text,
        q.image_url || '',
        JSON.stringify(q.accepted_answers || {}),
        q.display_answer || '',
        q.explanation || '',
        q.points,
        q.rubric_text || ''
      );
    });

    return closedTestId;
  });
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  initDatabase();
  const db = getDb();
  const vId = ensureOnaTiliSeeded(db);
  const cId = ensureOnaTiliClosedTestSeeded(db);
  console.log(`Ona tili Variantli Test ID: ${vId} (${ALL_QUESTIONS.length} Qs)`);
  console.log(`Ona tili Yopiq Test ID: ${cId} (${CLOSED_QUESTIONS.length} items, 40.9 pts)`);
}
