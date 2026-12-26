import { getThemeById } from './presentationThemes.js';
import { exportSlidesToPdf } from './pdfExporter.js';

const W = 1600;
const H = 900;

function drawRoundRect(ctx, x, y, w, h, r) {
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

function wrapLines(ctx, text, maxWidth, maxLines = 4) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const lines = wrapLines(ctx, text, maxWidth, maxLines);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return lines.length;
}

async function loadImageSafe(url) {
  if (!url) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 7000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

function drawImageCover(ctx, img, x, y, w, h, r = 16) {
  ctx.save();
  drawRoundRect(ctx, x, y, w, h, r);
  ctx.clip();
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

function drawMotif(ctx, theme, isCover) {
  const op = isCover ? 0.22 : 0.1;
  ctx.save();
  if (theme.motif === 'geometric_bars') {
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = isCover ? 0.95 : 0.85;
    ctx.fillRect(0, 0, 16, H);
    ctx.fillStyle = isCover ? '#ffffff' : theme.primary;
    ctx.globalAlpha = op * 0.6;
    ctx.fillRect(1360, 0, 240, H);
  } else if (theme.motif === 'botanical_arcs') {
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = op;
    ctx.beginPath(); ctx.arc(1520, 80, 240, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isCover ? '#ffffff' : theme.primary;
    ctx.globalAlpha = op * 0.7;
    ctx.beginPath(); ctx.arc(1440, 840, 180, 0, Math.PI * 2); ctx.fill();
  } else if (theme.motif === 'editorial_stripe') {
    ctx.fillStyle = theme.primary;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(0, 0, W, 14);
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = op * 0.5;
    ctx.fillRect(1500, 0, 100, H);
  } else if (theme.motif === 'cyber_dots') {
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.35;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        ctx.beginPath(); ctx.arc(1380 + c * 32, 46 + r * 32, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillRect(0, H - 8, W, 8);
  } else if (theme.motif === 'classic_frame') {
    ctx.strokeStyle = isCover ? theme.accent : theme.primary;
    ctx.globalAlpha = isCover ? 0.45 : 0.2;
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 24, W - 56, H - 48);
  } else if (theme.motif === 'diagonal_split') {
    ctx.fillStyle = isCover ? '#ffffff' : theme.primary;
    ctx.globalAlpha = op * 0.75;
    ctx.beginPath();
    ctx.moveTo(1220, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(1050, H);
    ctx.closePath(); ctx.fill();
  } else if (theme.motif === 'radial_glow') {
    ctx.fillStyle = theme.primary;
    ctx.globalAlpha = 0.14;
    ctx.beginPath(); ctx.arc(1420, 140, 320, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.beginPath(); ctx.arc(180, 820, 280, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, 0, W, 9);
  }
  ctx.restore();
}

function drawBarChart(ctx, chart, x, y, w, h, theme) {
  const items = chart?.items || [];
  if (!items.length) return;
  const maxVal = Math.max(1, ...items.map((d) => Number(d.value || 0)));
  const unit = chart.unit || '';
  const padL = 40, padR = 24, padT = 56, padB = 64;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const slotW = plotW / items.length;
  const barW = Math.min(82, slotW * 0.56);

  ctx.textAlign = 'left';
  ctx.fillStyle = theme.text;
  ctx.font = `700 22px ${theme.bodyFont}`;
  if (chart.title) ctx.fillText(chart.title, x + 28, y + 36);

  for (let i = 0; i <= 4; i++) {
    const gy = y + padT + (plotH * i) / 4;
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = i === 4 ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(x + padL, gy); ctx.lineTo(x + w - padR, gy); ctx.stroke();
  }

  items.forEach((d, i) => {
    const val = Number(d.value || 0);
    const bh = Math.max(6, (val / maxVal) * plotH);
    const bx = x + padL + i * slotW + (slotW - barW) / 2;
    const by = y + padT + plotH - bh;
    ctx.fillStyle = theme.chartColors[i % theme.chartColors.length];
    drawRoundRect(ctx, bx, by, barW, bh, 8);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.text;
    ctx.font = `700 20px ${theme.bodyFont}`;
    ctx.fillText(`${val}${unit}`, bx + barW / 2, by - 12);

    ctx.fillStyle = theme.muted;
    ctx.font = `600 17px ${theme.bodyFont}`;
    const lbl = d.label.length > 12 ? `${d.label.slice(0, 11)}…` : d.label;
    ctx.fillText(lbl, bx + barW / 2, y + padT + plotH + 30);
  });
}

function drawDonutChart(ctx, chart, x, y, w, h, theme) {
  const items = chart?.items || [];
  if (!items.length) return;
  const total = Math.max(0.001, items.reduce((s, d) => s + Math.max(0, Number(d.value || 0)), 0));
  const unit = chart.unit || '%';

  ctx.textAlign = 'left';
  ctx.fillStyle = theme.text;
  ctx.font = `700 24px ${theme.bodyFont}`;
  if (chart.title) ctx.fillText(chart.title, x + 36, y + 44);

  const cx = x + 280;
  const cy = y + h / 2 + 16;
  const r = 148;
  let angle = -Math.PI / 2;

  items.forEach((d, i) => {
    const val = Math.max(0, Number(d.value || 0));
    const slice = (val / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, angle, angle + slice - 0.02);
    ctx.strokeStyle = theme.chartColors[i % theme.chartColors.length];
    ctx.lineWidth = 58;
    ctx.stroke();
    angle += slice;
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.text;
  ctx.font = `800 38px ${theme.bodyFont}`;
  ctx.fillText(`${Math.round(total)}${unit}`, cx, cy - 2);
  ctx.fillStyle = theme.muted;
  ctx.font = `600 19px ${theme.bodyFont}`;
  ctx.fillText('Jami', cx, cy + 30);

  // Legend right
  let ly = y + 116;
  items.forEach((d, i) => {
    const pct = Math.round((Math.max(0, Number(d.value || 0)) / total) * 100);
    ctx.fillStyle = theme.chartColors[i % theme.chartColors.length];
    drawRoundRect(ctx, x + 540, ly - 12, 22, 22, 6);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.text;
    ctx.font = `600 22px ${theme.bodyFont}`;
    ctx.fillText(d.label, x + 580, ly + 6);

    ctx.textAlign = 'right';
    ctx.font = `700 22px ${theme.bodyFont}`;
    ctx.fillText(`${d.value}${unit} (${pct}%)`, x + w - 48, ly + 6);
    ly += 56;
  });
}

function drawLineChart(ctx, chart, x, y, w, h, theme) {
  const items = chart?.items || [];
  if (items.length < 2) return;
  const maxVal = Math.max(1, ...items.map((d) => Number(d.value || 0)));
  const minVal = Math.min(0, ...items.map((d) => Number(d.value || 0)));
  const span = Math.max(1, maxVal - minVal);
  const unit = chart.unit || '';
  const padL = 48, padR = 44, padT = 64, padB = 64;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  ctx.textAlign = 'left';
  ctx.fillStyle = theme.text;
  ctx.font = `700 22px ${theme.bodyFont}`;
  if (chart.title) ctx.fillText(chart.title, x + 28, y + 36);

  for (let i = 0; i <= 4; i++) {
    const gy = y + padT + (plotH * i) / 4;
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = i === 4 ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(x + padL, gy); ctx.lineTo(x + w - padR, gy); ctx.stroke();
  }

  const pts = items.map((d, i) => ({
    px: x + padL + (i / (items.length - 1)) * plotW,
    py: y + padT + plotH - ((Number(d.value || 0) - minVal) / span) * plotH,
    label: d.label,
    value: d.value
  }));

  ctx.save();
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.px, p.py) : ctx.lineTo(p.px, p.py)));
  ctx.lineTo(pts[pts.length - 1].px, y + padT + plotH);
  ctx.lineTo(pts[0].px, y + padT + plotH);
  ctx.closePath();
  ctx.fillStyle = theme.primary;
  ctx.globalAlpha = 0.16;
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.px, p.py) : ctx.lineTo(p.px, p.py)));
  ctx.strokeStyle = theme.primary;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.stroke();

  pts.forEach((p) => {
    ctx.beginPath(); ctx.arc(p.px, p.py, 9, 0, Math.PI * 2);
    ctx.fillStyle = theme.surface; ctx.fill();
    ctx.strokeStyle = theme.accent; ctx.lineWidth = 4; ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.text;
    ctx.font = `700 19px ${theme.bodyFont}`;
    ctx.fillText(`${p.value}${unit}`, p.px, p.py - 18);

    ctx.fillStyle = theme.muted;
    ctx.font = `600 17px ${theme.bodyFont}`;
    ctx.fillText(p.label.slice(0, 10), p.px, y + padT + plotH + 30);
  });
}

async function renderSlideToCanvas(slide, index, total, presentation, theme) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const s = slide || {};
  const isCover = s.layout === 'title';

  ctx.fillStyle = isCover ? theme.coverBg : theme.bg;
  ctx.fillRect(0, 0, W, H);
  drawMotif(ctx, theme, isCover);

  const img = s.image_url ? await loadImageSafe(s.image_url) : null;

  ctx.textBaseline = 'top';

  if (isCover) {
    const textMaxW = img ? 830 : 1280;
    ctx.fillStyle = theme.accent;
    drawRoundRect(ctx, 96, 175, 310, 46, 23);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 18px ${theme.bodyFont}`;
    ctx.fillText((presentation.subject || 'Taqdimot').slice(0, 24).toUpperCase(), 251, 189);

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.coverText;
    ctx.font = `700 ${img ? 56 : 66}px ${theme.headingFont}`;
    const tLines = drawWrappedText(ctx, s.title || presentation.topic, 96, 255, textMaxW, img ? 70 : 80, 4);

    if (s.subtitle) {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.82)';
      ctx.font = `400 28px ${theme.bodyFont}`;
      drawWrappedText(ctx, s.subtitle, 96, 275 + tLines * (img ? 70 : 80), textMaxW, 38, 2);
    }

    ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.font = `600 22px ${theme.bodyFont}`;
    const metaLine = [
      presentation.author_name ? `Tayyorladi: ${presentation.author_name}` : '',
      presentation.group_name ? `Guruh: ${presentation.group_name}` : ''
    ].filter(Boolean).join('   •   ');
    ctx.fillText(metaLine, 96, 742);

    if (img) {
      drawImageCover(ctx, img, 980, 155, 530, 560, 24);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 3;
      drawRoundRect(ctx, 980, 155, 530, 560, 24);
      ctx.stroke();
    }
    return canvas;
  }

  // Header
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.accent;
  ctx.font = `700 17px ${theme.bodyFont}`;
  ctx.fillText((presentation.subject || 'TAQDIMOT').toUpperCase(), 84, 52);

  ctx.fillStyle = theme.text;
  ctx.font = `700 42px ${theme.headingFont}`;
  drawWrappedText(ctx, s.title || '', 84, 84, 1430, 50, 1);

  if (s.subtitle) {
    ctx.fillStyle = theme.muted;
    ctx.font = `400 22px ${theme.bodyFont}`;
    drawWrappedText(ctx, s.subtitle, 84, 142, 1420, 30, 1);
  }

  const bodyY = s.subtitle ? 196 : 168;
  const bodyH = s.takeaway && s.layout !== 'quote_highlight' && s.layout !== 'conclusion' ? 548 : 610;

  if (s.layout === 'outline') {
    const items = (s.bullets || []).slice(0, 8);
    const cols = 2;
    const gap = 24;
    const cw = (1432 - gap) / cols;
    const rows = Math.ceil(items.length / 2);
    const ch = Math.min(112, (bodyH - (rows - 1) * 18) / Math.max(1, rows));
    items.forEach((it, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = 84 + col * (cw + gap);
      const cy = bodyY + row * (ch + 18);
      ctx.fillStyle = theme.surface;
      drawRoundRect(ctx, cx, cy, cw, ch, 14); ctx.fill();
      ctx.strokeStyle = theme.border; ctx.lineWidth = 1.5; ctx.stroke();

      ctx.fillStyle = theme.primary;
      drawRoundRect(ctx, cx + 18, cy + (ch - 52) / 2, 52, 52, 12); ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 22px ${theme.bodyFont}`;
      ctx.fillText(String(i + 1).padStart(2, '0'), cx + 44, cy + (ch - 26) / 2);

      ctx.textAlign = 'left';
      ctx.fillStyle = theme.text;
      ctx.font = `600 21px ${theme.bodyFont}`;
      drawWrappedText(ctx, it, cx + 88, cy + (ch - 28) / 2 - 4, cw - 110, 28, 2);
    });
  } else if (s.layout === 'image_split') {
    const bullets = (s.bullets || []).slice(0, 6);
    let by = bodyY + 12;
    bullets.forEach((b) => {
      ctx.fillStyle = theme.accent;
      ctx.beginPath(); ctx.arc(98, by + 15, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = theme.text;
      ctx.font = `500 24px ${theme.bodyFont}`;
      const lines = drawWrappedText(ctx, b, 122, by, 760, 34, 3);
      by += Math.max(66, lines * 34 + 26);
    });

    if (img) {
      drawImageCover(ctx, img, 940, bodyY + 6, 576, bodyH - 58, 20);
      if (s.image_caption) {
        ctx.fillStyle = theme.muted;
        ctx.font = `500 17px ${theme.bodyFont}`;
        ctx.textAlign = 'center';
        ctx.fillText(s.image_caption.slice(0, 60), 940 + 288, bodyY + bodyH - 36);
      }
    } else {
      ctx.fillStyle = theme.surfaceAlt;
      drawRoundRect(ctx, 940, bodyY + 6, 576, bodyH - 28, 20); ctx.fill();
      ctx.strokeStyle = theme.border; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = theme.primary;
      ctx.font = `800 84px ${theme.headingFont}`;
      ctx.fillText(String(index + 1).padStart(2, '0'), 940 + 288, bodyY + 150);
      ctx.fillStyle = theme.text;
      ctx.font = `700 26px ${theme.bodyFont}`;
      drawWrappedText(ctx, s.subtitle || presentation.subject || 'Asosiy fikr', 980, bodyY + 270, 496, 36, 3);
    }
  } else if (s.layout === 'kpi_stats') {
    const kpis = (s.kpis || []).slice(0, 4);
    const gap = 26;
    const cw = (1432 - gap * (kpis.length - 1)) / Math.max(1, kpis.length);
    kpis.forEach((k, i) => {
      const cx = 84 + i * (cw + gap);
      const cy = bodyY + 34;
      const ch = Math.min(390, bodyH - 60);
      const color = theme.chartColors[i % theme.chartColors.length];
      ctx.fillStyle = theme.surface;
      drawRoundRect(ctx, cx, cy, cw, ch, 20); ctx.fill();
      ctx.strokeStyle = theme.border; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillRect(cx + 26, cy + 28, 56, 8);

      ctx.textAlign = 'left';
      ctx.font = `800 66px ${theme.bodyFont}`;
      ctx.fillText(k.value, cx + 26, cy + 72);

      ctx.fillStyle = theme.text;
      ctx.font = `700 24px ${theme.bodyFont}`;
      drawWrappedText(ctx, k.label, cx + 26, cy + 178, cw - 52, 32, 2);

      if (k.note) {
        ctx.fillStyle = theme.muted;
        ctx.font = `400 19px ${theme.bodyFont}`;
        drawWrappedText(ctx, k.note, cx + 26, cy + 256, cw - 52, 27, 3);
      }
    });
  } else if (s.layout === 'bar_chart' || s.layout === 'line_chart') {
    const hasNotes = (s.bullets || []).length > 0;
    const chartW = hasNotes ? 980 : 1432;
    ctx.fillStyle = theme.surface;
    drawRoundRect(ctx, 84, bodyY + 8, chartW, bodyH - 22, 18); ctx.fill();
    ctx.strokeStyle = theme.border; ctx.lineWidth = 1.5; ctx.stroke();

    if (s.layout === 'bar_chart') {
      drawBarChart(ctx, s.chart, 84, bodyY + 8, chartW, bodyH - 22, theme);
    } else {
      drawLineChart(ctx, s.chart, 84, bodyY + 8, chartW, bodyH - 22, theme);
    }

    if (hasNotes) {
      const nx = 84 + chartW + 28;
      const nw = 1432 - chartW - 28;
      ctx.fillStyle = theme.surfaceAlt;
      drawRoundRect(ctx, nx, bodyY + 8, nw, bodyH - 22, 18); ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.primary;
      ctx.font = `700 22px ${theme.bodyFont}`;
      ctx.fillText('Asosiy tahlil', nx + 26, bodyY + 38);
      let ny = bodyY + 88;
      s.bullets.slice(0, 4).forEach((b) => {
        ctx.fillStyle = theme.text;
        ctx.font = `500 19px ${theme.bodyFont}`;
        const lines = drawWrappedText(ctx, `• ${b}`, nx + 26, ny, nw - 52, 28, 4);
        ny += lines * 28 + 20;
      });
    }
  } else if (s.layout === 'donut_chart') {
    ctx.fillStyle = theme.surface;
    drawRoundRect(ctx, 84, bodyY + 8, 1432, bodyH - 22, 18); ctx.fill();
    ctx.strokeStyle = theme.border; ctx.lineWidth = 1.5; ctx.stroke();
    drawDonutChart(ctx, s.chart, 84, bodyY + 8, 1432, bodyH - 22, theme);
  } else if (s.layout === 'comparison' && s.comparison) {
    const cols = [
      { title: s.comparison.leftTitle, items: s.comparison.leftItems || [], color: theme.primary, mark: '✓' },
      { title: s.comparison.rightTitle, items: s.comparison.rightItems || [], color: theme.accent, mark: '•' }
    ];
    cols.forEach((col, i) => {
      const cx = 84 + i * 732;
      ctx.fillStyle = theme.surface;
      drawRoundRect(ctx, cx, bodyY + 14, 700, bodyH - 36, 18); ctx.fill();
      ctx.strokeStyle = theme.border; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = col.color;
      drawRoundRect(ctx, cx, bodyY + 14, 700, 68, 18); ctx.fill();
      ctx.fillRect(cx, bodyY + 48, 700, 34);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 25px ${theme.bodyFont}`;
      ctx.fillText(col.title, cx + 28, bodyY + 34);
      let cy = bodyY + 112;
      col.items.slice(0, 5).forEach((item) => {
        ctx.fillStyle = theme.text;
        ctx.font = `500 22px ${theme.bodyFont}`;
        const lns = drawWrappedText(ctx, `${col.mark}  ${item}`, cx + 28, cy, 644, 32, 3);
        cy += lns * 32 + 20;
      });
    });
  } else if (s.layout === 'timeline') {
    const nodes = (s.timeline || []).slice(0, 5);
    const gap = 22;
    const nw = (1432 - gap * (nodes.length - 1)) / Math.max(1, nodes.length);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(120, bodyY + 72); ctx.lineTo(1480, bodyY + 72); ctx.stroke();
    nodes.forEach((n, i) => {
      const nx = 84 + i * (nw + gap);
      const color = theme.chartColors[i % theme.chartColors.length];
      ctx.fillStyle = color;
      drawRoundRect(ctx, nx + 16, bodyY + 46, Math.min(nw - 32, 160), 50, 25); ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 18px ${theme.bodyFont}`;
      ctx.fillText(n.step, nx + 16 + Math.min(nw - 32, 160) / 2, bodyY + 61);

      ctx.fillStyle = theme.surface;
      drawRoundRect(ctx, nx, bodyY + 122, nw, bodyH - 150, 16); ctx.fill();
      ctx.strokeStyle = theme.border; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.text;
      ctx.font = `700 22px ${theme.bodyFont}`;
      const tl = drawWrappedText(ctx, n.title, nx + 20, bodyY + 148, nw - 40, 30, 2);
      ctx.fillStyle = theme.muted;
      ctx.font = `400 18.5px ${theme.bodyFont}`;
      drawWrappedText(ctx, n.detail, nx + 20, bodyY + 162 + tl * 30, nw - 40, 26, 6);
    });
  } else if (s.layout === 'cards_grid') {
    const cards = (s.cards || []).slice(0, 4);
    const gap = 24;
    const cw = (1432 - gap * (cards.length - 1)) / Math.max(1, cards.length);
    cards.forEach((c, i) => {
      const cx = 84 + i * (cw + gap);
      const color = theme.chartColors[i % theme.chartColors.length];
      ctx.fillStyle = theme.surface;
      drawRoundRect(ctx, cx, bodyY + 26, cw, bodyH - 64, 18); ctx.fill();
      ctx.strokeStyle = theme.border; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = color;
      drawRoundRect(ctx, cx + 26, bodyY + 56, 62, 42, 10); ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 20px ${theme.bodyFont}`;
      ctx.fillText(c.badge || `0${i + 1}`, cx + 57, bodyY + 67);
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.text;
      ctx.font = `700 24px ${theme.bodyFont}`;
      const tl = drawWrappedText(ctx, c.title, cx + 26, bodyY + 126, cw - 52, 32, 2);
      ctx.fillStyle = theme.muted;
      ctx.font = `400 20px ${theme.bodyFont}`;
      drawWrappedText(ctx, c.body, cx + 26, bodyY + 144 + tl * 32, cw - 52, 29, 7);
    });
  } else if (s.layout === 'quote_highlight') {
    ctx.fillStyle = theme.surface;
    drawRoundRect(ctx, 110, bodyY + 38, 1380, bodyH - 76, 24); ctx.fill();
    ctx.strokeStyle = theme.accent; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = `800 120px ${theme.headingFont}`;
    ctx.fillText('“', W / 2, bodyY + 52);
    ctx.fillStyle = theme.text;
    ctx.font = `700 36px ${theme.headingFont}`;
    const ql = drawWrappedText(ctx, s.quote?.text || s.takeaway || '', W / 2, bodyY + 168, 1180, 50, 4);
    if (s.quote?.author) {
      ctx.fillStyle = theme.primary;
      ctx.font = `600 24px ${theme.bodyFont}`;
      ctx.fillText(`— ${s.quote.author}`, W / 2, bodyY + 195 + ql * 50);
    }
  } else if (s.layout === 'conclusion') {
    const bullets = (s.bullets || []).slice(0, 5);
    const hasSources = (s.sources || []).length > 0;
    const mainW = hasSources ? 880 : 1432;
    let by = bodyY + 26;
    bullets.forEach((b) => {
      ctx.fillStyle = theme.accent;
      ctx.beginPath(); ctx.arc(98, by + 15, 7, 0, Math.PI * 2); ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.text;
      ctx.font = `500 24px ${theme.bodyFont}`;
      const lns = drawWrappedText(ctx, b, 124, by, mainW - 60, 34, 3);
      by += lns * 34 + 24;
    });
    ctx.fillStyle = theme.primary;
    drawRoundRect(ctx, 84, bodyY + bodyH - 96, mainW, 74, 14); ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 26px ${theme.headingFont}`;
    ctx.fillText(s.subtitle || 'E’tiboringiz uchun rahmat!', 84 + mainW / 2, bodyY + bodyH - 72);

    if (hasSources) {
      ctx.fillStyle = theme.surfaceAlt;
      drawRoundRect(ctx, 1004, bodyY + 18, 512, bodyH - 40, 18); ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.primary;
      ctx.font = `700 22px ${theme.bodyFont}`;
      ctx.fillText('Foydalanilgan manbalar', 1034, bodyY + 48);
      let sy = bodyY + 100;
      s.sources.slice(0, 5).forEach((src, i) => {
        ctx.fillStyle = theme.text;
        ctx.font = `400 18px ${theme.bodyFont}`;
        const lns = drawWrappedText(ctx, `${i + 1}. ${src}`, 1034, sy, 452, 26, 3);
        sy += lns * 26 + 16;
      });
    }
  }

  // Takeaway bar
  if (s.takeaway && s.layout !== 'quote_highlight' && s.layout !== 'conclusion') {
    ctx.fillStyle = theme.accentSoft;
    drawRoundRect(ctx, 84, 760, 1432, 58, 12); ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.fillRect(84, 760, 8, 58);
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.isDark ? '#f8fafc' : '#1e293b';
    ctx.font = `600 19px ${theme.bodyFont}`;
    drawWrappedText(ctx, `Asosiy fikr: ${s.takeaway}`, 112, 779, 1380, 24, 1);
  }

  // Footer
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.muted;
  ctx.font = `500 16px ${theme.bodyFont}`;
  ctx.fillText((presentation.topic || '').slice(0, 90), 84, 844);
  ctx.textAlign = 'right';
  ctx.font = `700 17px ${theme.bodyFont}`;
  ctx.fillText(`${index + 1} / ${total}`, 1516, 844);

  return canvas;
}

export async function exportPresentationPdf(presentation, onProgress) {
  const slides = presentation?.slides || [];
  if (slides.length === 0) return;
  const theme = getThemeById(presentation.theme_id);
  const pages = [];
  for (let i = 0; i < slides.length; i++) {
    if (onProgress) onProgress(i + 1, slides.length);
    const canvas = await renderSlideToCanvas(slides[i], i, slides.length, presentation, theme);
    pages.push({ dataUrl: canvas.toDataURL('image/jpeg', 0.92) });
  }
  const safeSlug = String(presentation.topic || 'taqdimot')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'taqdimot';
  exportSlidesToPdf(pages, `taqdimot-${safeSlug}.pdf`);
}
