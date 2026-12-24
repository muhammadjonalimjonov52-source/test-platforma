import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase, getDb, runInTransaction } from './database.js';
import { MATEMATIKA_EXTRA_265 } from './banks/matematika/index.js';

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
  title: 'Matematika — Milliy Sertifikat (300 talik baza)',
  description:
    'Matematika fanidan to‘liq 300 talik test bazasi: 1–35-savollar (rasmiy Milliy sertifikat PDF) hamda 36–300-savollar (sonlar, algebra, tenglama/tengsizliklar, funksiyalar, trigonometriya, analiz, geometriya, vektorlar va ehtimollik). Testdan oldin 20 / 25 / 30 / Barchasi rejimini tanlab random yechish mumkin. Yopiq yozma testlar (36–45) alohida «Yopiq testlar» bo‘limida joylashtirilgan.',
  category: 'Matematika',
  time_limit_minutes: 180,
  pass_percentage: 60,
  is_published: 1,
  source_type: 'pdf'
};

const VARIANTLI_QUESTIONS = [
  // 1
  {
    question_text: '1. a va b natural sonlar uchun a · b = 30 bo‘lsa, a + 2b − 1 ifodaning eng kichik qiymatini toping.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: '30 ning natural juftliklari: (1,30)→60; (2,15)→31; (3,10)→22; (5,6)→16; (6,5)→15; (10,3)→15; (15,2)→18; (30,1)→31. Eng kichik qiymat: 15.',
    options: opts(['16', '15', '12', '31'], 'B')
  },
  // 2
  {
    question_text: '2. Hisoblang: 7,2(1) − 4,4(2) + 31/90',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '7,2(1) = 7 + 19/90; 4,4(2) = 4 + 38/90. Ayirma + 31/90 = 3 + (19 − 38 + 31)/90 = 3 + 12/90 = 3,1(3).',
    options: opts(['3,1(3)', '3,1(2)', '2,1(3)', '2,1(2)'], 'A')
  },
  // 3
  {
    question_text: '3. Do‘kon 3 kunda jami 175 kg kartoshka sotdi. Agar ikkinchi kun uchinchi kunga nisbatan 1,5 marta ko‘p, birinchi kun esa ikkinchi kunga nisbatan 2,4 marta kam kartoshka sotgan bo‘lsa, do‘kon birinchi kun necha kilogramm kartoshka sotgan?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '3-kun = x, 2-kun = 1,5x, 1-kun = 1,5x/2,4 = 0,625x. Jami: 3,125x = 175 → x = 56 kg. 1-kun: 0,625 · 56 = 35 kg.',
    options: opts(['35', '44', '56', '27'], 'A')
  },
  // 4
  {
    question_text: '4. Xonaga eni hamda bo‘yi 2,4 m va 4 m bo‘lgan gilam to‘shalgan. Agar xonaning eni hamda bo‘yi 4 m va 6 m bo‘lsa, xona yuzining necha foizini gilam egallagan?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Gilam yuzi = 2,4 · 4 = 9,6 m²; xona yuzi = 4 · 6 = 24 m². Ulush: (9,6 / 24) · 100% = 40%.',
    options: opts(['55', '40', '60', '45'], 'B')
  },
  // 5
  {
    question_text: '5. Ifodaning qiymatini toping: (√(4 − √7) + √(4 + √7))²',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: '(4 − √7) + (4 + √7) + 2√(16 − 7) = 8 + 2√9 = 8 + 6 = 14.',
    options: opts(['7', '14', '11', '22'], 'B')
  },
  // 6
  {
    question_text: '6. Quyidagi sonlarni o‘sish tartibida joylashtiring: a = 6, b = 4√2, c = 2√10',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'a² = 36, b² = 32, c² = 40. Demak b < a < c.',
    options: opts(['a < b < c', 'c < b < a', 'b < a < c', 'c < a < b'], 'C')
  },
  // 7
  {
    question_text: '7. Soddalashtiring: (√7 + 1 − √3) · (√7 + √3 − 1)',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '[√7 − (√3 − 1)][√7 + (√3 − 1)] = 7 − (√3 − 1)² = 7 − (4 − 2√3) = 3 + 2√3.',
    options: opts(['5 + 2√3', '3 − 2√3', '5 − 2√3', '3 + 2√3'], 'D')
  },
  // 8
  {
    question_text: '8. Agar {aₙ} arifmetik progressiyada a₁₀ + a₁₂ = 25 va a₂₀ + a₂₂ = 45 bo‘lsa, a₁₁ + a₂₁ ni toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'a₁₀ + a₁₂ = 2a₁₁ = 25 → a₁₁ = 12,5; a₂₀ + a₂₂ = 2a₂₁ = 45 → a₂₁ = 22,5. Yig‘indi: 35.',
    options: opts(['25', '35', '30', '20'], 'B')
  },
  // 9
  {
    question_text: '9. Agar {bₙ} geometrik progressiyada b₃ = 18 va S₃ = 26 bo‘lsa, b₁ ni toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'b₁ + b₁q + b₁q² = 26 va b₁q² = 18 → b₁(1 + q) = 8 → q²/(1+q) = 9/4 → 4q² − 9q − 9 = 0 → q = 3 (b₁ = 2) yoki q = −3/4 (b₁ = 32).',
    options: opts(['8 yoki 16', '6 yoki 36', '2 yoki 32', '4 yoki 64'], 'C')
  },
  // 10
  {
    question_text: '10. Agar x − y = 5 bo‘lsa, 6x + 5 − 6y ning qiymatini toping.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: '6(x − y) + 5 = 6 · 5 + 5 = 35.',
    options: opts(['35', '25', '30', '40'], 'A')
  },
  // 11
  {
    question_text: '11. Agar n = −3, m = −2 va k = 3 bo‘lsa, (4n²/m)² · (k/(m²n²)) : (k³/(mn)³) · (mk²/n³) ning qiymatini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '(16n⁴/m²) · (k/(m²n²)) · (m³n³/k³) · (mk²/n³) = 16n² = 16 · (−3)² = 144.',
    options: opts(['288', '48', '−48', '144'], 'D')
  },
  // 12
  {
    question_text: '12. Soddalashtiring: (cos 3α + cos α) / (sin 3α − sin α)',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'Surat: 2cos 2α · cos α; maxraj: 2cos 2α · sin α. Nisbat: cos α / sin α = ctg α.',
    options: opts(['tg α', 'ctg α', '2 ctg α', '2 tg α'], 'B')
  },
  // 13
  {
    question_text: '13. 2 · (sin⁴(π/8) + cos⁴(3π/8) + sin⁴(5π/8) + cos⁴(7π/8)) ni hisoblang.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'cos(3π/8) = sin(π/8), sin(5π/8) = cos(π/8), cos(7π/8) = −cos(π/8). Yig‘indi: 2 · 2(sin⁴(π/8) + cos⁴(π/8)) = 4(1 − ½sin²(π/4)) = 4(1 − ¼) = 3.',
    options: opts(['3,5', '2', '3', '1'], 'C')
  },
  // 14
  {
    question_text: '14. 3^(3x) − 2 · 3^(2x) + 9 · 3^(x−2) = 0 tenglamaning barcha haqiqiy ildizlari yig‘indisini (agar u bitta bo‘lsa, shu haqiqiy ildizni) toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 't = 3^x > 0 desak: t³ − 2t² + t = 0 → t(t − 1)² = 0 → t = 1 → 3^x = 1 → x = 0.',
    options: opts(['−1', '0,5', '0', '1'], 'C')
  },
  // 15
  {
    question_text: '15. log₇(3x + 5) + log₇²(2x + 5) = 0 tenglama nechta haqiqiy ildizga ega?',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Aniqlanish sohasi: x > −5/3. x = −1,5 da 3x+5=0,5 (manfiy log) va 2x+5=2 (musbat log²); monotonlik bo‘yicha yagona ildiz x ∈ (−5/3; −4/3) mavjud (1 ta).',
    options: opts(['3', '1', '0', '2'], 'B')
  },
  // 16
  {
    question_text: '16. 2x² − 5x − 3 = 0 tenglamaning ildizlari x₁ va x₂ bo‘lsa, 1/x₁ + 1/x₂ ni hisoblang.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'Viyet teoremasiga ko‘ra: x₁ + x₂ = 5/2, x₁x₂ = −3/2. 1/x₁ + 1/x₂ = (x₁+x₂)/(x₁x₂) = −5/3.',
    options: opts(['−3/5', '−5/3', '5/3', '3/5'], 'B')
  },
  // 17
  {
    question_text: '17. x²/3 + 48/x² = 10·(x/3 − 4/x) tenglamaning haqiqiy ildizlari yig‘indisini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 't = x/3 − 4/x desak: t² = x²/9 − 8/3 + 16/x² → x²/3 + 48/x² = 3t² + 8. 3t² − 10t + 8 = 0 → t = 4/3 (ildizlar yig‘indisi 4) va t = 2 (ildizlar yig‘indisi 6). Jami: 10.',
    options: opts(['10', '6', '−1', '4'], 'A')
  },
  // 18
  {
    question_text: '18. √(x + 18) < 2 − x tengsizlikni yeching.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'x ≥ −18, 2 − x > 0 (x < 2) va x + 18 < 4 − 4x + x² → x² − 5x − 14 > 0 → (x − 7)(x + 2) > 0 → x < −2. Kesishma: [−18; −2).',
    options: opts(['(−18; −1)', '[−18; −2)', '(−18; 2)', '[−18; +∞)'], 'B')
  },
  // 19
  {
    question_text: '19. (5x + 3) / (x² + x − 2) > 1 tengsizlikning barcha butun yechimlari yig‘indisini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '(−x² + 4x + 5) / ((x + 2)(x − 1)) > 0 → (x − 5)(x + 1) / ((x + 2)(x − 1)) < 0 → x ∈ (−2; −1) ∪ (1; 5). Butun yechimlar: 2, 3, 4. Yig‘indi: 9.',
    options: opts(['9', '10', '15', '14'], 'A')
  },
  // 20
  {
    question_text: '20. Quyidagi funksiyalardan qaysi biri toq funksiya?',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'f(−x) = sin(−x) · (1 + (−x)²) = −sin x · (1 + x²) = −f(x). Demak C — toq funksiya.',
    options: opts(['y = x⁴ + ctg x', 'y = x² / (1 + lg x)', 'y = sin x · (1 + x²)', 'y = √x + x⁴'], 'C')
  },
  // 21
  {
    question_text: '21. Agar f(x) = x² − 1 va g(x) = 3 − 2x bo‘lsa, f(g(x)) ni toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'f(g(x)) = (3 − 2x)² − 1 = 9 − 12x + 4x² − 1 = 4x² − 12x + 8.',
    options: opts(['4x² − 12x + 8', '4x² + 12x − 8', '5 − 2x²', '4x² − 6x + 8'], 'A')
  },
  // 22
  {
    question_text: "22. f(t) = t⁴ − 2t² + 1 bo‘lsa, f'(1) ni hisoblang.",
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: "f'(t) = 4t³ − 4t. Demak f'(1) = 4(1)³ − 4(1) = 0.",
    options: opts(['0', '4', '2', '8'], 'A')
  },
  // 23
  {
    question_text: '23. f(x) = 1 / (1 − cos(−x + 8π)) funksiyaning boshlang‘ich funksiyasini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'cos(−x + 8π) = cos x. 1/(1 − cos x) = 1/(2sin²(x/2)). Boshlang‘ich funksiya: −ctg(x/2) + C.',
    options: opts(['½ tg(x/2) + C', '−½ ctg(x/2) + C', '−ctg(x/2) + C', '−tg(x/2) + C'], 'C')
  },
  // 24
  {
    question_text: '24. Ikki to‘g‘ri chiziqning kesishishidan hosil bo‘lgan qo‘shni burchaklarning ayirmasi 20° ga teng bo‘lsa, bu burchaklardan kichigini toping.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'α + β = 180° va α − β = 20° → α = 100°, β = 80°.',
    options: opts(['90°', '80°', '60°', '70°'], 'B')
  },
  // 25
  {
    question_text: '25. ABC teng yonli (AB = BC) uchburchakning BD medianasi uzunligi 4 cm ga teng. Agar ABD uchburchak perimetri 12 cm ga teng bo‘lsa, ABC uchburchak perimetrini (cm) toping.',
    code_snippet: '',
    image_url: '',
    points: 1.3,
    explanation: 'AB + AD + BD = 12 → AB + AD = 12 − 4 = 8. P(ABC) = 2(AB + AD) = 16 cm.',
    options: opts(['9', '8', '16', '18'], 'C')
  },
  // 26
  {
    question_text: '26. Aylana 13 : 14 : 9 nisbatda uchta yoyga bo‘lingan va bo‘linish nuqtalari tutashtirilib uchburchak hosil qilingan. Agar hosil bo‘lgan uchburchakning kichik tomoni ⁴√12 cm ga teng bo‘lsa, aylanaga tashqi chizilgan muntazam uchburchakning yuzini (cm²) toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'Yoylar: 130°, 140°, 90°. Kichik burchak 45°, kichik tomon qarshisida 2R sin45° = R√2 = ⁴√12 → R = ⁴√3. Aylanaga tashqi chizilgan muntazam uchburchak yuzi: S = 3√3 · R² = 3√3 · √3 = 9 cm².',
    options: opts(['2·⁴√3', '9', '36', '3√3'], 'B')
  },
  // 27
  {
    question_text: '27. Chizmadagi ABCD parallelogrammning yuzi 64 cm² ga teng bo‘lsa, FKCD to‘rtburchakning yuzini (cm²) toping. Bunda AF/FD = 3, AK/KB = 1 ga teng.',
    code_snippet: '',
    image_url: '/uploads/questions/mat-q27-parallelogram.svg',
    points: 2.2,
    explanation: 'S(AFK) = ½ · (3/4) · (1/2) · 64 = 12; S(KBC) = ½ · (1/2) · 64 = 16. S(FKCD) = 64 − 12 − 16 = 36 cm².',
    options: opts(['52', '36', '48', '28'], 'B')
  },
  // 28
  {
    question_text: '28. Muntazam sakkizburchakka ichki va tashqi aylanalar chizilgan. Agar ichki chizilgan aylananing radiusi r = 2 + √2 cm bo‘lsa, bu aylanalar hosil qilgan halqaning yuzini (cm²) toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'S_halqa = π(R² − r²) = π(a/2)². Muntazam sakkizburchakda r = (a/2)(1 + √2) → a/2 = (2 + √2)/(1 + √2) = √2. Demak S_halqa = π(√2)² = 2π cm².',
    options: opts(['4π', '8π', '2π', '√2π'], 'C')
  },
  // 29
  {
    question_text: '29. α tekislik va uni kesib o‘tmaydigan AB kesma berilgan. AB kesmaning uchlaridan α tekislikkacha bo‘lgan eng qisqa masofalar AA₁ = 2 cm va BB₁ = 7 cm ga teng. A uchidan boshlab hisoblaganda AB kesmani 3 : 2 nisbatda bo‘luvchi nuqtadan α tekislikkacha bo‘lgan eng qisqa masofani (cm) toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'd = (2 · AA₁ + 3 · BB₁) / (2 + 3) = (2·2 + 3·7) / 5 = 25/5 = 5 cm.',
    options: opts(['5', '3', '4,5', '4'], 'A')
  },
  // 30
  {
    question_text: '30. Agar |a⃗| = 5 va |b⃗| = 4 ga teng bo‘lib, bu vektorlar orasidagi burchak 60° ga teng bo‘lsa, |5a⃗ − b⃗| vektorning uzunligini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: '|5a⃗ − b⃗|² = 25·25 − 10·5·4·cos60° + 16 = 625 − 100 + 16 = 541 → uzunligi √541.',
    options: opts(['21', '9', '√41', '√541'], 'D')
  },
  // 31
  {
    question_text: "31. U = {x | −10 ≤ x ≤ 10, x ∈ Z} universal to‘plam hamda uning A = {x | −7 ≤ x ≤ 3, x ∈ Z} va B = {x | −3 ≤ x ≤ 7, x ∈ Z} qism to‘plamlari bo‘lsin. (A ∪ B)' to‘plamning elementlari sonini toping.",
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: "A ∪ B = [−7; 7] ∩ Z. To‘ldiruvchisi: {−10, −9, −8, 8, 9, 10} — jami 6 ta element.",
    options: opts(['2', '6', '8', '4'], 'B')
  },
  // 32
  {
    question_text: '32. Qopchada har biri 8 tadan moviy va qizil sharlar bor. Ketma-ket olingan ikki shardan ikkalasining ham moviy bo‘lish ehtimolligini toping.',
    code_snippet: '',
    image_url: '',
    points: 2.2,
    explanation: 'P = (8/16) · (7/15) = (1/2) · (7/15) = 7/30.',
    options: opts(['1/4', '7/15', '7/30', '1/8'], 'C')
  },
  // 33–35 Matching block
  {
    question_text: '33. (33–35-topshiriq) Uzunligi 6 m va asosining radiusi 5 dm ga teng bo‘lgan silindrsimon yog‘och bo‘lagidan eng katta hajmli to‘g‘ri burchakli parallelepiped shaklidagi ustun yasaldi. Yasalgan ustun asosining yuzini (dm²) toping.',
    code_snippet: '',
    image_url: '/uploads/questions/mat-q33-silindr.svg',
    points: 2.2,
    explanation: 'Eng katta yuzali ichki to‘rtburchak — kvadrat, diagonali d = 2r = 10 dm. Yuzi: S = d²/2 = 100/2 = 50 dm².',
    options: opts(['30', '3', '50', '25', '33 1/3', '3000'], 'C')
  },
  {
    question_text: '34. (33–35-topshiriq) Yasalgan ustunning hajmini (m³) toping.',
    code_snippet: '',
    image_url: '/uploads/questions/mat-q33-silindr.svg',
    points: 2.2,
    explanation: 'Asos yuzi 50 dm² = 0,5 m². Uzunligi 6 m. Hajmi: V = 0,5 · 6 = 3 m³.',
    options: opts(['30', '3', '50', '25', '33 1/3', '3000'], 'B')
  },
  {
    question_text: '35. (33–35-topshiriq) Ustun yasash natijasida yog‘och bo‘lagining necha foizi chiqindiga chiqqan? (π ≈ 3 deb oling)',
    code_snippet: '',
    image_url: '/uploads/questions/mat-q33-silindr.svg',
    points: 2.2,
    explanation: 'Doira yuzi: πr² ≈ 3 · 25 = 75 dm²; kvadrat: 50 dm². Chiqindi: (75 − 50)/75 · 100% = 33 1/3 %.',
    options: opts(['30', '3', '50', '25', '33 1/3', '3000'], 'E')
  }
];

