import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase, getDb, runInTransaction } from './database.js';
import { KIMYO_EXTRA_265 } from './banks/kimyo/index.js';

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
  title: 'Kimyo — Milliy Sertifikat (300 talik baza)',
  description:
    'Kimyo fanidan to‘liq 300 talik test bazasi: 1–35-savollar (rasmiy Milliy sertifikat PDF) hamda 36–300-savollar (umumiy, anorganik, organik kimyo va hisoblash masalalari). Testdan oldin 20 / 25 / 30 / Barchasi rejimini tanlab random yechish mumkin. Yopiq yozma masalalar (36–45) alohida «Yopiq testlar» bo‘limida joylashtirilgan.',
  category: 'Kimyo',
  time_limit_minutes: 180,
  pass_percentage: 60,
  is_published: 1,
  source_type: 'pdf'
};

const VARIANTLI_QUESTIONS = [
  // 1
  {
    question_text: '1. Na₂SO₃, FeS va Mg solingan probirkalarga suyultirilgan H₂SO₄ qo‘shildi. Reaksiyalar natijasida hosil bo‘lgan gazlarning (n.sh.) nisbiy molekulyar massa yig‘indisini toping.',
    code_snippet: '',
    image_url: '/uploads/questions/kimyo-q1-probirka.svg',
    points: 1.3,
    explanation: 'Hosil bo‘lgan gazlar: SO₂ (Mr=64), H₂S (Mr=34), H₂ (Mr=2). Yig‘indi: 64 + 34 + 2 = 100.',
    options: opts(['162', '98', '116', '100'], 'D')
  },
  // 2
  {
    question_text: '2. Grafik asosida X ning nisbiy atom massasini toping. (Ar(Y) = 16)',
    code_snippet: '',
    image_url: '/uploads/questions/kimyo-q2-grafik.svg',
    points: 2.2,
    explanation: 'm(XY₃) = 5 g da m(X) = 2 g, demak m(3Y) = 3 g. 3Y = 3·16 = 48 g/mol → X = 2 · (48/3) = 32.',
    options: opts(['32', '48', '8', '24'], 'A')
  },
  // 3
  {
    question_text: '3. 220 kPa bosimda, 167 °C haroratda 44 g gaz 16,62 litr hajmni egallaydi. Noma’lum gazning metanga nisbatan zichligini hisoblang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'n = PV/(RT) = (220 · 16,62) / (8,31 · 440) = 1 mol → M = 44 g/mol. D(CH₄) = 44/16 = 2,75.',
    options: opts(['1,65', '2,325', '2,75', '1,375'], 'C')
  },
  // 4
  {
    question_text: '4. Davriy jadvalning III–VIII (He dan tashqari) asosiy guruhcha elementlari qaysi elementlar oilasiga mansub?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'III–VIII asosiy guruhcha (He dan tashqari) elementlarining oxirgi elektronlari p-pog‘onachani to‘ldiradi — p-elementlar.',
    options: opts(['p', 'f', 's', 'd'], 'A')
  },
  // 5
  {
    question_text: '5. 4-davr yonaki guruhcha elementlarining umumiy elektron formulasi: 1s²2s²2p⁶3s²3p⁶3dᵃ4sᵇ.\nBerilganlardan to‘g‘ri ma’lumotlarni toping:\n1) 8 ≤ a + b ≤ 12 bo‘lsa, element yonaki guruhchada joylashgan; 2) agar a + b < 8 bo‘lsa, a + b dan hosil bo‘lgan son yonaki guruhcha raqamini belgilaydi; 3) a = 10 bo‘lsa, b elementning tartib raqamini belgilaydi; 4) 8 ≤ a + b ≤ 10 bo‘lsa, element VIII guruhning yonaki guruhchasida joylashgan; 5) agar a + b = 8 bo‘lsa, element metallmas bo‘ladi; 6) a = 10 bo‘lsa, b yonaki guruhcha raqamini belgilaydi.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '2, 4 va 6-fikrlar to‘g‘ri (masalan, 3d³4s² → V B; 3d⁶4s² → VIII B; 3d¹⁰4s¹ → I B).',
    options: opts(['1, 3, 5', '2, 3, 6', '1, 2, 3', '2, 4, 6'], 'D')
  },
  // 6
  {
    question_text: '6. Jadvaldagi qaysi qatorda barcha ma’lumotlar to‘g‘ri?\n1) NH₄⁺ — qutbli kovalent, koordinatsion | IV | −4\n2) NH₃ — qutbli kovalent, ion | III | −3\n3) H₂O — qutbsiz kovalent, donor-akseptor | II | −2\n4) H₃O⁺ — qutbli kovalent, donor-akseptor | III | −2',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '4-qator to‘g‘ri: H₃O⁺ da qutbli kovalent va donor-akseptor bog‘ bor, donor (O) valentligi III, oksidlanish darajasi −2.',
    options: opts(['4', '3', '2', '1'], 'A')
  },
  // 7
  {
    question_text: '7. Hajmi 6 litr bo‘lgan reaktorda reaksiya natijasida 30 sekund davomida moddaning miqdori 65 moldan 35 molgacha kamaygan. Ushbu reaksiyaning o‘rtacha tezligini (mol/(litr·min)) aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Δn = 30 mol, V = 6 l, Δt = 0,5 min. v = Δn/(V·Δt) = 30/(6 · 0,5) = 10 mol/(l·min).',
    options: opts(['60', '16,67', '10', '1,25'], 'C')
  },
  // 8
  {
    question_text: '8. CO(g) + O₂(g) ↔ CO₂(g) reaksiyada CO va O₂ ning boshlang‘ich konsentratsiyalari mos ravishda 0,4 mol/l va 0,6 mol/l. Kislorodning 25 foizi reaksiyaga kirishganda muvozanat qaror topdi. Muvozanat konstantasini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '2CO + O₂ ↔ 2CO₂. Sarflangan O₂ = 0,15 mol/l, CO = 0,3 mol/l, hosil bo‘lgan CO₂ = 0,3 mol/l. Muvozanatda: [CO]=0,1, [O₂]=0,45, [CO₂]=0,3. K = 0,3²/(0,1²·0,45) = 20.',
    options: opts(['6,66', '20', '0,05', '0,15'], 'B')
  },
  // 9
  {
    question_text: '9. Dastlabki 200 g 5% li HCOOH eritmasiga (95% H₂O) toza suv (100% H₂O) qo‘shilib, 1,25% li HCOOH eritmasi (98,75% H₂O) olindi. Hosil bo‘lgan eritmadagi suvning massasini (g) toping.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'm(HCOOH) = 200 · 0,05 = 10 g. Yangi eritma massasi = 10 / 0,0125 = 800 g. Suv massasi = 800 − 10 = 790 g.',
    options: opts(['190', '600', '790', '900'], 'C')
  },
  // 10
  {
    question_text: '10. Sog‘lom odamning hazm jarayonida oshqozonining pH ko‘rsatkichi qanday bo‘lishi mumkin?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'Oshqozon shirasi HCl tufayli kuchli kislotali muhitga ega: pH ≈ 1,5–2.',
    options: opts(['5–8', '1,5–2', '7', '7,4'], 'B')
  },
  // 11
  {
    question_text: '11. 100 ml qattiq suv tarkibida 4 mg Ca²⁺ va 3,6 mg Mg²⁺ ionlari bor. Suvning umumiy qattiqligini yo‘qotish uchun 4 litr shunday qattiq suvga necha gramm natriy karbonat qo‘shilishini hisoblang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '4 l da 160 mg Ca²⁺ (0,004 mol) va 144 mg Mg²⁺ (0,006 mol). Jami 0,01 mol Na₂CO₃ → 0,01 · 106 = 1,06 g.',
    options: opts(['10,6', '4,24', '1,06', '6,36'], 'C')
  },
  // 12
  {
    question_text: '12. Quyida elementlarning oksidlanish darajalarining o‘zgarishi berilgan. x, y, z larning yig‘indisini toping.',
    code_snippet: '',
    image_url: '/uploads/questions/kimyo-q12-redox.svg',
    points: 1.3,
    explanation: 'Chizmaga ko‘ra: z e⁻ (0 → −4) = +4; x e⁻ (−2 → +4) = −6; y e⁻ (−3 → +5) = −8. Yig‘indi: x + y + z = −6 − 8 + 4 = −10.',
    options: opts(['+18', '−10', '+10', '−14'], 'B')
  },
  // 13
  {
    question_text: '13. 400 ml 0,5 M li AgNO₃ eritmasiga 43,25 g rux plastinka tushirildi. Reaksiya natijasida kumush nitratning miqdori 50% ga kamaydi. Eritmadan chiqarib olingan plastinkaning massasini (g) toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'n(AgNO₃) = 0,2 mol → 50% = 0,1 mol sarflangan → 0,1 mol Ag (10,8 g) o‘tirdi, 0,05 mol Zn (3,25 g) eridi. m = 43,25 + 10,8 − 3,25 = 50,8 g.',
    options: opts(['48', '47,8', '54,3', '50,8'], 'D')
  },
  // 14
  {
    question_text: '14. Laboratoriya tajribasi asosida x va y moddalar eritmalari o‘zaro reaksiyaga kirishganda qanday modda hosil bo‘lishini aniqlang.',
    code_snippet: '',
    image_url: '/uploads/questions/kimyo-q14-tajriba.svg',
    points: 1.3,
    explanation: 'FeCl₃ + x → NaCl + z ⇒ x = NaOH, z = Fe(OH)₃. z + y → Fe₂(SO₄)₃ ⇒ y = H₂SO₄. NaOH + H₂SO₄ → natriy sulfat (Na₂SO₄).',
    options: opts(['natriy gidrosulfid', 'natriy sulfat', 'natriy sulfit', 'kaliy sulfat'], 'B')
  },
  // 15
  {
    question_text: '15. Reaksiyalar zanjiri:\nA + B → D\nD + A → E\nFeO + E → Fe + D\nNoma’lum D moddaga mos javobni toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'A = C, B = O₂, D = CO₂, E = CO. CO₂ ohakli suvni loyqalantiradi (CaCO₃ hosil bo‘ladi).',
    options: opts(['ohakli suvni loyqalantiradi', 'qora rangli oddiy modda', 'zaharli gaz', 'vodorodga nisbatan zichligi 8 ga teng'], 'A')
  },
  // 16
  {
    question_text: '16. Qaysi asos och yashil cho‘kma bo‘lib, vaqt o‘tishi bilan qo‘ng‘ir rangli moddaga aylanadi?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'Fe(OH)₂ — och yashil cho‘kma, havodagi O₂ va H₂O ta’sirida qo‘ng‘ir Fe(OH)₃ ga aylanadi.',
    options: opts(['Al(OH)₃', 'Fe(OH)₃', 'Fe(OH)₂', 'Cu(OH)₂'], 'C')
  },
  // 17
  {
    question_text: '17. 75 % li sirka kislota essensiyasidan shu kislotaning 3 % li eritmasini tayyorlash uchun 10 g essensiyaga qancha hajm (ml) suv qo‘shish kerak? (ρ(suv) = 1 g/ml)',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'm(kislota) = 7,5 g. Yangi eritma = 7,5 / 0,03 = 250 g. Qo‘shiladigan suv = 250 − 10 = 240 g = 240 ml.',
    options: opts(['240', '160', '250', '200'], 'A')
  },
  // 18
  {
    question_text: '18. Inson organizmi uchun temir tuzida Fe : S : O massa nisbati 7 : 4 : 8. Kunlik talab 0,0112 g Fe, o‘zlashtirilishi 10 %. Bir oy (30 kun) davomida qancha (mg) temir tuzi qabul qilish kerak?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Tuz — FeSO₄ (7:4:8 → 56:32:64). Kunlik Fe = 0,112 g (10%). Tuz/kun = 0,112 · (152/56) = 0,304 g = 304 mg. 30 kunda: 304 · 30 = 9120 mg.',
    options: opts(['15200', '912', '3040', '9120'], 'D')
  },
  // 19
  {
    question_text: '19. O₃ va O₂ gazlari aralashmasi berilgan. Ozon to‘liq kislorodga aylantirilganda aralashmaning hajmi 28% ga oshadi. Agar 1 litr (n.sh.) dastlabki aralashma KI eritmasidan o‘tkazilsa, necha gramm yod cho‘kmaga tushishini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '2O₃ → 3O₂ da hajm oshishi O₃ hajmining yarmiga teng: 0,5 · V(O₃) = 0,28 l → V(O₃) = 0,56 l = 0,025 mol. 0,025 mol O₃ 0,025 mol I₂ = 0,025 · 254 = 6,35 g ajratadi.',
    options: opts(['6,35', '2,54', '12,7', '1,27'], 'A')
  },
  // 20
  {
    question_text: '20. Uglevodorodning azotga nisbatan zichligi 2 ga teng. U bromli suvni rangsizlantirmaydi. Uglevodorodni toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'M = 2 · 28 = 56 g/mol (C₄H₈). Bromli suvni rangsizlantirmaydigan izomer — siklobutan.',
    options: opts(['H₂C=CH₂ (eten)', 'H₂C=CH–CH₂–CH₃ (buten-1)', 'buten-2', 'siklobutan'], 'D')
  },
  // 21
  {
    question_text: '21. Geksadiyen-1,3 moddasining trans-izomer qismlarini ajratilgan joylarga (X, Y, Z) mos ravishda tanlang.',
    code_snippet: '',
    image_url: '/uploads/questions/kimyo-q21-trans.svg',
    points: 2.2,
    explanation: 'CH₂=CH–CH=CH–CH₂–CH₃ trans-izomerida katta o‘rinbosarlar (CH₂=CH– va –CH₂CH₃) qo‘shbog‘ning qarama-qarshi tomonlarida turadi: X = CH₂=CH; Y = H; Z = H.',
    options: opts([
      'X − CH₂=CH; Y − H; Z − H',
      'X − H; Y − H; Z − CH₂=CH',
      'X − CH₃–CH₂; Y − CH₃; Z − H',
      'X − CH₃–CH₂; Y − H; Z − H'
    ], 'A')
  },
  // 22
  {
    question_text: '22. Avtomashina 100 km uchun 10 litr benzin (ρ = 0,72 kg/l) sarflaydi. Benzinda C = 85 %, H = 15 %. Yonish uchun sarf bo‘ladigan kislorod miqdorini (mol) toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'm = 7200 g. m(C) = 6120 g (510 mol → 510 mol O₂), m(H) = 1080 g (1080 mol → 270 mol O₂). Jami O₂ = 510 + 270 = 780 mol.',
    options: opts(['270', '510', '280', '780'], 'D')
  },
  // 23
  {
    question_text: '23. Sxemadagi oxirgi mahsulot F molekulasida sp² gibridlangan orbitallarning sonini toping:\nC₂H₅OH →[H₂SO₄(kons), t>140°C] A →[+Br₂] B →[KOH(spirt), mo‘l] D →[C, akt, t°] E →[+D] F',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'A=eten, B=1,2-dibrometan, D=asetilen, E=benzol, F=stirol (C₆H₅–CH=CH₂). Stirolda 8 ta sp² uglerod × 3 orbital = 24.',
    options: opts(['18', '21', '32', '24'], 'D')
  },
  // 24
  {
    question_text: '24. Berilgan ma’lumotlardan nechtasi to‘g‘ri?\na) pentan kislota bilan valerian kislota bitta modda; b) molekulyar massa ortishi bilan kislotalarning suvda eruvchanligi pasayadi; c) propion kislota molekulasida 8 ta σ va 1 ta π bog‘ bor; d) olein kislota bromli suvni rangsizlantiradi; e) 270 g glukoza bijg‘ishi natijasida 1,806·10²³ kislorod atomi tutgan moy kislota hosil bo‘ladi.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'a, b, d — to‘g‘ri (3 ta). c noto‘g‘ri (10 ta σ bog‘); e noto‘g‘ri (1,5 mol glukozadan 1,5 mol moy kislota → 1,806·10²⁴ O atomi).',
    options: opts(['2', '5', '4', '3'], 'D')
  },
  // 25
  {
    question_text: '25. Kosmetologiyada konservant sifatida ishlatiladigan p-gidroksibenzoy kislota efiri (HO–C₆H₄–COO–R) molyar massasi 166 g/mol. R ning nomini aniqlang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'M(HO–C₆H₄–COO–) = 137 g/mol. M(R) = 166 − 137 = 29 g/mol → –C₂H₅ (etil).',
    options: opts(['propil', 'etil', 'metil', 'fenil'], 'B')
  },
  // 26
  {
    question_text: '26. 200 g 34,2 % li maltoza eritmasi to‘liq gidrolizlandi. Hosil bo‘lgan eritmadagi uglevodning massa ulushini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'n(maltoza) = 68,4 / 342 = 0,2 mol → 0,4 mol glukoza (0,4 · 180 = 72 g). ω = 72 / 200 = 0,36.',
    options: opts(['34,2', '0,18', '0,072', '0,36'], 'D')
  },
  // 27
  {
    question_text: '27. 46,6 g Gli-Ala-Ser tripeptidi to‘liq gidrolizlanishi uchun necha gramm suv sarflanishini hisoblang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'M(Gli-Ala-Ser) = 75 + 89 + 105 − 2·18 = 233 g/mol. n = 46,6 / 233 = 0,2 mol. 1 mol tripeptidga 2 mol H₂O → 0,4 · 18 = 7,2 g.',
    options: opts(['1,8', '7,2', '10,8', '4,5'], 'B')
  },
  // 28
  {
    question_text: '28. Qaysi raqamdagi probirkada tajriba bajarilgandan keyin binafsharang lakmus eritmasi ko‘k rangga aylanishini toping.',
    code_snippet: '',
    image_url: '/uploads/questions/kimyo-q28-lakmus.svg',
    points: 1.3,
    explanation: 'Etilamin (2-probirka) suvli eritmada asosli muhit hosil qiladi va lakmusni ko‘k rangga bo‘yaydi.',
    options: opts(['1', '3', '4', '2'], 'D')
  },
  // 29
  {
    question_text: '29. Shinalar ishlab chiqarishda ishlatiladigan noma’lum polimerning Mr = 513000. Polimer yondirilganda hosil bo‘lgan suvning massasi dastlabki uglevodorodning massasiga teng. Monomerlar sonini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Alkadiyen (C₄H₆, Mr=54): butadiyen-1,3 yondirilganda 1 mol (54 g) dan 3 mol H₂O (54 g) hosil bo‘ladi. n = 513000 / 54 = 9500.',
    options: opts(['9000', '9500', '8600', '9160'], 'B')
  },
  // 30
  {
    question_text: '30. 1–4 probirkalarda a) SiO₃²⁻, b) Ca²⁺, c) NO₃⁻, d) CO₃²⁻ ionlari bor. 1 va 4-probirkalarga HCl qo‘shilganda 1-da gaz ajraldi, 4-da gelsimon cho‘kma tushdi. 2 va 3-ga Na₂CO₃ qo‘shilganda 2-da oq cho‘kma tushdi, 3-da o‘zgarish bo‘lmadi. To‘g‘ri moslikni toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '1 → d (CO₃²⁻ + HCl → CO₂↑), 4 → a (SiO₃²⁻ → H₂SiO₃↓), 2 → b (Ca²⁺ → CaCO₃↓), 3 → c (NO₃⁻).',
    options: opts(['a-4, b-2, c-1, d-3', 'a-4, b-2, c-3, d-1', 'a-3, b-2, c-4, d-1', 'a-2, b-3, c-1, d-4'], 'B')
  },
  // 31
  {
    question_text: '31. Laboratoriya tajribasi asosida ko‘mir bo‘lagi bilan reaksiyaga kirishuvchi suyuqlantirilgan x tuzning formulasini aniqlang.',
    code_snippet: '',
    image_url: '/uploads/questions/kimyo-q31-kno3.svg',
    points: 1.3,
    explanation: 'KNO₃ suyuqlanmasi qizdirilganda O₂ ajratadi va ko‘mir bo‘lagi unda yorqin yonadi.',
    options: opts(['KHCO₃', 'Ca₃(PO₄)₂', 'CaCO₃', 'KNO₃'], 'D')
  },
  // 32
  {
    question_text: '32. Laboratoriya tajribasi (CH₃COONa + H₂SO₄) asosida hosil bo‘lgan organik modda uchun noto‘g‘ri ma’lumotni toping.',
    code_snippet: '',
    image_url: '/uploads/questions/kimyo-q32-ch3cooh.svg',
    points: 2.2,
    explanation: 'Hosil bo‘lgan modda — sirka kislota (CH₃COOH). U Mg bilan ham, CH₃OH bilan ham reaksiyaga kirishadi (2 tasi bilan), shuning uchun B noto‘g‘ri.',
    options: opts([
      'konservant modda sifatida ishlatiladi',
      'uchta — Mg, CH₃OH, K₂SO₄ moddalaridan kerakli sharoitda faqat bittasi bilan reaksiyaga kirishadi',
      'tarkibida uglerodning massa ulushi 40 %',
      'molekulalari vodorod bog‘lari orqali dimerlarga bog‘langan'
    ], 'B')
  },
  // 33–35 Matching block
  {
    question_text: '33. (33–35-topshiriq) 267 g 20 % li Fe(HCO₃)₂ eritmasi suv va O₂ ishtirokida Fe(OH)₃ cho‘kmaga aylanadi va gaz (CO₂) ajraladi. Hosil bo‘lgan va sarflangan gazlarning massa farqi 16 g. Hosil bo‘lgan cho‘kmaning massasini (g) toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '4Fe(HCO₃)₂ + O₂ + 2H₂O → 4Fe(OH)₃↓ + 8CO₂↑. 4 mol tuzda Δm(gaz) = 8·44 − 32 = 320 g → 16 g uchun 0,2 mol tuz oksidlangan → 0,2 mol Fe(OH)₃ = 21,4 g.',
    options: opts(['4,48', '17,8', '8,96', '35,6', '5,35', '21,4'], 'F')
  },
  {
    question_text: '34. (33–35-topshiriq) Hosil bo‘lgan gazning (CO₂) hajmini (l, n.sh.) toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'n(CO₂) = 2 · 0,2 = 0,4 mol → V = 0,4 · 22,4 = 8,96 l.',
    options: opts(['4,48', '17,8', '8,96', '35,6', '5,35', '21,4'], 'C')
  },
  {
    question_text: '35. (33–35-topshiriq) Dastlabki tuzning necha grammi oksidlanmaganligini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Dastlabki tuz = 267 · 0,2 = 53,4 g (0,3 mol). Oksidlanmagan qismi = 0,3 − 0,2 = 0,1 mol = 17,8 g.',
    options: opts(['4,48', '17,8', '8,96', '35,6', '5,35', '21,4'], 'B')
  }
];

