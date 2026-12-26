import zlib from 'node:zlib';
import path from 'node:path';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function cleanExtractedText(raw) {
  return String(raw || '')
    .replace(/\u0000/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function extractFromPdf(buffer) {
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
  const allPagesText = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const content = await page.getTextContent();
    const rows = new Map();

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const text = item.str;
      if (!text || !text.trim()) continue;
      const x = item.transform?.[4] ?? 0;
      const y = item.transform?.[5] ?? 0;
      const rowKey = Math.round(y / 3) * 3;
      if (!rows.has(rowKey)) rows.set(rowKey, []);
      rows.get(rowKey).push({ x, str: text, width: item.width || 0 });
    }

    const sortedRowKeys = Array.from(rows.keys()).sort((a, b) => b - a);
    const lines = [];
    for (const key of sortedRowKeys) {
      const items = rows.get(key).sort((a, b) => a.x - b.x);
      let line = '';
      let prevEndX = null;
      for (const it of items) {
        if (prevEndX !== null) {
          const gap = it.x - prevEndX;
          if (gap > 16) line += '  ';
          else if (gap > 2 && !line.endsWith(' ') && !it.str.startsWith(' ')) line += ' ';
        }
        line += it.str;
        prevEndX = it.x + it.width;
      }
      const trimmed = line.trim();
      if (trimmed) lines.push(trimmed);
    }
    if (lines.length > 0) {
      allPagesText.push(lines.join('\n'));
    }
  }

  const text = cleanExtractedText(allPagesText.join('\n\n'));
  if (!text) {
    throw new Error(
      "PDF fayldan matn ajratib bo'lmadi (ehtimol u skanerlangan rasm PDF). Matnli PDF yuklang."
    );
  }
  return { text, pageCount, format: 'pdf' };
}

function readZipEntry(buffer, targetPath) {
  // Locate End of Central Directory record (0x06054b50)
  const minOffset = Math.max(0, buffer.length - 65557);
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("DOCX arxiv tuzilmasi noto'g'ri (ZIP sarlavhasi topilmadi)");
  }

  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  let offset = cdOffset;

  for (let i = 0; i < totalEntries; i++) {
    if (offset + 46 > buffer.length) break;
    if (buffer.readUInt32LE(offset) !== 0x02014b50) break;

    const method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const nameLen = buffer.readUInt16LE(offset + 28);
    const extraLen = buffer.readUInt16LE(offset + 30);
    const commentLen = buffer.readUInt16LE(offset + 32);
    const localHeaderOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString('utf8', offset + 46, offset + 46 + nameLen);

    if (name === targetPath) {
      if (localHeaderOffset + 30 > buffer.length) {
        throw new Error('DOCX ichki fayli shikastlangan');
      }
      const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
      const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const compressed = buffer.subarray(dataStart, dataStart + compressedSize);
      if (method === 0) {
        return compressed;
      }
      if (method === 8) {
        return zlib.inflateRawSync(compressed);
      }
      throw new Error(`Qo'llab-quvvatlanmagan DOCX siqish usuli: ${method}`);
    }

    offset += 46 + nameLen + extraLen + commentLen;
  }

  throw new Error("DOCX ichida word/document.xml topilmadi");
}

function extractFromDocx(buffer) {
  const xmlBuf = readZipEntry(buffer, 'word/document.xml');
  const xml = xmlBuf.toString('utf8');

  // Split by paragraphs preserving line breaks and tabs
  const withBreaks = xml
    .replace(/<w:tab\b[^>]*\/?>/gi, '  ')
    .replace(/<w:br\b[^>]*\/?>/gi, '\n')
    .replace(/<w:cr\b[^>]*\/?>/gi, '\n');

  const paragraphs = [];
  const pRegex = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/gi;
  let match;
  while ((match = pRegex.exec(withBreaks)) !== null) {
    const body = match[1];
    const parts = [];
    const tokenRegex = /<w:t\b[^>]*>([\s\S]*?)<\/w:t>|\n/gi;
    let tm;
    while ((tm = tokenRegex.exec(body)) !== null) {
      if (tm[0] === '\n') {
        parts.push('\n');
      } else {
        parts.push(decodeXmlEntities(tm[1]));
      }
    }
    const line = parts.join('').trim();
    if (line) paragraphs.push(line);
  }

  const text = cleanExtractedText(paragraphs.join('\n'));
  if (!text) {
    throw new Error('DOCX fayl ichida matn topilmadi');
  }
  return { text, pageCount: Math.max(1, Math.ceil(text.length / 1800)), format: 'docx' };
}

function extractFromLegacyDoc(buffer) {
  // Check if someone renamed a .docx to .doc
  if (buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b) {
    return extractFromDocx(buffer);
  }

  // Extract readable Unicode (UTF-16LE) and ASCII/Latin runs from binary OLE .doc
  const runs = [];
  const utf16Text = buffer.toString('utf16le');
  const utf16Matches =
    utf16Text.match(/[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ0-9\s.,:;!?\-—"'()«»№%+=/*≤≥²³√→]{28,}/g) || [];
  for (const m of utf16Matches) {
    const cleaned = m.replace(/\s+/g, ' ').trim();
    const letterCount = (cleaned.match(/[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ]/g) || []).length;
    if (letterCount >= 18 && !/^(Normal|Times New Roman|Calibri|Arial|Microsoft|Root Entry)/i.test(cleaned)) {
      runs.push(cleaned);
    }
  }

  let text = cleanExtractedText(runs.join('\n'));
  if (text.length < 40) {
    const utf8Text = buffer.toString('utf8');
    const utf8Matches =
      utf8Text.match(/[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ0-9 .,;:!?\-—"'()]{30,}/g) || [];
    const fallbackRuns = utf8Matches
      .map((s) => s.trim())
      .filter(
        (s) =>
          (s.match(/[A-Za-zА-Яа-яЁё]/g) || []).length >= 20 &&
          !/Microsoft|SummaryInformation|WordDocument|Normal\.dot|Calibri|Times New Roman/i.test(s)
      );
    text = cleanExtractedText(fallbackRuns.join('\n'));
  }

  if (text.length < 40) {
    throw new Error(
      "Eski .doc formatdagi fayldan matnni to'liq ajratib bo'lmadi. Iltimos, Word dasturida .docx yoki .pdf formatda saqlab yuklang."
    );
  }
  return { text, pageCount: Math.max(1, Math.ceil(text.length / 1800)), format: 'doc' };
}

export async function extractTextFromUploadedFile(buffer, originalName = '') {
  if (!buffer || buffer.length === 0) {
    throw new Error("Yuklangan fayl bo'sh");
  }
  const ext = path.extname(String(originalName || '')).toLowerCase();

  if (ext === '.pdf') {
    return extractFromPdf(buffer);
  }
  if (ext === '.docx') {
    return extractFromDocx(buffer);
  }
  if (ext === '.doc') {
    return extractFromLegacyDoc(buffer);
  }
  if (ext === '.txt') {
    const text = cleanExtractedText(buffer.toString('utf8'));
    if (!text) throw new Error("TXT fayl bo'sh");
    return { text, pageCount: Math.max(1, Math.ceil(text.length / 1800)), format: 'txt' };
  }

  throw new Error(
    "Faqat .pdf, .docx, .doc yoki .txt formatdagi fayllar qo'llab-quvvatlanadi"
  );
}
