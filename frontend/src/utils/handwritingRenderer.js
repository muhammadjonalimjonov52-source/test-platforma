import {
  drawHandSketch,
  estimateDiagramRows,
  sketchCircle,
  sketchLine
} from './handSketchRenderer.js';

export const HANDWRITING_STYLES = [
  {
    id: 'copybook',
    name: 'Maktab husnixati (Rasm 1)',
    desc: 'Uzbek daftaridagi kabi bog‘langan chiroyli kursiv',
    fontFamily: '"Playwrite HR", "Marck Script", cursive',
    fontStyle: 'normal',
    fontWeight: '300',
    fontSize: 40,
    lineHeight: 80,
    wordGap: 20,
    skewX: -0.08,
    jitterY: 2.0,
    jitterRot: 0.016
  },
  {
    id: 'calligraphy',
    name: 'Ingichka daftar (Rasm 2)',
    desc: 'Nafis, baland va tartibli sharikli ruchka yozuvi',
    fontFamily: '"Playwrite AT", "Bad Script", cursive',
    fontStyle: 'normal',
    fontWeight: '300',
    fontSize: 38,
    lineHeight: 80,
    wordGap: 18,
    skewX: -0.06,
    jitterY: 1.9,
    jitterRot: 0.015
  },
  {
    id: 'classic',
    name: 'Klassik yirik (Oldingi rasm)',
    desc: 'Yirik egma sharikli ruchka yozuvi',
    fontFamily: '"Marck Script", cursive',
    fontStyle: 'normal',
    fontWeight: '400',
    fontSize: 60,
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
    fontSize: 50,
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
    fontSize: 60,
    lineHeight: 80,
    wordGap: 16,
    skewX: -0.07,
    jitterY: 1.8,
    jitterRot: 0.015
  },
  {
    id: 'free',
    name: 'Erkin daftar yozuvi',
    desc: 'Tabiiy va qulay qo‘l yozma uslubi',
    fontFamily: '"Neucha", cursive',
    fontStyle: 'normal',
    fontWeight: '400',
    fontSize: 50,
    lineHeight: 80,
    wordGap: 16,
    skewX: -0.09,
    jitterY: 2.4,
    jitterRot: 0.021
  }
];

export const FONT_SCALES = [
  { id: 'small', label: 'Kichik', factor: 0.85 },
  { id: 'normal', label: 'O‘rta (Real)', factor: 1.0 },
  { id: 'large', label: 'Katta', factor: 1.14 }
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

export const SAMPLE_PRESETS = {
  amaliy: `Fan: Matematika
Sana: 26/12/2026

Amaliy ish
Mavzu: Ehtimollik, kombinatorika va kvadrat funksiyalar

[CIRCLE:52] x(x^2 + x - 12) = 0
x_1 = 0,   x_2 = -4,   x_3 = 3

[CIRCLE:55] \\frac{20}{35} = \\frac{4}{7}

[CIRCLE:60] \\frac{C_5^2}{C_5^3} = \\frac{m!}{n!(m-n)!} = \\frac{3!}{2! \\cdot 1!} = \\frac{6}{2} = 3

[CIRCLE:62] P(A) = \\frac{8}{32} = \\frac{1}{4},  q = 1 - \\frac{1}{4} = \\frac{3}{4}

[CHIZMA]{"type":"graph","title":"y = x^2 - 2x - 3 grafigi","fn":"x^2 - 2*x - 3","xMin":-3,"xMax":5,"yMin":-5,"yMax":6,"points":[{"x":1,"y":-4,"label":"A(1;-4)"}]}[/CHIZMA]

[CHIZMA]{"type":"triangle","title":"To'g'ri burchakli ABC","variant":"right","vertices":["A","B","C"],"sides":["a = 6","c = 10","b = 8"],"rightAngle":true}[/CHIZMA]`,

  mustaqil: `Fan: O'zbekiston tarixi
Sana: 26/12/2026

Mamlakatimiz hududida IX–XII asrlarda madaniy Uyg'onish (Renessans) davrining sodir bo'lishi
Mustaqil ish

Reja:
1. Kirish
2. Tarixiy sharoit
3. Ilm-fan rivoji
4. Ta'lim tizimi
5. San'at va me'morchilik
6. Xulosa

IX–XII asrlar Markaziy Osiyo, xususan O'zbekiston hududi, madaniy jihatdan katta rivojlanish bosqichiga kirgan davrdir. Ushbu davr «Islomiy uyg'onish» yoki Birinchi Renessans sifatida tarixga kirgan.

[CHIZMA]{"type":"scheme","title":"Renessans omillari","nodes":["Tinchlik va savdo","Ilm-fan markazlari","Buyuk allomalar"]}[/CHIZMA]

Xulosa: Al-Xorazmiy, Al-Farobiy, Ibn Sino va Al-Beruniy asarlari jahon ilm-fani taraqqiyotiga beqiyos hissa qo'shgan.`,

  atrabotka: `Ehtimollar nazariyasiga kirish.
Ehtimollikning klassik ta'rifi

Ehtimollikning asosiy obyekti hodisa bo'lib, hodisaning qay darajada ro'y berishi yoki ro'y bermasligini o'rganamiz.

Hodisa 3 turli bo'ladi:
1. Muqarrar hodisa
2. Ro'y berishi mumkin bo'lmagan hodisa
3. Tasodifiy hodisa

Hodisaning ehtimolligi [P] harfi bilan belgilanadi:
P(A) = \\frac{m}{n},   q = 1 - P(A)
Har qanday hodisaning ehtimolligi  0 ≤ p ≤ 1`
};

export const DEFAULT_SAMPLE_TEXT = SAMPLE_PRESETS.amaliy;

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
    // ignore
  }
}

