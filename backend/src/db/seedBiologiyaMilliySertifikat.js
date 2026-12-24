import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase, getDb, runInTransaction } from './database.js';
import { BIOLOGIYA_EXTRA_265 } from './banks/biologiya/index.js';

const __filename = fileURLToPath(import.meta.url);

function opts(items, correctLabel) {
  const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
  return items.map((text, idx) => ({
    label: labels[idx],
    option_text: text,
    is_correct: labels[idx] === correctLabel
  }));
}

const VARIANTLI_META = {
  title: 'Biologiya — Milliy Sertifikat (300 talik baza)',
  description:
    'Biologiya fanidan to‘liq 300 talik test bazasi: 1–35-savollar (rasmiy Milliy sertifikat PDF) hamda 36–300-savollar (sitologiya, biokimyo, botanika, zoologiya, anatomiya, ekologiya va genetika masalalari). Testdan oldin 20 / 25 / 30 / Barchasi rejimini tanlab random yechish mumkin. Yopiq yozma masalalar (36–45) alohida «Yopiq testlar» bo‘limida joylashtirilgan.',
  category: 'Biologiya',
  time_limit_minutes: 150,
  pass_percentage: 60,
  is_published: 1,
  source_type: 'pdf'
};

const VARIANTLI_QUESTIONS = [
  // 1
  {
    question_text: '1. Quyidagi Eyler-Venn diagrammasidan foydalanib III raqamiga mos keluvchi xususiyatni aniqlang.',
    code_snippet: '',
    image_url: '/uploads/questions/bio-q1-venn.svg',
    points: 2.2,
    explanation: 'III kesishma — hayvon va o‘simlik hujayralariga umumiy belgi: har ikkalasida ham ribosoma mavjud.',
    options: opts(['selluloza qobig‘i mavjud', 'plazmidasi mavjud', 'ribosomasi mavjud', 'fagotsitoz hodisa kuzatiladi'], 'C')
  },
  // 2
  {
    question_text: '2. Sitoplazmasida qo‘sh membranali organoid saqlovchi organizmlar to‘g‘ri berilgan javobni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'Eukariotlar qo‘sh membranali organoidga (mitoxondriya, plastida) ega. Betaga va yunona — gulli o‘simliklar (xrokokk, ossillatoriya, nostok — prokariot ko‘k-yashil suvo‘tlar).',
    options: opts(['oq planariya, xrokokk', 'ossillatoriya, Suvorov piyozi', 'qizil lola, nostok', 'betaga, yunona'], 'D')
  },
  // 3
  {
    question_text: '3. Rasmda xloroplastning A bilan ifodalangan tarkibiy qismida ro‘y beradigan jarayonni aniqlang.',
    code_snippet: '',
    image_url: '/uploads/questions/bio-q3-xloroplast.svg',
    points: 2.2,
    explanation: 'A — grana/tilakoidlar, bu yerda yorug‘lik bosqichi kechadi va ADF dan ATF sintezlanadi (fotofosforlanish).',
    options: opts(['C₆H₁₂O₆ ning hosil bo‘lishi', 'ATF dan H₃PO₄ ning hosil bo‘lishi', 'ADF dan ATF ning hosil bo‘lishi', 'ADF ning hosil bo‘lishi'], 'C')
  },
  // 4
  {
    question_text: '4. Qaysi javobda DNK polimeraza (a) va selluloza (b) ning monomeri to‘g‘ri ko‘rsatilgan?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'DNK polimeraza — oqsil ferment (monomeri aminokislota). Selluloza — polisaxarid (monomeri monosaxarid — glukoza).',
    options: opts(['a-aminokislota; b-nukleotid', 'a-nukleotid; b-monosaxarid', 'a-aminokislota; b-monosaxarid', 'a-nukleotid; b-aminokislota'], 'C')
  },
  // 5
  {
    question_text: '5. Quyida berilgan moddalarga xos bo‘lgan ma’lumotlarni aniqlang: a) geparin; b) rodopsin.\n1) aminokislotalarning o‘zaro peptid bog‘ orqali birikishidan hosil bo‘ladi; 2) hayvonlarda qon ivishiga to‘sqinlik qiladi; 3) monosaxaridlardan tashkil topgan; 4) hayvonlarda qon ivishini ta’minlaydi; 5) monomerlari o‘zaro glikozid bog‘lar orqali birikadi; 6) har xil tipdagi monomerlardan tashkil topgan.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Geparin — polisaxarid (qon ivishiga to‘sqinlik qiladi, glikozid bog‘lar: 2, 5). Rodopsin — oqsil (peptid bog‘lar, turli aminokislotalar: 1, 6).',
    options: opts(['a - 4, 5; b - 1, 6', 'a - 3, 4; b - 1, 5', 'a - 2, 6; b - 3, 5', 'a - 2, 5; b - 1, 6'], 'D')
  },
  // 6
  {
    question_text: '6. Fotosintezning qorong‘ilik bosqichida kuzatiladigan jarayonni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'Qorong‘ilik bosqichida (Kalvin sikli) H atomlari va CO₂ ATF energiyasi hisobiga birikib glukoza sintezlanadi.',
    options: opts([
      'H atomlari va CO₂ molekulalari ATF energiyasi hisobiga birikib, birlamchi uglevod — glukozaning sintezlanishi',
      'yorug‘lik kvantlari xlorofill molekulasi elektronlarini qo‘zg‘atishi',
      'gidroksil ionlari elektronlarini xlorofill molekulasiga uzatib, OH radikallariga aylanishi',
      'elektronlar energiyasi vodorod (H⁺) ionlarini vodorod atomlariga aylantirishi'
    ], 'A')
  },
  // 7
  {
    question_text: '7. Baobab hujayrasining mitoxondriyalarida (a) va xloroplast stromalarida (b) sodir bo‘ladigan jarayonlarni aniqlang.\n1) fotosintezning qorong‘ilik bosqichi; 2) oqsil biosintezining transkripsiya bosqichi; 3) energiya almashinuvining uchinchi bosqichi; 4) fotosintezning yorug‘lik bosqichi; 5) energiya almashinuvining ikkinchi bosqichi.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Mitoxondriyada energiya almashinuvining 3-bosqichi (aerob nafas olish — 3). Xloroplast stromasida fotosintezning qorong‘ilik bosqichi (1).',
    options: opts(['a - 3; b - 4', 'a - 4; b - 2', 'a - 3; b - 1', 'a - 5; b - 4'], 'C')
  },
  // 8
  {
    question_text: '8. Qarchig‘ayning embrional rivojlanish bosqichlari va ularda kuzatiladigan jarayonlar to‘g‘ri moslashtirilgan javobni aniqlang.\n1) maydalanish; 2) gastrulyatsiya; 3) organogenez.\na) interfaza jarayonining kuzatilishi; b) blastomerlarning o‘sib kirishi; c) blastomerlarning qat-qat joylashuvi; d) ilik suyagining hosil bo‘lishi; e) havo xaltachalarida gazlar almashinuvi.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '1-a (maydalanishda qisqa interfaza), 2-c (gastrulyatsiyada qat-qat qavatlar hosil bo‘ladi), 3-d (organogenezda ilik suyagi shakllanadi).',
    options: opts(['1-b; 2-a; 3-e', '1-a; 2-c; 3-d', '1-d; 2-e; 3-c', '1-b; 2-d; 3-a'], 'B')
  },
  // 9
  {
    question_text: '9. Somatik hujayralari dastlab mitoz, keyin meyoz usulida bo‘linishi natijasida jinsiy hujayrani paydo qiladigan organizmni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Hayvonlarda (latcha — sutemizuvchi) gametalar avval mitoz, keyin meyoz yo‘li bilan hosil bo‘ladi. O‘simliklarda gametalar mitoz bilan hosil bo‘ladi.',
    options: opts(['maymunjon', 'latcha', 'nastarin', 'baliqko‘z'], 'B')
  },
  // 10
  {
    question_text: '10. Quyida keltirilgan qaysi misolda hujayraning har ikki qutbiga bir xil shakldagi jinsiy xromosomalarning tarqalishi kuzatiladi?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Qushlarda (ko‘lbuqa) erkak jins gomogametali (ZZ). Shu sabab anafaza I yakunida har ikkala qutbga bir xil Z xromosoma tarqaladi.',
    options: opts([
      'urg‘ochi ko‘rgalakning anafaza I bosqichi yakunida',
      'erkak ko‘lbuqaning anafaza I bosqichi yakunida',
      'erkak maralning anafaza I bosqichi yakunida',
      'urg‘ochi agamaning telofaza I bosqichi yakunida'
    ], 'B')
  },
  // 11
  {
    question_text: '11. Quyida berilgan navlar seleksiyaning qaysi usullari yordamida yaratilganligini aniqlang: a) "Yulduz"; b) "Toshkent-1".\n1) eksperimental poliploidiya; 2) sun’iy mutagenez; 3) genetik injeneriya; 4) duragaylash.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '"Yulduz" g‘o‘za navi sun’iy mutagenez (2), "Toshkent-1" navi esa duragaylash (4) usuli bilan yaratilgan.',
    options: opts(['a - 1; b - 4', 'a - 2; b - 4', 'a - 3; b - 2', 'a - 2; b - 1'], 'B')
  },
  // 12
  {
    question_text: '12. Qaysi javobda eman (1) va xolmon (2) ning sistematik o‘rni to‘g‘ri berilgan?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'Eman — yopiq urug‘lilar bo‘limiga, xolmon — bir urug‘pallalilar (lolasimonlar) sinfiga mansub.',
    options: opts([
      '1 - yashil suvo‘tlar bo‘limi; 2 - magnoliyasimonlar sinfi',
      '1 - qizil suvo‘tlar bo‘limi; 2 - lolasimonlar sinfi',
      '1 - yopiq urug‘lilar bo‘limi; 2 - bir urug‘pallalilar sinfi',
      '1 - ochiq urug‘lilar bo‘limi; 2 - loladoshlar oilasi'
    ], 'C')
  },
  // 13
  {
    question_text: '13. Quyidagi o‘simliklardan nechtasi ochiq urug‘lilarga mansub?\na) pixta; b) buk; c) gingko biloba; d) kedr; e) yapon saforasi.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Ochiq urug‘lilar: pixta, gingko biloba, kedr — jami 3 ta. Buk va yapon saforasi — yopiq urug‘lilar.',
    options: opts(['1', '2', '3', '4'], 'C')
  },
  // 14
  {
    question_text: '14. Mimoza uchun xos bo‘lgan xususiyatni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'Mimoza — avtotrof eukariot gulli o‘simlik, ya’ni produtsent organizm.',
    options: opts(['fototaksis jarayoni kuzatiladi', 'prokariot organizm', 'yadrosi rivojlanmagan', 'produtsent organizm'], 'D')
  },
  // 15
  {
    question_text: '15. Turkiston ismalog‘i va makkajo‘xori o‘simliklari uchun umumiy bo‘lgan xususiyatlar ko‘rsatilgan javobni aniqlang.\n1) ildizi popuk ildiz tizimli; 2) qo‘sh urug‘lanish jarayoni kuzatiladi; 3) bir uyli o‘simlik; 4) magnoliyasimonlar sinfiga mansub; 5) gulqo‘rg‘oni oddiy; 6) hayotiy shakliga ko‘ra bir yillik o‘t.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Har ikkalasi ham gulli (qo‘sh urug‘lanish — 2), gulqo‘rg‘oni oddiy (5) va bir yillik o‘t (6).',
    options: opts(['1, 3, 5', '2, 4, 6', '2, 5, 6', '2, 3, 4'], 'C')
  },
  // 16
  {
    question_text: '16. Nerv sistemasi naysimon tipda tuzilgan hayvonlarni belgilang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'Naysimon nerv sistemasi xordalilarga (sudralib yuruvchi iguana va sutemizuvchi ilvirs) xos.',
    options: opts(['dreysena, ustritsa', 'iguana, ilvirs', 'siklop, apollon', 'langust, mangust'], 'B')
  },
  // 17
  {
    question_text: '17. Quyida berilgan organizmlarga xos ma’lumotlarni aniqlang: a) rishta; b) jigar qurti.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Rishta — to‘garak chuvalchanglar tipiga mansub parazit. Jigar qurti — og‘zi qisqa halqum orqali ikki shoxli ichak bilan tutashgan yassi chuvalchang.',
    options: opts([
      'a - o‘simliklarning yer ostki qismida parazitlik qiladi; b - boshidagi ikki juft so‘rg‘ichlari yordamida ichak devoriga yopishib oladi',
      'a - tanasi juda ko‘p bo‘g‘imlarga bo‘lingan bo‘lib, hazm qilish organlari rivojlanmagan; b - lichinkalik davrida ham ko‘payish xususiyatiga ega',
      'a - to‘garak chuvalchanglar tipiga mansub parazit hayvon; b - og‘zi qisqa halqum orqali ikki shoxli ichak bilan tutashgan',
      'a - tirik lichinkalar tug‘ib ko‘payadigan ayrim jinsli organizm; b - boshidagi ikki juft so‘rg‘ichlari yordamida odamning ichak devoriga yopishib oladi'
    ], 'C')
  },
  // 18
  {
    question_text: '18. Quyidagi qon aylanish sistemalari (I, II, III) qaysi umurtqali hayvonlarga (a–e) mos kelishini aniqlang.\nI. O‘ng aorta ravog‘iga ega; II. Chap aorta ravog‘iga ega; III. To‘rt juft jabra arteriyasiga ega.\na) terili toshbaqa; b) kambala; c) taqaburun; d) kolibri; e) salamandra.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'O‘ng aorta ravog‘i — qushlarda (kolibri: I-d). Chap aorta ravog‘i — sutemizuvchilarda (taqaburun: II-c). To‘rt juft jabra arteriyasi — baliqlarda (kambala: III-b).',
    options: opts(['I-d; II-c; III-b', 'I-c; II-d; III-a', 'I-a; II-d; III-e', 'I-c; II-a; III-b'], 'A')
  },
  // 19
  {
    question_text: '19. Rasmda tasvirlangan hayvonlar haqidagi to‘g‘ri fikrni aniqlang.',
    code_snippet: '',
    image_url: '/uploads/questions/bio-q19-hayvonlar.svg',
    points: 2.2,
    explanation: 'Tasvirlangan 6 ta hayvon 4 ta sinfga mansub: Qushlar (chumchuq, tuyaqush), Sutemizuvchilar (fil, sichqon), Sudralib yuruvchilar (toshbaqa), Suyakli baliqlar (baliq).',
    options: opts([
      'jami 5 ta turkum vakillari tasvirlangan',
      'jami 4 ta sinf vakillari tasvirlangan',
      'ushbu organizmlarning 2 tasi jabra bilan nafas oladi',
      'ushbu organizmlarning barchasi ko‘krak qafasiga ega'
    ], 'B')
  },
  // 20
  {
    question_text: '20. Rasmda odam organizmida uchraydigan muskul turlari (1, 2, 3) tasvirlangan. Ularga xos xususiyatlar (a–e) to‘g‘ri juftlangan javobni aniqlang.\na) sekin va kuchsiz qisqaradi; b) yurakning o‘rta qavatida joylashgan; c) qisqarishi odam ixtiyoriga bog‘liq bo‘lmaydi; d) ichki organlar devorini qoplab turadi; e) qisqarishi odam ixtiyoriga bog‘liq bo‘ladi.',
    code_snippet: '',
    image_url: '/uploads/questions/bio-q20-muskul.svg',
    points: 1.3,
    explanation: '1 — ko‘ndalang targ‘il skelet muskuli (e), 2 — silliq muskul (a), 3 — yurak muskuli (b).',
    options: opts(['1-d; 2-b; 3-a', '1-e; 2-a; 3-b', '1-b; 2-a; 3-c', '1-d; 2-e; 3-c'], 'B')
  },
  // 21
  {
    question_text: '21. Sog‘lom odam nefron kanalchalaridagi siydikning tashqi muhitga ajralish ketma-ketligini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'To‘g‘ri yo‘l: buyrak kosachalari → buyrak jomi → siydik yo‘li → qovuq → siydik chiqarish yo‘li.',
    options: opts([
      'buyrak jomi → buyrak kosachalari → siydik chiqarish yo‘li → qovuq → siydik yo‘li',
      'buyrak kosachalari → buyrak jomi → siydik yo‘li → qovuq → siydik chiqarish yo‘li',
      'buyrak kosachalari → buyrak jomi → siydik yo‘li → siydik chiqarish yo‘li → qovuq',
      'buyrak jomi → buyrak kosachalari → siydik yo‘li → qovuq → siydik chiqarish yo‘li'
    ], 'B')
  },
  // 22
  {
    question_text: '22. Odamlarda quyidagi funksiyalarni bajaruvchi vegetativ nerv sistemasi qismlarini aniqlang:\na) ichak muskullari qisqarishini kuchaytirish; b) buyrak qon tomirlarini kengaytirib, siydik ajralishini ko‘paytirish; c) yurakning qisqarish kuchini va tezligini oshirish.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Ichak peristaltikasini kuchaytirish (a) va buyrak tomirlarini kengaytirish (b) — parasimpatik nerv. Yurak urishini tezlashtirish (c) — simpatik nerv.',
    options: opts([
      'a - simpatik nerv; b, c - parasimpatik nerv',
      'a, c - simpatik nerv; b - parasimpatik nerv',
      'a - parasimpatik nerv; b, c - simpatik nerv',
      'a, b - parasimpatik nerv; c - simpatik nerv'
    ], 'D')
  },
  // 23
  {
    question_text: '23. Odamning sezgi organlari bilan bog‘liq to‘g‘ri ma’lumotni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Qorachiq refleksi hamkor (sinergetik) ishlaydi: har ikkala ko‘z qorachig‘i bir vaqtda kengayadi va torayadi.',
    options: opts([
      'ichki quloq bo‘shlig‘ida uchta eshitish suyakchalari — bolg‘acha, sandoncha va uzangicha joylashgan',
      'ichki quloqdagi suyak va parda labirint orasida endolimfa suyuqligi, parda labirint ichida esa perilimfa suyuqligi bo‘ladi',
      'har ikkala ko‘zning qorachig‘i bir vaqtda kengayish va torayish xususiyatiga ega',
      'tug‘ma yaqinni ko‘rish ko‘z kosasining qisqa bo‘lishi, tug‘ma uzoqni ko‘rish esa ko‘z kosasining cho‘ziq bo‘lishi bilan bog‘liq'
    ], 'C')
  },
  // 24
  {
    question_text: '24. Quyida yashash uchun kurashning qaysi turlari aks ettirilgan?\na) kulrang kalamush tomonidan qora kalamushlarning siqib chiqarilishi; b) antilopalarning qurg‘oqchilik davrida suv ko‘p bo‘lgan joylarga migratsiya qilishi.\n1) tur ichida kurash; 2) turlararo kurash; 3) anorganik tabiatning noqulay sharoitlariga qarshi kurash.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'a — turlararo kurash (2); b — anorganik tabiat noqulay sharoitlariga qarshi kurash (3).',
    options: opts(['a - 2; b - 3', 'a - 1; b - 3', 'a - 2; b - 1', 'a - 1; b - 1'], 'A')
  },
  // 25
  {
    question_text: '25. No‘xat va bug‘doyda 14 tadan xromosomalar mavjudligi (a), terak va tollar o‘zaro chatishib nasl berishi (b) va qushlardagi jinsiy dimorfizm (c) qaysi tur mezonlarining nisbiyligini ifodalaydi?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Xromosomalar soni — genetik (a), chatishish — fiziologik (b), tashqi ko‘rinish farqi — morfologik (c).',
    options: opts([
      'a - genetik; b - fiziologik; c - morfologik',
      'a - biokimyoviy; b - etologik; c - morfologik',
      'a - genetik; b - geografik; c - morfologik',
      'a - ekologik; b - fiziologik; c - biokimyoviy'
    ], 'A')
  },
  // 26
  {
    question_text: '26. Stabillashtiruvchi tanlanishga mos keluvchi javobni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Chug‘urchuq uyasidagi optimal tuxum soni (me’yor) saqlanib, chetdagi ko‘rsatkichlar (5 tadan ortiq) nobud bo‘lishi — stabillashtiruvchi tanlanish.',
    options: opts([
      'qadimda ayrim yirtqich sutemizuvchilar oyoqlarining uzunlashishi, tez yugurish va o‘t bilan oziqlanish natijasida ot ajdodlarining paydo bo‘lishi',
      'chug‘urchuq uyasiga 5 tadan ortiq tuxum qo‘yganida oziq yetishmasligi natijasida bolalarining nobud bo‘lishi',
      'parazit o‘simliklarda ildiz va barglarning yo‘qolishi',
      'ikki nuqtali tugmacha qo‘ng‘izda bir-biridan farqlanuvchi bir nechta polimorf formalarining hosil bo‘lishi'
    ], 'B')
  },
  // 27
  {
    question_text: '27. Quyida berilgan ma’lumotlar biologik progressning qaysi yo‘nalishiga mos kelishini aniqlang.\na) hasharotxo‘rlar turkumiga mansub hayvonlarning ba’zilari quruqlikda, suvda yoki yer ostida yashashga moslashishi; b) assidiya lichinkasida dum, xorda va muskullarning yo‘qolib ketishi; c) bir hujayrali organizmlardan ko‘p hujayrali organizmlarning paydo bo‘lishi.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'a — idioadaptatsiya, b — umumiy degeneratsiya, c — aromorfoz.',
    options: opts([
      'a - aromorfoz; b - umumiy degeneratsiya; c - idioadaptatsiya',
      'a - idioadaptatsiya; b - umumiy degeneratsiya; c - aromorfoz',
      'a - idioadaptatsiya; b - aromorfoz; c - umumiy degeneratsiya',
      'a - aromorfoz; b - umumiy degeneratsiya; c - aromorfoz'
    ], 'B')
  },
  // 28
  {
    question_text: '28. Ochiq urug‘li o‘simliklarning paydo bo‘lishi (1), dastlabki quruqlik o‘simliklarining kelib chiqishi (2) va arxeopterikslarning paydo bo‘lishi (3) qaysi davrlarga xos aromorfoz hisoblanadi?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Ochiq urug‘lilar — toshko‘mir, dastlabki quruqlik o‘simliklari (psilofitlar) — silur, arxeopteriks — yura.',
    options: opts([
      '1 - devon; 2 - silur; 3 - bo‘r',
      '1 - perm; 2 - devon; 3 - yura',
      '1 - toshko‘mir; 2 - kembriy; 3 - trias',
      '1 - toshko‘mir; 2 - silur; 3 - yura'
    ], 'D')
  },
  // 29
  {
    question_text: '29. Quyidagilardan bentos organizmni aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'Lansetnik dengiz tubida qumga ko‘milib yashaydigan bentos organizmdir.',
    options: opts(['dafniya', 'ko‘k kit', 'karakatitsa', 'lansetnik'], 'D')
  },
  // 30
  {
    question_text: '30. Gorchak balig‘ining molluskalar mantiya bo‘shlig‘iga tuxum qo‘yishi (a) va yopishqoq baliqning so‘rg‘ichlari bilan akulalar terisiga yopishib olishi (b) biotik munosabatning qaysi turiga mos keladi?\n1) protokooperatsiya; 2) kommensalizm; 3) amensalizm; 4) mutualizm.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Har ikkala holatda ham bir organizm foyda ko‘radi, ikkinchisiga esa zarar ham, foyda ham yetmaydi — kommensalizm (2).',
    options: opts(['a - 2; b - 4', 'a - 1; b - 3', 'a - 2; b - 2', 'a - 3; b - 2'], 'C')
  },
  // 31
  {
    question_text: '31. Quyidagi jarayonlar qanday ekologik omil ta’sirida ro‘y berishini aniqlang:\n1) harorat oshishi natijasida planariya tanasining mayda bo‘laklarga bo‘linib ketishi; 2) sebarganing tukli arilar yordamida changlanishi.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Harorat — abiotik omil (1), tukli arilar orqali changlanish — biotik omil (2).',
    options: opts([
      '1 - abiotik omil; 2 - biotik omil',
      '1 - biotik omil; 2 - antropogen omil',
      '1 - antropogen omil; 2 - biotik omil',
      '1 - biotik omil; 2 - abiotik omil'
    ], 'A')
  },
  // 32
  {
    question_text: '32. Quyida berilganlardan stvol tipidagi nerv sistemaga ega bo‘lgan organizmlarni aniqlang.\n1) tovusko‘z; 2) krevetka; 3) oq planariya; 4) sterlyad; 5) jigar qurti; 6) qalqontumshuq; 7) qoraqurt; 8) exinokokk; 9) orangutan.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Stvol (ustunli) nerv sistemasi yassi chuvalchanglarga xos: oq planariya (3), jigar qurti (5), exinokokk (8).',
    options: opts(['1, 4, 8', '1, 2, 7', '3, 5, 8', '4, 6, 9'], 'C')
  },
  // 33–35 Matching
  {
    question_text: '33. (33–35-topshiriq) Quyidagi ma’lumot evolutsiyani isbotlashda qaysi fan dalili hisoblanadi: Odam DNKsi tuzilishining ho‘kiz DNKsi tuzilishiga 28 % o‘xshash bo‘lishi.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'DNK tuzilishidagi o‘xshashlik — molekular biologiya dalili.',
    options: opts(['paleontologiya', 'sitologiya', 'molekular biologiya', 'embriologiya', 'biogeografiya', 'solishtirma anatomiya'], 'C')
  },
  {
    question_text: '34. (33–35-topshiriq) O‘simlik va hayvon hujayralarida ribosoma va mitoxondriya kabi organoidlarning mavjudligi — qaysi fan dalili?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Hujayra tuzilishi va organoidlar umumiy ekanligi — sitologiya dalili.',
    options: opts(['paleontologiya', 'sitologiya', 'molekular biologiya', 'embriologiya', 'biogeografiya', 'solishtirma anatomiya'], 'B')
  },
  {
    question_text: '35. (33–35-topshiriq) Madaniy g‘o‘zalarda chigitdan unib chiqayotgan niholda oldin yaxlit plastinkali, keyinchalik bo‘lakli barglarning hosil bo‘lishi — qaysi fan dalili?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Rivojlanishning dastlabki bosqichlarida ajdod belgilarining takrorlanishi — embriologiya dalili.',
    options: opts(['paleontologiya', 'sitologiya', 'molekular biologiya', 'embriologiya', 'biogeografiya', 'solishtirma anatomiya'], 'D')
  }
];

