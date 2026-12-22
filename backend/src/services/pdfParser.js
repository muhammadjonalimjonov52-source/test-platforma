import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { parseStructuredText } from './questionTextParser.js';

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
    const content = await page.getTextContent();

    // Group text items into horizontal lines using rounded Y coordinate
    const rows = new Map();
    for (const item of content.items) {
      if (!('str' in item)) continue;
      const text = item.str;
      if (!text || !text.trim()) continue;
      const x = item.transform?.[4] ?? 0;
      const y = item.transform?.[5] ?? 0;
      const rowKey = Math.round(y / 3) * 3;
      if (!rows.has(rowKey)) {
        rows.set(rowKey, []);
      }
      rows.get(rowKey).push({ x, str: text, width: item.width || 0 });
    }

    const sortedRowKeys = Array.from(rows.keys()).sort((a, b) => b - a);
    for (const key of sortedRowKeys) {
      const items = rows.get(key).sort((a, b) => a.x - b.x);
      let line = '';
      let prevEndX = null;

      for (const it of items) {
        if (prevEndX !== null) {
          const gap = it.x - prevEndX;
          if (gap > 18) {
            line += '  ';
          } else if (gap > 2 && !line.endsWith(' ') && !it.str.startsWith(' ')) {
            line += ' ';
          }
        }
        line += it.str;
        prevEndX = it.x + it.width;
      }

      const trimmed = line.trim();
      if (trimmed) {
        allLines.push(trimmed);
      }
    }
  }

  const fullText = allLines.join('\n');
  const { questions, warnings } = parseStructuredText(fullText);

  if (pageCount > 0 && fullText.trim().length === 0) {
    warnings.unshift(
      'PDF fayldan matn ajratib bo\'lmadi (ehtimol u skanerlangan rasm PDF). Matnli PDF fayldan foydalaning.'
    );
  }

  return {
    questions,
    warnings,
    rawTextPreview: fullText.slice(0, 4000),
    pageCount
  };
}
