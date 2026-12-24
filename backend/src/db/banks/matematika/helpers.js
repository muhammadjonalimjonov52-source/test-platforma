// Exact arithmetic, formatting, and deterministic option-building helpers
// for Matematika Milliy Sertifikat question bank (36..300)

export function gcd(a, b) {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

export function lcm(a, b) {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  if (a === 0 || b === 0) return 0;
  return (a / gcd(a, b)) * b;
}

export function gcdArr(arr) {
  return arr.reduce((acc, x) => gcd(acc, x));
}

export function lcmArr(arr) {
  return arr.reduce((acc, x) => lcm(acc, x));
}

// Exact fraction { n, d } with d > 0 and gcd(|n|, d) = 1
export function frac(n, d = 1) {
  if (d === 0) throw new Error('Division by zero in frac()');
  if (!Number.isInteger(n) || !Number.isInteger(d)) {
    throw new Error(`frac() requires integers, got ${n}/${d}`);
  }
  if (n === 0) return { n: 0, d: 1 };
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

export function addF(a, b) {
  return frac(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function subF(a, b) {
  return frac(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function mulF(a, b) {
  return frac(a.n * b.n, a.d * b.d);
}

export function divF(a, b) {
  if (b.n === 0) throw new Error('Division by zero in divF()');
  return frac(a.n * b.d, a.d * b.n);
}

export function powF(a, e) {
  if (e === 0) return frac(1, 1);
  if (e < 0) return frac(a.d ** (-e), a.n ** (-e));
  return frac(a.n ** e, a.d ** e);
}

export function eqF(a, b) {
  return a.n === b.n && a.d === b.d;
}

// Format signed number using Uzbek minus sign '−' and decimal comma
export function fmtInt(x) {
  if (!Number.isInteger(x)) throw new Error(`fmtInt expected integer, got ${x}`);
  return x < 0 ? `−${Math.abs(x)}` : `${x}`;
}

export function fmtDec(x, maxDigits = 4) {
  const rounded = Number(x.toFixed(maxDigits));
  if (Math.abs(rounded) === 0) return '0';
  const s = rounded.toString().replace('.', ',');
  return rounded < 0 ? `−${s.slice(1)}` : s;
}

export function fmtF(f) {
  const r = frac(f.n, f.d);
  if (r.n === 0) return '0';
  const sign = r.n < 0 ? '−' : '';
  const an = Math.abs(r.n);
  if (r.d === 1) return `${sign}${an}`;
  return `${sign}${an}/${r.d}`;
}

export function fmtMixed(f) {
  const r = frac(f.n, f.d);
  if (r.n === 0) return '0';
  const sign = r.n < 0 ? '−' : '';
  const an = Math.abs(r.n);
  const whole = Math.floor(an / r.d);
  const rem = an % r.d;
  if (rem === 0) return `${sign}${whole}`;
  if (whole === 0) return `${sign}${rem}/${r.d}`;
  return `${sign}${whole} ${rem}/${r.d}`;
}

// Convert non-negative repeating decimal intPart.nonRep(rep) to exact fraction
export function repDecToFrac(intPart, nonRepStr, repStr) {
  const k = nonRepStr.length;
  const m = repStr.length;
  const full = Number(`${intPart}${nonRepStr}${repStr}`);
  const before = Number(`${intPart}${nonRepStr}`);
  const den = (10 ** (k + m)) - (10 ** k);
  return frac(full - before, den);
}

// Convert non-negative exact fraction to shortest repeating decimal string (Uzbek comma)
export function fracToRepDec(f) {
  const r = frac(f.n, f.d);
  const sign = r.n < 0 ? '−' : '';
  let n = Math.abs(r.n);
  const d = r.d;
  const whole = Math.floor(n / d);
  let rem = n % d;
  if (rem === 0) return `${sign}${whole}`;
  const seen = new Map();
  let digits = '';
  while (rem !== 0 && !seen.has(rem)) {
    seen.set(rem, digits.length);
    rem *= 10;
    digits += Math.floor(rem / d);
    rem %= d;
  }
  if (rem === 0) return `${sign}${whole},${digits}`;
  const start = seen.get(rem);
  return `${sign}${whole},${digits.slice(0, start)}(${digits.slice(start)})`;
}

// Modular exponentiation (a^e mod m) using BigInt
export function modPow(base, exp, mod) {
  let b = BigInt(base) % BigInt(mod);
  let e = BigInt(exp);
  const m = BigInt(mod);
  let res = 1n;
  while (e > 0n) {
    if (e % 2n === 1n) res = (res * b) % m;
    b = (b * b) % m;
    e /= 2n;
  }
  return Number(res);
}

// Prime factorization as array of [prime, exponent]
export function primeFactors(n) {
  const res = [];
  let x = Math.abs(Math.round(n));
  for (let p = 2; p * p <= x; p++) {
    if (x % p === 0) {
      let c = 0;
      while (x % p === 0) {
        x /= p;
        c++;
      }
      res.push([p, c]);
    }
  }
  if (x > 1) res.push([x, 1]);
  return res;
}

export function numDivisors(n) {
  return primeFactors(n).reduce((acc, [, e]) => acc * (e + 1), 1);
}

export function sumDivisors(n) {
  return primeFactors(n).reduce((acc, [p, e]) => acc * ((p ** (e + 1) - 1) / (p - 1)), 1);
}

export function factorial(n) {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function nPr(n, r) {
  if (r < 0 || r > n) return 0;
  let res = 1;
  for (let i = 0; i < r; i++) res *= (n - i);
  return res;
}

export function nCr(n, r) {
  if (r < 0 || r > n) return 0;
  r = Math.min(r, n - r);
  let num = 1;
  let den = 1;
  for (let i = 1; i <= r; i++) {
    num *= (n - r + i);
    den *= i;
  }
  return Math.round(num / den);
}

// Format a*x^2 + b*x + c cleanly
export function fmtPoly2(a, b, c) {
  const parts = [];
  if (a !== 0) {
    if (a === 1) parts.push('x²');
    else if (a === -1) parts.push('−x²');
    else parts.push(`${fmtInt(a)}x²`);
  }
  if (b !== 0) {
    const ab = Math.abs(b);
    const term = ab === 1 ? 'x' : `${ab}x`;
    if (parts.length === 0) parts.push(b < 0 ? `−${term}` : term);
    else parts.push(b < 0 ? ` − ${term}` : ` + ${term}`);
  }
  if (c !== 0) {
    const ac = Math.abs(c);
    if (parts.length === 0) parts.push(fmtInt(c));
    else parts.push(c < 0 ? ` − ${ac}` : ` + ${ac}`);
  }
  return parts.length ? parts.join('') : '0';
}

export function fmtPoly3(a, b, c, d) {
  const parts = [];
  const terms = [
    [a, 'x³'],
    [b, 'x²'],
    [c, 'x'],
    [d, '']
  ];
  for (const [coef, v] of terms) {
    if (coef === 0) continue;
    const ac = Math.abs(coef);
    const body = v === '' ? `${ac}` : (ac === 1 ? v : `${ac}${v}`);
    if (parts.length === 0) parts.push(coef < 0 ? `−${body}` : body);
    else parts.push(coef < 0 ? ` − ${body}` : ` + ${body}`);
  }
  return parts.length ? parts.join('') : '0';
}

export function fmtLinear(k, b) {
  const parts = [];
  if (k !== 0) {
    const ak = Math.abs(k);
    const body = ak === 1 ? 'x' : `${ak}x`;
    parts.push(k < 0 ? `−${body}` : body);
  }
  if (b !== 0) {
    const ab = Math.abs(b);
    if (parts.length === 0) parts.push(fmtInt(b));
    else parts.push(b < 0 ? ` − ${ab}` : ` + ${ab}`);
  }
  return parts.length ? parts.join('') : '0';
}

// Simplify k * sqrt(n) -> { k, r } where n = m^2 * r, r square-free
export function simplifySqrt(n) {
  if (n === 0) return { k: 0, r: 1 };
  let k = 1;
  let r = n;
  for (let p = 2; p * p <= r; p++) {
    while (r % (p * p) === 0) {
      r /= (p * p);
      k *= p;
    }
  }
  return { k, r };
}

export function fmtSqrt(n, coef = 1) {
  const s = simplifySqrt(n);
  const k = coef * s.k;
  if (k === 0) return '0';
  const sign = k < 0 ? '−' : '';
  const ak = Math.abs(k);
  if (s.r === 1) return `${sign}${ak}`;
  return ak === 1 ? `${sign}√${s.r}` : `${sign}${ak}√${s.r}`;
}

export function fmtPi(f) {
  const r = frac(f.n, f.d);
  if (r.n === 0) return '0';
  const sign = r.n < 0 ? '−' : '';
  const an = Math.abs(r.n);
  if (r.d === 1) {
    if (an === 1) return `${sign}π`;
    return `${sign}${an}π`;
  }
  return `${sign}${an}π/${r.d}`;
}

// Build 4 unique string options deterministically placing correctText at correctIdx (0..3)
const LABELS = ['A', 'B', 'C', 'D'];

export function buildOptions(correctText, distractors, seed = 0) {
  const norm = (s) => String(s).trim();
  const c = norm(correctText);
  if (!c) throw new Error('Empty correct option text');

  const uniqD = [];
  const seen = new Set([c]);
  for (const d of distractors) {
    const s = norm(d);
    if (!s || seen.has(s)) continue;
    seen.add(s);
    uniqD.push(s);
    if (uniqD.length === 3) break;
  }
  if (uniqD.length !== 3) {
    throw new Error(`Could not build 3 unique distractors for "${c}". Got: ${JSON.stringify(distractors)}`);
  }

  // Deterministic permutation of the 3 distractors based on seed
  const permIdx = Math.abs(seed) % 6;
  const perms = [
    [0, 1, 2], [0, 2, 1], [1, 0, 2],
    [1, 2, 0], [2, 0, 1], [2, 1, 0]
  ][permIdx];
  const orderedD = perms.map((i) => uniqD[i]);

  // Place correct answer at target index 0..3
  const target = Math.abs(seed) % 4;
  const slots = [];
  let di = 0;
  for (let i = 0; i < 4; i++) {
    if (i === target) slots.push(c);
    else slots.push(orderedD[di++]);
  }

  return slots.map((text, idx) => ({
    label: LABELS[idx],
    option_text: text,
    is_correct: idx === target
  }));
}

// Generate numeric integer distractors around exact value
export function intDistractors(val, deltas, allowNegative = true) {
  const out = [];
  for (const d of deltas) {
    const cand = val + d;
    if (!allowNegative && cand <= 0) continue;
    if (cand !== val) out.push(fmtInt(cand));
  }
  // Safe fallback steps
  for (let step = 1; out.length < 10; step++) {
    if (val + step !== val) out.push(fmtInt(val + step));
    if (allowNegative || val - step > 0) out.push(fmtInt(val - step));
  }
  return out;
}

// Create raw question object (numbering applied in index.js)
export function makeQ(stem, correct, distractors, points, explanation, seed = 0) {
  if (!stem || typeof stem !== 'string') throw new Error('Empty stem');
  if (!explanation || typeof explanation !== 'string') throw new Error('Empty explanation');
  if (points !== 1.3 && points !== 2.2) throw new Error(`Invalid points: ${points}`);
  return {
    question_text: stem.trim(),
    code_snippet: '',
    image_url: '',
    points,
    explanation: explanation.trim(),
    options: buildOptions(correct, distractors, seed)
  };
}

// Re-balance A/B/C/D deterministically across final question list and apply numbering 36..300
export function finalizeQuestions(rawList, startNum = 36) {
  const pattern = [1, 3, 0, 2, 2, 0, 3, 1, 0, 1, 2, 3, 3, 2, 1, 0];
  return rawList.map((q, idx) => {
    const num = startNum + idx;
    const stripped = q.question_text.replace(/^\d+\.\s*/, '');
    const correctOpt = q.options.find((o) => o.is_correct);
    const wrongOpts = q.options.filter((o) => !o.is_correct).map((o) => o.option_text);
    const targetIdx = pattern[idx % pattern.length];
    const rot = (idx * 3 + Math.floor(idx / 4)) % 3;
    const rotWrongs = [
      wrongOpts[rot % 3],
      wrongOpts[(rot + 1) % 3],
      wrongOpts[(rot + 2) % 3]
    ];
    const slots = [];
    let wi = 0;
    for (let i = 0; i < 4; i++) {
      if (i === targetIdx) slots.push(correctOpt.option_text);
      else slots.push(rotWrongs[wi++]);
    }
    return {
      question_text: `${num}. ${stripped}`,
      code_snippet: q.code_snippet || '',
      image_url: q.image_url || '',
      points: q.points,
      explanation: q.explanation,
      options: slots.map((text, i) => ({
        label: LABELS[i],
        option_text: text,
        is_correct: i === targetIdx
      }))
    };
  });
}
