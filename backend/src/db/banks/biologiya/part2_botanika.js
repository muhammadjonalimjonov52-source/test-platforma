import { makeQ } from './helpers.js';

export const PART2_BOTANIKA = [
  // 1
  makeQ({
    text: 'O‘simliklarning hosil qiluvchi to‘qimasi (meristema) ga xos xususiyatni aniqlang.',
    points: 1.3,
    explanation: 'Hosil qiluvchi to‘qima (meristema) yupqa qobiqli, yirik yadroli, tez bo‘linadigan hujayralardan iborat bo‘lib, o‘simlikning o‘sishini ta’minlaydi.',
    correct: 'yupqa qobiqli, yirik yadroli va doimiy bo‘linib turuvchi hujayralardan iborat',
    distractors: ['qalin yog‘ochlashgan devorli o‘lik hujayralardan iborat', 'hujayra oralig‘i keng va xloroplastlarga boy', 'faqat suv va mineral moddalarni zaxiralashga ixtisoslashgan']
  }),
  // 2
  makeQ({
    text: 'Barg va yosh novdalarda mexanik mustahkamlik beruvchi, devori notekis qalinlashgan tirik hujayralardan iborat to‘qima qaysi?',
    points: 1.3,
    explanation: 'Kollenxima tirik mexanik to‘qima bo‘lib, yosh poya va barg bandlarining egiluvchan mustahkamligini ta’minlaydi.',
    correct: 'kollenxima',
    distractors: ['sklerenxima', 'ksilema', 'floema']
  }),
  // 3
  makeQ({
    text: 'O‘simliklarda suv va mineral tuzlarni ildizdan barglarga ko‘taruvchi o‘tkazuvchi to‘qima qismi qanday ataladi?',
    points: 1.3,
    explanation: 'Ksilema (yog‘ochlik) naylari va traxeidlari orqali suv va mineral moddalar yuqoriga harakatlanadi.',
    correct: 'ksilema (yog‘ochlik)',
    distractors: ['floema (lub)', 'kambiy', 'periderma']
  }),
  // 4
  makeQ({
    text: 'Barglarda fotosintez natijasida hosil bo‘lgan organik moddalarni ildiz va mevalarga olib tushuvchi elaksimon naylar qaysi to‘qimaga kiradi?',
    points: 1.3,
    explanation: 'Floema (lub) tarkibidagi tirik elaksimon naylar organik moddalarni pastga va o‘sish nuqtalariga tashiydi.',
    correct: 'floema (lub)',
    distractors: ['ksilema (yog‘ochlik)', 'epidermis', 'xloro-parenxima']
  }),
  // 5
  makeQ({
    text: 'Daraxt poyasining eniga (yo‘g‘onlashib) o‘sishini ta’minlovchi ikkilamchi hosil qiluvchi to‘qima qaysi?',
    points: 1.3,
    explanation: 'Kambiy ksilema va floema orasida joylashgan bo‘lib, ichkariga yog‘ochlik, tashqariga lub hujayralarini ajratadi.',
    correct: 'kambiy',
    distractors: ['epidermis', 'o‘zak', 'po‘stloq parenximasi']
  }),
  // 6
  makeQ({
    text: 'Bir hujayrali yashil suvo‘tlar vakillari to‘g‘ri keltirilgan qatorni aniqlang.',
    points: 1.3,
    explanation: 'Xlamidomonada va xlorella bir hujayrali yashil suvo‘tlardir; ulotriks va spirogira — ko‘p hujayrali ipcha yashil suvo‘tlar.',
    correct: 'xlamidomonada va xlorella',
    distractors: ['ulotriks va spirogira', 'laminariya va porfira', 'sargassum va xara']
  }),
  // 7
  makeQ({
    text: 'Xlamidomonadaning xlorelladan asosiy farq qiluvchi tuzilish belgisini ko‘rsating.',
    points: 1.3,
    explanation: 'Xlamidomonada ikkita xivchin, qizil ko‘zcha (stigma) va kosasimon xromatofor bilan faol harakatlanadi; xlorellada xivchin yo‘q.',
    correct: 'ikkita xivchini va qizil ko‘zchasi borligi',
    distractors: ['xromatofori yo‘qligi', 'ildizpoyasi mavjudligi', 'faqat sporadan ko‘payishi']
  }),
  // 8
  makeQ({
    text: 'Spirogira suvo‘tining jinsiy ko‘payishi qanday amalga oshadi?',
    points: 1.3,
    explanation: 'Spirogira ikkita ip hujayralarining ko‘prikcha orqali qo‘shilishi — kon’yugatsiya yo‘li bilan jinsiy ko‘payadi.',
    correct: 'kon’yugatsiya yo‘li bilan',
    distractors: ['urug‘ kurtak orqali', 'qo‘sh urug‘lanish orqali', 'kurtaklanish orqali']
  }),
  // 9
  makeQ({
    text: 'Dengizlarda yashovchi qo‘ng‘ir suvo‘tlarga mansub vakilni aniqlang.',
    points: 1.3,
    explanation: 'Laminariya (dengiz karami) va fukus qo‘ng‘ir suvo‘tlardir; porfira va fillofora — qizil suvo‘tlar.',
    correct: 'laminariya (dengiz karami)',
    distractors: ['porfira', 'xlorella', 'ulotriks']
  }),
  // 10
  makeQ({
    text: 'Qizil suvo‘tlardan olinadigan va mikrobiologiya hamda oziq-ovqat sanoatida ishlatiladigan modda qaysi?',
    points: 1.3,
    explanation: 'Agar-agar fillofora, gellidium kabi qizil suvo‘tlardan olinadigan polisaxariddir.',
    correct: 'agar-agar',
    distractors: ['kraxmal', 'xitin', 'kauchuk']
  }),
  // 11
  makeQ({
    text: 'Lishayniklar organizmi qanday simbiozdan tashkil topgan?',
    points: 1.3,
    explanation: 'Lishayniklar zamburug‘ giflari (suv va mineral tuz beradi) hamda bir hujayrali yashil suvo‘t yoki sianobakteriya (organik modda sintezlaydi) simbiozidir.',
    correct: 'zamburug‘ va yashil suvo‘t (yoki sianobakteriya) simbiozidan',
    distractors: ['yo‘sin va qirqquloq simbiozidan', 'bakteriya va qirqquloq simbiozidan', 'o‘simlik ildizi va hasharot simbiozidan']
  }),
  // 12
  makeQ({
    text: 'Lishayniklarning ekologik ahamiyati qaysi xususiyatiga ko‘ra «tabiat indikatorlari» deb ataladi?',
    points: 1.3,
    explanation: 'Lishayniklar havo ifloslanishiga (ayniqsa SO₂ ga) juda sezgir bo‘lgani uchun toza havo indikatori hisoblanadi.',
    correct: 'havo ifloslanishiga juda sezgirligi',
    distractors: ['sho‘r tuproqni tez tozalashi', 'faqat qishda fotosintez qilishi', 'toshlarda tez o‘sib chiritishi']
  }),
  // 13
  makeQ({
    text: 'Yo‘sinlarning hayotiy siklida qaysi avlod ustunlik qiladi?',
    points: 2.2,
    explanation: 'Yo‘sinlar — yuksak o‘simliklar ichida gametofit (n, bargpoyali o‘simlik) avlodi sporofit (2n, ko‘sakcha) ustidan ustunlik qiladigan yagona bo‘limdir.',
    correct: 'gametofit (gaploid bargpoyali o‘simlik)',
    distractors: ['sporofit (diploid poya va ildizli o‘simlik)', 'endosperm (triploid)', 'urug‘ kurtak']
  }),
  // 14
  makeQ({
    text: 'Funariya yo‘sinini substratga biriktirib turuvchi va suv shimuvchi ingichka tolalar qanday nomlanadi?',
    points: 1.3,
    explanation: 'Yo‘sinlarda haqiqiy ildiz bo‘lmaydi, uning vazifasini rizoidlar bajaradi.',
    correct: 'rizoidlar',
    distractors: ['ildiz tukchalari', 'stolonlar', 'gajaklar']
  }),
  // 15
  makeQ({
    text: 'Sfagnum yo‘sinining bargida tirik yashil hujayralar bilan birga qanday o‘lik hujayralar joylashgan?',
    points: 1.3,
    explanation: 'Sfagnum bargida o‘z og‘irligidan 20–30 baravar ko‘p suv shimadigan rangsiz o‘lik suv saqlovchi hujayralar mavjud.',
    correct: 'suv saqlovchi rangsiz o‘lik hujayralar',
    distractors: ['yog‘ to‘plovchi qalin hujayralar', 'nektar ajratuvchi bezli hujayralar', 'qatron yo‘lli mexanik hujayralar']
  }),
  // 16
  makeQ({
    text: 'Qirqquloqlarning (zuhrasoch, qirqquloq) sporadan unib chiqadigan kichik yashil yuraksimon o‘simtasi nima deb ataladi?',
    points: 1.3,
    explanation: 'Qirqquloq sporasidan gametofit — o‘simta (protall) rivojlanadi; unda anteridiy va arxegoniy shakllanadi.',
    correct: 'o‘simta (gametofit / protall)',
    distractors: ['sporangiy', 'sorus', 'qo‘zoq']
  }),
  // 17
  makeQ({
    text: 'Yo‘sinlar va qirqquloqlarning jinsiy ko‘payishi (urug‘lanish) albatta qaysi omil ishtirokida amalga oshadi?',
    points: 1.3,
    explanation: 'Har ikki bo‘limda spermatozoidlar xivchinli bo‘lgani uchun arxegoniyga faqat suv (tomchi) orqali suzib yetib boradi.',
    correct: 'suv (namlik) ishtirokida',
    distractors: ['shamol orqali', 'hasharotlar yordamida', 'quruq issiq havoda']
  }),
  // 18
  makeQ({
    text: 'Qirqquloq bargi (vaya) ning orqa tomonida joylashgan sporangiylar to‘plami qanday ataladi?',
    points: 1.3,
    explanation: 'Qirqquloq bargi ostida qo‘ng‘ir rangli sporangiylar guruhi — soruslar joylashadi.',
    correct: 'soruslar',
    distractors: ['strobillalar', 'ko‘sakchalar', 'tuganaklar']
  }),
  // 19
  makeQ({
    text: 'Ochiq urug‘li o‘simliklarning (masalan, qarag‘ay, archa) urug‘li o‘simliklar ichida yopiq urug‘lilardan asosiy farqi nimada?',
    points: 2.2,
    explanation: 'Ochiq urug‘lilarda tuguncha (meva) bo‘lmaydi, urug‘lar qubba tangachalarida ochiq joylashadi, qo‘sh urug‘lanish kuzatilmaydi.',
    correct: 'urug‘larning meva ichida emas, qubba tangachalarida ochiq joylashishi',
    distractors: ['ildiz va poya to‘qimalarining yo‘qligi', 'faqat suvda yashashi', 'urug‘ o‘rniga spora hosil qilishi']
  }),
  // 20
  makeQ({
    text: 'Qarag‘ay urug‘idagi endospermning xromosoma to‘plami qanday va u qachon shakllanadi?',
    points: 2.2,
    explanation: 'Ochiq urug‘lilarda endosperm gaploid (n) bo‘lib, urug‘lanishdan OLDIN ona gametofitdan shakllanadi.',
    correct: 'gaploid (n), urug‘lanishdan oldin shakllanadi',
    distractors: ['triploid (3n), qo‘sh urug‘lanishda shakllanadi', 'diploid (2n), urug‘lanishdan keyin shakllanadi', 'tetraploid (4n), changlanishdan oldin shakllanadi']
  }),
  // 21
  makeQ({
    text: 'O‘simliklarning vegetativ ko‘payish organlari va ularga mos misollar to‘g‘ri berilgan javobni aniqlang.\n1) ildizpoya; 2) tuganak; 3) piyozbosh.\na) kartoshka, sholg‘omgul; b) ajriq, g‘umay; c) lola, sarimsoq.',
    points: 2.2,
    explanation: 'Ajriq va g‘umay — ildizpoya (1-b); kartoshka — tuganak (2-a); lola va sarimsoq — piyozbosh (3-c).',
    correct: '1-b; 2-a; 3-c',
    distractors: ['1-a; 2-c; 3-b', '1-c; 2-b; 3-a', '1-b; 2-c; 3-a']
  }),
  // 22
  makeQ({
    text: 'Ildizning qaysi zonasida ildiz tukchalari joylashgan bo‘lib, suv va mineral tuzlarni shimish vazifasini bajaradi?',
    points: 1.3,
    explanation: 'Ildiz qinlari → bo‘linish → o‘sish → shimish (ildiz tukchalari) → o‘tkazish zonalari ketma-ket joylashgan.',
    correct: 'shimish zonasida',
    distractors: ['bo‘linish zonasida', 'o‘sish zonasida', 'ildiz qinida']
  }),
  // 23
  makeQ({
    text: 'O‘q ildiz tizimiga ega o‘simliklar guruhini belgilang.',
    points: 1.3,
    explanation: 'Ikki urug‘pallali o‘simliklarda (g‘o‘za, no‘xat, sabzi, qoqio‘t) asosiy ildiz kuchli rivojlanib, o‘q ildiz tizimini hosil qiladi.',
    correct: 'g‘o‘za, no‘xat, sabzi',
    distractors: ['bug‘doy, makkajo‘xori, piyoz', 'sholi, arpa, lola', 'suli, sarimsoq, qamish']
  }),
  // 24
  makeQ({
    text: 'Shakl o‘zgargan yerosti novda (poya) hisoblanmaydigan organ qaysi?',
    points: 1.3,
    explanation: 'Sabzi va lavlagi — shakl o‘zgargan ildiz (ildizmeva). Tuganak, piyozbosh va ildizpoya — shakl o‘zgargan novdalardir.',
    correct: 'sabzi ildizmevasi',
    distractors: ['kartoshka tuganagi', 'g‘umay ildizpoyasi', 'lola piyozboshi']
  }),
  // 25
  makeQ({
    text: 'Barg tomirlanish turi bilan o‘simlik sinfi o‘rtasidagi to‘g‘ri moslikni aniqlang.',
    points: 1.3,
    explanation: 'Bir urug‘pallilarda parallel yoki yoysimon tomirlanish, ikki urug‘pallilarda to‘rsimon (patsimon/panjasimon) tomirlanish uchraydi.',
    correct: 'bug‘doy — parallel, lola — yoysimon, olma — to‘rsimon',
    distractors: ['bug‘doy — to‘rsimon, lola — parallel, olma — yoysimon', 'bug‘doy — yoysimon, lola — to‘rsimon, olma — parallel', 'bug‘doy — patsimon, lola — to‘rsimon, olma — parallel']
  }),
  // 26
  makeQ({
    text: 'Barg epidermisidagi og‘izchalar (stomalar) ning asosiy vazifasi nimadan iborat?',
    points: 1.3,
    explanation: 'Og‘izchalar ikkita yopuvchi hujayradan iborat bo‘lib, transpiratsiya (suv bug‘latish) va gazlar almashinuvini (CO₂/O₂) boshqaradi.',
    correct: 'gazlar almashinuvi va transpiratsiyani boshqarish',
    distractors: ['tuproqdan mineral tuzlarni shimish', 'kraxmalni uzoq muddat zaxiralash', 'chang donalarini hosil qilish']
  }),
  // 27
  makeQ({
    text: 'Gulli o‘simliklarda qo‘sh urug‘lanish jarayonini kim kashf etgan?',
    points: 1.3,
    explanation: '1898-yilda S. G. Navashin lola va martagon o‘simliklarida qo‘sh urug‘lanishni kashf qilgan.',
    correct: 'S. G. Navashin',
    distractors: ['K. A. Timiryazev', 'I. V. Michurin', 'N. I. Vavilov']
  }),
  // 28
  makeQ({
    text: 'Qo‘sh urug‘lanish natijasida murtak va endosperm qanday hujayralar qo‘shilishidan hosil bo‘ladi?',
    points: 2.2,
    explanation: '1-spermiy (n) + tuxum hujayra (n) → zigota (2n) → murtak. 2-spermiy (n) + markaziy hujayra (2n) → endosperm (3n).',
    correct: 'zigota (2n): spermiy + tuxum hujayra; endosperm (3n): spermiy + markaziy hujayra',
    distractors: ['zigota (3n): spermiy + markaziy hujayra; endosperm (2n): spermiy + tuxum hujayra', 'zigota (2n): ikki spermiy; endosperm (2n): tuxum + markaziy hujayra', 'zigota (n): tuxum hujayra; endosperm (2n): ikkita spermiy']
  }),
  // 29
  makeQ({
    text: 'Gulli o‘simlikning urug‘i va mevasi gulning qaysi qismlaridan rivojlanadi?',
    points: 1.3,
    explanation: 'Urug‘ kurtakdan urug‘, tuguncha devoridan esa meva (perikarp) shakllanadi.',
    correct: 'urug‘ — urug‘ kurtakdan, meva — tugunchadan',
    distractors: ['urug‘ — changdondan, meva — kosachadan', 'urug‘ — tumshuqchadan, meva — gultojidan', 'urug‘ — tugunchadan, meva — gulbanddan']
  }),
  // 30
  makeQ({
    text: 'To‘pgul turlari va ularning vakillari to‘g‘ri juftlangan qatorni aniqlang.\n1) soyabon; 2) savatcha; 3) boshoq.\na) kungaboqar, qoqio‘t; b) piyoz, gilos; c) zubturum, bug‘doy (murakkab boshoq).',
    points: 2.2,
    explanation: 'Soyabon — piyoz/gilos (1-b); savatcha — kungaboqar/qoqio‘t (2-a); boshoq — zubturum/bug‘doy (3-c).',
    correct: '1-b; 2-a; 3-c',
    distractors: ['1-a; 2-b; 3-c', '1-c; 2-a; 3-b', '1-b; 2-c; 3-a']
  }),
  // 31
  makeQ({
    text: 'Bir uyli o‘simliklar qaysi javobda to‘g‘ri berilgan?',
    points: 1.3,
    explanation: 'Bir uyli o‘simliklarda changchi va urug‘chi gullar bitta tupda joylashadi (masalan: makkajo‘xori, qovoq, bodring, yong‘oq).',
    correct: 'makkajo‘xori, qovoq, bodring',
    distractors: ['tol, terak, ismaloq', 'nashasimonlar, xurmo, terak', 'jiyda, tol, chigit']
  }),
  // 32
  makeQ({
    text: 'Karamdoshlar (Brassicaceae) oilasi gul formulasi va meva turini aniqlang.',
    points: 2.2,
    explanation: 'Karamdoshlar gul formulasi: K₄ C₄ A₂₊₄ G(₂) (4 ta kosachabarg, 4 ta tojbarg, 6 ta changchi — 2 qisqa, 4 uzun), mevasi qo‘zoq yoki qo‘zoqcha.',
    correct: 'K₄ C₄ A₂₊₄ G(₂); qo‘zoq yoki qo‘zoqcha',
    distractors: ['K₅ C₅ A∞ G₁; danakli yoki olma', 'K(₅) C(₅) A₅ G(₂); rezavor yoki ko‘sak', 'K(₅) C₁₊₂₊(₂) A(₉)₊₁ G₁; dukkak']
  }),
  // 33
  makeQ({
    text: 'Quyidagi o‘simliklardan qaysilari karamdoshlar oilasiga mansub?',
    points: 1.3,
    explanation: 'Karam, turp, sholg‘om, jag‘-jag‘, rediska va raps karamdoshlar oilasi vakillaridir.',
    correct: 'jag‘-jag‘, sholg‘om, raps',
    distractors: ['bedapoya, no‘xat, sebarga', 'pomidor, kartoshka, baqlajon', 'lavlagi, ismaloq, saksovul']
  }),
  // 34
  makeQ({
    text: 'Ra’nodoshlar (Rosaceae) oilasi vakillariga xos bo‘lgan umumiy belgi qaysi?',
    points: 1.3,
    explanation: 'Ra’nodoshlarda 5 ta kosachabarg, 5 ta tojbarg, ko‘p changchi (A∞) va har xil mevalar (danakli, olma, ko‘p yong‘oqcha, rezavor) uchraydi.',
    correct: '5 ta kosacha, 5 ta tojbarg va ko‘p changchiga egaligi',
    distractors: ['4 ta tojbarg va qo‘zoq meva hosil qilishi', 'kapalaksimon gul va dukkak meva', 'qoshgulbargi 3+3 va ko‘sak meva']
  }),
  // 35
  makeQ({
    text: 'Olma, nok va behi kabi o‘simliklar qaysi oilaga kiradi va ularning mevasi nima deb ataladi?',
    points: 1.3,
    explanation: 'Olma, nok, behi, olcha, o‘rik, na’matak ra’nodoshlar oilasiga kiradi. Olma/nok/behi — olma (soxta) meva.',
    correct: 'ra’nodoshlar; olma meva',
    distractors: ['dukkakdoshlar; ko‘sak meva', 'ituzumdoshlar; rezavor meva', 'gulxayridoshlar; yong‘oq meva']
  }),
  // 36
  makeQ({
    text: 'Dukkakdoshlar (Fabaceae) oilasi vakillari ildizida qaysi bakteriyalar simbioz yashab, atmosfera azotini o‘zlashtiradi?',
    points: 1.3,
    explanation: 'Tuganak bakteriyalari (Rhizobium) dukkakdoshlar ildizida tuganaklar hosil qilib, molekulyar N₂ ni o‘simlik o‘zlashtira oladigan holatga o‘tkazadi.',
    correct: 'tuganak bakteriyalari (Rhizobium)',
    distractors: ['sut kislota bakteriyalari', 'sirka kislota bakteriyalari', 'parazit chirituvchi bakteriyalar']
  }),
  // 37
  makeQ({
    text: 'Dukkakdoshlar gulining «kapalaksimon» tuzilishidagi tojbarglar nomi qaysi javobda to‘liq ko‘rsatilgan?',
    points: 1.3,
    explanation: 'Dukkakdoshlarda 1 ta yirik yelkan, 2 ta yon eshkak va 2 ta qo‘shilgan qayiqcha tojbarglar bo‘ladi (C₁₊₂₊(₂)).',
    correct: 'yelkan (1), eshkak (2) va qayiqcha (2 ta qo‘shilgan)',
    distractors: ['chinnak (2), toj (2) va qo‘ng‘iroq (1)', 'savat (1), tishcha (4) va lab (2)', 'naycha (3) va tilsimon (2)']
  }),
  // 38
  makeQ({
    text: 'Qo‘shilgan 9 ta va 1 ta erkin changchi — A(₉)₊₁ formulasi qaysi oila uchun xos?',
    points: 1.3,
    explanation: 'K(₅) C₁₊₂₊(₂) A(₉)₊₁ G₁ — dukkakdoshlar oilasining tipik gul formulasi.',
    correct: 'dukkakdoshlar',
    distractors: ['karamdoshlar', 'qovoqdoshlar', 'murakkabguldoshlar']
  }),
  // 39
  makeQ({
    text: 'Ituzumdoshlar (Solanaceae) oilasiga kiruvchi zaharli dorivor o‘simliklar qatorini belgilang.',
    points: 1.3,
    explanation: 'Mingdevona, bangidevona va belladonna (abris) ituzumdoshlar oilasiga mansub alkaloidli zaharli o‘simliklardir.',
    correct: 'mingdevona, bangidevona, belladonna',
    distractors: ['yantoq, beda, loviya', 'karam, sholg‘om, rediska', 'qovoq, tarvuz, qovun']
  }),
  // 40
  makeQ({
    text: 'Ituzumdoshlar oilasi vakillarining meva turlari qaysilar?',
    points: 1.3,
    explanation: 'Pomidor, baqlajon, qalampir, ituzumda rezavor meva; tamaki, mingdevona va bangidevonada ko‘sak meva bo‘ladi.',
    correct: 'rezavor va ko‘sak meva',
    distractors: ['qo‘zoq va qo‘zoqcha', 'dukkak va yong‘oq', 'don va pista meva']
  }),
  // 41
  makeQ({
    text: 'Qovoqdoshlar (Cucurbitaceae) oilasi vakillarining mevasi qanday ataladi?',
    points: 1.3,
    explanation: 'Qovoq, tarvuz, qovun va bodringning etdor, qattiq po‘stli ko‘p urug‘li mevasi qovoq meva deyiladi.',
    correct: 'qovoq meva',
    distractors: ['danakli meva', 'ko‘sak meva', 'dukkak meva']
  }),
  // 42
  makeQ({
    text: 'Sho‘radoshlar (Chenopodiaceae) oilasiga mansub cho‘l va qurg‘oqchil hudud o‘simliklarini toping.',
    points: 1.3,
    explanation: 'Saksovul, cherkez, sho‘ra, lavlagi va ismaloq sho‘radoshlar oilasiga mansub vakillardir.',
    correct: 'saksovul, cherkez, lavlagi, ismaloq',
    distractors: ['g‘o‘za, tugmachagul, kanop', 'lola, boychechak, piyoz', 'bug‘doy, suli, qamish']
  }),
  // 43
  makeQ({
    text: 'Gulxayridoshlar (Malvaceae) oilasi vakillarining changchilari qanday joylashgan?',
    points: 2.2,
    explanation: 'G‘o‘za, kanop va gulxayrida ko‘p sonli changchilar urug‘chi atrofida ipchalari bilan qo‘shilib naycha hosil qiladi (A(∞)).',
    correct: 'ko‘p changchilar ipchalari bilan qo‘shilib urug‘chi atrofida naycha hosil qiladi',
    distractors: ['2 ta qisqa va 4 ta uzun bo‘lib alohida turadi', 'changchilar tojbarglarga bittadan yopishadi', 'changchilar soni doim 3 ta bo‘ladi']
  }),
  // 44
  makeQ({
    text: 'O‘zbekistonda muhim texnik ekin bo‘lgan g‘o‘za va kanop qaysi oilaga mansub?',
    points: 1.3,
    explanation: 'G‘o‘za (Gossypium), kanop, gulxayri va tugmachagul gulxayridoshlar oilasi vakillaridir.',
    correct: 'gulxayridoshlar',
    distractors: ['sho‘radoshlar', 'ra’nodoshlar', 'bug‘doydoshlar']
  }),
  // 45
  makeQ({
    text: 'Murakkabguldoshlar (Asteraceae) oilasining eng muhim xususiyatlari qaysi javobda to‘g‘ri berilgan?',
    points: 2.2,
    explanation: 'Murakkabguldoshlarda to‘pgul — savatcha, mevasi — pista meva (ko‘pincha popukli), gullari naychasimon, tilsimon, soxta tilsimon yoki voronkasimon.',
    correct: 'savatcha to‘pgul va pista meva',
    distractors: ['soyabon to‘pgul va qo‘zoq meva', 'shingil to‘pgul va dukkak meva', 'ro‘vak to‘pgul va don meva']
  }),
  // 46
  makeQ({
    text: 'Quyidagi o‘simliklar guruhidan qaysi biri murakkabguldoshlar oilasiga kiradi?',
    points: 1.3,
    explanation: 'Kungaboqar, qoqio‘t, shuvoq, moychechak, bo‘tako‘z va mahsar murakkabguldoshlar oilasi vakillaridir.',
    correct: 'kungaboqar, qoqio‘t, shuvoq, moychechak',
    distractors: ['pomidor, kartoshka, qalampir, tamaki', 'sabzi, petrushka, ukrop, shivit', 'olma, nok, gilos, na’matak']
  }),
  // 47
  makeQ({
    text: 'Bir urug‘pallali o‘simliklar oilalari to‘liq berilgan qatorni aniqlang.',
    points: 1.3,
    explanation: 'Loladoshlar, piyozdoshlar va bug‘doydoshlar (g‘alladoshlar) bir urug‘pallilar sinfiga kiradi.',
    correct: 'loladoshlar, piyozdoshlar, bug‘doydoshlar',
    distractors: ['loladoshlar, karamdoshlar, piyozdoshlar', 'bug‘doydoshlar, dukkakdoshlar, sho‘radoshlar', 'piyozdoshlar, ra’nodoshlar, ituzumdoshlar']
  }),
  // 48
  makeQ({
    text: 'Loladoshlar (Liliaceae) oilasining gul formulasini belgilang.',
    points: 1.3,
    explanation: 'Loladoshlarda oddiy gulqo‘rg‘on 3+3 ta gulqo‘rg‘on bargchasidan iborat, 3+3 ta changchi va 3 meva bargli urug‘chi: P₃₊₃ A₃₊₃ G(₃).',
    correct: 'P₃₊₃ A₃₊₃ G(₃)',
    distractors: ['P₂₊₂ A₃ G₁', 'K₄ C₄ A₂₊₄ G(₂)', 'K₅ C₅ A∞ G∞']
  }),
  // 49
  makeQ({
    text: 'Piyozdoshlar (Alliaceae) oilasining loladoshlardan ajralib turuvchi to‘pgul va tarkibiy belgisi qaysi?',
    points: 1.3,
    explanation: 'Piyozdoshlarda gul to‘plami — oddiy soyabon, barg va piyozboshida fitonsid moddalar ko‘p bo‘ladi.',
    correct: 'soyabon to‘pgulga va kuchli fitonsidlarga egaligi',
    distractors: ['savatcha to‘pgul va pista mevaga egaligi', 'dukkak meva va tuganak bakteriyalariga egaligi', 'yog‘ochlashgan poya va qanotchali mevaga egaligi']
  }),
  // 50
  makeQ({
    text: 'Bug‘doydoshlar (Poaceae) oilasining poyasi qanday ataladi va u qayerdan o‘sadi?',
    points: 1.3,
    explanation: 'Bug‘doydoshlar poyasi — somonpoya (bo‘g‘imlari to‘la, bo‘g‘im oralig‘i ichi bo‘sh) va u bo‘g‘im asosidan (interkalyar) o‘sadi.',
    correct: 'somonpoya; bo‘g‘im asosidan (interkalyar) o‘sadi',
    distractors: ['yog‘och poya; faqat kambiy hisobiga o‘sadi', 'tuganak poya; faqat uchidan o‘sadi', 'chirmashuvchi poya; ildiz qini hisobiga o‘sadi']
  }),
  // 51
  makeQ({
    text: 'Bug‘doy, sholi va makkajo‘xori o‘simliklarining mevasi qaysi meva turiga kiradi?',
    points: 1.3,
    explanation: 'Bug‘doydoshlar mevasi — quruq bir urug‘li don meva (meva po‘sti urug‘ po‘sti bilan qo‘shilib ketgan).',
    correct: 'don meva',
    distractors: ['pista meva', 'yong‘oq meva', 'ko‘sak meva']
  }),
  // 52
  makeQ({
    text: 'Qaysi oila vakillari (oshqovoq, makkajo‘xori, sholi) da don/urug‘ qobig‘i hamda urug‘ palla soni to‘g‘ri moslashtirilgan?',
    points: 2.2,
    explanation: 'Makkajo‘xori va sholi — bir urug‘pallali (bug‘doydoshlar, don meva); oshqovoq — ikki urug‘pallali (qovoqdoshlar, qovoq meva).',
    correct: 'makkajo‘xori va sholi — 1 urug‘palla; oshqovoq — 2 urug‘palla',
    distractors: ['sholi va oshqovoq — 1 urug‘palla; makkajo‘xori — 2 urug‘palla', 'uchalasi ham 1 urug‘pallali', 'makkajo‘xori — 2 urug‘palla; sholi va oshqovoq — 1 urug‘palla']
  }),
  // 53
  makeQ({
    text: 'O‘simliklarning turli oilalarini ulardagi meva turlari bilan to‘g‘ri moslashtiring.\n1) karamdoshlar; 2) dukkakdoshlar; 3) gulxayridoshlar; 4) murakkabguldoshlar.\na) pista; b) qo‘zoq; c) dukkak; d) ko‘sak.',
    points: 2.2,
    explanation: 'Karamdoshlar — qo‘zoq (1-b), dukkakdoshlar — dukkak (2-c), gulxayridoshlar — ko‘sak (3-d), murakkabguldoshlar — pista (4-a).',
    correct: '1-b; 2-c; 3-d; 4-a',
    distractors: ['1-c; 2-b; 3-a; 4-d', '1-b; 2-d; 3-c; 4-a', '1-a; 2-c; 3-d; 4-b']
  }),
  // 54
  makeQ({
    text: 'O‘simlik urug‘ining unib chiqishi uchun qaysi uchta asosiy tashqi sharoit zarur?',
    points: 1.3,
    explanation: 'Urug‘ unishi uchun suv (namlik), kislorod (havo) va yetarli harorat zarur; yorug‘lik ko‘pchilik urug‘lar uchun shart emas.',
    correct: 'suv, havo (kislorod) va qulay harorat',
    distractors: ['yorug‘lik, karbonat angidrid va mineral o‘g‘it', 'faqat suv va quyosh nuri', 'qorong‘ulik, azot va yuqori bosim']
  }),
  // 55
  makeQ({
    text: 'Shamol yordamida changlanuvchi o‘simliklar (bug‘doy, makkajo‘xori, terak) guliga xos belgi qaysi?',
    points: 1.3,
    explanation: 'Shamol bilan changlanuvchi gullar ko‘rimsiz, hidsiz va nektarsiz bo‘ladi, ammo ko‘p miqdorda yengil quruq chang hosil qiladi.',
    correct: 'ko‘rimsiz, nektarsiz bo‘lib, juda ko‘p yengil chang hosil qiladi',
    distractors: ['yorqin rangli, xushbo‘y va ko‘p nektarli bo‘ladi', 'yopishqoq og‘ir chang va yirik gultojibargga ega', 'faqat hasharotlarni jalb qiluvchi rangli kosachali']
  })
];
