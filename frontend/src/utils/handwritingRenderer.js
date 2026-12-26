export const HANDWRITING_STYLES = [
  {
    id: 'classic',
    name: 'Klassik husnixat',
    desc: 'Rasmingizdagi kabi yirik egma sharikli ruchka yozuvi',
    fontFamily: '"Marck Script", cursive',
    fontStyle: 'normal',
    fontWeight: '400',
    fontSize: 62,
    lineHeight: 80,
    wordGap: 18,
    skewX: -0.17,
    jitterY: 2.5,
    jitterRot: 0.022
  },
  {
    id: 'student',
    name: 'Tezkor konspekt',
    desc: 'Talaba darsda tez yozadigan tabiiy yozuv',
    fontFamily: '"Bad Script", cursive',
    fontStyle: 'normal',
    fontWeight: '400',
    fontSize: 52,
    lineHeight: 80,
    wordGap: 17,
    skewX: -0.12,
    jitterY: 2.8,
    jitterRot: 0.026
  },
  {
    id: 'neat',
    name: 'Chiroyli kalligrafik',
    desc: 'Silliq, aniq va tartibli gel ruchka uslubi',
    fontFamily: '"Caveat", cursive',
    fontStyle: 'normal',
    fontWeight: '500',
    fontSize: 62,
    lineHeight: 80,
    wordGap: 16,
    skewX: -0.07,
    jitterY: 1.8,
    jitterRot: 0.015
  },
  {
    id: 'modern',
    name: 'Zamonaviy kursiv',
    desc: 'Jonli egma yozuv (Shantell Sans kursiv)',
    fontFamily: '"Shantell Sans", cursive',
    fontStyle: 'italic',
    fontWeight: '400',
    fontSize: 44,
    lineHeight: 80,
    wordGap: 15,
    skewX: -0.05,
    jitterY: 2.0,
    jitterRot: 0.018
  },
  {
    id: 'free',
    name: 'Erkin daftar yozuvi',
    desc: 'Tabiiy va qulay qo‘l yozma uslubi',
    fontFamily: '"Neucha", cursive',
    fontStyle: 'normal',
    fontWeight: '400',
    fontSize: 52,
    lineHeight: 80,
    wordGap: 16,
    skewX: -0.09,
    jitterY: 2.4,
    jitterRot: 0.021
  }
];

export const FONT_SCALES = [
  { id: 'small', label: 'Kichik', factor: 0.84 },
  { id: 'normal', label: 'O‘rta (Real)', factor: 1.0 },
  { id: 'large', label: 'Katta', factor: 1.13 }
];

export const PAPER_TYPES = [
  {
    id: 'grid',
    name: 'Katakli daftar',
    base: '#ecebe5',
    lineColor: 'rgba(86, 120, 158, 0.38)',
    marginColor: 'rgba(195, 58, 68, 0.72)',
    swatch: '#e5e7eb'
  },
  {
    id: 'lined',
    name: 'Chiziqli daftar',
    base: '#efeee9',
    lineColor: 'rgba(78, 120, 172, 0.42)',
    marginColor: 'rgba(195, 58, 68, 0.72)',
    swatch: '#e7eef8'
  },
  {
    id: 'plain',
    name: 'Oq A4 list',
    base: '#fafaf8',
    lineColor: 'transparent',
    marginColor: 'transparent',
    swatch: '#ffffff'
  },
  {
    id: 'cream',
    name: 'Sarg‘ish daftar',
    base: '#f1ead8',
    lineColor: 'rgba(130, 114, 86, 0.30)',
    marginColor: 'rgba(186, 68, 62, 0.65)',
    swatch: '#efe4ca'
  }
];

export const INK_COLORS = [
  { id: 'blue', name: 'Ko‘k ruchka', hex: '#193572' },
  { id: 'navy', name: 'To‘q ko‘k gel', hex: '#151b4f' },
  { id: 'black', name: 'Qora ruchka', hex: '#1c1f26' }
];

