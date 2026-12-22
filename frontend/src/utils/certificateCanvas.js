function formatCertDate(dateStr) {
  if (!dateStr) return new Date().toLocaleDateString('uz-UZ');
  const normalized = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('uz-UZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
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

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function downloadCertificatePng(cert) {
  const width = 1600;
  const height = 1131;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Background gradient (ivory/cream)
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#fffdf7');
  bg.addColorStop(0.5, '#ffffff');
  bg.addColorStop(1, '#f5f3ff');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative corner triangles
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(220, 0);
  ctx.lineTo(0, 220);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(width, height);
  ctx.lineTo(width - 220, height);
  ctx.lineTo(width, height - 220);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d4a017';
  ctx.beginPath();
  ctx.moveTo(0, 220);
  ctx.lineTo(220, 0);
  ctx.lineTo(248, 0);
  ctx.lineTo(0, 248);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(width, height - 220);
  ctx.lineTo(width - 220, height);
  ctx.lineTo(width - 248, height);
  ctx.lineTo(width, height - 248);
  ctx.closePath();
  ctx.fill();

  // Outer indigo border
  ctx.strokeStyle = '#312e81';
  ctx.lineWidth = 8;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  // Inner gold border
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 3;
  ctx.strokeRect(76, 76, width - 152, height - 152);

  // Top emblem circle
  const cx = width / 2;
  ctx.fillStyle = '#312e81';
  ctx.beginPath();
  ctx.arc(cx, 165, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', cx, 166);

  // Platform brand
  ctx.fillStyle = '#4f46e5';
  ctx.font = '700 26px Inter, Segoe UI, Arial, sans-serif';
  ctx.fillText('TEST PLATFORMA', cx, 244);

  // Main title
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 88px Georgia, Times New Roman, serif';
  ctx.fillText('SERTIFIKAT', cx, 342);

  // Decorative gold divider
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 210, 396);
  ctx.lineTo(cx + 210, 396);
  ctx.stroke();

  ctx.fillStyle = '#d4a017';
  ctx.beginPath();
  ctx.arc(cx, 396, 7, 0, Math.PI * 2);
  ctx.fill();

  // Subtitle
  ctx.fillStyle = '#475569';
  ctx.font = '500 28px Inter, Segoe UI, Arial, sans-serif';
  ctx.fillText('Ushbu sertifikat quyidagi ishtirokchiga taqdim etiladi:', cx, 466);

  // Recipient name
  const recipient = String(cert.recipient_name || 'Ishtirokchi').trim();
  ctx.fillStyle = '#1e1b4b';
  let nameFontSize = 66;
  ctx.font = `bold ${nameFontSize}px Georgia, Times New Roman, serif`;
  while (ctx.measureText(recipient).width > width - 320 && nameFontSize > 38) {
    nameFontSize -= 4;
    ctx.font = `bold ${nameFontSize}px Georgia, Times New Roman, serif`;
  }
  ctx.fillText(recipient, cx, 558);

  // Subtle underline under name
  const nameLineW = Math.min(820, Math.max(420, ctx.measureText(recipient).width + 80));
  ctx.strokeStyle = '#c7d2fe';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - nameLineW / 2, 608);
  ctx.lineTo(cx + nameLineW / 2, 608);
  ctx.stroke();

  // Test title description
  ctx.fillStyle = '#334155';
  ctx.font = '600 32px Inter, Segoe UI, Arial, sans-serif';
  const descLines = wrapText(
    ctx,
    `"${cert.test_title}" test sinovini muvaffaqiyatli yakunlagani uchun`,
    width - 300
  );
  let descY = 668;
  for (const line of descLines.slice(0, 2)) {
    ctx.fillText(line, cx, descY);
    descY += 42;
  }

  // Score highlight pill
  const pillText = `Natija: ${cert.percentage}%   •   Ball: ${cert.score} / ${cert.total_points}   •   Fan: ${cert.category}`;
  ctx.font = '700 24px Inter, Segoe UI, Arial, sans-serif';
  const pillW = Math.min(width - 260, ctx.measureText(pillText).width + 90);
  const pillX = cx - pillW / 2;
  const pillY = 746;
  drawRoundedRect(ctx, pillX, pillY, pillW, 64, 32);
  ctx.fillStyle = '#eef2ff';
  ctx.fill();
  ctx.strokeStyle = '#c7d2fe';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#312e81';
  ctx.fillText(pillText, cx, pillY + 33);

  // Footer: Date (left), Seal (center), Signature (right)
  const footerY = 935;

  // Date
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = '600 20px Inter, Segoe UI, Arial, sans-serif';
  ctx.fillText('BERILGAN SANA', 150, footerY - 34);
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 26px Inter, Segoe UI, Arial, sans-serif';
  ctx.fillText(formatCertDate(cert.issued_at), 150, footerY + 4);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, footerY + 28);
  ctx.lineTo(410, footerY + 28);
  ctx.stroke();

  // Official seal (center)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(cx, footerY - 6, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, footerY - 6, 56, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#92400e';
  ctx.font = 'bold 20px Inter, Segoe UI, Arial, sans-serif';
  ctx.fillText('RASMIY', cx, footerY - 22);
  ctx.font = 'bold 14px Inter, Segoe UI, Arial, sans-serif';
  ctx.fillText('TASDIQLANGAN', cx, footerY + 4);
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('★★★', cx, footerY + 28);

  // Signature (right)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748b';
  ctx.font = '600 20px Inter, Segoe UI, Arial, sans-serif';
  ctx.fillText('TASDIQLOVCHI', width - 150, footerY - 34);
  ctx.fillStyle = '#1e1b4b';
  ctx.font = 'italic bold 26px Georgia, serif';
  ctx.fillText('Test Platforma', width - 150, footerY + 4);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width - 430, footerY + 28);
  ctx.lineTo(width - 150, footerY + 28);
  ctx.stroke();
  ctx.fillStyle = '#64748b';
  ctx.font = '500 18px Inter, Segoe UI, Arial, sans-serif';
  ctx.fillText("Ma'muriyat", width - 150, footerY + 52);

  // Certificate verification ID (bottom center)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '600 20px JetBrains Mono, Consolas, monospace';
  ctx.fillText(`Sertifikat ID: ${cert.certificate_code}`, cx, 1028);

  // Trigger download
  const link = document.createElement('a');
  link.download = `sertifikat-${cert.certificate_code}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
