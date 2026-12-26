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
  // Matches CertificateCard.jsx honeycomb ornament
  const hexes = [
    { cx: 196, cy: 18, r: 28, op: 0.92 },
    { cx: 146, cy: 36, r: 29, op: 0.95 },
    { cx: 214, cy: 68, r: 29, op: 0.9 },
    { cx: 164, cy: 90, r: 31, op: 0.98 },
    { cx: 218, cy: 122, r: 29, op: 0.94 },
    { cx: 184, cy: 148, r: 27, op: 0.85 },
    { cx: 230, cy: 174, r: 26, op: 0.8 }
  ];

  ctx.save();
  if (corner === 'tr') {
    ctx.translate(width - 380, 34);
    ctx.scale(1.42, 1.42);
  } else {
    ctx.translate(38 + 355, height - 38);
    ctx.rotate(Math.PI);
    ctx.scale(1.42, 1.42);
  }

  for (const h of hexes) {
    ctx.globalAlpha = h.op;

    traceHex(ctx, h.cx, h.cy, h.r);
    ctx.fillStyle = 'rgba(243, 231, 200, 0.45)';
    ctx.fill();
    ctx.strokeStyle = '#9a7638';
    ctx.lineWidth = 4.8;
    ctx.stroke();

    traceHex(ctx, h.cx, h.cy, h.r - 7);
    ctx.fillStyle = 'rgba(250, 242, 222, 0.55)';
    ctx.fill();
    ctx.strokeStyle = '#c49f54';
    ctx.lineWidth = 2.1;
    ctx.stroke();

    traceHex(ctx, h.cx, h.cy, h.r - 12);
    ctx.globalAlpha = h.op * 0.7;
    ctx.strokeStyle = '#86632b';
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

function drawStar(ctx, cx, cy, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const px = cx + r * Math.cos(a);
    const py = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawAcademicEmblem(ctx, cx, cy, radius) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = radius / 70;
  ctx.scale(s, s);

  // Outer shadow + white disc
  ctx.save();
  ctx.shadowColor = 'rgba(110, 82, 30, 0.22)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 66, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  // Double gold ring
  const ringGrad = ctx.createLinearGradient(-66, -66, 66, 66);
  ringGrad.addColorStop(0, '#dfc07a');
  ringGrad.addColorStop(0.5, '#a98235');
  ringGrad.addColorStop(1, '#e5cb8d');
  ctx.beginPath();
  ctx.arc(0, 0, 66, 0, Math.PI * 2);
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 61, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(200, 168, 92, 0.85)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Laurel wreath leaves
  ctx.fillStyle = 'rgba(181, 141, 61, 0.92)';
  const leaves = [
    [-46, 10, -70],
    [-41, 21, -55],
    [-35, 30, -38],
    [-26, 38, -22],
    [-15, 43, -8],
    [46, 10, 70],
    [41, 21, 55],
    [35, 30, 38],
    [26, 38, 22],
    [15, 43, 8]
  ];
  for (const [lx, ly, deg] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 45, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = '#9b752c';
  ctx.fill();

  // Heraldic Shield (shifted by -70, -70 from SVG)
  const shieldGrad = ctx.createLinearGradient(0, -40, 0, 36);
  shieldGrad.addColorStop(0, '#fffdf6');
  shieldGrad.addColorStop(1, '#f3e6c6');
  ctx.beginPath();
  ctx.moveTo(-34, -40);
  ctx.lineTo(34, -40);
  ctx.lineTo(34, -2);
  ctx.bezierCurveTo(34, 18, 18, 29, 0, 36);
  ctx.bezierCurveTo(-18, 29, -34, 18, -34, -2);
  ctx.closePath();
  ctx.fillStyle = shieldGrad;
  ctx.fill();
  ctx.strokeStyle = '#7f5e23';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-29.5, -35.5);
  ctx.lineTo(29.5, -35.5);
  ctx.lineTo(29.5, -2.5);
  ctx.bezierCurveTo(29.5, 14.5, 15.5, 24.5, 0, 30.8);
  ctx.bezierCurveTo(-15.5, 24.5, -29.5, 14.5, -29.5, -2.5);
  ctx.closePath();
  ctx.strokeStyle = '#c9a452';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Three stars
  ctx.fillStyle = '#b98f3b';
  drawStar(ctx, 0, -46.5, 5, 2.2);
  drawStar(ctx, -14, -44.2, 3.6, 1.6);
  drawStar(ctx, 14, -44.2, 3.6, 1.6);

  // Graduation Cap
  ctx.beginPath();
  ctx.moveTo(0, -29);
  ctx.lineTo(21, -21);
  ctx.lineTo(0, -13);
  ctx.lineTo(-21, -21);
  ctx.closePath();
  ctx.fillStyle = '#5e4418';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-12, -16.8);
  ctx.lineTo(-12, -9.5);
  ctx.bezierCurveTo(-12, -6.8, 12, -6.8, 12, -9.5);
  ctx.lineTo(12, -16.8);
  ctx.lineTo(0, -12.2);
  ctx.closePath();
  ctx.fillStyle = '#8f6b29';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(20, -20.5);
  ctx.lineTo(20, -8.5);
  ctx.strokeStyle = '#b98f3b';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(20, -7.8, 2.1, 0, Math.PI * 2);
  ctx.fillStyle = '#b98f3b';
  ctx.fill();

  // Open Book
  ctx.beginPath();
  ctx.moveTo(-17, -1);
  ctx.quadraticCurveTo(-8.5, -3.5, 0, 0.5);
  ctx.quadraticCurveTo(8.5, -3.5, 17, -1);
  ctx.lineTo(17, 7);
  ctx.quadraticCurveTo(8.5, 4.8, 0, 8.5);
  ctx.quadraticCurveTo(-8.5, 4.8, -17, 7);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#7f5e23';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 0.5);
  ctx.lineTo(0, 8.5);
  ctx.strokeStyle = '#7f5e23';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Text inside shield
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3e2c11';
  ctx.font = `700 7.5px ${FONT_SERIF}`;
  ctx.fillText('BILIM MARKAZI', 0, 17.5);
  ctx.fillStyle = '#8f6b29';
  ctx.font = `700 4.6px ${FONT_SERIF}`;
  ctx.fillText('TA’LIM · SERTIFIKAT', 0, 24.5);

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

export function renderCertificateCanvas(cert) {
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

  // Soft center parchment light glow
  const glow = ctx.createRadialGradient(width / 2, height * 0.44, 60, width / 2, height * 0.44, 720);
  glow.addColorStop(0, 'rgba(255, 253, 245, 0.7)');
  glow.addColorStop(1, 'rgba(235, 217, 168, 0.12)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Repeating diagonal diamond trellis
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

  // Top-center education emblem
  drawAcademicEmblem(ctx, width / 2, 166, 98);

  // Organization Header
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#241b0f';
  ctx.font = `700 26px ${FONT_SERIF}`;
  ctx.fillText(meta.orgTop, width / 2, 314);
  ctx.fillText(meta.orgSub, width / 2, 352);

  // Thick dark horizontal bar
  ctx.strokeStyle = '#231a0f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(88, 392);
  ctx.lineTo(width - 88, 392);
  ctx.stroke();

  // Main Certificate Title
  ctx.fillStyle = '#1e160c';
  ctx.font = `700 40px ${FONT_SERIF}`;
  ctx.fillText(meta.titleLine1, width / 2, 456);
  ctx.fillText(meta.titleLine2, width / 2, 508);

  const leftX = 96;
  const valX = 428;
  const wideValX = 700;
  const rightX = width - 96;

  // Row 1: Sertifikat raqami
  ctx.textAlign = 'left';
  ctx.fillStyle = '#332717';
  ctx.font = `400 28px ${FONT_SERIF}`;
  ctx.fillText('Sertifikat raqami:', leftX, 588);

  ctx.fillStyle = '#191208';
  fitBoldText(ctx, meta.certificateCode, rightX - valX, 29, 22);
  ctx.fillText(meta.certificateCode, valX, 588);

  // Thin gold divider 1
  ctx.strokeStyle = 'rgba(190, 156, 86, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftX, 636);
  ctx.lineTo(rightX, 636);
  ctx.stroke();

  // Recipient block (left)
  const recipientRows = [
    ['Talabgorning shaxsiy kodi:', meta.personalCode],
    ['Familiyasi:', meta.surname],
    ['Ismi:', meta.firstName]
  ];
  let ry = 716;
  for (const [label, value] of recipientRows) {
    ctx.fillStyle = '#332717';
    ctx.font = `400 28px ${FONT_SERIF}`;
    ctx.fillText(label, leftX, ry);

    ctx.fillStyle = '#191208';
    fitBoldText(ctx, value, 900 - valX, 29, 20);
    ctx.fillText(value, valX, ry);
    ry += 62;
  }

  // Gold Grade Medallion (right)
  const mcx = width - 208;
  const mcy = 778;
  const mr = 104;
  ctx.save();
  ctx.shadowColor = 'rgba(115, 86, 26, 0.25)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  const medGrad = ctx.createRadialGradient(mcx - 32, mcy - 36, 12, mcx, mcy, mr);
  medGrad.addColorStop(0, '#fff4cf');
  medGrad.addColorStop(0.55, '#dfc071');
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
  ctx.arc(mcx, mcy, mr - 10, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3d2c0f';
  ctx.font = `700 18px ${FONT_SERIF}`;
  ctx.fillText('DARAJA', mcx, mcy - 48);

  ctx.fillStyle = '#241806';
  ctx.font = `700 66px ${FONT_SERIF}`;
  ctx.fillText(meta.grade, mcx, mcy + 6);

  ctx.fillStyle = '#3d2c0f';
  fitBoldText(ctx, meta.medallionSubject, mr * 1.55, 16, 12);
  ctx.fillText(meta.medallionSubject, mcx, mcy + 58);

  // Thin gold divider 2
  ctx.strokeStyle = 'rgba(190, 156, 86, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftX, 918);
  ctx.lineTo(rightX, 918);
  ctx.stroke();

  // Subject & Scores Block
  const scoreRows = [
    ['Umumta’lim fani:', meta.subjectName],
    ['Umumiy to‘plagan bali:', meta.scoreText],
    ['Umumiy ballga nisbatan foiz ko‘rsatkichi:', meta.percentageText],
    ['Sertifikat darajasi:', meta.grade]
  ];
  let sy = 980;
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

  // Thin gold divider 3
  ctx.strokeStyle = 'rgba(190, 156, 86, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftX, 1236);
  ctx.lineTo(rightX, 1236);
  ctx.stroke();

  // Final Test Result Row
  ctx.textAlign = 'left';
  ctx.fillStyle = '#332717';
  ctx.font = `400 30px ${FONT_SERIF}`;
  ctx.fillText('Test sinovi natijasi:', leftX, 1296);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#191208';
  ctx.font = `700 32px ${FONT_SERIF}`;
  ctx.fillText(meta.scoreText, rightX, 1296);

  // Thin gold divider 4 (bottom dates separator)
  ctx.strokeStyle = 'rgba(190, 156, 86, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftX, 1418);
  ctx.lineTo(rightX, 1418);
  ctx.stroke();

  // Dates row
  ctx.textAlign = 'left';
  ctx.fillStyle = '#332717';
  ctx.font = `400 25px ${FONT_SERIF}`;
  const issuedPrefix = 'Berilgan sanasi: ';
  ctx.fillText(issuedPrefix, leftX, 1468);
  const issuedPrefixW = ctx.measureText(issuedPrefix).width;
  ctx.fillStyle = '#191208';
  ctx.font = `700 26px ${FONT_SERIF}`;
  ctx.fillText(meta.issuedDate, leftX + issuedPrefixW, 1468);

  const expiryPrefix = 'Amal qilish muddati: ';
  ctx.font = `700 26px ${FONT_SERIF}`;
  const expiryValW = ctx.measureText(meta.expiryDate).width;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#191208';
  ctx.fillText(meta.expiryDate, rightX, 1468);
  ctx.fillStyle = '#332717';
  ctx.font = `400 25px ${FONT_SERIF}`;
  ctx.fillText(expiryPrefix, rightX - expiryValW, 1468);

  // Real scannable QR code card (center)
  const qrBoxSize = 188;
  const qrBoxX = width / 2 - qrBoxSize / 2;
  const qrBoxY = 1488;
  ctx.save();
  ctx.shadowColor = 'rgba(85, 62, 20, 0.16)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 12);
  ctx.strokeStyle = 'rgba(180, 146, 76, 0.38)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const qrMatrix = buildQrMatrix(meta.verifyUrl);
  const pad = 12;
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
  ctx.font = `700 28px ${FONT_SERIF}`;
  ctx.textAlign = 'right';
  ctx.fillText(meta.directorTitle, qrBoxX - 42, sigY);

  ctx.textAlign = 'left';
  ctx.fillText(meta.directorName, qrBoxX + qrBoxSize + 42, sigY);

  // Bottom disclaimer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8b7448';
  ctx.font = `400 17px ${FONT_SERIF}`;
  ctx.fillText(meta.footerNote, width / 2, 1698);

  return { canvas, meta };
}

export function downloadCertificatePng(cert) {
  const { canvas, meta } = renderCertificateCanvas(cert);
  const link = document.createElement('a');
  link.download = `sertifikat-${meta.certificateCode}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function downloadCertificatePdf(cert) {
  const { canvas, meta } = renderCertificateCanvas(cert);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
  exportPagesToPdf([{ dataUrl }], `sertifikat-${meta.certificateCode}.pdf`);
}