export const DEFAULT_SAMPLE_TEXT = `Ehtimollar nazariyasiga kirish.
Ehtimollikning klassik ta'rifi

Ehtimollikning asosiy obyekti hodisa bo'lib, hodisaning qay darajada ro'y berishi yoki ro'y bermasligini o'rganamiz.

Hodisa 3 turli bo'ladi:
1. Muqarrar hodisa
2. Ro'y berishi mumkin bo'lmagan hodisa
3. Tasodifiy hodisa

Hodisaning ehtimolligi [P] harfi bilan belgilanadi:
ro'y bermaslik ehtimolligi [q].
Hodisaning ehtimolligi  0 ≤ p ≤ 1`;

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

function buildFontString(style, sizePx) {
  return `${style.fontStyle || 'normal'} ${style.fontWeight} ${sizePx}px ${style.fontFamily}`;
}

async function ensureFontLoaded(style, sizePx) {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await document.fonts.load(buildFontString(style, sizePx));
    await document.fonts.ready;
  } catch {
    // fallback gracefully
  }
}

function drawPaperBackground(ctx, width, height, paper, realism, rng, pageIdx) {
  ctx.fillStyle = paper.base;
  ctx.fillRect(0, 0, width, height);

  if (realism) {
    // Soft smartphone-photo ambient lighting gradient
    const light = ctx.createRadialGradient(
      width * (0.46 + (rng() - 0.5) * 0.08),
      height * (0.44 + (rng() - 0.5) * 0.08),
      100,
      width * 0.5,
      height * 0.5,
      height * 0.72
    );
    light.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    light.addColorStop(0.7, 'rgba(220, 214, 198, 0.04)');
    light.addColorStop(1, 'rgba(92, 86, 74, 0.20)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);
  }

  // Authentic 5mm-like squared grid (40px cells -> 2 cells = 80px writing line!)
  if (paper.id === 'grid' || paper.id === 'cream') {
    const step = 40;
    ctx.strokeStyle = paper.lineColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = 20; x < width; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = 34; y < height; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    // Red vertical margin line on the right (classic Uzbek notebook look)
    const marginX = width - 102;
    ctx.strokeStyle = paper.marginColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(marginX, 0);
    ctx.lineTo(marginX, height);
    ctx.stroke();
  } else if (paper.id === 'lined') {
    const lineStep = 72;
    ctx.strokeStyle = paper.lineColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let y = 114; y < height - 56; y += lineStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    const marginX = width - 102;
    ctx.strokeStyle = paper.marginColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(marginX, 0);
    ctx.lineTo(marginX, height);
    ctx.stroke();
  }

  if (realism) {
    // Left notebook spine fold shadow (like photographed open notebook page)
    if (paper.id !== 'plain') {
      const spine = ctx.createLinearGradient(0, 0, 96, 0);
      spine.addColorStop(0, 'rgba(20, 24, 32, 0.30)');
      spine.addColorStop(0.28, 'rgba(30, 34, 42, 0.13)');
      spine.addColorStop(0.65, 'rgba(40, 44, 52, 0.04)');
      spine.addColorStop(1, 'rgba(40, 44, 52, 0)');
      ctx.fillStyle = spine;
      ctx.fillRect(0, 0, 96, height);
    }

    // Fine organic paper fiber noise
    ctx.fillStyle = 'rgba(65, 60, 50, 0.036)';
    for (let i = 0; i < 1200; i++) {
      const gx = rng() * width;
      const gy = rng() * height;
      const s = 0.8 + rng() * 1.5;
      ctx.fillRect(gx, gy, s, s);
    }

    // Subtle bleed-through ink ghosting from reverse side of sheet
    if (paper.id !== 'plain') {
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 52, 86, 0.048)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (let g = 0; g < 16; g++) {
        const gy = 140 + g * 96 + (rng() - 0.5) * 28;
        let sx = 120 + rng() * 160;
        const chunks = 2 + Math.floor(rng() * 3);
        for (let c = 0; c < chunks; c++) {
          const len = 90 + rng() * 170;
          ctx.beginPath();
          ctx.moveTo(sx, gy);
          ctx.bezierCurveTo(
            sx + len * 0.25,
            gy + (rng() - 0.5) * 14,
            sx + len * 0.68,
            gy + (rng() - 0.5) * 14,
            sx + len,
            gy + (rng() - 0.5) * 8
          );
          ctx.stroke();
          sx += len + 34 + rng() * 48;
          if (sx > width - 160) break;
        }
      }
      ctx.restore();
    }

    // Small natural handwritten page number
    ctx.save();
    ctx.font = '400 28px "Caveat", cursive';
    ctx.fillStyle = 'rgba(42, 58, 92, 0.50)';
    ctx.fillText(`-${pageIdx + 1}-`, width - 78, height - 38);
    ctx.restore();
  }
}

