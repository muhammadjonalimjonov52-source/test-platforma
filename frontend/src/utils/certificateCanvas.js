import { getCertificateMeta, buildQrMatrix } from './certificateMeta.js';
import { exportPagesToPdf } from './pdfExporter.js';

const FONT_SERIF = '"PT Serif", Georgia, "Times New Roman", serif';

function traceHex(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawCornerHexCluster(ctx, width, height, corner) {
  const hexes = [
    { cx: 112, cy: 14, r: 24, op: 0.72 },
    { cx: 162, cy: 14, r: 27, op: 0.88 },
    { cx: 214, cy: 14, r: 29, op: 0.96 },
    { cx: 138, cy: 52, r: 27, op: 0.88 },
    { cx: 190, cy: 52, r: 29, op: 0.96 },
    { cx: 242, cy: 52, r: 28, op: 0.92 },
    { cx: 166, cy: 92, r: 28, op: 0.94 },
    { cx: 218, cy: 94, r: 29, op: 0.96 },
    { cx: 194, cy: 134, r: 27, op: 0.88 },
    { cx: 238, cy: 144, r: 26, op: 0.86 }
  ];

  ctx.save();
  if (corner === 'tr') {
    ctx.translate(width - 418, 34);
    ctx.scale(1.46, 1.46);
  } else {
    ctx.translate(38 + 382, height - 34);
    ctx.rotate(Math.PI);
    ctx.scale(1.46, 1.46);
  }

  for (const h of hexes) {
    ctx.globalAlpha = h.op;

    traceHex(ctx, h.cx, h.cy, h.r);
    ctx.fillStyle = 'rgba(241, 226, 190, 0.48)';
    ctx.fill();
    ctx.strokeStyle = '#977233';
    ctx.lineWidth = 4.6;
    ctx.stroke();

    traceHex(ctx, h.cx, h.cy, h.r - 7);
    ctx.fillStyle = 'rgba(250, 242, 222, 0.6)';
    ctx.fill();
    ctx.strokeStyle = '#c49d4e';
    ctx.lineWidth = 2.1;
    ctx.stroke();

    traceHex(ctx, h.cx, h.cy, h.r - 12);
    ctx.globalAlpha = h.op * 0.72;
    ctx.strokeStyle = '#815e26';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawDiamondTrellis(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const step = 44;
  ctx.strokeStyle = 'rgba(182, 148, 78, 0.14)';
  ctx.lineWidth = 1;

  for (let i = -h; i < w + h; i += step) {
    ctx.beginPath();
    ctx.moveTo(x + i, y);
    ctx.lineTo(x + i + h, y + h);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + i, y + h);
    ctx.lineTo(x + i + h, y);
    ctx.stroke();
  }
  ctx.restore();
}

async function loadImageSafe(src) {
  if (!src) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 5000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawAcademicEmblemBadge(ctx, cx, cy, radius, logoImg) {
  ctx.save();
  // Soft shadow + white circular medallion
  ctx.save();
  ctx.shadowColor = 'rgba(105, 76, 26, 0.22)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  // Clip logo inside circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 6, 0, Math.PI * 2);
  ctx.clip();
  if (logoImg) {
    const d = radius * 2.48;
    ctx.drawImage(logoImg, cx - d / 2, cy - d / 2, d, d);
  } else {
    ctx.fillStyle = '#fffdf6';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#5e4418';
    ctx.font = `700 22px ${FONT_SERIF}`;
    ctx.fillText('BILIM', cx, cy - 10);
    ctx.fillStyle = '#8f6b29';
    ctx.font = `700 16px ${FONT_SERIF}`;
    ctx.fillText('MARKAZI', cx, cy + 16);
  }
  ctx.restore();

  // Double gold rim
  const ringGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  ringGrad.addColorStop(0, '#dfc07a');
  ringGrad.addColorStop(0.5, '#a98235');
  ringGrad.addColorStop(1, '#e5cb8d');
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 6, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(200, 168, 92, 0.8)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.restore();
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function fitBoldText(ctx, text, maxWidth, startSize, minSize = 18) {
  let size = startSize;
  ctx.font = `700 ${size}px ${FONT_SERIF}`;
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= 2;
    ctx.font = `700 ${size}px ${FONT_SERIF}`;
  }
  return size;
}

export async function renderCertificateCanvas(cert) {
  try {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // ignore
  }
  const logoImg = await loadImageSafe('/cert/logo.jpg');

  const meta = getCertificateMeta(cert);
  const width = 1240;
  const height = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Warm golden-parchment background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#f3e7c6');
  bg.addColorStop(0.28, '#fcf8ec');
  bg.addColorStop(0.65, '#f9f1db');
  bg.addColorStop(1, '#ede0bc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft center parchment glow
  const glow = ctx.createRadialGradient(width / 2, height * 0.44, 60, width / 2, height * 0.44, 720);
  glow.addColorStop(0, 'rgba(255, 253, 245, 0.72)');
  glow.addColorStop(1, 'rgba(235, 217, 168, 0.14)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Diagonal diamond trellis pattern
  drawDiamondTrellis(ctx, 28, 28, width - 56, height - 56);

  // Double gold borders
  ctx.strokeStyle = '#c5a255';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  ctx.strokeStyle = '#d6b974';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(38, 38, width - 76, height - 76);

  // Clipped corner honeycomb hexagons
  ctx.save();
  ctx.beginPath();
  ctx.rect(38, 38, width - 76, height - 76);
  ctx.clip();
  drawCornerHexCluster(ctx, width, height, 'tr');
  drawCornerHexCluster(ctx, width, height, 'bl');
  ctx.restore();

  // Top-center education emblem (custom logo.png)
  drawAcademicEmblemBadge(ctx, width / 2, 168, 102, logoImg);

  // Organization Header
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#241b0f';
  ctx.font = `700 26px ${FONT_SERIF}`;
  ctx.fillText(meta.orgTop, width / 2, 316);
  ctx.fillText(meta.orgSub, width / 2, 354);

  // Thick dark horizontal bar
  ctx.strokeStyle = '#231a0f';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(86, 394);
  ctx.lineTo(width - 86, 394);
  ctx.stroke();

  // Main Certificate Title
  ctx.fillStyle = '#1e160c';
  ctx.font = `700 40px ${FONT_SERIF}`;
  ctx.fillText(meta.titleLine1, width / 2, 458);
  ctx.fillText(meta.titleLine2, width / 2, 510);

  const leftX = 96;
  const valX = 435;
  const wideValX = 678;
  const rightX = width - 96;

  // Row 1: Sertifikat raqami
  ctx.textAlign = 'left';
  ctx.fillStyle = '#332717';
  ctx.font = `400 28px ${FONT_SERIF}`;
  ctx.fillText('Sertifikat raqami:', leftX, 592);

  ctx.fillStyle = '#191208';
  fitBoldText(ctx, meta.certificateCode, rightX - valX, 29, 22);
  ctx.fillText(meta.certificateCode, valX, 592);

  // Thin gold divider 1
  ctx.strokeStyle = 'rgba(190, 156, 86, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftX, 646);
  ctx.lineTo(rightX, 646);
  ctx.stroke();

  // Recipient block (left)
  const recipientRows = [
    ['Talabgorning shaxsiy kodi:', meta.personalCode],
    ['Familiyasi:', meta.surname],
    ['Ismi:', meta.firstName]
  ];
  let ry = 724;
  for (const [label, value] of recipientRows) {
    ctx.fillStyle = '#332717';
    ctx.font = `400 28px ${FONT_SERIF}`;
    ctx.fillText(label, leftX, ry);

    ctx.fillStyle = '#191208';
    fitBoldText(ctx, value, 898 - valX, 29, 20);
    ctx.fillText(value, valX, ry);
    ry += 62;
  }

  // Gold Grade Medallion (right)
  const mcx = width - 210;
  const mcy = 786;
  const mr = 108;
  ctx.save();
  ctx.shadowColor = 'rgba(115, 86, 26, 0.28)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  const medGrad = ctx.createRadialGradient(mcx - 32, mcy - 36, 12, mcx, mcy, mr);
  medGrad.addColorStop(0, '#fff4cf');
  medGrad.addColorStop(0.54, '#dfc071');
  medGrad.addColorStop(1, '#aa8131');
  ctx.beginPath();
  ctx.arc(mcx, mcy, mr, 0, Math.PI * 2);
  ctx.fillStyle = medGrad;
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(mcx, mcy, mr, 0, Math.PI * 2);
  ctx.strokeStyle = '#b48a37';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(mcx, mcy, mr - 11, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3d2c0f';
  ctx.font = `700 18px ${FONT_SERIF}`;
  ctx.fillText('DARAJA', mcx, mcy - 50);

  ctx.fillStyle = '#241806';
  ctx.font = `700 68px ${FONT_SERIF}`;
  ctx.fillText(meta.grade, mcx, mcy + 6);

  ctx.fillStyle = '#3d2c0f';
  fitBoldText(ctx, meta.medallionSubject, mr * 1.55, 16, 12);
  ctx.fillText(meta.medallionSubject, mcx, mcy + 58);

  // Thin gold divider 2
  ctx.strokeStyle = 'rgba(190, 156, 86, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftX, 928);
  ctx.lineTo(rightX, 928);
  ctx.stroke();

  // Subject & Milliy Sertifikat Scores Block
  const scoreRows = [
    ['Umumta’lim fani:', meta.subjectName],
    ['Umumiy to‘plagan bali:', meta.scoreText],
    ['Umumiy ballga nisbatan foiz ko‘rsatkichi:', meta.percentageText],
    ['Sertifikat darajasi:', meta.grade]
  ];
  let sy = 986;
  ctx.textAlign = 'left';
  for (const [label, value] of scoreRows) {
    ctx.fillStyle = '#332717';
    ctx.font = `400 28px ${FONT_SERIF}`;
    ctx.fillText(label, leftX, sy);

    ctx.fillStyle = '#191208';
    fitBoldText(ctx, value, rightX - wideValX, 29, 20);
    ctx.fillText(value, wideValX, sy);
    sy += 62;
  }

  // Final Test Result Row (open parchment space above — NO extra line, matching photo 1:1)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#332717';
  ctx.font = `400 30px ${FONT_SERIF}`;
  ctx.fillText('Test sinovi natijasi:', leftX, 1272);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#191208';
  ctx.font = `700 32px ${FONT_SERIF}`;
  ctx.fillText(meta.scoreText, rightX, 1272);

  // Thin gold divider 3 (bottom dates separator)
  ctx.strokeStyle = 'rgba(190, 156, 86, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftX, 1396);
  ctx.lineTo(rightX, 1396);
  ctx.stroke();

  // Dates row
  ctx.textAlign = 'left';
  ctx.fillStyle = '#332717';
  ctx.font = `400 25px ${FONT_SERIF}`;
  const issuedPrefix = 'Berilgan sanasi: ';
  ctx.fillText(issuedPrefix, leftX, 1446);
  const issuedPrefixW = ctx.measureText(issuedPrefix).width;
  ctx.fillStyle = '#191208';
  ctx.font = `700 26px ${FONT_SERIF}`;
  ctx.fillText(meta.issuedDate, leftX + issuedPrefixW, 1446);

  const expiryPrefix = 'Amal qilish muddati: ';
  ctx.font = `700 26px ${FONT_SERIF}`;
  const expiryValW = ctx.measureText(meta.expiryDate).width;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#191208';
  ctx.fillText(meta.expiryDate, rightX, 1446);
  ctx.fillStyle = '#332717';
  ctx.font = `400 25px ${FONT_SERIF}`;
  ctx.fillText(expiryPrefix, rightX - expiryValW, 1446);

  // Prominent Centered QR code card
  const qrBoxSize = 214;
  const qrBoxX = width / 2 - qrBoxSize / 2;
  const qrBoxY = 1464;
  ctx.save();
  ctx.shadowColor = 'rgba(85, 62, 20, 0.18)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 12);
  ctx.strokeStyle = 'rgba(180, 146, 76, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const qrMatrix = buildQrMatrix(meta.verifyUrl);
  const pad = 14;
  const drawSize = qrBoxSize - pad * 2;
  const modSize = drawSize / qrMatrix.size;
  ctx.fillStyle = '#111111';
  for (let r = 0; r < qrMatrix.size; r++) {
    for (let c = 0; c < qrMatrix.size; c++) {
      if (qrMatrix.cells[r * qrMatrix.size + c]) {
        ctx.fillRect(
          qrBoxX + pad + c * modSize,
          qrBoxY + pad + r * modSize,
          modSize + 0.35,
          modSize + 0.35
        );
      }
    }
  }

  // Director title (left of QR) & Director name (right of QR)
  const sigY = qrBoxY + qrBoxSize / 2;
  ctx.fillStyle = '#241b0f';
  ctx.font = `700 29px ${FONT_SERIF}`;
  ctx.textAlign = 'right';
  ctx.fillText(meta.directorTitle, qrBoxX - 44, sigY);

  ctx.textAlign = 'left';
  ctx.fillText(meta.directorName, qrBoxX + qrBoxSize + 44, sigY);

  // Bottom disclaimer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8b7448';
  ctx.font = `400 17px ${FONT_SERIF}`;
  ctx.fillText(meta.footerNote, width / 2, 1702);

  return { canvas, meta };
}

export async function downloadCertificatePng(cert) {
  const { canvas, meta } = await renderCertificateCanvas(cert);
  const link = document.createElement('a');
  link.download = `sertifikat-${meta.certificateCode}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export async function downloadCertificatePdf(cert) {
  const { canvas, meta } = await renderCertificateCanvas(cert);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
  exportPagesToPdf([{ dataUrl }], `sertifikat-${meta.certificateCode}.pdf`);
}