// Parse brace-delimited argument starting at index `start` (must be '{')
function readBraceGroup(str, start) {
  if (str[start] !== '{') return null;
  let depth = 0;
  for (let i = start; i < str.length; i++) {
    if (str[i] === '{') depth += 1;
    else if (str[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        return { content: str.slice(start + 1, i), nextIndex: i + 1 };
      }
    }
  }
  return null;
}

// Tokenize a line into handwritten text, circled problem numbers, stacked fractions, square roots, superscripts & subscripts
function tokenizeRichLine(line) {
  const tokens = [];
  let i = 0;
  let textBuf = '';

  const flushText = () => {
    if (textBuf) {
      tokens.push({ type: 'text', value: textBuf });
      textBuf = '';
    }
  };

  while (i < line.length) {
    // [CIRCLE:52]
    if (line.startsWith('[CIRCLE:', i)) {
      const end = line.indexOf(']', i);
      if (end > i + 8) {
        flushText();
        tokens.push({ type: 'circle', value: line.slice(i + 8, end).trim() });
        i = end + 1;
        continue;
      }
    }

    // \frac{num}{den}
    if (line.startsWith('\\frac{', i)) {
      const numGrp = readBraceGroup(line, i + 5);
      if (numGrp && line[numGrp.nextIndex] === '{') {
        const denGrp = readBraceGroup(line, numGrp.nextIndex);
        if (denGrp) {
          flushText();
          tokens.push({
            type: 'frac',
            num: tokenizeRichLine(numGrp.content),
            den: tokenizeRichLine(denGrp.content)
          });
          i = denGrp.nextIndex;
          continue;
        }
      }
    }

    // \sqrt{expr}
    if (line.startsWith('\\sqrt{', i)) {
      const grp = readBraceGroup(line, i + 5);
      if (grp) {
        flushText();
        tokens.push({
          type: 'sqrt',
          inner: tokenizeRichLine(grp.content)
        });
        i = grp.nextIndex;
        continue;
      }
    }

    // Superscript ^2 or ^{n-1} (ignore standalone ^ at word start)
    if (line[i] === '^' && i > 0 && line[i - 1] !== ' ') {
      if (line[i + 1] === '{') {
        const grp = readBraceGroup(line, i + 1);
        if (grp) {
          flushText();
          tokens.push({ type: 'sup', value: grp.content });
          i = grp.nextIndex;
          continue;
        }
      } else if (i + 1 < line.length && /[0-9a-zA-Z+\-!']/.test(line[i + 1])) {
        let j = i + 1;
        while (j < line.length && /[0-9a-zA-Z+\-!']/.test(line[j]) && j - i <= 4) j++;
        flushText();
        tokens.push({ type: 'sup', value: line.slice(i + 1, j) });
        i = j;
        continue;
      }
    }

    // Subscript _1 or _{ij} (only immediately after a letter/digit/paren — avoids snake_case accidents inside words with underscores longer than 3)
    if (line[i] === '_' && i > 0 && /[0-9a-zA-Z)]/.test(line[i - 1])) {
      if (line[i + 1] === '{') {
        const grp = readBraceGroup(line, i + 1);
        if (grp) {
          flushText();
          tokens.push({ type: 'sub', value: grp.content });
          i = grp.nextIndex;
          continue;
        }
      } else if (i + 1 < line.length && /[0-9a-zA-Z]/.test(line[i + 1])) {
        let j = i + 1;
        while (j < line.length && /[0-9]/.test(line[j]) && j - i <= 3) j++;
        if (j === i + 1) j = i + 2; // single letter subscript like a_n
        flushText();
        tokens.push({ type: 'sub', value: line.slice(i + 1, j) });
        i = j;
        continue;
      }
    }

    textBuf += line[i];
    i += 1;
  }
  flushText();
  return tokens;
}

function measureToken(ctx, tok, style, sizePx) {
  if (tok.type === 'text') {
    ctx.font = buildFontString(style, sizePx);
    return ctx.measureText(tok.value).width;
  }
  if (tok.type === 'circle') {
    ctx.font = buildFontString(style, Math.round(sizePx * 0.88));
    const tw = ctx.measureText(tok.value).width;
    return Math.max(sizePx * 1.15, tw + 26) + 14;
  }
  if (tok.type === 'sup' || tok.type === 'sub') {
    ctx.font = buildFontString(style, Math.round(sizePx * 0.65));
    return ctx.measureText(tok.value).width + 3;
  }
  if (tok.type === 'frac') {
    const innerSize = Math.round(sizePx * 0.72);
    const numW = tok.num.reduce((s, t) => s + measureToken(ctx, t, style, innerSize), 0);
    const denW = tok.den.reduce((s, t) => s + measureToken(ctx, t, style, innerSize), 0);
    return Math.max(numW, denW) + 26;
  }
  if (tok.type === 'sqrt') {
    const innerSize = Math.round(sizePx * 0.88);
    const innerW = tok.inner.reduce((s, t) => s + measureToken(ctx, t, style, innerSize), 0);
    return innerW + 30;
  }
  return 0;
}

function drawTokens(ctx, tokens, x, baseY, style, sizePx, inkRgb, realism, rng) {
  let cursorX = x;

  for (const tok of tokens) {
    if (tok.type === 'text') {
      ctx.font = buildFontString(style, sizePx);
      const parts = tok.value.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          const sp = style.wordGap * (sizePx / style.fontSize) * Math.min(2.5, part.length * 0.85);
          cursorX += sp + (realism ? (rng() - 0.25) * 6 : 0);
          continue;
        }
        const w = ctx.measureText(part).width;
        const microY = realism ? (rng() - 0.5) * style.jitterY * 1.8 : 0;
        const rot = realism ? (rng() - 0.5) * style.jitterRot * 1.6 : 0;
        const stretchX = realism ? 0.94 + rng() * 0.12 : 1;
        const alpha = realism ? 0.80 + rng() * 0.17 : 0.95;

        ctx.save();
        ctx.translate(cursorX, baseY + microY);
        ctx.rotate(rot);
        ctx.transform(stretchX, 0, style.skewX, 1, 0, 0);
        ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, ${alpha.toFixed(3)})`;
        ctx.fillText(part, 0, 0);
        if (realism && rng() > 0.35) {
          ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.16)`;
          ctx.fillText(part, 0.7, 0.35);
        }
        ctx.restore();
        cursorX += w * stretchX;
      }
      continue;
    }

    if (tok.type === 'circle') {
      const fSize = Math.round(sizePx * 0.86);
      ctx.font = buildFontString(style, fSize);
      const tw = ctx.measureText(tok.value).width;
      const r = Math.max(sizePx * 0.56, tw / 2 + 12);
      const cx = cursorX + r + 2;
      const cy = baseY - sizePx * 0.26;
      ctx.save();
      ctx.strokeStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.92)`;
      ctx.lineWidth = 2.4;
      sketchCircle(ctx, cx, cy, r, rng, 1.8);
      ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.94)`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tok.value, cx, cy + 1);
      ctx.restore();
      cursorX += r * 2 + 18;
      continue;
    }

    if (tok.type === 'sup') {
      const fSize = Math.round(sizePx * 0.64);
      ctx.save();
      ctx.font = buildFontString(style, fSize);
      ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.92)`;
      ctx.translate(cursorX + 1, baseY - sizePx * 0.36);
      ctx.transform(1, 0, style.skewX, 1, 0, 0);
      ctx.fillText(tok.value, 0, 0);
      cursorX += ctx.measureText(tok.value).width + 3;
      ctx.restore();
      continue;
    }

    if (tok.type === 'sub') {
      const fSize = Math.round(sizePx * 0.64);
      ctx.save();
      ctx.font = buildFontString(style, fSize);
      ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.92)`;
      ctx.translate(cursorX + 1, baseY + sizePx * 0.2);
      ctx.transform(1, 0, style.skewX, 1, 0, 0);
      ctx.fillText(tok.value, 0, 0);
      cursorX += ctx.measureText(tok.value).width + 3;
      ctx.restore();
      continue;
    }

    if (tok.type === 'frac') {
      const innerSize = Math.round(sizePx * 0.72);
      const numW = tok.num.reduce((s, t) => s + measureToken(ctx, t, style, innerSize), 0);
      const denW = tok.den.reduce((s, t) => s + measureToken(ctx, t, style, innerSize), 0);
      const boxW = Math.max(numW, denW) + 20;
      const barY = baseY - sizePx * 0.22;

      // Numerator centered above bar
      drawTokens(ctx, tok.num, cursorX + (boxW - numW) / 2, barY - 12, style, innerSize, inkRgb, realism, rng);
      // Hand-drawn wobbly fraction bar
      ctx.save();
      ctx.strokeStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.9)`;
      ctx.lineWidth = 2.4;
      sketchLine(ctx, cursorX + 2, barY, cursorX + boxW - 2, barY, rng, 1.2, false);
      ctx.restore();
      // Denominator centered below bar
      drawTokens(ctx, tok.den, cursorX + (boxW - denW) / 2, barY + innerSize * 0.98 + 4, style, innerSize, inkRgb, realism, rng);

      cursorX += boxW + 6;
      continue;
    }

    if (tok.type === 'sqrt') {
      const innerSize = Math.round(sizePx * 0.88);
      const innerW = tok.inner.reduce((s, t) => s + measureToken(ctx, t, style, innerSize), 0);
      const topY = baseY - innerSize * 0.86;
      ctx.save();
      ctx.strokeStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.92)`;
      ctx.lineWidth = 2.4;
      // Radical hook + vertical rise + top overbar
      sketchLine(ctx, cursorX + 2, baseY - innerSize * 0.25, cursorX + 8, baseY - innerSize * 0.12, rng, 0.8, false);
      sketchLine(ctx, cursorX + 8, baseY - innerSize * 0.12, cursorX + 16, baseY + 3, rng, 0.8, false);
      sketchLine(ctx, cursorX + 16, baseY + 3, cursorX + 24, topY, rng, 1.0, false);
      sketchLine(ctx, cursorX + 24, topY, cursorX + 28 + innerW, topY, rng, 1.2, false);
      ctx.restore();
      drawTokens(ctx, tok.inner, cursorX + 25, baseY, style, innerSize, inkRgb, realism, rng);
      cursorX += innerW + 32;
    }
  }

  return cursorX;
}

