import { makeQ } from './helpers.js';

export const PART4_ANATOMIYA_EKOLOGIYA = [
  // 1
  makeQ({
    text: 'Odam organizmidagi to‘qimalardan qaysi biri hujayraaro moddasi kam, hujayralari zich joylashgan va bazal membranada yotadigan xususiyatga ega?',
    points: 1.3,
    explanation: 'Epiteliy to‘qimasi zich joylashgan hujayralardan iborat bo‘lib, qoplovchi, himoya va bezli (sekretor) vazifalarni bajaradi.',
    correct: 'epiteliy to‘qimasi',
    distractors: ['biriktiruvchi to‘qima', 'muskul to‘qimasi', 'nerv to‘qimasi']
  }),
  // 2
  makeQ({
    text: 'Qon, limfa, suyak va tog‘ay odam organizmidagi qaysi to‘qima guruhiga kiradi?',
    points: 1.3,
    explanation: 'Biriktiruvchi to‘qimalarda hujayraaro modda ko‘p bo‘ladi; ularga qon, limfa, suyak, tog‘ay, yog‘ va paylar kiradi.',
    correct: 'biriktiruvchi to‘qimaga',
    distractors: ['epiteliy to‘qimasiga', 'ko‘ndalang-targ‘il muskul to‘qimasiga', 'nerv to‘qimasiga']
  }),
  // 3
  makeQ({
    text: 'Silliq muskul to‘qimasining ko‘ndalang-targ‘il skelet muskulidan asosiy farqi qaysi?',
    points: 1.3,
    explanation: 'Silliq muskul tolalari bir yadroli, duksimon bo‘lib, ixtiyorsiz (vegetativ nerv tizimi boshqaruvida) sekin qisqaradi.',
    correct: 'bir yadroli, duksimon va ixtiyorsiz qisqaradi',
    distractors: ['ko‘p yadroli, tez charchaydi va ixtiyoriy qisqaradi', 'faqat yurak devorida joylashgan', 'suyaklarga pay orqali birikadi']
  }),
  // 4
  makeQ({
    text: 'Odam umurtqa pog‘onasidagi umurtqalar soni bo‘limlar bo‘yicha to‘g‘ri ko‘rsatilgan qatorni toping.',
    points: 2.2,
    explanation: 'Odamda 7 bo‘yin, 12 ko‘krak, 5 bel, 5 dumg‘aza (birlashgan) va 4–5 dum umurtqasi (jami 33–34 ta) bor.',
    correct: '7 bo‘yin, 12 ko‘krak, 5 bel, 5 dumg‘aza, 4–5 dum',
    distractors: ['5 bo‘yin, 12 ko‘krak, 7 bel, 5 dumg‘aza, 4 dum', '7 bo‘yin, 10 ko‘krak, 6 bel, 5 dumg‘aza, 5 dum', '6 bo‘yin, 12 ko‘krak, 5 bel, 4 dumg‘aza, 4 dum']
  }),
  // 5
  makeQ({
    text: 'Naysimon suyaklarning bo‘yiga va eniga o‘sishi qaysi qismlari hisobiga amalga oshadi?',
    points: 1.3,
    explanation: 'Naysimon suyak bo‘yiga epifizar tog‘ay plastinkasi hisobiga, eniga esa suyak usti pardasi (periost) hisobiga o‘sadi.',
    correct: 'bo‘yiga — tog‘ay plastinkasi, eniga — suyak usti pardasi hisobiga',
    distractors: ['bo‘yiga — sariq ilik, eniga — qizil ilik hisobiga', 'bo‘yiga — suyak usti pardasi, eniga — tog‘ay hisobiga', 'faqat kalsiy tuzlari cho‘kishi hisobiga']
  }),
  // 6
  makeQ({
    text: 'Odam qonidagi shaklli elementlardan qaysilari yadrosiz bo‘ladi?',
    points: 1.3,
    explanation: 'Yetuk eritrotsitlar (kislorod tashuvchi) va trombotsitlar (qon ivishi) yadrosiz; leykotsitlar yadroli.',
    correct: 'eritrotsitlar va trombotsitlar',
    distractors: ['leykotsitlar va eritrotsitlar', 'faqat leykotsitlar', 'barcha qon hujayralari yadroli']
  }),
  // 7
  makeQ({
    text: 'AB0 tizimi bo‘yicha III (B) qon guruhiga ega odamning eritrotsitida qanday agglyutinogen va plazmasida qanday agglyutinin bo‘ladi?',
    points: 2.2,
    explanation: 'III (B) guruh: eritrotsitda B agglyutinogeni, plazmada α (anti-A) agglyutinini mavjud.',
    correct: 'B agglyutinogeni va α agglyutinini',
    distractors: ['A agglyutinogeni va β agglyutinini', 'A va B agglyutinogenlari, agglyutinin yo‘q', 'agglyutinogen yo‘q, α va β agglyutininlari']
  }),
  // 8
  makeQ({
    text: 'Odamda kichik (o‘pka) qon aylanish doirasi yurakning qaysi bo‘limidan boshlanib, qaysi bo‘limida tugaydi?',
    points: 1.3,
    explanation: 'Kichik doira o‘ng qorinchadan (o‘pka arteriyasi — venoz qon) boshlanib, chap bo‘lmada (o‘pka venalari — arterial qon) tugaydi.',
    correct: 'o‘ng qorinchadan boshlanib, chap bo‘lmada tugaydi',
    distractors: ['chap qorinchadan boshlanib, o‘ng bo‘lmada tugaydi', 'o‘ng bo‘lmadan boshlanib, chap qorinchada tugaydi', 'chap bo‘lmadan boshlanib, o‘ng qorinchada tugaydi']
  }),
  // 9
  makeQ({
    text: 'Yurak siklining umumiy davomiyligi 0,8 soniya bo‘lganda bo‘lmalar va qorinchalar qisqarishi (sistolasi) hamda umumiy bo‘shashish (diastola) vaqtlari qanday taqsimlanadi?',
    points: 2.2,
    explanation: 'Yurak sikli (0,8 s): bo‘lmalar sistolasi — 0,1 s; qorinchalar sistolasi — 0,3 s; umumiy pauza (diastola) — 0,4 s.',
    correct: 'bo‘lmalar 0,1 s; qorinchalar 0,3 s; umumiy pauza 0,4 s',
    distractors: ['bo‘lmalar 0,2 s; qorinchalar 0,2 s; umumiy pauza 0,4 s', 'bo‘lmalar 0,3 s; qorinchalar 0,1 s; umumiy pauza 0,4 s', 'bo‘lmalar 0,1 s; qorinchalar 0,4 s; umumiy pauza 0,3 s']
  }),
  // 10
  makeQ({
    text: 'Yurakning chap bo‘lmasi va chap qorinchasi o‘rtasida qanday klapan joylashgan?',
    points: 1.3,
    explanation: 'Chap bo‘lma va chap qorincha orasida ikki tavaqali (mitral), o‘ng tomonida uch tavaqali (trikuspidal) klapan joylashadi.',
    correct: 'ikki tavaqali (mitral) klapan',
    distractors: ['uch tavaqali (trikuspidal) klapan', 'yarimoysimon klapan', 'venoz klapan']
  }),
  // 11
  makeQ({
    text: 'Qon ivishi jarayonida eruvchan fibrinogen oqsilining erimaydigan fibrin tolalariga aylanishi qaysi ferment va ion ishtirokida kechadi?',
    points: 2.2,
    explanation: 'Trombin fermenti va Ca²⁺ ionlari ishtirokida fibrinogen erimaydigan fibrin to‘riga aylanadi.',
    correct: 'trombin fermenti va Ca²⁺ ionlari ishtirokida',
    distractors: ['pepsin fermenti va Na⁺ ionlari ishtirokida', 'amilaza fermenti va K⁺ ionlari ishtirokida', 'geparin va Fe²⁺ ionlari ishtirokida']
  }),
  // 12
  makeQ({
    text: 'Odam nafas yo‘llarining to‘g‘ri ketma-ketligini belgilang.',
    points: 1.3,
    explanation: 'Havo burun bo‘shlig‘i → halqum → hiqildoq → kekirdak (traxeya) → bronxlar → o‘pka alveolalari tartibida o‘tadi.',
    correct: 'burun bo‘shlig‘i → halqum → hiqildoq → kekirdak → bronxlar → alveolalar',
    distractors: ['burun bo‘shlig‘i → hiqildoq → halqum → bronxlar → kekirdak → alveolalar', 'burun bo‘shlig‘i → qizilo‘ngach → kekirdak → bronxlar → alveolalar', 'burun bo‘shlig‘i → halqum → kekirdak → hiqildoq → alveolalar']
  }),
  // 13
  makeQ({
    text: 'O‘pka alveolalarida kislorod va karbonat angidrid gazlarining almashinuvi qaysi fizik qonuniyat asosida sodir bo‘ladi?',
    points: 1.3,
    explanation: 'Gazlar parsial bosim farqi bo‘yicha (yuqori bosimdan past bosimga) oddiy diffuziya yo‘li bilan almashinadi.',
    correct: 'parsial bosim farqi bo‘yicha diffuziya yo‘li bilan',
    distractors: ['ATF sarflanadigan faol transport bilan', 'osmotik bosim orqali filtratsiya bilan', 'fagotsitoz jarayoni orqali']
  }),
  // 14
  makeQ({
    text: 'Nafas olish markazi bosh miyaning qaysi bo‘limida joylashgan va uni asosan qaysi omil qo‘zg‘atadi?',
    points: 1.3,
    explanation: 'Nafas olish markazi uzunchoq miyada joylashgan; qondagi CO₂ konsentratsiyasi ortishi uni eng kuchli qo‘zg‘atuvchi gumoral omildir.',
    correct: 'uzunchoq miyada; qondagi CO₂ miqdorining ortishi',
    distractors: ['miyachada; qondagi O₂ miqdorining ortishi', 'o‘rta miyada; qondagi azot ortishi', 'oraliq miyada; glukoza miqdori pasayishi']
  }),
  // 15
  makeQ({
    text: 'Odam og‘iz bo‘shlig‘ida so‘lak tarkibidagi qaysi ferment kraxmalni maltozagacha parchalaydi?',
    points: 1.3,
    explanation: 'So‘lakdagi amilaza (ptialin) kuchsiz ishqoriy muhitda kraxmalni maltoza disaxaridigacha parchalaydi.',
    correct: 'amilaza (ptialin)',
    distractors: ['pepsin', 'tripsin', 'lipaza']
  }),
  // 16
  makeQ({
    text: 'Oshqozon shirasida oqsillarni peptonlargacha parchalaydigan ferment va uning faollanishi uchun zarur kislotani ko‘rsating.',
    points: 1.3,
    explanation: 'Oshqozonning kislotali (HCl) muhitida pepsinogen faol pepsinga aylanib, oqsillarni parchalaydi.',
    correct: 'pepsin va xlorid kislota (HCl)',
    distractors: ['tripsin va sulfat kislota', 'amilaza va sirka kislota', 'lipaza va sut kislota']
  }),
  // 17
  makeQ({
    text: 'Jigar ishlab chiqaradigan o‘t (safro) suyuqligining hazm qilishdagi asosiy vazifasi qaysi?',
    points: 1.3,
    explanation: 'O‘tda ferment bo‘lmaydi; u yog‘larni mayda tomchilarga emulgatsiyalaydi va lipaza fermentini faollashtiradi.',
    correct: 'yog‘larni emulgatsiyalash va lipaza faolligini oshirish',
    distractors: ['oqsillarni aminokislotalargacha parchalash', 'kraxmalni glukozaga aylantirish', 'vitamin D ni sintezlash']
  }),
  // 18
  makeQ({
    text: 'Hazm qilingan oziq moddalarning (aminokislotalar, monosaxaridlar, yog‘ kislotalari) asosiy so‘rilish joyi qaysi?',
    points: 1.3,
    explanation: 'Ingichka ichak devoridagi vorsinkalar juda katta so‘rish yuzasini hosil qiladi; aminokislota va glukoza qonga, yog‘lar limfaga so‘riladi.',
    correct: 'ingichka ichak vorsinkalari',
    distractors: ['yo‘g‘on ichak devori', 'oshqozon shilliq qavati', 'qizilo‘ngach']
  }),
  // 19
  makeQ({
    text: 'Buyrakning tuzilish va funksional birligi bo‘lgan nefronda birlamchi siydik qayerda hosil bo‘ladi?',
    points: 1.3,
    explanation: 'Shumlyanskiy–Boumen kapsulasi va kapillyar koptokchada qon plazmasining filtratsiyasi natijasida birlamchi siydik (kuniga ~150–180 l) hosil bo‘ladi.',
    correct: 'Boumen kapsulasida filtratsiya yo‘li bilan',
    distractors: ['buyrak jomida reabsorbsiya yo‘li bilan', 'siydik pufagida sekretsiya yo‘li bilan', 'Genle halqasida osmos yo‘li bilan']
  }),
  // 20
  makeQ({
    text: 'Sog‘lom odamning ikkilamchi siydigida quyidagi moddalardan qaysi biri bo‘lmasligi kerak?',
    points: 1.3,
    explanation: 'Birlamchi siydikdagi glukoza va aminokislotalar kanalchalarda to‘liq qayta so‘riladi (reabsorbsiya), shuning uchun ikkilamchi siydikda glukoza va oqsil bo‘lmaydi.',
    correct: 'glukoza va oqsillar',
    distractors: ['mochevina', 'suv', 'mineral tuzlar']
  }),
  // 21
  makeQ({
    text: 'Odam bosh miyasi bo‘limlari va ularning vazifalari to‘g‘ri moslashtirilgan javobni toping.\n1) miyacha; 2) uzunchoq miya; 3) oraliq miya (gipotalamus).\na) nafas olish, yurak urishi va yutish reflekslari; b) harakat koordinatsiyasi va muvozanat; c) tana harorati, ochlik va chanqoqlikni boshqarish.',
    points: 2.2,
    explanation: 'Miyacha — muvozanat va koordinatsiya (1-b); uzunchoq miya — hayotiy muhim reflekslar (2-a); gipotalamus — gomoyostaz va harorat (3-c).',
    correct: '1-b; 2-a; 3-c',
    distractors: ['1-a; 2-b; 3-c', '1-c; 2-a; 3-b', '1-b; 2-c; 3-a']
  }),
  // 22
  makeQ({
    text: 'Refleks yoyining qaysi qismi retseptordan kelgan nerv impulsini markaziy nerv tizimiga yetkazadi?',
    points: 1.3,
    explanation: 'Sezuvchi (afferent / markazga intiluvchi) neyron impulsni retseptordan MNT ga olib boradi.',
    correct: 'sezuvchi (afferent) neyron',
    distractors: ['harakat (efferent) neyron', 'effektor (ishchi organ)', 'oraliq neyron']
  }),
  // 23
  makeQ({
    text: 'Vegetativ nerv tizimining simpatik bo‘limi faollashganda odam organizmida qanday o‘zgarish kuzatiladi?',
    points: 2.2,
    explanation: 'Simpatik tizim («kurash yoki qoch») yurak urishini tezlashtiradi, ko‘z qorachig‘ini kengaytiradi, bronxlarni kengaytiradi va ichak harakatini susaytiradi.',
    correct: 'yurak urishi tezlashadi, qorachiq kengayadi, hazm susayadi',
    distractors: ['yurak urishi sekinlashadi, qorachiq torayadi, hazm tezlashadi', 'barcha ichki organlar faoliyati birdek to‘xtaydi', 'faqat skelet muskullari bo‘shashadi']
  }),
  // 24
  makeQ({
    text: 'Ko‘zning qaysi qismida yorug‘likni sezuvchi tayoqcha va kolbachasimon retseptorlar joylashgan?',
    points: 1.3,
    explanation: 'Ko‘zning ichki pardasi — to‘r parda (retina) da tayoqchalar (qorong‘ida ko‘rish) va kolbachalar (rangli ko‘rish) joylashadi.',
    correct: 'to‘r pardada (retinada)',
    distractors: ['shox pardada (korneada)', 'gavharda (linzada)', 'oqsil pardada (sklerada)']
  }),
  // 25
  makeQ({
    text: 'Yaqindan ko‘rish (miopiya) nuqsoni bo‘lgan odamda buyum tasviri qayerda hosil bo‘ladi va qanday linza bilan tuzatiladi?',
    points: 1.3,
    explanation: 'Miopiyada tasvir to‘r pardadan oldin hosil bo‘ladi; uni ikki tomoni botiq (tarqatuvchi, minusli) linza bilan tuzatiladi.',
    correct: 'to‘r pardadan oldin; botiq (tarqatuvchi) linza bilan',
    distractors: ['to‘r parda orqasida; qavariq (yig‘uvchi) linza bilan', 'ko‘r dog‘da; silindrik linza bilan', 'to‘r parda ustida; tekis oyna bilan']
  }),
  // 26
  makeQ({
    text: 'Ichki quloqda tovush tebranishlarini nerv impulsiga aylantiruvchi eshitish retseptorlari qayerda joylashgan?',
    points: 1.3,
    explanation: 'Ichki quloqdagi chig‘anoq ichida Korti organi (eshitish retseptorlari) joylashgan.',
    correct: 'chig‘anoqdagi Korti organida',
    distractors: ['o‘rta quloqdagi eshitish suyakchalarida', 'nog‘ora pardasida', 'Yevstaxiy nayida']
  }),
  // 27
  makeQ({
    text: 'Endokrin bezlar va ular ajratadigan gormonlar to‘g‘ri moslashtirilgan javobni toping.\n1) qalqonsimon bez; 2) oshqozon osti bezi; 3) buyrak usti bezi (mag‘iz qavati).\na) adrenalin; b) tiroksin; c) insulin va glyukagon.',
    points: 2.2,
    explanation: 'Qalqonsimon bez — tiroksin (1-b); oshqozon osti bezi — insulin/glyukagon (2-c); buyrak usti bezining mag‘iz qavati — adrenalin (3-a).',
    correct: '1-b; 2-c; 3-a',
    distractors: ['1-a; 2-b; 3-c', '1-c; 2-a; 3-b', '1-b; 2-a; 3-c']
  }),
  // 28
  makeQ({
    text: 'Bolalik davrida gipofizning o‘sish gormoni (somatotropin) yetishmasligi qaysi kasallikka olib keladi?',
    points: 1.3,
    explanation: 'Somatotropin yetishmasa — pakanalik (nanizm), ortib ketsa bolalikda gigantizm, kattalarda akromegaliya yuzaga keladi.',
    correct: 'pakanalik (nanizm)',
    distractors: ['gigantizm', 'bazedov kasalligi', 'qandli diabet']
  }),
  // 29
  makeQ({
    text: 'Qalqonsimon bez gormoni — tiroksin tarkibida qaysi kimyoviy element bo‘lishi shart?',
    points: 1.3,
    explanation: 'Tiroksin tarkibida yod (I) atomlari bo‘ladi; yod yetishmovchiligi endemik buqoqqa sabab bo‘ladi.',
    correct: 'yod (I)',
    distractors: ['temir (Fe)', 'kalsiy (Ca)', 'rux (Zn)']
  }),
  // 30
  makeQ({
    text: 'Vitaminlar va ularning yetishmovchiligida yuzaga keladigan kasalliklar to‘g‘ri moslashtirilgan javobni toping.\n1) vitamin A; 2) vitamin B₁; 3) vitamin C; 4) vitamin D.\na) raxit; b) singa (skorbut); c) shapko‘rlik; d) beri-beri.',
    points: 2.2,
    explanation: 'A — shapko‘rlik (1-c); B₁ — beri-beri (2-d); C — singa (3-b); D — raxit (4-a).',
    correct: '1-c; 2-d; 3-b; 4-a',
    distractors: ['1-a; 2-c; 3-d; 4-b', '1-c; 2-b; 3-d; 4-a', '1-d; 2-c; 3-b; 4-a']
  }),
  // 31
  makeQ({
    text: 'Quyidagi vitaminlardan qaysilari yog‘da eruvchi vitaminlar guruhiga kiradi?',
    points: 1.3,
    explanation: 'A, D, E, K — yog‘da eruvchi vitaminlar; B guruh va C — suvda eruvchi vitaminlardir.',
    correct: 'A, D, E, K',
    distractors: ['B₁, B₂, B₁₂, C', 'A, B₆, C, PP', 'D, B₁, C, E']
  }),
  // 32
  makeQ({
    text: 'Ch. Darvin ta’limotiga ko‘ra, evolyutsiyaning asosiy harakatlantiruvchi kuchlari qaysilar?',
    points: 1.3,
    explanation: 'Darvin bo‘yicha evolyutsiya omillari: irsiy o‘zgaruvchanlik, yashash uchun kurash va tabiiy tanlanish.',
    correct: 'irsiy o‘zgaruvchanlik, yashash uchun kurash va tabiiy tanlanish',
    distractors: ['faqat mashq qilish va mashq qilmaslik', 'turlarning o‘zgarmasligi va yaratilishi', 'genlarning mutatsiyasiz saqlanishi']
  }),
  // 33
  makeQ({
    text: 'Tabiiy tanlanishning qaysi shakli o‘zgarmagan sharoitda o‘rtacha belgili organizmlarni saqlab, chetki og‘ishlarni yo‘qotadi?',
    points: 1.3,
    explanation: 'Barqarorlashtiruvchi tanlanish (masalan, qadimgi latimeriya, gatteriya) o‘rtacha normani saqlaydi.',
    correct: 'barqarorlashtiruvchi tanlanish',
    distractors: ['harakatlantiruvchi tanlanish', 'dizruptiv (ajratuvchi) tanlanish', 'sun’iy tanlanish']
  }),
  // 34
  makeQ({
    text: 'Umumiy tuzilish kelib chiqishi bir xil, ammo vazifasi har xil bo‘lgan organlar (masalan, odam qo‘li, ko‘rshapalak qanoti, kit kuragi) qanday ataladi?',
    points: 1.3,
    explanation: 'Gomologik organlar divergensiya natijasida bitta ajdoddan kelib chiqadi. Analogik organlar esa konvergensiya natijasidir.',
    correct: 'gomologik organlar',
    distractors: ['analogik organlar', 'rudiment organlar', 'atavizm belgilari']
  }),
  // 35
  makeQ({
    text: 'Hasharot qanoti va qush qanoti evolyutsiyaning qaysi yo‘nalishi natijasida hosil bo‘lgan?',
    points: 1.3,
    explanation: 'Har xil kelib chiqishli, lekin bir xil vazifa bajaruvchi analogik organlar konvergensiya natijasida paydo bo‘ladi.',
    correct: 'konvergensiya (analogik organlar)',
    distractors: ['divergensiya (gomologik organlar)', 'umumiy degeneratsiya', 'aromorfoz']
  }),
  // 36
  makeQ({
    text: 'Odamda ko‘richakning chuvalchangsimon o‘simtasi (appendiks), uchinchi qovoq va dum umurtqalari qaysi evolyutsion dalilga misol bo‘ladi?',
    points: 1.3,
    explanation: 'Barcha odamlarda saqlanib qolgan, ammo asosiy funksiyasini yo‘qotgan organlar rudimentlar deyiladi.',
    correct: 'rudiment organlar',
    distractors: ['atavizmlar', 'analogik organlar', 'mutatsion anomaliyalar']
  }),
  // 37
  makeQ({
    text: 'Evolyutsiyaning organizmlarni umumiy tuzilish darajasini tubdan yuksaltiradigan yo‘nalishi (masalan, fotosintez, to‘rt kamerali yurak paydo bo‘lishi) nima deb ataladi?',
    points: 1.3,
    explanation: 'A. N. Severtsov bo‘yicha aromorfoz (arogenez) tuzilishni umumiy murakkablashtiradi.',
    correct: 'aromorfoz',
    distractors: ['idioadaptatsiya', 'umumiy degeneratsiya', 'konvergensiya']
  }),
  // 38
  makeQ({
    text: 'Parazit chuvalchanglarda sezgi organlari va hazm tizimining yo‘qolib ketishi evolyutsiyaning qaysi yo‘nalishiga misoldir?',
    points: 1.3,
    explanation: 'Soddaroq yashash muhitiga (parazitlik, o‘troqlik) o‘tish natijasida tuzilishning soddalashuvi — umumiy degeneratsiya.',
    correct: 'umumiy degeneratsiya',
    distractors: ['aromorfoz', 'idioadaptatsiya', 'divergensiya']
  }),
  // 39
  makeQ({
    text: 'N. I. Vavilov kashf etgan «Irsiy o‘zgaruvchanlikdagi gomologik qatorlar qonuni» ning mohiyati nimadan iborat?',
    points: 2.2,
    explanation: 'Genetik jihatdan yaqin turlar va avlodlarda irsiy o‘zgaruvchanlikning o‘xshash (parallel) qatorlari kuzatiladi.',
    correct: 'genetik jihatdan yaqin turlarda irsiy o‘zgaruvchanlik o‘xshash qatorlarda namoyon bo‘ladi',
    distractors: ['barcha turlarda mutatsiya tezligi bir xil nolga teng', 'faqat hayvonlarda poliploidiya uchraydi', 'uzoq qarindosh turlarni chatishtirish har doim serhosil avlod beradi']
  }),
  // 40
  makeQ({
    text: 'Birinchi avlod (F₁) duragaylarining ota-ona formalariga nisbatan hayotchanligi, o‘sishi va mahsuldorligi keskin ortishi hodisasi qanday ataladi?',
    points: 1.3,
    explanation: 'Geterozis — birinchi avlod duragay quvvati; keyingi avlodlarda genlar ajralishi tufayli u pasayadi.',
    correct: 'geterozis',
    distractors: ['inbriding', 'poliploidiya', 'mutagenez']
  }),
  // 41
  makeQ({
    text: 'O‘simliklar seleksiyasida xromosomalar sonini karrali oshirish (masalan, 2n → 4n) uchun ko‘pincha qaysi modda qo‘llaniladi?',
    points: 1.3,
    explanation: 'Kolxitsin bo‘linish urchug‘i iplarini buzib, xromosomalar qutblarga tarqalishini to‘xtatadi va poliploid hujayralar hosil qiladi.',
    correct: 'kolxitsin',
    distractors: ['insulin', 'adrenalin', 'pepsin']
  }),
  // 42
  makeQ({
    text: 'Biologiya va tibbiyotda odam irsiy kasalliklarini o‘rganishda tajriba chatishtirish qo‘llab bo‘lmasligi sababli eng keng qo‘llaniladigan usullar qaysilar?',
    points: 1.3,
    explanation: 'Genealogik (shajara), egizaklar, sitogenetik va biokimyoviy usullar odam genetikasida asosiy hisoblanadi.',
    correct: 'genealogik, egizaklar va sitogenetik usullar',
    distractors: ['gibridologik va tahliliy chatishtirish', 'uzoq duragaylash va geterozis', 'massaviy sun’iy tanlanish']
  }),
  // 43
  makeQ({
    text: 'Ekologik omillardan abiotik omillar guruhiga qaysilar kiradi?',
    points: 1.3,
    explanation: 'Abiotik omillar — jonsiz tabiat omillari: yorug‘lik, harorat, namlik, shamol, tuproq tarkibi va bosim.',
    correct: 'yorug‘lik, harorat, namlik va tuproq sho‘rlanishi',
    distractors: ['yirtqichlik, raqobat va simbioz', 'daraxt kesish va zavod chiqindilari', 'changlatuvchi hasharotlar soni']
  }),
  // 44
  makeQ({
    text: 'Bitta muhitda yashovchi ikki tur bir-biriga zarar yetkazmasdan, o‘zaro foyda ko‘rib yashashi qanday biotik munosabat deyiladi?',
    points: 1.3,
    explanation: 'Mutualizm (majburiy o‘zaro foyda) — masalan, lishaynik, dukkakdosh + tuganak bakteriya, kavsh qaytaruvchi + mikroorganizmlar.',
    correct: 'mutualizm (simbioz)',
    distractors: ['kommensalizm', 'amensalizm', 'raqobat']
  }),
  // 45
  makeQ({
    text: 'Shoxdor daraxt soyasida o‘t o‘simliklarning ezilib qolishi, daraxtga esa hech qanday ta’sir bo‘lmasligi qaysi biotik munosabatga misol?',
    points: 1.3,
    explanation: 'Bir turga zarar (-), ikkinchisiga betaraf (0) munosabat amensalizm deyiladi.',
    correct: 'amensalizm (− / 0)',
    distractors: ['mutualizm (+ / +)', 'kommensalizm (+ / 0)', 'parazitizm (+ / −)']
  }),
  // 46
  makeQ({
    text: 'Akula qoldiqlari bilan oziqlanadigan ilashib yuruvchi yopishqoq baliq munosabati qaysi turga kiradi?',
    points: 1.3,
    explanation: 'Bir turga foyda (+), ikkinchisiga na foyda na zarar (0) bo‘lgan munosabat kommensalizm deyiladi.',
    correct: 'kommensalizm (+ / 0)',
    distractors: ['amensalizm (− / 0)', 'parazitizm (+ / −)', 'raqobat (− / −)']
  }),
  // 47
  makeQ({
    text: 'Ekotizimda quyosh energiyasidan foydalanib organik modda sintezlovchi organizmlar qanday ataladi?',
    points: 1.3,
    explanation: 'Produtsentlar (ishlab chiqaruvchilar) — yashil o‘simliklar, suvo‘tlar va xemosintetik bakteriyalar.',
    correct: 'produtsentlar',
    distractors: ['konsumentlar', 'redutsentlar', 'saprotroflar']
  }),
  // 48
  makeQ({
    text: 'Oziq zanjirida o‘lgan o‘simlik va hayvon qoldiqlarini anorganik moddalargacha parchalovchi zamburug‘ va bakteriyalar nima deb ataladi?',
    points: 1.3,
    explanation: 'Redutsentlar (parchalovchilar / destruktorlar) organik moddalarni mineral tuzlar, suv va CO₂ ga parchalab, moddalar aylanishini yakunlaydi.',
    correct: 'redutsentlar',
    distractors: ['produtsentlar', 'I tartib konsumentlar', 'II tartib konsumentlar']
  }),
  // 49
  makeQ({
    text: 'Lindemanning «10% qoidasi» ga ko‘ra, oziq zanjirining bitta trofik darajasidan keyingi darajasiga energiyaning o‘rtacha necha foizi o‘tadi?',
    points: 1.3,
    explanation: 'Har bir keyingi trofik pog‘onaga energiyaning taxminan 10% o‘tadi; qolgan ~90% nafas olish va issiqlik sifatida yo‘qoladi.',
    correct: 'taxminan 10%',
    distractors: ['taxminan 50%', 'taxminan 90%', 'taxminan 1%']
  }),
  // 50
  makeQ({
    text: 'Agrosenoz (bug‘doy dalasi) ni tabiiy biogeotsenoz (o‘rmon, dasht) dan ajratib turuvchi asosiy xususiyat qaysi?',
    points: 2.2,
    explanation: 'Agrosenozda turlar xilma-xilligi kam, oziq zanjiri qisqa, o‘z-o‘zini boshqarish kuchsiz va inson yordamisiz uzoq mavjud bo‘lolmaydi.',
    correct: 'turlar soni kam, o‘z-o‘zini boshqarish kuchsiz va qo‘shimcha energiya talab qiladi',
    distractors: ['turlar xilma-xilligi maksimal darajada yuqori', 'inson aralashuvisiz asrlar davomida o‘zgarmasdan turadi', 'moddalar aylanishi 100% yopiq bo‘ladi']
  }),
  // 51
  makeQ({
    text: '«Biosfera» haqidagi yaxlit ta’limotni yaratgan olim kim?',
    points: 1.3,
    explanation: 'V. I. Vernadskiy biosfera ta’limotini yaratib, tirik moddaning geokimyoviy rolini asoslab bergan.',
    correct: 'V. I. Vernadskiy',
    distractors: ['E. Gekkel', 'A. Tensli', 'V. N. Sukachev']
  }),
  // 52
  makeQ({
    text: '«Ekologiya» atamasini fanga birinchi bo‘lib kiritgan olimni belgilang.',
    points: 1.3,
    explanation: 'Nemis olimi Ernst Gekkel 1866-yilda «ekologiya» atamasini fanga kiritgan.',
    correct: 'E. Gekkel',
    distractors: ['V. I. Vernadskiy', 'A. Tensli', 'Ch. Darvin']
  }),
  // 53
  makeQ({
    text: 'Atmosferaning yuqori qatlamidagi ozon (O₃) qatlamining asosiy biologik vazifasi nima?',
    points: 1.3,
    explanation: 'Ozon qatlami tirik organizmlar uchun halokatli bo‘lgan qisqa to‘lqinli ultrabinafsha (UV) nurlarini yutib qoladi.',
    correct: 'zararli ultrabinafsha (UV) nurlarini yutib qolish',
    distractors: ['fotosintez uchun CO₂ yetkazib berish', 'yomg‘ir bulutlarini butunlay tarqatish', 'kislorodni azotga aylantirish']
  }),
  // 54
  makeQ({
    text: 'Oziq zanjiri: o‘simlik → chigirtka → qurbaqa → ilon → burgut da burgut qaysi trofik darajada joylashadi?',
    points: 1.3,
    explanation: 'O‘simlik — produtsent (1-daraja), chigirtka — I konsument (2), qurbaqa — II konsument (3), ilon — III konsument (4), burgut — IV tartib konsument (5-trofik daraja).',
    correct: 'IV tartib konsument (5-trofik daraja)',
    distractors: ['III tartib konsument (4-trofik daraja)', 'II tartib konsument (3-trofik daraja)', 'redutsent']
  }),
  // 55
  makeQ({
    text: 'Fotoperiodizm hodisasi organizmlar hayotida qaysi ekologik omilga moslashuv hisoblanadi?',
    points: 1.3,
    explanation: 'Fotoperiodizm — kun va tun uzunligining fasliy o‘zgarishiga organizmlarning javob reaksiyasi (gullash, qushlar migratsiyasi, tullash).',
    correct: 'kun va tun uzunligining mavsumiy o‘zgarishiga',
    distractors: ['atmosfera bosimining kunlik tebranishiga', 'tuproq sho‘rlanishi darajasiga', 'suv oqimining tezligiga']
  })
];
