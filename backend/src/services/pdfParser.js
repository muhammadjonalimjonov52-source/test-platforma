import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { parseStructuredText } from './questionTextParser.js';

function buildLinesFromItems(items) {
  if (!items || items.length === 0) return [];
  // Sort top-to-bottom first so we cluster items within 3.5pt vertically into visual rows
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows = [];
  for (const it of sorted) {
    let targetRow = null;
    for (let i = rows.length - 1; i >= Math.max(0, rows.length - 3); i--) {
      if (Math.abs(rows[i].y - it.y) <= 3.5) {
        targetRow = rows[i];
        break;
      }
    }
    if (!targetRow) {
      targetRow = { y: it.y, items: [] };
      rows.push(targetRow);
    }
    targetRow.items.push(it);
  }

  rows.sort((a, b) => b.y - a.y);

  const lines = [];
  for (const row of rows) {
    const rowItems = row.items.sort((a, b) => a.x - b.x);
    let line = '';
    let prevEndX = null;
    let prevStr = '';

    for (const it of rowItems) {
      const s = it.str;
      if (prevEndX !== null) {
        const gap = it.x - prevEndX;
        const needsOptSpace = /[):]$/.test(prevStr) && /^[A-Za-z0-9А-Яа-яЁёЎўҚқҒғҲҳ]/.test(s) && gap >= 0.4;
        if (gap > 16) {
          line += '  ';
        } else if ((gap > 1.0 || needsOptSpace) && !line.endsWith(' ') && !s.startsWith(' ')) {
          line += ' ';
        }
      }
      line += s;
      prevEndX = it.x + it.width;
      prevStr = s.trim();
    }

    const trimmed = line.replace(/\s{3,}/g, '  ').trim();
    if (trimmed) lines.push(trimmed);
  }
  return lines;
}

function findColumnSplitX(items, pageWidth) {
  const minX = pageWidth * 0.44;
  const maxX = pageWidth * 0.56;
  let bestSplit = pageWidth * 0.5;
  let bestCrossings = Infinity;

  for (let x = minX; x <= maxX; x += 4) {
    let crossings = 0;
    for (const it of items) {
      const start = it.x;
      const end = it.x + it.width;
      // Ignore very wide banners (>58% of page width) when scoring gutter
      if (it.width > pageWidth * 0.58) continue;
      if (start < x - 6 && end > x + 6) {
        crossings += 1;
      }
    }
    const distFromCenter = Math.abs(x - pageWidth * 0.5);
    const score = crossings * 100 + distFromCenter * 0.2;
    if (score < bestCrossings) {
      bestCrossings = score;
      bestSplit = x;
    }
  }
  return bestSplit;
}

function extractPageLines(items, pageWidth) {
  if (items.length === 0) return [];
  const splitX = findColumnSplitX(items, pageWidth);

  const wide = [];
  const left = [];
  const right = [];

  for (const it of items) {
    const start = it.x;
    const end = it.x + it.width;
    const isCenteredBanner = start < splitX - 18 && end > splitX + 18;
    if (isCenteredBanner) {
      wide.push(it);
    } else if (start + it.width * 0.5 < splitX) {
      left.push(it);
    } else {
      right.push(it);
    }
  }

  const isTwoColumn =
    left.length >= 6 &&
    right.length >= 6 &&
    wide.length / Math.max(1, items.length) < 0.35;

  if (!isTwoColumn) {
    return buildLinesFromItems(items);
  }

  // Group wide items into horizontal divider rows (top-to-bottom)
  const wideSorted = [...wide].sort((a, b) => b.y - a.y || a.x - b.x);
  const wideBands = [];
  for (const w of wideSorted) {
    const last = wideBands[wideBands.length - 1];
    if (last && Math.abs(last.y - w.y) <= 5) {
      last.items.push(w);
    } else {
      wideBands.push({ y: w.y, items: [w] });
    }
  }

  const outLines = [];
  let upperY = Infinity;

  for (const wb of wideBands) {
    const bandLeft = left.filter((it) => it.y < upperY && it.y > wb.y + 4);
    const bandRight = right.filter((it) => it.y < upperY && it.y > wb.y + 4);
    outLines.push(...buildLinesFromItems(bandLeft));
    outLines.push(...buildLinesFromItems(bandRight));
    outLines.push(...buildLinesFromItems(wb.items));
    upperY = wb.y - 4;
  }

  // Remaining items below last wide band
  const tailLeft = left.filter((it) => it.y <= upperY);
  const tailRight = right.filter((it) => it.y <= upperY);
  outLines.push(...buildLinesFromItems(tailLeft));
  outLines.push(...buildLinesFromItems(tailRight));

  return outLines;
}

export async function parsePdfBuffer(buffer) {
  const data = new Uint8Array(buffer);
  const loadingTask = getDocument({
    data,
    useSystemFonts: true,
    disableFontFace: true,
    isEvalSupported: false,
    verbosity: 0
  });

  const pdfDoc = await loadingTask.promise;
  const pageCount = pdfDoc.numPages;
  const allLines = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    const pageWidth = viewport?.width || 595;
    const content = await page.getTextContent();

    const pageItems = [];
    for (const item of content.items) {
      if (!('str' in item)) continue;
      const text = item.str;
      if (!text || !text.trim()) continue;
      const x = item.transform?.[4] ?? 0;
      const y = item.transform?.[5] ?? 0;
      const width = item.width || 0;
      const height = item.height || 0;

      // Filter standalone page numbers in the bottom margin
      if (y < 42 && /^[-–—\s]*\d{1,3}[-–—\s]*$/.test(text.trim())) {
        continue;
      }

      pageItems.push({ x, y, width, height, str: text });
    }

    const pageLines = extractPageLines(pageItems, pageWidth);
    allLines.push(...pageLines);
  }

  const fullText = allLines.join('\n');
  const { questions, warnings } = parseStructuredText(fullText);

  if (pageCount > 0 && fullText.trim().length === 0) {
    warnings.unshift(
      "PDF fayldan matn ajratib bo'lmadi (ehtimol u skanerlangan rasm PDF). Matnli PDF fayldan foydalaning."
    );
  }

  return {
    questions,
    warnings,
    rawTextPreview: fullText.slice(0, 6000),
    pageCount
  };
}