const CLOSED_META = {
  title: 'Matematika — Yopiq testlar to‘plami (36–45)',
  description:
    'Matematika fanidan Milliy sertifikat namunaviy yozma topshiriqlari (36–45-savollarning a va b bandlari — jami 20 ta topshiriq, 32,0 ball). Vergul/nuqta, pi/π va sqrt()/√ ko‘rinishlari avtomatik qabul qilinadi.',
  category: 'Matematika',
  time_limit_minutes: 90,
  pass_percentage: 60,
  is_published: 1
};

const CLOSED_QUESTIONS = [
  {
    question_code: '36-a',
    question_type: 'short_text',
    prompt_text: '36 (a). Tenglamani yeching: (x − 1)⁴ + 2x = x² + 73. Tenglama nechta haqiqiy ildizga ega?',
    image_url: '',
    accepted_answers: { exact: ['2'] },
    display_answer: '2',
    explanation: '(x − 1)⁴ − (x − 1)² − 72 = 0 → ((x − 1)² − 9)((x − 1)² + 8) = 0 → (x − 1)² = 9 → x₁ = 4, x₂ = −2 (2 ta haqiqiy ildiz).',
    points: 1.5
  },
  {
    question_code: '36-b',
    question_type: 'short_text',
    prompt_text: '36 (b). (x − 1)⁴ + 2x = x² + 73 tenglamaning haqiqiy ildizlari ko‘paytmasini toping.',
    image_url: '',
    accepted_answers: { exact: ['-8'] },
    display_answer: '-8',
    explanation: 'Haqiqiy ildizlar x₁ = 4 va x₂ = −2. Ko‘paytmasi: 4 · (−2) = −8.',
    points: 1.7
  },
  {
    question_code: '37-a',
    question_type: 'short_text',
    prompt_text: '37 (a). Tenglamani yeching: sin 7x · cos x = sin 6x. Tenglamaning eng kichik musbat ildizini toping.',
    image_url: '',
    accepted_answers: { exact: ['π/14', 'pi/14'] },
    display_answer: 'π/14',
    explanation: 'sin(7x − x) = sin 7x·cos x − cos 7x·sin x ⇒ cos 7x·sin x = 0. Eng kichik musbat ildiz 7x = π/2 dan x = π/14.',
    points: 1.5
  },
  {
    question_code: '37-b',
    question_type: 'short_text',
    prompt_text: '37 (b). sin 7x · cos x = sin 6x tenglama x ∈ [−π; π] kesmada nechta haqiqiy ildizga ega?',
    image_url: '',
    accepted_answers: { exact: ['17'] },
    display_answer: '17',
    explanation: 'sin x = 0 → 3 ta ildiz (−π, 0, π); cos 7x = 0 → 7x ∈ [−7π; 7π] da 14 ta ildiz. Jami: 3 + 14 = 17.',
    points: 1.7
  },
  {
    question_code: '38-a',
    question_type: 'short_text',
    prompt_text: '38 (a). Chizmada f(x) = ax² + bx + 6 funksiyaning grafigi tasvirlangan. Parabola uchi B(1/2; 6¼), Ox ni x₁ va x₂ (x₁ < x₂) da kesadi. x₂ / x₁ ni toping.',
    image_url: '/uploads/questions/mat-q38-parabola.svg',
    accepted_answers: { exact: ['-1,5', '-1.5', '-3/2'] },
    display_answer: '-1,5',
    explanation: 'f(x) = a(x − ½)² + 25/4, f(0) = 6 → a = −1. f(x) = −x² + x + 6 = −(x − 3)(x + 2). x₁ = −2, x₂ = 3 → x₂/x₁ = −3/2 = −1,5.',
    points: 1.5
  },
  {
    question_code: '38-b',
    question_type: 'short_text',
    prompt_text: '38 (b). Chizmadagi A (Oy kesishish nuqtasi) va B(1/2; 6¼) nuqtalar orasidagi masofani toping.',
    image_url: '/uploads/questions/mat-q38-parabola.svg',
    accepted_answers: { exact: ['√5/4', 'sqrt(5)/4', '√5 / 4'] },
    display_answer: '√5/4',
    explanation: 'A(0; 6), B(1/2; 6,25). AB = √((1/2)² + (1/4)²) = √(5/16) = √5/4.',
    points: 1.7
  },
  {
    question_code: '39-a',
    question_type: 'short_text',
    prompt_text: "39 (a). Chizmada (−6; 12) oraliqda aniqlangan y = f'(x) hosila grafigi tasvirlangan. y = f(x) funksiyaning lokal maksimum nuqtalari sonini toping.",
    image_url: '/uploads/questions/mat-q39-hosila.svg',
    accepted_answers: { exact: ['2'] },
    display_answer: '2',
    explanation: "Hosila '+' dan '−' ga o‘tadigan nuqtalar: x = −1 va x = 8 (jami 2 ta lokal maksimum).",
    points: 1.5
  },
  {
    question_code: '39-b',
    question_type: 'short_text',
    prompt_text: "39 (b). Chizmada y = f'(x) grafigiga ko‘ra, y = f(x) funksiyaning (−6; 12) oraliqdagi lokal minimum nuqtalari sonini toping.",
    image_url: '/uploads/questions/mat-q39-hosila.svg',
    accepted_answers: { exact: ['3'] },
    display_answer: '3',
    explanation: "Hosila '−' dan '+' ga o‘tadigan nuqtalar: x = −5, x = 2 va x = 11 (jami 3 ta lokal minimum).",
    points: 1.7
  },
  {
    question_code: '40-a',
    question_type: 'short_text',
    prompt_text: '40 (a). Bizga f(x) = 2√x va g(x) = 2x funksiyalar berilgan. Ular nechta umumiy nuqtaga ega?',
    image_url: '',
    accepted_answers: { exact: ['2'] },
    display_answer: '2',
    explanation: '2√x = 2x → √x = x → x = 0 va x = 1 (2 ta umumiy nuqta: (0;0) va (1;2)).',
    points: 1.5
  },
  {
    question_code: '40-b',
    question_type: 'short_text',
    prompt_text: '40 (b). f(x) = 2√x va g(x) = 2x funksiyalar grafiklari bilan chegaralangan shakl yuzini hisoblang.',
    image_url: '',
    accepted_answers: { exact: ['1/3'] },
    display_answer: '1/3',
    explanation: 'S = ∫₀¹ (2√x − 2x) dx = [(4/3)x^(3/2) − x²]₀¹ = 4/3 − 1 = 1/3.',
    points: 1.7
  },
  {
    question_code: '41-a',
    question_type: 'short_text',
    prompt_text: '41 (a). Markazi O, radiusi 1 cm bo‘lgan aylanada F va G nuqtalar yotadi; O, F, E bir to‘g‘ri chiziqda. ∠GEF = 2°, GE = 1 cm. ∠EGF ni (gradusda) toping.',
    image_url: '/uploads/questions/mat-q41-aylana.svg',
    accepted_answers: { exact: ['87', '87°'] },
    display_answer: '87',
    explanation: '△OGE da OG = GE = 1 → ∠GOE = 2°, ∠OGE = 176°. △OFG da OF = OG = 1 va ∠FOG = 2° → ∠OGF = 89°. Demak ∠EGF = 176° − 89° = 87°.',
    points: 1.5
  },
  {
    question_code: '41-b',
    question_type: 'short_text',
    prompt_text: '41 (b). Yuqoridagi chizmada ∠EFG ni (gradusda) toping.',
    image_url: '/uploads/questions/mat-q41-aylana.svg',
    accepted_answers: { exact: ['91', '91°'] },
    display_answer: '91',
    explanation: '△EFG da ∠EFG = 180° − (∠GEF + ∠EGF) = 180° − (2° + 87°) = 91°.',
    points: 1.7
  },
  {
    question_code: '42-a',
    question_type: 'short_text',
    prompt_text: '42 (a). ABCD kvadratning ichida KLGE kvadrat joylashgan (AE = 6 cm, ED = 8 cm). CG kesma uzunligini (cm) toping.',
    image_url: '/uploads/questions/mat-q42-kvadrat.svg',
    accepted_answers: { exact: ['10'] },
    display_answer: '10',
    explanation: 'AB = BC = CD = AD = 14 cm. O‘xshashlikdan DG = g bo‘lsa, g² + 8g − 48 = 0 → g = 4 cm. Demak CG = 14 − 4 = 10 cm.',
    points: 1.5
  },
  {
    question_code: '42-b',
    question_type: 'short_text',
    prompt_text: '42 (b). Chizmadagi KLGE kvadratning yuzini (cm²) toping.',
    image_url: '/uploads/questions/mat-q42-kvadrat.svg',
    accepted_answers: { exact: ['80'] },
    display_answer: '80',
    explanation: '△EDG to‘g‘ri burchakli: ED = 8, DG = 4 → S(KLGE) = EG² = 8² + 4² = 64 + 16 = 80 cm².',
    points: 1.7
  },
  {
    question_code: '43-a',
    question_type: 'short_text',
    prompt_text: '43 (a). Markazi M(x; y) bo‘lgan aylana Oy ga A, Ox ga C va (6;0)–(0;8) kesmaga B nuqtada urinadi. Aylana radiusini toping.',
    image_url: '/uploads/questions/mat-q43-urinma.svg',
    accepted_answers: { exact: ['12'] },
    display_answer: '12',
    explanation: '6–8–10 to‘g‘ri burchakli uchburchakning tashqi urinma aylanasi radiusi: r = p = (6 + 8 + 10)/2 = 12.',
    points: 1.5
  },
  {
    question_code: '43-b',
    question_type: 'short_text',
    prompt_text: '43 (b). Aylana markazi M dan koordinata boshi O gacha bo‘lgan masofani toping.',
    image_url: '/uploads/questions/mat-q43-urinma.svg',
    accepted_answers: { exact: ['12√2', '12sqrt(2)', '12*sqrt(2)', '12*√2'] },
    display_answer: '12√2',
    explanation: 'M(12; 12) bo‘lgani uchun OM = √(12² + 12²) = 12√2.',
    points: 1.7
  },
  {
    question_code: '44-a',
    question_type: 'short_text',
    prompt_text: '44 (a). Uchi S bo‘lgan SABC muntazam uchburchakli piramida yon qirrasi asos tomonidan 2 marta katta. SAB da AH balandlik, ABC da BM mediana o‘tkazilgan. AH / BH nisbatini toping.',
    image_url: '',
    accepted_answers: { exact: ['√15', 'sqrt(15)'] },
    display_answer: '√15',
    explanation: 'AB = a, SA = SB = 2a. cos∠B = (a/2)/(2a) = 1/4 → BH = a/4. AH = √(a² − a²/16) = √15·a/4. Nisbat: AH/BH = √15.',
    points: 1.5
  },
  {
    question_code: '44-b',
    question_type: 'short_text',
    prompt_text: '44 (b). Yuqoridagi piramidada MH / BH nisbatini toping.',
    image_url: '',
    accepted_answers: { exact: ['√11', 'sqrt(11)'] },
    display_answer: '√11',
    explanation: 'M nuqta AC ning o‘rtasi; tekislik koordinatalari yoki kosinuslar teoremasiga ko‘ra MH = √11·a/4. Nisbat: MH/BH = √11.',
    points: 1.7
  },
  {
    question_code: '45-a',
    question_type: 'short_text',
    prompt_text: '45 (a). Daryo tubidan FJ kabel narxi 7500$/km, qirg‘oq bo‘ylab JL narxi 6000$/km. FE = 1 km, EL = 5 km, EL ⊥ FE. Eng kam xarajatda JL ga qancha mablag‘ ($) sarflangan?',
    image_url: '/uploads/questions/mat-q45-kabel.svg',
    accepted_answers: { exact: ['22000', '22000$', '22 000', '22 000$'] },
    display_answer: '22000',
    explanation: "C(x) = 7500√(1 + x²) + 6000(5 − x). C'(x) = 0 → 5x/√(1+x²) = 4 → x = 4/3 km. JL = 5 − 4/3 = 11/3 km. Xarajat: (11/3)·6000 = 22000$.",
    points: 1.5
  },
  {
    question_code: '45-b',
    question_type: 'short_text',
    prompt_text: '45 (b). Daryo tubidan FJ masofaga tortilgan kabel uchun qancha mablag‘ ($) sarflangan?',
    image_url: '/uploads/questions/mat-q45-kabel.svg',
    accepted_answers: { exact: ['12500', '12500$', '12 500', '12 500$'] },
    display_answer: '12500',
    explanation: 'FJ = √(1 + (4/3)²) = 5/3 km. Xarajat: (5/3)·7500 = 12500$.',
    points: 1.7
  }
];

