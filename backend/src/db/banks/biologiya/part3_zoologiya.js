import { makeQ } from './helpers.js';

export const PART3_ZOOLOGIYA = [
  // 1
  makeQ({
    text: 'Oddiy amyoba qaysi tuzilma yordamida harakatlanadi va oziqlanadi?',
    points: 1.3,
    explanation: 'Amyoba soxta oyoqlari (psevdopodiyalar) yordamida harakatlanadi va oziq zarrachalarini qamrab olib (fagotsitoz) hazm qiladi.',
    correct: 'soxta oyoqlar (psevdopodiyalar)',
    distractors: ['kiprikchalar', 'xivchin', 'parapodiyalar']
  }),
  // 2
  makeQ({
    text: 'Tufelka infuzoriyasidagi qaysi yadro jinsiy jarayonda (kon’yugatsiyada) ishtirok etadi?',
    points: 1.3,
    explanation: 'Infuzoriyalarda ikki yadro bo‘ladi: katta yadro (makronukleus) moddalar almashinuvini, kichik yadro (mikronukleus) ko‘payish va kon’yugatsiyani boshqaradi.',
    correct: 'kichik yadro (mikronukleus)',
    distractors: ['katta yadro (makronukleus)', 'qisqaruvchi vakuola', 'hazm vakuolasi']
  }),
  // 3
  makeQ({
    text: 'Yashil evglenaning qorong‘ilikda heterotrof, yorug‘likda esa avtotrof oziqlanish xususiyati qanday ataladi?',
    points: 1.3,
    explanation: 'Ham avtotrof, ham heterotrof oziqlanishga qodirlik miksotrof oziqlanish deyiladi.',
    correct: 'miksotrof oziqlanish',
    distractors: ['parazit oziqlanish', 'saprotrof oziqlanish', 'xemosintez']
  }),
  // 4
  makeQ({
    text: 'Bezgak plazmodiysining asosiy (yakuniy) va oraliq xo‘jayini qaysi javobda to‘g‘ri ko‘rsatilgan?',
    points: 2.2,
    explanation: 'Bezgak plazmodiysi jinsiy ko‘payishini Anopheles chivinida (asosiy xo‘jayin), jinssiz ko‘payishini esa odamda (oraliq xo‘jayin) o‘tkazadi.',
    correct: 'asosiy xo‘jayin — Anopheles chivini; oraliq xo‘jayin — odam',
    distractors: ['asosiy xo‘jayin — odam; oraliq xo‘jayin — chivin', 'asosiy xo‘jayin — chivin; oraliq xo‘jayin — qoramol', 'asosiy xo‘jayin — suv shillig‘i; oraliq xo‘jayin — odam']
  }),
  // 5
  makeQ({
    text: 'Chuchuk suv gidrasi tana devorining qaysi qavatida otuvchi hujayralar joylashgan?',
    points: 1.3,
    explanation: 'Bo‘shliqichlilarning tashqi qavati — ektodermada otuvchi, teri-muskul, nerv va oraliq hujayralar joylashadi.',
    correct: 'ektodermada (tashqi qavatda)',
    distractors: ['entodermada (ichki qavatda)', 'mezodermada (o‘rta qavatda)', 'gastrovaskulyar bo‘shliqda']
  }),
  // 6
  makeQ({
    text: 'Bo‘shliqichlilarning nerv tizimi qaysi tipga kiradi?',
    points: 1.3,
    explanation: 'Gidra va boshqa bo‘shliqichlilarda nerv hujayralari butun tana bo‘ylab to‘rsimon tarqalgan — diffuz (tarqoq) nerv tizimi.',
    correct: 'diffuz (to‘rsimon) nerv tizimi',
    distractors: ['tugunli nerv tizimi', 'zanjirsimon nerv tizimi', 'naychasimon nerv tizimi']
  }),
  // 7
  makeQ({
    text: 'Yassi chuvalchanglarda (masalan, oq planariyada) tana bo‘shlig‘i qanday tuzilgan?',
    points: 1.3,
    explanation: 'Yassi chuvalchanglarda tana bo‘shlig‘i yo‘q; ichki organlar orasidagi joy g‘ovak parenxima hujayralari bilan to‘lgan.',
    correct: 'tana bo‘shlig‘i yo‘q, parenxima bilan to‘lgan',
    distractors: ['birlamchi tana bo‘shlig‘i (psevdoselom) mavjud', 'ikkilamchi tana bo‘shlig‘i (selom) mavjud', 'aralash tana bo‘shlig‘i (miksosel) mavjud']
  }),
  // 8
  makeQ({
    text: 'Jigar qurtining oraliq xo‘jayini va odam/hayvonga yuqadigan lichinka bosqichi qaysi?',
    points: 2.2,
    explanation: 'Jigar qurti asosiy xo‘jayini — qoramol/qo‘y/odam; oraliq xo‘jayini — kichik suv shillig‘i; yuqish bosqichi — adoleskariy (sista).',
    correct: 'oraliq xo‘jayin — kichik suv shillig‘i; yuqish bosqichi — adoleskariy',
    distractors: ['oraliq xo‘jayin — baliq; yuqish bosqichi — miratsidiy', 'oraliq xo‘jayin — qoramol; yuqish bosqichi — finna', 'oraliq xo‘jayin — chivin; yuqish bosqichi — sporotsista']
  }),
  // 9
  makeQ({
    text: 'Qoramol tasmasimon chuvalchangi (qoramol soliteri) ning odamga yuqish yo‘li qaysi?',
    points: 1.3,
    explanation: 'Odam yaxshi pishirilmagan yoki xom mol go‘shti tarkibidagi finna (lichinka) ni yeganida qoramol soliterini yuqtiradi.',
    correct: 'yaxshi pishirilmagan mol go‘shtidagi finna orqali',
    distractors: ['ifloslangan suv ichish orqali', 'chivin chaqishi orqali', 'teridan faol kiruvchi lichinka orqali']
  }),
  // 10
  makeQ({
    text: 'Exinokokk uchun odam qanday xo‘jayin rolini o‘ynaydi?',
    points: 1.3,
    explanation: 'Exinokokkning asosiy xo‘jayini — it, bo‘ri, tulki; oraliq xo‘jayini esa qoramol, qo‘y va odamdir (jigar, o‘pkada pufak hosil qiladi).',
    correct: 'oraliq xo‘jayin',
    distractors: ['asosiy (yakuniy) xo‘jayin', 'tashuvchi (vektor)', 'faqat o‘tkinchi mezbon']
  }),
  // 11
  makeQ({
    text: 'To‘garak chuvalchanglar (odam askaridasi) qaysi tana bo‘shlig‘iga ega?',
    points: 1.3,
    explanation: 'Nematodalarda suyuqlik bilan to‘lgan birlamchi tana bo‘shlig‘i (gidroskelet) mavjud.',
    correct: 'birlamchi tana bo‘shlig‘i (suyuqlik bilan to‘lgan)',
    distractors: ['tana bo‘shlig‘i yo‘q', 'ikkilamchi tana bo‘shlig‘i (selom)', 'aralash tana bo‘shlig‘i (miksosel)']
  }),
  // 12
  makeQ({
    text: 'Odam askaridasining ko‘payish va rivojlanish sikliga xos bo‘lgan to‘g‘ri xususiyatni belgilang.',
    points: 2.2,
    explanation: 'Askarida — ayrim jinsli, oraliq xo‘jayinsiz rivojlanadi; tuxumlari tashqi muhitda (kislorodli sharoitda) yetiladi va odamga yuvilmagan sabzavot/meva orqali yuqadi.',
    correct: 'ayrim jinsli, oraliq xo‘jayinsiz rivojlanadi; tuxumlari tuproqda kislorod ishtirokida yetiladi',
    distractors: ['germafrodit, oraliq xo‘jayini kichik suv shillig‘i', 'ayrim jinsli, faqat chivin chaqishidan yuqadi', 'germafrodit, teri orqali to‘g‘ridan-to‘g‘ri kiradi']
  }),
  // 13
  makeQ({
    text: 'Halqali chuvalchanglar (yomg‘ir chuvalchangi) da ilk bor paydo bo‘lgan ikkita muhim aromorfozni ko‘rsating.',
    points: 2.2,
    explanation: 'Halqali chuvalchanglarda ikkilamchi tana bo‘shlig‘i (selom) va yopiq qon aylanish tizimi ilk bor shakllangan.',
    correct: 'ikkilamchi tana bo‘shlig‘i (selom) va yopiq qon aylanish tizimi',
    distractors: ['ochiq qon aylanish tizimi va traxeya', 'ko‘krak qafasi va o‘pka', 'xorda va bosh miya']
  }),
  // 14
  makeQ({
    text: 'Yomg‘ir chuvalchangining harakatlanishida qaysi a’zo tayanch vazifasini bajaradi?',
    points: 1.3,
    explanation: 'Yomg‘ir chuvalchangi qisqa tukchalari (qillari) yordamida tuproqqa tayanib, bo‘ylama va halqa muskullarini qisqartirib siljiydi.',
    correct: 'tana halqalaridagi mayda tukchalar (qillar)',
    distractors: ['yon parapodiyalar', 'bo‘g‘imli oyoqlar', 'so‘rg‘ichlar']
  }),
  // 15
  makeQ({
    text: 'Molluskalar tipining barcha sinflari uchun xos bo‘lgan teri burmasi nima deb ataladi?',
    points: 1.3,
    explanation: 'Mantiya — molluskalarning ichki organlarini o‘rab turuvchi teri burmasi bo‘lib, u chig‘anoqni ajratadi.',
    correct: 'mantiya',
    distractors: ['kutikula', 'epidermis', 'plevra']
  }),
  // 16
  makeQ({
    text: 'Molluskalar sinflari va ularning vakillari to‘g‘ri moslashtirilgan javobni toping.\n1) qorinoyoqlilar; 2) ikkipallalilar; 3) boshoyoqlilar.\na) midiya, baqachanoq; b) sakkizoyoq, kalmar; c) tok shillig‘i, katta suv shillig‘i.',
    points: 2.2,
    explanation: 'Qorinoyoqlilar — tok va katta suv shillig‘i (1-c); ikkipallalilar — midiya, baqachanoq (2-a); boshoyoqlilar — sakkizoyoq, kalmar (3-b).',
    correct: '1-c; 2-a; 3-b',
    distractors: ['1-a; 2-b; 3-c', '1-b; 2-c; 3-a', '1-c; 2-b; 3-a']
  }),
  // 17
  makeQ({
    text: 'Qaysi molluskalar sinfida yopiq qon aylanish tizimi va murakkab rivojlangan bosh miya uchraydi?',
    points: 1.3,
    explanation: 'Boshoyoqli molluskalarda (kalmar, sakkizoyoq, karakatitsa) qon aylanish tizimi deyarli yopiq va nerv tizimi eng yuksak rivojlangan.',
    correct: 'boshoyoqli molluskalarda',
    distractors: ['qorinoyoqli molluskalarda', 'ikkipallali molluskalarda', 'barcha molluskalarda']
  }),
  // 18
  makeQ({
    text: 'Bo‘g‘imoyoqlilarning tana qoplamasi (tashqi skeleti) asosini qaysi organik modda tashkil etadi?',
    points: 1.3,
    explanation: 'Bo‘g‘imoyoqlilarning tashqi skeleti azot saqlovchi polisaxarid — xitindan iborat.',
    correct: 'xitin',
    distractors: ['selluloza', 'keratin', 'kraxmal']
  }),
  // 19
  makeQ({
    text: 'Daryo qisqichbaqasining nafas olish va ayirish organlari qaysilar?',
    points: 1.3,
    explanation: 'Qisqichbaqa jabralar bilan nafas oladi; ayirish organi — bosh qismida joylashgan bir juft yashil bezlar.',
    correct: 'jabralar; yashil bezlar',
    distractors: ['traxeyalar; Malpigi naychalari', 'o‘pka xaltalari; nefridiylar', 'teri; buyraklar']
  }),
  // 20
  makeQ({
    text: 'O‘rgimchaksimonlar sinfiga xos yurish oyoqlari soni va mo‘ylovlar holatini aniqlang.',
    points: 1.3,
    explanation: 'O‘rgimchaksimonlarda (o‘rgimchak, chayon, kana) 4 juft (8 ta) yurish oyog‘i bor, mo‘ylovlari esa yo‘q.',
    correct: '4 juft (8 ta) yurish oyog‘i, mo‘ylovlari yo‘q',
    distractors: ['3 juft (6 ta) yurish oyog‘i, 1 juft mo‘ylov', '5 juft (10 ta) yurish oyog‘i, 2 juft mo‘ylov', '2 juft yurish oyog‘i, 1 juft mo‘ylov']
  }),
  // 21
  makeQ({
    text: 'O‘rgimchaklarda hazm qilish jarayoni qanday o‘ziga xos xususiyatga ega?',
    points: 1.3,
    explanation: 'O‘rgimchak o‘lja tanasiga hazm shirasi yuborib, uni tashqarida eritadi va suyuq holda so‘rib oladi (ichakdan tashqari hazm).',
    correct: 'ichakdan tashqari (tashqi) hazm qilish kuzatiladi',
    distractors: ['o‘lja tishlari bilan maydalanib yutiladi', 'oshqozonida xitin tishchalar bilan eziladi', 'faqat o‘simlik shirasini filtrlaydi']
  }),
  // 22
  makeQ({
    text: 'Chayonlar va kanalarning o‘rgimchak bilan umumiy sinfga kirishini tasdiqlovchi belgi qaysi?',
    points: 1.3,
    explanation: 'Barchasi boshko‘krak va qorin bo‘limlariga, 4 juft yurish oyog‘iga hamda mo‘ylovsiz tuzilishga ega.',
    correct: '4 juft yurish oyog‘i va mo‘ylovlarining yo‘qligi',
    distractors: ['to‘r bezlari mavjudligi', '2 juft qanotga egaligi', 'jabralar bilan nafas olishi']
  }),
  // 23
  makeQ({
    text: 'Hasharotlarning qon aylanish tizimi qanday vazifani bajarmaydi?',
    points: 2.2,
    explanation: 'Hasharotlarda gazlar almashinuvini traxeyalar to‘g‘ridan-to‘g‘ri to‘qimalarga yetkazib bajaradi; qon (gemolimfa) O₂ va CO₂ tashishda deyarli qatnashmaydi.',
    correct: 'kislorod va karbonat angidrid gazlarini tashish',
    distractors: ['oziq moddalarni organlarga tashish', 'moddalar almashinuvi mahsulotlarini ayirish organlariga yetkazish', 'gormonlarni tashish']
  }),
  // 24
  makeQ({
    text: 'Chala o‘zgarish (to‘liqsiz metamorfoz) bilan rivojlanadigan hasharotlar qatorini belgilang.',
    points: 1.3,
    explanation: 'Chala o‘zgarishda g‘umbak davri bo‘lmaydi: tuxum → lichinka → imago (chigirtka, suvarak, qandala, bit, ninachi).',
    correct: 'chigirtka, suvarak, qandala',
    distractors: ['kapalak, qo‘ng‘iz, asalari', 'chivin, pashsha, chumoli', 'tut ipak qurti, may qo‘ng‘izi, burga']
  }),
  // 25
  makeQ({
    text: 'To‘liq o‘zgarish bilan rivojlanuvchi hasharotlarning rivojlanish bosqichlari ketma-ketligini ko‘rsating.',
    points: 1.3,
    explanation: 'To‘liq metamorfoz: tuxum → lichinka → g‘umbak → yetuk hasharot (imago).',
    correct: 'tuxum → lichinka → g‘umbak → imago',
    distractors: ['tuxum → g‘umbak → lichinka → imago', 'tuxum → lichinka → imago', 'tuxum → imago → g‘umbak']
  }),
  // 26
  makeQ({
    text: 'Hasharotlar va ularning og‘iz apparati turlari to‘g‘ri moslashtirilgan javobni toping.\n1) kapalak; 2) chigirtka; 3) chivin; 4) uy pashshasi.\na) kemiruvchi; b) yalovchi; c) sanchib-so‘ruvchi; d) so‘ruvchi (xartumli).',
    points: 2.2,
    explanation: 'Kapalak — so‘ruvchi (1-d); chigirtka — kemiruvchi (2-a); chivin — sanchib-so‘ruvchi (3-c); uy pashshasi — yalovchi (4-b).',
    correct: '1-d; 2-a; 3-c; 4-b',
    distractors: ['1-a; 2-d; 3-b; 4-c', '1-d; 2-c; 3-a; 4-b', '1-b; 2-a; 3-c; 4-d']
  }),
  // 27
  makeQ({
    text: 'Tut ipak qurtining qaysi bosqichida pilla o‘rash jarayoni boshlanadi?',
    points: 1.3,
    explanation: 'Tut ipak qurti lichinkasi (qurt) beshinchi yosh oxirida ipak bezlaridan pilla o‘rab, uning ichida g‘umbakka aylanadi.',
    correct: 'lichinkaning g‘umbakka aylanishi oldidan',
    distractors: ['imago tuxum qo‘ygandan keyin', 'tuxumdan endigina chiqqanda', 'kapalak juftlashganidan keyin']
  }),
  // 28
  makeQ({
    text: 'Xordalilar tipining barcha vakillari embrional yoki voyaga yetgan davrida qaysi uchta asosiy belgiga ega?',
    points: 2.2,
    explanation: 'Xordalilarda xorda (o‘q skelet), xorda ustida naychasimon nerv tizimi va halqumda jabra yoriqlari bo‘ladi.',
    correct: 'xorda, naychasimon nerv tizimi va halqum jabra yoriqlari',
    distractors: ['tashqi xitin skelet, qorin nerv zanjiri va traxeya', 'to‘rt kamerali yurak, jun qoplami va diafragma', 'so‘rg‘ichlar, mantiya bo‘shlig‘i va jabralar']
  }),
  // 29
  makeQ({
    text: 'Lansetnik qaysi kenja tipga mansub va unda yurak tuzilishi qanday?',
    points: 1.3,
    explanation: 'Lansetnik boshsiz xordalilar (boshqismli/boshchordalilar) kenja tipiga kiradi; unda haqiqiy yurak yo‘q, qonni qorin aortasining pulsatsiyasi haydaydi.',
    correct: 'boshchordalilar; haqiqiy yuragi yo‘q, qorin aortasi qisqaradi',
    distractors: ['umurtqalilar; ikki kamerali yurak', 'lichinkaxordalilar; uch kamerali yurak', 'boshchordalilar; to‘rt kamerali yurak']
  }),
  // 30
  makeQ({
    text: 'Tog‘ayli baliqlarni (akula, skat) suyakli baliqlardan ajratib turuvchi belgilar qaysilar?',
    points: 2.2,
    explanation: 'Tog‘ayli baliqlarda jabra qopqoqlari va suzgich pufagi yo‘q, skeleti tog‘aydan iborat, terisi plakoid tangachali.',
    correct: 'skeleti tog‘ayli, jabra qopqog‘i va suzgich pufagi yo‘q',
    distractors: ['suzgich pufagi va jabra qopqog‘i bor, tangachasi sikloid', 'skeleti suyakli, uch kamerali yurakka ega', 'jabralari yo‘q, o‘pka bilan nafas oladi']
  }),
  // 31
  makeQ({
    text: 'Baliqlarning yuragi necha kamerali va yurakdan qanday qon o‘tadi?',
    points: 1.3,
    explanation: 'Baliqlar yuragi 2 kamerali (1 bo‘lma + 1 qorincha) bo‘lib, undan faqat venoz qon o‘tadi va jabralarda arteriyaga aylanadi.',
    correct: '2 kamerali; faqat venoz qon',
    distractors: ['2 kamerali; faqat arterial qon', '3 kamerali; aralash qon', '4 kamerali; arterial va venoz qon']
  }),
  // 32
  makeQ({
    text: 'Suyakli baliqlarda suv bosimi, oqim yo‘nalishi va to‘siqlarni sezish organi qaysi?',
    points: 1.3,
    explanation: 'Yon chiziq organi suv oqimi, bosimi va tebranishlarini sezishga xizmat qiladi.',
    correct: 'yon chiziq organi',
    distractors: ['suzgich pufagi', 'dum suzgichi', 'jabra qopqog‘i']
  }),
  // 33
  makeQ({
    text: 'Baliqlarda suzgich pufagining asosiy funksiyasi nima?',
    points: 1.3,
    explanation: 'Suzgich pufagi gidrostatik organ bo‘lib, baliq tanasining zichligini o‘zgartirib suv qatlamida muvozanat saqlashga yordam beradi.',
    correct: 'gidrostatik vazifa — suv qatlamlarida ko‘tarilish va cho‘kishni boshqarish',
    distractors: ['ovqatni mexanik maydalash', 'qon bosimini oshirish', 'qishda kislorod saqlashning asosiy organi']
  }),
  // 34
  makeQ({
    text: 'Suvda ham quruqlikda yashovchilar (baqa) ning yuragi va qon aylanish doiralari soni qanday?',
    points: 1.3,
    explanation: 'Amfibiyalarda yurak 3 kamerali (2 bo‘lma, 1 qorincha) va 2 ta qon aylanish doirasi (katta va kichik) mavjud.',
    correct: '3 kamerali yurak, 2 ta qon aylanish doirasi',
    distractors: ['2 kamerali yurak, 1 ta qon aylanish doirasi', '4 kamerali yurak, 2 ta qon aylanish doirasi', '3 kamerali yurak, 1 ta qon aylanish doirasi']
  }),
  // 35
  makeQ({
    text: 'Baqaning qishki uyqu davrida nafas olishi asosan qaysi organ orqali amalga oshadi?',
    points: 1.3,
    explanation: 'Amfibiyalarning terisi yalang‘och, shilimshiq va qon tomirlariga boy bo‘lib, qishda va suv ostida teri orqali nafas olish asosiy rol o‘ynaydi.',
    correct: 'nam terisi orqali',
    distractors: ['jabralari orqali', 'faqat o‘pkasi orqali', 'havo xaltalari orqali']
  }),
  // 36
  makeQ({
    text: 'Baqa lichinkasi — itbaliqda yurak kameralari soni va nafas olish organi qanday?',
    points: 1.3,
    explanation: 'Itbaliq baliqsimon belgilarga ega: 2 kamerali yurak, 1 qon aylanish doirasi, jabralar va yon chiziq.',
    correct: '2 kamerali yurak, jabralar',
    distractors: ['3 kamerali yurak, o‘pka', '4 kamerali yurak, jabralar', '3 kamerali yurak, teri']
  }),
  // 37
  makeQ({
    text: 'Sudralib yuruvchilarning suvda ham quruqlikda yashovchilardan farqli ravishda quruqlikka to‘liq moslashuvini ta’minlagan asosiy belgilari qaysilar?',
    points: 2.2,
    explanation: 'Reptiliyalarda quruq shox qoplamali teri, ichki urug‘lanish, qobiqli tuxum, qovurg‘alar ishtirokidagi o‘pka nafasi va metanefrik buyraklar rivojlangan.',
    correct: 'shox tangachali quruq teri, ichki urug‘lanish va qobiqli tuxum',
    distractors: ['nam teri, tashqi urug‘lanish va qobiqsiz uvildiriq', 'issiq qonlilik, jun qoplami va diafragma', 'uch kamerali yurak va yon chiziq']
  }),
  // 38
  makeQ({
    text: 'Sudralib yuruvchilar ichida qaysi turkum vakillarida yurak to‘rt kamerali bo‘ladi?',
    points: 1.3,
    explanation: 'Timsohlarda yurak to‘liq 4 kamerali (lekin qorinchalardan chiqadigan aorta yoylari tutashgani uchun qisman aralash qon tarqaladi).',
    correct: 'timsohlarda',
    distractors: ['toshbaqalarda', 'ilonlarda', 'kaltakesaklarda']
  }),
  // 39
  makeQ({
    text: 'Ilonlarning kaltakesaklardan farqli ravishda ovqatni yirik holda yutishiga yordam beruvchi tuzilma xususiyati qaysi?',
    points: 1.3,
    explanation: 'Ilonlarda pastki jag‘ suyaklari cho‘ziluvchan pay (boylam) bilan birikkani uchun og‘zi juda keng ochiladi.',
    correct: 'jag‘ suyaklarining cho‘ziluvchan paylar bilan harakatchan birikishi',
    distractors: ['jag‘larining butunlay suyaklashib qotib qolishi', 'tishlarining umuman bo‘lmasligi', 'o‘ziga xos chaynash muskullarining rivojlanishi']
  }),
  // 40
  makeQ({
    text: 'Qushlarning uchishga moslashish belgilaridan biri — «qo‘sh nafas olish» qaysi organ tufayli amalga oshadi?',
    points: 2.2,
    explanation: 'Qushlarda o‘pkaga ulangan havo xaltalari mavjud; havo ham nafas olishda, ham chiqarishda o‘pkadan o‘tib gazlar almashinuvini ta’minlaydi.',
    correct: 'havo xaltalari ishtirokida',
    distractors: ['diafragma qisqarishi hisobiga', 'teri orqali nafas olish hisobiga', 'suzgich pufagi orqali']
  }),
  // 41
  makeQ({
    text: 'Qushlarda o‘ng aorta yoyi saqlanishi va yurak to‘rt kamerali bo‘lishi qanday ahamiyatga ega?',
    points: 1.3,
    explanation: 'Arterial va venoz qonning to‘liq ajralishi moddalar almashinuvining yuqoriligi va issiqqonlilik (gomoyotermlik) ni ta’minlaydi.',
    correct: 'arterial va venoz qon aralashmasligi — yuqori moddalar almashinuvi va issiqqonlilik',
    distractors: ['qon bosimining keskin pasayishi va sovuqqonlilik', 'qishki uyquga ketish qobiliyati', 'faqat suv ostida nafas olish imkoniyati']
  }),
  // 42
  makeQ({
    text: 'Qushlarning to‘sh suyagidagi baland o‘simta nima deb ataladi va u nimaga xizmat qiladi?',
    points: 1.3,
    explanation: 'To‘sh suyagi toji (kil) kuchli uchish (ko‘krak) muskullarining birikishi uchun xizmat qiladi.',
    correct: 'toj (kil); kuchli ko‘krak (uchish) muskullari birikadi',
    distractors: ['kurak; orqa oyoq muskullari birikadi', 'o‘mrov; bo‘yin muskullari birikadi', 'gumbaz; qorin muskullari birikadi']
  }),
  // 43
  makeQ({
    text: 'Qushlar oshqozonining ikki bo‘limi va ularning vazifalari to‘g‘ri ko‘rsatilgan javobni toping.',
    points: 1.3,
    explanation: 'Qushlar oshqozoni bezli (oshqozon shirasi ajratadi) va muskulli (qattiq ozuqani maydalaydi) bo‘limlardan iborat.',
    correct: 'bezli bo‘lim — shira ajratadi; muskulli bo‘lim — oziqni maydalaydi',
    distractors: ['bezli bo‘lim — oziqni maydalaydi; muskulli bo‘lim — suv shimadi', 'katta qorin — achitadi; shirdon — maydalaydi', 'jig‘ildon — shira ajratadi; ko‘richak — maydalaydi']
  }),
  // 44
  makeQ({
    text: 'Qushlarda ayirish tizimida qaysi organ yo‘qligi tana vaznini kamaytirishga xizmat qiladi?',
    points: 1.3,
    explanation: 'Qushlarda siydik pufagi bo‘lmaydi; siydik kislota kristallari tezda kloakadan tashqariga chiqariladi.',
    correct: 'siydik pufagi',
    distractors: ['buyrak', 'siydik yo‘li', 'kloaka']
  }),
  // 45
  makeQ({
    text: 'Sutemizuvchilar sinfiga xos bo‘lgan, boshqa barcha umurtqalilarda uchramaydigan tuzilmalar qaysilar?',
    points: 2.2,
    explanation: 'Diafragma, sut bezlari, jun qoplami, quloq suprasi va 3 ta eshitish suyakchasi (bolg‘acha, sandoncha, uzangi) sutemizuvchilarga xos.',
    correct: 'diafragma, sut bezlari, quloq suprasi va 3 ta eshitish suyakchasi',
    distractors: ['to‘rt kamerali yurak va issiqqonlilik', 'ichki urug‘lanish va qobiqli tuxum', 'bosh miya va orqa miya']
  }),
  // 46
  makeQ({
    text: 'Deyarli barcha sutemizuvchilarda (jirafada ham, sichqonda ham) bo‘yin umurtqalari soni nechta?',
    points: 1.3,
    explanation: 'Sutemizuvchilarning deyarli hammasida 7 ta bo‘yin umurtqasi mavjud (uzun bo‘yinli jirafada umurtqalar uzunlashgan, soni o‘zgarmagan).',
    correct: '7 ta',
    distractors: ['5 ta', '9 ta', '12 ta']
  }),
  // 47
  makeQ({
    text: 'Tuxum qo‘yuvchi sutemizuvchilar (birinchi darrandalar / kloakalilar) qatorini belgilang.',
    points: 1.3,
    explanation: 'O‘rdakburun va yexidna tuxum qo‘yib ko‘payadi, lekin bolalarini sut bilan boqadi (Avstraliyada yashaydi).',
    correct: 'o‘rdakburun va yexidna',
    distractors: ['kenguru va koala', 'ko‘rshapalak va tipratikan', 'delfin va kashalot']
  }),
  // 48
  makeQ({
    text: 'Xaltali sutemizuvchilarga (masalan, kenguru) xos bo‘lgan asosiy biologik xususiyat qaysi?',
    points: 1.3,
    explanation: 'Xaltalilarda yo‘ldosh yaxshi rivojlanmagan; bola juda kichik va rivojlanmagan holda tug‘iladi va ona qornidagi xaltada o‘sishni tugatadi.',
    correct: 'bola chala tug‘ilib, ona qornidagi teri xaltasida sut bilan oziqlanib yetiladi',
    distractors: ['tuxum qo‘yib ko‘payadi', 'yaxshi rivojlangan yo‘ldoshga ega', 'faqat suv muhitida ko‘payadi']
  }),
  // 49
  makeQ({
    text: 'Kavsh qaytaruvchi juft tuyoqli hayvonlar (sigir, qo‘y, bug‘u) oshqozonining 4 bo‘limi qaysi tartibda joylashgan?',
    points: 2.2,
    explanation: 'Kavsh qaytaruvchilarda oziq: katta qorin → to‘rqorin → qatqorin → shirdon (haqiqiy bezli oshqozon) yo‘nalishida o‘tadi.',
    correct: 'katta qorin → to‘rqorin → qatqorin → shirdon',
    distractors: ['shirdon → katta qorin → qatqorin → to‘rqorin', 'qatqorin → shirdon → to‘rqorin → katta qorin', 'to‘rqorin → katta qorin → shirdon → qatqorin']
  }),
  // 50
  makeQ({
    text: 'Kemiruvchilar (sichqon, kalamush, sug‘ur) dan quyonsimonlar (quyon, tovushqon) ning tish tuzilishidagi asosiy farqi nima?',
    points: 1.3,
    explanation: 'Kemiruvchilarda yuqori jag‘da 1 juft kurak tish, quyonsimonlarda esa 2 juft kurak tish (birining orqasida ikkinchi kichik juft) bor.',
    correct: 'quyonsimonlarda yuqori jag‘da 2 juft kurak tish bor',
    distractors: ['quyonsimonlarda qoziq tishlari juda yirik', 'kemiruvchilarda oziq tishlari yo‘q', 'quyonsimonlarda tishlar umuman o‘smaydi']
  }),
  // 51
  makeQ({
    text: 'Yirtqich sutemizuvchilar (bo‘ri, sher, yo‘lbars) ning qaysi tishlari «yirtqich tishlar» deb ataladi?',
    points: 1.3,
    explanation: 'Yirtqichlarda yuqori jag‘dagi oxirgi kichik oziq va pastki jag‘dagi birinchi katta oziq tishlari o‘tkir qirrali yirtqich tishlarga aylangan.',
    correct: 'kesuvchi qirrali katta oziq (yirtqich) tishlari',
    distractors: ['faqat oldingi kurak tishlari', 'faqat milk ostidagi sut tishlari', 'keng yassi chaynash tishlari']
  }),
  // 52
  makeQ({
    text: 'Primatlar turkumiga mansub odamsimon maymunlarga qaysi belgilar xos?',
    points: 1.3,
    explanation: 'Shimpanze, gorilla va orangutanda dum bo‘lmaydi, bosh miya katta va burmali, bosh barmoq qolganlariga qarama-qarshi joylashgan.',
    correct: 'dumsiz, yirik burmali bosh miya va qarama-qarshi joylashgan bosh barmoq',
    distractors: ['uzun tutuvchi dum va tuyoqlar', 'tashqi quloq suprasining yo‘qligi', 'bosh barmoqning yo‘qligi']
  }),
  // 53
  makeQ({
    text: 'Hasharotxo‘rlar va ko‘rshapalaklar o‘rtasidagi to‘g‘ri moslik qaysi?',
    points: 1.3,
    explanation: 'Ko‘rshapalaklar qo‘lqanotlilar turkumiga kiradi va qorong‘ida ultratovush exolokatsiyasi bilan yo‘l topadi; tipratikan va yerqazar — hasharotxo‘rlar.',
    correct: 'ko‘rshapalak — qo‘lqanotlilar (exolokatsiya); tipratikan — hasharotxo‘rlar',
    distractors: ['ko‘rshapalak — qushlar; tipratikan — kemiruvchilar', 'ikkalasi ham hasharotxo‘rlar turkumiga kiradi', 'ko‘rshapalak — hasharotxo‘rlar; tipratikan — qo‘lqanotlilar']
  }),
  // 54
  makeQ({
    text: 'Umurtqalilar sinflari va ularda aorta yoyining yo‘nalishi to‘g‘ri moslashtirilgan javobni toping.\n1) qushlar; 2) sutemizuvchilar; 3) sudralib yuruvchilar.\na) chap aorta yoyi; b) o‘ng aorta yoyi; c) har ikkala (o‘ng va chap) aorta yoyi.',
    points: 2.2,
    explanation: 'Qushlarda — faqat o‘ng aorta yoyi (1-b); sutemizuvchilarda — faqat chap aorta yoyi (2-a); reptiliyalarda — o‘ng va chap (3-c).',
    correct: '1-b; 2-a; 3-c',
    distractors: ['1-a; 2-b; 3-c', '1-c; 2-a; 3-b', '1-b; 2-c; 3-a']
  }),
  // 55
  makeQ({
    text: 'Kitlar va delfinlar (kitsimonlar) ning quruqlikdagi ajdodlardan kelib chiqqanini isbotlovchi dalil qaysi?',
    points: 1.3,
    explanation: 'Kitsimonlar o‘pka bilan nafas oladi, issiqqonli, bolasini tirik tug‘ib sut bilan emizadi va skeletida orqa oyoq rudimenti saqlanadi.',
    correct: 'o‘pka bilan nafas olishi, sut bilan emizishi va chanoq suyagi rudimenti',
    distractors: ['jabra bilan nafas olishi va tangachali terisi', 'dum suzgichining vertikal joylashuvi', 'uch kamerali yuragi']
  })
];
