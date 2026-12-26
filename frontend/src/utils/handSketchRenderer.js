// Pure Canvas 2D hand-sketched diagram renderer (zero external deps, NO eval)

// Safe recursive-descent math expression evaluator supporting:
// +, -, *, /, ^, parentheses, x, pi, e, sin, cos, tan, sqrt, abs, ln, log, exp, implicit mult (2x, x(x-2))
function tokenizeExpr(raw) {
  const s = String(raw || '')
    .toLowerCase()
    .replace(/,/g, '.')
    .replace(/−|–/g, '-')
    .replace(/×|·/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/√\(/g, 'sqrt(')
    .replace(/√([0-9a-z.]+)/g, 'sqrt($1)')
    .replace(/\s+/g, '');

  const rawTokens = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++];
      rawTokens.push({ type: 'num', value: parseFloat(num) });
      continue;
    }
    if (/[a-z]/.test(ch)) {
      let id = '';
      while (i < s.length && /[a-z]/.test(s[i])) id += s[i++];
      if (['sin', 'cos', 'tan', 'tg', 'ctg', 'sqrt', 'abs', 'ln', 'log', 'exp'].includes(id)) {
        rawTokens.push({ type: 'fn', value: id });
      } else if (id === 'pi') {
        rawTokens.push({ type: 'num', value: Math.PI });
      } else if (id === 'e') {
        rawTokens.push({ type: 'num', value: Math.E });
      } else {
        for (const c of id) {
          rawTokens.push({ type: 'var', value: c });
        }
      }
      continue;
    }
    if ('+-*/^()'.includes(ch)) {
      rawTokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }
    i += 1;
  }

  // Insert implicit multiplication (e.g. 2x -> 2*x, x(x+1) -> x*(x+1), )( -> )*( )
  const tokens = [];
  for (let t = 0; t < rawTokens.length; t++) {
    const cur = rawTokens[t];
    if (t > 0) {
      const prev = rawTokens[t - 1];
      const prevIsVal =
        prev.type === 'num' || prev.type === 'var' || (prev.type === 'op' && prev.value === ')');
      const curIsStart =
        cur.type === 'num' ||
        cur.type === 'var' ||
        cur.type === 'fn' ||
        (cur.type === 'op' && cur.value === '(');
      if (prevIsVal && curIsStart) {
        tokens.push({ type: 'op', value: '*' });
      }
    }
    tokens.push(cur);
  }
  return tokens;
}

export function evalMathExpr(expr, xVal = 0) {
  const cleaned = String(expr || '').replace(/^\s*(y|f\(x\))\s*=\s*/i, '');
  const tokens = tokenizeExpr(cleaned);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseAddSub() {
    let left = parseMulDiv();
    while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const right = parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseMulDiv() {
    let left = parseUnary();
    while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
      const op = consume().value;
      const right = parseUnary();
      left = op === '*' ? left * right : right === 0 ? NaN : left / right;
    }
    return left;
  }

  function parseUnary() {
    if (peek() && peek().type === 'op' && peek().value === '+') {
      consume();
      return parseUnary();
    }
    if (peek() && peek().type === 'op' && peek().value === '-') {
      consume();
      return -parseUnary();
    }
    return parsePow();
  }

  function parsePow() {
    let base = parsePrimary();
    if (peek() && peek().type === 'op' && peek().value === '^') {
      consume();
      const exp = parseUnary();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) return NaN;
    if (tok.type === 'num') {
      consume();
      return tok.value;
    }
    if (tok.type === 'var') {
      consume();
      return tok.value === 'x' ? xVal : NaN;
    }
    if (tok.type === 'fn') {
      const fn = consume().value;
      let arg;
      if (peek() && peek().type === 'op' && peek().value === '(') {
        consume();
        arg = parseAddSub();
        if (peek() && peek().type === 'op' && peek().value === ')') consume();
      } else {
        arg = parseUnary();
      }
      if (fn === 'sin') return Math.sin(arg);
      if (fn === 'cos') return Math.cos(arg);
      if (fn === 'tan' || fn === 'tg') return Math.tan(arg);
      if (fn === 'ctg') return Math.tan(arg) === 0 ? NaN : 1 / Math.tan(arg);
      if (fn === 'sqrt') return arg < 0 ? NaN : Math.sqrt(arg);
      if (fn === 'abs') return Math.abs(arg);
      if (fn === 'ln') return arg <= 0 ? NaN : Math.log(arg);
      if (fn === 'log') return arg <= 0 ? NaN : Math.log10(arg);
      if (fn === 'exp') return Math.exp(arg);
      return NaN;
    }
    if (tok.type === 'op' && tok.value === '(') {
      consume();
      const v = parseAddSub();
      if (peek() && peek().type === 'op' && peek().value === ')') consume();
      return v;
    }
    consume();
    return NaN;
  }

  const out = parseAddSub();
  return Number.isFinite(out) ? out : NaN;
}