function wrapLines(ctx, text, style, sizePx, maxWidth) {
  const rawParagraphs = String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n');
  const lines = [];

  ctx.font = buildFontString(style, sizePx);

  rawParagraphs.forEach((rawLine, pIdx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      lines.push({ text: '', isBlank: true, isTitle: false });
      return;
    }

    const isHeaderMeta = /^(Fan|Talaba|Guruh|Sana|Предмет|Студент|Группа|Дата|Фан|Талаба|Гуруҳ|Сана):/i.test(
      trimmed
    );
    const isTitle =
      !isHeaderMeta &&
      pIdx <= 7 &&
      trimmed.length <= 54 &&
      !/^\d+[.)]/.test(trimmed) &&
      !/^—\s/.test(trimmed) &&
      (/^(Mavzu|Тема|Мавзу):/i.test(trimmed) || pIdx <= 1);

    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      const w = ctx.measureText(candidate).width * 1.07; // room for organic word spacing
      if (w > maxWidth && current) {
        lines.push({ text: current, isBlank: false, isTitle });
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) {
      lines.push({ text: current, isBlank: false, isTitle });
    }
  });

  return lines;
}

function yieldFrame() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });
}

export async function renderHandwrittenPages({
  text,
  styleId = 'classic',
  paperType = 'grid',
  inkColor = 'blue',
  fontScale = 'normal',
  realism = true,
  onProgress = null
}) {
  const style = HANDWRITING_STYLES.find((s) => s.id === styleId) || HANDWRITING_STYLES[0];
  const paper = PAPER_TYPES.find((p) => p.id === paperType) || PAPER_TYPES[0];
  const ink = INK_COLORS.find((c) => c.id === inkColor) || INK_COLORS[0];
  const scaleObj = FONT_SCALES.find((f) => f.id === fontScale) || FONT_SCALES[1];
  const sizePx = Math.round(style.fontSize * scaleObj.factor);

  await ensureFontLoaded(style, sizePx);

  const width = 1240;
  const height = 1754;
  const padLeft = paper.id === 'plain' ? 86 : 80;
  const padRight = paper.id === 'plain' ? 86 : 132;
  const padTop = paper.id === 'grid' || paper.id === 'cream' ? 74 : paper.id === 'lined' ? 114 : 96;
  const padBottom = 92;
  const maxWidth = width - padLeft - padRight;

  // Exact 2-grid-square rhythm (80px) on squared notebook paper!
  const lineStep =
    paper.id === 'grid' || paper.id === 'cream'
      ? 80
      : paper.id === 'lined'
        ? 72
        : Math.round(74 * scaleObj.factor);

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  const wrappedLines = wrapLines(mCtx, text || DEFAULT_SAMPLE_TEXT, style, sizePx, maxWidth);

  const maxLinesPerPage = Math.max(10, Math.floor((height - padTop - padBottom) / lineStep));
  const pageChunks = [];
  for (let i = 0; i < wrappedLines.length; i += maxLinesPerPage) {
    pageChunks.push(wrappedLines.slice(i, i + maxLinesPerPage));
  }
  if (pageChunks.length === 0) {
    pageChunks.push([{ text: '', isBlank: true }]);
  }
  // Support up to 40 pages cleanly
  const cappedChunks = pageChunks.slice(0, 40);
  const totalPages = cappedChunks.length;

  const inkRgb = hexToRgb(ink.hex);
  const seed = hashString(`${style.id}|${paper.id}|${ink.id}|${fontScale}|${text || ''}`);
  const results = [];

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const lines = cappedChunks[pageIdx];
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const rng = createRng(seed + pageIdx * 9973);

    drawPaperBackground(ctx, width, height, paper, realism, rng, pageIdx);

    ctx.save();
    // Physically blend ballpoint ink into grid lines and paper texture!
    if (realism) {
      ctx.globalCompositeOperation = 'multiply';
    }
    ctx.textBaseline = 'alphabetic';
    ctx.font = buildFontString(style, sizePx);

    lines.forEach((lineObj, lineIdx) => {
      if (lineObj.isBlank) return;

      // Baseline lands neatly on every 2nd grid line
      const gridLineY =
        paper.id === 'grid' || paper.id === 'cream'
          ? 34 + (lineIdx + 2) * 80 - 40
          : padTop + (lineIdx + 1) * lineStep;
      const lineDriftX = realism ? (rng() - 0.5) * 18 : 0;
      const lineDriftY = realism ? (rng() - 0.5) * 4.5 : 0;
      const lineSlope = realism ? (rng() - 0.5) * 0.0085 : 0;

      let startX = padLeft + lineDriftX;
      if (lineObj.isTitle) {
        const tw = ctx.measureText(lineObj.text).width;
        startX = Math.max(
          padLeft,
          padLeft + (maxWidth - tw) / 2 + (realism ? (rng() - 0.5) * 28 : 0)
        );
      }

      const words = lineObj.text.split(/\s+/);
      let cursorX = startX;

      words.forEach((word, wIdx) => {
        const wordWidth = ctx.measureText(word).width;
        const slopeOffset = (cursorX - startX) * lineSlope;
        const microY = realism ? (rng() - 0.5) * style.jitterY * 2 : 0;
        const rot = realism ? (rng() - 0.5) * style.jitterRot * 2 : 0;
        const stretchX = realism ? 0.94 + rng() * 0.13 : 1;
        const alpha = realism ? 0.78 + rng() * 0.18 : 0.95;
        const extraGap = realism ? (rng() - 0.25) * 10 : 0;

        ctx.save();
        ctx.translate(cursorX, gridLineY + lineDriftY + slopeOffset + microY);
        ctx.rotate(rot);
        ctx.transform(stretchX, 0, style.skewX, 1, 0, 0);

        ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, ${alpha.toFixed(3)})`;
        ctx.fillText(word, 0, 0);

        // Subtle ballpoint ink thickness / pooling
        if (realism && rng() > 0.35) {
          ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.16)`;
          ctx.fillText(word, 0.75, 0.4);
        }
        ctx.restore();

        const spaceW = style.wordGap * scaleObj.factor;
        cursorX += wordWidth * stretchX + spaceW + extraGap;

        if (wIdx < words.length - 1 && cursorX > width - padRight + 8) {
          cursorX = width - padRight + 8;
        }
      });
    });

    ctx.restore();

    results.push({
      pageNumber: pageIdx + 1,
      dataUrl: canvas.toDataURL('image/jpeg', 0.91)
    });

    if (typeof onProgress === 'function') {
      onProgress(pageIdx + 1, totalPages);
    }
    if ((pageIdx + 1) % 2 === 0 && pageIdx + 1 < totalPages) {
      await yieldFrame();
    }
  }

  return results;
}