const CLOSED_META = {
  title: 'Kimyo — Yopiq testlar to‘plami (36–45)',
  description:
    'Kimyo fanidan Milliy sertifikat namunaviy yozma masalalari (36–45-savollarning a va b bandlari — jami 20 ta topshiriq, 32,0 ball). Formulalar va o‘nli kasrlar avtomatik qabul qilinadi.',
  category: 'Kimyo',
  time_limit_minutes: 90,
  pass_percentage: 60,
  is_published: 1
};

const CLOSED_QUESTIONS = [
  {
    question_code: '36-a',
    question_type: 'short_text',
    prompt_text: '36 (a). 61,5 g MgSO₄·7H₂O suvda eritilib 15 % li MgSO₄ eritmasi olindi va 2 stakanga ajratildi. 1-stakanga mo‘l SrCl₂ solinganda 18,4 g cho‘kma tushdi. 2-stakanga 212 g 20 % li K₃PO₄ eritmasi solindi. Reaksiyadan so‘ng 2-stakandagi eritmaning massasini (g) toping.',
    image_url: '',
    accepted_answers: { exact: ['318,9', '318.9', '318,9 g', '318.9 g'] },
    display_answer: '318,9',
    explanation: 'm(eritma) = 30/0,15 = 200 g (0,25 mol MgSO₄). 1-stakanda 0,1 mol SrSO₄ (80 g eritma). 2-stakanda 120 g (0,15 mol MgSO₄) + 212 g (0,2 mol K₃PO₄) → 0,05 mol Mg₃(PO₄)₂↓ (13,1 g). Qolgan eritma = 120 + 212 − 13,1 = 318,9 g.',
    points: 1.5
  },
  {
    question_code: '36-b',
    question_type: 'short_text',
    prompt_text: '36 (b). Ikkala stakanda hosil bo‘lgan cho‘kmalarning mol yig‘indisini toping.',
    image_url: '',
    accepted_answers: { exact: ['0,15', '0.15', '0,15 mol', '0.15 mol'] },
    display_answer: '0,15',
    explanation: '0,1 mol SrSO₄ + 0,05 mol Mg₃(PO₄)₂ = 0,15 mol.',
    points: 1.7
  },
  {
    question_code: '37-a',
    question_type: 'short_text',
    prompt_text: '37 (a). 31,4 g suvda 18,9 g HNO₃ eritildi. To‘la neytrallanguncha 33,6 % li KOH quyilib, 15 °C gacha sovitildi (KNO₃ eruvchanligi 25). Cho‘kmaga tushadigan tuzning massasini (g) aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['12,8', '12.8', '12,8 g', '12.8 g'] },
    display_answer: '12,8',
    explanation: '0,3 mol HNO₃ + 0,3 mol KOH (50 g eritma) → 0,3 mol KNO₃ (30,3 g), jami suv = 31,4 + 33,2 + 5,4 = 70 g. 70 g suvda 17,5 g eriydi → 30,3 − 17,5 = 12,8 g cho‘kadi.',
    points: 1.5
  },
  {
    question_code: '37-b',
    question_type: 'short_text',
    prompt_text: '37 (b). Hosil bo‘lgan to‘yingan eritma massasini (g) aniqlang.',
    image_url: '',
    accepted_answers: { exact: ['87,5', '87.5', '87,5 g', '87.5 g'] },
    display_answer: '87,5',
    explanation: 'Eritma massasi = 70 g suv + 17,5 g KNO₃ = 87,5 g.',
    points: 1.7
  },
  {
    question_code: '38-a',
    question_type: 'short_text',
    prompt_text: '38 (a). KNO₂ + KMnO₄ + H₂O → reaksiyasi uchun yarim reaksiya usuli bo‘yicha oksidlanish tenglamasini yozing va tenglashtiring.',
    image_url: '',
    accepted_answers: {
      exact: [
        'NO2- + H2O - 2e- = NO3- + 2H+',
        'NO2- + H2O - 2e = NO3- + 2H+',
        'NO2- + 2OH- - 2e- = NO3- + H2O',
        'NO2- + 2OH- - 2e = NO3- + H2O',
        'NO2- + H2O = NO3- + 2H+ + 2e-'
      ]
    },
    display_answer: 'NO2- + H2O - 2e- = NO3- + 2H+',
    explanation: 'Nitrit ioni nitrat ionigacha oksidlanadi: NO₂⁻ + H₂O − 2e⁻ = NO₃⁻ + 2H⁺ (neytral/ishqoriy muhitda NO₂⁻ + 2OH⁻ − 2e⁻ = NO₃⁻ + H₂O).',
    points: 1.5
  },
  {
    question_code: '38-b',
    question_type: 'short_text',
    prompt_text: '38 (b). Yuqoridagi reaksiya uchun qaytarilish yarim reaksiyasini yozing va tenglashtiring.',
    image_url: '',
    accepted_answers: {
      exact: [
        'MnO4- + 2H2O + 3e- = MnO2 + 4OH-',
        'MnO4- + 2H2O + 3e = MnO2 + 4OH-'
      ]
    },
    display_answer: 'MnO4- + 2H2O + 3e- = MnO2 + 4OH-',
    explanation: 'Neytral muhitda permanganat ioni MnO₂ gacha qaytariladi: MnO₄⁻ + 2H₂O + 3e⁻ = MnO₂↓ + 4OH⁻.',
    points: 1.7
  },
  {
    question_code: '39-a',
    question_type: 'short_text',
    prompt_text: '39 (a). 29,1 g ikki valentli metall tuzi qizdirilganda SO₂ va amfoter oksid (24,3 g) hosil bo‘ldi (Cu + H₂SO₄ kons dan olinadigan gaz). Dastlabki tuzning nomini yozing.',
    image_url: '',
    accepted_answers: { exact: ['rux sulfid', 'zns', 'rux sulfidi', 'rux (ii) sulfid'] },
    display_answer: 'rux sulfid (ZnS)',
    explanation: 'n(SO₂) = n(Cu) = 0,3 mol → M(tuz) = 29,1/0,3 = 97 g/mol (ZnS), M(ZnO) = 24,3/0,3 = 81 g/mol. Demak dastlabki tuz — rux sulfid (ZnS).',
    points: 1.5
  },
  {
    question_code: '39-b',
    question_type: 'short_text',
    prompt_text: '39 (b). Hosil bo‘lgan Zn(OH)₂ cho‘kma NaOH eritmasida eriganda hosil bo‘lgan kompleks tuzning formulasini yozing.',
    image_url: '',
    accepted_answers: { exact: ['Na2[Zn(OH)4]', 'Na2Zn(OH)4', 'natriy tetragidroksosinkat'] },
    display_answer: 'Na2[Zn(OH)4]',
    explanation: 'Zn(OH)₂ + 2NaOH → Na₂[Zn(OH)₄] (natriy tetragidroksosinkat).',
    points: 1.7
  },
  {
    question_code: '40-a',
    question_type: 'short_text',
    prompt_text: '40 (a). Mg₃N₂ + HBr(mo‘l) → A (NH₄Br) + B (MgBr₂). A →[KOH,t°] NH₃ + H₂O → C (NH₄OH) →[AlCl₃] X₁. B(qat) + H₂SO₄(kons) → D↑ (HBr) + stirol → X₂. X₁ va X₂ molyar massalari yig‘indisini toping.',
    image_url: '',
    accepted_answers: { exact: ['263', '263 g/mol'] },
    display_answer: '263',
    explanation: 'X₁ = Al(OH)₃ (M = 78 g/mol); X₂ = 1-brom-1-feniletan (C₈H₉Br, M = 185 g/mol). Yig‘indi: 78 + 185 = 263.',
    points: 1.5
  },
  {
    question_code: '40-b',
    question_type: 'short_text',
    prompt_text: '40 (b). X₂ organik moddaning nomini yozing.',
    image_url: '',
    accepted_answers: { exact: ['1-brom-1-feniletan', '1-fenil-1-brometan', 'alfa-brometilbenzol', 'α-brometilbenzol'] },
    display_answer: '1-brom-1-feniletan',
    explanation: 'Markovnikov qoidasiga ko‘ra C₆H₅–CH=CH₂ + HBr → C₆H₅–CH(Br)–CH₃ (1-brom-1-feniletan).',
    points: 1.7
  },
  {
    question_code: '41-a',
    question_type: 'short_text',
    prompt_text: '41 (a). +2 oksidlanish darajali metall va uning karbonati aralashmasi (23,55 g) mo‘l HCl da eritildi: 3,36 l gaz (n.sh.) ajraldi, ohakli suvda 5 g CaCO₃ cho‘kdi. Metallning nisbiy atom massasini toping.',
    image_url: '',
    accepted_answers: { exact: ['137', '137 g/mol'] },
    display_answer: '137',
    explanation: 'n(CO₂) = 0,05 mol (MeCO₃), n(H₂) = 0,15 − 0,05 = 0,1 mol (Me). 0,15x + 0,05·60 = 23,55 → x = 137 (Ba).',
    points: 1.5
  },
  {
    question_code: '41-b',
    question_type: 'short_text',
    prompt_text: '41 (b). Sarflangan 10 % li HCl eritmasi massasini (g) toping.',
    image_url: '',
    accepted_answers: { exact: ['109,5', '109.5', '109,5 g', '109.5 g'] },
    display_answer: '109,5',
    explanation: 'n(HCl) = 2 · 0,15 = 0,3 mol → m(HCl) = 10,95 g → 10% li eritma = 109,5 g.',
    points: 1.7
  },
  {
    question_code: '42-a',
    question_type: 'short_text',
    prompt_text: '42 (a). 22,4 l (n.sh.) NH₃ va H₂ aralashmasi qizdirilgan 112 g CuO orqali o‘tkazildi. Nay ichidagi qattiq modda 50 g 14,6 % li HCl bilan reaksiyaga kirishdi. Dastlabki gazlar aralashmasining massasini (g) toping.',
    image_url: '',
    accepted_answers: { exact: ['11', '11 g'] },
    display_answer: '11',
    explanation: 'Qolgan CuO = 0,1 mol (0,2 mol HCl ga teng). Qaytarilgan CuO = 1,4 − 0,1 = 1,3 mol. 1,5a + b = 1,3 va a + b = 1 → a(NH₃) = 0,6 mol (10,2 g), b(H₂) = 0,4 mol (0,8 g). Jami: 11 g.',
    points: 1.5
  },
  {
    question_code: '42-b',
    question_type: 'short_text',
    prompt_text: '42 (b). Nay ichida hosil bo‘lgan gaz (N₂) hajmini (l, n.sh.) toping.',
    image_url: '',
    accepted_answers: { exact: ['6,72', '6.72', '6,72 l', '6.72 l'] },
    display_answer: '6,72',
    explanation: 'n(N₂) = 0,6 / 2 = 0,3 mol → V(N₂) = 0,3 · 22,4 = 6,72 l.',
    points: 1.7
  },
  {
    question_code: '43-a',
    question_type: 'short_text',
    prompt_text: '43 (a). Propan, butan va butilendan iborat 5,6 l (n.sh.) aralashma bromli suvdan o‘tkazilganda 12 g Br₂ sarflandi. Dastlabki aralashmaning H₂ ga nisbatan zichligi 26,6. Reaksiyadan so‘ng aralashmaning o‘rtacha molyar massasini (g/mol) toping.',
    image_url: '',
    accepted_answers: { exact: ['52', '52 g/mol'] },
    display_answer: '52',
    explanation: 'n(jami)=0,25 mol, M=53,2 → m=13,3 g. n(C₄H₈)=12/160=0,075 mol (4,2 g). Qolgan: 0,175 mol, m=9,1 g → M_o‘rt = 9,1 / 0,175 = 52 g/mol.',
    points: 1.5
  },
  {
    question_code: '43-b',
    question_type: 'short_text',
    prompt_text: '43 (b). Dastlabki aralashmadagi propan gazining mol ulushini toping.',
    image_url: '',
    accepted_answers: { exact: ['0,3', '0.3', '30%', '30'] },
    display_answer: '0,3',
    explanation: '52 = 44·y + 58·(1−y) → propan ulushi qolgan aralashmada 3/7 → n(C₃H₈) = 0,075 mol. Dastlabki mol ulush: 0,075 / 0,25 = 0,3.',
    points: 1.7
  },
  {
    question_code: '44-a',
    question_type: 'short_text',
    prompt_text: '44 (a). Izopropanolning etilatsetatdagi 20 g eritmasiga 50 ml 5 M KOH qo‘shildi. Bug‘latib qizdirilganda 21,6 g qattiq qoldiq hosil bo‘ldi. Dastlabki eritmadagi spirtning massa ulushini toping.',
    image_url: '',
    accepted_answers: { exact: ['0,12', '0.12', '12%', '12'] },
    display_answer: '0,12',
    explanation: '0,25 mol KOH. x = 0,2 mol etilatsetat (17,6 g) → 0,05 mol K₂CO₃ (6,9 g) + 0,15 mol CH₃COOK (14,7 g) = 21,6 g! Spirt = 20 − 17,6 = 2,4 g → ω = 2,4 / 20 = 0,12.',
    points: 1.5
  },
  {
    question_code: '44-b',
    question_type: 'short_text',
    prompt_text: '44 (b). Quruq qoldiq qizdirilganda hosil bo‘lgan gaz (CH₄) hajmini (l, n.sh.) toping.',
    image_url: '',
    accepted_answers: { exact: ['1,12', '1.12', '1,12 l', '1.12 l'] },
    display_answer: '1,12',
    explanation: 'CH₃COOK + KOH → CH₄↑ + K₂CO₃. 0,05 mol ortiqcha KOH → 0,05 mol CH₄ → 0,05 · 22,4 = 1,12 l.',
    points: 1.7
  },
  {
    question_code: '45-a',
    question_type: 'short_text',
    prompt_text: '45 (a). Texnik sirka kislotasi etanol va atsetaldegid bilan ifloslangan va 3 teng qismga bo‘lindi: 1) mo‘l NaHCO₃ bilan 11,2 l CO₂; 2) mo‘l [Ag(NH₃)₂]OH bilan 2,16 g Ag; 3) kons. H₂SO₄ bilan 0,88 g efir. Texnik sirka kislotasining massasini (g) toping.',
    image_url: '',
    accepted_answers: { exact: ['92,7', '92.7', '92,7 g', '92.7 g'] },
    display_answer: '92,7',
    explanation: '1/3 qismda: 0,5 mol CH₃COOH (30 g), 0,01 mol CH₃CHO (0,44 g), 0,01 mol C₂H₅OH (0,46 g) → 30,9 g. Jami: 3 · 30,9 = 92,7 g.',
    points: 1.5
  },
  {
    question_code: '45-b',
    question_type: 'short_text',
    prompt_text: '45 (b). Berilgan texnik sirka kislotasi to‘liq yondirilganda hosil bo‘lgan suvning miqdorini (mol) toping.',
    image_url: '',
    accepted_answers: { exact: ['3,15', '3.15', '3,15 mol', '3.15 mol'] },
    display_answer: '3,15',
    explanation: 'Jami: 1,5 mol CH₃COOH (3 mol H₂O) + 0,03 mol CH₃CHO (0,06 mol H₂O) + 0,03 mol C₂H₅OH (0,09 mol H₂O) = 3,15 mol H₂O.',
    points: 1.7
  }
];