// Organic hand-drawn pen primitives
function setPen(ctx, inkRgb, width = 2.6, alpha = 0.88) {
  ctx.strokeStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, ${alpha})`;
  ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, ${alpha})`;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

export function sketchLine(ctx, x1, y1, x2, y2, rng, wob = 2.1, doublePass = true) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const passes = doublePass ? 2 : 1;

  for (let p = 0; p < passes; p++) {
    const mx1 = x1 + dx * 0.33 + nx * (rng() - 0.5) * wob * 2;
    const my1 = y1 + dy * 0.33 + ny * (rng() - 0.5) * wob * 2;
    const mx2 = x1 + dx * 0.67 + nx * (rng() - 0.5) * wob * 2;
    const my2 = y1 + dy * 0.67 + ny * (rng() - 0.5) * wob * 2;
    const ex = x2 + (p === 1 ? (rng() - 0.5) * 1.4 : 0);
    const ey = y2 + (p === 1 ? (rng() - 0.5) * 1.4 : 0);
    ctx.beginPath();
    ctx.moveTo(x1 + (p === 1 ? (rng() - 0.5) * 1.2 : 0), y1 + (p === 1 ? (rng() - 0.5) * 1.2 : 0));
    ctx.bezierCurveTo(mx1, my1, mx2, my2, ex, ey);
    if (p === 1) ctx.globalAlpha = 0.25;
    ctx.stroke();
    if (p === 1) ctx.globalAlpha = 1;
  }
}

function sketchDashedLine(ctx, x1, y1, x2, y2, rng, dash = 9, gap = 7) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  for (let d = 0; d < len; d += dash + gap) {
    const end = Math.min(len, d + dash);
    sketchLine(ctx, x1 + ux * d, y1 + uy * d, x1 + ux * end, y1 + uy * end, rng, 0.9, false);
  }
}

function sketchArrow(ctx, x1, y1, x2, y2, rng, headLen = 11) {
  sketchLine(ctx, x1, y1, x2, y2, rng, 1.8);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  sketchLine(ctx, x2, y2, x2 - headLen * Math.cos(ang - 0.42), y2 - headLen * Math.sin(ang - 0.42), rng, 0.8, false);
  sketchLine(ctx, x2, y2, x2 - headLen * Math.cos(ang + 0.42), y2 - headLen * Math.sin(ang + 0.42), rng, 0.8, false);
}

export function sketchEllipse(ctx, cx, cy, rx, ry, rng, wob = 2.2) {
  const steps = 28;
  const pts = [];
  for (let i = 0; i <= steps + 1; i++) {
    const a = (i / steps) * Math.PI * 2;
    const dr = (rng() - 0.5) * wob;
    const wave = Math.sin(a * 3 + rng() * 0.2) * (wob * 0.5);
    pts.push({
      x: cx + (rx + dr + wave) * Math.cos(a),
      y: cy + (ry + dr - wave) * Math.sin(a)
    });
  }
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  ctx.stroke();
}

export function sketchCircle(ctx, cx, cy, r, rng, wob = 2.0) {
  sketchEllipse(ctx, cx, cy, r, r * (0.94 + rng() * 0.1), rng, wob);
}

function sketchRect(ctx, x, y, w, h, rng, wob = 1.8) {
  sketchLine(ctx, x, y, x + w, y, rng, wob);
  sketchLine(ctx, x + w, y, x + w, y + h, rng, wob);
  sketchLine(ctx, x + w, y + h, x, y + h, rng, wob);
  sketchLine(ctx, x, y + h, x, y, rng, wob);
}

