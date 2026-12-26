export const HANDWRITING_STYLES = [
  {
    id: 'classic',
    name: 'Klassik husnixat',
    desc: 'Rasmingizdagi kabi egma sharikli ruchka yozuvi',
    fontFamily: '"Marck Script", cursive',
    fontSpec: '400 44px "Marck Script"',
    fontSize: 44,
    fontWeight: '400',
    lineHeight: 54,
    wordGap: 11,
    skewX: -0.09,
    jitterY: 1.5,
    jitterRot: 0.012
  },
  {
    id: 'student',
    name: 'Tezkor konspekt',
    desc: 'Talaba darsda tez yozadigan tabiiy yozuv',
    fontFamily: '"Bad Script", cursive',
    fontSpec: '400 37px "Bad Script"',
    fontSize: 37,
    fontWeight: '400',
    lineHeight: 54,
    wordGap: 10,
    skewX: -0.06,
    jitterY: 2.0,
    jitterRot: 0.016
  },
  {
    id: 'neat',
    name: 'Chiroyli kalligrafik',
    desc: 'Silliq, aniq va tartibli gel ruchka uslubi',
    fontFamily: '"Caveat", cursive',
    fontSpec: '500 46px "Caveat"',
    fontSize: 46,
    fontWeight: '500',
    lineHeight: 54,
    wordGap: 10,
    skewX: -0.04,
    jitterY: 1.1,
    jitterRot: 0.008
  },
  {
    id: 'compact',
    name: 'Ixcham daftar yozuvi',
    desc: 'Kichikroq va o‘qishli yarim-bosma qo‘l yozma',
    fontFamily: '"Pangolin", cursive',
    fontSpec: '400 33px "Pangolin"',
    fontSize: 33,
    fontWeight: '400',
    lineHeight: 50,
    wordGap: 9,
    skewX: -0.02,
    jitterY: 1.0,
    jitterRot: 0.008
  },
  {
    id: 'free',
    name: 'Erkin qo‘l yozma',
    desc: 'Jonli, qat’iy bo‘lmagan tabiiy daftar uslubi',
    fontFamily: '"Neucha", cursive',
    fontSpec: '400 38px "Neucha"',
    fontSize: 38,
    fontWeight: '400',
    lineHeight: 52,
    wordGap: 10,
    skewX: -0.05,
    jitterY: 1.8,
    jitterRot: 0.014
  }
];

export const PAPER_TYPES = [
  {
    id: 'grid',
    name: 'Katakli daftar',
    base: '#f1f0eb',
    lineColor: 'rgba(98, 128, 160, 0.28)',
    marginColor: 'rgba(210, 74, 82, 0.62)',
    swatch: '#e8e8e2'
  },
  {
    id: 'lined',
    name: 'Chiziqli daftar',
    base: '#f3f2ed',
    lineColor: 'rgba(84, 126, 178, 0.34)',
    marginColor: 'rgba(210, 74, 82, 0.62)',
    swatch: '#edf1f7'
  },
  {
    id: 'plain',
    name: 'Oq A4 list',
    base: '#fbfbfa',
    lineColor: 'transparent',
    marginColor: 'transparent',
    swatch: '#ffffff'
  },
  {
    id: 'cream',
    name: 'Sarg‘ish daftar',
    base: '#f5efe0',
    lineColor: 'rgba(138, 125, 98, 0.24)',
    marginColor: 'rgba(198, 78, 72, 0.56)',
    swatch: '#f2e8cf'
  }
];

export const INK_COLORS = [
  { id: 'blue', name: 'Ko‘k ruchka', hex: '#1b3b7a' },
  { id: 'navy', name: 'To‘q ko‘k gel', hex: '#191f58' },
  { id: 'black', name: 'Qora ruchka', hex: '#1f232c' }
];

export const DEFAULT_SAMPLE_TEXT = `Ehtimollar nazariyasiga kirish.
Ehtimollikning klassik ta'rifi

Ehtimollikning asosiy obyekti hodisa bo'lib, hodisaning qay darajada ro'y berishi yoki ro'y bermasligini o'rganamiz.

Hodisa 3 turli bo'ladi:
1. Muqarrar hodisa — tajriba natijasida albatta ro'y beradigan hodisa.
2. Ro'y berishi mumkin bo'lmagan hodisa — hech qachon yuz bermaydigan hodisa.
3. Tasodifiy hodisa — yuz berishi ham, bermasligi ham mumkin bo'lgan hodisa.

Hodisaning ehtimolligi P harfi bilan belgilanadi:
P(A) = m / n
Ro'y bermaslik ehtimolligi q harfi bilan belgilanadi: q = 1 - P(A).
Har qanday hodisaning ehtimolligi 0 ≤ p ≤ 1 oralig'ida bo'ladi.`;