const CLOSED_META = {
  title: 'Biologiya — Yopiq testlar to‘plami (36–45)',
  description:
    'Biologiya fanidan Milliy sertifikat namunaviy yozma masalalari (36–45-savollarning a va b bandlari — jami 20 ta topshiriq, 32,0 ball). Avtomatik tekshiruv bilan.',
  category: 'Biologiya',
  time_limit_minutes: 75,
  pass_percentage: 60,
  is_published: 1
};

const CLOSED_QUESTIONS = [
  {
    question_code: '36-a',
    question_type: 'short_text',
    prompt_text: '36 (a). Uzunligi 34 nm bo‘lgan DNK fragmentidagi jami nukleotidlarning 15 % ini adenin tashkil etsa, ushbu fragment tarkibidagi vodorod bog‘lar sonini aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['270'] },
    display_answer: '270',
    explanation: 'Juftlar soni = 34/0,34 = 100, jami nukleotid = 200. A = T = 30, G = C = 70. Vodorod bog‘lari = 2·30 + 3·70 = 270.',
    points: 1.5
  },
  {
    question_code: '36-b',
    question_type: 'short_text',
    prompt_text: '36 (b). Yuqoridagi DNK fragmentidagi guanin nukleotidlari sonini aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['70'] },
    display_answer: '70',
    explanation: 'G = 50% − 15% = 35% → 200 · 0,35 = 70.',
    points: 1.7
  },
  {
    question_code: '37-a',
    question_type: 'short_text',
    prompt_text: '37 (a). 389 ta fosfodiefir bog‘ga ega i-RNK sintezida ishtirok etgan DNK molekulasining birinchi va ikkinchi zanjirlarida 40 tadan A nukleotidi mavjud. DNK tarkibidagi jami vodorod bog‘lar sonini aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['1090'] },
    display_answer: '1090',
    explanation: 'i-RNK da 390 nukleotid → DNK da 780 nukleotid (390 juft). A = 40+40 = 80 = T; G = C = 310. H = 2·80 + 3·310 = 1090.',
    points: 1.5
  },
  {
    question_code: '37-b',
    question_type: 'short_text',
    prompt_text: '37 (b). Yuqoridagi DNK molekulasining uzunligini (nm) aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['132,6', '132.6', '132,6 nm', '132.6 nm'] },
    display_answer: '132,6',
    explanation: 'L = 390 · 0,34 = 132,6 nm.',
    points: 1.7
  },
  {
    question_code: '38-a',
    question_type: 'short_text',
    prompt_text: '38 (a). Katta yoshli odam iste’mol qilgan oqsil, yog‘ va uglevodlarning umumiy og‘irligi 700 g. Biopolimerlardan ajralgan energiya 2460 kkal. Kunlik me’yorga ko‘ra ko‘p iste’mol qilingan biopolimer kam iste’mol qilinganidan 5 marta ko‘p. Jami iste’mol qilingan moddalardan ajralgan energiyani (kkal) aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['3390', '3390 kkal'] },
    display_answer: '3390',
    explanation: 'Biopolimerlar (oqsil+uglevod) = 2460 / 4,1 = 600 g (100 g oqsil, 500 g uglevod). Yog‘ = 700 − 600 = 100 g → 930 kkal. Jami = 2460 + 930 = 3390 kkal.',
    points: 1.5
  },
  {
    question_code: '38-b',
    question_type: 'short_text',
    prompt_text: '38 (b). Yuqoridagi masalada yog‘dan hosil bo‘lgan energiya miqdorini (kkal) aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['930', '930 kkal'] },
    display_answer: '930',
    explanation: 'Yog‘ massasi 100 g. 100 · 9,3 = 930 kkal.',
    points: 1.7
  },
  {
    question_code: '39-a',
    question_type: 'short_text',
    prompt_text: '39 (a). Fotosintez qorong‘ilik bosqichida 720 g glukoza sintezi uchun ATF sarflandi. Natijada ADF soni 4 marta oshdi, ATF ning dastlabki miqdori 3 marta kamaydi. Jarayon yakunidagi ATF miqdorini (mol) aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['36', '36 mol'] },
    display_answer: '36',
    explanation: '720 g glukoza = 4 mol → 4 · 18 = 72 mol ATF sarflandi. ATF: x → x/3, sarf = 2x/3 = 72 → x = 108 → yakunda 36 mol.',
    points: 1.5
  },
  {
    question_code: '39-b',
    question_type: 'short_text',
    prompt_text: '39 (b). Jarayon yakunidagi ADF miqdorini (mol) aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['96', '96 mol'] },
    display_answer: '96',
    explanation: 'ADF: y → 4y, o‘sish = 3y = 72 → y = 24 → yakunda 4 · 24 = 96 mol.',
    points: 1.7
  },
  {
    question_code: '40-a',
    question_type: 'short_text',
    prompt_text: '40 (a). Adenin nukleotidlari 37,5 % ni tashkil qilgan DNK fragmentidagi vodorod bog‘lar soni fosfodiefir bog‘lar sonidan 80 taga ko‘p. Shu DNK tarkibidagi G va C nukleotidlari orasidagi vodorod bog‘lar sonini aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['234'] },
    display_answer: '234',
    explanation: 'A = T = 37,5%, G = C = 12,5%. H = 1,125N, F = N − 2. 1,125N − (N − 2) = 80 → 0,125N = 78 → N = 624. G = C = 78 → G–C orasidagi H = 3 · 78 = 234.',
    points: 1.5
  },
  {
    question_code: '40-b',
    question_type: 'short_text',
    prompt_text: '40 (b). Ushbu DNK fragmenti asosida sintezlangan oqsil molekulasidagi peptid bog‘lar sonini aniqlang. (Stop kodon hisobga olinmasin.)',
    image_url: '',
    accepted_answers: { exact: ['103'] },
    display_answer: '103',
    explanation: 'i-RNK = 624 / 2 = 312 nukleotid → 312 / 3 = 104 aminokislota → peptid bog‘lar = 104 − 1 = 103.',
    points: 1.7
  },
  {
    question_code: '41-a',
    question_type: 'short_text',
    prompt_text: '41 (a). Xardi-Vaynberg qonuniga ko‘ra, A genining populyatsiyada uchrash chastotasi a genidan 1,5 marta kam. Geterozigota (Aa × Aa) organizmlardan 12000 ta nasl olindi. Populyatsiyadagi dominant A geni mavjud organizmlar sonini aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['16000', '16 000'] },
    display_answer: '16000',
    explanation: 'q = 1,5p, p + q = 1 → p = 0,4, q = 0,6. 2pq = 0,48 = 12000 → N = 25000. AA + Aa = (0,16 + 0,48) · 25000 = 16000.',
    points: 1.5
  },
  {
    question_code: '41-b',
    question_type: 'short_text',
    prompt_text: '41 (b). Populyatsiya tarkibidagi retsessiv aa genotipga ega organizmlar sonini aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['9000', '9 000'] },
    display_answer: '9000',
    explanation: 'aa = q² · N = 0,36 · 25000 = 9000.',
    points: 1.7
  },
  {
    question_code: '42-a',
    question_type: 'short_text',
    prompt_text: '42 (a). Yong‘oqsimon tojli tovuq va xo‘roz chatishtirilishidan olingan avlodning 25 % i gulsimon tojli bo‘ldi. Chatishtirilgan tovuq va xo‘rozning genotipini yozing.',
    image_url: '',
    accepted_answers: { exact: ['AABb × AABb', 'AABb x AABb', 'AABb*AABb', 'AABb × AaBb', 'AABb x AaBb', 'AaBb × AABb', 'AaBb x AABb'] },
    display_answer: 'AABb × AABb',
    explanation: 'Gulsimon toj = A_bb (25% = 1/4) bo‘lishi uchun AABb × AABb (yoki AABb × AaBb) chatishtirilgan.',
    points: 1.5
  },
  {
    question_code: '42-b',
    question_type: 'short_text',
    prompt_text: '42 (b). Olingan avlodning necha foizi no‘xatsimon tojli ekanligini aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['0', '0%'] },
    display_answer: '0',
    explanation: 'No‘xatsimon toj (aaB_) genotipi hosil bo‘lmaydi: 0%.',
    points: 1.7
  },
  {
    question_code: '43-a',
    question_type: 'short_text',
    prompt_text: '43 (a). Otasi daltonizm va gemofiliya bo‘yicha sog‘lom, onasi esa har ikkala belgi bo‘yicha kasal ayol va sog‘lom erkak oilasida daltonizm bo‘yicha kasal farzandlar tug‘ilish ehtimolini (%) aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['25', '25%'] },
    display_answer: '25',
    explanation: 'Ayol: X^(DH)X^(dh), erkak: X^(DH)Y. Faqat o‘g‘illarning yarmi (1/4 = 25%) X^(dh)Y — daltonizm bo‘yicha kasal.',
    points: 1.5
  },
  {
    question_code: '43-b',
    question_type: 'short_text',
    prompt_text: '43 (b). Ushbu oilada gemofiliya bo‘yicha sog‘lom farzandlar tug‘ilish ehtimolini (%) aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['75', '75%'] },
    display_answer: '75',
    explanation: '100% − 25% = 75% farzand gemofiliya bo‘yicha sog‘lom tug‘iladi.',
    points: 1.7
  },
  {
    question_code: '44-a',
    question_type: 'short_text',
    prompt_text: '44 (a). Quyon embrionining maydalanish bosqichida uchinchi marta meridian tekisligida bo‘linishidan so‘ng hosil bo‘lgan blastomerlar tarkibida jami 704 ta xromosoma bor. Quyonning somatik hujayrasidagi xromosomalar sonini aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['44'] },
    display_answer: '44',
    explanation: '3-meridian bo‘linish = 4-bo‘linish (16 blastomer). Har bir hujayrada 2n = 704 / 16 = 44 ta xromosoma.',
    points: 1.5
  },
  {
    question_code: '44-b',
    question_type: 'short_text',
    prompt_text: '44 (b). Quyonning tuxum hujayrasidagi autosoma xromosomalar sonini aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['21'] },
    display_answer: '21',
    explanation: 'n = 22 (1 ta jinsiy + 21 ta autosoma).',
    points: 1.7
  },
  {
    question_code: '45-a',
    question_type: 'short_text',
    prompt_text: '45 (a). Energiya almashinuvining glikoliz bosqichida 900 g glukoza parchalanishidan hosil bo‘lgan sut kislotasi molekulalari sonini (mol yoki dona) aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['10', '10 mol', '6,02·10^24', '6.02*10^24', '6,02*10^24', '6.02·10^24', '6.02x10^24', '6,02x10^24', '6,02·10²⁴', '6.02e24'] },
    display_answer: '10 mol (6,02·10²⁴)',
    explanation: '900 / 180 = 5 mol glukoza. 1 mol glukozadan 2 mol sut kislota → 10 mol = 6,02·10²⁴ ta molekula.',
    points: 1.5
  },
  {
    question_code: '45-b',
    question_type: 'short_text',
    prompt_text: '45 (b). Shu bosqichda issiqlik sifatida tarqalib ketgan energiya (kJ) miqdorini aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['600', '600 kJ', '600 kj'] },
    display_answer: '600',
    explanation: '1 mol glukoza glikolizida 120 kJ issiqlik tarqaladi → 5 · 120 = 600 kJ.',
    points: 1.7
  }
];

