import {
  frac, addF, subF, mulF, divF,
  fmtInt, fmtDec, fmtF, fmtPoly2, fmtLinear,
  intDistractors, makeQ
} from './helpers.js';

export function buildPart2() {
  const qs = [];
  let s = 101;

  // =========================================================================
  // F11: Arifmetik progressiya (7 Qs)
  // =========================================================================
  {
    // 11.1: Given a1 and d, find a_n
    const termCases = [
      { a1: 4, d: 3, n: 21 },
      { a1: -7, d: 5, n: 16 }
    ];
    for (const { a1, d, n } of termCases) {
      const an = a1 + (n - 1) * d;
      qs.push(makeQ(
        `{aₙ} arifmetik progressiyada a₁ = ${fmtInt(a1)} va ayirma d = ${fmtInt(d)} bo‘lsa, a${n} hadni toping.`,
        fmtInt(an),
        intDistractors(an, [d, -d, 2 * d, -2 * d], true),
        1.3,
        `a${n} = a₁ + (${n} − 1)·d = ${fmtInt(a1)} + ${n - 1}·${d} = ${fmtInt(an)}.`,
        s++
      ));
    }

    // 11.2: Given a_i and a_j, find S_n
    const sumCases = [
      { a1: 3, d: 4, n: 15 },
      { a1: 12, d: -2, n: 20 }
    ];
    for (const { a1, d, n } of sumCases) {
      const an = a1 + (n - 1) * d;
      const sn = ((a1 + an) * n) / 2;
      qs.push(makeQ(
        `{aₙ} arifmetik progressiyada a₁ = ${fmtInt(a1)} va d = ${fmtInt(d)} bo‘lsa, uning dastlabki ${n} ta hadi yig‘indisi S${n} ni toping.`,
        fmtInt(sn),
        intDistractors(sn, [n, -n, 2 * d * 2, -2 * Math.abs(d) * 3, an], true),
        1.3,
        `a${n} = ${fmtInt(an)}. S${n} = (a₁ + a${n})·${n}/2 = (${fmtInt(a1)} ${an < 0 ? `− ${Math.abs(an)}` : `+ ${an}`})·${n}/2 = ${fmtInt(sn)}.`,
        s++
      ));
    }

    // 11.3: Symmetry property: a_(k-m) + a_(k+m) = 2*a_k
    const symCases = [
      { s1: 34, s2: 58, i1: 5, j1: 11, i2: 12, j2: 16 }, // a8=17, a14=29, sum=46
      { s1: 26, s2: 64, i1: 4, j1: 10, i2: 11, j2: 19 }  // a7=13, a15=32, sum=45
    ];
    for (const c of symCases) {
      const m1 = (c.i1 + c.j1) / 2;
      const m2 = (c.i2 + c.j2) / 2;
      const ans = (c.s1 + c.s2) / 2;
      qs.push(makeQ(
        `{aₙ} arifmetik progressiyada a${c.i1} + a${c.j1} = ${c.s1} va a${c.i2} + a${c.j2} = ${c.s2} bo‘lsa, a${m1} + a${m2} ni toping.`,
        fmtInt(ans),
        intDistractors(ans, [5, -5, 10, -8], false),
        2.2,
        `a${c.i1} + a${c.j1} = 2a${m1} = ${c.s1} ⇒ a${m1} = ${c.s1 / 2}; a${c.i2} + a${c.j2} = 2a${m2} = ${c.s2} ⇒ a${m2} = ${c.s2 / 2}. Yig‘indi: ${ans}.`,
        s++
      ));
    }

    // 11.4: Find d given a_p and a_q
    {
      const p = 5, ap = 19, q = 14, aq = 55;
      const d = (aq - ap) / (q - p);
      qs.push(makeQ(
        `Arifmetik progressiyaning ${p}-hadi ${ap} ga, ${q}-hadi esa ${aq} ga teng. Progressiya ayirmasi d ni toping.`,
        fmtInt(d),
        intDistractors(d, [1, -1, 2, 3], false),
        1.3,
        `d = (a${q} − a${p}) / (${q} − ${p}) = (${aq} − ${ap}) / ${q - p} = ${d}.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F12: Geometrik progressiya (7 Qs)
  // =========================================================================
  {
    // 12.1: Given b1 and q, find b_n
    const gpTerm = [
      { b1: 3, q: 2, n: 6 },
      { b1: 81, q: frac(1, 3), n: 5 }
    ];
    for (const c of gpTerm) {
      if (typeof c.q === 'number') {
        const bn = c.b1 * (c.q ** (c.n - 1));
        qs.push(makeQ(
          `{bₙ} geometrik progressiyada b₁ = ${c.b1} va maxraj q = ${c.q} bo‘lsa, b${c.n} hadni toping.`,
          fmtInt(bn),
          [fmtInt(bn / 2), fmtInt(bn * 2), fmtInt(bn - c.b1 * 2)],
          1.3,
          `b${c.n} = b₁ · q^${c.n - 1} = ${c.b1} · ${c.q}^${c.n - 1} = ${bn}.`,
          s++
        ));
      } else {
        const bn = mulF(frac(c.b1, 1), frac(c.q.n ** (c.n - 1), c.q.d ** (c.n - 1)));
        qs.push(makeQ(
          `{bₙ} geometrik progressiyada b₁ = ${c.b1} va maxraj q = ${fmtF(c.q)} bo‘lsa, b${c.n} hadni toping.`,
          fmtF(bn),
          ['3', '1/3', '9', '1/9'],
          1.3,
          `b${c.n} = ${c.b1} · (${fmtF(c.q)})^${c.n - 1} = ${fmtF(bn)}.`,
          s++
        ));
      }
    }

    // 12.2: Finite sum S_n
    const gpSum = [
      { b1: 2, q: 3, n: 4 },
      { b1: 5, q: 2, n: 5 }
    ];
    for (const { b1, q, n } of gpSum) {
      const sn = (b1 * (q ** n - 1)) / (q - 1);
      qs.push(makeQ(
        `{bₙ} geometrik progressiyada b₁ = ${b1} va q = ${q} bo‘lsa, dastlabki ${n} ta hadi yig‘indisi S${n} ni toping.`,
        fmtInt(sn),
        intDistractors(sn, [b1, -b1, b1 * (q ** (n - 1)) - sn + 12, -20], false),
        1.3,
        `S${n} = b₁·(q^${n} − 1)/(q − 1) = ${b1}·(${q ** n} − 1)/(${q - 1}) = ${sn}.`,
        s++
      ));
    }

    // 12.3: Infinite decreasing GP sum S = b1/(1 - q)
    const infGP = [
      { b1: 12, q: frac(1, 4) },
      { b1: 18, q: frac(1, 3) },
      { b1: 10, q: frac(2, 5) }
    ];
    for (const { b1, q } of infGP) {
      const ans = divF(frac(b1, 1), subF(frac(1, 1), q));
      qs.push(makeQ(
        `Cheksiz kamayuvchi geometrik progressiyada b₁ = ${b1} va q = ${fmtF(q)} bo‘lsa, uning barcha hadlari yig‘indisini toping.`,
        fmtF(ans),
        [
          fmtF(mulF(frac(b1, 1), frac(2, 1))),
          fmtF(addF(ans, frac(3, 1))),
          fmtF(subF(ans, frac(4, 1))),
          fmtF(divF(frac(b1, 1), q))
        ],
        2.2,
        `S = b₁ / (1 − q) = ${b1} / (1 − ${fmtF(q)}) = ${b1} / ${fmtF(subF(frac(1, 1), q))} = ${fmtF(ans)}.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F13: Chiziqli/kvadrat tenglamalar va parametrli diskriminant (7 Qs)
  // =========================================================================
  {
    // 13.1: Linear equations with exact integer root
    const lin = [
      { expr: '5(x − 2) − 3(x + 1) = 7', ans: 10 },
      { expr: '4(2x + 3) − 5x = 2x + 19', ans: 7 }
    ];
    for (const { expr, ans } of lin) {
      qs.push(makeQ(
        `Tenglamani yeching: ${expr}`,
        fmtInt(ans),
        intDistractors(ans, [1, -1, 2, -3], true),
        1.3,
        `Qavslarni ochib o‘xshash hadlarni ixchamlasak, x = ${ans} kelib chiqadi.`,
        s++
      ));
    }

    // 13.2: Quadratic equation sum/product or larger root
    const quadRoots = [
      { r1: -3, r2: 7, ask: 'katta' },
      { r1: 2, r2: 9, ask: 'kichik' },
      { r1: -5, r2: 4, ask: 'katta' }
    ];
    for (const { r1, r2, ask } of quadRoots) {
      const b = -(r1 + r2);
      const c = r1 * r2;
      const ans = ask === 'katta' ? Math.max(r1, r2) : Math.min(r1, r2);
      const other = ask === 'katta' ? Math.min(r1, r2) : Math.max(r1, r2);
      qs.push(makeQ(
        `${fmtPoly2(1, b, c)} = 0 kvadrat tenglamaning ${ask} ildizini toping.`,
        fmtInt(ans),
        [fmtInt(other), fmtInt(-ans), fmtInt(ans + 2), fmtInt(-other)],
        1.3,
        `D = (${fmtInt(b)})² − 4·(${fmtInt(c)}) = ${b * b - 4 * c}. Ildizlar: ${fmtInt(r1)} va ${fmtInt(r2)}. ${ask === 'katta' ? 'Katta' : 'Kichik'} ildiz: ${fmtInt(ans)}.`,
        s++
      ));
    }

    // 13.3: Parameter k for single root (D = 0)
    const paramD = [
      { a: 1, c: 16, ask: 'musbat' },   // k^2 - 64 = 0 -> k = 8
      { a: 4, c: 9, ask: 'musbat' }     // k^2 - 144 = 0 -> k = 12
    ];
    for (const { a, c, ask } of paramD) {
      const k = Math.round(Math.sqrt(4 * a * c));
      qs.push(makeQ(
        `k parametrning qanday ${ask} qiymatida ${a === 1 ? 'x²' : `${a}x²`} + kx + ${c} = 0 tenglama yagona ildizga ega bo‘ladi?`,
        fmtInt(k),
        [fmtInt(k / 2), fmtInt(k * 2), fmtInt(k - 2), fmtInt(k + 4)],
        2.2,
        `Yagona ildiz sharti D = 0: k² − 4·${a}·${c} = 0 ⇒ k² = ${4 * a * c} ⇒ musbat k = ${k}.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F14: Viyet teoremasi (7 Qs)
  // =========================================================================
  {
    const vieta = [
      { a: 1, b: -7, c: 10, type: 'sumSq' },     // 49 - 20 = 29
      { a: 1, b: -5, c: 3, type: 'sumSq' },      // 25 - 6 = 19
      { a: 1, b: -6, c: 4, type: 'invSum' },     // 6/4 = 3/2
      { a: 2, b: -9, c: 6, type: 'invSum' },     // 9/6 = 3/2 -> vary
      { a: 1, b: -4, c: 2, type: 'sumCube' },    // 64 - 24 = 40
      { a: 1, b: -8, c: 12, type: 'absDiff' },   // sqrt(64-48) = 4
      { a: 1, b: -9, c: 14, type: 'x1sqx2' }     // c*(-b) = 14*9 = 126
    ];
    // Adjust 4th so answer is distinct
    vieta[3] = { a: 3, b: -10, c: 4, type: 'invSum' }; // 10/4 = 5/2

    for (const v of vieta) {
      const sSum = frac(-v.b, v.a);
      const pProd = frac(v.c, v.a);
      const eqStr = `${fmtPoly2(v.a, v.b, v.c)} = 0`;
      if (v.type === 'sumSq') {
        const ans = subF(mulF(sSum, sSum), mulF(frac(2, 1), pProd));
        qs.push(makeQ(
          `x₁ va x₂ sonlari ${eqStr} tenglamaning ildizlari bo‘lsa, x₁² + x₂² ning qiymatini toping.`,
          fmtF(ans),
          [fmtF(addF(mulF(sSum, sSum), mulF(frac(2, 1), pProd))), fmtF(mulF(sSum, sSum)), fmtF(subF(ans, frac(4, 1)))],
          2.2,
          `Viyet teoremasiga ko‘ra x₁ + x₂ = ${fmtF(sSum)}, x₁x₂ = ${fmtF(pProd)}. Demak, x₁² + x₂² = (x₁+x₂)² − 2x₁x₂ = ${fmtF(ans)}.`,
          s++
        ));
      } else if (v.type === 'invSum') {
        const ans = divF(sSum, pProd);
        qs.push(makeQ(
          `Agar x₁ va x₂ sonlari ${eqStr} tenglamaning ildizlari bo‘lsa, 1/x₁ + 1/x₂ ifodaning qiymatini toping.`,
          fmtF(ans),
          [fmtF(divF(pProd, sSum)), fmtF(addF(ans, frac(1, 2))), fmtF(subF(ans, frac(1, 2))), fmtF(sSum)],
          2.2,
          `1/x₁ + 1/x₂ = (x₁ + x₂)/(x₁x₂) = ${fmtF(sSum)} / ${fmtF(pProd)} = ${fmtF(ans)}.`,
          s++
        ));
      } else if (v.type === 'sumCube') {
        const s3 = mulF(mulF(sSum, sSum), sSum);
        const ans = subF(s3, mulF(frac(3, 1), mulF(pProd, sSum)));
        qs.push(makeQ(
          `Agar x₁ va x₂ sonlari ${eqStr} tenglamaning ildizlari bo‘lsa, x₁³ + x₂³ ifodaning qiymatini toping.`,
          fmtF(ans),
          [fmtF(s3), fmtF(addF(s3, mulF(frac(3, 1), mulF(pProd, sSum)))), fmtF(subF(ans, frac(8, 1)))],
          2.2,
          `x₁³ + x₂³ = (x₁ + x₂)³ − 3x₁x₂(x₁ + x₂) = ${fmtF(s3)} − 3·${fmtF(pProd)}·${fmtF(sSum)} = ${fmtF(ans)}.`,
          s++
        ));
      } else if (v.type === 'absDiff') {
        const disc = v.b * v.b - 4 * v.a * v.c;
        const ans = Math.round(Math.sqrt(disc) / v.a);
        qs.push(makeQ(
          `${eqStr} tenglamaning ildizlari x₁ va x₂ bo‘lsa, |x₁ − x₂| ning qiymatini toping.`,
          fmtInt(ans),
          intDistractors(ans, [2, -2, 4, 1], false),
          2.2,
          `(x₁ − x₂)² = (x₁ + x₂)² − 4x₁x₂ = ${(-v.b) ** 2} − ${4 * v.c} = ${disc}. Bundan |x₁ − x₂| = √${disc} = ${ans}.`,
          s++
        ));
      } else {
        const ans = mulF(pProd, sSum);
        qs.push(makeQ(
          `${eqStr} tenglamaning ildizlari x₁ va x₂ bo‘lsa, x₁²x₂ + x₁x₂² ning qiymatini toping.`,
          fmtF(ans),
          [fmtF(addF(ans, frac(14, 1))), fmtF(subF(ans, frac(18, 1))), fmtF(mulF(pProd, pProd))],
          2.2,
          `x₁²x₂ + x₁x₂² = x₁x₂(x₁ + x₂) = ${fmtF(pProd)} · ${fmtF(sSum)} = ${fmtF(ans)}.`,
          s++
        ));
      }
    }
  }

  // =========================================================================
  // F15: Tenglamalar sistemasi (7 Qs)
  // =========================================================================
  {
    // 15.1: Linear 2x2 systems asking x+y or x-y or x*y
    const sys2 = [
      { a1: 2, b1: 3, a2: 3, b2: -2, x: 4, y: 2, ask: 'x + y' },
      { a1: 5, b1: -2, a2: 2, b2: 3, x: 3, y: 4, ask: 'x · y' },
      { a1: 4, b1: 3, a2: 1, b2: -2, x: 5, y: 1, ask: 'x − y' },
      { a1: 3, b1: 4, a2: 2, b2: -1, x: -2, y: 5, ask: 'x + 2y' }
    ];
    for (const c of sys2) {
      const c1 = c.a1 * c.x + c.b1 * c.y;
      const c2 = c.a2 * c.x + c.b2 * c.y;
      const ans = c.ask === 'x + y' ? c.x + c.y
        : c.ask === 'x · y' ? c.x * c.y
          : c.ask === 'x − y' ? c.x - c.y
            : c.x + 2 * c.y;
      const b1s = c.b1 < 0 ? `− ${Math.abs(c.b1)}y` : `+ ${c.b1}y`;
      const b2s = c.b2 < 0 ? `− ${Math.abs(c.b2)}y` : `+ ${c.b2}y`;
      const e1 = `${c.a1 === 1 ? '' : c.a1}x ${b1s} = ${fmtInt(c1)}`;
      const e2 = `${c.a2 === 1 ? '' : c.a2}x ${b2s} = ${fmtInt(c2)}`;
      qs.push(makeQ(
        `{ ${e1}; ${e2} } tenglamalar sistemasining yechimi (x; y) uchun ${c.ask} ning qiymatini toping.`,
        fmtInt(ans),
        intDistractors(ans, [2, -2, 3, -3, 1], true),
        1.3,
        `Sistemani yechib x = ${fmtInt(c.x)}, y = ${fmtInt(c.y)} olamiz. Demak, ${c.ask} = ${fmtInt(ans)}.`,
        s++
      ));
    }

    // 15.2: Nonlinear systems using symmetric identities
    const nl = [
      { s: 9, p: 20, ask: 'x² + y²' },   // 81 - 40 = 41
      { s: 11, p: 24, ask: 'x² + y²' },  // 121 - 48 = 73
      { x: 5, y: 3, ask: 'x² − y²' }     // x+y=8, x-y=2 -> 16
    ];
    for (const c of nl) {
      if (c.ask === 'x² + y²') {
        const ans = c.s * c.s - 2 * c.p;
        qs.push(makeQ(
          `{ x + y = ${c.s}; x · y = ${c.p} } bo‘lsa, x² + y² ning qiymatini toping.`,
          fmtInt(ans),
          [fmtInt(c.s * c.s + 2 * c.p), fmtInt(c.s * c.s), fmtInt(ans - 10)],
          1.3,
          `x² + y² = (x + y)² − 2xy = ${c.s}² − 2·${c.p} = ${c.s * c.s} − ${2 * c.p} = ${ans}.`,
          s++
        ));
      } else {
        const ans = c.x * c.x - c.y * c.y;
        qs.push(makeQ(
          `{ x + y = ${c.x + c.y}; x − y = ${c.x - c.y} } bo‘lsa, x² − y² ning qiymatini toping.`,
          fmtInt(ans),
          [fmtInt(c.x + c.y + (c.x - c.y)), fmtInt(ans + 8), fmtInt(ans - 4)],
          1.3,
          `x² − y² = (x + y)(x − y) = ${c.x + c.y} · ${c.x - c.y} = ${ans}.`,
          s++
        ));
      }
    }
  }

  // =========================================================================
  // F16: Ratsional tenglamalar (7 Qs)
  // =========================================================================
  {
    // 16.1: (x^2 - a^2) / (x - b) = 0 where one root matches b -> extraneous!
    const ratExt = [
      { a: 4, b: 4 },   // only -4
      { a: 5, b: -5 },  // only 5
      { a: 7, b: 7 }    // only -7
    ];
    for (const { a, b } of ratExt) {
      const valid = -b;
      qs.push(makeQ(
        `(x² − ${a * a}) / (x ${b > 0 ? `− ${b}` : `+ ${Math.abs(b)}`}) = 0 tenglamaning ildizini toping.`,
        fmtInt(valid),
        [fmtInt(b), '0', `${fmtInt(-a)} va ${fmtInt(a)}`, fmtInt(valid + 2)],
        1.3,
        `Surat nollari: x = ±${a}. Maxraj x ≠ ${fmtInt(b)} sharti bo‘yicha x = ${fmtInt(b)} chet ildiz. Yagona yechim: x = ${fmtInt(valid)}.`,
        s++
      ));
    }

    // 16.2: (ax + b)/(cx + d) = k
    const propRat = [
      { a: 3, b: 5, c: 1, d: -1, k: 2 },   // 3x+5 = 2x-2 -> x = -7
      { a: 5, b: -3, c: 2, d: 1, k: 2 },   // 5x-3 = 4x+2 -> x = 5
      { a: 4, b: 7, c: 1, d: 2, k: 3 },    // 4x+7 = 3x+6 -> x = -1
      { a: 6, b: -1, c: 2, d: 3, k: 2 }    // 6x-1 = 4x+6 -> x = 7/2
    ];
    for (const { a, b, c, d, k } of propRat) {
      const num = k * d - b;
      const den = a - k * c;
      const ans = frac(num, den);
      qs.push(makeQ(
        `Tenglamani yeching: (${fmtLinear(a, b)}) / (${fmtLinear(c, d)}) = ${k}`,
        fmtF(ans),
        [
          fmtF(addF(ans, frac(1, 1))),
          fmtF(subF(ans, frac(2, 1))),
          fmtF(mulF(ans, frac(-1, 1))),
          fmtF(addF(ans, frac(3, 1)))
        ],
        2.2,
        `${fmtLinear(a, b)} = ${k}(${fmtLinear(c, d)}) ⇒ ${fmtLinear(den, 0)} = ${fmtInt(num)} ⇒ x = ${fmtF(ans)}.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F17: Irratsional tenglamalar (6 Qs)
  // =========================================================================
  {
    // 17.1: sqrt(ax + b) = c
    const irr1 = [
      { a: 3, b: 4, c: 5 },   // 3x+4=25 -> x=7
      { a: 4, b: -3, c: 5 },  // 4x-3=25 -> x=7 -> change c=7 -> 52/4=13
      { a: 2, b: 11, c: 5 }   // 2x+11=25 -> x=7 -> change c=3 -> -1
    ];
    irr1[1] = { a: 4, b: -3, c: 7 };
    irr1[2] = { a: 5, b: 6, c: 6 }; // 5x+6=36 -> x=6
    for (const { a, b, c } of irr1) {
      const x = frac(c * c - b, a);
      qs.push(makeQ(
        `Tenglamani yeching: √(${fmtLinear(a, b)}) = ${c}`,
        fmtF(x),
        [fmtF(addF(x, frac(2, 1))), fmtF(subF(x, frac(1, 1))), fmtF(frac(c - b, a)), fmtF(addF(x, frac(4, 1)))],
        1.3,
        `Ikkala tomonni kvadratga oshirsak: ${fmtLinear(a, b)} = ${c * c} ⇒ x = ${fmtF(x)}. Tekshirish natijasi musbat.`,
        s++
      ));
    }

    // 17.2: sqrt(ax + b) = x with exact checking of extraneous roots
    // x^2 - ax - b = 0, keep only x >= 0
    const irr2 = [
      { r1: -2, r2: 6 },  // x^2 - 4x - 12 = 0 -> sqrt(4x+12)=x -> valid x=6
      { r1: -3, r2: 5 },  // x^2 - 2x - 15 = 0 -> sqrt(2x+15)=x -> valid x=5
      { r1: -1, r2: 8 }   // x^2 - 7x - 8 = 0 -> sqrt(7x+8)=x -> valid x=8
    ];
    for (const { r1, r2 } of irr2) {
      const a = r1 + r2;
      const b = -r1 * r2;
      qs.push(makeQ(
        `√(${fmtLinear(a, b)}) = x tenglamaning haqiqiy ildizini toping.`,
        fmtInt(r2),
        [fmtInt(r1), `${fmtInt(r1)} va ${fmtInt(r2)}`, fmtInt(r2 - 2), fmtInt(r2 + 2)],
        2.2,
        `x ≥ 0 sharti bilan kvadratga oshirsak: x² − ${a}x − ${b} = 0. Ildizlar ${fmtInt(r1)} va ${r2}. x ≥ 0 ga ko‘ra faqat x = ${r2} yechim bo‘ladi.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F18: Ko‘rsatkichli tenglama va tengsizliklar (6 Qs)
  // =========================================================================
  {
    // 18.1: Reduction to same base
    const exp1 = [
      { expr: '2^(3x − 1) = 32', ans: 2, explain: '32 = 2⁵ ⇒ 3x − 1 = 5 ⇒ x = 2.' },
      { expr: '3^(2x + 1) = 81', ans: frac(3, 2), explain: '81 = 3⁴ ⇒ 2x + 1 = 4 ⇒ x = 3/2.' },
      { expr: '5^(x − 2) = 1/125', ans: -1, explain: '1/125 = 5⁻³ ⇒ x − 2 = −3 ⇒ x = −1.' }
    ];
    for (const c of exp1) {
      const ansF = typeof c.ans === 'number' ? frac(c.ans, 1) : c.ans;
      qs.push(makeQ(
        `Tenglamani yeching: ${c.expr}`,
        fmtF(ansF),
        [fmtF(addF(ansF, frac(1, 1))), fmtF(subF(ansF, frac(1, 1))), fmtF(mulF(ansF, frac(-1, 1))), fmtF(addF(ansF, frac(2, 1)))],
        1.3,
        c.explain,
        s++
      ));
    }

    // 18.2: Quadratic in a^x -> sum of roots
    const expQuad = [
      { base: 2, t1: 2, t2: 8 },   // 2^x=2,8 -> x=1,3 sum=4
      { base: 3, t1: 1, t2: 27 }   // 3^x=1,27 -> x=0,3 sum=3
    ];
    for (const { base, t1, t2 } of expQuad) {
      const p = t1 + t2;
      const q = t1 * t2;
      const r1 = Math.round(Math.log(t1) / Math.log(base));
      const r2 = Math.round(Math.log(t2) / Math.log(base));
      const sum = r1 + r2;
      qs.push(makeQ(
        `${base}^(2x) − ${p}·${base}^x + ${q} = 0 tenglamaning ildizlari yig‘indisini toping.`,
        fmtInt(sum),
        intDistractors(sum, [1, -1, 2, p - sum], false),
        2.2,
        `t = ${base}^x deb belgilasak: t² − ${p}t + ${q} = 0 ⇒ t₁ = ${t1}, t₂ = ${t2}. Bundan x₁ = ${r1}, x₂ = ${r2}. Yig‘indi: ${sum}.`,
        s++
      ));
    }

    // 18.3: Exponential inequality -> smallest integer solution
    {
      // (1/2)^(x - 3) < 1/16  <=>  x - 3 > 4 <=> x > 7 => smallest int = 8
      qs.push(makeQ(
        `(1/2)^(x − 3) < 1/16 tengsizlikning eng kichik butun yechimini toping.`,
        '8',
        ['7', '6', '9', '5'],
        2.2,
        `Asos 0 < 1/2 < 1 bo‘lgani uchun ishora o‘zgaradi: x − 3 > 4 ⇒ x > 7. Eng kichik butun yechim: 8.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F19: Logarifmik tenglama va ifodalar (6 Qs)
  // =========================================================================
  {
    // 19.1: Log evaluation using properties
    const logEval = [
      { expr: 'log₂(12) + log₂(16/3)', ans: 6, exp: 'log₂(12 · 16/3) = log₂(64) = 6.' },
      { expr: 'log₃(54) − log₃(2)', ans: 3, exp: 'log₃(54 / 2) = log₃(27) = 3.' },
      { expr: 'log₅(10) + log₅(12,5)', ans: 3, exp: 'log₅(10 · 12,5) = log₅(125) = 3.' }
    ];
    for (const c of logEval) {
      qs.push(makeQ(
        `Hisoblang: ${c.expr}`,
        fmtInt(c.ans),
        intDistractors(c.ans, [1, -1, 2, 3], false),
        1.3,
        c.exp,
        s++
      ));
    }

    // 19.2: Logarithmic equation log_a(kx + m) = b
    const logEq = [
      { base: 2, k: 3, m: -1, b: 3 },  // 3x-1 = 8 -> x = 3
      { base: 3, k: 2, m: 1, b: 2 }    // 2x+1 = 9 -> x = 4
    ];
    for (const { base, k, m, b } of logEq) {
      const rhs = base ** b;
      const ans = frac(rhs - m, k);
      qs.push(makeQ(
        `Tenglamani yeching: log_${base}(${fmtLinear(k, m)}) = ${b}`,
        fmtF(ans),
        [fmtF(addF(ans, frac(1, 1))), fmtF(subF(ans, frac(1, 1))), fmtF(addF(ans, frac(2, 1))), fmtF(frac(rhs + m, k))],
        1.3,
        `${fmtLinear(k, m)} = ${base}^${b} = ${rhs} ⇒ x = ${fmtF(ans)}.`,
        s++
      ));
    }

    // 19.3: log_2(x) + log_2(x - 2) = 3 -> x^2 - 2x - 8 = 0 -> x = 4 (x=-2 extraneous)
    {
      qs.push(makeQ(
        `log₂(x) + log₂(x − 2) = 3 tenglamaning ildizini toping.`,
        '4',
        ['−2', '2', '6', '−2 va 4'],
        2.2,
        `Aniqlanish sohasi: x > 2. Tenglama: x(x − 2) = 2³ = 8 ⇒ x² − 2x − 8 = 0 ⇒ x = 4 yoki x = −2. x > 2 ga ko‘ra x = 4.`,
        s++
      ));
    }
  }

  // =========================================================================
  // F20: Modul tenglama/tengsizliklar va ratsional tengsizliklar (6 Qs)
  // =========================================================================
  {
    // 20.1: Sum of roots of |ax + b| = c
    const modEq = [
      { a: 1, b: -4, c: 7 },  // 11 and -3 -> sum 8
      { a: 2, b: 6, c: 10 }   // 2 and -8 -> sum -6
    ];
    for (const { a, b, c } of modEq) {
      const r1 = (c - b) / a;
      const r2 = (-c - b) / a;
      const sum = r1 + r2;
      qs.push(makeQ(
        `|${fmtLinear(a, b)}| = ${c} tenglamaning barcha ildizlari yig‘indisini toping.`,
        fmtInt(sum),
        [fmtInt(-sum), fmtInt(r1), fmtInt(r2), fmtInt(sum + 2)],
        1.3,
        `Ildizlar: ${fmtInt(r1)} va ${fmtInt(r2)}. Yig‘indi: ${fmtInt(r1)} + (${fmtInt(r2)}) = ${fmtInt(sum)}.`,
        s++
      ));
    }

    // 20.2: Number of integer solutions of |x - a| <= k
    const modIneq = [
      { a: 2, k: 4 },  // [-2..6] -> 9 ints
      { a: -3, k: 5 }  // [-8..2] -> 11 ints
    ];
    for (const { a, k } of modIneq) {
      const cnt = 2 * k + 1;
      qs.push(makeQ(
        `|${fmtLinear(1, -a)}| ≤ ${k} tengsizlikning nechta butun yechimi bor?`,
        fmtInt(cnt),
        [fmtInt(2 * k), fmtInt(2 * k - 1), fmtInt(cnt + 1), fmtInt(k + 1)],
        1.3,
        `Tengsizlik [${fmtInt(a - k)}; ${fmtInt(a + k)}] kesmani beradi. Butun sonlar soni: ${a + k} − (${fmtInt(a - k)}) + 1 = ${cnt}.`,
        s++
      ));
    }

    // 20.3: Rational inequality: (x - a)/(x - b) <= 0 -> count of integer solutions
    const ratIneq = [
      { a: -2, b: 5 },  // [-2; 5) -> 7 ints: -2,-1,0,1,2,3,4
      { a: 1, b: 6 }    // [1; 6) -> 5 ints: 1,2,3,4,5
    ];
    for (const { a, b } of ratIneq) {
      const cnt = b - a;
      qs.push(makeQ(
        `(x ${a < 0 ? `+ ${Math.abs(a)}` : `− ${a}`}) / (x − ${b}) ≤ 0 tengsizlikning nechta butun yechimi bor?`,
        fmtInt(cnt),
        [fmtInt(cnt + 1), fmtInt(cnt - 1), fmtInt(cnt + 2), fmtInt(Math.max(1, cnt - 2))],
        2.2,
        `Oraliqlar usuliga ko‘ra yechim [${fmtInt(a)}; ${b}) yarim interval. Maxraj x ≠ ${b} bo‘lgani uchun butun yechimlar soni: ${b} − (${fmtInt(a)}) = ${cnt} ta.`,
        s++
      ));
    }
  }

  return qs;
}