const ALL_QUESTIONS = [...VARIANTLI_QUESTIONS, ...MATEMATIKA_EXTRA_265];

function validateSeedData() {
  if (VARIANTLI_QUESTIONS.length !== 35) {
    throw new Error(`Matematika Variantli: 35 ta savol kutilgan edi, ${VARIANTLI_QUESTIONS.length} ta topildi`);
  }
  const vPoints = Math.round(VARIANTLI_QUESTIONS.reduce((s, q) => s + q.points, 0) * 10) / 10;
  if (vPoints !== 68.0) {
    throw new Error(`Matematika Variantli: 68.0 ball kutilgan edi, ${vPoints} chiqdi`);
  }
  if (ALL_QUESTIONS.length !== 300) {
    throw new Error(`Matematika jami: 300 ta savol kutilgan edi, ${ALL_QUESTIONS.length} ta topildi`);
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
      throw new Error(`Matematika takroriy savol Q${idx + 1}: ${norm.slice(0, 60)}`);
    }
    seen.add(sig);
    if (!Array.isArray(q.options) || q.options.length < 4) {
      throw new Error(`Matematika Q${idx + 1}: kamida 4 ta variant bo‘lishi kerak`);
    }
    const optSet = new Set(q.options.map((o) => String(o.option_text || '').trim()));
    if (optSet.size !== q.options.length) {
      throw new Error(`Matematika Q${idx + 1}: takroriy variant bor`);
    }
    const correctCount = q.options.filter((o) => o.is_correct).length;
    if (correctCount !== 1) {
      throw new Error(`Matematika Q${idx + 1}: aynan 1 ta to‘g‘ri javob bo‘lishi kerak`);
    }
  });
  if (CLOSED_QUESTIONS.length !== 20) {
    throw new Error(`Matematika Yopiq: 20 ta band kutilgan edi, ${CLOSED_QUESTIONS.length} ta topildi`);
  }
  const cPoints = Math.round(CLOSED_QUESTIONS.reduce((s, q) => s + q.points, 0) * 10) / 10;
  if (cPoints !== 32.0) {
    throw new Error(`Matematika Yopiq: 32.0 ball kutilgan edi, ${cPoints} chiqdi`);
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

export function ensureMatematikaSeeded(db) {
  validateSeedData();
  const existing = db
    .prepare("SELECT id FROM tests WHERE title LIKE 'Matematika — Milliy Sertifikat%' LIMIT 1")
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

export function ensureMatematikaClosedTestSeeded(db) {
  validateSeedData();
  const existing = db
    .prepare("SELECT id FROM closed_tests WHERE title LIKE 'Matematika — Yopiq testlar%' LIMIT 1")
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
  const vId = ensureMatematikaSeeded(db);
  const cId = ensureMatematikaClosedTestSeeded(db);
  console.log(`Matematika Variantli Test ID: ${vId} (${ALL_QUESTIONS.length} Qs)`);
  console.log(`Matematika Yopiq Test ID: ${cId} (${CLOSED_QUESTIONS.length} items, 32.0 pts)`);
}