const ALL_QUESTIONS = [...VARIANTLI_QUESTIONS, ...KIMYO_EXTRA_265];

function validateSeedData() {
  if (VARIANTLI_QUESTIONS.length !== 35) {
    throw new Error(`Kimyo Variantli: 35 ta savol kutilgan edi, ${VARIANTLI_QUESTIONS.length} ta topildi`);
  }
  const vPoints = Math.round(VARIANTLI_QUESTIONS.reduce((s, q) => s + q.points, 0) * 10) / 10;
  if (vPoints !== 68.0) {
    throw new Error(`Kimyo Variantli: 68.0 ball kutilgan edi, ${vPoints} chiqdi`);
  }
  if (ALL_QUESTIONS.length !== 300) {
    throw new Error(`Kimyo jami: 300 ta savol kutilgan edi, ${ALL_QUESTIONS.length} ta topildi`);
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
      throw new Error(`Kimyo takroriy savol Q${idx + 1}: ${norm.slice(0, 60)}`);
    }
    seen.add(sig);
    if (!Array.isArray(q.options) || q.options.length < 4) {
      throw new Error(`Kimyo Q${idx + 1}: kamida 4 ta variant bo‘lishi kerak`);
    }
    const optSet = new Set(q.options.map((o) => String(o.option_text || '').trim()));
    if (optSet.size !== q.options.length) {
      throw new Error(`Kimyo Q${idx + 1}: takroriy variant bor`);
    }
    const correctCount = q.options.filter((o) => o.is_correct).length;
    if (correctCount !== 1) {
      throw new Error(`Kimyo Q${idx + 1}: aynan 1 ta to‘g‘ri javob bo‘lishi kerak`);
    }
  });
  if (CLOSED_QUESTIONS.length !== 20) {
    throw new Error(`Kimyo Yopiq: 20 ta band kutilgan edi, ${CLOSED_QUESTIONS.length} ta topildi`);
  }
  const cPoints = Math.round(CLOSED_QUESTIONS.reduce((s, q) => s + q.points, 0) * 10) / 10;
  if (cPoints !== 32.0) {
    throw new Error(`Kimyo Yopiq: 32.0 ball kutilgan edi, ${cPoints} chiqdi`);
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

export function ensureKimyoSeeded(db) {
  validateSeedData();
  const existing = db
    .prepare("SELECT id FROM tests WHERE title LIKE 'Kimyo — Milliy Sertifikat%' LIMIT 1")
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

export function ensureKimyoClosedTestSeeded(db) {
  validateSeedData();
  const existing = db
    .prepare("SELECT id FROM closed_tests WHERE title LIKE 'Kimyo — Yopiq testlar%' LIMIT 1")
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
  const vId = ensureKimyoSeeded(db);
  const cId = ensureKimyoClosedTestSeeded(db);
  console.log(`Kimyo Variantli Test ID: ${vId} (${ALL_QUESTIONS.length} Qs)`);
  console.log(`Kimyo Yopiq Test ID: ${cId} (${CLOSED_QUESTIONS.length} items, 32.0 pts)`);
}
