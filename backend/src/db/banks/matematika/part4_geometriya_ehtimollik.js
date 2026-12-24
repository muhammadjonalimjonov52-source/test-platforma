import {
  gcd, frac, addF, subF, mulF, divF,
  fmtInt, fmtDec, fmtF, fmtPi, fmtSqrt,
  factorial, nCr, nPr, intDistractors, makeQ
} from './helpers.js';

export function buildPart4() {
  const qs = [];
  let s = 301;

  // =========================================================================
  // F31: Uchburchak (7 Qs)
  // =========================================================================
  {
    // 31.1: Right triangle hypotenuse / leg / area / r / R
    {
      const a = 9, b = 12;
      const c = Math.round(Math.hypot(a, b)); // 15
      const r = (a + b - c) / 2; // 3
      qs.push(makeQ(
        `Katetlari ${a} sm va ${b} sm bo‘lgan to‘g‘ri burchakli uchburchakka ichki chizilgan aylana radiusini toping.`,
        `${r} sm`,
        ['2 sm', '4 sm', '5 sm', '6 sm'],
        1.3,
        `Gipotenuza c = √(${a}² + ${b}²) = ${c} sm. Ichki aylana radiusi r = (a + b − c)/2 = (${a} + ${b} − ${c})/2 = ${r} sm.`,
        s++
      ));
    }
    {
      const a = 8, b = 15;
      const c = Math.round(Math.hypot(a, b)); // 17
      const R = c / 2; // 8.5
      qs.push(makeQ(
        `Katetlari ${a} sm va ${b} sm bo‘lgan to‘g‘ri burchakli uchburchakka tashqi chizilgan aylana radiusini toping.`,
        `${fmtDec(R)} sm`,
        ['7,5 sm', '9 sm', '17 sm', '6 sm'],
        1.3,
        `Gipotenuza c = √(64 + 225) = 17 sm. To‘g‘ri burchakli uchburchakda R = c/2 = 17/2 = ${fmtDec(R)} sm.`,
        s++
      ));
    }
    // 31.2: Heron's formula
    const heron = [
      { a: 13, b: 14, c: 15 }, // p=21, S=84
      { a: 10, b: 17, c: 21 }  // p=24, S=84 -> change to (5, 12, 13) or (15, 20, 25) or (13, 20, 21) p=27, S=sqrt(27*14*7*6)=sqrt(15876)=126
    ];
    heron[1] = { a: 13, b: 20, c: 21 };
    for (const { a, b, c } of heron) {
      const p = (a + b + c) / 2;
      const area = Math.round(Math.sqrt(p * (p - a) * (p - b) * (p - c)));
      qs.push(makeQ(
        `Tomonlari ${a} sm, ${b} sm va ${c} sm bo‘lgan uchburchakning yuzini toping.`,
        `${area} sm²`,
        [`${area - 12} sm²`, `${area + 14} sm²`, `${area - 6} sm²`],
        2.2,
        `Yarim perimetr p = (${a} + ${b} + ${c})/2 = ${p}. Geron formulasi: S = √(${p}·${p - a}·${p - b}·${p - c}) = ${area} sm².`,
        s++
      ));
    }
    // 31.3: Area using 2 sides and included angle (30/45/60/120)
    {
      const a = 8, b = 12; // sin 30 = 1/2 -> S = 24
      const area = (a * b) / 4;
      qs.push(makeQ(
        `Ikki tomoni ${a} sm va ${b} sm, ular orasidagi burchagi 30° bo‘lgan uchburchakning yuzini toping.`,
        `${area} sm²`,
        ['48 sm²', '36 sm²', '12 sm²'],
        1.3,
        `S = (1/2) · ${a} · ${b} · sin 30° = 48 · (1/2) = ${area} sm².`,
        s++
      ));
    }
    // 31.4: Isosceles triangle altitude to base
    {
      const leg = 13, base = 10;
      const h = Math.round(Math.sqrt(leg * leg - (base / 2) ** 2)); // 12
      const area = (base * h) / 2; // 60
      qs.push(makeQ(
        `Teng yonli uchburchakning yon tomoni ${leg} sm, asosi ${base} sm bo‘lsa, uning yuzini toping.`,
        `${area} sm²`,
        ['65 sm²', '50 sm²', '120 sm²'],
        1.3,
        `Balandlik h = √(${leg}² − ${base / 2}²) = ${h} sm. Yuz: S = (1/2)·${base}·${h} = ${area} sm².`,
        s++
      ));
    }
    // 31.5: Inradius r = S / p
    {
      const a = 13, b = 14, c = 15;
      const p = 21, S = 84;
      const r = S / p; // 4
      qs.push(makeQ(
        `Tomonlari ${a} sm, ${b} sm va ${c} sm bo‘lgan uchburchakka ichki chizilgan aylana radiusini toping.`,
        `${r} sm`,
        ['3 sm', '5 sm', '6 sm', '2 sm'],
        2.2,
        `p = 21 sm, Geron formulasi bilan S = 84 sm². Ichki aylana radiusi r = S / p = 84 / 21 = ${r} sm.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F32: Kosinuslar va sinuslar teoremalari, burchaklar nisbati (7 Qs)
  // =========================================================================
  {
    // 32.1: Law of cosines (60°, 120°)
    const cosCases = [
      { a: 5, b: 8, ang: 60, cVal: 7 },    // 25+64-40=49 -> 7
      { a: 3, b: 5, ang: 120, cVal: 7 },   // 9+25+15=49 -> 7
      { a: 7, b: 8, ang: 60, cVal: 0 }     // 49+64-56=57 -> sqrt(57)
    ];
    for (const cs of cosCases) {
      if (cs.cVal > 0) {
        qs.push(makeQ(
          `Uchburchakning ikki tomoni ${cs.a} sm va ${cs.b} sm, ular orasidagi burchagi ${cs.ang}° bo‘lsa, uchinchi tomonini toping.`,
          `${cs.cVal} sm`,
          ['6 sm', '8 sm', '9 sm', '10 sm'],
          2.2,
          `Kosinuslar teoremasi: c² = ${cs.a}² + ${cs.b}² − 2·${cs.a}·${cs.b}·cos ${cs.ang}° = ${cs.cVal * cs.cVal} ⇒ c = ${cs.cVal} sm.`,
          s++
        ));
      } else {
        const cSq = cs.a * cs.a + cs.b * cs.b - cs.a * cs.b; // 57
        qs.push(makeQ(
          `Uchburchakning ikki tomoni ${cs.a} sm va ${cs.b} sm, ular orasidagi burchagi ${cs.ang}° bo‘lsa, uchinchi tomoni uzunligini toping.`,
          fmtSqrt(cSq) + ' sm',
          ['√55 sm', '√61 sm', '8 sm', '√53 sm'],
          2.2,
          `c² = 49 + 64 − 2·7·8·(1/2) = 113 − 56 = ${cSq}. Demak, c = √${cSq} sm.`,
          s++
        ));
      }
    }

    // 32.2: Law of sines (find R = a / (2 sin A))
    {
      // a = 10, A = 30° -> 2R = 10 / 0.5 = 20 -> R = 10
      qs.push(makeQ(
        `Uchburchakning 30° li burchagi qarshisidagi tomoni 10 sm ga teng. Shu uchburchakka tashqi chizilgan aylana radiusini toping.`,
        '10 sm',
        ['5 sm', '20 sm', '15 sm'],
        1.3,
        `Sinuslar teoremasi: 2R = a / sin 30° = 10 / (1/2) = 20 ⇒ R = 10 sm.`,
        s++
      ));
    }
    {
      // a = 6√3, A = 60° -> 2R = 6√3 / (√3/2) = 12 -> R = 6
      qs.push(makeQ(
        `Uchburchakning bir tomoni 6√3 sm, uning qarshisidagi burchagi 60° ga teng. Tashqi chizilgan aylana radiusini toping.`,
        '6 sm',
        ['3 sm', '12 sm', '6√3 sm'],
        2.2,
        `2R = 6√3 / sin 60° = 6√3 / (√3/2) = 12 ⇒ R = 6 sm.`,
        s++
      ));
    }

    // 32.3: Triangle angle ratios & exterior angle
    const angR = [
      { r: [2, 3, 4], ask: 'eng katta ichki burchagini' },
      { r: [1, 2, 3], ask: 'eng katta burchagi qarshisidagi tashqi burchagini' }
    ];
    for (const c of angR) {
      const k = 180 / (c.r[0] + c.r[1] + c.r[2]);
      const maxA = c.r[2] * k;
      const ans = c.ask.includes('tashqi') ? 180 - maxA : maxA;
      qs.push(makeQ(
        `Uchburchakning ichki burchaklari ${c.r[0]} : ${c.r[1]} : ${c.r[2]} nisbatda. Uning ${c.ask} toping.`,
        `${ans}°`,
        [`${ans - 10}°`, `${ans + 15}°`, `${ans + 20}°`, `${180 - ans}°`],
        1.3,
        `Bir ulush k = 180° / ${c.r[0] + c.r[1] + c.r[2]} = ${k}°. Eng katta ichki burchak ${maxA}°. Natija: ${ans}°.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F33: To‘rtburchaklar (7 Qs)
  // =========================================================================
  {
    // 33.1: Rhombus area and side from diagonals
    {
      const d1 = 12, d2 = 16;
      const area = (d1 * d2) / 2;
      qs.push(makeQ(
        `Rombning diagonallari ${d1} sm va ${d2} sm ga teng. Rombning yuzini toping.`,
        `${area} sm²`,
        ['192 sm²', '48 sm²', '100 sm²'],
        1.3,
        `S = (d₁ · d₂) / 2 = (${d1} · ${d2}) / 2 = ${area} sm².`,
        s++
      ));
    }
    {
      const d1 = 10, d2 = 24;
      const side = Math.round(Math.hypot(d1 / 2, d2 / 2)); // 13
      const perim = 4 * side;
      qs.push(makeQ(
        `Rombning diagonallari ${d1} sm va ${d2} sm bo‘lsa, uning perimetrini toping.`,
        `${perim} sm`,
        ['68 sm', '40 sm', '34 sm'],
        1.3,
        `Tomon a = √((${d1}/2)² + (${d2}/2)²) = √(25 + 144) = ${side} sm. Perimetr: 4 · ${side} = ${perim} sm.`,
        s++
      ));
    }
    // 33.2: Parallelogram area
    {
      const a = 8, b = 14; // sin 150° = 1/2 -> S = 56
      const area = (a * b) / 2;
      qs.push(makeQ(
        `Parallelogrammning tomonlari ${a} sm va ${b} sm, ular orasidagi o‘tmas burchagi 150° bo‘lsa, uning yuzini toping.`,
        `${area} sm²`,
        ['112 sm²', '44 sm²', '64 sm²'],
        1.3,
        `S = a · b · sin 150° = ${a} · ${b} · (1/2) = ${area} sm².`,
        s++
      ));
    }
    // 33.3: Trapezoid midline and area
    {
      const a = 11, b = 19, h = 8;
      const mid = (a + b) / 2;
      const area = mid * h;
      qs.push(makeQ(
        `Trapetsiyaning asoslari ${a} sm va ${b} sm, balandligi ${h} sm ga teng. Trapetsiyaning yuzini toping.`,
        `${area} sm²`,
        ['110 sm²', '240 sm²', '96 sm²'],
        1.3,
        `S = ((a + b) / 2) · h = (${mid}) · ${h} = ${area} sm².`,
        s++
      ));
    }
    {
      // Isosceles trapezoid height/area from bases and legs
      const a = 10, b = 22, leg = 10;
      const dx = (b - a) / 2; // 6
      const h = Math.round(Math.sqrt(leg * leg - dx * dx)); // 8
      const area = ((a + b) / 2) * h; // 128
      qs.push(makeQ(
        `Teng yonli trapetsiyaning asoslari ${a} sm va ${b} sm, yon tomoni ${leg} sm bo‘lsa, yuzini toping.`,
        `${area} sm²`,
        ['160 sm²', '96 sm²', '112 sm²'],
        2.2,
        `Balandlik h = √(${leg}² − ((${b}−${a})/2)²) = √(100 − 36) = ${h} sm. Yuz: ((${a}+${b})/2)·${h} = ${area} sm².`,
        s++
      ));
    }
    // 33.4: Square area from diagonal
    {
      const d = 10; // S = d^2 / 2 = 50
      qs.push(makeQ(
        `Kvadratning diagonali ${d} sm ga teng. Kvadratning yuzini toping.`,
        '50 sm²',
        ['100 sm²', '25 sm²', '40 sm²'],
        1.3,
        `S = d² / 2 = 100 / 2 = 50 sm².`,
        s++
      ));
    }
    // 33.5: Rectangle perimeter + area
    {
      // a = 9, b = 12, d = 15, P = 42
      qs.push(makeQ(
        `To‘g‘ri to‘rtburchakning diagonali 15 sm, tomonlaridan biri 9 sm bo‘lsa, uning yuzini toping.`,
        '108 sm²',
        ['135 sm²', '90 sm²', '120 sm²'],
        1.3,
        `Ikkinchi tomon b = √(15² − 9²) = √144 = 12 sm. Yuz: S = 9 · 12 = 108 sm².`,
        s++
      ));
    }
  }

  // =========================================================================
  // F34: Aylana, doira, yoy va sektor (7 Qs)
  // =========================================================================
  {
    // 34.1: Arc length
    {
      const r = 12, deg = 60;
      const ans = frac(2 * r * deg, 360); // 4π
      qs.push(makeQ(
        `Radiusi ${r} sm bo‘lgan aylanada ${deg}° li markaziy burchakka mos yoy uzunligini toping.`,
        fmtPi(ans),
        ['2π', '6π', '8π'],
        1.3,
        `l = (π · R · α) / 180° = (π · ${r} · ${deg}) / 180 = ${fmtPi(ans)}.`,
        s++
      ));
    }
    // 34.2: Sector area
    {
      const r = 6, deg = 120;
      const ans = frac(r * r * deg, 360); // 12π
      qs.push(makeQ(
        `Radiusi ${r} sm va markaziy burchagi ${deg}° bo‘lgan doira sektorining yuzini toping.`,
        fmtPi(ans) + ' sm²',
        ['6π sm²', '18π sm²', '24π sm²'],
        1.3,
        `S = (π · R² · α) / 360° = (π · 36 · 120) / 360 = ${fmtPi(ans)} sm².`,
        s++
      ));
    }
    // 34.3: Inscribed vs central angle
    {
      qs.push(makeQ(
        `Aylananing bir yoyiga tiralgan markaziy va ichki chizilgan burchaklar yig‘indisi 108° ga teng. Ichki chizilgan burchakni toping.`,
        '36°',
        ['72°', '54°', '48°'],
        1.3,
        `Markaziy burchak ichki burchakdan 2 marta katta: x + 2x = 108° ⇒ 3x = 108° ⇒ x = 36°.`,
        s++
      ));
    }
    // 34.4: Tangent-secant theorem PT^2 = PA * PB
    {
      const pa = 4, ab = 12; // pb = 16 -> PT = sqrt(4*16) = 8
      const pb = pa + ab;
      const pt = Math.round(Math.sqrt(pa * pb));
      qs.push(makeQ(
        `Aylana tashqarisidagi P nuqtadan urinma PT va kesuvchi PAB o‘tkazilgan (A nuqta P va B orasida). Agar PA = ${pa} sm va AB = ${ab} sm bo‘lsa, PT urinma kesma uzunligini toping.`,
        `${pt} sm`,
        ['6 sm', '10 sm', '12 sm'],
        2.2,
        `PT² = PA · PB = ${pa} · (${pa} + ${ab}) = ${pa * pb} ⇒ PT = ${pt} sm.`,
        s++
      ));
    }
    // 34.5: Intersecting chords theorem AM * MB = CM * MD
    {
      const am = 6, mb = 8, cm = 4;
      const md = (am * mb) / cm; // 12
      qs.push(makeQ(
        `Aylananing AB va CD vatarlari M nuqtada kesishadi. Agar AM = ${am} sm, MB = ${mb} sm va CM = ${cm} sm bo‘lsa, MD kesma uzunligini toping.`,
        `${md} sm`,
        ['10 sm', '14 sm', '9 sm'],
        1.3,
        `AM · MB = CM · MD ⇒ MD = (${am} · ${mb}) / ${cm} = ${md} sm.`,
        s++
      ));
    }
    // 34.6: Area of annulus (ring)
    {
      const R = 10, r = 6;
      const ans = frac(R * R - r * r, 1); // 64π
      qs.push(makeQ(
        `Markazlari ustma-ust tushuvchi ikki aylananing radiuslari ${R} sm va ${r} sm. Bu aylanalar orasidagi halqaning yuzini toping.`,
        fmtPi(ans) + ' sm²',
        ['16π sm²', '36π sm²', '100π sm²'],
        1.3,
        `S = π(R² − r²) = π(${R * R} − ${r * r}) = ${fmtPi(ans)} sm².`,
        s++
      ));
    }
    // 34.7: Tangent segments from external point + radius
    {
      const r = 5, d = 13; // tangent = 12
      const t = Math.round(Math.sqrt(d * d - r * r));
      qs.push(makeQ(
        `Radiusi ${r} sm bo‘lgan aylana markazidan ${d} sm uzoqlikdagi nuqtadan aylanaga urinma o‘tkazildi. Urinish nuqtasigacha bo‘lgan masofani toping.`,
        `${t} sm`,
        ['8 sm', '10 sm', '14 sm'],
        1.3,
        `Urinma radiusga perpendikulyar: t = √(${d}² − ${r}²) = √${d * d - r * r} = ${t} sm.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F35: Muntazam ko‘pburchaklar (7 Qs)
  // =========================================================================
  {
    // 35.1: Number of diagonals n(n-3)/2
    for (const n of [8, 12]) {
      const diag = (n * (n - 3)) / 2;
      qs.push(makeQ(
        `Qavariq ${n}-burchakning nechta diagonali bor?`,
        fmtInt(diag),
        [fmtInt(diag + n), fmtInt(diag - n / 2), fmtInt(n * (n - 3))],
        1.3,
        `Diagonallar soni: n(n − 3)/2 = ${n}·${n - 3}/2 = ${diag}.`,
        s++
      ));
    }
    // 35.2: Sum of interior angles / finding n
    {
      const n = 9;
      const sum = (n - 2) * 180; // 1260
      qs.push(makeQ(
        `Ichki burchaklari yig‘indisi ${sum}° ga teng bo‘lgan qavariq ko‘pburchakning tomonlari sonini toping.`,
        fmtInt(n),
        ['7', '8', '10', '11'],
        1.3,
        `180°(n − 2) = ${sum}° ⇒ n − 2 = ${n - 2} ⇒ n = ${n}.`,
        s++
      ));
    }
    // 35.3: Interior angle of regular n-gon
    {
      const n = 10;
      const ang = ((n - 2) * 180) / n; // 144°
      qs.push(makeQ(
        `Muntazam ${n}-burchakning har bir ichki burchagi necha gradusga teng?`,
        `${ang}°`,
        ['135°', '150°', '140°'],
        1.3,
        `Tashqi burchak 360° / ${n} = ${360 / n}°. Ichki burchak: 180° − ${360 / n}° = ${ang}°.`,
        s++
      ));
    }
    // 35.4: Number of sides given interior angle
    {
      const ang = 156; // exterior = 24 -> n = 360/24 = 15
      const n = 360 / (180 - ang);
      qs.push(makeQ(
        `Muntazam ko‘pburchakning har bir ichki burchagi ${ang}° ga teng. Uning tomonlari sonini toping.`,
        fmtInt(n),
        ['12', '14', '16', '18'],
        1.3,
        `Tashqi burchak 180° − ${ang}° = ${180 - ang}°. Tomonlar soni: n = 360° / ${180 - ang}° = ${n}.`,
        s++
      ));
    }
    // 35.5: Regular hexagon area
    {
      const a = 4; // S = 6 * (a^2 * sqrt(3)/4) = 24√3
      qs.push(makeQ(
        `Tomoni ${a} sm bo‘lgan muntazam oltiburchakning yuzini toping.`,
        '24√3 sm²',
        ['16√3 sm²', '12√3 sm²', '36√3 sm²'],
        2.2,
        `S = 6 · (a²√3 / 4) = 6 · (16√3 / 4) = 24√3 sm².`,
        s++
      ));
    }
    // 35.6: Equilateral triangle area and R/r
    {
      const a = 6; // S = 9√3, R = 2√3, r = √3 -> R+r = 3√3
      qs.push(makeQ(
        `Tomoni ${a} sm bo‘lgan muntazam uchburchakka ichki va tashqi chizilgan aylanalar radiuslari yig‘indisini toping.`,
        '3√3 sm',
        ['2√3 sm', '4√3 sm', '6√3 sm'],
        2.2,
        `R = a/√3 = 2√3 sm, r = a/(2√3) = √3 sm. Yig‘indi: R + r = 3√3 sm.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F36: Stereometriya: prizma, parallelepiped, kub, piramida (7 Qs)
  // =========================================================================
  {
    // 36.1: Cube diagonal / surface / volume
    {
      const a = 5;
      qs.push(makeQ(
        `Qirrasi ${a} sm bo‘lgan kubning to‘la sirtining yuzini toping.`,
        `${6 * a * a} sm²`,
        [`${4 * a * a} sm²`, `${a * a * a} sm²`, `${8 * a * a} sm²`],
        1.3,
        `Kub to‘la sirti: S = 6a² = 6 · ${a * a} = ${6 * a * a} sm².`,
        s++
      ));
    }
    {
      const d = 6; // a*sqrt(3) = 6 -> a = 2√3 -> V = 24√3
      qs.push(makeQ(
        `Kubning fazoviy diagonali ${d} sm bo‘lsa, uning hajmini toping.`,
        '24√3 sm³',
        ['12√3 sm³', '36√3 sm³', '72 sm³'],
        2.2,
        `a√3 = 6 ⇒ a = 2√3 sm. Hajm: V = a³ = (2√3)³ = 8 · 3√3 = 24√3 sm³.`,
        s++
      ));
    }
    // 36.2: Rectangular parallelepiped diagonal & volume
    {
      const a = 3, b = 4, c = 12;
      const d = Math.round(Math.sqrt(a * a + b * b + c * c)); // 13
      qs.push(makeQ(
        `To‘g‘ri burchakli parallelepipedning o‘lchamlari ${a} sm, ${b} sm va ${c} sm. Uning diagonalini toping.`,
        `${d} sm`,
        ['15 sm', '19 sm', '11 sm'],
        1.3,
        `d = √(${a}² + ${b}² + ${c}²) = √(9 + 16 + 144) = √169 = ${d} sm.`,
        s++
      ));
    }
    {
      const a = 4, b = 5, c = 6;
      const S = 2 * (a * b + b * c + a * c);
      qs.push(makeQ(
        `O‘lchamlari ${a} sm, ${b} sm va ${c} sm bo‘lgan to‘g‘ri burchakli parallelepipedning to‘la sirti yuzini toping.`,
        `${S} sm²`,
        [`${S / 2} sm²`, `${a * b * c} sm²`, `${S + 16} sm²`],
        1.3,
        `S = 2(ab + bc + ac) = 2(${a * b} + ${b * c} + ${a * c}) = 2 · ${a * b + b * c + a * c} = ${S} sm².`,
        s++
      ));
    }
    // 36.3: Regular square pyramid volume
    {
      const a = 6, h = 10;
      const V = (a * a * h) / 3; // 120
      qs.push(makeQ(
        `Muntazam to‘rtburchakli piramidaning asos tomoni ${a} sm, balandligi ${h} sm bo‘lsa, uning hajmini toping.`,
        `${V} sm³`,
        ['360 sm³', '180 sm³', '90 sm³'],
        1.3,
        `V = (1/3) · S_asos · h = (1/3) · ${a * a} · ${h} = ${V} sm³.`,
        s++
      ));
    }
    // 36.4: Regular square pyramid lateral area (given base side and height)
    {
      const a = 6, h = 4; // apothem = sqrt(3^2+4^2) = 5 -> S_yon = (4*6*5)/2 = 60
      const ap = Math.round(Math.hypot(a / 2, h));
      const Slat = (4 * a * ap) / 2;
      qs.push(makeQ(
        `Muntazam to‘rtburchakli piramidaning asos tomoni ${a} sm, balandligi ${h} sm bo‘lsa, yon sirtining yuzini toping.`,
        `${Slat} sm²`,
        ['48 sm²', '72 sm²', '96 sm²'],
        2.2,
        `Apofema l = √((${a}/2)² + ${h}²) = √(9 + 16) = ${ap} sm. Yon sirt: (1/2) · P · l = (1/2) · ${4 * a} · ${ap} = ${Slat} sm².`,
        s++
      ));
    }
    // 36.5: Triangular right prism volume
    {
      // Right triangle base legs 6, 8, height 10 -> S=24, V=240
      const V = ((6 * 8) / 2) * 10;
      qs.push(makeQ(
        `Asosi katetlari 6 sm va 8 sm bo‘lgan to‘g‘ri burchakli uchburchakdan iborat to‘g‘ri prizmaning balandligi 10 sm. Prizma hajmini toping.`,
        `${V} sm³`,
        ['480 sm³', '80 sm³', '160 sm³'],
        1.3,
        `S_asos = (6 · 8)/2 = 24 sm². V = S_asos · h = 24 · 10 = ${V} sm³.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F37: Stereometriya: silindr, konus, shar (6 Qs)
  // =========================================================================
  {
    // 37.1: Cylinder volume and total surface
    {
      const r = 4, h = 7;
      const V = frac(r * r * h, 1); // 112π
      qs.push(makeQ(
        `Asos radiusi ${r} sm va balandligi ${h} sm bo‘lgan silindrning hajmini toping.`,
        fmtPi(V) + ' sm³',
        ['56π sm³', '88π sm³', '128π sm³'],
        1.3,
        `V = πr²h = π · ${r * r} · ${h} = ${fmtPi(V)} sm³.`,
        s++
      ));
    }
    {
      const r = 3, h = 5;
      const Stot = frac(2 * r * (r + h), 1); // 48π
      qs.push(makeQ(
        `Radiusi ${r} sm va balandligi ${h} sm bo‘lgan silindrning to‘la sirtining yuzini toping.`,
        fmtPi(Stot) + ' sm²',
        ['30π sm²', '39π sm²', '45π sm²'],
        2.2,
        `S_to‘la = 2πr(r + h) = 2π · ${r} · (${r} + ${h}) = ${fmtPi(Stot)} sm².`,
        s++
      ));
    }
    // 37.2: Cone volume and lateral area
    {
      const r = 6, l = 10; // h = 8 -> V = (1/3)*36*8*π = 96π
      const h = Math.round(Math.sqrt(l * l - r * r));
      const V = frac(r * r * h, 3);
      qs.push(makeQ(
        `Konusning asos radiusi ${r} sm, yasovchisi ${l} sm bo‘lsa, uning hajmini toping.`,
        fmtPi(V) + ' sm³',
        ['288π sm³', '60π sm³', '120π sm³'],
        2.2,
        `Balandlik h = √(${l}² − ${r}²) = ${h} sm. Hajm: V = (1/3)πr²h = (1/3)π·36·8 = ${fmtPi(V)} sm³.`,
        s++
      ));
    }
    {
      const r = 5, l = 13;
      const Slat = frac(r * l, 1); // 65π
      qs.push(makeQ(
        `Konusning asos radiusi ${r} sm, yasovchisi ${l} sm bo‘lsa, yon sirtining yuzini toping.`,
        fmtPi(Slat) + ' sm²',
        ['60π sm²', '90π sm²', '130π sm²'],
        1.3,
        `S_yon = πrl = π · ${r} · ${l} = ${fmtPi(Slat)} sm².`,
        s++
      ));
    }
    // 37.3: Sphere volume and surface area
    {
      const r = 3;
      const V = frac(4 * r * r * r, 3); // 36π
      qs.push(makeQ(
        `Radiusi ${r} sm bo‘lgan sharning hajmini toping.`,
        fmtPi(V) + ' sm³',
        ['27π sm³', '18π sm³', '48π sm³'],
        1.3,
        `V = (4/3)πR³ = (4/3)π · 27 = ${fmtPi(V)} sm³.`,
        s++
      ));
    }
    {
      const S = 100; // 4πR^2 = 100π -> R = 5 -> V = 500π/3
      const V = frac(4 * 125, 3);
      qs.push(makeQ(
        `Sferaning sirt yuzi 100π sm² ga teng. Shu sfera bilan chegaralangan sharning hajmini toping.`,
        fmtPi(V) + ' sm³',
        ['250π/3 sm³', '125π sm³', '200π sm³'],
        2.2,
        `4πR² = 100π ⇒ R² = 25 ⇒ R = 5 sm. V = (4/3)π · 5³ = ${fmtPi(V)} sm³.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F38: Koordinatalar usuli va vektorlar (6 Qs)
  // =========================================================================
  {
    // 38.1: Distance between two points
    {
      const x1 = -2, y1 = 3, x2 = 4, y2 = 11;
      const d = Math.round(Math.hypot(x2 - x1, y2 - y1)); // 10
      qs.push(makeQ(
        `Tekislikda A(${fmtInt(x1)}; ${y1}) va B(${x2}; ${y2}) nuqtalar orasidagi masofani toping.`,
        fmtInt(d),
        ['8', '12', '14', '6'],
        1.3,
        `AB = √((${x2} − (${fmtInt(x1)}))² + (${y2} − ${y1})²) = √(36 + 64) = ${d}.`,
        s++
      ));
    }
    // 38.2: Midpoint sum of coordinates
    {
      const x1 = -5, y1 = 7, x2 = 11, y2 = -1;
      const mx = (x1 + x2) / 2; // 3
      const my = (y1 + y2) / 2; // 3 -> 6
      qs.push(makeQ(
        `A(${fmtInt(x1)}; ${y1}) va B(${x2}; ${fmtInt(y2)}) nuqtalarni tutashtiruvchi kesma o‘rtasi M(x; y) bo‘lsa, x + y ni toping.`,
        fmtInt(mx + my),
        ['3', '8', '4', '9'],
        1.3,
        `M((−5 + 11)/2; (7 − 1)/2) = M(3; 3). Yig‘indi: 3 + 3 = 6.`,
        s++
      ));
    }
    // 38.3: Dot product in 2D and 3D
    {
      const a = [3, -2, 5], b = [4, 1, -2];
      const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; // 12 - 2 - 10 = 0 -> change b[2]=-1 -> 12-2-5=5
      b[2] = -1;
      const dot2 = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      qs.push(makeQ(
        `a⃗(3; −2; 5) va b⃗(4; 1; −1) vektorlarning skalyar ko‘paytmasini toping.`,
        fmtInt(dot2),
        ['9', '−5', '15', '0'],
        1.3,
        `a⃗ · b⃗ = 3·4 + (−2)·1 + 5·(−1) = 12 − 2 − 5 = ${dot2}.`,
        s++
      ));
    }
    // 38.4: Orthogonality parameter k
    {
      // a(k; 3; -2) ⊥ b(4; -2; 5) -> 4k - 6 - 10 = 0 -> k = 4
      qs.push(makeQ(
        `k ning qanday qiymatida a⃗(k; 3; −2) va b⃗(4; −2; 5) vektorlar o‘zaro perpendikulyar bo‘ladi?`,
        '4',
        ['−4', '2', '3', '−2'],
        1.3,
        `Perpendikulyarlik sharti a⃗ · b⃗ = 0: 4k − 6 − 10 = 0 ⇒ 4k = 16 ⇒ k = 4.`,
        s++
      ));
    }
    // 38.5: Vector length |2a - b|
    {
      // a(2; 1), b(1; -2) -> 2a - b = (3; 4) -> length = 5
      qs.push(makeQ(
        `a⃗(2; 1) va b⃗(1; −2) vektorlar berilgan bo‘lsa, |2a⃗ − b⃗| uzunligini toping.`,
        '5',
        ['√13', '7', '√29', '4'],
        2.2,
        `2a⃗ − b⃗ = (4 − 1; 2 − (−2)) = (3; 4). Uzunlik: √(3² + 4²) = √25 = 5.`,
        s++
      ));
    }
    // 38.6: Collinearity parameter
    {
      // a(3; -6) and b(k; 4) collinear -> 3/k = -6/4 -> k = -2
      qs.push(makeQ(
        `k ning qanday qiymatida a⃗(3; −6) va b⃗(k; 4) vektorlar kollinear bo‘ladi?`,
        '−2',
        ['2', '−8', '8', '−1'],
        1.3,
        `Kollinearlik sharti: 3/k = −6/4 ⇒ −6k = 12 ⇒ k = −2.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F39: To‘plamlar va kombinatorika (6 Qs)
  // =========================================================================
  {
    // 39.1: Inclusion-exclusion |A ∪ B|
    {
      const tot = 32, eng = 20, math = 18, none = 4;
      const both = eng + math - (tot - none); // 38 - 28 = 10
      qs.push(makeQ(
        `Sinfdagi ${tot} nafar o‘quvchidan ${eng} nafari ingliz tili, ${math} nafari matematika to‘garagiga qatnashadi. ${none} nafar o‘quvchi hech qaysi to‘garakka bormasa, necha nafar o‘quvchi ikkala to‘garakka ham qatnashadi?`,
        fmtInt(both),
        ['8', '12', '14', '6'],
        1.3,
        `Hech bo‘lmaganda bittasiga qatnashuvchilar: ${tot} − ${none} = ${tot - none}. Ikkalasiga: ${eng} + ${math} − ${tot - none} = ${both} nafar.`,
        s++
      ));
    }
    // 39.2: Combinations C(n, k)
    {
      const ans = nCr(9, 3); // 84
      qs.push(makeQ(
        `9 nafar o‘quvchidan 3 kishilik navbatchilar guruhini necha xil usul bilan tanlash mumkin?`,
        fmtInt(ans),
        [fmtInt(nPr(9, 3)), '72', '126', '27'],
        1.3,
        `Tartib muhim emas: C(9, 3) = (9 · 8 · 7) / (3 · 2 · 1) = ${ans}.`,
        s++
      ));
    }
    // 39.3: Permutations A(n, k)
    {
      const ans = nPr(7, 3); // 210
      qs.push(makeQ(
        `7 nafar sportchidan oltin, kumush va bronza medallarini necha xil usulda taqsimlash mumkin?`,
        fmtInt(ans),
        [fmtInt(nCr(7, 3)), '120', '343', '42'],
        1.3,
        `Tartib muhim: A(7, 3) = 7 · 6 · 5 = ${ans}.`,
        s++
      ));
    }
    // 39.4: Handshakes C(n, 2)
    {
      const n = 12;
      const ans = nCr(n, 2); // 66
      qs.push(makeQ(
        `Uchrashuvda ${n} kishi qatnashdi va ularning har biri qolgan barcha bilan bir martadan qo‘l berib ko‘rishdi. Jami nechta qo‘l siqishish bo‘ldi?`,
        fmtInt(ans),
        ['132', '60', '72', '144'],
        1.3,
        `C(${n}, 2) = (${n} · ${n - 1}) / 2 = ${ans}.`,
        s++
      ));
    }
    // 39.5: Committee with boys and girls C(m,2)*C(w,2)
    {
      const ans = nCr(6, 2) * nCr(5, 2); // 15 * 10 = 150
      qs.push(makeQ(
        `6 nafar o‘g‘il bola va 5 nafar qiz boladan tarkibida 2 o‘g‘il va 2 qiz bo‘lgan 4 kishilik jamoani necha xil usulda tuzish mumkin?`,
        fmtInt(ans),
        ['25', '300', '120', '180'],
        2.2,
        `C(6, 2) · C(5, 2) = 15 · 10 = ${ans}.`,
        s++
      ));
    }
    // 39.6: Distinct 3-digit numbers with distinct digits from set {1,2,3,4,5}
    {
      const ans = 5 * 4 * 3; // 60
      qs.push(makeQ(
        `1, 2, 3, 4, 5 raqamlari yordamida raqamlari takrorlanmaydigan nechta uch xonali son tuzish mumkin?`,
        fmtInt(ans),
        ['125', '120', '45', '30'],
        1.3,
        `A(5, 3) = 5 · 4 · 3 = ${ans} ta uch xonali son.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F40: Ehtimollik nazariyasi (6 Qs)
  // =========================================================================
  {
    // 40.1: Single die probability
    {
      const ans = frac(2, 6); // 1/3
      qs.push(makeQ(
        `O‘yin kubigi bir marta tashlandi. 4 dan katta son tushishi ehtimolini toping.`,
        fmtF(ans),
        ['1/2', '1/6', '2/3'],
        1.3,
        `Qulay natijalar: {5, 6} — 2 ta. Jami: 6 ta. P = 2/6 = ${fmtF(ans)}.`,
        s++
      ));
    }
    // 40.2: Two dice sum equals k
    {
      let fav = 0;
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === 9) fav++;
      const ans = frac(fav, 36); // 4/36 = 1/9
      qs.push(makeQ(
        `Ikkita o‘yin kubigi bir vaqtda tashlandi. Tushgan ochkolar yig‘indisi 9 ga teng bo‘lish ehtimolini toping.`,
        fmtF(ans),
        ['1/6', '1/12', '5/36'],
        2.2,
        `Yig‘indi 9 bo‘ladigan juftliklar: (3,6), (4,5), (5,4), (6,3) — 4 ta. P = 4/36 = ${fmtF(ans)}.`,
        s++
      ));
    }
    // 40.3: Drawing 1 ball from urn
    {
      const r = 5, w = 7, b = 3;
      const tot = r + w + b;
      const ans = frac(r + b, tot); // 8/15
      qs.push(makeQ(
        `Qutida ${r} ta qizil, ${w} ta oq va ${b} ta ko‘k shar bor. Tavakkaliga olingan bitta sharning oq emasligi ehtimolini toping.`,
        fmtF(ans),
        ['7/15', '1/3', '2/5'],
        1.3,
        `Oq bo‘lmagan sharlar: ${r} + ${b} = ${r + b} ta. Jami: ${tot} ta. P = ${r + b}/${tot} = ${fmtF(ans)}.`,
        s++
      ));
    }
    // 40.4: Drawing 2 balls both of same color without replacement
    {
      const red = 4, blue = 6; // both red: C(4,2)/C(10,2) = 6/45 = 2/15
      const ans = frac(nCr(red, 2), nCr(red + blue, 2));
      qs.push(makeQ(
        `Qutida ${red} ta qizil va ${blue} ta ko‘k shar bor. Bir vaqtda tavakkaliga 2 ta shar olinganda, ularning ikkalasi ham qizil bo‘lish ehtimolini toping.`,
        fmtF(ans),
        ['4/25', '1/3', '1/5'],
        2.2,
        `C(${red}, 2) = ${nCr(red, 2)}, C(${red + blue}, 2) = ${nCr(red + blue, 2)}. P = ${nCr(red, 2)}/${nCr(red + blue, 2)} = ${fmtF(ans)}.`,
        s++
      ));
    }
    // 40.5: Three coins tossed -> exactly 2 heads
    {
      const ans = frac(nCr(3, 2), 8); // 3/8
      qs.push(makeQ(
        `Tanga 3 marta tashlandi. Gerb tomoni roppa-rosa 2 marta tushishi ehtimolini toping.`,
        fmtF(ans),
        ['1/4', '1/2', '1/8'],
        1.3,
        `Jami natijalar: 2³ = 8. Qulay natijalar: C(3, 2) = 3 ta. P = ${fmtF(ans)}.`,
        s++
      ));
    }
    // 40.6: Probability divisible by 5 among 2-digit numbers
    {
      let fav = 0;
      let tot = 0;
      for (let n = 10; n <= 99; n++) {
        tot++;
        if (n % 5 === 0) fav++;
      }
      const ans = frac(fav, tot); // 18/90 = 1/5
      qs.push(makeQ(
        `Ikki xonali natural sonlar orasidan tavakkaliga bittasi tanlandi. Shu sonning 5 ga karrali bo‘lish ehtimolini toping.`,
        fmtF(ans),
        ['1/4', '1/10', '9/50'],
        1.3,
        `Ikki xonali sonlar ${tot} ta, 5 ga bo‘linadiganlari ${fav} ta. P = ${fav}/${tot} = ${fmtF(ans)}.`,
        s++
      ));
    }
  }

  return qs;
}
