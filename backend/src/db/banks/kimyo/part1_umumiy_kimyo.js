import { q } from './helpers.js';

// 1-qism: Umumiy kimyo (65 ta savol: 36–100)
export const PART1_UMUMIY_KIMYO = [
  // --- Atom tuzilishi, izotoplar, izobarlar, izotonlar (8) ---
  q(
    'Neytral ⁵⁶₂₆Fe atomining yadrosidagi neytronlar soni va elektron qobig‘idagi elektronlar soni qaysi javobda to‘g‘ri ko‘rsatilgan?',
    1.3,
    '30 neytron va 26 elektron',
    ['26 neytron va 30 elektron', '56 neytron va 26 elektron', '30 neytron va 56 elektron'],
    'Tartib raqami Z = 26 (proton = elektron = 26). Neytronlar soni N = A − Z = 56 − 26 = 30.'
  ),
  q(
    'Qaysi zarrachalar jufti o‘zaro izoton hisoblanadi?',
    1.3,
    '¹⁴₆C va ¹⁶₈O',
    ['¹²₆C va ¹⁴₆C', '⁴⁰₁₈Ar va ⁴⁰₂₀Ca', '³⁵₁₇Cl va ³⁷₁₇Cl'],
    'Izotonlarda neytronlar soni teng: ¹⁴₆C da N = 14 − 6 = 8, ¹⁶₈O da N = 16 − 8 = 8.'
  ),
  q(
    '⁴⁰₁₈Ar, ⁴⁰₁₉K va ⁴⁰₂₀Ca atomlari o‘zaro qanday zarrachalar hisoblanadi?',
    1.3,
    'Izobarlar',
    ['Izotoplar', 'Izotonlar', 'Izoelektron zarrachalar'],
    'Uchala atomning massa soni (A = 40) bir xil, protonlar soni esa turlicha, shuning uchun ular izobarlardir.'
  ),
  q(
    'Deyteriy (²₁H) va tritiy (³₁H) atomlari nimasi bilan bir-biridan farq qiladi?',
    1.3,
    'Yadrosidagi neytronlar soni bilan',
    ['Yadrosidagi protonlar soni bilan', 'Elektron qobig‘idagi elektronlar soni bilan', 'Yadro zaryadi bilan'],
    'Ikkalasi ham vodorod izotoplari: Z = 1, e⁻ = 1, lekin deyteriyda 1 ta, tritiyda 2 ta neytron bor.'
  ),
  q(
    '³²₁₆S²⁻ anionidagi proton, neytron va elektronlar sonining yig‘indisi nechaga teng?',
    1.3,
    '50',
    ['48', '46', '52'],
    'p = 16, n = 32 − 16 = 16, e⁻ = 16 + 2 = 18. Yig‘indi: 16 + 16 + 18 = 50.'
  ),
  q(
    'Keltirilgan zarrachalardan qaysi biri Ar atomi bilan izoelektron emas?',
    1.3,
    'Na⁺',
    ['S²⁻', 'Cl⁻', 'K⁺'],
    'Ar da 18 ta elektron bor. S²⁻, Cl⁻ va K⁺ da ham 18 tadan, Na⁺ ionida esa 10 ta elektron mavjud.'
  ),
  q(
    'Tabiiy xlor ikki xil izotopdan iborat: ³⁵Cl (75%) va ³⁷Cl (25%). Xlorning o‘rtacha nisbiy atom massasi nechaga teng?',
    1.3,
    '35,5',
    ['36,0', '35,25', '36,5'],
    'Ar(Cl) = 35·0,75 + 37·0,25 = 26,25 + 9,25 = 35,5.'
  ),
  q(
    'Nima uchun atom umuman olganda elektroneytral zarracha hisoblanadi?',
    1.3,
    'Protonlar va elektronlar soni hamda zaryad miqdori teng bo‘lgani uchun',
    ['Neytronlar zaryadsiz bo‘lgani uchun', 'Elektronlar massasi juda kichik bo‘lgani uchun', 'Yadro atom hajmining kichik qismini egallagani uchun'],
    'Har bir proton (+1) va har bir elektron (−1) qarama-qarshi ishorali teng zaryadga ega.'
  ),

  // --- Elektron konfiguratsiya va kvant sonlari (8) ---
  q(
    'Xrom (Cr, Z = 24) atomining asosiy holatdagi tashqi va tashqidan oldingi qavat elektron konfiguratsiyasini ko‘rsating.',
    2.2,
    '...3d⁵ 4s¹',
    ['...3d⁴ 4s²', '...3d⁶ 4s⁰', '...3d³ 4s² 4p¹'],
    'Yarim to‘lgan 3d⁵ qobig‘i energetik jihatdan barqaror bo‘lgani uchun 4s orbitalidan 1 ta elektron 3d ga o‘tadi (elektron sakrashi).'
  ),
  q(
    'Mis (Cu, Z = 29) atomining asosiy holatdagi toq elektronlari soni nechaga teng?',
    1.3,
    '1',
    ['2', '3', '0'],
    'Cu konfiguratsiyasi [Ar] 3d¹⁰ 4s¹. Barcha 3d orbitallar juftlashgan, faqat 4s¹ da 1 ta toq elektron bor.'
  ),
  q(
    'Kvant sonlari to‘plamidan qaysi biri atomdagi elektron uchun ruxsat etilmagan?',
    2.2,
    'n = 3, l = 3, mₗ = 0, mₛ = +1/2',
    ['n = 3, l = 2, mₗ = −2, mₛ = −1/2', 'n = 2, l = 1, mₗ = +1, mₛ = +1/2', 'n = 4, l = 0, mₗ = 0, mₛ = −1/2'],
    'Orbital kvant soni l har doim 0 ≤ l ≤ n − 1 shartini qanoatlantirishi kerak; n = 3 da l = 3 bo‘la olmaydi.'
  ),
  q(
    'Temir (Fe³⁺) ionining elektron konfiguratsiyasi qaysi qatorda to‘g‘ri berilgan?',
    2.2,
    '[Ar] 3d⁵',
    ['[Ar] 3d³ 4s²', '[Ar] 3d⁶', '[Ar] 3d⁴ 4s¹'],
    'Fe: [Ar] 3d⁶ 4s². Ionlashishda avval 4s dan 2 ta, so‘ng 3d dan 1 ta elektron ketadi → [Ar] 3d⁵.'
  ),
  q(
    'Azot (N, Z = 7) atomining 2p pog‘onachasidagi uchta elektronning qaysi qoidaga ko‘ra alohida orbitallarga bir xil spin bilan joylashishi tushuntiriladi?',
    1.3,
    'Gund qoidasi',
    ['Pauli prinsipi', 'Klechkovskiy qoidasi', 'Avogadro qonuni'],
    'Gund qoidasiga ko‘ra, bir pog‘onacha doirasida elektronlar avval iloji boricha maksimal toq spin bilan bo‘sh orbitallarni egallaydi.'
  ),
  q(
    'Bosh kvant soni n = 4 bo‘lgan energetik pog‘onada ko‘pi bilan nechta elektron joylashishi mumkin?',
    1.3,
    '32',
    ['18', '16', '8'],
    'Maksimal elektronlar soni N = 2n² = 2·4² = 32 ta.'
  ),
  q(
    'Klechkovskiy qoidasiga ko‘ra, quyidagi pog‘onachalardan qaysi biri eng avval elektronlar bilan to‘ldiriladi?',
    1.3,
    '4s',
    ['3d', '4p', '5s'],
    'n + l qiymatlari: 4s (4+0=4), 3d (3+2=5), 4p (4+1=5), 5s (5+0=5). Eng kichik n + l qiymati 4s ga tegishli.'
  ),
  q(
    'Fosfor (P, Z = 15) atomining qo‘zg‘algan holatdagi maksimal toq elektronlari soni nechta?',
    1.3,
    '5',
    ['3', '4', '6'],
    'Asosiy holatda 3s² 3p³ (3 ta toq elektron). 3s dan 1 ta elektron bo‘sh 3d orbitalga o‘tsa, 3s¹ 3p³ 3d¹ — 5 ta toq elektron hosil bo‘ladi.'
  ),

  // --- Davriy qonun va elementlar xossalari (7) ---
  q(
    'Davriy jadvalning bir davrida chapdan o‘ngga qarab elementlarning qaysi xossasi ortadi?',
    1.3,
    'Elektromanfiyligi va metallmaslik xossasi',
    ['Atom radiusi va metallik xossasi', 'Qaytaruvchilik xossasi', 'Hosil qilgan oksidlarining asosli xossasi'],
    'Davrda yadro zaryadi ortishi bilan tashqi elektronlar yadroga kuchliroq tortiladi, radius kichrayadi va elektromanfiylik ortadi.'
  ),
  q(
    'Quyidagi elementlardan qaysi birining elektromanfiyligi eng yuqori?',
    1.3,
    'Ftor (F)',
    ['Kislorod (O)', 'Xlor (Cl)', 'Azot (N)'],
    'Poling shkalasi bo‘yicha ftor eng elektromanfiy elementdir (χ = 3,98).'
  ),
  q(
    'IA guruh elementlari (Li → Na → K → Rb → Cs) qatorida yuqoridan pastga tushgan sari qaysi xossa pasayadi?',
    1.3,
    'Birinchi ionlanish energiyasi',
    ['Atom radiusi', 'Metallik xossasi', 'Qaytaruvchilik qobiliyati'],
    'Guruhda pastga tushgan sari elektron qavatlar soni ortib, tashqi elektron yadrodan uzoqlashadi va uni uzib olish osonlashadi.'
  ),
  q(
    'Qaysi oksid amfoter xossaga ega?',
    1.3,
    'Al₂O₃',
    ['Na₂O', 'SO₃', 'CaO'],
    'Al₂O₃ ham kislotalar, ham ishqorlar bilan reaksiyaga kirishadigan amfoter oksiddir.'
  ),
  q(
    'Qaysi elementning yuqori oksidining umumiy formulasi E₂O₅ ga mos keladi?',
    1.3,
    'Fosfor (P)',
    ['Oltingugurt (S)', 'Kremniy (Si)', 'Xlor (Cl)'],
    'Fosfor VA guruh elementi bo‘lgani uchun yuqori oksidlanish darajasi +5, yuqori oksidi P₂O₅.'
  ),
  q(
    'Quyidagi ionlardan qaysi birining radiusi eng kichik?',
    2.2,
    'Al³⁺',
    ['Na⁺', 'Mg²⁺', 'F⁻'],
    'Barchasi 10 elektronli izoelektron zarrachalar; yadro zaryadi eng katta bo‘lgan Al³⁺ (+13) elektron qobig‘ini eng kuchli tortadi.'
  ),
  q(
    'Davriy jadvalning uchinchi davrida joylashgan qaysi elementning vodorodli birikmasi suvda eng kuchli kislota hosil qiladi?',
    1.3,
    'Xlor (HCl)',
    ['Oltingugurt (H₂S)', 'Fosfor (PH₃)', 'Kremniy (SiH₄)'],
    'Davrda chapdan o‘ngga vodorodli birikmalarning kislotali xossasi kuchayadi: SiH₄ < PH₃ < H₂S < HCl.'
  ),

  // --- Kimyoviy bog‘lanish (8) ---
  q(
    'Qaysi moddada ham kovalent qutbli, ham ion bog‘lanish mavjud?',
    1.3,
    'NH₄Cl',
    ['NaCl', 'CH₄', 'H₂O'],
    'Ammoniy xloridda NH₄⁺ va Cl⁻ orasida ion bog‘lanish, NH₄⁺ kationi ichida esa N—H kovalent bog‘lanishlar bor.'
  ),
  q(
    'Ammoniy kationi (NH₄⁺) hosil bo‘lishida to‘rtinchi N—H bog‘i qanday mexanizm asosida vujudga keladi?',
    1.3,
    'Donor-akseptor mexanizmi',
    ['Ion bog‘lanish mexanizmi', 'Metall bog‘lanish mexanizmi', 'Vodorod bog‘lanish mexanizmi'],
    'Azotning bo‘linmagan elektron jufti (donor) vodorod kationining bo‘sh orbitaliga (akseptor) beriladi.'
  ),
  q(
    'Qaysi moddalar orasida molekulalararo vodorod bog‘lanish kuchli namoyon bo‘ladi?',
    1.3,
    'H₂O, NH₃ va HF',
    ['CH₄, SiH₄ va GeH₄', 'HCl, HBr va HI', 'CO₂, CS₂ va N₂'],
    'Vodorod bog‘lanishi H atomi yuqori elektromanfiy kichik atomlar (F, O, N) bilan bog‘langanda yuzaga keladi.'
  ),
  q(
    'N₂ (azot) molekulasida nechta σ (sigma) va nechta π (pi) bog‘ mavjud?',
    1.3,
    '1 ta σ va 2 ta π bog‘',
    ['3 ta σ va 0 ta π bog‘', '2 ta σ va 1 ta π bog‘', '1 ta σ va 1 ta π bog‘'],
    'Azot molekulasida uchkarrali bog‘ (N≡N) mavjud: bittasi σ va ikkitasi π bog‘dir.'
  ),
  q(
    'Qaysi moddada kovalent qutbsiz bog‘lanish mavjud?',
    1.3,
    'Cl₂',
    ['HCl', 'KCl', 'CaCl₂'],
    'Bir xil elektromanfiylikka ega atomlar (Cl—Cl) orasida umumiy elektron juft siljimaydi — kovalent qutbsiz bog‘.'
  ),
  q(
    'Qaysi kristall panjaraga ega moddalar odatda yuqori suyuqlanish haroratiga, yuqori qattiqlikka ega bo‘ladi va suvda erimaydi?',
    1.3,
    'Atom kristall panjarali (olmos, SiO₂)',
    ['Molekulyar kristall panjarali (yod, CO₂)', 'Ion kristall panjarali (NaCl)', 'Metall kristall panjarali (Na, K)'],
    'Atom kristall panjara tugunlaridagi atomlar mustahkam kovalent bog‘lar bilan ulangan bo‘lib, buzish qiyin.'
  ),
  q(
    'Metallarning yuqori elektr va issiqlik o‘tkazuvchanligi qanday bog‘lanish tabiati bilan izohlanadi?',
    1.3,
    'Delokallashgan (erkin) elektronlar ishtirokidagi metall bog‘lanish bilan',
    ['Vodorod bog‘lanishi bilan', 'Van-der-Vaals kuchlari bilan', 'Qutbsiz kovalent bog‘lanish bilan'],
    'Metall kationlari orasida erkin harakatlanuvchi elektron gaz zaryad va issiqlikni oson o‘tkazadi.'
  ),
  q(
    'Quyidagi birikmalardan qaysi birida bog‘lanishning ionlik darajasi eng yuqori?',
    1.3,
    'KF',
    ['LiF', 'NaCl', 'MgO'],
    'K (χ ≈ 0,82) va F (χ ≈ 3,98) orasidagi elektromanfiylik farqi (Δχ ≈ 3,16) berilganlar ichida eng kattadir.'
  ),

  // --- Gibridlanish va molekula geometriyasi (6) ---
  q(
    'Metan (CH₄) molekulasida uglerod atomining gibridlanish turi va bog‘ burchagini aniqlang.',
    1.3,
    'sp³, 109°28′',
    ['sp², 120°', 'sp, 180°', 'sp³, 104,5°'],
    'CH₄ da 4 ta birkarrali σ bog‘ bo‘lib, tetraedrik geometriya (sp³, 109°28′) hosil qiladi.'
  ),
  q(
    'CO₂ molekulasida uglerod atomining gibridlanish turi va molekula shakli qanday?',
    1.3,
    'sp, chiziqli (180°)',
    ['sp², uchburchak tekis (120°)', 'sp³, burchakli (104,5°)', 'sp², burchakli'],
    'O=C=O molekulasida uglerod 2 ta σ bog‘ hosil qiladi va uning bo‘linmagan jufti yo‘q → sp, chiziqli.'
  ),
  q(
    'BF₃ molekulasidagi bor atomining gibridlanish turi va fazoviy tuzilishini ko‘rsating.',
    1.3,
    'sp², tekis uchburchak (120°)',
    ['sp³, trigonal piramida', 'sp, chiziqli', 'sp³, tetraedr'],
    'Bor atomida 3 ta σ bog‘ mavjud, bo‘linmagan elektron jufti yo‘q → sp² gibridlanish va 120° burchak.'
  ),
  q(
    'H₂O molekulasida kislorod atomining gibridlanishi va H—O—H bog‘ burchagi qanday?',
    2.2,
    'sp³, taxminan 104,5°',
    ['sp, 180°', 'sp², 120°', 'sp³, 109°28′'],
    'Kislorodda 2 ta bog‘lovchi va 2 ta bo‘linmagan elektron jufti (sp³) bor; juftlarning itarishi burchakni 104,5° gacha kichraytiradi.'
  ),
  q(
    'Ammiak (NH₃) molekulasining fazoviy tuzilishi qanday?',
    1.3,
    'Trigonal (uchburchakli) piramida',
    ['Tekis uchburchak', 'Tetraedr', 'Chiziqli'],
    'NH₃ da azot sp³ holatda, lekin 1 ta bo‘linmagan elektron jufti tufayli molekula piramida shaklida (burchak ≈ 107°).'
  ),
  q(
    'C₂H₂ (atsetilen) molekulasidagi uglerod atomlarining gibridlanish turi qaysi?',
    1.3,
    'sp',
    ['sp²', 'sp³', 'sp³d'],
    'H—C≡C—H da har bir uglerod 2 ta σ va 2 ta π bog‘ hosil qiladi, shuning uchun sp gibridlanishda.'
  ),

  // --- Oksidlanish darajasi va OQR (6) ---
  q(
    'K₂Cr₂O₇ birikmasida xrom atomining oksidlanish darajasi nechaga teng?',
    1.3,
    '+6',
    ['+3', '+7', '+4'],
    '2(+1) + 2x + 7(−2) = 0 ⇒ 2x = 12 ⇒ x = +6.'
  ),
  q(
    'KMnO₄ da marganes va H₂O₂ da kislorodning oksidlanish darajalarini ketma-ket ko‘rsating.',
    1.3,
    '+7 va −1',
    ['+7 va −2', '+6 va −1', '+5 va −2'],
    'KMnO₄ da Mn = +7; peroksid H₂O₂ da esa kislorodning oksidlanish darajasi −1 ga teng.'
  ),
  q(
    'NH₄NO₃ molekulasidagi azot atomlarining oksidlanish darajalari qanday?',
    2.2,
    '−3 va +5',
    ['+1 va +1', '−3 va +3', '0 va +5'],
    'NH₄⁺ kationida azot −3, NO₃⁻ anionida esa +5 oksidlanish darajasiga ega.'
  ),
  q(
    'Quyidagi reaksiyalardan qaysi biri oksidlanish-qaytarilish reaksiyasi (OQR) hisoblanadi?',
    1.3,
    '2KClO₃ → 2KCl + 3O₂',
    ['CaCO₃ → CaO + CO₂', 'NaOH + HCl → NaCl + H₂O', 'AgNO₃ + NaCl → AgCl↓ + NaNO₃'],
    'Bu reaksiyada Cl (+5 → −1) va O (−2 → 0) ning oksidlanish darajalari o‘zgaradi.'
  ),
  q(
    'Quyidagi zarrachalardan qaysi biri faqat oksidlovchi xossaga ega bo‘lishi mumkin?',
    1.3,
    'MnO₄⁻',
    ['SO₂', 'H₂O₂', 'NO'],
    'MnO₄⁻ da marganes eng yuqori (+7) oksidlanish darajasida, shuning uchun faqat elektron qabul qiladi (oksidlovchi).'
  ),
  q(
    'Fe²⁺ → Fe³⁺ jarayoni qanday jarayon hisoblanadi?',
    1.3,
    'Oksidlanish (1 ta elektron yo‘qotish)',
    ['Qaytarilish (1 ta elektron qabul qilish)', 'Gidroliz', 'Dissotsiatsiya'],
    'Oksidlanish darajasining +2 dan +3 ga ortishi elektron berish — oksidlanish jarayonidir.'
  ),

  // --- Kimyoviy kinetika va kataliz (5) ---
  q(
    'Kimyoviy reaksiya tezligiga katalizatorning ta’siri nimadan iborat?',
    1.3,
    'Reaksiyaning aktivlanish energiyasini kamaytiradi',
    ['Reaksiyaning issiqlik effektini (ΔH) o‘zgartiradi', 'Kimyoviy muvozanatni o‘ngga siljitadi', 'Mahsulotning maksimal nazariy unumini oshiradi'],
    'Katalizator reaksiyani pastroq aktivlanish energiyali muqobil yo‘lga buradi, lekin ΔH va muvozanatni o‘zgartirmaydi.'
  ),
  q(
    'Vant-Goff qoidasiga ko‘ra harorat koeffitsienti γ = 3 bo‘lsa, harorat 20 °C ga oshirilganda reaksiya tezligi necha marta ortadi?',
    1.3,
    '9 marta',
    ['6 marta', '3 marta', '27 marta'],
    'v₂/v₁ = γ^(ΔT/10) = 3^(20/10) = 3² = 9 marta.'
  ),
  q(
    '2A(g) + B(g) → C(g) oddiy reaksiyada A moddaning konsentratsiyasi 2 marta oshirilsa, reaksiya tezligi necha marta ortadi?',
    1.3,
    '4 marta',
    ['2 marta', '8 marta', '6 marta'],
    'v = k[A]²[B]. [A] ni 2 marta oshirish tezlikni 2² = 4 marta oshiradi.'
  ),
  q(
    'Qattiq modda va gaz o‘rtasidagi geterogen reaksiya tezligini oshirish uchun nima qilish samarali?',
    1.3,
    'Qattiq moddani maydalab, uning sirt yuzasini oshirish',
    ['Gaz bosimini kamaytirish', 'Haroratni pasaytirish', 'Reaksiya idishi hajmini kattalashtirish'],
    'Geterogen reaksiyalar fazalar chegarasida boradi; maydalash tutashish sirtini kengaytirib tezlikni oshiradi.'
  ),
  q(
    'Aktivlanish energiyasi (Eₐ) haqidagi qaysi fikr to‘g‘ri?',
    1.3,
    'Boshlang‘ich moddalarning aktiv to‘qnashuv uchun zarur minimal ortiqcha energiyasidir',
    ['Reaksiya davomida har doim ajralib chiqadigan issiqlik miqdori', 'Katalizator ishtirokida ortadigan kattalik', 'Faqat endotermik reaksiyalarga xos tushuncha'],
    'Eₐ qancha kichik bo‘lsa, reaksiya shuncha tez kechadi.'
  ),

  // --- Kimyoviy muvozanat va Le Shatelye prinsipi (5) ---
  q(
    'N₂(g) + 3H₂(g) ⇌ 2NH₃(g), ΔH < 0 reaksiyasida bosim oshirilsa, muvozanat qayerga siljiydi?',
    1.3,
    'O‘ngga (ammiak hosil bo‘lish tomonga)',
    ['Chapga (boshlang‘ich moddalar tomonga)', 'Muvozanat siljimaydi', 'Avval chapga, keyin o‘ngga'],
    'Chapda 4 mol gaz, o‘ngda 2 mol gaz bor. Bosim ortganda muvozanat gaz mollar soni kamayadigan (o‘ng) tomonga siljiydi.'
  ),
  q(
    'H₂(g) + I₂(g) ⇌ 2HI(g) sistemasida bosimni oshirish kimyoviy muvozanatga qanday ta’sir qiladi?',
    1.3,
    'Muvozanatni siljitmaydi',
    ['O‘ngga siljitadi', 'Chapga siljitadi', 'Katalizator kabi tezlatadi'],
    'Chapda (1+1=2 mol) va o‘ngda (2 mol) gaz mollar soni teng bo‘lgani uchun bosim o‘zgarishi muvozanatga ta’sir etmaydi.'
  ),
  q(
    'CaCO₃(q) ⇌ CaO(q) + CO₂(g), ΔH > 0 muvozanatini o‘ngga siljitish uchun qaysi sharoitlar qulay?',
    2.2,
    'Haroratni oshirish va bosimni kamaytirish',
    ['Haroratni pasaytirish va bosimni oshirish', 'Haroratni ham, bosimni ham oshirish', 'Katalizator qo‘shish va bosimni oshirish'],
    'Reaksiya endotermik (ΔH > 0) va gaz mollar soni ortadi (0 → 1), shuning uchun yuqori T va past P muvozanatni o‘ngga siljitadi.'
  ),
  q(
    'Ekzotermik qaytar reaksiyada (ΔH < 0) harorat ko‘tarilganda muvozanat va muvozanat konstantasi (K) qanday o‘zgaradi?',
    2.2,
    'Muvozanat chapga siljiydi va K kamayadi',
    ['Muvozanat o‘ngga siljiydi va K ortadi', 'Muvozanat chapga siljiydi, K o‘zgarmaydi', 'Muvozanat o‘zgarmaydi, K ortadi'],
    'Le Shatelye prinsipiga ko‘ra, isitish endotermik (teskari) reaksiyani kuchaytiradi va ekzotermik reaksiya uchun K qiymati kamayadi.'
  ),
  q(
    'Muvozanat holatidagi 2SO₂(g) + O₂(g) ⇌ 2SO₃(g) sistemasiga kislorod qo‘shilsa, nima sodir bo‘ladi?',
    1.3,
    'Muvozanat o‘ngga siljiydi, SO₃ miqdori ortadi',
    ['Muvozanat chapga siljiydi, SO₂ ortadi', 'Muvozanat o‘zgarmaydi', 'SO₂ ham, SO₃ ham kamayadi'],
    'Reagentlardan biri (O₂) konsentratsiyasining ortishi muvozanatni mahsulot (SO₃) hosil bo‘lish tomonga siljitadi.'
  ),

  // --- Eritmalar va elektrolitik dissotsiatsiya (4) ---
  q(
    'Quyidagi moddalarning qaysi biri suvda eriganda kuchli elektrolit sifatida deyarli to‘liq dissotsiatsiyalanadi?',
    1.3,
    'HNO₃',
    ['CH₃COOH', 'H₂CO₃', 'NH₄OH'],
    'Nitrat kislota (HNO₃) kuchli kislota bo‘lib, suvli eritmada to‘liq H⁺ va NO₃⁻ ionlariga ajraladi.'
  ),
  q(
    '1 mol Al₂(SO₄)₃ tuzining suvda to‘liq dissotsiatsiyalanishidan jami necha mol ion hosil bo‘ladi?',
    1.3,
    '5 mol',
    ['3 mol', '4 mol', '2 mol'],
    'Al₂(SO₄)₃ → 2Al³⁺ + 3SO₄²⁻. Jami: 2 + 3 = 5 mol ion.'
  ),
  q(
    'Kuchsiz elektrolitning dissotsiatsiyalanish darajasi (α) eritma suyultirilganda qanday o‘zgaradi?',
    1.3,
    'Ortadi',
    ['Kamayadi', 'O‘zgarmaydi', 'Nolga teng bo‘ladi'],
    'Ostvald suyultirish qonuniga ko‘ra, konsentratsiya kamayganda (suyultirishda) kuchsiz elektrolitning α qiymati ortadi.'
  ),
  q(
    'Qaysi juftlik suvli eritmada qisqa ionli tenglama H⁺ + OH⁻ → H₂O bilan ifodalanadi?',
    1.3,
    'Kuchli kislota va ishqor (masalan, HCl + NaOH)',
    ['Kuchsiz kislota va ishqor (CH₃COOH + NaOH)', 'Kuchli kislota va erimaydigan asos (HCl + Cu(OH)₂)', 'Ikki tuz almashinish reaksiyasi'],
    'H⁺ + OH⁻ → H₂O qisqa ionli tenglamasi kuchli kislota va ishqorning eriydigan tuz hosil qiluvchi neytrallanish reaksiyasiga xos.'
  ),

  // --- pH va tuzlar gidrolizi (4) ---
  q(
    '25 °C da neytral suvli eritmaning pH qiymati va [H⁺] konsentratsiyasi qanday?',
    1.3,
    'pH = 7, [H⁺] = 10⁻⁷ mol/l',
    ['pH = 0, [H⁺] = 1 mol/l', 'pH = 7, [H⁺] = 10⁻¹⁴ mol/l', 'pH = 14, [H⁺] = 10⁻⁷ mol/l'],
    '25 °C da Kw = [H⁺][OH⁻] = 10⁻¹⁴. Neytral muhitda [H⁺] = [OH⁻] = 10⁻⁷ mol/l, demak pH = 7.'
  ),
  q(
    'Na₂CO₃ tuzining suvli eritmasi qanday muhitga ega va nima sababdan?',
    1.3,
    'Ishqoriy (pH > 7), chunki anion bo‘yicha gidrolizlanadi',
    ['Kislotali (pH < 7), chunki kation bo‘yicha gidrolizlanadi', 'Neytral (pH = 7), chunki gidrolizlanmaydi', 'Kislotali (pH < 7), chunki kuchli asos tuzi'],
    'Na₂CO₃ kuchli asos (NaOH) va kuchsiz kislota (H₂CO₃) tuzi: CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻.'
  ),
  q(
    'Qaysi tuzning suvli eritmasida lakmus qizil rangga kiradi (pH < 7)?',
    1.3,
    'FeCl₃',
    ['K₂SO₄', 'CH₃COONa', 'NaCl'],
    'FeCl₃ kuchsiz asos (Fe(OH)₃) va kuchli kislota (HCl) tuzi bo‘lib, kation bo‘yicha gidrolizlanib kislotali muhit beradi.'
  ),
  q(
    'Qaysi tuz suvli eritmada to‘liq (qaytmas) gidrolizga uchraydi?',
    2.2,
    'Al₂S₃',
    ['Na₂S', 'AlCl₃', 'K₂CO₃'],
    'Kuchsiz asos (Al(OH)₃) va kuchsiz kislota (H₂S) tuzi suvda to‘liq parchalanadi: Al₂S₃ + 6H₂O → 2Al(OH)₃↓ + 3H₂S↑.'
  ),

  // --- Elektroliz qoidalari (4) ---
  q(
    'NaCl ning konsentrlangan suvli eritmasini inert elektrodlar bilan elektroliz qilinganda katod va anodda nima ajraladi?',
    2.2,
    'Katodda H₂, anodda Cl₂',
    ['Katodda Na, anodda Cl₂', 'Katodda H₂, anodda O₂', 'Katodda Na, anodda O₂'],
    'Faol metall kationi (Na⁺) o‘rniga katodda suvdan H₂ ajraladi; anodda esa Cl⁻ ionlari Cl₂ ga oksidlanadi (eritmada NaOH qoladi).'
  ),
  q(
    'CuSO₄ suvli eritmasini inert elektrodlar yordamida elektroliz qilganda anodda qaysi modda ajraladi?',
    1.3,
    'Kislorod (O₂)',
    ['Oltingugurt dioksidi (SO₂)', 'Vodorod (H₂)', 'Mis (Cu)'],
    'SO₄²⁻ kislorodli kislota qoldig‘i bo‘lgani uchun anodda suv oksidlanib O₂ ajraladi, katodda esa Cu cho‘kadi.'
  ),
  q(
    'K₂SO₄ suvli eritmasini elektroliz qilganda amalda qaysi modda parchalanadi?',
    1.3,
    'Faqat suv (katodda H₂, anodda O₂)',
    ['Kaliy sulfat (katodda K, anodda SO₂)', 'Faqat anodda kislorod ajraladi', 'Katodda K, anodda O₂'],
    'K⁺ faol metall, SO₄²⁻ kislorodli anion bo‘lgani uchun ikkala elektrodda ham suv reaksiyaga kirishadi.'
  ),
  q(
    'Suyuqlantirilgan NaCl ni elektroliz qilish jarayonida katodda qaysi yarim reaksiya kechadi?',
    1.3,
    'Na⁺ + e⁻ → Na',
    ['2H₂O + 2e⁻ → H₂ + 2OH⁻', '2Cl⁻ − 2e⁻ → Cl₂', 'Na − e⁻ → Na⁺'],
    'Suyuqlanmada suv yo‘q; katodda qaytarilish sodir bo‘lib, Na⁺ ionlari metall natriyga aylanadi.'
  )
];
