import PptxGenJS from 'pptxgenjs';
import { getThemeById } from './presentationThemes.js';

function hex(color) {
  return String(color || '#1e3a8a').replace(/^#/, '').slice(0, 6).toUpperCase();
}

async function fetchImageAsDataUrl(url) {
  if (!url) return null;
  if (url.startsWith('data:image/')) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function exportPresentationPptx(presentation, onProgress) {
  const slides = presentation?.slides || [];
  if (slides.length === 0) return;

  const theme = getThemeById(presentation.theme_id);
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 inches
  pptx.author = presentation.author_name || 'Test Platforma';
  pptx.subject = presentation.subject || 'Taqdimot';
  pptx.title = presentation.topic || 'Taqdimot';

  const headingFace = theme.headingFont.includes('PT Serif') ? 'Georgia' : 'Calibri';
  const bodyFace = 'Calibri';

  for (let i = 0; i < slides.length; i++) {
    if (onProgress) onProgress(i + 1, slides.length);
    const s = slides[i] || {};
    const slide = pptx.addSlide();
    const isCover = s.layout === 'title';

    slide.background = { color: hex(isCover ? theme.coverBg : theme.bg) };

    // Top accent bar motif
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: isCover ? 0.14 : 10,
      h: isCover ? 5.625 : 0.08,
      fill: { color: hex(theme.accent) },
      line: { color: hex(theme.accent), transparency: 100 }
    });

    const imgData = s.image_url ? await fetchImageAsDataUrl(s.image_url) : null;

    if (isCover) {
      const textW = imgData ? 5.3 : 8.2;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.65,
        y: 1.05,
        w: 2.8,
        h: 0.36,
        rectRadius: 0.18,
        fill: { color: hex(theme.accent) }
      });
      slide.addText((presentation.subject || 'Taqdimot').toUpperCase(), {
        x: 0.65,
        y: 1.05,
        w: 2.8,
        h: 0.36,
        fontFace: bodyFace,
        fontSize: 10.5,
        bold: true,
        color: 'FFFFFF',
        align: 'center',
        valign: 'middle'
      });

      slide.addText(s.title || presentation.topic, {
        x: 0.65,
        y: 1.62,
        w: textW,
        h: 2.0,
        fontFace: headingFace,
        fontSize: imgData ? 32 : 38,
        bold: true,
        color: hex(theme.coverText),
        valign: 'top'
      });

      if (s.subtitle) {
        slide.addText(s.subtitle, {
          x: 0.65,
          y: 3.65,
          w: textW,
          h: 0.75,
          fontFace: bodyFace,
          fontSize: 16,
          color: 'E2E8F0'
        });
      }

      const meta = [
        presentation.author_name ? `Tayyorladi: ${presentation.author_name}` : '',
        presentation.group_name ? `Guruh: ${presentation.group_name}` : ''
      ].filter(Boolean).join('   •   ');
      if (meta) {
        slide.addText(meta, {
          x: 0.65,
          y: 4.78,
          w: textW,
          h: 0.4,
          fontFace: bodyFace,
          fontSize: 13,
          color: 'CBD5E1'
        });
      }

      if (imgData) {
        slide.addImage({ data: imgData, x: 6.2, y: 0.9, w: 3.3, h: 3.7, sizing: { type: 'cover', w: 3.3, h: 3.7 } });
      }
      continue;
    }

    // Header
    slide.addText((presentation.subject || 'TAQDIMOT').toUpperCase(), {
      x: 0.52,
      y: 0.24,
      w: 8.8,
      h: 0.24,
      fontFace: bodyFace,
      fontSize: 10,
      bold: true,
      color: hex(theme.accent)
    });
    slide.addText(s.title || '', {
      x: 0.52,
      y: 0.46,
      w: 8.96,
      h: 0.48,
      fontFace: headingFace,
      fontSize: 23,
      bold: true,
      color: hex(theme.text)
    });
    if (s.subtitle) {
      slide.addText(s.subtitle, {
        x: 0.52,
        y: 0.94,
        w: 8.96,
        h: 0.28,
        fontFace: bodyFace,
        fontSize: 12.5,
        color: hex(theme.muted)
      });
    }

    const bodyY = s.subtitle ? 1.3 : 1.08;
    const bodyH = s.takeaway && s.layout !== 'quote_highlight' && s.layout !== 'conclusion' ? 3.35 : 3.8;

    if (s.layout === 'outline') {
      const items = (s.bullets || []).slice(0, 8);
      const cw = 4.35;
      const rows = Math.ceil(items.length / 2);
      const ch = Math.min(0.76, (bodyH - (rows - 1) * 0.14) / Math.max(1, rows));
      items.forEach((it, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cx = 0.52 + col * 4.6;
        const cy = bodyY + row * (ch + 0.14);
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cx, y: cy, w: cw, h: ch, rectRadius: 0.08,
          fill: { color: hex(theme.surface) },
          line: { color: hex(theme.border), pt: 1 }
        });
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cx + 0.12, y: cy + (ch - 0.42) / 2, w: 0.44, h: 0.42, rectRadius: 0.07,
          fill: { color: hex(theme.primary) }
        });
        slide.addText(String(idx + 1).padStart(2, '0'), {
          x: cx + 0.12, y: cy + (ch - 0.42) / 2, w: 0.44, h: 0.42,
          fontFace: bodyFace, fontSize: 12, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
        });
        slide.addText(it, {
          x: cx + 0.68, y: cy + 0.04, w: cw - 0.8, h: ch - 0.08,
          fontFace: bodyFace, fontSize: 12, bold: true, color: hex(theme.text), valign: 'middle'
        });
      });
    } else if (s.layout === 'image_split') {
      const bulletObjs = (s.bullets || []).slice(0, 6).map((b) => ({
        text: b,
        options: { bullet: { color: hex(theme.accent) }, paraSpaceAfter: 9 }
      }));
      slide.addText(bulletObjs, {
        x: 0.52,
        y: bodyY + 0.08,
        w: 5.2,
        h: bodyH - 0.1,
        fontFace: bodyFace,
        fontSize: 14,
        color: hex(theme.text),
        valign: 'top'
      });
      if (imgData) {
        slide.addImage({
          data: imgData,
          x: 6.0,
          y: bodyY + 0.04,
          w: 3.48,
          h: bodyH - 0.36,
          sizing: { type: 'cover', w: 3.48, h: bodyH - 0.36 }
        });
        if (s.image_caption) {
          slide.addText(s.image_caption, {
            x: 6.0, y: bodyY + bodyH - 0.28, w: 3.48, h: 0.24,
            fontFace: bodyFace, fontSize: 9.5, color: hex(theme.muted), align: 'center'
          });
        }
      } else {
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 6.0, y: bodyY + 0.08, w: 3.48, h: bodyH - 0.2, rectRadius: 0.12,
          fill: { color: hex(theme.surfaceAlt) },
          line: { color: hex(theme.border), pt: 1 }
        });
        slide.addText(String(i + 1).padStart(2, '0'), {
          x: 6.0, y: bodyY + 0.75, w: 3.48, h: 0.9,
          fontFace: headingFace, fontSize: 48, bold: true, color: hex(theme.primary), align: 'center'
        });
      }
    } else if (s.layout === 'kpi_stats') {
      const kpis = (s.kpis || []).slice(0, 4);
      const gap = 0.2;
      const cw = (8.96 - gap * (kpis.length - 1)) / Math.max(1, kpis.length);
      kpis.forEach((k, idx) => {
        const cx = 0.52 + idx * (cw + gap);
        const color = hex(theme.chartColors[idx % theme.chartColors.length]);
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cx, y: bodyY + 0.22, w: cw, h: 2.75, rectRadius: 0.12,
          fill: { color: hex(theme.surface) },
          line: { color: hex(theme.border), pt: 1 }
        });
        slide.addShape(pptx.ShapeType.rect, {
          x: cx + 0.2, y: bodyY + 0.42, w: 0.46, h: 0.07, fill: { color }
        });
        slide.addText(k.value, {
          x: cx + 0.18, y: bodyY + 0.65, w: cw - 0.36, h: 0.8,
          fontFace: bodyFace, fontSize: 34, bold: true, color
        });
        slide.addText(k.label, {
          x: cx + 0.18, y: bodyY + 1.5, w: cw - 0.36, h: 0.5,
          fontFace: bodyFace, fontSize: 13.5, bold: true, color: hex(theme.text)
        });
        if (k.note) {
          slide.addText(k.note, {
            x: cx + 0.18, y: bodyY + 2.02, w: cw - 0.36, h: 0.72,
            fontFace: bodyFace, fontSize: 11, color: hex(theme.muted)
          });
        }
      });
    } else if (['bar_chart', 'donut_chart', 'line_chart'].includes(s.layout) && s.chart?.items?.length) {
      const hasNotes = s.layout !== 'donut_chart' && (s.bullets || []).length > 0;
      const chartW = hasNotes ? 5.95 : 8.96;
      const labels = s.chart.items.map((d) => d.label);
      const values = s.chart.items.map((d) => Number(d.value || 0));
      const chartType =
        s.layout === 'donut_chart'
          ? pptx.ChartType.doughnut
          : s.layout === 'line_chart'
            ? pptx.ChartType.line
            : pptx.ChartType.bar;

      slide.addChart(chartType, [{ name: s.chart.title || 'Ko‘rsatkich', labels, values }], {
        x: 0.52,
        y: bodyY + 0.05,
        w: chartW,
        h: bodyH - 0.1,
        showTitle: Boolean(s.chart.title),
        title: s.chart.title || '',
        titleColor: hex(theme.text),
        titleFontSize: 13,
        showLegend: s.layout === 'donut_chart',
        legendPos: 'r',
        showValue: true,
        dataLabelColor: hex(theme.text),
        chartColors: theme.chartColors.map(hex),
        catAxisLabelColor: hex(theme.muted),
        valAxisLabelColor: hex(theme.muted)
      });

      if (hasNotes) {
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 6.66, y: bodyY + 0.05, w: 2.82, h: bodyH - 0.1, rectRadius: 0.1,
          fill: { color: hex(theme.surfaceAlt) }
        });
        slide.addText('Asosiy tahlil', {
          x: 6.84, y: bodyY + 0.22, w: 2.46, h: 0.34,
          fontFace: bodyFace, fontSize: 13, bold: true, color: hex(theme.primary)
        });
        slide.addText(
          (s.bullets || []).slice(0, 4).map((b) => ({
            text: b,
            options: { bullet: true, paraSpaceAfter: 8 }
          })),
          {
            x: 6.84, y: bodyY + 0.62, w: 2.46, h: bodyH - 0.8,
            fontFace: bodyFace, fontSize: 11.5, color: hex(theme.text), valign: 'top'
          }
        );
      }
    } else if (s.layout === 'comparison' && s.comparison) {
      const cols = [
        { title: s.comparison.leftTitle, items: s.comparison.leftItems || [], color: hex(theme.primary) },
        { title: s.comparison.rightTitle, items: s.comparison.rightItems || [], color: hex(theme.accent) }
      ];
      cols.forEach((col, idx) => {
        const cx = 0.52 + idx * 4.58;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cx, y: bodyY + 0.1, w: 4.38, h: bodyH - 0.2, rectRadius: 0.1,
          fill: { color: hex(theme.surface) },
          line: { color: hex(theme.border), pt: 1 }
        });
        slide.addShape(pptx.ShapeType.rect, {
          x: cx, y: bodyY + 0.1, w: 4.38, h: 0.48, fill: { color: col.color }
        });
        slide.addText(col.title, {
          x: cx + 0.18, y: bodyY + 0.1, w: 4.0, h: 0.48,
          fontFace: bodyFace, fontSize: 14, bold: true, color: 'FFFFFF', valign: 'middle'
        });
        slide.addText(
          col.items.slice(0, 5).map((t) => ({ text: t, options: { bullet: true, paraSpaceAfter: 8 } })),
          {
            x: cx + 0.2, y: bodyY + 0.72, w: 3.98, h: bodyH - 0.94,
            fontFace: bodyFace, fontSize: 12.5, color: hex(theme.text), valign: 'top'
          }
        );
      });
    } else if (s.layout === 'timeline') {
      const nodes = (s.timeline || []).slice(0, 5);
      const gap = 0.16;
      const nw = (8.96 - gap * (nodes.length - 1)) / Math.max(1, nodes.length);
      slide.addShape(pptx.ShapeType.rect, {
        x: 0.7, y: bodyY + 0.48, w: 8.6, h: 0.05, fill: { color: hex(theme.accent) }
      });
      nodes.forEach((n, idx) => {
        const nx = 0.52 + idx * (nw + gap);
        const color = hex(theme.chartColors[idx % theme.chartColors.length]);
        slide.addShape(pptx.ShapeType.roundRect, {
          x: nx + 0.12, y: bodyY + 0.28, w: nw - 0.24, h: 0.4, rectRadius: 0.2, fill: { color }
        });
        slide.addText(n.step, {
          x: nx + 0.12, y: bodyY + 0.28, w: nw - 0.24, h: 0.4,
          fontFace: bodyFace, fontSize: 11, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
        });
        slide.addShape(pptx.ShapeType.roundRect, {
          x: nx, y: bodyY + 0.86, w: nw, h: bodyH - 1.04, rectRadius: 0.1,
          fill: { color: hex(theme.surface) }, line: { color: hex(theme.border), pt: 1 }
        });
        slide.addText(n.title, {
          x: nx + 0.14, y: bodyY + 1.02, w: nw - 0.28, h: 0.5,
          fontFace: bodyFace, fontSize: 12.5, bold: true, color: hex(theme.text)
        });
        slide.addText(n.detail, {
          x: nx + 0.14, y: bodyY + 1.56, w: nw - 0.28, h: bodyH - 1.82,
          fontFace: bodyFace, fontSize: 10.5, color: hex(theme.muted), valign: 'top'
        });
      });
    } else if (s.layout === 'cards_grid') {
      const cards = (s.cards || []).slice(0, 4);
      const gap = 0.18;
      const cw = (8.96 - gap * (cards.length - 1)) / Math.max(1, cards.length);
      cards.forEach((c, idx) => {
        const cx = 0.52 + idx * (cw + gap);
        const color = hex(theme.chartColors[idx % theme.chartColors.length]);
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cx, y: bodyY + 0.16, w: cw, h: bodyH - 0.36, rectRadius: 0.12,
          fill: { color: hex(theme.surface) }, line: { color: hex(theme.border), pt: 1 }
        });
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cx + 0.18, y: bodyY + 0.36, w: 0.5, h: 0.34, rectRadius: 0.06, fill: { color }
        });
        slide.addText(c.badge || `0${idx + 1}`, {
          x: cx + 0.18, y: bodyY + 0.36, w: 0.5, h: 0.34,
          fontFace: bodyFace, fontSize: 11, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
        });
        slide.addText(c.title, {
          x: cx + 0.18, y: bodyY + 0.86, w: cw - 0.36, h: 0.56,
          fontFace: bodyFace, fontSize: 14, bold: true, color: hex(theme.text)
        });
        slide.addText(c.body, {
          x: cx + 0.18, y: bodyY + 1.46, w: cw - 0.36, h: bodyH - 1.82,
          fontFace: bodyFace, fontSize: 11.5, color: hex(theme.muted), valign: 'top'
        });
      });
    } else if (s.layout === 'quote_highlight') {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.72, y: bodyY + 0.25, w: 8.56, h: bodyH - 0.45, rectRadius: 0.16,
        fill: { color: hex(theme.surface) },
        line: { color: hex(theme.accent), pt: 2 }
      });
      slide.addText(`“${s.quote?.text || s.takeaway || ''}”`, {
        x: 1.12, y: bodyY + 0.85, w: 7.76, h: 1.9,
        fontFace: headingFace, fontSize: 22, bold: true, italic: true,
        color: hex(theme.text), align: 'center', valign: 'middle'
      });
      if (s.quote?.author) {
        slide.addText(`— ${s.quote.author}`, {
          x: 1.12, y: bodyY + 2.75, w: 7.76, h: 0.45,
          fontFace: bodyFace, fontSize: 14, bold: true, color: hex(theme.primary), align: 'center'
        });
      }
    } else if (s.layout === 'conclusion') {
      const hasSources = (s.sources || []).length > 0;
      const mw = hasSources ? 5.55 : 8.96;
      slide.addText(
        (s.bullets || []).slice(0, 5).map((b) => ({
          text: b, options: { bullet: { color: hex(theme.accent) }, paraSpaceAfter: 9 }
        })),
        { x: 0.52, y: bodyY + 0.12, w: mw, h: bodyH - 0.9, fontFace: bodyFace, fontSize: 14, color: hex(theme.text) }
      );
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.52, y: bodyY + bodyH - 0.62, w: mw, h: 0.54, rectRadius: 0.1, fill: { color: hex(theme.primary) }
      });
      slide.addText(s.subtitle || 'E’tiboringiz uchun rahmat!', {
        x: 0.52, y: bodyY + bodyH - 0.62, w: mw, h: 0.54,
        fontFace: headingFace, fontSize: 16, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
      });
      if (hasSources) {
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 6.28, y: bodyY + 0.1, w: 3.2, h: bodyH - 0.16, rectRadius: 0.12,
          fill: { color: hex(theme.surfaceAlt) }
        });
        slide.addText('Foydalanilgan manbalar', {
          x: 6.46, y: bodyY + 0.28, w: 2.84, h: 0.34,
          fontFace: bodyFace, fontSize: 12.5, bold: true, color: hex(theme.primary)
        });
        slide.addText(
          s.sources.slice(0, 5).map((src, idx) => ({
            text: `${idx + 1}. ${src}`, options: { paraSpaceAfter: 8 }
          })),
          { x: 6.46, y: bodyY + 0.68, w: 2.84, h: bodyH - 0.9, fontFace: bodyFace, fontSize: 10.5, color: hex(theme.text) }
        );
      }
    }

    // Takeaway strip
    if (s.takeaway && s.layout !== 'quote_highlight' && s.layout !== 'conclusion') {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.52, y: 4.74, w: 8.96, h: 0.42, rectRadius: 0.06,
        fill: { color: hex(theme.accentSoft) }
      });
      slide.addText(`Asosiy fikr: ${s.takeaway}`, {
        x: 0.68, y: 4.74, w: 8.66, h: 0.42,
        fontFace: bodyFace, fontSize: 11, bold: true, color: theme.isDark ? 'FFFFFF' : '1E293B', valign: 'middle'
      });
    }

    // Footer
    slide.addText((presentation.topic || '').slice(0, 80), {
      x: 0.52, y: 5.26, w: 7.4, h: 0.24,
      fontFace: bodyFace, fontSize: 9.5, color: hex(theme.muted)
    });
    slide.addText(`${i + 1} / ${slides.length}`, {
      x: 8.2, y: 5.26, w: 1.28, h: 0.24,
      fontFace: bodyFace, fontSize: 10, bold: true, color: hex(theme.muted), align: 'right'
    });
  }

  const safeSlug = String(presentation.topic || 'taqdimot')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'taqdimot';
  await pptx.writeFile({ fileName: `taqdimot-${safeSlug}.pptx` });
}
