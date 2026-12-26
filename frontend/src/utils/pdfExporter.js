// Pure-JS multi-page A4 PDF exporter embedding JPEG canvas pages cleanly (zero external deps)

function dataUrlToBytes(dataUrl) {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function getJpegDimensions(bytes) {
  let offset = 2; // skip 0xFFD8
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    // SOF0 / SOF1 / SOF2 markers
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      const height = (bytes[offset + 5] << 8) | bytes[offset + 6];
      const width = (bytes[offset + 7] << 8) | bytes[offset + 8];
      return { width, height };
    }
    const len = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (len < 2) break;
    offset += 2 + len;
  }
  return { width: 1240, height: 1754 };
}

export function buildMultiPagePdfBytes(pages, options = {}) {
  const encoder = new TextEncoder();
  const chunks = [];
  let cursor = 0;
  const offsets = [0]; // 1-indexed object offsets

  const pushStr = (s) => {
    const b = encoder.encode(s);
    chunks.push(b);
    cursor += b.length;
  };
  const pushBytes = (b) => {
    chunks.push(b);
    cursor += b.length;
  };
  const startObj = (id) => {
    offsets[id] = cursor;
    pushStr(`${id} 0 obj\n`);
  };
  const endObj = () => pushStr('\nendobj\n');

  // PDF Header (binary comment marker ensures binary-safe transfer)
  pushBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  // Object layout:
  // 1: Catalog
  // 2: Pages
  // For each page i (0..N-1):
  //   imgObj = 3 + i*3
  //   contentObj = 4 + i*3
  //   pageObj = 5 + i*3
  const pageCount = pages.length;
  const pageWidthPt = Number(options.pageWidthPt) > 0 ? Number(options.pageWidthPt) : 595.28; // A4 portrait width in pt
  const pageHeightPt = Number(options.pageHeightPt) > 0 ? Number(options.pageHeightPt) : 841.89; // A4 portrait height in pt

  const pageIds = [];
  for (let i = 0; i < pageCount; i++) {
    pageIds.push(5 + i * 3);
  }

  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>');
  endObj();

  startObj(2);
  pushStr(`<< /Type /Pages /Count ${pageCount} /Kids [ ${pageIds.map((id) => `${id} 0 R`).join(' ')} ] >>`);
  endObj();

  pages.forEach((page, i) => {
    const jpegBytes = dataUrlToBytes(page.dataUrl);
    const { width: imgW, height: imgH } = getJpegDimensions(jpegBytes);
    const imgObjId = 3 + i * 3;
    const contentObjId = 4 + i * 3;
    const pageObjId = 5 + i * 3;

    startObj(imgObjId);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushStr('\nendstream');
    endObj();

    const drawCmd = `q\n${pageWidthPt.toFixed(2)} 0 0 ${pageHeightPt.toFixed(2)} 0 0 cm\n/Im${i} Do\nQ\n`;
    const drawBytes = encoder.encode(drawCmd);

    startObj(contentObjId);
    pushStr(`<< /Length ${drawBytes.length} >>\nstream\n`);
    pushBytes(drawBytes);
    pushStr('endstream');
    endObj();

    startObj(pageObjId);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt.toFixed(2)} ${pageHeightPt.toFixed(2)}] ` +
        `/Resources << /XObject << /Im${i} ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>`
    );
    endObj();
  });

  const totalObjs = 3 + pageCount * 3;
  const xrefOffset = cursor;
  pushStr(`xref\n0 ${totalObjs}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id < totalObjs; id++) {
    const pos = String(offsets[id] || 0).padStart(10, '0');
    pushStr(`${pos} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const out = new Uint8Array(cursor);
  let writePos = 0;
  for (const c of chunks) {
    out.set(c, writePos);
    writePos += c.length;
  }
  return out;
}

export function exportPagesToPdf(pages, filename = 'atrabotka.pdf', options = {}) {
  if (!Array.isArray(pages) || pages.length === 0) return;
  const pdfBytes = buildMultiPagePdfBytes(pages, options);
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function exportSlidesToPdf(pages, filename = 'taqdimot.pdf') {
  exportPagesToPdf(pages, filename, { pageWidthPt: 960, pageHeightPt: 540 });
}