// Parse full document text into layout blocks: text lines (rich or plain) and embedded [CHIZMA] diagrams
function parseDocumentBlocks(rawText, ctx, style, sizePx, maxWidth) {
  const normalized = String(rawText || '').replace(/\r\n/g, '\n');
  const chizmaRegex = /\[CHIZMA\]([\s\S]*?)\[\/CHIZMA\]/gi;
  const segments = [];
  let lastIdx = 0;
  let m;

  while ((m = chizmaRegex.exec(normalized)) !== null) {
    if (m.index > lastIdx) {
      segments.push({ kind: 'text', value: normalized.slice(lastIdx, m.index) });
    }
    let spec = null;
    try {
      spec = JSON.parse(m[1].trim());
    } catch {
      spec = null;
    }
    if (spec && typeof spec === 'object' && spec.type) {
      segments.push({ kind: 'diagram', spec });
    }
    lastIdx = chizmaRegex.lastIndex;
  }
  if (lastIdx < normalized.length) {
    segments.push({ kind: 'text', value: normalized.slice(lastIdx) });
  }

  const blocks = [];
  let paragraphCounter = 0;

  for (const seg of segments) {
    if (seg.kind === 'diagram') {
      blocks.push({
        kind: 'diagram',
        spec: seg.spec,
        rows: estimateDiagramRows(seg.spec)
      });
      continue;
    }

    const lines = seg.value.split('\n');
    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        blocks.push({ kind: 'blank', rows: 0.65 });
        continue;
      }

      const hasRichMath =
        trimmed.includes('\\frac{') ||
        trimmed.includes('\\sqrt{') ||
        trimmed.includes('[CIRCLE:') ||
        /\^[0-9a-zA-Z{]/.test(trimmed) ||
        /_[0-9a-zA-Z{]/.test(trimmed);

      const isCenteredHeading =
        !hasRichMath &&
        trimmed.length <= 54 &&
        !/^\d+[.)]/.test(trimmed) &&
        !/^—\s/.test(trimmed) &&
        !/^(Fan|Talaba|Guruh|Sana|Maqsad|Javob|Предмет|Студент|Группа|Дата|Фан|Талаба|Гуруҳ|Сана):/i.test(
          trimmed
        ) &&
        (trimmed === 'Reja:' ||
          trimmed === 'Esse.' ||
          trimmed === 'Amaliy ish' ||
          trimmed === 'Mustaqil ish' ||
          trimmed === 'Эссе.' ||
          /^(Mavzu|Тема|Мавзу):/i.test(trimmed) ||
          paragraphCounter <= 1);

      paragraphCounter += 1;

      if (hasRichMath) {
        const hasFrac = trimmed.includes('\\frac{');
        const tokens = tokenizeRichLine(trimmed);
        blocks.push({
          kind: 'rich',
          tokens,
          raw: trimmed,
          isCentered: false,
          rows: hasFrac ? 1.7 : 1.05
        });
        continue;
      }

      // Wrap normal text lines cleanly
      ctx.font = buildFontString(style, sizePx);
      const words = trimmed.split(/\s+/);
      let current = '';
      for (const word of words) {
        const cand = current ? `${current} ${word}` : word;
        const w = ctx.measureText(cand).width * 1.06;
        if (w > maxWidth && current) {
          blocks.push({
            kind: 'text',
            text: current,
            isCentered: isCenteredHeading,
            rows: 1
          });
          current = word;
        } else {
          current = cand;
        }
      }
      if (current) {
        blocks.push({
          kind: 'text',
          text: current,
          isCentered: isCenteredHeading,
          rows: 1
        });
      }
    }
  }

  return blocks;
}

