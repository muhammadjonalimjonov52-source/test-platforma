import {
  gcd, lcm, gcdArr, lcmArr, frac, addF, subF, mulF, divF,
  fmtInt, fmtDec, fmtF, fmtMixed, repDecToFrac, fracToRepDec,
  modPow, numDivisors, sumDivisors, primeFactors, simplifySqrt,
  intDistractors, makeQ
} from './helpers.js';

export function buildPart1() {
  const qs = [];
  let s = 1;

  // =========================================================================
  // F1: EKUB va EKUK (7 Qs)
  // =========================================================================
  {
    // 1.1: EKUB(a, b) + EKUK(a, b)
    const pairs = [
      [24, 36],
      [48, 72]
    ];
    for (const [a, b] of pairs) {
      const g = gcd(a, b);
      const l = lcm(a, b);
      const ans = g + l;
      qs.push(makeQ(
        `EKUB(${a}, ${b}) + EKUK(${a}, ${b}) ifodaning qiymatini toping.`,
        fmtInt(ans),
        [fmtInt(l - g), fmtInt(l + 2 * g), fmtInt(g * l / g + g + 12), fmtInt(a + b + g)],
        1.3,
        `EKUB(${a}, ${b}) = ${g}, EKUK(${a}, ${b}) = ${l}. Yig‘indi: ${g} + ${l} = ${ans}.`,
        s++
      ));
    }

    // 1.2: Given EKUB and EKUK and one number, find the other
    const givens = [
      { g: 6, l: 180, a: 30 },
      { g: 12, l: 240, a: 48 }
    ];
    for (const { g, l, a } of givens) {
      const b = (g * l) / a;
      if (gcd(a, b) !== g || lcm(a, b) !== l) throw new Error('Invalid EKUB/EKUK given');
      qs.push(makeQ(
        `Ikki natural sonning eng katta umumiy bo‘luvchisi ${g} ga, eng kichik umumiy karralisi ${l} ga teng. Agar bu sonlardan biri ${a} bo‘lsa, ikkinchi sonni toping.`,
        fmtInt(b),
        intDistractors(b, [g, -g, 2 * g, a - b, -2 * g], false),
        1.3,
        `a · b = EKUB(a, b) · EKUK(a, b) formulaga ko‘ra: b = (${g} · ${l}) / ${a} = ${b}.`,
        s++
      ));
    }

    // 1.3: LCM of 3 numbers (meeting / bus schedule word problem)
    const triples = [
      { t: [12, 15, 20], ctx: 'Uchta avtobus bekati bir vaqtda jo‘nadi. Ular mos ravishda har 12, 15 va 20 daqiqada qaytib keladi. Necha daqiqadan keyin ular yana bir vaqtda uchrashadi?' },
      { t: [14, 21, 35], ctx: 'Uchta svetofor bir vaqtda yashil yondi. Ular mos ravishda har 14, 21 va 35 soniyada qaytadan yashil yonadi. Necha soniyadan keyin uchala svetofor yana bir vaqtda yashil yonadi?' }
    ];
    for (const { t, ctx } of triples) {
      const l = lcmArr(t);
      qs.push(makeQ(
        ctx,
        fmtInt(l),
        [fmtInt(l / 2), fmtInt(l + t[0]), fmtInt(t[0] + t[1] + t[2]), fmtInt(l * 2)],
        1.3,
        `EKUK(${t.join(', ')}) = ${l}. Demak, ${l} birlik vaqtdan keyin yana bir vaqtda takrorlanadi.`,
        s++
      ));
    }

    // 1.4: Minimum sum a+b given gcd and lcm
    {
      const g = 7;
      const m = 6; // coprime product of factors: 6 -> (1,6) sum 7, (2,3) sum 5
      const l = g * m; // 42
      const minSum = g * (2 + 3); // 35
      qs.push(makeQ(
        `Ikki natural sonning EKUBi ${g} ga, EKUKi esa ${l} ga teng. Bu sonlar yig‘indisining eng kichik qiymatini toping.`,
        fmtInt(minSum),
        [fmtInt(g * (1 + 6)), fmtInt(l), fmtInt(minSum - g), fmtInt(minSum + g)],
        2.2,
        `Sonlar ${g}x va ${g}y ko‘rinishida (EKUB(x, y) = 1), xy = ${l}/${g} = ${m}. O‘zaro tub juftliklar: (1, 6) va (2, 3). Eng kichik yig‘indi: ${g}·(2 + 3) = ${minSum}.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F2: Qoldiqli bo‘lish va oxirgi raqam (7 Qs)
  // =========================================================================
  {
    // 2.1: Last digit of a^n
    const powCases = [
      [7, 2025],
      [3, 199],
      [8, 123]
    ];
    for (const [base, exp] of powCases) {
      const ans = modPow(base, exp, 10);
      const others = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== ans);
      const ds = [others[(exp) % others.length], others[(exp + 2) % others.length], others[(exp + 4) % others.length]];
      qs.push(makeQ(
        `${base}^${exp} soni qanday raqam bilan tugaydi?`,
        fmtInt(ans),
        ds.map(fmtInt),
        1.3,
        `${base} ning darajalari oxirgi raqamlari 4 davr bilan takrorlanadi. ${exp} ≡ ${exp % 4} (mod 4) bo‘lgani uchun oxirgi raqam ${ans} ga teng.`,
        s++
      ));
    }

    // 2.2: Remainder of a^n divided by m
    const modCases = [
      [2, 50, 7],
      [5, 34, 9]
    ];
    for (const [base, exp, mod] of modCases) {
      const rem = modPow(base, exp, mod);
      const cands = [];
      for (let r = 0; r < mod; r++) if (r !== rem) cands.push(fmtInt(r));
      qs.push(makeQ(
        `${base}^${exp} sonini ${mod} ga bo‘lgandagi qoldiqni toping.`,
        fmtInt(rem),
        cands,
        2.2,
        `Modulli arifmetikaga ko‘ra ${base}^${exp} ≡ ${rem} (mod ${mod}). Demak, qoldiq ${rem} ga teng.`,
        s++
      ));
    }

    // 2.3: Quotient and remainder word problem
    const qrCases = [
      { d: 13, q: 17, r: 9 },
      { d: 19, q: 12, r: 15 }
    ];
    for (const { d, q, r } of qrCases) {
      const n = d * q + r;
      qs.push(makeQ(
        `Natural sonni ${d} ga bo‘lganda to‘liqsiz bo‘linma ${q} ga, qoldiq esa ${r} ga teng bo‘ldi. Shu sonni toping.`,
        fmtInt(n),
        [fmtInt(d * q - r), fmtInt(d * (q + 1) + r - d + 2), fmtInt(n + d), fmtInt(n - r)],
        1.3,
        `n = d · q + r = ${d} · ${q} + ${r} = ${d * q} + ${r} = ${n}.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F3: Bo‘linish belgilari (7 Qs)
  // =========================================================================
  {
    // 3.1: 4-digit number divisible by 9
    const div9 = [
      { pat: '5a74', knownSum: 5 + 7 + 4 },
      { pat: '83a6', knownSum: 8 + 3 + 6 }
    ];
    for (const { pat, knownSum } of div9) {
      const a = (9 - (knownSum % 9)) % 9;
      qs.push(makeQ(
        `To‘rt xonali ${pat} soni 9 ga qoldiqsiz bo‘linishi uchun a raqami nechaga teng bo‘lishi kerak?`,
        fmtInt(a),
        [fmtInt((a + 3) % 10), fmtInt((a + 6) % 10), fmtInt((a + 1) % 10), fmtInt((a + 5) % 10)],
        1.3,
        `9 ga bo‘linish belgisi bo‘yicha raqamlar yig‘indisi ${knownSum} + a soni 9 ga karrali bo‘lishi kerak. Demak, a = ${a}.`,
        s++
      ));
    }

    // 3.2: 5-digit number divisible by 11
    const div11 = [
      { d: [4, null, 7, 2, 5], pat: '4a725' },
      { d: [6, 3, null, 8, 1], pat: '63a81' }
    ];
    for (const { d, pat } of div11) {
      let aFound = -1;
      for (let a = 0; a <= 9; a++) {
        const arr = d.map((x) => (x === null ? a : x));
        const val = Number(arr.join(''));
        if (val % 11 === 0) {
          aFound = a;
          break;
        }
      }
      qs.push(makeQ(
        `Besh xonali ${pat} soni 11 ga qoldiqsiz bo‘linishi uchun a raqamini toping.`,
        fmtInt(aFound),
        [fmtInt((aFound + 2) % 10), fmtInt((aFound + 5) % 10), fmtInt((aFound + 7) % 10), fmtInt((aFound + 1) % 10)],
        2.2,
        `11 ga bo‘linish belgisiga ko‘ra toq va juft o‘rindagi raqamlar yig‘indilari ayirmasi 11 ga bo‘linishi kerak. Tekshiruvdan a = ${aFound} kelib chiqadi.`,
        s++
      ));
    }

    // 3.3: Divisible by 45 (both 5 and 9) -> sum of a + b (take b = 0 or 5, ask max a+b)
    const div45 = [
      { pat: '3a6b', sumKnown: 9 },
      { pat: '7a2b', sumKnown: 9 }
    ];
    for (const { pat, sumKnown } of div45) {
      let maxSum = -1;
      let bestPair = [0, 0];
      for (const b of [0, 5]) {
        for (let a = 0; a <= 9; a++) {
          if ((sumKnown + a + b) % 9 === 0 && a + b > maxSum) {
            maxSum = a + b;
            bestPair = [a, b];
          }
        }
      }
      qs.push(makeQ(
        `To‘rt xonali ${pat} soni 45 ga qoldiqsiz bo‘linsa, a + b yig‘indining eng katta qiymatini toping.`,
        fmtInt(maxSum),
        intDistractors(maxSum, [-5, -9, 4, -2, 3], false),
        2.2,
        `45 = 5 · 9. b ∈ {0, 5}. Eng katta yig‘indi b = ${bestPair[1]}, a = ${bestPair[0]} bo‘lganda olinadi: a + b = ${maxSum}.`,
        s++
      ));
    }

    // 3.4: Count of 2-digit numbers divisible by 6 but not by 9
    {
      let cnt = 0;
      for (let n = 10; n <= 99; n++) {
        if (n % 6 === 0 && n % 9 !== 0) cnt++;
      }
      qs.push(makeQ(
        `Ikki xonali natural sonlar orasida 6 ga bo‘linadigan, lekin 9 ga bo‘linmaydigan nechta son bor?`,
        fmtInt(cnt),
        intDistractors(cnt, [5, -5, 1, -2, 3], false),
        1.3,
        `6 ga bo‘linadigan ikki xonali sonlar 15 ta (12..96). 6 va 9 ning EKUKi 18 ga bo‘linadiganlar 5 ta (18..90). Demak: 15 − 5 = ${cnt} ta.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F4: Davriy kasrlar va oddiy kasrlar amallari (7 Qs)
  // =========================================================================
  {
    const repCases = [
      { expr: '3,1(6) + 2,4(3)', f: addF(repDecToFrac(3, '1', '6'), repDecToFrac(2, '4', '3')), fmt: 'dec' },
      { expr: '5,2(3) − 1,7(6)', f: subF(repDecToFrac(5, '2', '3'), repDecToFrac(1, '7', '6')), fmt: 'rep' },
      { expr: '0,(36) + 0,(18)', f: addF(repDecToFrac(0, '', '36'), repDecToFrac(0, '', '18')), fmt: 'frac' },
      { expr: '2,(4) · 1,5', f: mulF(repDecToFrac(2, '', '4'), frac(3, 2)), fmt: 'rep' },
      { expr: '4,1(2) − 2,5(7)', f: subF(repDecToFrac(4, '1', '2'), repDecToFrac(2, '5', '7')), fmt: 'rep' },
      { expr: '0,(27) : 0,(15)', f: divF(repDecToFrac(0, '', '27'), repDecToFrac(0, '', '15')), fmt: 'frac' },
      { expr: '1,3(8) + 2,1(1) − 0,5', f: subF(addF(repDecToFrac(1, '3', '8'), repDecToFrac(2, '1', '1')), frac(1, 2)), fmt: 'frac' }
    ];

    for (const c of repCases) {
      let correct, dists;
      if (c.fmt === 'frac') {
        correct = fmtF(c.f);
        dists = [
          fmtF(addF(c.f, frac(1, 11))),
          fmtF(subF(c.f, frac(1, 9))),
          fmtF(addF(c.f, frac(1, 3))),
          fmtF(frac(c.f.n + 1, c.f.d))
        ];
      } else if (c.fmt === 'dec') {
        correct = fracToRepDec(c.f);
        dists = [
          fracToRepDec(addF(c.f, frac(1, 10))),
          fracToRepDec(subF(c.f, frac(1, 10))),
          fracToRepDec(addF(c.f, frac(1, 9))),
          fracToRepDec(subF(c.f, frac(1, 90)))
        ];
      } else {
        correct = fracToRepDec(c.f);
        dists = [
          fracToRepDec(addF(c.f, frac(1, 90))),
          fracToRepDec(subF(c.f, frac(1, 90))),
          fracToRepDec(addF(c.f, frac(1, 9))),
          fracToRepDec(subF(c.f, frac(1, 10)))
        ];
      }
      qs.push(makeQ(
        `Hisoblang: ${c.expr}`,
        correct,
        dists,
        2.2,
        `Davriy kasrlarni oddiy kasrga aylantirib amal bajarilsa, qisqarmas natija ${fmtF(c.f)} = ${fracToRepDec(c.f)} chiqadi.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F5: Foiz masalalari (7 Qs)
  // =========================================================================
  {
    // 5.1: Successive % changes
    const succ = [
      { p1: 20, p2: -25, item: 'Mahsulot narxi' },
      { p1: -10, p2: 20, item: 'Tovar bahosi' }
    ];
    for (const { p1, p2, item } of succ) {
      const factor = (1 + p1 / 100) * (1 + p2 / 100);
      const diffPct = Math.round((factor - 1) * 1000) / 10;
      const absD = Math.abs(diffPct);
      const word = diffPct < 0 ? 'kamaydi' : 'oshdi';
      const oppWord = diffPct < 0 ? 'oshdi' : 'kamaydi';
      const correct = `${fmtDec(absD)}% ga ${word}`;
      const netSimple = Math.abs(p1 + p2);
      const d1 = `${fmtDec(netSimple)}% ga ${p1 + p2 < 0 ? 'kamaydi' : (p1 + p2 > 0 ? 'oshdi' : 'o‘zgarmadi')}`;
      qs.push(makeQ(
        `${item} dastlab ${Math.abs(p1)}% ga ${p1 > 0 ? 'oshirildi' : 'kamaytirildi'}, so‘ngra yangi narx ${Math.abs(p2)}% ga ${p2 > 0 ? 'oshirildi' : 'kamaytirildi'}. Natijada dastlabki narx qanday o‘zgardi?`,
        correct,
        [
          `${fmtDec(absD)}% ga ${oppWord}`,
          d1 === '0% ga o‘zgarmadi' ? 'O‘zgarmadi' : d1,
          `${fmtDec(absD + 2)}% ga ${word}`,
          `${fmtDec(absD + 5)}% ga ${word}`
        ],
        1.3,
        `Koeffitsient: ${fmtDec(1 + p1 / 100)} · ${fmtDec(1 + p2 / 100)} = ${fmtDec(factor)}. Demak, narx ${fmtDec(absD)}% ga ${word}.`,
        s++
      ));
    }

    // 5.2: Original price after discount
    const disc = [
      { after: 340000, pct: 15 },
      { after: 182000, pct: 30 }
    ];
    for (const { after, pct } of disc) {
      const orig = Math.round(after / (1 - pct / 100));
      qs.push(makeQ(
        `Buyum narxi ${pct}% chegirmadan keyin ${orig === 0 ? '' : after.toLocaleString('ru-RU')} so‘m bo‘ldi. Buyumning dastlabki narxi necha so‘m edi?`,
        `${orig.toLocaleString('ru-RU')} so‘m`,
        [
          `${(orig - 20000).toLocaleString('ru-RU')} so‘m`,
          `${Math.round(after * (1 + pct / 100)).toLocaleString('ru-RU')} so‘m`,
          `${(orig + 30000).toLocaleString('ru-RU')} so‘m`
        ],
        1.3,
        `Dastlabki narx x bo‘lsa, ${fmtDec(1 - pct / 100)}x = ${after.toLocaleString('ru-RU')}. Bundan x = ${orig.toLocaleString('ru-RU')} so‘m.`,
        s++
      ));
    }

    // 5.3: Rectangle area percentage covered
    const rectCases = [
      { a: 3, b: 5, A: 6, B: 10 },
      { a: 2.5, b: 4, A: 5, B: 8 }
    ];
    for (const { a, b, A, B } of rectCases) {
      const pct = Math.round(((a * b) / (A * B)) * 1000) / 10;
      // Vary second slightly so answer differs from 25%
      if (pct === 25 && b === 4) {
        const a2 = 3.2;
        const pct2 = Math.round(((a2 * b) / (A * B)) * 1000) / 10;
        qs.push(makeQ(
          `O‘lchamlari ${A} m × ${B} m bo‘lgan xonaga tomonlari ${fmtDec(a2)} m va ${b} m bo‘lgan gilam yozildi. Xona yuzining necha foizini gilam egallagan?`,
          `${fmtDec(pct2)}%`,
          [`${fmtDec(pct2 + 8)}%`, `${fmtDec(100 - pct2)}%`, `${fmtDec(pct2 - 6)}%`],
          1.3,
          `Gilam yuzi ${fmtDec(a2 * b)} m², xona yuzi ${A * B} m². Ulush: (${fmtDec(a2 * b)} / ${A * B}) · 100% = ${fmtDec(pct2)}%.`,
          s++
        ));
      } else {
        const pct3 = Math.round(((3 * 6) / (6 * 10)) * 1000) / 10;
        qs.push(makeQ(
          `O‘lchamlari 6 m × 10 m bo‘lgan maydonchaning 3 m × 6 m qismiga plitka yotqizildi. Maydonchaning necha foiziga plitka yotqizilgan?`,
          `${fmtDec(pct3)}%`,
          [`${fmtDec(pct3 + 10)}%`, `${fmtDec(100 - pct3)}%`, `${fmtDec(pct3 - 5)}%`],
          1.3,
          `Plitka yuzi 18 m², jami yuz 60 m². Ulush: (18 / 60) · 100% = ${fmtDec(pct3)}%.`,
          s++
        ));
      }
    }

    // 5.4: Percentage reverse (A is p% more than B -> B is ?% less than A)
    {
      const p = 25;
      const ans = frac(100 * p, 100 + p); // 20%
      qs.push(makeQ(
        `Agar a soni b sonidan ${p}% ga katta bo‘lsa, b soni a sonidan necha foizga kichik?`,
        `${fmtF(ans)}%`,
        ['25%', '15%', '30%'],
        2.2,
        `a = 1,25b ⇒ b = 0,8a. Demak, b soni a dan (1 − 0,8) · 100% = ${fmtF(ans)}% ga kichik.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F6: Aralashma va qotishma masalalari (7 Qs)
  // =========================================================================
  {
    // 6.1: Mixing two salt/sugar solutions
    const mixes = [
      { m1: 200, c1: 10, m2: 300, c2: 20 },
      { m1: 400, c1: 15, m2: 600, c2: 25 },
      { m1: 300, c1: 12, m2: 200, c2: 32 }
    ];
    for (const { m1, c1, m2, c2 } of mixes) {
      const salt = (m1 * c1 + m2 * c2) / 100;
      const resC = frac(Math.round(salt * 100), m1 + m2);
      qs.push(makeQ(
        `${m1} g ${c1}% li tuz eritmasi va ${m2} g ${c2}% li tuz eritmasi aralashtirildi. Hosil bo‘lgan eritmaning konsentratsiyasi necha foiz bo‘ladi?`,
        `${fmtF(resC)}%`,
        [`${fmtDec((c1 + c2) / 2)}%`, `${fmtF(addF(resC, frac(2, 1)))}%`, `${fmtF(subF(resC, frac(3, 1)))}%`, `${fmtF(addF(resC, frac(4, 1)))}%`],
        2.2,
        `Tuz massasi: ${m1}·${c1}% + ${m2}·${c2}% = ${fmtDec(salt)} g. Umumiy massa: ${m1 + m2} g. Konsentratsiya: ${fmtF(resC)}%.`,
        s++
      ));
    }

    // 6.2: Adding pure water to dilute solution
    const dilutes = [
      { m1: 300, c1: 40, w: 100 },
      { m1: 250, c1: 24, w: 150 }
    ];
    for (const { m1, c1, w } of dilutes) {
      const salt = (m1 * c1) / 100;
      const resC = frac(Math.round(salt * 100), m1 + w);
      qs.push(makeQ(
        `${m1} g ${c1}% li shakar eritmasiga ${w} g toza suv qo‘shildi. Yangi eritmadagi shakar miqdori necha foiz bo‘ladi?`,
        `${fmtF(resC)}%`,
        [`${fmtF(addF(resC, frac(5, 1)))}%`, `${fmtF(subF(resC, frac(4, 1)))}%`, `${fmtDec(c1 / 2)}%`],
        2.2,
        `Shakar massasi o‘zgarmaydi: ${fmtDec(salt)} g. Yangi massa: ${m1 + w} g. Foiz: (${fmtDec(salt)} / ${m1 + w}) · 100% = ${fmtF(resC)}%.`,
        s++
      ));
    }

    // 6.3: Evaporating water to increase concentration
    const evaps = [
      { m1: 600, c1: 15, c2: 20 },
      { m1: 500, c1: 12, c2: 20 }
    ];
    for (const { m1, c1, c2 } of evaps) {
      const salt = (m1 * c1) / 100;
      const m2 = (salt * 100) / c2;
      const evap = m1 - m2;
      qs.push(makeQ(
        `${m1} g ${c1}% li tuz eritmasidan necha gramm suv bug‘latilsa, ${c2}% li eritma hosil bo‘ladi?`,
        `${fmtDec(evap)} g`,
        [`${fmtDec(evap - 30)} g`, `${fmtDec(evap + 40)} g`, `${fmtDec(m2)} g`],
        2.2,
        `Tuz massasi: ${fmtDec(salt)} g. Yangi eritma massasi: ${fmtDec(salt)} / ${fmtDec(c2 / 100)} = ${fmtDec(m2)} g. Bug‘latilgan suv: ${m1} − ${fmtDec(m2)} = ${fmtDec(evap)} g.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F7: Harakat va ish masalalari (7 Qs)
  // =========================================================================
  {
    // 7.1: Boat upstream and downstream
    const boats = [
      { vb: 18, vc: 3, sDown: 63, sUp: 45 },
      { vb: 15, vc: 3, sDown: 54, sUp: 48 }
    ];
    for (const { vb, vc, sDown, sUp } of boats) {
      const tDown = frac(sDown, vb + vc);
      const tUp = frac(sUp, vb - vc);
      const tot = addF(tDown, tUp);
      qs.push(makeQ(
        `Qayiqning turg‘un suvdagi tezligi ${vb} km/soat, daryo oqimining tezligi ${vc} km/soat. Qayiq oqim bo‘ylab ${sDown} km va oqimga qarshi ${sUp} km masofani jami necha soatda bosib o‘tadi?`,
        `${fmtF(tot)} soat`,
        [`${fmtF(addF(tot, frac(1, 1)))} soat`, `${fmtF(subF(tot, frac(1, 1)))} soat`, `${fmtF(addF(tot, frac(1, 2)))} soat`],
        2.2,
        `t = ${sDown}/(${vb}+${vc}) + ${sUp}/(${vb}−${vc}) = ${fmtF(tDown)} + ${fmtF(tUp)} = ${fmtF(tot)} soat.`,
        s++
      ));
    }

    // 7.2: Two travelers moving toward each other
    const meets = [
      { v1: 54, v2: 36, t: 3 },
      { v1: 62, v2: 48, t: 2.5 }
    ];
    for (const { v1, v2, t } of meets) {
      const dist = (v1 + v2) * t;
      qs.push(makeQ(
        `Ikki shahardan bir vaqtda qarama-qarshi yo‘nalishda ${v1} km/soat va ${v2} km/soat tezlik bilan ikki avtomobil yo‘lga chiqdi. Ular ${fmtDec(t)} soatdan keyin uchrashgan bo‘lsa, shaharlar orasidagi masofa necha km?`,
        `${fmtDec(dist)} km`,
        [`${fmtDec(Math.abs(v1 - v2) * t)} km`, `${fmtDec(dist + 30)} km`, `${fmtDec(dist - 25)} km`],
        1.3,
        `Yaqinlashish tezligi ${v1} + ${v2} = ${v1 + v2} km/soat. Masofa: ${v1 + v2} · ${fmtDec(t)} = ${fmtDec(dist)} km.`,
        s++
      ));
    }

    // 7.3: Combined work / pipes
    const works = [
      { a: 12, b: 24, ctx: 'Birinchi quvur hovuzni 12 soatda, ikkinchi quvur esa 24 soatda to‘ldiradi. Ikkala quvur birgalikda ochilsa, hovuz necha soatda to‘ladi?' },
      { a: 10, b: 15, ctx: 'Birinchi usta ishni 10 kunda, ikkinchi usta esa 15 kunda bajaradi. Ular birgalikda ishlasa, shu ishni necha kunda tugatadi?' },
      { a: 6, b: 12, ctx: 'Birinchi nasos bakni 6 soatda to‘ldiradi, ikkinchi nasos esa to‘la bakni 12 soatda bo‘shatadi. Ikkala nasos birga yoqilsa, bo‘sh bak necha soatda to‘ladi?', sub: true }
    ];
    for (const w of works) {
      const rate = w.sub
        ? subF(frac(1, w.a), frac(1, w.b))
        : addF(frac(1, w.a), frac(1, w.b));
      const ans = divF(frac(1, 1), rate);
      qs.push(makeQ(
        w.ctx,
        fmtF(ans),
        [fmtInt(Math.round((w.a + w.b) / 2)), fmtF(addF(ans, frac(2, 1))), fmtF(subF(ans, frac(1, 1))), fmtF(addF(ans, frac(3, 1)))],
        2.2,
        w.sub
          ? `1/${w.a} − 1/${w.b} = ${fmtF(rate)}. Demak, bak ${fmtF(ans)} soatda to‘ladi.`
          : `1/${w.a} + 1/${w.b} = ${fmtF(rate)}. Demak, birgalikda ${fmtF(ans)} birlik vaqtda bajariladi.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F8: Daraja va ildizlar (6 Qs)
  // =========================================================================
  {
    // 8.1: (sqrt(a - sqrt(b)) + sqrt(a + sqrt(b)))^2 = 2a + 2*sqrt(a^2 - b)
    const sqCases = [
      { a: 5, b: 9, sign: '+' },   // 10 + 2*4 = 18
      { a: 6, b: 11, sign: '+' },  // 12 + 2*5 = 22
      { a: 7, b: 24, sign: '−' }   // 14 - 2*5 = 4
    ];
    for (const { a, b, sign } of sqCases) {
      const d = Math.round(Math.sqrt(a * a - b));
      const ans = sign === '+' ? 2 * a + 2 * d : 2 * a - 2 * d;
      qs.push(makeQ(
        `Ifodaning qiymatini toping: (√(${a} − √${b}) ${sign} √(${a} + √${b}))²`,
        fmtInt(ans),
        [fmtInt(2 * a), fmtInt(sign === '+' ? 2 * a - 2 * d : 2 * a + 2 * d), fmtInt(ans + 4), fmtInt(a + d)],
        1.3,
        `Kvadratga oshirsak: (${a} − √${b}) + (${a} + √${b}) ${sign} 2√(${a * a} − ${b}) = ${2 * a} ${sign} 2·${d} = ${ans}.`,
        s++
      ));
    }

    // 8.2: Rationalize and simplify sum: 1/(sqrt(n+1)+sqrt(n)) + ...
    const tele = [
      { n1: 1, n2: 16 },
      { n1: 4, n2: 25 }
    ];
    for (const { n1, n2 } of tele) {
      const ans = Math.round(Math.sqrt(n2) - Math.sqrt(n1));
      qs.push(makeQ(
        `Hisoblang: 1/(√${n1} + √${n1 + 1}) + 1/(√${n1 + 1} + √${n1 + 2}) + … + 1/(√${n2 - 1} + √${n2})`,
        fmtInt(ans),
        intDistractors(ans, [1, -1, 2, -2], false),
        2.2,
        `Har bir kasr maxrajini irratsionallikdan qutqarsak (√(k+1) − √k) hosil bo‘ladi. Qisqarishdan keyin √${n2} − √${n1} = ${ans}.`,
        s++
      ));
    }

    // 8.3: Exponent simplification (a^p * a^q) / a^r
    {
      const base = 3;
      const ans = 27; // 3^3
      qs.push(makeQ(
        `Hisoblang: (9⁴ · 27²) / (3¹¹)`,
        fmtInt(ans),
        ['9', '81', '3', '243'],
        1.3,
        `9⁴ = 3⁸, 27² = 3⁶. Surat: 3^(8+6) = 3¹⁴. Bo‘linma: 3^(14−11) = 3³ = ${ans}.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F9: Qisqa ko‘paytirish formulalari (6 Qs)
  // =========================================================================
  {
    // 9.1: a + 1/a = k -> a^2 + 1/a^2 = k^2 - 2
    for (const k of [4, 7]) {
      const ans = k * k - 2;
      qs.push(makeQ(
        `Agar a + 1/a = ${k} bo‘lsa, a² + 1/a² ifodaning qiymatini toping.`,
        fmtInt(ans),
        [fmtInt(k * k + 2), fmtInt(k * k), fmtInt(ans - 2)],
        1.3,
        `(a + 1/a)² = a² + 2 + 1/a² = ${k * k}. Demak, a² + 1/a² = ${k * k} − 2 = ${ans}.`,
        s++
      ));
    }

    // 9.2: a + 1/a = k -> a^3 + 1/a^3 = k^3 - 3k
    for (const k of [3, 5]) {
      const ans = k ** 3 - 3 * k;
      qs.push(makeQ(
        `Agar x + 1/x = ${k} bo‘lsa, x³ + 1/x³ ning qiymatini toping.`,
        fmtInt(ans),
        [fmtInt(k ** 3 + 3 * k), fmtInt(k ** 3 - 2 * k), fmtInt(k ** 3)],
        2.2,
        `x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x) = ${k ** 3} − ${3 * k} = ${ans}.`,
        s++
      ));
    }

    // 9.3: Difference of squares computation
    const diffSq = [
      { a: 67, b: 33 },
      { a: 128, b: 72 }
    ];
    for (const { a, b } of diffSq) {
      const ans = a * a - b * b;
      qs.push(makeQ(
        `Qisqa ko‘paytirish formulasidan foydalanib hisoblang: ${a}² − ${b}²`,
        fmtInt(ans),
        [fmtInt(ans + 100), fmtInt(ans - 200), fmtInt((a - b) ** 2)],
        1.3,
        `${a}² − ${b}² = (${a} − ${b})(${a} + ${b}) = ${a - b} · ${a + b} = ${ans}.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F10: Nisbat, proporsiya va bo‘luvchilar (6 Qs)
  // =========================================================================
  {
    // 10.1: Ratio a:b:c = m:n:p with given sum
    const ratios = [
      { r: [2, 3, 5], k: 12 },
      { r: [3, 4, 5], k: 15 }
    ];
    for (const { r, k } of ratios) {
      const sum = (r[0] + r[1] + r[2]) * k;
      const diff = (r[2] - r[0]) * k;
      qs.push(makeQ(
        `Uchta son ${r[0]} : ${r[1]} : ${r[2]} nisbatda bo‘lib, ularning yig‘indisi ${sum} ga teng. Eng katta va eng kichik sonlar ayirmasini toping.`,
        fmtInt(diff),
        [fmtInt(r[1] * k), fmtInt(r[2] * k), fmtInt(diff + k), fmtInt(r[0] * k)],
        1.3,
        `Bir ulush k = ${sum} / ${r[0] + r[1] + r[2]} = ${k}. Ayirma: (${r[2]} − ${r[0]}) · ${k} = ${diff}.`,
        s++
      ));
    }

    // 10.2: Number of positive divisors
    const divN = [180, 360];
    for (const n of divN) {
      const ans = numDivisors(n);
      const pf = primeFactors(n).map(([p, e]) => `${p}^${e}`).join(' · ');
      qs.push(makeQ(
        `${n} sonining nechta natural bo‘luvchisi bor?`,
        fmtInt(ans),
        intDistractors(ans, [2, -2, 4, -4, 6], false),
        1.3,
        `${n} = ${pf}. Natural bo‘luvchilar soni: (${primeFactors(n).map(([, e]) => `${e}+1`).join(')(')}) = ${ans}.`,
        s++
      ));
    }

    // 10.3: Sum of positive divisors
    {
      const n = 72;
      const ans = sumDivisors(n);
      qs.push(makeQ(
        `${n} sonining barcha natural bo‘luvchilari yig‘indisini toping.`,
        fmtInt(ans),
        intDistractors(ans, [12, -15, 24, -18], false),
        2.2,
        `72 = 2³ · 3². Bo‘luvchilar yig‘indisi: (1 + 2 + 4 + 8)(1 + 3 + 9) = 15 · 13 = ${ans}.`,
        s++
      ));
    }

    // 10.4: Inverse proportion work
    {
      const w1 = 6, d1 = 15, w2 = 10;
      const d2 = (w1 * d1) / w2;
      qs.push(makeQ(
        `${w1} nafar ishchi bir topshiriqni ${d1} kunda bajaradi. Shu unumdorlik bilan ${w2} nafar ishchi bu topshiriqni necha kunda bajaradi?`,
        fmtInt(d2),
        [fmtInt(25), fmtInt(d2 + 3), fmtInt(d2 - 2), fmtInt(12)],
        1.3,
        `Teskari proporsiya: ${w1} · ${d1} = ${w2} · x ⇒ x = ${w1 * d1} / ${w2} = ${d2} kun.`,
        s++
      ));
    }
  }

  return qs;
}