function sketchLabel(ctx, text, x, y, size, style, inkRgb, align = 'center') {
  ctx.save();
  ctx.font = `${style.fontStyle || 'normal'} ${style.fontWeight} ${size}px ${style.fontFamily}`;
  ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.92)`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(String(text || ''), x, y);
  ctx.restore();
}

export function estimateDiagramRows(spec) {
  if (!spec || !spec.type) return 0;
  if (spec.type === 'numberline') return 3;
  if (spec.type === 'scheme') return 3;
  if (spec.type === 'venn') return 4;
  return 5; // graph, triangle, circle, quad, solid -> 5 grid lines (400px tall)
}

function drawGraph(ctx, spec, box, inkRgb, style, rng) {
  const xMin = Number.isFinite(Number(spec.xMin)) ? Number(spec.xMin) : -4;
  const xMax = Number.isFinite(Number(spec.xMax)) ? Number(spec.xMax) : 5;
  const yMin = Number.isFinite(Number(spec.yMin)) ? Number(spec.yMin) : -5;
  const yMax = Number.isFinite(Number(spec.yMax)) ? Number(spec.yMax) : 6;

  const padL = 48;
  const padR = 40;
  const padT = 34;
  const padB = 34;
  const gw = box.width - padL - padR;
  const gh = box.height - padT - padB;
  const ox = box.x + padL + ((-xMin) / (xMax - xMin)) * gw;
  const oy = box.y + padT + (yMax / (yMax - yMin)) * gh;

  const toPx = (x) => box.x + padL + ((x - xMin) / (xMax - xMin)) * gw;
  const toPy = (y) => box.y + padT + ((yMax - y) / (yMax - yMin)) * gh;

  setPen(ctx, inkRgb, 2.3, 0.85);
  // Axes
  const axY = Math.max(box.y + padT, Math.min(box.y + box.height - padB, oy));
  const axX = Math.max(box.x + padL, Math.min(box.x + box.width - padR, ox));
  sketchArrow(ctx, box.x + padL - 12, axY, box.x + box.width - padR + 18, axY, rng);
  sketchArrow(ctx, axX, box.y + box.height - padB + 12, axX, box.y + padT - 16, rng);
  sketchLabel(ctx, 'x', box.x + box.width - padR + 28, axY + 2, 28, style, inkRgb);
  sketchLabel(ctx, 'y', axX - 20, box.y + padT - 10, 28, style, inkRgb);
  sketchLabel(ctx, '0', axX - 15, axY + 18, 22, style, inkRgb);

  // Ticks
  setPen(ctx, inkRgb, 1.8, 0.72);
  const stepX = Math.max(1, Math.ceil((xMax - xMin) / 10));
  for (let gx = Math.ceil(xMin); gx <= Math.floor(xMax); gx += stepX) {
    if (gx === 0) continue;
    const px = toPx(gx);
    sketchLine(ctx, px, axY - 5, px, axY + 5, rng, 0.5, false);
    if (Math.abs(gx) <= 8) sketchLabel(ctx, String(gx), px, axY + 18, 19, style, inkRgb);
  }
  const stepY = Math.max(1, Math.ceil((yMax - yMin) / 8));
  for (let gy = Math.ceil(yMin); gy <= Math.floor(yMax); gy += stepY) {
    if (gy === 0) continue;
    const py = toPy(gy);
    sketchLine(ctx, axX - 5, py, axX + 5, py, rng, 0.5, false);
    if (Math.abs(gy) <= 8) sketchLabel(ctx, String(gy), axX - 18, py, 19, style, inkRgb, 'right');
  }

  // Curve
  const fnExpr = spec.fn || 'x^2';
  setPen(ctx, inkRgb, 3.0, 0.94);
  const samples = 140;
  let drawing = false;
  ctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    const xv = xMin + (i / samples) * (xMax - xMin);
    const yv = evalMathExpr(fnExpr, xv);
    if (!Number.isFinite(yv) || yv < yMin - 2 || yv > yMax + 2) {
      drawing = false;
      continue;
    }
    const px = toPx(xv) + (rng() - 0.5) * 0.7;
    const py = toPy(yv) + (rng() - 0.5) * 0.7;
    if (!drawing) {
      ctx.moveTo(px, py);
      drawing = true;
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();

  // Key points
  if (Array.isArray(spec.points)) {
    for (const pt of spec.points) {
      const px = toPx(Number(pt.x));
      const py = toPy(Number(pt.y));
      if (!Number.isFinite(px) || !Number.isFinite(py)) continue;
      setPen(ctx, inkRgb, 1.4, 0.55);
      sketchDashedLine(ctx, px, axY, px, py, rng);
      sketchDashedLine(ctx, axX, py, px, py, rng);
      setPen(ctx, inkRgb, 2.2, 0.95);
      ctx.beginPath();
      ctx.arc(px, py, 4.8, 0, Math.PI * 2);
      ctx.fill();
      if (pt.label) {
        sketchLabel(ctx, pt.label, px + 14, py - 18, 22, style, inkRgb, 'left');
      }
    }
  }

  sketchLabel(ctx, `y = ${fnExpr}`, box.x + box.width - 18, box.y + 18, 24, style, inkRgb, 'right');
}

function drawTriangle(ctx, spec, box, inkRgb, style, rng) {
  const cx = box.x + box.width * 0.5;
  const bottomY = box.y + box.height - 46;
  const topY = box.y + 44;
  const halfW = Math.min(220, box.width * 0.34);

  let A, B, C;
  if (spec.variant === 'right') {
    A = { x: cx - halfW, y: bottomY };
    B = { x: cx + halfW * 0.75, y: bottomY };
    C = { x: cx - halfW, y: topY };
  } else if (spec.variant === 'isosceles' || spec.variant === 'equilateral') {
    A = { x: cx - halfW, y: bottomY };
    B = { x: cx + halfW, y: bottomY };
    C = { x: cx, y: topY };
  } else {
    A = { x: cx - halfW, y: bottomY };
    B = { x: cx + halfW, y: bottomY };
    C = { x: cx - halfW * 0.25, y: topY };
  }

  setPen(ctx, inkRgb, 2.8, 0.92);
  sketchLine(ctx, A.x, A.y, B.x, B.y, rng);
  sketchLine(ctx, B.x, B.y, C.x, C.y, rng);
  sketchLine(ctx, C.x, C.y, A.x, A.y, rng);

  if (spec.rightAngle || spec.variant === 'right') {
    const s = 22;
    sketchLine(ctx, A.x + s, A.y, A.x + s, A.y - s, rng, 0.7, false);
    sketchLine(ctx, A.x, A.y - s, A.x + s, A.y - s, rng, 0.7, false);
  }

  if (spec.heightLabel && spec.variant !== 'right') {
    setPen(ctx, inkRgb, 1.8, 0.7);
    sketchDashedLine(ctx, C.x, C.y, C.x, bottomY, rng);
    sketchLabel(ctx, spec.heightLabel, C.x + 18, (C.y + bottomY) / 2, 24, style, inkRgb, 'left');
  }

  const v = Array.isArray(spec.vertices) ? spec.vertices : ['A', 'B', 'C'];
  sketchLabel(ctx, v[0] || 'A', A.x - 20, A.y + 8, 28, style, inkRgb);
  sketchLabel(ctx, v[1] || 'B', B.x + 20, B.y + 8, 28, style, inkRgb);
  sketchLabel(ctx, v[2] || 'C', C.x, C.y - 22, 28, style, inkRgb);

  if (Array.isArray(spec.sides)) {
    if (spec.sides[0]) sketchLabel(ctx, spec.sides[0], (A.x + B.x) / 2, bottomY + 24, 24, style, inkRgb);
    if (spec.sides[1]) sketchLabel(ctx, spec.sides[1], (B.x + C.x) / 2 + 28, (B.y + C.y) / 2 - 8, 24, style, inkRgb, 'left');
    if (spec.sides[2]) sketchLabel(ctx, spec.sides[2], (A.x + C.x) / 2 - 26, (A.y + C.y) / 2 - 6, 24, style, inkRgb, 'right');
  }
}

function drawCircleSketch(ctx, spec, box, inkRgb, style, rng) {
  const cx = box.x + box.width * 0.5;
  const cy = box.y + box.height * 0.52;
  const r = Math.min(box.height * 0.36, 130);

  setPen(ctx, inkRgb, 2.8, 0.92);
  sketchCircle(ctx, cx, cy, r, rng, 2.5);
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  sketchLabel(ctx, spec.center || 'O', cx - 18, cy + 16, 26, style, inkRgb);

  // Radius
  const ang = -0.35;
  const rx = cx + r * Math.cos(ang);
  const ry = cy + r * Math.sin(ang);
  sketchLine(ctx, cx, cy, rx, ry, rng, 1.5);
  sketchLabel(ctx, spec.radiusLabel || 'R', (cx + rx) / 2, (cy + ry) / 2 - 18, 25, style, inkRgb);

  if (spec.chordLabel) {
    const a1 = 2.1;
    const a2 = 0.7;
    sketchLine(ctx, cx + r * Math.cos(a1), cy + r * Math.sin(a1), cx + r * Math.cos(a2), cy + r * Math.sin(a2), rng, 1.6);
    sketchLabel(ctx, spec.chordLabel, cx + 10, cy + r * 0.7 + 22, 23, style, inkRgb);
  }
}

function drawQuad(ctx, spec, box, inkRgb, style, rng) {
  const cx = box.x + box.width * 0.5;
  const cy = box.y + box.height * 0.52;
  const w = Math.min(340, box.width * 0.52);
  const h = Math.min(180, box.height * 0.56);
  const shape = spec.shape || 'rectangle';

  let pts;
  if (shape === 'square') {
    const s = Math.min(w, h);
    pts = [
      { x: cx - s / 2, y: cy + s / 2 },
      { x: cx + s / 2, y: cy + s / 2 },
      { x: cx + s / 2, y: cy - s / 2 },
      { x: cx - s / 2, y: cy - s / 2 }
    ];
  } else if (shape === 'parallelogram') {
    const shift = 46;
    pts = [
      { x: cx - w / 2 - shift / 2, y: cy + h / 2 },
      { x: cx + w / 2 - shift / 2, y: cy + h / 2 },
      { x: cx + w / 2 + shift / 2, y: cy - h / 2 },
      { x: cx - w / 2 + shift / 2, y: cy - h / 2 }
    ];
  } else if (shape === 'trapezoid') {
    pts = [
      { x: cx - w / 2, y: cy + h / 2 },
      { x: cx + w / 2, y: cy + h / 2 },
      { x: cx + w * 0.3, y: cy - h / 2 },
      { x: cx - w * 0.3, y: cy - h / 2 }
    ];
  } else {
    pts = [
      { x: cx - w / 2, y: cy + h / 2 },
      { x: cx + w / 2, y: cy + h / 2 },
      { x: cx + w / 2, y: cy - h / 2 },
      { x: cx - w / 2, y: cy - h / 2 }
    ];
  }

  setPen(ctx, inkRgb, 2.8, 0.92);
  for (let i = 0; i < 4; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % 4];
    sketchLine(ctx, a.x, a.y, b.x, b.y, rng);
  }
  if (spec.diagonal) {
    setPen(ctx, inkRgb, 1.8, 0.7);
    sketchDashedLine(ctx, pts[0].x, pts[0].y, pts[2].x, pts[2].y, rng);
  }
  if (spec.heightLabel) {
    setPen(ctx, inkRgb, 1.8, 0.7);
    sketchDashedLine(ctx, pts[3].x, pts[3].y, pts[3].x, pts[0].y, rng);
    sketchLabel(ctx, spec.heightLabel, pts[3].x + 16, cy, 24, style, inkRgb, 'left');
  }

  const v = Array.isArray(spec.vertices) ? spec.vertices : ['A', 'B', 'C', 'D'];
  sketchLabel(ctx, v[0], pts[0].x - 18, pts[0].y + 10, 26, style, inkRgb);
  sketchLabel(ctx, v[1], pts[1].x + 18, pts[1].y + 10, 26, style, inkRgb);
  sketchLabel(ctx, v[2], pts[2].x + 18, pts[2].y - 12, 26, style, inkRgb);
  sketchLabel(ctx, v[3], pts[3].x - 18, pts[3].y - 12, 26, style, inkRgb);

  if (Array.isArray(spec.sides)) {
    if (spec.sides[0]) sketchLabel(ctx, spec.sides[0], (pts[0].x + pts[1].x) / 2, pts[0].y + 24, 24, style, inkRgb);
    if (spec.sides[1]) sketchLabel(ctx, spec.sides[1], (pts[1].x + pts[2].x) / 2 + 22, cy, 24, style, inkRgb, 'left');
    if (spec.sides[2]) sketchLabel(ctx, spec.sides[2], (pts[2].x + pts[3].x) / 2, pts[2].y - 22, 24, style, inkRgb);
  }
}

function drawSolid(ctx, spec, box, inkRgb, style, rng) {
  const cx = box.x + box.width * 0.5;
  const cy = box.y + box.height * 0.52;
  const labels = spec.labels || {};
  setPen(ctx, inkRgb, 2.7, 0.92);

  if (spec.shape === 'cone') {
    const rx = 104;
    const ry = 28;
    const apexY = cy - 115;
    const baseY = cy + 92;
    sketchEllipse(ctx, cx, baseY, rx, ry, rng, 1.8);
    sketchLine(ctx, cx, apexY, cx - rx, baseY, rng);
    sketchLine(ctx, cx, apexY, cx + rx, baseY, rng);
    setPen(ctx, inkRgb, 1.8, 0.65);
    sketchDashedLine(ctx, cx, apexY, cx, baseY, rng);
    sketchDashedLine(ctx, cx, baseY, cx + rx, baseY, rng);
    sketchLabel(ctx, labels.h || 'h', cx - 18, (apexY + baseY) / 2, 24, style, inkRgb);
    sketchLabel(ctx, labels.r || 'R', cx + rx / 2, baseY + 16, 23, style, inkRgb);
  } else if (spec.shape === 'pyramid') {
    const apex = { x: cx, y: cy - 110 };
    const p1 = { x: cx - 110, y: cy + 80 };
    const p2 = { x: cx + 65, y: cy + 105 };
    const p3 = { x: cx + 130, y: cy + 40 };
    sketchLine(ctx, p1.x, p1.y, p2.x, p2.y, rng);
    sketchLine(ctx, p2.x, p2.y, p3.x, p3.y, rng);
    sketchLine(ctx, apex.x, apex.y, p1.x, p1.y, rng);
    sketchLine(ctx, apex.x, apex.y, p2.x, p2.y, rng);
    sketchLine(ctx, apex.x, apex.y, p3.x, p3.y, rng);
    setPen(ctx, inkRgb, 1.8, 0.65);
    sketchDashedLine(ctx, p1.x, p1.y, p3.x, p3.y, rng);
    sketchDashedLine(ctx, apex.x, apex.y, cx, cy + 72, rng);
    sketchLabel(ctx, labels.h || 'h', cx + 18, cy - 10, 24, style, inkRgb);
    sketchLabel(ctx, labels.a || 'a', (p1.x + p2.x) / 2, p1.y + 32, 23, style, inkRgb);
  } else {
    // Default cylinder
    const rx = 98;
    const ry = 26;
    const topY = cy - 90;
    const botY = cy + 92;
    sketchEllipse(ctx, cx, topY, rx, ry, rng, 1.8);
    sketchEllipse(ctx, cx, botY, rx, ry, rng, 1.8);
    sketchLine(ctx, cx - rx, topY, cx - rx, botY, rng);
    sketchLine(ctx, cx + rx, topY, cx + rx, botY, rng);
    setPen(ctx, inkRgb, 1.8, 0.65);
    sketchDashedLine(ctx, cx, topY, cx, botY, rng);
    sketchLine(ctx, cx, topY, cx + rx, topY, rng, 1.0, false);
    sketchLabel(ctx, labels.r || 'R', cx + rx / 2, topY - 16, 23, style, inkRgb);
    sketchLabel(ctx, labels.h || 'h', cx + rx + 24, cy, 24, style, inkRgb);
  }
}

function drawVenn(ctx, spec, box, inkRgb, style, rng) {
  const cx = box.x + box.width * 0.5;
  const cy = box.y + box.height * 0.55;
  const r = Math.min(102, box.height * 0.36);
  const sep = r * 0.68;

  setPen(ctx, inkRgb, 2.7, 0.9);
  sketchCircle(ctx, cx - sep, cy, r, rng, 2.4);
  sketchCircle(ctx, cx + sep, cy, r, rng, 2.4);

  const sets = Array.isArray(spec.sets) ? spec.sets : ['A', 'B'];
  sketchLabel(ctx, sets[0] || 'A', cx - sep - r * 0.25, cy - r - 18, 28, style, inkRgb);
  sketchLabel(ctx, sets[1] || 'B', cx + sep + r * 0.25, cy - r - 18, 28, style, inkRgb);
  if (spec.leftText) sketchLabel(ctx, spec.leftText, cx - sep - r * 0.35, cy, 23, style, inkRgb);
  if (spec.middleText) sketchLabel(ctx, spec.middleText, cx, cy, 23, style, inkRgb);
  if (spec.rightText) sketchLabel(ctx, spec.rightText, cx + sep + r * 0.35, cy, 23, style, inkRgb);
}

function drawNumberline(ctx, spec, box, inkRgb, style, rng) {
  const y = box.y + box.height * 0.58;
  const x1 = box.x + 56;
  const x2 = box.x + box.width - 56;
  setPen(ctx, inkRgb, 2.6, 0.9);
  sketchArrow(ctx, x1, y, x2, y, rng);
  sketchLabel(ctx, 'x', x2 + 20, y + 2, 26, style, inkRgb);

  const pts = Array.isArray(spec.points) ? spec.points : [];
  if (pts.length === 0) return;

  const vals = pts.map((p) => Number(p.value));
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = Math.max(2, maxV - minV);
  const mapX = (v) => x1 + 64 + ((v - minV) / span) * (x2 - x1 - 128);

  if (Array.isArray(spec.shade) && spec.shade.length === 2) {
    const sx = mapX(Number(spec.shade[0]));
    const ex = mapX(Number(spec.shade[1]));
    setPen(ctx, inkRgb, 1.8, 0.58);
    for (let sxPos = sx; sxPos < ex; sxPos += 14) {
      sketchLine(ctx, sxPos, y - 2, sxPos + 9, y - 20, rng, 0.8, false);
    }
  }

  for (const p of pts) {
    const px = mapX(Number(p.value));
    setPen(ctx, inkRgb, 2.5, 0.94);
    ctx.beginPath();
    ctx.arc(px, y, 7, 0, Math.PI * 2);
    if (p.filled) ctx.fill();
    else {
      ctx.save();
      ctx.fillStyle = '#ecebe5';
      ctx.fill();
      ctx.restore();
      ctx.stroke();
    }
    sketchLabel(ctx, p.label ?? String(p.value), px, y + 28, 24, style, inkRgb);
  }
}

function drawScheme(ctx, spec, box, inkRgb, style, rng) {
  const nodes = Array.isArray(spec.nodes) && spec.nodes.length > 0
    ? spec.nodes.slice(0, 5)
    : ['Kirish', 'Jarayon', 'Natija'];
  const n = nodes.length;
  const gap = 36;
  const usable = box.width - 60 - gap * (n - 1);
  const nodeW = Math.min(240, Math.max(115, usable / n));
  const nodeH = 74;
  const totalW = nodeW * n + gap * (n - 1);
  let startX = box.x + (box.width - totalW) / 2;
  const y = box.y + (box.height - nodeH) / 2 + 8;

  setPen(ctx, inkRgb, 2.4, 0.9);
  nodes.forEach((label, idx) => {
    sketchRect(ctx, startX, y, nodeW, nodeH, rng, 2.0);
    sketchLabel(ctx, String(label).slice(0, 22), startX + nodeW / 2, y + nodeH / 2, 22, style, inkRgb);
    if (idx < n - 1) {
      sketchArrow(ctx, startX + nodeW + 4, y + nodeH / 2, startX + nodeW + gap - 4, y + nodeH / 2, rng, 9);
    }
    startX += nodeW + gap;
  });
}

export function drawHandSketch(ctx, spec, opts) {
  const { x, y, width, height, inkRgb, style, rng } = opts;
  const box = {
    x,
    y: y + (spec.title ? 34 : 10),
    width,
    height: height - (spec.title ? 42 : 16)
  };

  ctx.save();
  if (spec.title) {
    sketchLabel(ctx, spec.title, x + width / 2, y + 18, 25, style, inkRgb);
  }

  switch (spec.type) {
    case 'graph':
      drawGraph(ctx, spec, box, inkRgb, style, rng);
      break;
    case 'triangle':
      drawTriangle(ctx, spec, box, inkRgb, style, rng);
      break;
    case 'circle':
      drawCircleSketch(ctx, spec, box, inkRgb, style, rng);
      break;
    case 'quad':
      drawQuad(ctx, spec, box, inkRgb, style, rng);
      break;
    case 'solid':
      drawSolid(ctx, spec, box, inkRgb, style, rng);
      break;
    case 'venn':
      drawVenn(ctx, spec, box, inkRgb, style, rng);
      break;
    case 'numberline':
      drawNumberline(ctx, spec, box, inkRgb, style, rng);
      break;
    case 'scheme':
      drawScheme(ctx, spec, box, inkRgb, style, rng);
      break;
    default:
      sketchRect(ctx, box.x + 40, box.y + 20, box.width - 80, box.height - 40, rng);
      sketchLabel(ctx, spec.title || 'Chizma', box.x + box.width / 2, box.y + box.height / 2, 24, style, inkRgb);
  }
  ctx.restore();
}
