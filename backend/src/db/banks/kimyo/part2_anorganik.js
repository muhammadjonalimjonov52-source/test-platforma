import { q } from './helpers.js';

// 2-qism: Anorganik kimyo (65 ta savol: 101–165)
export const PART2_ANORGANIK = [
  // --- Oksidlar, asoslar, kislotalar, tuzlar (10) ---
  q(
    'Quyidagi oksidlardan qaysi biri tuz hosil qilmaydigan (indifferent) oksidlar guruhiga kiradi?',
    1.3,
    'N₂O, NO va CO',
    ['NO₂, SO₂ va CO₂', 'P₂O₅, SiO₂ va SO₃', 'ZnO, Al₂O₃ va BeO'],
    'N₂O, NO, CO va SiO suv, kislota va asoslar bilan tuz hosil qilmaydigan oksidlardir.'
  ),
  q(
    'Qaysi oksid suv bilan to‘g‘ridan-to‘g‘ri reaksiyaga kirishmaydi?',
    1.3,
    'SiO₂',
    ['SO₃', 'P₂O₅', 'CaO'],
    'Kremniy(IV) oksid (qum) atom kristall panjarali bo‘lib, suvda erimaydi va u bilan reaksiyaga kirishmaydi.'
  ),
  q(
    'Nordon tuzni ko‘rsating.',
    1.3,
    'NaHCO₃',
    ['CaOHCl', 'KAl(SO₄)₂', 'Na₂CO₃'],
    'NaHCO₃ (ichimlik sodasi) kislota qoldig‘ida metallga almashtirilishi mumkin bo‘lgan vodorod atomini saqlaydi.'
  ),
  q(
    'Asosli tuz qaysi qatorda keltirilgan?',
    1.3,
    '(CuOH)₂CO₃',
    ['KHSO₄', 'Na₂SO₄', 'K₃[Fe(CN)₆]'],
    'Malaxit — (CuOH)₂CO₃ tarkibida gidrokso (OH⁻) guruhi bo‘lgan asosli tuzdir.'
  ),
  q(
    'Qaysi gidroksid ham kislotalar, ham ishqorlarning suvli eritmalari bilan reaksiyaga kirishadi?',
    1.3,
    'Zn(OH)₂',
    ['Mg(OH)₂', 'Fe(OH)₂', 'Cu(OH)₂'],
    'Zn(OH)₂ amfoter gidroksid bo‘lib, ishqorlarda [Zn(OH)₄]²⁻ kompleks ion hosil qilib eriydi.'
  ),
  q(
    'Qaysi kislota bir asosli, kislorodsiz va kuchsiz kislota hisoblanadi?',
    1.3,
    'HF',
    ['HCl', 'H₂S', 'HNO₂'],
    'HF kuchsiz bir asosli kislorodsiz kislota (vodorod bog‘lanish va mustahkam H—F bog‘i tufayli). HCl kuchli, H₂S ikki asosli, HNO₂ kislorodli.'
  ),
  q(
    'Kalsiy oksid (so‘ndirilmagan ohak) va karbonat angidrid o‘zaro ta’sirlashganda qaysi modda hosil bo‘ladi?',
    1.3,
    'CaCO₃',
    ['Ca(HCO₃)₂', 'CaC₂', 'Ca(OH)₂'],
    'Asosli oksid + kislotali oksid → tuz: CaO + CO₂ → CaCO₃.'
  ),
  q(
    'Quyidagi qaysi modda qizdirilganda tarkibiy oksidlarga parchalanmaydi?',
    1.3,
    'NaOH',
    ['Cu(OH)₂', 'CaCO₃', 'Fe(OH)₃'],
    'Ishqoriy metallarning gidroksidlari (LiOH dan tashqari) termik barqaror bo‘lib, qizdirilganda parchalanmasdan suyuqlanadi.'
  ),
  q(
    'Fe₂O₃ qaysi kislota oksidining gidratlangan shakliga emas, balki qaysi asosga mos keladi?',
    1.3,
    'Fe(OH)₃',
    ['Fe(OH)₂', 'H₂FeO₄', 'Fe₃O₄'],
    'Fe₂O₃ da temir +3 oksidlanish darajasida, unga mos asos — Fe(OH)₃.'
  ),
  q(
    'Kaliy ortofosfat (K₃PO₄) bilan qaysi modda reaksiyaga kirishib oq yoki sariq cho‘kma hosil qiladi?',
    1.3,
    'AgNO₃ (sariq Ag₃PO₄↓)',
    ['NaCl', 'K₂SO₄', 'NaNO₃'],
    '3Ag⁺ + PO₄³⁻ → Ag₃PO₄↓ (sariq rangli cho‘kma).'
  ),

  // --- Galogenlar (6) ---
  q(
    'Galogenlar (F₂ → Cl₂ → Br₂ → I₂) qatorida yuqoridan pastga tushgan sari qaysi xossa kuchayadi?',
    1.3,
    'Qaytaruvchilik xossasi va qaynash harorati',
    ['Oksidlovchilik xossasi', 'Elektromanfiyligi', 'Suv bilan reaksiyaga kirishish faolligi'],
    'Molekulyar massa ortishi bilan London dispersion kuchlari kuchayib, qaynash harorati ortadi; oksidlovchilik esa kamayadi.'
  ),
  q(
    'Xona haroratida qaysi galogen qizg‘ish-qo‘ng‘ir rangli suyuqlik holatida bo‘ladi?',
    1.3,
    'Brom (Br₂)',
    ['Xlor (Cl₂)', 'Yod (I₂)', 'Ftor (F₂)'],
    'Oddiy sharoitda F₂ va Cl₂ — gaz, Br₂ — suyuqlik, I₂ — qattiq kristall modda.'
  ),
  q(
    'Qaysi galogen suv bilan reaksiyaga kirishib, HF va O₂ (kislorod) ajratib chiqaradi?',
    2.2,
    'Ftor (F₂)',
    ['Xlor (Cl₂)', 'Brom (Br₂)', 'Yod (I₂)'],
    'Ftor eng kuchli oksidlovchi bo‘lib, suvni oksidlaydi: 2F₂ + 2H₂O → 4HF + O₂↑.'
  ),
  q(
    'Cl₂ ni sovuq NaOH eritmasidan o‘tkazganda qaysi mahsulotlar hosil bo‘ladi?',
    2.2,
    'NaCl, NaClO va H₂O',
    ['NaCl, NaClO₃ va H₂O', 'Faqat NaCl va O₂', 'NaClO₄ va H₂'],
    'Sovuq ishqorda disproporsiyalanish: Cl₂ + 2NaOH → NaCl + NaClO + H₂O (issiq eritmada NaClO₃ hosil bo‘ladi).'
  ),
  q(
    'Quyidagi galogenlardan qaysi biri KBr eritmasidan bromni siqib chiqara oladi?',
    1.3,
    'Cl₂',
    ['I₂', 'NaCl', 'H₂'],
    'Faolroq galogen kamroq faol galogenni uning tuzi eritmasidan siqib chiqaradi: Cl₂ + 2KBr → 2KCl + Br₂.'
  ),
  q(
    'Shishani (SiO₂) eritish xossasiga ega bo‘lgan kislota qaysi?',
    1.3,
    'Plavik kislota (HF)',
    ['Xlorid kislota (HCl)', 'Bromid kislota (HBr)', 'Yodid kislota (HI)'],
    'SiO₂ + 4HF → SiF₄↑ + 2H₂O, shu sababli HF plastik yoki parafin idishlarda saqlanadi.'
  ),

  // --- Oltingugurt va birikmalari (6) ---
  q(
    'H₂SO₄ ni sanoatda kontakt usuli bilan ishlab chiqarishda SO₂ ni SO₃ ga oksidlash uchun qaysi katalizator ishlatiladi?',
    1.3,
    'V₂O₅ (vanadiy(V) oksid)',
    ['Fe (temir)', 'MnO₂', 'Ni'],
    '2SO₂ + O₂ ⇌ 2SO₃ reaksiyasi V₂O₅ katalizatori ishtirokida ~450 °C da amalga oshiriladi.'
  ),
  q(
    'SO₃ ni suvda bevosita emas, balki konsentrlangan H₂SO₄ da eritib oleum olinishining sababi nima?',
    2.2,
    'Suv bilan reaksiyada kuchli issiqlik ajralib, sulfat kislota tumani hosil bo‘lgani uchun',
    ['SO₃ suvda umuman erimagani uchun', 'SO₃ suvda H₂SO₃ hosil qilgani uchun', 'Oleum arzonroq bo‘lgani uchun'],
    'SO₃ + H₂O reaksiyasi juda ekzotermik bo‘lib, kondensatsiyalanishi qiyin bo‘lgan kislota tumanini hosil qiladi.'
  ),
  q(
    'Konsentrlangan H₂SO₄ sovuq holatda qaysi metallarni passivlashtiradi?',
    1.3,
    'Fe, Al va Cr',
    ['Cu, Ag va Hg', 'Zn, Mg va Ca', 'Na, K va Li'],
    'Sovuq konsentrlangan H₂SO₄ va HNO₃ Fe, Al, Cr yuzasida zich himoya oksid pardasini hosil qilib passivlashtiradi.'
  ),
  q(
    'Mis (Cu) bilan konsentrlangan H₂SO₄ qizdirilganda qaysi gaz ajralib chiqadi?',
    1.3,
    'SO₂',
    ['H₂', 'H₂S', 'O₂'],
    'Cu + 2H₂SO₄(kons.) → CuSO₄ + SO₂↑ + 2H₂O.'
  ),
  q(
    'H₂S (vodorod sulfid) uchun qaysi xossa xos?',
    1.3,
    'Palag‘da tuxum hidli zaharli gaz, kuchli qaytaruvchi',
    ['Hidsiz, og‘ir gaz, kuchli oksidlovchi', 'Shirin hidli suyuqlik, suvda erimaydi', 'Qo‘ng‘ir rangli gaz, kuchsiz asos'],
    'H₂S da oltingugurt eng quyi (−2) oksidlanish darajasida, shuning uchun u kuchli qaytaruvchidir.'
  ),
  q(
    'Oltingugurtning odatdagi haroratdagi eng barqaror allotropik shakli qaysi?',
    1.3,
    'Rombik oltingugurt (S₈)',
    ['Plastik oltingugurt', 'Monoklin oltingugurt', 'Amorf atomar oltingugurt'],
    'Xona haroratida S₈ halqalaridan tuzilgan sariq rombik oltingugurt eng barqaror shakldir.'
  ),

  // --- Azot va fosfor (7) ---
  q(
    'Ammiakni sanoatda (Gaber-Bosh usuli) sintez qilishda qaysi katalizator qo‘llaniladi?',
    1.3,
    'G‘ovak temir (Fe)',
    ['Platina (Pt)', 'Vanadiy(V) oksid (V₂O₅)', 'Alyuminiy oksid (Al₂O₃)'],
    'N₂ + 3H₂ ⇌ 2NH₃ jarayoni yuqori bosim, ~450–500 °C va Fe katalizatori (Al₂O₃, K₂O promotorlari bilan) ishtirokida boradi.'
  ),
  q(
    'Ammiakning katalizator (Pt) ishtirokida kislorod bilan oksidlanish mahsulotlari qaysilar?',
    1.3,
    'NO va H₂O',
    ['N₂ va H₂O', 'NO₂ va H₂O', 'N₂O va H₂'],
    '4NH₃ + 5O₂ → 4NO + 6H₂O (katalizatorsiz yonganda esa N₂ + H₂O hosil bo‘ladi).'
  ),
  q(
    'Konsentrlangan nitrat kislota (HNO₃) mis (Cu) bilan reaksiyaga kirishganda qaysi rangli gaz ajraladi?',
    1.3,
    'Qo‘ng‘ir rangli NO₂ gazi',
    ['Rangsiz NO gazi', 'Hidsiz N₂ gazi', 'Rangsiz H₂ gazi'],
    'Cu + 4HNO₃(kons.) → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O. Suyultirilgan HNO₃ da NO ajraladi.'
  ),
  q(
    'Azot molekulasining (N₂) oddiy sharoitda juda inert bo‘lishining sababi nima?',
    1.3,
    'N≡N uchkarrali bog‘ning energiyasi juda yuqori bo‘lgani uchun',
    ['Azot atomining radiusi juda katta bo‘lgani uchun', 'Azot nodir gazlar guruhiga kirgani uchun', 'N₂ molekulasining massasi kichik bo‘lgani uchun'],
    'N≡N bog‘ energiyasi ~945 kJ/mol bo‘lib, uni uzish uchun yuqori harorat yoki elektr razryadi talab etiladi.'
  ),
  q(
    'Oq fosfor va qizil fosfor o‘rtasidagi to‘g‘ri farqni ko‘rsating.',
    1.3,
    'Oq fosfor zaharli, qorong‘ida shu’lalanadi va suv ostida saqlanadi; qizil fosfor ancha barqaror',
    ['Qizil fosfor oq fosfordan ancha zaharli va tez yonuvchan', 'Oq fosfor polimer tuzilishga ega, qizil fosfor P₄ molekulalaridan tuzilgan', 'Ikkalasi ham suvda yaxshi eriydi'],
    'Oq fosfor (P₄) molekulyar panjarali, CS₂ da eriydi va havoda o‘z-o‘zidan alangalanadi; qizil fosfor polimer tuzilishli.'
  ),
  q(
    'P₂O₅ (fosfor(V) oksid) ning sovuq suv bilan reaksiyasi natijasida qaysi kislota hosil bo‘ladi?',
    2.2,
    'Metafosfat kislota (HPO₃)',
    ['Ortofosfat kislota (H₃PO₄)', 'Fosfit kislota (H₃PO₃)', 'Gipofosfit kislota (H₃PO₂)'],
    'P₂O₅ + H₂O(sovuq) → 2HPO₃. Issiq suv bilan esa H₃PO₄ hosil bo‘ladi.'
  ),
  q(
    'Superfosfat o‘g‘itining asosiy tarkibiy qismi qaysi modda?',
    1.3,
    'Ca(H₂PO₄)₂',
    ['Ca₃(PO₄)₂', 'CaHPO₄', 'K₃PO₄'],
    'Oddiy superfosfat Ca(H₂PO₄)₂ va CaSO₄ aralashmasidan iborat: Ca₃(PO₄)₂ + 2H₂SO₄ → Ca(H₂PO₄)₂ + 2CaSO₄.'
  ),

  // --- Uglerod va kremniy (6) ---
  q(
    'Is gazi (CO) ning inson organizmi uchun o‘ta zaharliligining sababi nima?',
    1.3,
    'Gemoglobin bilan kislorodga qaraganda ancha mustahkam karboksigemoglobin hosil qiladi',
    ['O‘pkada sulfat kislotaga aylanadi', 'Qon tarkibidagi kalsiy ionlarini cho‘ktiradi', 'Markaziy asab tizimida ammiak hosil qiladi'],
    'CO gemoglobindagi Fe²⁺ ga O₂ dan ~200–300 marta kuchliroq bog‘lanib, kislorod tashilishini to‘xtatadi.'
  ),
  q(
    'Olmos va grafitning fizik xossalari keskin farq qilishining asosiy sababi qaysi?',
    1.3,
    'Uglerod atomlarining gibridlanish turi va kristall panjara tuzilishi turlicha',
    ['Har xil izotoplardan tashkil topgani', 'Turli kimyoviy elementlardan iboratligi', 'Olmos ion, grafit molekulyar panjarali ekani'],
    'Olmosda sp³ (tetraedrik qattiq karkas), grafitda sp² (sirpanuvchi qatlamli tuzilish, erkin π-elektronlar).'
  ),
  q(
    'Qaysi tuz «ichimlik sodasi» deb ataladi?',
    1.3,
    'NaHCO₃',
    ['Na₂CO₃', 'Na₂CO₃·10H₂O', 'K₂CO₃'],
    'NaHCO₃ — ichimlik sodasi; Na₂CO₃ — kalsinatsiyalangan soda; K₂CO₃ — potash.'
  ),
  q(
    'CO₂ ni ohakli suv (Ca(OH)₂) dan ko‘p miqdorda o‘tkazilganda avval hosil bo‘lgan cho‘kma nima sababdan erib ketadi?',
    2.2,
    'Erimaydigan CaCO₃ suvda eriydigan Ca(HCO₃)₂ ga aylanadi',
    ['CaCO₃ dan CaO va CO₂ hosil bo‘ladi', 'Ca(OH)₂ kuchli kislotaga aylanadi', 'CaCO₃ suv bilan reaksiyaga kirishib CaC₂ beradi'],
    'CaCO₃ + CO₂ + H₂O → Ca(HCO₃)₂ (gidrokarbonat suvda yaxshi eriydi).'
  ),
  q(
    'Oddiy deraza shishasini ishlab chiqarish uchun asosiy xomashyo aralashmasini ko‘rsating.',
    1.3,
    'Na₂CO₃, CaCO₃ va SiO₂',
    ['NaCl, CaO va C', 'K₂SO₄, Al₂O₃ va SiO₂', 'NaOH, MgCO₃ va CaSO₄'],
    'Oddiy shishaning tarkibi taxminan Na₂O·CaO·6SiO₂ formulasi bilan ifodalanadi.'
  ),
  q(
    'Kremniy (Si) ni SiO₂ dan texnikada olish reaksiyasi qaysi?',
    1.3,
    'SiO₂ + 2C → Si + 2CO',
    ['SiO₂ + 2H₂O → Si(OH)₄', 'SiO₂ + NaOH → Na₂SiO₃', 'SiO₂ + CO₂ → SiCO₃'],
    'Elektr pechlarda qumni koks (uglerod) bilan qaytarish orqali texnik kremniy olinadi.'
  ),

  // --- Ishqoriy va ishqoriy-yer metallari (6) ---
  q(
    'Nima sababdan natriy (Na) va kaliy (K) metallari kerosin ostida saqlanadi?',
    1.3,
    'Havodagi kislorod va suv bug‘lari bilan juda tez reaksiyaga kirishgani uchun',
    ['Kerosin ularni eritib suyuq holda ushlab turgani uchun', 'Ular yorug‘likda portlagani uchun', 'Ular azot bilan oson yongani uchun'],
    'Ishqoriy metallar eng faol qaytaruvchilardir; havoda oksidlanadi va suv bilan portlash darajasida reaksiyaga kirishadi.'
  ),
  q(
    'Alanga rangiga ko‘ra natriy (Na) va kaliy (K) tuzlarini qanday farqlash mumkin?',
    1.3,
    'Na — sariq, K — binafsha',
    ['Na — yashil, K — qizil', 'Na — binafsha, K — sariq', 'Na — ko‘k, K — to‘q qizil'],
    'Alanga sinamasida: Na⁺ — yorqin sariq, K⁺ — binafsha (och siyohrang), Ca²⁺ — g‘isht-qizil, Cu²⁺ — yashil.'
  ),
  q(
    'Suvning vaqtinchalik (karbonatli) qattiqligini qaysi ionlar va tuzlar keltirib chiqaradi?',
    1.3,
    'Ca(HCO₃)₂ va Mg(HCO₃)₂',
    ['CaSO₄ va MgCl₂', 'NaHCO₃ va KHCO₃', 'CaCl₂ va Na₂SO₄'],
    'Vaqtinchalik qattiqlik qaynatish orqali yo‘qotiladi: Ca(HCO₃)₂ → CaCO₃↓ + CO₂↑ + H₂O.'
  ),
  q(
    'Natriy (Na) ning havoda yonishi natijasida asosan qaysi modda hosil bo‘ladi?',
    1.3,
    'Natriy peroksid (Na₂O₂)',
    ['Natriy oksid (Na₂O)', 'Natriy superoksid (NaO₂)', 'Natriy gidroksid (NaOH)'],
    '2Na + O₂ → Na₂O₂ (litiy Li₂O, kaliy esa KO₂ hosil qiladi).'
  ),
  q(
    'Magnium (Mg) havoda yonganda nafaqat MgO, balki yana qaysi modda hosil bo‘ladi?',
    1.3,
    'Mg₃N₂ (magniy nitrid)',
    ['MgCO₃', 'Mg(OH)₂', 'MgH₂'],
    'Yuqori haroratda magniy havodagi azot bilan ham reaksiyaga kirishadi: 3Mg + N₂ → Mg₃N₂.'
  ),
  q(
    'Gipsning kimyoviy formulasi qaysi?',
    1.3,
    'CaSO₄·2H₂O',
    ['CaCO₃', 'CaSO₄·0,5H₂O', 'MgSO₄·7H₂O'],
    'Tabiiy gips — CaSO₄·2H₂O; qizdirilib olingan alebastr — CaSO₄·0,5H₂O.'
  ),

  // --- Al, Zn, Fe, Cu, Cr, Mn (10) ---
  q(
    'Alyuminiyni sanoatda olishda Al₂O₃ qaysi moddada eritilib elektroliz qilinadi?',
    1.3,
    'Suyuqlantirilgan kriolit (Na₃AlF₆)',
    ['Suv', 'Konsentrlangan H₂SO₄', 'Suyuqlantirilgan NaCl'],
    'Al₂O₃ ning suyuqlanish harorati juda yuqori (~2050 °C); kriolit aralashmasi haroratni ~950 °C gacha tushiradi.'
  ),
  q(
    'Alyuminiy termos (termit) aralashmasi qaysi moddalardan iborat?',
    1.3,
    'Alyuminiy kukuni va temir kuyindisi (Fe₃O₄ yoki Fe₂O₃)',
    ['Alyuminiy va oltingugurt', 'Alyuminiy va kalsiy karbonat', 'Alyuminiy va magniy oksid'],
    'Alyuminotermiya reaksiyasida (8Al + 3Fe₃O₄ → 4Al₂O₃ + 9Fe) juda katta issiqlik ajraladi.'
  ),
  q(
    'Temir (Fe) xlor (Cl₂) bilan qizdirilganda qaysi tuz hosil bo‘ladi?',
    1.3,
    'FeCl₃',
    ['FeCl₂', 'FeCl₂ va FeCl₃ teng miqdorda', 'Reaksiya bormaydi'],
    'Cl₂ kuchli oksidlovchi bo‘lib, temirni +3 darajagacha oksidlaydi: 2Fe + 3Cl₂ → 2FeCl₃. (HCl bilan esa FeCl₂).'
  ),
  q(
    'Temirning qaysi oksidi magnit xossaga ega va «temir kuyindisi» deb ataladi?',
    1.3,
    'Fe₃O₄ (FeO·Fe₂O₃)',
    ['FeO', 'Fe₂O₃', 'Fe(OH)₃'],
    'Fe₃O₄ aralash oksid bo‘lib, tarkibida bir vaqtning o‘zida Fe(+2) va Fe(+3) ionlari mavjud.'
  ),
  q(
    'Mis (Cu) qaysi kislota bilan reaksiyaga kirishmaydi?',
    1.3,
    'Suyultirilgan HCl va suyultirilgan H₂SO₄',
    ['Konsentrlangan HNO₃', 'Suyultirilgan HNO₃', 'Issiq konsentrlangan H₂SO₄'],
    'Metallarning elektrokimyoviy kuchlanish qatorida mis vodoroddan keyin turadi, shuning uchun oksidlovchi bo‘lmagan kislotalardan H₂ ni siqib chiqara olmaydi.'
  ),
  q(
    'Rux (Zn) NaOH ning suvli eritmasi bilan reaksiyaga kirishganda qaysi gaz ajraladi?',
    1.3,
    'Vodorod (H₂)',
    ['Kislorod (O₂)', 'Suv bug‘i', 'Gaz ajralmaydi'],
    'Zn + 2NaOH + 2H₂O → Na₂[Zn(OH)₄] + H₂↑.'
  ),
  q(
    'Kaliy permanganat (KMnO₄) ning kislotali muhitda (H₂SO₄ ishtirokida) qaytarilish mahsuloti qaysi?',
    2.2,
    'Rangsiz Mn²⁺ (MnSO₄)',
    ['Qo‘ng‘ir MnO₂ cho‘kmasi', 'Yashil MnO₄²⁻ (K₂MnO₄)', 'Metall Mn'],
    'Kislotali muhitda Mn(+7) → Mn(+2) (rangsiz); neytral muhitda MnO₂↓ (qo‘ng‘ir); kuchli ishqoriy muhitda MnO₄²⁻ (yashil).'
  ),
  q(
    'Xromning qaysi oksidi kislotali xossaga ega bo‘lib, suvda xromat va dixromat kislotalarini beradi?',
    1.3,
    'CrO₃',
    ['CrO', 'Cr₂O₃', 'Cr(OH)₃'],
    'CrO — asosli, Cr₂O₃ — amfoter, CrO₃ — kuchli oksidlovchi kislotali oksid (qizil kristall).'
  ),
  q(
    'Dixromat (Cr₂O₇²⁻, to‘q sariq) eritmasiga ishqor (OH⁻) qo‘shilganda eritma rangi qanday o‘zgaradi?',
    2.2,
    'Sariq rangga (CrO₄²⁻ xromatga aylanadi)',
    ['Yashil rangga (Cr³⁺ ga aylanadi)', 'Ko‘k rangga', 'Rangsiz bo‘ladi'],
    'Cr₂O₇²⁻ + 2OH⁻ ⇌ 2CrO₄²⁻ + H₂O (kislota qo‘shilsa, aksincha sariqdan to‘q sariqqa o‘tadi).'
  ),
  q(
    'Al(OH)₃ cho‘kmasiga ortiqcha NaOH eritmasi qo‘shilganda qanday o‘zgarish kuzatiladi?',
    1.3,
    'Oq cho‘kma erib, shaffof Na[Al(OH)₄] eritmasi hosil bo‘ladi',
    ['Cho‘kma ko‘k rangga kiradi', 'Gaz ajralib, cho‘kma qorayadi', 'Hech qanday o‘zgarish bo‘lmaydi'],
    'Alyuminiy gidroksid amfoter bo‘lgani uchun ortiqcha ishqorda kompleks tuz hosil qilib eriydi.'
  ),

  // --- Sifat reaksiyalari va cho‘kma ranglari (7) ---
  q(
    'Eritmada SO₄²⁻ ionini aniqlash uchun qaysi reaktiv ishlatiladi va qanday cho‘kma hosil bo‘ladi?',
    1.3,
    'BaCl₂ → kislotalarda erimaydigan oq BaSO₄↓ cho‘kmasi',
    ['AgNO₃ → sariq cho‘kma', 'NaOH → ko‘k cho‘kma', 'KSCN → qon-qizil eritma'],
    'Ba²⁺ + SO₄²⁻ → BaSO₄↓ (oq, HNO₃ va HCl da erimaydi).'
  ),
  q(
    'Fe³⁺ ioniga KSCN (kaliy rodanid) qo‘shilganda qanday belgi kuzatiladi?',
    1.3,
    'Qon-qizil rangli eritma hosil bo‘ladi',
    ['To‘q ko‘k cho‘kma hosil bo‘ladi', 'Yashil cho‘kma tushadi', 'Oq cho‘kma erib ketadi'],
    'Fe³⁺ + 3SCN⁻ ⇌ Fe(SCN)₃ — qon-qizil rangli kompleks birikma (Fe³⁺ sifat reaksiyasi).'
  ),
  q(
    'Cu²⁺ ionlari bor eritmaga oz miqdorda NaOH qo‘shilsa, qanday rangli cho‘kma hosil bo‘ladi?',
    1.3,
    'Havorang (ko‘k) Cu(OH)₂↓ cho‘kmasi',
    ['Qo‘ng‘ir Fe(OH)₃↓ cho‘kmasi', 'Oq Zn(OH)₂↓ cho‘kmasi', 'Sariq AgI↓ cho‘kmasi'],
    'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓ (ko‘k/havorang ivishgan cho‘kma).'
  ),
  q(
    'AgNO₃ eritmasini Cl⁻, Br⁻ va I⁻ ionlari bilan alohida ta’sirlashtirganda cho‘kma ranglari mos ravishda qanday bo‘ladi?',
    2.2,
    'Oq (AgCl), och sariq (AgBr), sariq (AgI)',
    ['Sariq, oq, qora', 'Ko‘k, yashil, sariq', 'Oq, qizil, ko‘k'],
    'Ag⁺ galogenidlari rangi Cl → Br → I qatorida oqdan to‘qroq sariqqa qarab o‘zgaradi.'
  ),
  q(
    'Pb(NO₃)₂ eritmasi bilan H₂S gazi reaksiyaga kirishganda qanday rangli cho‘kma hosil bo‘ladi?',
    1.3,
    'Qora rangli PbS↓ cho‘kmasi',
    ['Oq PbS↓ cho‘kmasi', 'Sariq PbS↓ cho‘kmasi', 'Qizil PbS↓ cho‘kmasi'],
    'Pb²⁺ + S²⁻ → PbS↓ (qora cho‘kma, H₂S ni aniqlashda ham ishlatiladi).'
  ),
  q(
    'Ammoniy ionini (NH₄⁺) sifat jihatdan aniqlash uchun qanday reaksiya o‘tkaziladi?',
    1.3,
    'Ishqor qo‘shib qizdirilganda o‘tkir hidli NH₃ gazi ajraladi va nam qizil lakmusni ko‘kartiradi',
    ['BaCl₂ qo‘shib oq cho‘kma olinadi', 'Kislota qo‘shib CO₂ gazi ajratiladi', 'KSCN qo‘shib qizil rang olinadi'],
    'NH₄⁺ + OH⁻ → NH₃↑ + H₂O.'
  ),
  q(
    'Fe(OH)₂ yangi olinganida qanday rangda bo‘lib, havoda qanday o‘zgaradi?',
    1.3,
    'Oqish-yashil cho‘kma havoda oksidlanib qo‘ng‘ir Fe(OH)₃ ga aylanadi',
    ['Ko‘k cho‘kma qora rangga o‘tadi', 'Sariq cho‘kma rangsiz bo‘ladi', 'Qo‘ng‘ir cho‘kma oq rangga aylanadi'],
    '4Fe(OH)₂ + O₂ + 2H₂O → 4Fe(OH)₃↓ (qo‘ng‘ir).'
  ),

  // --- Laboratoriya olish usullari va gazlarni yig‘ish/quritish (7) ---
  q(
    'Laboratoriyada vodorod (H₂) gazini olishning eng keng tarqalgan usuli qaysi?',
    1.3,
    'Rux (Zn) ga suyultirilgan HCl yoki H₂SO₄ ta’sir ettirish',
    ['Mis (Cu) ga suyultirilgan HCl ta’sir ettirish', 'Kalsiy karbonatga HCl ta’sir ettirish', 'KMnO₄ ni qizdirish'],
    'Zn + 2HCl → ZnCl₂ + H₂↑ (Kipp apparati).'
  ),
  q(
    'Havodan yengil bo‘lgan ammiak (NH₃) gazini qaysi usul bilan yig‘ish va qaysi modda bilan quritish to‘g‘ri?',
    2.2,
    'To‘nkarilgan probirkada havoni siqib chiqarish; CaO (so‘ndirilmagan ohak) bilan quritish',
    ['Tik turgan probirkada; konsentrlangan H₂SO₄ bilan quritish', 'Suv ustida yig‘ish; P₂O₅ bilan quritish', 'Suv ostida yig‘ish; HCl bilan quritish'],
    'NH₃ asosli gaz bo‘lgani uchun kislotali quritgichlar (H₂SO₄, P₂O₅) bilan reaksiyaga kirishadi; suvda juda yaxshi eriydi.'
  ),
  q(
    'Laboratoriyada kislorod (O₂) gazini olish uchun quyidagi qaysi reaksiyalardan foydalanilmaydi?',
    1.3,
    'CaCO₃ ning termik parchalanishi',
    ['KMnO₄ ning qizdirib parchalanishi', 'H₂O₂ ning MnO₂ ishtirokida parchalanishi', 'KClO₃ ning MnO₂ ishtirokida qizdirilishi'],
    'CaCO₃ → CaO + CO₂↑ (kislorod emas, karbonat angidrid ajraladi).'
  ),
  q(
    'CO₂ (karbonat angidrid) gazini laboratoriyada olish uchun odatda qaysi juftlik ishlatiladi?',
    1.3,
    'Marmar (CaCO₃) va suyultirilgan HCl',
    ['Marmar va konsentrlangan H₂SO₄', 'NaCl va H₂SO₄', 'Cu va HNO₃'],
    'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑. (H₂SO₄ bilan erimaydigan CaSO₄ qoplami reaksiyani to‘xtatadi).'
  ),
  q(
    'Konsentrlangan H₂SO₄ kislota qaysi gazni quritish uchun ISHLATILMAYDI?',
    1.3,
    'H₂S va NH₃',
    ['O₂ va N₂', 'CO₂ va SO₂', 'HCl va Cl₂'],
    'H₂S (qaytaruvchi) va NH₃ (asos) konsentrlangan H₂SO₄ bilan kimyoviy reaksiyaga kirishadi.'
  ),
  q(
    'Konsentrlangan sulfat kislotani suv bilan suyultirishning to‘g‘ri xavfsizlik qoidasi qaysi?',
    1.3,
    'Kislotani suvga oz-ozdan, uzluksiz aralashtirgan holda quyish',
    ['Suvni konsentrlangan kislotaga tez quyish', 'Ikkalasini qizdirib keyin birlashtirish', 'Quyish tartibining ahamiyati yo‘q'],
    'Suvni kislotaga quyish kuchli issiqlik ajralib, qaynagan kislotaning sachrashiga olib keladi.'
  ),
  q(
    'Xlor (Cl₂) gazini laboratoriyada olishda MnO₂ ga qaysi kislota qo‘shib qizdiriladi?',
    1.3,
    'Konsentrlangan HCl',
    ['Suyultirilgan HNO₃', 'H₃PO₄', 'CH₃COOH'],
    'MnO₂ + 4HCl(kons.) → MnCl₂ + Cl₂↑ + 2H₂O.'
  )
];
