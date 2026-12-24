import { makeQ } from './helpers.js';

export const PART1_SITOLOGIYA_BIOKIMYO = [
  // 1
  makeQ({
    text: 'Hujayra nazariyasining asosiy qoidalarini birinchi bo‘lib shakllantirgan olimlar juftligini aniqlang.',
    points: 1.3,
    explanation: '1838–1839-yillarda nemis olimlari M. Shleyden va T. Shvann hujayra nazariyasini yaratdilar; keyinchalik R. Virxov uni to‘ldirdi.',
    correct: 'M. Shleyden va T. Shvann',
    distractors: ['R. Guk va A. Levenguk', 'J. Uotson va F. Krik', 'Ch. Darvin va A. Uolles']
  }),
  // 2
  makeQ({
    text: '«Har bir hujayra faqat oldin mavjud bo‘lgan hujayradan bo‘linib hosil bo‘ladi» degan qoidani hujayra nazariyasiga kiritgan olimni belgilang.',
    points: 1.3,
    explanation: 'Rudolf Virxov 1858-yilda «Omnis cellula e cellula» — har bir hujayra hujayradan paydo bo‘lishini ta’kidladi.',
    correct: 'Rudolf Virxov',
    distractors: ['Robert Braun', 'Kamilo Golji', 'Karl Linney']
  }),
  // 3
  makeQ({
    text: 'Quyidagi organoidlardan qaysilari membranasiz tuzilishga ega?',
    points: 1.3,
    explanation: 'Ribosoma, sentriola (hujayra markazi), mikronaychalar va mikrofilamentlar membranasiz organoidlardir.',
    correct: 'ribosoma, hujayra markazi, mikronaychalar',
    distractors: ['lizosoma, peroksisoma, vakuola', 'mitoxondriya, xloroplast, yadro', 'Golji majmuasi, EPT, lizosoma']
  }),
  // 4
  makeQ({
    text: 'Faqat bir membranali organoidlar keltirilgan qatorni aniqlang.',
    points: 1.3,
    explanation: 'Endoplazmatik to‘r, Golji majmuasi, lizosoma, vakuola va peroksisoma bir membranali organoidlar hisoblanadi.',
    correct: 'lizosoma, Golji majmuasi, endoplazmatik to‘r',
    distractors: ['xloroplast, lizosoma, ribosoma', 'mitoxondriya, peroksisoma, vakuola', 'yadro, xromoplast, leykoplast']
  }),
  // 5
  makeQ({
    text: 'Hujayrada lipidlar, steroid gormonlar va uglevodlar sintezi hamda zaharli moddalarni zararsizlantirish qaysi organoidda kechadi?',
    points: 1.3,
    explanation: 'Silliq (agranulyar) endoplazmatik to‘r lipidlar sintezi va detoksikatsiya jarayonlarida ishtirok etadi.',
    correct: 'silliq endoplazmatik to‘rda',
    distractors: ['donador endoplazmatik to‘rda', 'lizosomada', 'hujayra markazida']
  }),
  // 6
  makeQ({
    text: 'Donador endoplazmatik to‘rning asosiy vazifasi nimadan iborat?',
    points: 1.3,
    explanation: 'Donador (granulyar) EPT yuzasida ribosomalar joylashgan bo‘lib, u oqsillarni sintezlash va tashish vazifasini bajaradi.',
    correct: 'membrana va tashqariga chiqariladigan oqsillarni sintezlash hamda tashish',
    distractors: ['ATF sintezlash va kislorod yutish', 'suv va mineral tuzlarni zaxiralash', 'eski organoidlarni parchalash']
  }),
  // 7
  makeQ({
    text: 'Organoidlar va ularning vazifalari to‘g‘ri moslashtirilgan javobni toping.\n1) Golji majmuasi; 2) lizosoma; 3) peroksisoma.\na) H₂O₂ ni suv va kislorodga parchalash; b) oqsil va lipidlarni modifikatsiyalash, qadoqlash; c) hujayra ichki hazm qilish.',
    points: 2.2,
    explanation: 'Golji majmuasi moddalarni modifikatsiyalab qadoqlaydi (1-b); lizosoma gidrolitik fermentlar bilan ichki hazmni bajaradi (2-c); peroksisoma katalaza yordamida H₂O₂ ni parchalaydi (3-a).',
    correct: '1-b; 2-c; 3-a',
    distractors: ['1-a; 2-b; 3-c', '1-c; 2-a; 3-b', '1-b; 2-a; 3-c']
  }),
  // 8
  makeQ({
    text: 'Yadro qobig‘ining ichki va tashqi membranalari orasidagi bo‘shliq nima deb ataladi?',
    points: 1.3,
    explanation: 'Yadro qobig‘i qo‘sh membranali bo‘lib, ular orasidagi bo‘shliq perinuklear bo‘shliq deyiladi.',
    correct: 'perinuklear bo‘shliq',
    distractors: ['stroma bo‘shlig‘i', 'krizma bo‘shlig‘i', 'interstitsial bo‘shliq']
  }),
  // 9
  makeQ({
    text: 'O‘simlik hujayrasida kraxmal, yog‘ va oqsillarni zaxira sifatida to‘plovchi rangsiz plastidalar qanday nomlanadi?',
    points: 1.3,
    explanation: 'Leykoplastlar rangsiz plastidalar bo‘lib, ildiz, tuganak va urug‘larda oziq moddalarni zaxiralaydi.',
    correct: 'leykoplastlar',
    distractors: ['xromoplastlar', 'xloroplastlar', 'peroksisomalar']
  }),
  // 10
  makeQ({
    text: 'Yorug‘lik ta’sirida leykoplastlar qaysi plastidaga aylanishi mumkin?',
    points: 1.3,
    explanation: 'Kartoshka tuganagi yorug‘likda qolganda undagi leykoplastlar xlorofill to‘plab, xloroplastlarga aylanadi (ko‘karib ketadi).',
    correct: 'xloroplastlarga',
    distractors: ['xromoplastlarga', 'mitoxondriyalarga', 'vakuolalarga']
  }),
  // 11
  makeQ({
    text: 'Mitoxondriyaning ichki membranasi hosil qilgan burmalar qanday nomlanadi va ularda qaysi ferment majmuasi joylashadi?',
    points: 2.2,
    explanation: 'Mitoxondriya ichki membranasidagi burmalar kristalar deyiladi; ularda nafas olish zanjiri fermentlari va ATF-sintaza joylashadi.',
    correct: 'kristalar; nafas olish zanjiri fermentlari va ATF-sintaza',
    distractors: ['tilakoidlar; xlorofill pigmentlari', 'grana; Kalvin sikli fermentlari', 'sisternalar; gidrolitik fermentlar']
  }),
  // 12
  makeQ({
    text: 'Quyidagi qaysi organizm hujayrasida sentriola (hujayra markazi) uchramaydi?',
    points: 1.3,
    explanation: 'Yuksak (gulli) o‘simliklar hujayrasida sentriola bo‘lmaydi; u hayvonlar va tuban o‘simliklarda uchraydi.',
    correct: 'gulli o‘simliklar — lola va bug‘doy hujayrasida',
    distractors: ['sutemizuvchilar — quyon va it hujayrasida', 'hasharotlar — chivin va ari hujayrasida', 'baliqlar — sazan va zog‘orabaliq hujayrasida']
  }),
  // 13
  makeQ({
    text: 'Prokariot va eukariot hujayralarning ikkalasida ham mavjud bo‘lgan tuzilmalar qaysi javobda to‘liq ko‘rsatilgan?',
    points: 2.2,
    explanation: 'Plazmatik membrana, sitoplazma, DNK va ribosomalar (prokariotda 70S, eukariotda 80S) barcha hujayralarda uchraydi.',
    correct: 'plazmatik membrana, sitoplazma, DNK va ribosoma',
    distractors: ['yadro, mitoxondriya, ribosoma va membrana', 'Golji majmuasi, DNK, lizosoma va sitoplazma', 'EPT, xloroplast, yadro va hujayra devori']
  }),
  // 14
  makeQ({
    text: 'Hujayra membranasining asosini tashkil etuvchi fosfolipid qavatning qanday xususiyati uning ikki qavatli (bisloy) tuzilishini belgilaydi?',
    points: 1.3,
    explanation: 'Fosfolipidlar amfipatik: gidrofil boshchalari suvga (tashqariga va ichkariga), gidrofob dumchalari esa bir-biriga qarab joylashadi.',
    correct: 'gidrofil boshcha va gidrofob dumchalarga egaligi (amfipatiklik)',
    distractors: ['faqat suvda eruvchan oqsillardan tuzilganligi', 'kuchli kovalent bog‘lar bilan mustahkamlanganligi', 'peptid bog‘lar hisobiga spiralga o‘ralishi']
  }),
  // 15
  makeQ({
    text: 'Suv molekulasining qutbliligi tufayli hujayrada bajaradigan muhim vazifasi qaysi?',
    points: 1.3,
    explanation: 'Suv universal erituvchi bo‘lib, qutbli moddalarni (tuzlar, qandlar, ko‘pgina oqsillar) oson eritadi va transportini ta’minlaydi.',
    correct: 'qutbli moddalar uchun universal erituvchi bo‘lishi',
    distractors: ['hujayrada genetik axborotni saqlashi', 'biokimyoviy reaksiyalarda ferment vazifasini bajarishi', 'membrananing gidrofob to‘sig‘ini hosil qilishi']
  }),
  // 16
  makeQ({
    text: 'Bakteriyalar hujayra devorining asosiy tarkibiy qismi bo‘lgan biopolimer qanday ataladi?',
    points: 1.3,
    explanation: 'Bakteriyalar hujayra devori murein (peptidoglikan) dan, zamburug‘larniki xitindan, o‘simliklarniki sellulozadan tuzilgan.',
    correct: 'murein (peptidoglikan)',
    distractors: ['xitin', 'selluloza', 'glikogen']
  }),
  // 17
  makeQ({
    text: 'Quyidagi disaxaridlar va ularning monomerlari to‘g‘ri juftlangan qatorni aniqlang.',
    points: 2.2,
    explanation: 'Saxaroza = glukoza + fruktoza; maltoza = glukoza + glukoza; laktoza = glukoza + galaktoza.',
    correct: 'saxaroza — glukoza va fruktoza; laktoza — glukoza va galaktoza',
    distractors: ['maltoza — glukoza va galaktoza; saxaroza — ikki glukoza', 'laktoza — ikki fruktoza; maltoza — glukoza va fruktoza', 'saxaroza — galaktoza va fruktoza; laktoza — ikki glukoza']
  }),
  // 18
  makeQ({
    text: 'Hayvon hujayralari va zamburug‘larda zaxira uglevod sifatida to‘planadigan tarmoqlangan polisaxaridni belgilang.',
    points: 1.3,
    explanation: 'Glikogen hayvonlar (jigar va muskullar) hamda zamburug‘larda zaxira polisaxarid vazifasini bajaradi.',
    correct: 'glikogen',
    distractors: ['kraxmal', 'selluloza', 'inulin']
  }),
  // 19
  makeQ({
    text: '1 gramm yog‘ (lipid) to‘liq oksidlanganda o‘rtacha qancha energiya ajraladi?',
    points: 1.3,
    explanation: '1 g yog‘ oksidlanganda 38,9 kJ (9,3 kkal), 1 g uglevod yoki oqsil oksidlanganda esa 17,6 kJ energiya ajraladi.',
    correct: '38,9 kJ',
    distractors: ['17,6 kJ', '4,2 kJ', '40 kJ']
  }),
  // 20
  makeQ({
    text: 'Oqsil molekulasining ikkilamchi strukturasi (α-spiral va β-buklama) qaysi kimyoviy bog‘lar hisobiga barqaror turadi?',
    points: 1.3,
    explanation: 'Birlamchi strukturani peptid bog‘lar, ikkilamchi strukturani esa peptid guruhlar orasidagi vodorod bog‘lar ushlab turadi.',
    correct: 'vodorod bog‘lari',
    distractors: ['peptid bog‘lari', 'fosfodiefir bog‘lari', 'glikozid bog‘lari']
  }),
  // 21
  makeQ({
    text: 'Oqsilning tabiiy fazoviy tuzilishi buzilishi, lekin birlamchi strukturasi (peptid bog‘lar) saqlanib qolishi qanday jarayon deyiladi?',
    points: 1.3,
    explanation: 'Denaturatsiya paytida vodorod, ion va disulfid bog‘lar uziladi, ammo birlamchi zanjirdagi peptid bog‘lar saqlanadi; agar sharoit tiklansa renaturatsiya bo‘lishi mumkin.',
    correct: 'denaturatsiya',
    distractors: ['renaturatsiya', 'glikoliz', 'translyatsiya']
  }),
  // 22
  makeQ({
    text: 'Oqsil molekulasining uchlamchi strukturasini saqlashda ishtirok etmaydigan bog‘ turini belgilang.',
    points: 2.2,
    explanation: 'Uchlamchi strukturani disulfid, ion, vodorod va gidrofob o‘zaro ta’sirlar tutib turadi. Fosfodiefir bog‘i nuklein kislotalarga xos.',
    correct: 'fosfodiefir bog‘i',
    distractors: ['disulfid (–S–S–) bog‘i', 'ion bog‘i', 'gidrofob o‘zaro ta’sir']
  }),
  // 23
  makeQ({
    text: 'Qaysi oqsil qonning kislorod tashish funksiyasini bajaradi va qaysi biri qon ivishida ishtirok etadi?',
    points: 1.3,
    explanation: 'Gemoglobin — transport oqsil (O₂ tashiydi). Fibrinogen/fibrin — qon ivishida ishtirok etuvchi himoya oqsilidir.',
    correct: 'gemoglobin; fibrinogen',
    distractors: ['aktin; miozin', 'keratin; kollagen', 'albumin; insulin']
  }),
  // 24
  makeQ({
    text: 'Fermentlarning biokimyoviy reaksiyani tezlashtirish mexanizmi nimaga asoslangan?',
    points: 2.2,
    explanation: 'Fermentlar reaksiya faollanish energiyasini pasaytiradi, o‘zlari esa reaksiya oxirida sarflanmasdan asl holida qoladi.',
    correct: 'reaksiyaning faollanish energiyasini pasaytirishga',
    distractors: ['reaksiyaning muvozanat doimiysini o‘zgartirishga', 'reaksiya mahsulotlaridan energiya chiqarishni oshirishga', 'substrat massasini ko‘paytirishga']
  }),
  // 25
  makeQ({
    text: 'Ferment faolligiga haroratning ta’siri qanday xarakterga ega?',
    points: 1.3,
    explanation: 'Odam fermentlari uchun optimum harorat taxminan 36–38 °C; haddan tashqari yuqori haroratda oqsil denaturatsiyalanadi va faollik yo‘qoladi.',
    correct: 'optimum haroratgacha ortadi, undan yuqorida denaturatsiya sababli keskin pasayadi',
    distractors: ['harorat ortgan sari cheksiz ortib boradi', 'haroratga umuman bog‘liq emas', 'faqat 0 °C dan pastda maksimal bo‘ladi']
  }),
  // 26
  makeQ({
    text: 'DNK molekulasida purin asoslariga kiruvchi azotli asoslar qaysilar?',
    points: 1.3,
    explanation: 'Adenin (A) va guanin (G) ikki halqali purin asoslaridir; sitozin (C), timin (T) va uratsil (U) pirimidin asoslaridir.',
    correct: 'adenin va guanin',
    distractors: ['sitozin va timin', 'adenin va timin', 'guanin va sitozin']
  }),
  // 27
  makeQ({
    text: 'RNK tarkibida uchramaydigan azotli asos va uglevod juftligini toping.',
    points: 1.3,
    explanation: 'RNKda riboza va uratsil bo‘ladi; dezoksiriboza va timin faqat DNK ga xos.',
    correct: 'timin va dezoksiriboza',
    distractors: ['uratsil va riboza', 'adenin va riboza', 'sitozin va fosfat qoldig‘i']
  }),
  // 28
  makeQ({
    text: 'DNKning ikki zanjirini o‘zaro tutib turuvchi komplementar juftliklarda nechtadan vodorod bog‘i hosil bo‘ladi?',
    points: 1.3,
    explanation: 'Adenin va timin (A–T) o‘rtasida 2 ta, guanin va sitozin (G–C) o‘rtasida 3 ta vodorod bog‘i hosil bo‘ladi.',
    correct: 'A=T da 2 ta, G≡C da 3 ta vodorod bog‘i',
    distractors: ['A=T da 3 ta, G≡C da 2 ta vodorod bog‘i', 'har ikki juftlikda 2 tadan vodorod bog‘i', 'A=T da 1 ta, G≡C da 3 ta vodorod bog‘i']
  }),
  // 29
  makeQ({
    text: 'ATF molekulasining tarkibi qaysi qismdan tashkil topgan?',
    points: 1.3,
    explanation: 'ATF = adenin + riboza + 3 ta fosfat kislota qoldig‘i. Oxirgi ikki fosfat bog‘i makroergikdir (~40 kJ/mol).',
    correct: 'adenin, riboza va uchta fosfat kislota qoldig‘i',
    distractors: ['adenin, dezoksiriboza va uchta fosfat kislota qoldig‘i', 'guanin, riboza va ikkita fosfat kislota qoldig‘i', 'timin, glukoza va uchta fosfat kislota qoldig‘i']
  }),
  // 30
  makeQ({
    text: 'RNK turlari va ularning vazifalari to‘g‘ri moslashtirilgan javobni toping.\n1) i-RNK; 2) t-RNK; 3) r-RNK.\na) aminokislotalarni ribosomaga tashish; b) ribosoma tuzilmasini hosil qilish; c) DNKdan genetik axborotni ribosomaga ko‘chirib olib borish.',
    points: 2.2,
    explanation: 'i-RNK genetik axborotni olib boradi (1-c), t-RNK aminokislotalarni tashiydi (2-a), r-RNK ribosoma tarkibiga kiradi (3-b).',
    correct: '1-c; 2-a; 3-b',
    distractors: ['1-a; 2-c; 3-b', '1-b; 2-a; 3-c', '1-c; 2-b; 3-a']
  }),
  // 31
  makeQ({
    text: 'Fotosintezning yorug‘lik bosqichida qaysi moddalar hosil bo‘ladi?',
    points: 1.3,
    explanation: 'Yorug‘lik bosqichida suv fotolizi natijasida O₂ ajraladi hamda ATF va NADF·H₂ (qaytarilgan koferment) hosil bo‘ladi.',
    correct: 'O₂, ATF va NADF·H₂',
    distractors: ['CO₂, glukoza va H₂O', 'glukoza, ADF va NADF⁺', 'sut kislota, CO₂ va ATF']
  }),
  // 32
  makeQ({
    text: 'Fotosintez jarayonida atmosferaga ajralib chiqadigan erkin kislorod qaysi modda hisobidan hosil bo‘ladi?',
    points: 1.3,
    explanation: 'N. Izotop tadqiqotlari (¹⁸O) yordamida fotosintezda ajraladigan O₂ faqat suv (H₂O) fotolizidan hosil bo‘lishi isbotlangan.',
    correct: 'suvning fotolizi (H₂O) hisobidan',
    distractors: ['karbonat angidrid (CO₂) parchalanishidan', 'glukoza oksidlanishidan', 'ATF gidrolizidan']
  }),
  // 33
  makeQ({
    text: 'Kalvin sikli (fotosintezning qorong‘ilik bosqichi) da CO₂ birinchi marta qaysi birikmaga birikadi?',
    points: 2.2,
    explanation: 'CO₂ besh uglerodli ribuloza-1,5-bisfosfat (RuBF) ga RuBisCO fermenti yordamida birikib, ikkita 3-fosfogliserat hosil qiladi.',
    correct: 'ribuloza-1,5-bisfosfatga (5 uglerodli)',
    distractors: ['glukozaga (6 uglerodli)', 'pirouzum kislotaga (3 uglerodli)', 'sut kislotaga (3 uglerodli)']
  }),
  // 34
  makeQ({
    text: 'Xemosintez qiluvchi organizmlar (masalan, temir va oltingugurt bakteriyalari) organik modda sintezi uchun qanday energiyadan foydalanadi?',
    points: 1.3,
    explanation: 'Xemosintetiklar yorug‘lik energiyasidan emas, balki anorganik moddalarning (NH₃, H₂S, Fe²⁺) oksidlanishidan ajralgan kimyoviy energiyadan foydalanadi.',
    correct: 'anorganik moddalarning oksidlanishida ajraladigan kimyoviy energiyadan',
    distractors: ['quyosh nurlarining ko‘rinadigan qismi energiyasidan', 'organik moddalarning anaerob parchalanish energiyasidan', 'issiqlik va mexanik energiyadan']
  }),
  // 35
  makeQ({
    text: 'Energiya almashinuvining tayyorgarlik bosqichi qayerda amalga oshadi va unda qancha ATF sintezlanadi?',
    points: 1.3,
    explanation: 'Tayyorgarlik bosqichi hazm yo‘li va lizosomada kechadi; yirik polimerlar monomerlarga parchalanadi, energiyaning hammasi issiqlik sifatida tarqaladi (0 ta ATF).',
    correct: 'hazm yo‘lida va lizosomada; ATF hosil bo‘lmaydi (0 mol)',
    distractors: ['sitoplazmada; 2 mol ATF hosil bo‘ladi', 'mitoxondriyada; 36 mol ATF hosil bo‘ladi', 'yadroda; 38 mol ATF hosil bo‘ladi']
  }),
  // 36
  makeQ({
    text: 'Glikoliz (energiya almashinuvining kislorodsiz bosqichi) natijasida 1 mol glukoza parchalanganda qaysi moddalar hosil bo‘ladi?',
    points: 2.2,
    explanation: '1 mol C₆H₁₂O₆ → 2 mol sut kislota (yoki 2 mol pirouzum kislota) + 2 mol ATF + 200 kJ (120 kJ issiqlik, 80 kJ ATF da).',
    correct: '2 mol sut kislota (yoki pirouzum kislota) va 2 mol ATF',
    distractors: ['6 mol CO₂, 6 mol H₂O va 36 mol ATF', '2 mol etil spirti va 38 mol ATF', '1 mol sut kislota va 4 mol ATF']
  }),
  // 37
  makeQ({
    text: 'Energiya almashinuvining 3-bosqichi (aerob nafas olish) da 1 mol glukozaga to‘g‘ri keladigan 2 mol sut kislota to‘liq oksidlanganda jami necha mol ATF sintezlanadi?',
    points: 1.3,
    explanation: 'Aerob bosqichda mitoxondriyada 36 mol ATF hosil bo‘ladi; glikolizdagi 2 mol bilan birga jami 38 mol ATF.',
    correct: '36 mol ATF (glikoliz bilan jami 38 mol)',
    distractors: ['2 mol ATF (glikoliz bilan jami 4 mol)', '18 mol ATF (glikoliz bilan jami 20 mol)', '38 mol ATF (glikoliz bilan jami 40 mol)']
  }),
  // 38
  makeQ({
    text: 'Interfazaning qaysi davrida DNK replikatsiyasi (ikki hissa ortishi) sodir bo‘ladi?',
    points: 1.3,
    explanation: 'S (sintez) davrida DNK ikki baravar ortadi (2n2c → 2n4c) va sentriolalar ikkilanadi.',
    correct: 'S (sintez) davrida',
    distractors: ['G₁ (presintetik) davrida', 'G₂ (postsintetik) davrida', 'profaza davrida']
  }),
  // 39
  makeQ({
    text: 'Mitozning metafaza bosqichiga xos bo‘lgan eng muhim belgi qaysi?',
    points: 1.3,
    explanation: 'Metafazada maksimal spirallashgan xromosomalar hujayra ekvator tekisligida (metafaza plastinkasida) joylashadi.',
    correct: 'xromosomalar ekvator tekisligida tartibli joylashadi',
    distractors: ['yadro qobig‘i va yadrocha shakllanadi', 'xromatidalarning qutblarga tarqalishi tugaydi', 'DNK molekulasi ikki hissa ortadi']
  }),
  // 40
  makeQ({
    text: 'Mitozning anafaza bosqichida diploid hujayra (2n4c) qanday xromosoma va DNK to‘plamiga ega bo‘ladi?',
    points: 2.2,
    explanation: 'Anafazada har bir xromosomaning qiz xromatidalari alohida xromosomaga aylanib qutblarga tarqaladi; butun hujayrada vaqtincha 4n4c bo‘ladi.',
    correct: '4n4c (har qutbda 2n2c)',
    distractors: ['2n2c (har qutbda n c)', '2n4c (har qutbda n2c)', 'n2c (har qutbda n c)']
  }),
  // 41
  makeQ({
    text: 'Krossingover (gomologik xromosomalar o‘rtasida qismlar almashinuvi) meyozning qaysi bosqichida ro‘y beradi?',
    points: 1.3,
    explanation: 'Krossingover meyoz I profazasining paxinema bosqichida kon’yugatsiyadan keyin sodir bo‘ladi va kombinativ o‘zgaruvchanlikni ta’minlaydi.',
    correct: 'profaza I da',
    distractors: ['profaza II da', 'metafaza I da', 'anafaza II da']
  }),
  // 42
  makeQ({
    text: 'Meyoz I va meyoz II yakunida bitta birlamchi jinsiy hujayradan (2n4c) hosil bo‘ladigan hujayralar soni va ularning xromosoma to‘plamini aniqlang.',
    points: 1.3,
    explanation: 'Meyoz natijasida 1 ta diploid hujayradan 4 ta gaploid (nc) hujayra hosil bo‘ladi.',
    correct: '4 ta gaploid hujayra (nc)',
    distractors: ['2 ta diploid hujayra (2n2c)', '4 ta diploid hujayra (2n2c)', '2 ta gaploid hujayra (n2c)']
  }),
  // 43
  makeQ({
    text: 'Genetik kodning qaysi xususiyati bitta aminokislota bir nechta triplet (kodon) tomonidan kodlanishini bildiradi?',
    points: 1.3,
    explanation: 'Genetik kodning ortiqchaligi (degenerativligi): 20 ta aminokislotani 61 ta ma’noli kodon kodlaydi (Met va Trp dan tashqari).',
    correct: 'ortiqchaligi (degenerativligi)',
    distractors: ['universalligi', 'birmazmunliligi (spetsifikligi)', 'uzilmasligi']
  }),
  // 44
  makeQ({
    text: 'Oqsil biosintezida translyatsiyani boshlab beruvchi start-kodon va unga mos aminokislotani belgilang.',
    points: 1.3,
    explanation: 'AUG — start-kodon bo‘lib, u eukariotlarda metionin (Met) aminokislotasini kodlaydi.',
    correct: 'AUG — metionin',
    distractors: ['UAA — triptofan', 'UAG — glitsin', 'UGA — alanin']
  }),
  // 45
  makeQ({
    text: 'i-RNK dagi stop-kodonlar (terminatsiya kodonlari) to‘g‘ri berilgan qatorni aniqlang.',
    points: 2.2,
    explanation: 'UAA, UAG va UGA stop-kodonlar bo‘lib, ular hech qaysi aminokislotani kodlamaydi va translyatsiyani to‘xtatadi.',
    correct: 'UAA, UAG, UGA',
    distractors: ['AUG, UAA, UGG', 'UAG, UGC, UUA', 'UGA, AAA, UAU']
  }),
  // 46
  makeQ({
    text: 'Transkripsiya jarayonini amalga oshiruvchi asosiy ferment qaysi va u qayerga yo‘nalgan holda sintez qiladi?',
    points: 2.2,
    explanation: 'RNK-polimeraza fermenti DNK matritsasi (3′→5′) bo‘yicha i-RNK ni 5′→3′ yo‘nalishda sintezlaydi.',
    correct: 'RNK-polimeraza; yangi RNKni 5′→3′ yo‘nalishda sintezlaydi',
    distractors: ['DNK-ligaza; RNKni 3′→5′ yo‘nalishda sintezlaydi', 'xelikoza; RNKni 5′→3′ yo‘nalishda sintezlaydi', 'peptidiltransferaza; RNKni 3′→5′ yo‘nalishda sintezlaydi']
  }),
  // 47
  makeQ({
    text: 'DNK replikatsiyasi yarim konservativ mexanizmga ega ekanligini isbotlagan olimlar juftligini toping.',
    points: 1.3,
    explanation: '1958-yilda M. Mezelson va F. Stal og‘ir azot (¹⁵N) izotopi yordamida DNK replikatsiyasi yarim konservativ ekanligini isbotladilar.',
    correct: 'M. Mezelson va F. Stal',
    distractors: ['J. Uotson va F. Krik', 'F. Jakob va J. Mono', 'G. Mendel va T. Morgan']
  }),
  // 48
  makeQ({
    text: 'Eukariotlarda pre-i-RNK dan intronlar kesib tashlanib, ekzonlarning ulanishi qanday jarayon deyiladi?',
    points: 1.3,
    explanation: 'Splaysing jarayonida kodlamaydigan intron qismlar olib tashlanib, kodlovchi ekzonlar ulanadi va yetuk i-RNK hosil bo‘ladi.',
    correct: 'splaysing',
    distractors: ['translyatsiya', 'replikatsiya', 'denaturatsiya']
  }),
  // 49
  makeQ({
    text: 'Oqsil biosintezida peptid bog‘larini hosil qilish jarayoni qaysi organoidda va qanday fermentativ faollik hisobiga kechadi?',
    points: 2.2,
    explanation: 'Peptid bog‘i ribosomaning katta subbirligidagi peptidiltransferaza (ribozim) faolligi yordamida hosil bo‘ladi.',
    correct: 'ribosomada; peptidiltransferaza faolligi yordamida',
    distractors: ['Golji majmuasida; lipaza yordamida', 'lizosomada; proteaza yordamida', 'yadrochada; DNK-polimeraza yordamida']
  }),
  // 50
  makeQ({
    text: 'Viruslar uchun xos bo‘lmagan xususiyatni aniqlang.',
    points: 1.3,
    explanation: 'Viruslar hujayrasiz tuzilishga ega, shuning uchun ular o‘z ribosomalariga va mustaqil modda almashinuviga ega emas.',
    correct: 'mustaqil moddalar almashinuviga va ribosomaga egaligi',
    distractors: ['faqat tirik hujayra ichida ko‘payishi', 'tarkibida DNK yoki RNK dan faqat bittasi bo‘lishi', 'kapsid deb ataluvchi oqsil qobig‘iga egaligi']
  })
];