function drawPaperBackground(ctx, width, height, paper, realism, rng, pageIdx) {
  ctx.fillStyle = paper.base;
  ctx.fillRect(0, 0, width, height);

  if (realism) {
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
    if (paper.id !== 'plain') {
      const spine = ctx.createLinearGradient(0, 0, 96, 0);
      spine.addColorStop(0, 'rgba(20, 24, 32, 0.30)');
      spine.addColorStop(0.28, 'rgba(30, 34, 42, 0.13)');
      spine.addColorStop(0.65, 'rgba(40, 44, 52, 0.04)');
      spine.addColorStop(1, 'rgba(40, 44, 52, 0)');
      ctx.fillStyle = spine;
      ctx.fillRect(0, 0, 96, height);
    }

    ctx.fillStyle = 'rgba(65, 60, 50, 0.036)';
    for (let i = 0; i < 1100; i++) {
      const gx = rng() * width;
      const gy = rng() * height;
      const s = 0.8 + rng() * 1.4;
      ctx.fillRect(gx, gy, s, s);
    }

    if (paper.id !== 'plain') {
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 52, 86, 0.046)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (let g = 0; g < 15; g++) {
        const gy = 140 + g * 98 + (rng() - 0.5) * 26;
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

    ctx.save();
    ctx.font = '400 28px "Caveat", cursive';
    ctx.fillStyle = 'rgba(42, 58, 92, 0.50)';
    ctx.fillText(`-${pageIdx + 1}-`, width - 78, height - 38);
    ctx.restore();
  }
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
  styleId = 'copybook',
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
  const padLeft = paper.id === 'plain' ? 86 : 82;
  const padRight = paper.id === 'plain' ? 86 : 132;
  const padTop = paper.id === 'grid' || paper.id === 'cream' ? 74 : paper.id === 'lined' ? 114 : 96;
  const padBottom = 96;
  const maxWidth = width - padLeft - padRight;

  const lineStep =
    paper.id === 'grid' || paper.id === 'cream'
      ? 80
      : paper.id === 'lined'
        ? 72
        : Math.round(74 * scaleObj.factor);

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  const blocks = parseDocumentBlocks(text || DEFAULT_SAMPLE_TEXT, mCtx, style, sizePx, maxWidth);

  const usableHeight = height - padTop - padBottom;
  const pageChunks = [];
  let curChunk = [];
  let curY = 0;

  for (const blk of blocks) {
    const blkH = blk.rows * lineStep;
    if (curChunk.length > 0 && curY + blkH > usableHeight) {
      pageChunks.push(curChunk);
      curChunk = [];
      curY = 0;
      if (blk.kind === 'blank') continue;
    }
    curChunk.push(blk);
    curY += blkH;
  }
  if (curChunk.length > 0) pageChunks.push(curChunk);
  if (pageChunks.length === 0) pageChunks.push([{ kind: 'blank', rows: 1 }]);

  const cappedChunks = pageChunks.slice(0, 40);
  const totalPages = cappedChunks.length;
  const inkRgb = hexToRgb(ink.hex);
  const seed = hashString(`${style.id}|${paper.id}|${ink.id}|${fontScale}|${text || ''}`);
  const results = [];

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const chunk = cappedChunks[pageIdx];
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const rng = createRng(seed + pageIdx * 9973);

    drawPaperBackground(ctx, width, height, paper, realism, rng, pageIdx);

    ctx.save();
    if (realism) ctx.globalCompositeOperation = 'multiply';
    ctx.textBaseline = 'alphabetic';

    let yCursor = padTop;

    for (const blk of chunk) {
      const blkH = blk.rows * lineStep;

      if (blk.kind === 'blank') {
        yCursor += blkH;
        continue;
      }

      if (blk.kind === 'diagram') {
        const diagW = Math.min(maxWidth - 40, 820);
        const diagX = padLeft + (maxWidth - diagW) / 2;
        drawHandSketch(ctx, blk.spec, {
          x: diagX,
          y: yCursor + 6,
          width: diagW,
          height: blkH - 12,
          inkRgb,
          style,
          realism,
          rng
        });
        yCursor += blkH;
        continue;
      }

      if (blk.kind === 'rich') {
        const baseY = yCursor + (blk.rows > 1.3 ? blkH * 0.56 : lineStep * 0.72);
        const driftX = realism ? (rng() - 0.5) * 10 : 0;
        drawTokens(ctx, blk.tokens, padLeft + driftX, baseY, style, sizePx, inkRgb, realism, rng);
        yCursor += blkH;
        continue;
      }

      // Plain text line
      const baseY = yCursor + lineStep * 0.72;
      ctx.font = buildFontString(style, sizePx);
      const lineDriftX = realism ? (rng() - 0.5) * 16 : 0;
      const lineDriftY = realism ? (rng() - 0.5) * 4.2 : 0;
      const lineSlope = realism ? (rng() - 0.5) * 0.008 : 0;

      let startX = padLeft + lineDriftX;
      if (blk.isCentered) {
        const tw = ctx.measureText(blk.text).width;
        startX = Math.max(padLeft, padLeft + (maxWidth - tw) / 2 + (realism ? (rng() - 0.5) * 20 : 0));
      }

      const words = blk.text.split(/\s+/);
      let cursorX = startX;
      words.forEach((word, wIdx) => {
        const wordW = ctx.measureText(word).width;
        const slopeOff = (cursorX - startX) * lineSlope;
        const microY = realism ? (rng() - 0.5) * style.jitterY * 1.9 : 0;
        const rot = realism ? (rng() - 0.5) * style.jitterRot * 1.8 : 0;
        const stretchX = realism ? 0.94 + rng() * 0.12 : 1;
        const alpha = realism ? 0.79 + rng() * 0.18 : 0.95;
        const extraGap = realism ? (rng() - 0.25) * 9 : 0;

        ctx.save();
        ctx.translate(cursorX, baseY + lineDriftY + slopeOff + microY);
        ctx.rotate(rot);
        ctx.transform(stretchX, 0, style.skewX, 1, 0, 0);
        ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, ${alpha.toFixed(3)})`;
        ctx.fillText(word, 0, 0);
        if (realism && rng() > 0.35) {
          ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, 0.15)`;
          ctx.fillText(word, 0.7, 0.35);
        }
        ctx.restore();

        cursorX += wordW * stretchX + style.wordGap * scaleObj.factor + extraGap;
        if (wIdx < words.length - 1 && cursorX > width - padRight + 8) {
          cursorX = width - padRight + 8;
        }
      });

      yCursor += blkH;
    }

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
