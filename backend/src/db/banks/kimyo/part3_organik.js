import { q } from './helpers.js';

// 3-qism: Organik kimyo (65 ta savol: 166–230)
export const PART3_ORGANIK = [
  // --- Alkanlar va sikloalkanlar (7) ---
  q(
    'Alkanlar gomologik qatorining umumiy formulasi va ularga xos asosiy reaksiya turi qaysi?',
    1.3,
    'CₙH₂ₙ₊₂, radikal almashinish (Sʀ)',
    ['CₙH₂ₙ, elektrofil birikish (Aᴇ)', 'CₙH₂ₙ₋₂, polimerlanish', 'CₙH₂ₙ₊₂, gidroliz'],
    'Alkanlar to‘yingan uglevodorodlar bo‘lib, asosan yorug‘lik yoki qizdirishda radikal almashinish reaksiyalariga kirishadi.'
  ),
  q(
    'Metan (CH₄) ni yorug‘lik ta’sirida xlorlash mexanizmi qanday nomlanadi?',
    1.3,
    'Zanjirli erkin radikal mexanizmi',
    ['Ionli elektrofil mexanizm', 'Nukleofil almashinish mexanizmi', 'Donor-akseptor mexanizm'],
    'hν ta’sirida Cl₂ → 2Cl• radikallarga ajraladi va zanjirli reaksiya boshlanadi.'
  ),
  q(
    'Butil (C₄H₉—) radikalining nechta izomeri mavjud?',
    1.3,
    '4 ta',
    ['2 ta', '3 ta', '5 ta'],
    'n-butil, izobutil, ikkilamchi-butil va uchlamchi-butil — jami 4 ta izomer.'
  ),
  q(
    'Vyurs reaksiyasi (2CH₃CH₂Br + 2Na → ?) natijasida qaysi uglevodorod hosil bo‘ladi?',
    1.3,
    'n-butan (C₄H₁₀)',
    ['Etan (C₂H₆)', 'Propan (C₃H₈)', 'Etilen (C₂H₄)'],
    'Vyurs reaksiyasida uglerod zanjiri ikki barobar uzayadi: C₂H₅— + —C₂H₅ → C₄H₁₀.'
  ),
  q(
    'Alkanlar bromli suvni rangsizlantiradimi va KMnO₄ eritmasini oksidlaydimi (oddiy sharoitda)?',
    1.3,
    'Yo‘q, ikkalasiga ham ta’sir etmaydi',
    ['Faqat bromli suvni rangsizlantiradi', 'Faqat KMnO₄ ni rangsizlantiradi', 'Ikkalasini ham tez rangsizlantiradi'],
    'Alkanlarda π bog‘lar yo‘qligi sababli ular oddiy sharoitda kimyoviy jihatdan barqaror.'
  ),
  q(
    'Sikloalkanlardan qaysi biri (kichik halqa) bromli suv bilan birikish reaksiyasiga osonroq kirishadi?',
    2.2,
    'Siklopropan (C₃H₆)',
    ['Siklogeksan (C₆H₁₂)', 'Siklopentan (C₅H₁₀)', 'Metilsiklogeksan'],
    'Siklopropanda 60° burchak kuchlanishi katta bo‘lgani uchun halqa oson uzilib, birikish reaksiyasi (masalan, H₂, Br₂) kechadi.'
  ),
  q(
    'Pentan (C₅H₁₂) ning nechta tuzilish izomeri bor?',
    1.3,
    '3 ta',
    ['2 ta', '4 ta', '5 ta'],
    'n-pentan, izopentan (2-metilbutan) va neopentan (2,2-dimetilpropan).'
  ),

  // --- Alkenlar va alkadiyenlar (7) ---
  q(
    'Markovnikov qoidasiga ko‘ra, propen (CH₃—CH=CH₂) ga HBr birikishining asosiy mahsuloti qaysi?',
    1.3,
    '2-brompropan',
    ['1-brompropan', '1,2-dibrompropan', '2,2-dibrompropan'],
    'Vodorod qo‘shbog‘dagi ko‘proq gidrogenlangan uglerodga, brom esa kamroq gidrogenlangan uglerodga birikadi.'
  ),
  q(
    'Alkenlarni KMnO₄ ning neytral sovuq suvli eritmasi bilan yumshoq oksidlash (Vagner reaksiyasi) natijasida qaysi sinf birikmalari hosil bo‘ladi?',
    1.3,
    'Ikki atomli spirtlar (glikollar)',
    ['Karbon kislotalar', 'Alkanlar', 'Oddiy efirlar'],
    'Masalan, etilen + [O] + H₂O → HO—CH₂—CH₂—OH (etilenglikol); binafsha rang yo‘qolib qo‘ng‘ir MnO₂↓ tushadi.'
  ),
  q(
    'Qaysi alken geometrik (sis-trans) izomeriyaga ega?',
    2.2,
    'Buten-2 (CH₃—CH=CH—CH₃)',
    ['Buten-1 (CH₂=CH—CH₂—CH₃)', 'Eten (CH₂=CH₂)', 'Propen (CH₃—CH=CH₂)'],
    'Sis-trans izomeriya uchun qo‘shbog‘dagi har bir uglerod atomida ikkita har xil o‘rinbosar bo‘lishi shart.'
  ),
  q(
    'Etanol (C₂H₅OH) dan konsentrlangan H₂SO₄ ishtirokida 170 °C dan yuqori haroratda qaysi gaz olinadi?',
    1.3,
    'Etilen (C₂H₄)',
    ['Dietil efir', 'Metan', 'Atsetilen'],
    'Molekula ichidagi degidratlanish (>170 °C) etilenni, molekulalararo degidratlanish (~140 °C) dietil efirni beradi.'
  ),
  q(
    '1,3-butadiyen (divinil) ning asosiy sanoat ahamiyati nimada?',
    1.3,
    'Sintetik kauchuk olish uchun monomer sifatida ishlatiladi',
    ['Oziq-ovqat konservanti', 'Mineral o‘g‘it ishlab chiqarish', 'Sovutgichlarda freon o‘rnini bosadi'],
    'Butadiyen-1,3 polimerlanishidan butadiyen kauchuki, stirol bilan sopolimerlanishidan butadiyen-stirol kauchuki olinadi.'
  ),
  q(
    'Tabiiy kauchukning monomeri qaysi alkadiyen?',
    1.3,
    'Izopren (2-metilbutadiyen-1,3)',
    ['Butadiyen-1,3', 'Xloropren', 'Propen'],
    'Tabiiy kauchuk poliizoprenning sis-shaklidir.'
  ),
  q(
    '1 mol butadiyen-1,3 ga 1 mol Br₂ ning 1,4-birikish reaksiyasi natijasida qaysi modda hosil bo‘ladi?',
    2.2,
    '1,4-dibrombuten-2',
    ['1,2-dibrombuten-3', '1,2,3,4-tetrabrombutan', '1,4-dibrombutan'],
    '1,4-birikishda brom atomlari chetki (1 va 4) uglerodlarga birikadi, qo‘shbog‘ esa 2 va 3-uglerodlar orasiga ko‘chadi.'
  ),

  // --- Alkinlar (5) ---
  q(
    'Kucherov reaksiyasida (Hg²⁺ katalizatori, H⁺) atsetilenga suv birikishidan qaysi modda hosil bo‘ladi?',
    1.3,
    'Atsetaldegid (etanal, CH₃CHO)',
    ['Etanol (C₂H₅OH)', 'Atseton (CH₃COCH₃)', 'Sirka kislota (CH₃COOH)'],
    'H—C≡C—H + H₂O → [CH₂=CH—OH] (beqaror) → CH₃—CHO.'
  ),
  q(
    'Atsetilenning aktivlangan ko‘mir ishtirokida trimerlanish (Zelinskiy) reaksiyasi mahsuloti qaysi?',
    1.3,
    'Benzol (C₆H₆)',
    ['Geksan', 'Siklogeksan', 'Toluol'],
    '3C₂H₂ → C₆H₆ (~500–600 °C, aktivlangan ko‘mir).'
  ),
  q(
    'Qaysi alkin ammoniakli Ag₂O eritmasi bilan oq cho‘kma (kumush atsetilenid) hosil qiladi?',
    1.3,
    'Butin-1 (CH₃—CH₂—C≡CH)',
    ['Butin-2 (CH₃—C≡C—CH₃)', 'Buten-1', 'Butan'],
    'Uchkarrali bog‘ chetda (≡C—H) joylashgan terminal alkinlargina kuchsiz kislotali vodorodini metallga almashtira oladi.'
  ),
  q(
    'Kalsiy karbid (CaC₂) ga suv ta’sir ettirganda qaysi gaz ajralib chiqadi?',
    1.3,
    'Atsetilen (C₂H₂)',
    ['Metan (CH₄)', 'Etilen (C₂H₄)', 'Vodorod (H₂)'],
    'CaC₂ + 2H₂O → Ca(OH)₂ + C₂H₂↑.'
  ),
  q(
    'Atsetilen (C₂H₂) molekulasidagi σ va π bog‘lar sonini ko‘rsating.',
    1.3,
    '3 ta σ va 2 ta π bog‘',
    ['5 ta σ va 0 ta π bog‘', '2 ta σ va 3 ta π bog‘', '3 ta σ va 1 ta π bog‘'],
    'H—C≡C—H: ikkita C—H σ bog‘, bitta C—C σ bog‘ (jami 3 ta σ) va ikkita π bog‘.'
  ),

  // --- Arenlar: benzol, toluol, stirol (6) ---
  q(
    'Benzol (C₆H₆) molekulasidagi barcha uglerod atomlarining gibridlanishi va C—C bog‘ uzunligi haqida qaysi fikr to‘g‘ri?',
    1.3,
    'sp² gibridlangan, barcha C—C bog‘lar o‘zaro teng (≈ 0,140 nm)',
    ['sp³ gibridlangan, bog‘lar har xil', '3 ta sp² va 3 ta sp gibridlangan', 'Birkarrali va qo‘shbog‘lar navbatlashib turlicha uzunlikka ega'],
    'Delokallashgan 6π-elektron buluti (aromatiylik) barcha C—C bog‘larni tenglashtiradi.'
  ),
  q(
    'Benzolga FeBr₃ katalizatori ishtirokida Br₂ ta’sir ettirilganda qanday reaksiya kechadi?',
    1.3,
    'Elektrofil almashinish — brombenzol (C₆H₅Br) va HBr hosil bo‘ladi',
    ['Birikish — geksabromsiklogeksan hosil bo‘ladi', 'Reaksiya bormaydi', 'Halqa uzilib alkan hosil bo‘ladi'],
    'Katalizator (FeBr₃) ishtirokida aromatik halqa saqlangan holda elektrofil almashinish kechadi.'
  ),
  q(
    'Toluol (metilbenzol) ni KMnO₄ ning kislotali eritmasi bilan qizdirib oksidlaganda qaysi modda hosil bo‘ladi?',
    1.3,
    'Benzoy kislota (C₆H₅COOH)',
    ['Fenol (C₆H₅OH)', 'Benzol (C₆H₆)', 'Sirka kislota'],
    'Benzol halqasidagi alkil radikallari (kamida 1 ta α-H bo‘lsa) oksidlanib —COOH guruhiga aylanadi.'
  ),
  q(
    'Toluolni FeCl₃ ishtirokida xlorlaganda xlor atomi asosan halqaning qaysi holatlariga yo‘naltiriladi?',
    2.2,
    'Orto- va para- holatlarga (2- va 4-holat)',
    ['Faqat meta- holatga (3-holat)', 'Faqat metil guruhiga', 'Halqaning barcha 5 holatiga teng'],
    '—CH₃ I tur (elektron donor) yo‘naltiruvchi bo‘lib, o- va p-holatlarni aktivlashtiradi.'
  ),
  q(
    'Stirol (vinilbenzol, C₆H₅—CH=CH₂) qaysi xossasi bilan benzoldan farq qiladi?',
    1.3,
    'Oddiy sharoitda bromli suvni rangsizlantiradi va oson polimerlanadi',
    ['Suvda yaxshi eriydi', 'Gaz holatda bo‘ladi', 'Faqat ion reaksiyalariga kirishadi'],
    'Yon zanjirdagi qo‘shbog‘ (—CH=CH₂) tufayli stirol birikish va polimerlanish (polistirol) reaksiyalariga kirishadi.'
  ),
  q(
    'Benzolni HNO₃ va konsentrlangan H₂SO₄ (nitrolovchi aralashma) bilan qizdirganda qaysi modda hosil bo‘ladi?',
    1.3,
    'Nitrobenzol (C₆H₅NO₂)',
    ['Anilin (C₆H₅NH₂)', 'Trinitrotoluol', 'Benzoy kislota'],
    'C₆H₆ + HNO₃ →(H₂SO₄) C₆H₅NO₂ + H₂O.'
  ),

  // --- Spirtlar va fenollar (7) ---
  q(
    'Nima sababdan etanolning (M = 46) qaynash harorati (+78 °C) dimetil efirnikidan (M = 46, −24 °C) ancha yuqori?',
    1.3,
    'Etanol molekulalari orasida vodorod bog‘lanish mavjudligi tufayli',
    ['Etanolning molyar massasi kattaroqligi tufayli', 'Dimetil efirda ion bog‘ borligi tufayli', 'Etanol qutbsiz molekula bo‘lgani tufayli'],
    '—OH guruhidagi vodorod molekulalararo kuchli vodorod bog‘lanish hosil qiladi.'
  ),
  q(
    'Birlamchi spirtni (masalan, etanolni) CuO bilan ehtiyotkorlik bilan oksidlaganda qaysi modda hosil bo‘ladi?',
    1.3,
    'Aldegid (etanal, CH₃CHO)',
    ['Keton', 'Alken', 'Murakkab efir'],
    'C₂H₅OH + CuO → CH₃CHO + Cu + H₂O. Ikkilamchi spirtlardan esa keton hosil bo‘ladi.'
  ),
  q(
    'Glitserin (uch atomli spirt) ni aniqlash uchun qaysi sifat reaksiyasi qo‘llaniladi?',
    1.3,
    'Yangi tayyorlangan Cu(OH)₂ bilan yorqin to‘q ko‘k eritma hosil qilishi',
    ['FeCl₃ bilan binafsha rang berishi', 'Bromli suv bilan oq cho‘kma berishi', 'Kumush ko‘zgu reaksiyasi'],
    'Ko‘p atomli spirtlar (etilenglikol, glitserin) Cu(OH)₂ cho‘kmasini eritib, to‘q ko‘k kompleks birikma beradi.'
  ),
  q(
    'Fenol (C₆H₅OH) ning etanolga qaraganda kuchliroq kislotali xossa namoyon etishining sababi nima?',
    2.2,
    'Kislorodning bo‘linmagan jufti benzol halqasi bilan kon’yugatsiyaga kirishib, O—H bog‘ini qutblashtiradi va fenolyat anionini barqarorlashtiradi',
    ['Fenolning molyar massasi kattaroq bo‘lgani uchun', 'Fenolda uchta qo‘shbog‘ yo‘qligi uchun', 'Fenol suvda umuman erimagani uchun'],
    'Fenol hatto NaOH bilan ham reaksiyaga kirishib natriy fenolyat (C₆H₅ONa) hosil qiladi, etanol esa NaOH bilan reaksiyaga kirishmaydi.'
  ),
  q(
    'Fenolni (C₆H₅OH) aniqlash uchun ishlatiladigan ikkita klassik sifat reaksiyasi qaysi?',
    1.3,
    'FeCl₃ bilan binafsha rang; bromli suv bilan oq cho‘kma (2,4,6-tribromfenol)',
    ['Cu(OH)₂ bilan ko‘k eritma; yod bilan ko‘k rang', 'Kumush ko‘zgu; NaHCO₃ bilan CO₂ ajralishi', 'BaCl₂ bilan oq cho‘kma; KSCN bilan qizil rang'],
    'Fenolning —OH guruhi halqani shunchalik faollashtiradiki, bromli suv bilan katalizatorsiz 2,4,6-tribromfenol cho‘kmasi hosil bo‘ladi.'
  ),
  q(
    'Qaysi modda «metanol» (yog‘och spirti) ga taalluqli?',
    1.3,
    'CH₃OH — o‘ta zaharli suyuqlik, ichilganda ko‘rlik va o‘limga olib keladi',
    ['C₂H₅OH — zaharsiz dezinfeksiyalovchi modda', 'C₃H₅(OH)₃ — qovushqoq shirin suyuqlik', 'C₆H₅OH — qattiq kristall modda'],
    'Metanol (CH₃OH) organizmda formaldegid va chumoli kislotasiga oksidlanib, ko‘rish nervi va tanani zaharlaydi.'
  ),
  q(
    'Ikkilamchi spirt (propan-2-ol) ni CuO bilan oksidlaganda qaysi modda hosil bo‘ladi?',
    1.3,
    'Atseton (propanon, CH₃COCH₃)',
    ['Propanal', 'Propion kislota', 'Propen'],
    'Ikkilamchi spirtlarning oksidlanish mahsuloti ketonlardir.'
  ),

  // --- Aldegid va ketonlar (6) ---
  q(
    '«Kumush ko‘zgu» reaksiyasi (Tollens reaktivi, [Ag(NH₃)₂]OH) qaysi funksional guruhni aniqlaydi?',
    1.3,
    'Aldegid guruhi (—CHO)',
    ['Keton guruhi (>C=O)', 'Oddiy efir bog‘i (—O—)', 'Amino guruh (—NH₂)'],
    'Aldegidlar kumush(I) ionini metall kumushgacha qaytarib, probirka devorida ko‘zgu hosil qiladi; ketonlar bu reaksiyaga kirishmaydi.'
  ),
  q(
    'Aldegidni Cu(OH)₂ bilan qizdirganda qanday rangli cho‘kma hosil bo‘ladi?',
    1.3,
    'Qizil-g‘isht rangli Cu₂O↓ cho‘kmasi',
    ['Ko‘k Cu(OH)₂↓ cho‘kmasi', 'Qora PbS↓ cho‘kmasi', 'Oq AgCl↓ cho‘kmasi'],
    'R—CHO + 2Cu(OH)₂ → R—COOH + Cu₂O↓ + 2H₂O.'
  ),
  q(
    'Formaldegid (metanal, HCHO) ning taxminan 40% li suvli eritmasi nima deb ataladi?',
    1.3,
    'Formalin',
    ['Sirka essensiyasi', 'Atseton', 'Glyukozid'],
    'Formalin biologik preparatlarni konservalash va dezinfeksiyada ishlatiladi.'
  ),
  q(
    'Propanal (CH₃CH₂CHO) va atseton (CH₃COCH₃) o‘zaro qanday izomerlar hisoblanadi?',
    1.3,
    'Sinflararo izomerlar',
    ['Zanjir izomerlari', 'Geometrik (sis-trans) izomerlar', 'Optik izomerlar'],
    'Ikkalasining ham molekulyar formulasi C₃H₆O, lekin funksional guruhlari (aldegid va keton) har xil.'
  ),
  q(
    'Atsetonga (CH₃COCH₃) Ni katalizatori ishtirokida vodorod (H₂) biriktirilganda qaysi modda hosil bo‘ladi?',
    1.3,
    'Propan-2-ol (izopropil spirt)',
    ['Propan-1-ol', 'Propan', 'Propion kislota'],
    'Ketonlarni qaytarish (gidrogenlash) ikkilamchi spirtlarni beradi.'
  ),
  q(
    'Qaysi birikma ham aldegid, ham karbon kislota xossalarini namoyon etib, kumush ko‘zgu reaksiyasiga kirishadi?',
    2.2,
    'Chumoli kislota (HCOOH)',
    ['Sirka kislota (CH₃COOH)', 'Oksalat kislota', 'Stearin kislota'],
    'HCOOH tuzilishida —CHO (aldegid) fragmenti mavjud: H—C(=O)—OH, shuning uchun u oson oksidlanib CO₂ va H₂O ga aylanadi.'
  ),

  // --- Karbon kislotalar, murakkab efirlar va yog‘lar (7) ---
  q(
    'Karbon kislota va spirtdan kislota katalizatori ishtirokida murakkab efir hosil bo‘lish reaksiyasi nima deb ataladi?',
    1.3,
    'Eterifikatsiya reaksiyasi',
    ['Saponifikatsiya (sovunlanish)', 'Gidrogenlash', 'Polikondensatlanish'],
    'R—COOH + R′—OH ⇌ R—COOR′ + H₂O (qaytar reaksiya).'
  ),
  q(
    'Qaysi kislota to‘yinmagan oliy karbon kislota hisoblanadi?',
    1.3,
    'Olein kislota (C₁₇H₃₃COOH)',
    ['Stearin kislota (C₁₇H₃₅COOH)', 'Palmitin kislota (C₁₅H₃₁COOH)', 'Moy kislota (C₃H₇COOH)'],
    'Olein kislotada bitta C=C qo‘shbog‘i bor; suyuq o‘simlik yog‘lari tarkibida ko‘p uchraydi.'
  ),
  q(
    'Yog‘larning kimyoviy tabiati nimadan iborat?',
    1.3,
    'Glitserin va oliy karbon kislotalarning murakkab efirlari (triglitseridlar)',
    ['Uch atomli spirt va mineral kislotalar tuzlari', 'Glukoza polimerlari', 'Aminokislotalar zanjirlari'],
    'Yog‘lar ishqoriy gidroliz qilinganda (sovunlanishda) glitserin va sovun (oliy kislota natriy/kaliy tuzi) hosil bo‘ladi.'
  ),
  q(
    'Suyuq o‘simlik yog‘larini qattiq margaringa aylantirish jarayoni qaysi reaksiyaga asoslanadi?',
    1.3,
    'Katalitik gidrogenlash (Ni katalizatori, H₂ biriktirish)',
    ['Gidroliz', 'Oksidlanish', 'Degidratlanish'],
    'To‘yinmagan yog‘ kislota qoldiqlaridagi qo‘shbog‘larga H₂ birikib, to‘yingan qattiq yog‘ga aylanadi.'
  ),
  q(
    'Quyidagi kislotalardan qaysi biri eng kuchli kislotali xossaga ega?',
    2.2,
    'Trixlorsirka kislota (CCl₃COOH)',
    ['Sirka kislota (CH₃COOH)', 'Monoxlorsirka kislota (CH₂ClCOOH)', 'Propion kislota (C₂H₅COOH)'],
    'Uchta elektromanfiy xlor atomi (−I effekt) elektron zichlikni o‘ziga tortib, O—H bog‘ini eng kuchli qutblashtiradi.'
  ),
  q(
    'Etilatsetat (CH₃COOC₂H₅) ning NaOH ishtirokidagi qaytarilmas gidrolizi (sovunlanish) mahsulotlari qaysilar?',
    1.3,
    'CH₃COONa va C₂H₅OH',
    ['CH₃COOH va C₂H₅ONa', 'CH₃CH₂OH va HCOONa', 'C₂H₄ va CH₃COOH'],
    'CH₃COOC₂H₅ + NaOH → CH₃COONa + C₂H₅OH.'
  ),
  q(
    'Qattiq sovunning asosiy tarkibiy qismi qaysi modda?',
    1.3,
    'Oliy karbon kislotalarning natriyli tuzlari (masalan, C₁₇H₃₅COONa)',
    ['Oliy karbon kislotalarning kaliyli tuzlari (suyuq sovun)', 'Glitserin va etanol aralashmasi', 'Oliy karbon kislotalarning kalsiyli tuzlari'],
    'Natriyli tuzlar qattiq sovun, kaliyli tuzlar esa suyuq sovun hosil qiladi; Ca²⁺/Mg²⁺ tuzlari suvda erimaydi.'
  ),

  // --- Uglevodlar (7) ---
  q(
    'Glukoza (C₆H₁₂O₆) molekulasida qanday funksional guruhlar mavjud?',
    1.3,
    '1 ta aldegid va 5 ta gidroksil guruhi (aldegidospirt)',
    ['1 ta keton va 4 ta gidroksil guruhi', 'Faqat 6 ta gidroksil guruhi', '1 ta karboksil va 5 ta gidroksil guruhi'],
    'Shu sababli glukoza ham Cu(OH)₂ bilan ko‘k eritma (ko‘p atomli spirt), ham kumush ko‘zgu (aldegid) reaksiyalarini beradi.'
  ),
  q(
    'Glukozaning spirtli bijg‘ish reaksiyasi tenglamasi qaysi?',
    1.3,
    'C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂↑',
    ['C₆H₁₂O₆ → 2CH₃CH(OH)COOH', 'C₆H₁₂O₆ → C₄H₈O₂ + 2CO₂ + 2H₂', 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O'],
    'Xamirturush fermentlari ta’sirida glukoza etanol va karbonat angidridga aylanadi.'
  ),
  q(
    'Saxaroza (C₁₂H₂₂O₁₁) gidrolizga uchraganda qaysi monosaxaridlar hosil bo‘ladi?',
    1.3,
    'α-glukoza va β-fruktoza',
    ['Faqat 2 mol glukoza', 'Glukoza va galaktoza', 'Ikki mol fruktoza'],
    'Saxaroza qaytaruvchi bo‘lmagan disaxariddir; gidroliz mahsulotlari teng miqdorda glukoza va fruktoza.'
  ),
  q(
    'Kraxmalni sifat jihatdan aniqlash uchun qaysi reaktiv ishlatiladi?',
    1.3,
    'Yod (I₂) eritmasi — to‘q ko‘k rang beradi',
    ['Ag₂O ning ammiakli eritmasi', 'FeCl₃ — binafsha rang', 'Bromli suv — oq cho‘kma'],
    'Yod molekulalari kraxmalning amiloza spiraliga kirib, to‘q ko‘k rangli kompleks hosil qiladi.'
  ),
  q(
    'Maltoza (solod qandi) gidrolizlanganda qaysi modda hosil bo‘ladi?',
    1.3,
    'Faqat α-glukoza (2 molekula)',
    ['Glukoza va fruktoza', 'Glukoza va galaktoza', 'Riboza va deoksiriboza'],
    'Maltoza ikkita glukoza qoldig‘idan tuzilgan qaytaruvchi disaxariddir.'
  ),
  q(
    'Kraxmal va selluloza orasidagi eng muhim tuzilish farqi nimadan iborat?',
    2.2,
    'Kraxmal α-glukoza, selluloza esa β-glukoza qoldiqlaridan tuzilgan',
    ['Kraxmal fruktozadan, selluloza glukozadan tuzilgan', 'Selluloza suvda yaxshi eriydi, kraxmal erimaydi', 'Kraxmal monosaxarid, selluloza disaxarid'],
    'β-1,4-glikozid bog‘lari tufayli selluloza chiziqli mustahkam tolalar hosil qiladi va odam organizmida hazm bo‘lmaydi.'
  ),
  q(
    'Qaysi disaxarid «kumush ko‘zgu» reaksiyasiga KIRISHMAYDI?',
    1.3,
    'Saxaroza',
    ['Maltoza', 'Laktoza', 'Glukoza'],
    'Saxarozada ikkala monosaxaridning ham yarimatsetal —OH guruhlari glikozid bog‘ hosil qilishda band bo‘lgani uchun u ochiq aldegid shakliga o‘ta olmaydi.'
  ),

  // --- Aminlar, aminokislotalar va oqsillar (7) ---
  q(
    'Quyidagi moddalardan qaysi birining asosli xossasi eng kuchli (suvli eritmada)?',
    2.2,
    'Dimetilamin ((CH₃)₂NH)',
    ['Ammiak (NH₃)', 'Anilin (C₆H₅NH₂)', 'Metilamin (CH₃NH₂)'],
    'Ikkita metil (+I effekt) elektron zichlikni azotda kuchaytiradi; anilinda esa azot jufti benzol halqasi bilan kon’yugatsiyalanib asoslilikni keskin susaytiradi.'
  ),
  q(
    'Anilinni (C₆H₅NH₂) nitrobenzoldan olish reaksiyasi qaysi olim nomi bilan ataladi?',
    1.3,
    'Zinin reaksiyasi',
    ['Vyurs reaksiyasi', 'Kucherov reaksiyasi', 'Markovnikov reaksiyasi'],
    '1842-yilda N.N. Zinin nitrobenzolni (NH₄)₂S bilan qaytarib anilin olgan.'
  ),
  q(
    'Aminokislotalar (masalan, glitsin NH₂—CH₂—COOH) nima uchun amfoter birikmalar hisoblanadi?',
    1.3,
    'Tarkibida ham asosli (—NH₂), ham kislotali (—COOH) guruhlar borligi uchun',
    ['Suvda mutlaqo erimagani uchun', 'Ikkita —OH guruhiga ega bo‘lgani uchun', 'Polimer tuzilishga ega bo‘lgani uchun'],
    'Aminokislotalar ham kislotalar, ham asoslar bilan tuz hosil qiladi; eritmada bipolyar ion (svitter-ion) shaklida bo‘ladi.'
  ),
  q(
    'Ikki aminokislota qoldig‘ini oqsilda bog‘lab turuvchi peptid bog‘i qaysi atomlar guruhi bilan ifodalanadi?',
    1.3,
    '—CO—NH—',
    ['—CO—O—', '—CH₂—O—CH₂—', '—C≡N'],
    'Bir aminokislotaning —COOH va ikkinchisining —NH₂ guruhi orasidan suv ajralib peptid (amid) bog‘i hosil bo‘ladi.'
  ),
  q(
    'Oqsillarni aniqlash uchun o‘tkaziladigan biuret reaksiyasi qaysi reaktiv bilan va qanday rang beradi?',
    1.3,
    'Ishqoriy muhitda CuSO₄ (Cu(OH)₂) → binafsha (siyohrang) rang',
    ['Konsentrlangan HNO₃ → sariq rang (ksantoprotein)', 'FeCl₃ → qon-qizil rang', 'Yod → ko‘k rang'],
    'Biuret reaksiyasi peptid bog‘lariga (kamida 2 ta) xos; ksantoprotein esa aromatik halqa borligini ko‘rsatadi.'
  ),
  q(
    'Oqsillarning konsentrlangan HNO₃ ta’sirida sariq rangga bo‘yalish reaksiyasi nima deb ataladi?',
    1.3,
    'Ksantoprotein reaksiyasi',
    ['Biuret reaksiyasi', 'Kumush ko‘zgu reaksiyasi', 'Feling reaksiyasi'],
    'Aromatik aminokislotalar (tirozin, fenilalanin, triptofan) nitrobirikmalar hosil qilib sariq rang beradi.'
  ),
  q(
    'Oqsil denaturatsiyasi paytida qaysi tuzilish buzilmaydi?',
    2.2,
    'Birlamchi tuzilish (peptid bog‘lar zanjiri)',
    ['Ikkilamchi tuzilish (α-spiral)', 'Uchlamchi tuzilish (globula)', 'To‘rtlamchi tuzilish'],
    'Denaturatsiyada zaif bog‘lar (vodorod, ion, gidrofob) uziladi, kovalent peptid bog‘lar (birlamchi tuzilish) esa saqlanib qoladi.'
  ),

  // --- Polimerlar (6) ---
  q(
    'Kapron tolasi qaysi reaksiya turi asosida olinadi va qaysi sinfga kiradi?',
    2.2,
    'ε-kaprolaktamning polimerlanishi; poliamid tola',
    ['Etilenning polimerlanishi; poliolefin', 'Tereftal kislota va etilenglikol polikondensatlanishi; poliefir', 'Izoprenning polimerlanishi; elastomer'],
    'Kapron (poliamid) makromolekulasida ko‘plab —CO—NH— amid bog‘lari mavjud.'
  ),
  q(
    'Lavsan (polietilentereftalat, PET) tolasi qaysi monomerlarning polikondensatlanishi natijasida olinadi?',
    2.2,
    'Tereftal kislota va etilenglikol',
    ['Adipin kislota va geksametilendiamin', 'Fenol va formaldegid', 'Etilen va propilen'],
    'Lavsan — poliefir tola bo‘lib, murakkab efir (—CO—O—) bog‘lariga ega.'
  ),
  q(
    'Kauchukni rezina olish uchun oltingugurt (S) bilan qizdirib qayta ishlash jarayoni nima deb ataladi?',
    1.3,
    'Vulkanizatsiya',
    ['Krakking', 'Riforming', 'Gidroliz'],
    'Oltingugurt chiziqli kauchuk zanjirlarini disulfid (—S—S—) ko‘priklar bilan tikib, mustahkam va elastik rezina hosil qiladi.'
  ),
  q(
    'Polimerlanish va polikondensatlanish reaksiyalarining asosiy farqi nimada?',
    1.3,
    'Polikondensatlanishda yuqori molekulyar modda bilan birga qo‘shimcha quyi molekulyar modda (masalan, H₂O) ajraladi',
    ['Polimerlanishda doim suv ajraladi', 'Polikondensatlanish faqat gazlar orasida boradi', 'Polimerlanish faqat noorganik moddalarga xos'],
    'Polimerlanishda monomerlar qo‘shbog‘ uzilishi hisobiga qo‘shimcha mahsulotsiz birikadi.'
  ),
  q(
    'Teflon (ftoroplast-4) ning monomeri qaysi birikma?',
    1.3,
    'Tetraftoretilen (CF₂=CF₂)',
    ['Vinilxlorid (CH₂=CHCl)', 'Stirol (C₆H₅CH=CH₂)', 'Akrilonitril'],
    'Politetraftoretilen (teflon) kimyoviy va issiqlikka o‘ta chidamli polimerdir.'
  ),
  q(
    'Fenol-formaldegid smolasi qaysi reaksiya natijasida hosil bo‘ladi?',
    1.3,
    'Polikondensatlanish',
    ['Zanjirli polimerlanish', 'Krakking', 'Saponifikatsiya'],
    'Fenol va formaldegid orasida H₂O ajralib chiqishi bilan polikondensatlanish kechadi.'
  )
];
