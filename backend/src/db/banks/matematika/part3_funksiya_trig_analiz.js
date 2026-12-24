import {
  frac, addF, subF, mulF, divF,
  fmtInt, fmtDec, fmtF, fmtPi, fmtPoly2, fmtPoly3, fmtLinear,
  intDistractors, makeQ
} from './helpers.js';

export function buildPart3() {
  const qs = [];
  let s = 201;

  // =========================================================================
  // F21: Funksiyaning aniqlanish sohasi (7 Qs)
  // =========================================================================
  {
    // 21.1: y = sqrt(a - x) + sqrt(x - b) -> integer count or interval
    const dom1 = [
      { a: 7, b: 2 },   // [2; 7] -> 6 ints
      { a: 5, b: -3 }   // [-3; 5] -> 9 ints
    ];
    for (const { a, b } of dom1) {
      const cnt = a - b + 1;
      qs.push(makeQ(
        `f(x) = √(${a} − x) + √(x ${b < 0 ? `+ ${Math.abs(b)}` : `− ${b}`}) funksiyaning aniqlanish sohasiga tegishli butun sonlar nechta?`,
        fmtInt(cnt),
        [fmtInt(cnt - 1), fmtInt(cnt + 1), fmtInt(cnt - 2), fmtInt(cnt + 2)],
        1.3,
        `${a} − x ≥ 0 va x ≥ ${fmtInt(b)} ⇒ x ∈ [${fmtInt(b)}; ${a}]. Butun sonlar soni: ${a} − (${fmtInt(b)}) + 1 = ${cnt} ta.`,
        s++
      ));
    }

    // 21.2: y = 1 / sqrt(a*x - b) -> smallest integer in domain
    const dom2 = [
      { a: 2, b: 7 },  // x > 3.5 -> min int = 4
      { a: 3, b: 5 }   // x > 1.66 -> min int = 2
    ];
    for (const { a, b } of dom2) {
      const minInt = Math.floor(b / a) + 1;
      qs.push(makeQ(
        `y = 1 / √(${fmtLinear(a, -b)}) funksiyaning aniqlanish sohasidagi eng kichik butun sonni toping.`,
        fmtInt(minInt),
        [fmtInt(minInt - 1), fmtInt(minInt + 1), fmtInt(minInt - 2), fmtInt(minInt + 2)],
        1.3,
        `Maxraj ildiz ostida bo‘lgani uchun ${fmtLinear(a, -b)} > 0 ⇒ x > ${fmtF(frac(b, a))}. Eng kichik butun son: ${minInt}.`,
        s++
      ));
    }

    // 21.3: y = ln(ax - b) + sqrt(c - x) -> integer count
    const dom3 = [
      { a: 1, b: 1, c: 6 },   // (1; 6] -> 2,3,4,5,6 -> 5 ints
      { a: 1, b: -2, c: 5 }   // (-2; 5] -> -1,0,1,2,3,4,5 -> 7 ints
    ];
    for (const { a, b, c } of dom3) {
      const low = Math.floor(b / a);
      const cnt = c - low;
      qs.push(makeQ(
        `y = ln(${fmtLinear(a, -b)}) + √(${c} − x) funksiyaning aniqlanish sohasida nechta butun son bor?`,
        fmtInt(cnt),
        [fmtInt(cnt + 1), fmtInt(cnt - 1), fmtInt(cnt + 2), fmtInt(Math.max(1, cnt - 2))],
        2.2,
        `${fmtLinear(a, -b)} > 0 ⇒ x > ${fmtInt(b)} va ${c} − x ≥ 0 ⇒ x ≤ ${c}. Oraliq (${fmtInt(b)}; ${c}], unda ${cnt} ta butun son bor.`,
        s++
      ));
    }

    // 21.4: y = (x + 1) / (x^2 - 9) excluded values count / sum of positive
    {
      qs.push(makeQ(
        `y = √(16 − x²) / (x − 2) funksiyaning aniqlanish sohasidagi barcha butun sonlar yig‘indisini toping.`,
        '−2',
        ['0', '2', '4', '−4'],
        2.2,
        `16 − x² ≥ 0 ⇒ x ∈ [−4; 4], x ≠ 2. [−4; 4] dagi butun sonlar yig‘indisi 0, undan 2 ni ayirsak: 0 − 2 = −2.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F22: Qiymatlar to‘plami va parabola uchi (7 Qs)
  // =========================================================================
  {
    // 22.1: Vertex y0 (min or max value) of parabola y = ax^2 + bx + c
    const paras = [
      { a: 1, b: -6, c: 11, ask: 'eng kichik qiymati' },     // min at x=3 -> 2
      { a: -1, b: 4, c: 5, ask: 'eng katta qiymati' },       // max at x=2 -> 9
      { a: 2, b: -8, c: 3, ask: 'eng kichik qiymati' },      // min at x=2 -> -5
      { a: -2, b: 12, c: -10, ask: 'eng katta qiymati' }     // max at x=3 -> 8
    ];
    for (const { a, b, c, ask } of paras) {
      const x0 = -b / (2 * a);
      const y0 = a * x0 * x0 + b * x0 + c;
      qs.push(makeQ(
        `f(x) = ${fmtPoly2(a, b, c)} funksiyaning ${ask}ni toping.`,
        fmtInt(y0),
        intDistractors(y0, [2, -2, 3, -4, x0 - y0 === 0 ? 5 : x0 - y0], true),
        1.3,
        `Parabola uchi x₀ = −b/(2a) = ${fmtInt(x0)}. y₀ = f(${fmtInt(x0)}) = ${fmtInt(y0)}.`,
        s++
      ));
    }

    // 22.2: Sum of vertex coordinates x0 + y0
    const vSum = [
      { a: 1, b: -4, c: 7 },   // (2; 3) -> 5
      { a: -1, b: -6, c: -4 }  // (-3; 5) -> 2
    ];
    for (const { a, b, c } of vSum) {
      const x0 = -b / (2 * a);
      const y0 = a * x0 * x0 + b * x0 + c;
      const sum = x0 + y0;
      qs.push(makeQ(
        `y = ${fmtPoly2(a, b, c)} parabola uchining koordinatalari yig‘indisi x₀ + y₀ ni toping.`,
        fmtInt(sum),
        intDistractors(sum, [1, -1, 2, -2], true),
        1.3,
        `x₀ = −(${fmtInt(b)})/(2·${fmtInt(a)}) = ${fmtInt(x0)}, y₀ = ${fmtInt(y0)}. Yig‘indi: ${fmtInt(sum)}.`,
        s++
      ));
    }

    // 22.3: Range of trig linear function y = a sin(x) + b
    {
      const a = 4, b = -3;
      const lo = b - a, hi = b + a;
      qs.push(makeQ(
        `y = ${a}sin(x) − ${Math.abs(b)} funksiyaning qiymatlar to‘plamini toping.`,
        `[${fmtInt(lo)}; ${hi}]`,
        [`[${fmtInt(-a)}; ${a}]`, `[${fmtInt(lo + 1)}; ${hi - 1}]`, `[${fmtInt(b - 1)}; ${Math.abs(b) + 1}]`, `[−1; ${hi}]`],
        1.3,
        `−1 ≤ sin(x) ≤ 1 ⇒ −${a} ≤ ${a}sin(x) ≤ ${a} ⇒ ${fmtInt(lo)} ≤ y ≤ ${hi}.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F23: Murakkab, teskari va juft/toq funksiyalar (7 Qs)
  // =========================================================================
  {
    // 23.1: Composite function f(g(x0))
    const comp = [
      { fDesc: 'f(x) = 2x + 3', gDesc: 'g(x) = x² − 1', x0: 3, val: 2 * (3 * 3 - 1) + 3 },
      { fDesc: 'f(x) = x² − 4', gDesc: 'g(x) = 3x − 2', x0: 2, val: (3 * 2 - 2) ** 2 - 4 },
      { fDesc: 'f(x) = 3x − 5', gDesc: 'g(x) = 2x + 1', x0: 4, val: 3 * (2 * 4 + 1) - 5 }
    ];
    for (const c of comp) {
      qs.push(makeQ(
        `Agar ${c.fDesc} va ${c.gDesc} bo‘lsa, f(g(${c.x0})) ning qiymatini toping.`,
        fmtInt(c.val),
        intDistractors(c.val, [2, -2, 4, -5], true),
        1.3,
        `Avval g(${c.x0}) ni hisoblab, so‘ngra f ga qo‘yamiz: f(g(${c.x0})) = ${fmtInt(c.val)}.`,
        s++
      ));
    }

    // 23.2: Inverse function f^(-1)(y0) for linear f(x) = kx + b
    const inv = [
      { k: 3, b: -5, y0: 16 },  // x = 7
      { k: 4, b: 3, y0: -9 }    // x = -3
    ];
    for (const { k, b, y0 } of inv) {
      const x = (y0 - b) / k;
      qs.push(makeQ(
        `f(x) = ${fmtLinear(k, b)} funksiya berilgan bo‘lsa, f⁻¹(${fmtInt(y0)}) ning qiymatini toping.`,
        fmtInt(x),
        intDistractors(x, [1, -1, 2, k * y0 + b - x], true),
        1.3,
        `f⁻¹(${fmtInt(y0)}) = x ⇔ ${fmtLinear(k, b)} = ${fmtInt(y0)} ⇒ x = ${fmtInt(x)}.`,
        s++
      ));
    }

    // 23.3: Even / Odd function evaluation
    {
      // f even, g odd: f(3)=5, g(3)=-4 -> 2*f(-3) - 3*g(-3) = 2*5 - 3*(4) = -2
      qs.push(makeQ(
        `f(x) juft, g(x) toq funksiya bo‘lsin. Agar f(3) = 5 va g(3) = −4 bo‘lsa, 2f(−3) − 3g(−3) ni toping.`,
        '−2',
        ['22', '−22', '2', '10'],
        2.2,
        `Juft: f(−3) = f(3) = 5. Toq: g(−3) = −g(3) = 4. Natija: 2·5 − 3·4 = 10 − 12 = −2.`,
        s++
      ));
    }
    {
      // f odd: f(2)=7 -> f(-2) + 3f(0) = -7 + 0 = -7
      qs.push(makeQ(
        `f(x) barcha haqiqiy sonlarda aniqlangan toq funksiya. Agar f(2) = 7 bo‘lsa, 2f(−2) + 5f(0) ifodaning qiymatini toping.`,
        '−14',
        ['14', '−9', '0', '−7'],
        1.3,
        `Toq funksiya uchun f(−2) = −f(2) = −7 va f(0) = 0. Demak: 2·(−7) + 5·0 = −14.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F24: Trigonometrik qiymatlar va asosiy ayniyatlar (7 Qs)
  // =========================================================================
  {
    // 24.1: Pythagorean triples for sin, cos, tg, sin(2α), cos(2α)
    const trigCases = [
      { q: 'Agar sin α = 3/5 va π/2 < α < π bo‘lsa, cos α ni toping.', c: '−4/5', d: ['4/5', '−3/4', '3/4'], e: 'II chorakda cos α < 0: cos α = −√(1 − 9/25) = −4/5.', p: 1.3 },
      { q: 'Agar cos α = −5/13 va π < α < 3π/2 bo‘lsa, tg α ni toping.', c: '12/5', d: ['−12/5', '5/12', '−5/12'], e: 'III chorakda sin α = −12/13, tg α = (−12/13)/(−5/13) = 12/5.', p: 1.3 },
      { q: 'Agar sin α = 4/5 va 0 < α < π/2 bo‘lsa, sin 2α ni toping.', c: '24/25', d: ['12/25', '7/25', '16/25'], e: 'cos α = 3/5. sin 2α = 2·(4/5)·(3/5) = 24/25.', p: 1.3 },
      { q: 'Agar cos α = 3/5 bo‘lsa, cos 2α ning qiymatini toping.', c: '−7/25', d: ['7/25', '18/25', '−18/25'], e: 'cos 2α = 2cos²α − 1 = 2·(9/25) − 1 = 18/25 − 1 = −7/25.', p: 1.3 },
      { q: 'Agar tg α = 2 bo‘lsa, (3sin α − cos α) / (sin α + 2cos α) ifodaning qiymatini toping.', c: '5/4', d: ['7/4', '1', '5/2'], e: 'Surat va maxrajni cos α ga bo‘lamiz: (3tg α − 1)/(tg α + 2) = (6 − 1)/(2 + 2) = 5/4.', p: 2.2 },
      { q: 'Agar sin α + cos α = 1,2 bo‘lsa, sin 2α ning qiymatini toping.', c: '0,44', d: ['0,22', '0,56', '0,6'], e: 'Kvadratga oshirsak: 1 + sin 2α = 1,44 ⇒ sin 2α = 0,44.', p: 2.2 },
      { q: 'Agar ctg α = −3 va π/2 < α < π bo‘lsa, 1 / sin²α ning qiymatini toping.', c: '10', d: ['8', '9', '1/10'], e: '1 + ctg²α = 1/sin²α = 1 + (−3)² = 10.', p: 1.3 }
    ];
    for (const t of trigCases) {
      qs.push(makeQ(t.q, t.c, t.d, t.p, t.e, s++));
    }
  }

  // =========================================================================
  // F25: Qo‘shish, ikkilangan va keltirish formulalari (7 Qs)
  // =========================================================================
  {
    const trigF = [
      { q: 'Hisoblang: sin 22° · cos 38° + cos 22° · sin 38°', c: '√3/2', d: ['1/2', '√2/2', '1'], e: 'sin(22° + 38°) = sin 60° = √3/2.', p: 1.3 },
      { q: 'Hisoblang: cos 70° · cos 40° + sin 70° · sin 40°', c: '√3/2', d: ['1/2', '√2/2', '0'], e: 'cos(70° − 40°) = cos 30° = √3/2.', p: 1.3 },
      { q: 'Hisoblang: 2 · sin 15° · cos 15°', c: '1/2', d: ['√3/2', '√2/2', '1/4'], e: 'sin(2·15°) = sin 30° = 1/2.', p: 1.3 },
      { q: 'Hisoblang: cos²15° − sin²15°', c: '√3/2', d: ['1/2', '√2/2', '−1/2'], e: 'cos(2·15°) = cos 30° = √3/2.', p: 1.3 },
      { q: 'Hisoblang: (tg 20° + tg 25°) / (1 − tg 20° · tg 25°)', c: '1', d: ['√3', '√3/3', '0'], e: 'tg(20° + 25°) = tg 45° = 1.', p: 1.3 },
      { q: 'Hisoblang: sin 150° + cos 120° − tg 135°', c: '1', d: ['0', '−1', '2'], e: 'sin 150° = 1/2, cos 120° = −1/2, tg 135° = −1. Natija: 1/2 − 1/2 − (−1) = 1.', p: 2.2 },
      { q: 'Hisoblang: 4 · sin(π/12) · cos(π/12) · cos(π/6)', c: '√3/2', d: ['1/2', '1', '√3/4'], e: '2·sin(π/6)·cos(π/6) = sin(π/3) = √3/2.', p: 2.2 }
    ];
    for (const t of trigF) {
      qs.push(makeQ(t.q, t.c, t.d, t.p, t.e, s++));
    }
  }

  // =========================================================================
  // F26: Trigonometrik tenglamalar (7 Qs)
  // =========================================================================
  {
    const trigEq = [
      { q: 'sin(2x) = 1/2 tenglamaning [0; π] kesmada nechta ildizi bor?', c: '2', d: ['1', '3', '4'], e: '2x ∈ [0; 2π]: 2x = π/6 va 5π/6 ⇒ x = π/12 va 5π/12. Jami 2 ta.', p: 2.2 },
      { q: 'cos(x) = −1/2 tenglamaning [0; 2π] kesmadagi ildizlari yig‘indisini toping.', c: '2π', d: ['π', '4π/3', '3π'], e: 'Ildizlar: 2π/3 va 4π/3. Yig‘indi: 6π/3 = 2π.', p: 2.2 },
      { q: 'tg(x) = √3 tenglamaning eng kichik musbat ildizini toping.', c: 'π/3', d: ['π/6', 'π/4', '2π/3'], e: 'tg x = √3 ⇒ x = π/3 + πk. Eng kichik musbat ildiz: π/3.', p: 1.3 },
      { q: 'sin(x) = −1 tenglamaning [0; 4π] kesmada nechta ildizi bor?', c: '2', d: ['1', '3', '4'], e: 'x = 3π/2 va 7π/2. Jami 2 ta ildiz.', p: 1.3 },
      { q: '2cos(x) − √2 = 0 tenglamaning eng kichik musbat ildizini toping.', c: 'π/4', d: ['π/3', 'π/6', '3π/4'], e: 'cos x = √2/2 ⇒ eng kichik musbat ildiz: π/4.', p: 1.3 },
      { q: 'cos(3x) = 0 tenglamaning [0; π] kesmada nechta ildizi bor?', c: '3', d: ['1', '2', '4'], e: '3x ∈ [0; 3π]: 3x = π/2, 3π/2, 5π/2 ⇒ 3 ta ildiz.', p: 2.2 },
      { q: '2sin²x − sin x = 0 tenglamaning [0; π] kesmada nechta ildizi bor?', c: '4', d: ['2', '3', '5'], e: 'sin x = 0 (x = 0, π) yoki sin x = 1/2 (x = π/6, 5π/6). Jami 4 ta ildiz.', p: 2.2 }
    ];
    for (const t of trigEq) {
      qs.push(makeQ(t.q, t.c, t.d, t.p, t.e, s++));
    }
  }

  // =========================================================================
  // F27: Hosila hisoblash (6 Qs)
  // =========================================================================
  {
    // 27.1: Polynomial f'(x0)
    const polyD = [
      { a: 1, b: -3, c: 4, d: -5, x0: 2 },   // 3x^2 - 6x + 4 at 2 = 4
      { a: 2, b: 1, c: -5, d: 7, x0: 1 }     // 6x^2 + 2x - 5 at 1 = 3
    ];
    for (const p of polyD) {
      const val = 3 * p.a * p.x0 * p.x0 + 2 * p.b * p.x0 + p.c;
      qs.push(makeQ(
        `f(x) = ${fmtPoly3(p.a, p.b, p.c, p.d)} funksiya uchun f′(${p.x0}) ni toping.`,
        fmtInt(val),
        intDistractors(val, [2, -2, 3, -4], true),
        1.3,
        `f′(x) = ${fmtPoly2(3 * p.a, 2 * p.b, p.c)}. x = ${p.x0} qo‘ysak: f′(${p.x0}) = ${fmtInt(val)}.`,
        s++
      ));
    }

    // 27.2: Quotient, product, chain, trig/exp/ln derivatives
    const moreD = [
      { q: 'f(x) = (2x + 1)/(x − 1) bo‘lsa, f′(2) ni toping.', c: '−3', d: ['3', '−1', '1'], e: 'f′(x) = (2(x−1) − (2x+1))/(x−1)² = −3/(x−1)². f′(2) = −3.', p: 2.2 },
      { q: 'f(x) = (3x − 2)⁴ bo‘lsa, f′(1) ni toping.', c: '12', d: ['4', '6', '24'], e: 'f′(x) = 4(3x−2)³·3 = 12(3x−2)³. f′(1) = 12·1³ = 12.', p: 2.2 },
      { q: 'f(x) = e^(2x) + 3x bo‘lsa, f′(0) ni toping.', c: '5', d: ['4', '3', '2'], e: 'f′(x) = 2e^(2x) + 3. f′(0) = 2·1 + 3 = 5.', p: 1.3 },
      { q: 'f(x) = sin(3x) − 2cos(x) bo‘lsa, f′(0) ni toping.', c: '3', d: ['1', '−3', '2'], e: 'f′(x) = 3cos(3x) + 2sin(x). f′(0) = 3·1 + 0 = 3.', p: 1.3 }
    ];
    for (const d of moreD) {
      qs.push(makeQ(d.q, d.c, d.d, d.p, d.e, s++));
    }
  }

  // =========================================================================
  // F28: Urinma tenglamasi va burchak koeffitsienti (6 Qs)
  // =========================================================================
  {
    // 28.1: Slope k of tangent line
    const tan1 = [
      { a: 1, b: -4, c: 5, x0: 3 },   // k = 2(3)-4 = 2
      { a: 2, b: 1, c: -3, x0: 1 }    // k = 4(1)+1 = 5
    ];
    for (const t of tan1) {
      const k = 2 * t.a * t.x0 + t.b;
      qs.push(makeQ(
        `y = ${fmtPoly2(t.a, t.b, t.c)} egri chiziqqa x₀ = ${t.x0} nuqtada o‘tkazilgan urinmaning burchak koeffitsientini toping.`,
        fmtInt(k),
        intDistractors(k, [1, -1, 2, -2], true),
        1.3,
        `k = y′(${t.x0}). y′(x) = ${fmtLinear(2 * t.a, t.b)} ⇒ k = ${fmtInt(k)}.`,
        s++
      ));
    }

    // 28.2: y-intercept b of tangent line y = kx + b
    const tan2 = [
      { a: 1, b: 2, c: 1, x0: 2 },   // y0=9, k=6, y=6x-3 -> b=-3
      { a: 1, b: -3, c: 4, x0: 3 }   // y0=4, k=3, y=3x-5 -> b=-5
    ];
    for (const t of tan2) {
      const y0 = t.a * t.x0 * t.x0 + t.b * t.x0 + t.c;
      const k = 2 * t.a * t.x0 + t.b;
      const intercept = y0 - k * t.x0;
      qs.push(makeQ(
        `y = ${fmtPoly2(t.a, t.b, t.c)} funksiyaga x₀ = ${t.x0} nuqtada o‘tkazilgan urinma Oy o‘qini qaysi ordinatada kesadi?`,
        fmtInt(intercept),
        intDistractors(intercept, [2, -2, 3, y0 - intercept], true),
        2.2,
        `y₀ = ${y0}, k = y′(${t.x0}) = ${k}. Urinma: y = ${k}(x − ${t.x0}) + ${y0} = ${k}x ${intercept < 0 ? `− ${Math.abs(intercept)}` : `+ ${intercept}`}. Ordinata: ${fmtInt(intercept)}.`,
        s++
      ));
    }

    // 28.3: Tangent line equation at x0
    {
      qs.push(makeQ(
        `y = x³ − 2x funksiyaga x₀ = 1 nuqtada o‘tkazilgan urinma tenglamasini toping.`,
        'y = x − 2',
        ['y = x + 2', 'y = 3x − 4', 'y = −x + 2'],
        2.2,
        `y(1) = −1, y′(x) = 3x² − 2 ⇒ y′(1) = 1. Urinma: y = 1·(x − 1) − 1 = x − 2.`,
        s++
      ));
    }
    {
      // Point where tangent is parallel to y = 5x + 1 on y = x^2 - 3x + 4
      qs.push(makeQ(
        `y = x² − 3x + 4 parabolaga qaysi x₀ nuqtada o‘tkazilgan urinma y = 5x + 1 to‘g‘ri chiziqqa parallel bo‘ladi?`,
        '4',
        ['2', '3', '5', '1'],
        2.2,
        `Parallellik sharti: y′(x₀) = 5 ⇒ 2x₀ − 3 = 5 ⇒ 2x₀ = 8 ⇒ x₀ = 4.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F29: Ekstremum va kesmadagi eng katta/kichik qiymat (6 Qs)
  // =========================================================================
  {
    const ext = [
      // f(x) = x^3 - 3x^2 + 2 -> f'=3x(x-2) -> x=0 (max=2), x=2 (min=-2)
      { q: 'f(x) = x³ − 3x² + 2 funksiyaning lokal minimum qiymatini toping.', c: '−2', d: ['2', '0', '−4'], e: 'f′(x) = 3x(x − 2) = 0 ⇒ x = 0 (maks) va x = 2 (min). f(2) = 8 − 12 + 2 = −2.', p: 2.2 },
      { q: 'f(x) = x³ − 3x + 5 funksiyaning lokal maksimum nuqtasini toping.', c: '−1', d: ['1', '0', '7'], e: 'f′(x) = 3x² − 3 = 0 ⇒ x = ±1. x = −1 da belgi + dan − ga o‘tadi (maksimum nuqtasi).', p: 2.2 },
      { q: 'f(x) = x³ − 6x² + 9x funksiyaning [0; 4] kesmadagi eng katta qiymatini toping.', c: '4', d: ['0', '3', '8'], e: 'f′(x) = 3(x−1)(x−3). f(0)=0, f(1)=4, f(3)=0, f(4)=4. Eng katta qiymat: 4.', p: 2.2 },
      { q: 'f(x) = x² − 6x + 10 funksiyaning [0; 5] kesmadagi eng kichik qiymatini toping.', c: '1', d: ['10', '5', '3'], e: 'f′(x) = 2x − 6 = 0 ⇒ x = 3 ∈ [0; 5]. f(3) = 9 − 18 + 10 = 1.', p: 1.3 },
      { q: 'f(x) = x³ − 12x + 1 funksiyaning kritik nuqtalari yig‘indisini toping.', c: '0', d: ['2', '−2', '4'], e: 'f′(x) = 3x² − 12 = 0 ⇒ x = ±2. Yig‘indi: 2 + (−2) = 0.', p: 1.3 },
      { q: 'f(x) = 2x³ − 9x² + 12x − 1 funksiyaning lokal maksimum qiymatini toping.', c: '4', d: ['3', '1', '5'], e: 'f′(x) = 6(x−1)(x−2). Maksimum x = 1 da: f(1) = 2 − 9 + 12 − 1 = 4.', p: 2.2 }
    ];
    for (const e of ext) {
      qs.push(makeQ(e.q, e.c, e.d, e.p, e.e, s++));
    }
  }

  // =========================================================================
  // F30: Boshlang‘ich funksiya va aniq integral (6 Qs)
  // =========================================================================
  {
    const ints = [
      // ∫_0^3 (x^2 + 2x) dx = 9 + 9 = 18
      { q: 'Aniq integralni hisoblang: ∫₀³ (x² + 2x) dx', c: '18', d: ['15', '21', '12'], e: '[x³/3 + x²]₀³ = (27/3 + 9) − 0 = 9 + 9 = 18.', p: 2.2 },
      // ∫_1^3 (3x^2 - 2) dx = (27 - 6) - (1 - 2) = 22
      { q: 'Aniq integralni hisoblang: ∫₁³ (3x² − 2) dx', c: '22', d: ['20', '24', '18'], e: '[x³ − 2x]₁³ = (27 − 6) − (1 − 2) = 21 − (−1) = 22.', p: 2.2 },
      // ∫_0^π sin(x) dx = 2
      { q: 'Aniq integralni hisoblang: ∫₀^π sin(x) dx', c: '2', d: ['0', '1', '−2'], e: '[−cos x]₀^π = −cos π + cos 0 = 1 + 1 = 2.', p: 1.3 },
      // Area under y = 4 - x^2 on [-2; 2] = 32/3
      { q: 'y = 4 − x² parabola va y = 0 o‘qi bilan chegaralangan shakl yuzini toping.', c: '32/3', d: ['16/3', '8', '16'], e: '∫₋₂² (4 − x²) dx = 2[4x − x³/3]₀² = 2(8 − 8/3) = 32/3.', p: 2.2 },
      // ∫_0^2 (6x^2 + 4x + 1) dx = (16 + 8 + 2) = 26
      { q: 'Aniq integralni hisoblang: ∫₀² (6x² + 4x + 1) dx', c: '26', d: ['24', '28', '20'], e: '[2x³ + 2x² + x]₀² = 16 + 8 + 2 = 26.', p: 2.2 },
      // Primitive F(x) of f(x) = 3x^2 + 4x passing through (1; 6) -> F(x) = x^3 + 2x^2 + 3 -> F(2)=19
      { q: 'f(x) = 3x² + 4x funksiyaning F(1) = 6 shartni qanoatlantiruvchi boshlang‘ich funksiyasi uchun F(2) ni toping.', c: '19', d: ['16', '21', '15'], e: 'F(x) = x³ + 2x² + C. F(1) = 3 + C = 6 ⇒ C = 3. Demak, F(2) = 8 + 8 + 3 = 19.', p: 2.2 }
    ];
    for (const it of ints) {
      qs.push(makeQ(it.q, it.c, it.d, it.p, it.e, s++));
    }
  }

  return qs;
}