const ALL_QUESTIONS = [...VARIANTLI_QUESTIONS, ...BIOLOGIYA_EXTRA_265];

function validateSeedData() {
  if (VARIANTLI_QUESTIONS.length !== 35) {
    throw new Error(`Biologiya Variantli: 35 ta savol kutilgan edi, ${VARIANTLI_QUESTIONS.length} ta topildi`);
  }
  const vPoints = Math.round(VARIANTLI_QUESTIONS.reduce((s, q) => s + q.points, 0) * 10) / 10;
  if (vPoints !== 67.1) {
    throw new Error(`Biologiya Variantli: 67.1 ball kutilgan edi, ${vPoints} chiqdi`);
  }
  if (ALL_QUESTIONS.length !== 300) {
    throw new Error(`Biologiya jami: 300 ta savol kutilgan edi, ${ALL_QUESTIONS.length} ta topildi`);
  }
  const seen = new Set();
  ALL_QUESTIONS.forEach((q, idx) => {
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
      throw new Error(`Biologiya takroriy savol Q${idx + 1}: ${norm.slice(0, 60)}`);
    }
    seen.add(sig);
    if (!Array.isArray(q.options) || q.options.length < 4) {
      throw new Error(`Biologiya Q${idx + 1}: kamida 4 ta variant bo‘lishi kerak`);
    }
    const optSet = new Set(q.options.map((o) => String(o.option_text || '').trim()));
    if (optSet.size !== q.options.length) {
      throw new Error(`Biologiya Q${idx + 1}: takroriy variant bor`);
    }
    const correctCount = q.options.filter((o) => o.is_correct).length;
    if (correctCount !== 1) {
      throw new Error(`Biologiya Q${idx + 1}: aynan 1 ta to‘g‘ri javob bo‘lishi kerak`);
    }
  });
  if (CLOSED_QUESTIONS.length !== 20) {
    throw new Error(`Biologiya Yopiq: 20 ta band kutilgan edi, ${CLOSED_QUESTIONS.length} ta topildi`);
  }
  const cPoints = Math.round(CLOSED_QUESTIONS.reduce((s, q) => s + q.points, 0) * 10) / 10;
  if (cPoints !== 32.0) {
    throw new Error(`Biologiya Yopiq: 32.0 ball kutilgan edi, ${cPoints} chiqdi`);
  }
}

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

export function ensureBiologiyaSeeded(db) {
  validateSeedData();
  const existing = db
    .prepare("SELECT id FROM tests WHERE title LIKE 'Biologiya — Milliy Sertifikat%' LIMIT 1")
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
        `INSERT INTO tests (title, description, category, time_limit_minutes, pass_percentage, is_published, source_type, created_by)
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

export function ensureBiologiyaClosedTestSeeded(db) {
  validateSeedData();
  const existing = db
    .prepare("SELECT id FROM closed_tests WHERE title LIKE 'Biologiya — Yopiq testlar%' LIMIT 1")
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
  const vId = ensureBiologiyaSeeded(db);
  const cId = ensureBiologiyaClosedTestSeeded(db);
  console.log(`Biologiya Variantli Test ID: ${vId} (${ALL_QUESTIONS.length} Qs)`);
  console.log(`Biologiya Yopiq Test ID: ${cId} (${CLOSED_QUESTIONS.length} items, 32.0 pts)`);
}