// Deterministic seeded PRNG (Mulberry32)
function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

async function ensureFontLoaded(style) {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await document.fonts.load(style.fontSpec);
    await document.fonts.ready;
  } catch {
    // ignore font load issues and fall back gracefully
  }
}

function drawPaperBackground(ctx, width, height, paper, realism, rng, pageIdx) {
  // Base paper color
  ctx.fillStyle = paper.base;
  ctx.fillRect(0, 0, width, height);

  if (realism) {
    // Subtle smartphone-scan / ambient desk lighting gradient
    const light = ctx.createRadialGradient(
      width * (0.48 + (rng() - 0.5) * 0.08),
      height * (0.42 + (rng() - 0.5) * 0.08),
      120,
      width * 0.5,
      height * 0.5,
      height * 0.72
    );
    light.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    light.addColorStop(0.75, 'rgba(225, 218, 200, 0.05)');
    light.addColorStop(1, 'rgba(120, 114, 100, 0.14)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);

    // Notebook spine shadow on the left edge for lined/grid/cream
    if (paper.id !== 'plain') {
      const spine = ctx.createLinearGradient(0, 0, 74, 0);
      spine.addColorStop(0, 'rgba(30, 35, 42, 0.22)');
      spine.addColorStop(0.35, 'rgba(40, 45, 52, 0.08)');
      spine.addColorStop(1, 'rgba(40, 45, 52, 0)');
      ctx.fillStyle = spine;
      ctx.fillRect(0, 0, 74, height);
    }
  }

  // Grid / lined notebook markings
  if (paper.id === 'grid' || paper.id === 'cream') {
    const step = 38;
    ctx.strokeStyle = paper.lineColor;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (let x = 22; x < width; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = 30; y < height; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    // Vertical red margin line on the right (classic Uzbek notebook look)
    const marginX = width - 110;
    ctx.strokeStyle = paper.marginColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(marginX, 0);
    ctx.lineTo(marginX, height);
    ctx.stroke();
  } else if (paper.id === 'lined') {
    const lineStep = 54;
    ctx.strokeStyle = paper.lineColor;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    for (let y = 110; y < height - 56; y += lineStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    const marginX = width - 110;
    ctx.strokeStyle = paper.marginColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(marginX, 0);
    ctx.lineTo(marginX, height);
    ctx.stroke();
  }

  // Subtle paper fiber grain & faint reverse-page ghosting
  if (realism) {
    ctx.fillStyle = 'rgba(70, 66, 58, 0.032)';
    const specks = 950;
    for (let i = 0; i < specks; i++) {
      const gx = rng() * width;
      const gy = rng() * height;
      const s = 0.8 + rng() * 1.4;
      ctx.fillRect(gx, gy, s, s);
    }

    if (paper.id !== 'plain') {
      ctx.save();
      ctx.strokeStyle = 'rgba(40, 58, 92, 0.032)';
      ctx.lineWidth = 1.6;
      const ghostLines = 14;
      for (let g = 0; g < ghostLines; g++) {
        const gy = 180 + g * 95 + (rng() - 0.5) * 20;
        const startX = 160 + rng() * 180;
        const len = 180 + rng() * 480;
        ctx.beginPath();
        ctx.moveTo(startX, gy);
        ctx.bezierCurveTo(
          startX + len * 0.3,
          gy + (rng() - 0.5) * 9,
          startX + len * 0.7,
          gy + (rng() - 0.5) * 9,
          startX + len,
          gy + (rng() - 0.5) * 6
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    // Subtle page number in top/bottom outer corner
    ctx.save();
    ctx.font = '400 22px "Caveat", cursive';
    ctx.fillStyle = 'rgba(71, 85, 105, 0.42)';
    ctx.fillText(`-${pageIdx + 1}-`, width - 86, height - 34);
    ctx.restore();
  }
}

function wrapLines(ctx, text, style, maxWidth) {
  const rawParagraphs = String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n');
  const lines = [];

  ctx.font = `${style.fontWeight} ${style.fontSize}px ${style.fontFamily}`;

  rawParagraphs.forEach((rawLine, pIdx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      lines.push({ text: '', isBlank: true, isTitle: false, isNumbered: false });
      return;
    }

    const isTitle =
      pIdx <= 1 &&
      trimmed.length <= 58 &&
      !/^\d+[.)]/.test(trimmed) &&
      !/^(Fan|Talaba|Guruh|Sana|Группа|Студент|Предмет|Дата):/i.test(trimmed);
    const isNumbered = /^\d+[.)]\s/.test(trimmed);

    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      const w = ctx.measureText(candidate).width;
      if (w > maxWidth && current) {
        lines.push({ text: current, isBlank: false, isTitle, isNumbered });
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) {
      lines.push({ text: current, isBlank: false, isTitle, isNumbered });
    }
  });

  return lines;
}

export async function renderHandwrittenPages({
  text,
  styleId = 'classic',
  paperType = 'grid',
  inkColor = 'blue',
  realism = true
}) {
  const style = HANDWRITING_STYLES.find((s) => s.id === styleId) || HANDWRITING_STYLES[0];
  const paper = PAPER_TYPES.find((p) => p.id === paperType) || PAPER_TYPES[0];
  const ink = INK_COLORS.find((c) => c.id === inkColor) || INK_COLORS[0];

  await ensureFontLoaded(style);

  const width = 1240;
  const height = 1754;
  const padLeft = paper.id === 'plain' ? 92 : 94;
  const padRight = paper.id === 'plain' ? 92 : 138; // stay cleanly inside red notebook margin
  const padTop = paper.id === 'lined' ? 110 : 96;
  const padBottom = 104;
  const maxWidth = width - padLeft - padRight;

  // Match line baseline rhythm to paper grid/rules
  const lineStep =
    paper.id === 'lined' ? 54 : paper.id === 'grid' || paper.id === 'cream' ? 52 : style.lineHeight + 4;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  const wrappedLines = wrapLines(mCtx, text || DEFAULT_SAMPLE_TEXT, style, maxWidth);

  const maxLinesPerPage = Math.max(10, Math.floor((height - padTop - padBottom) / lineStep));
  const pageChunks = [];
  for (let i = 0; i < wrappedLines.length; i += maxLinesPerPage) {
    pageChunks.push(wrappedLines.slice(i, i + maxLinesPerPage));
  }
  if (pageChunks.length === 0) {
    pageChunks.push([{ text: '', isBlank: true }]);
  }
  // Cap at 6 pages to keep browser snappy
  const cappedChunks = pageChunks.slice(0, 6);

  const inkRgb = hexToRgb(ink.hex);
  const seed = hashString(`${style.id}|${paper.id}|${ink.id}|${text || ''}`);
  const results = [];

  cappedChunks.forEach((lines, pageIdx) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const rng = createRng(seed + pageIdx * 9973);

    drawPaperBackground(ctx, width, height, paper, realism, rng, pageIdx);

    ctx.textBaseline = 'alphabetic';
    ctx.font = `${style.fontWeight} ${style.fontSize}px ${style.fontFamily}`;

    lines.forEach((lineObj, lineIdx) => {
      if (lineObj.isBlank) return;

      const baseY = padTop + (lineIdx + 1) * lineStep - 10;
      const lineDriftX = realism ? (rng() - 0.5) * 14 : 0;
      const lineDriftY = realism ? (rng() - 0.5) * 3.2 : 0;

      let startX = padLeft + lineDriftX;
      if (lineObj.isTitle) {
        const tw = ctx.measureText(lineObj.text).width;
        startX = Math.max(padLeft, padLeft + (maxWidth - tw) / 2 + (realism ? (rng() - 0.5) * 20 : 0));
      }

      const words = lineObj.text.split(/\s+/);
      let cursorX = startX;

      words.forEach((word, wIdx) => {
        const wordWidth = ctx.measureText(word).width;
        const microY = realism ? (rng() - 0.5) * style.jitterY * 2 : 0;
        const rot = realism ? (rng() - 0.5) * style.jitterRot * 2 : 0;
        const alpha = realism ? 0.84 + rng() * 0.14 : 0.96;
        const extraGap = realism ? (rng() - 0.35) * 4.5 : 0;

        ctx.save();
        ctx.translate(cursorX, baseY + lineDriftY + microY);
        ctx.rotate(rot);
        if (style.skewX !== 0) {
          ctx.transform(1, 0, style.skewX, 1, 0, 0);
        }

        // Subtle fountain/ballpoint ink thickness simulation
        ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, ${alpha.toFixed(3)})`;
        ctx.fillText(word, 0, 0);

        if (realism && rng() > 0.45) {
          ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.12)`;
          ctx.fillText(word, 0.55, 0.35);
        }
        ctx.restore();

        const spaceW = ctx.measureText(' ').width || style.wordGap;
        cursorX += wordWidth + spaceW + style.wordGap * 0.35 + extraGap;

        // Avoid awkward overflow on the last word
        if (wIdx < words.length - 1 && cursorX > width - padRight - 10) {
          cursorX = width - padRight - 10;
        }
      });
    });

    results.push({
      pageNumber: pageIdx + 1,
      dataUrl: canvas.toDataURL('image/png')
    });
  });

  return results;
}
