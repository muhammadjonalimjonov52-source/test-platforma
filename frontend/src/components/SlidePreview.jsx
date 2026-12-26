import { getThemeById } from '../utils/presentationThemes.js';

function ThemeMotif({ theme, isCover }) {
  const op = isCover ? 0.22 : 0.11;
  const strokeColor = isCover ? '#ffffff' : theme.primary;
  const accentColor = theme.accent;

  if (theme.motif === 'geometric_bars') {
    return (
      <svg className="prs-motif" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <rect x="0" y="0" width="16" height="900" fill={accentColor} opacity={isCover ? 0.95 : 0.85} />
        <rect x="1360" y="0" width="240" height="900" fill={strokeColor} opacity={op * 0.6} />
        <rect x="1420" y="60" width="140" height="14" rx="7" fill={accentColor} opacity={isCover ? 0.65 : 0.35} />
        <rect x="1420" y="92" width="90" height="10" rx="5" fill={strokeColor} opacity={op * 1.4} />
      </svg>
    );
  }
  if (theme.motif === 'botanical_arcs') {
    return (
      <svg className="prs-motif" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <circle cx="1520" cy="80" r="240" fill={accentColor} opacity={op * 0.9} />
        <circle cx="1440" cy="840" r="180" fill={strokeColor} opacity={op * 0.7} />
        <circle cx="60" cy="860" r="130" fill={accentColor} opacity={op * 0.6} />
      </svg>
    );
  }
  if (theme.motif === 'editorial_stripe') {
    return (
      <svg className="prs-motif" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <rect x="0" y="0" width="1600" height="14" fill={theme.primary} opacity="0.9" />
        <rect x="64" y="54" width="1472" height="2" fill={accentColor} opacity={isCover ? 0.45 : 0.32} />
        <rect x="1500" y="0" width="100" height="900" fill={accentColor} opacity={op * 0.45} />
      </svg>
    );
  }
  if (theme.motif === 'cyber_dots') {
    const dots = [];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        dots.push(
          <circle
            key={`${r}-${c}`}
            cx={1380 + c * 32}
            cy={46 + r * 32}
            r="3.2"
            fill={accentColor}
            opacity={0.35}
          />
        );
      }
    }
    return (
      <svg className="prs-motif" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        {dots}
        <polygon points="0,780 280,900 0,900" fill={strokeColor} opacity={0.14} />
        <line x1="0" y1="888" x2="1600" y2="888" stroke={accentColor} strokeWidth="6" opacity="0.55" />
      </svg>
    );
  }
  if (theme.motif === 'classic_frame') {
    return (
      <svg className="prs-motif" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <rect
          x="28"
          y="24"
          width="1544"
          height="852"
          fill="none"
          stroke={isCover ? accentColor : theme.primary}
          strokeWidth="3"
          opacity={isCover ? 0.45 : 0.18}
        />
        <rect x="42" y="38" width="60" height="4" fill={accentColor} opacity="0.7" />
        <rect x="1498" y="858" width="60" height="4" fill={accentColor} opacity="0.7" />
      </svg>
    );
  }
  if (theme.motif === 'wave_band') {
    return (
      <svg className="prs-motif" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,790 Q420,730 820,805 T1600,775 L1600,900 L0,900 Z" fill={accentColor} opacity={op * 1.1} />
        <path d="M0,840 Q480,795 960,855 T1600,825 L1600,900 L0,900 Z" fill={strokeColor} opacity={op * 0.9} />
      </svg>
    );
  }
  if (theme.motif === 'diagonal_split') {
    return (
      <svg className="prs-motif" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="1220,0 1600,0 1600,900 1050,900" fill={strokeColor} opacity={op * 0.75} />
        <line x1="1220" y1="0" x2="1050" y2="900" stroke={accentColor} strokeWidth="6" opacity={isCover ? 0.55 : 0.4} />
      </svg>
    );
  }
  if (theme.motif === 'radial_glow') {
    return (
      <svg className="prs-motif" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <circle cx="1420" cy="140" r="320" fill={theme.primary} opacity={0.14} />
        <circle cx="180" cy="820" r="280" fill={accentColor} opacity={0.14} />
      </svg>
    );
  }
  if (theme.motif === 'duotone_blocks') {
    return (
      <svg className="prs-motif" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <rect x="0" y="0" width="1600" height="10" fill={theme.primary} opacity="0.9" />
        <rect x="1480" y="0" width="120" height="180" fill={accentColor} opacity={op * 1.4} />
        <rect x="0" y="830" width="220" height="70" fill={strokeColor} opacity={op * 0.9} />
      </svg>
    );
  }
  // minimal_grid
  return (
    <svg className="prs-motif" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="0" width="1600" height="8" fill={accentColor} opacity="0.85" />
      <line x1="1460" y1="0" x2="1460" y2="900" stroke={strokeColor} strokeWidth="1.5" opacity={op} />
      <line x1="0" y1="840" x2="1600" y2="840" stroke={strokeColor} strokeWidth="1.5" opacity={op} />
    </svg>
  );
}

function BarChartSvg({ chart, theme }) {
  const items = Array.isArray(chart?.items) ? chart.items : [];
  if (items.length === 0) return null;
  const maxVal = Math.max(1, ...items.map((d) => Number(d.value || 0)));
  const unit = chart.unit || '';
  const w = 680;
  const h = 330;
  const padL = 44;
  const padR = 24;
  const padT = 36;
  const padB = 64;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const slotW = plotW / items.length;
  const barW = Math.min(72, slotW * 0.56);

  return (
    <svg className="prs-chart-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={chart.title || 'Ustunli diagramma'}>
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = padT + plotH * (1 - t);
        return (
          <line
            key={t}
            x1={padL}
            y1={y}
            x2={w - padR}
            y2={y}
            stroke={theme.border}
            strokeDasharray={t === 0 ? undefined : '4 5'}
            strokeWidth={t === 0 ? 1.8 : 1}
          />
        );
      })}
      {items.map((d, i) => {
        const val = Number(d.value || 0);
        const bh = Math.max(4, (val / maxVal) * plotH);
        const x = padL + i * slotW + (slotW - barW) / 2;
        const y = padT + plotH - bh;
        const color = theme.chartColors[i % theme.chartColors.length];
        const shortLabel = d.label.length > 13 ? `${d.label.slice(0, 12)}…` : d.label;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={bh} rx="8" fill={color} />
            <text
              x={x + barW / 2}
              y={y - 10}
              textAnchor="middle"
              fill={theme.text}
              fontSize="16"
              fontWeight="700"
            >
              {val}{unit}
            </text>
            <text
              x={x + barW / 2}
              y={padT + plotH + 26}
              textAnchor="middle"
              fill={theme.muted}
              fontSize="13.5"
              fontWeight="600"
            >
              {shortLabel}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function DonutChartSvg({ chart, theme }) {
  const items = Array.isArray(chart?.items) ? chart.items : [];
  if (items.length === 0) return null;
  const total = Math.max(0.001, items.reduce((sum, d) => sum + Math.max(0, Number(d.value || 0)), 0));
  const unit = chart.unit || '%';
  const r = 104;
  const strokeW = 42;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="prs-donut-wrap">
      <svg className="prs-donut-svg" viewBox="0 0 280 280" role="img" aria-label={chart.title || 'Doiraviy diagramma'}>
        <circle cx="140" cy="140" r={r} fill="none" stroke={theme.surfaceAlt} strokeWidth={strokeW} />
        {items.map((d, i) => {
          const val = Math.max(0, Number(d.value || 0));
          const frac = val / total;
          const dash = frac * circ;
          const curOffset = offset;
          offset += dash;
          return (
            <circle
              key={i}
              cx="140"
              cy="140"
              r={r}
              fill="none"
              stroke={theme.chartColors[i % theme.chartColors.length]}
              strokeWidth={strokeW}
              strokeDasharray={`${Math.max(1, dash - 2)} ${circ}`}
              strokeDashoffset={-curOffset}
              transform="rotate(-90 140 140)"
            />
          );
        })}
        <text x="140" y="135" textAnchor="middle" fill={theme.text} fontSize="28" fontWeight="800">
          {Math.round(total)}{unit}
        </text>
        <text x="140" y="160" textAnchor="middle" fill={theme.muted} fontSize="13" fontWeight="600">
          Jami
        </text>
      </svg>
      <div className="prs-donut-legend">
        {items.map((d, i) => {
          const pct = Math.round((Math.max(0, Number(d.value || 0)) / total) * 100);
          return (
            <div key={i} className="prs-legend-row">
              <span
                className="prs-legend-dot"
                style={{ background: theme.chartColors[i % theme.chartColors.length] }}
              />
              <span className="prs-legend-label">{d.label}</span>
              <strong className="prs-legend-val">
                {d.value}{unit} ({pct}%)
              </strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LineChartSvg({ chart, theme }) {
  const items = Array.isArray(chart?.items) ? chart.items : [];
  if (items.length < 2) return null;
  const maxVal = Math.max(1, ...items.map((d) => Number(d.value || 0)));
  const minVal = Math.min(0, ...items.map((d) => Number(d.value || 0)));
  const span = Math.max(1, maxVal - minVal);
  const unit = chart.unit || '';
  const w = 680;
  const h = 320;
  const padL = 44;
  const padR = 32;
  const padT = 36;
  const padB = 56;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const pts = items.map((d, i) => {
    const x = padL + (i / (items.length - 1)) * plotW;
    const y = padT + plotH - ((Number(d.value || 0) - minVal) / span) * plotH;
    return { x, y, label: d.label, value: d.value };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${padT + plotH} L${pts[0].x.toFixed(1)},${padT + plotH} Z`;

  return (
    <svg className="prs-chart-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={chart.title || 'Dinamik grafik'}>
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = padT + plotH * (1 - t);
        return (
          <line
            key={t}
            x1={padL}
            y1={y}
            x2={w - padR}
            y2={y}
            stroke={theme.border}
            strokeDasharray={t === 0 ? undefined : '4 5'}
            strokeWidth={t === 0 ? 1.8 : 1}
          />
        );
      })}
      <path d={areaPath} fill={theme.primary} opacity="0.16" />
      <path d={linePath} fill="none" stroke={theme.primary} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="7.5" fill={theme.surface} stroke={theme.accent} strokeWidth="3.5" />
          <text x={p.x} y={p.y - 16} textAnchor="middle" fill={theme.text} fontSize="15" fontWeight="700">
            {p.value}{unit}
          </text>
          <text x={p.x} y={padT + plotH + 26} textAnchor="middle" fill={theme.muted} fontSize="13.5" fontWeight="600">
            {p.label.length > 10 ? `${p.label.slice(0, 9)}…` : p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function SlidePreview({
  slide,
  index = 0,
  total = 1,
  themeId = 'royal_navy',
  presentation = {},
  compact = false
}) {
  const theme = getThemeById(themeId);
  const s = slide || {};
  const isCover = s.layout === 'title';

  const cssVars = {
    '--p-bg': isCover ? theme.coverBg : theme.bg,
    '--p-surface': theme.surface,
    '--p-surface-alt': theme.surfaceAlt,
    '--p-border': theme.border,
    '--p-primary': theme.primary,
    '--p-accent': theme.accent,
    '--p-accent-soft': theme.accentSoft,
    '--p-text': isCover ? theme.coverText : theme.text,
    '--p-muted': isCover ? 'rgba(248, 250, 252, 0.78)' : theme.muted,
    '--p-h-font': theme.headingFont,
    '--p-b-font': theme.bodyFont
  };

  return (
    <div
      className={`prs-slide prs-layout-${s.layout || 'image_split'} ${compact ? 'prs-compact' : ''} ${
        theme.isDark || isCover ? 'prs-dark' : ''
      }`}
      style={cssVars}
    >
      <ThemeMotif theme={theme} isCover={isCover} />

      <div className="prs-slide-inner">
        {/* COVER SLIDE */}
        {isCover && (
          <div className={`prs-cover-grid ${s.image_url ? 'has-img' : ''}`}>
            <div className="prs-cover-left">
              <div className="prs-cover-pill">{presentation.subject || 'Oliy ta’lim taqdimoti'}</div>
              <h1 className="prs-cover-title">{s.title || presentation.topic}</h1>
              {s.subtitle && <p className="prs-cover-sub">{s.subtitle}</p>}
              <div className="prs-cover-meta">
                {presentation.author_name && (
                  <div>
                    <span>Tayyorladi:</span> <strong>{presentation.author_name}</strong>
                  </div>
                )}
                {presentation.group_name && (
                  <div>
                    <span>Guruh:</span> <strong>{presentation.group_name}</strong>
                  </div>
                )}
              </div>
            </div>
            {s.image_url && (
              <div className="prs-cover-img-wrap">
                <img src={s.image_url} alt={s.image_caption || s.title} crossOrigin="anonymous" />
                {s.image_caption && <span>{s.image_caption}</span>}
              </div>
            )}
          </div>
        )}

        {/* CONTENT SLIDES */}
        {!isCover && (
          <>
            <header className="prs-slide-header">
              <div className="prs-header-tag">{presentation.subject || 'Taqdimot'}</div>
              <h2 className="prs-slide-title">{s.title}</h2>
              {s.subtitle && <p className="prs-slide-sub">{s.subtitle}</p>}
            </header>

            <div className="prs-slide-body">
              {s.layout === 'outline' && (
                <div className="prs-outline-grid">
                  {(s.bullets || []).slice(0, 8).map((item, i) => (
                    <div key={i} className="prs-outline-item">
                      <span className="prs-outline-num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="prs-outline-text">{item}</span>
                    </div>
                  ))}
                </div>
              )}

              {s.layout === 'image_split' && (
                <div className="prs-split-grid">
                  <ul className="prs-bullet-list">
                    {(s.bullets || []).slice(0, 6).map((b, i) => (
                      <li key={i}>
                        <span className="prs-bullet-dot" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="prs-split-media">
                    {s.image_url ? (
                      <figure className="prs-photo-frame">
                        <img src={s.image_url} alt={s.image_caption || s.title} crossOrigin="anonymous" />
                        {s.image_caption && <figcaption>{s.image_caption}</figcaption>}
                      </figure>
                    ) : (
                      <div className="prs-visual-placeholder">
                        <div className="prs-vp-num">{String(index + 1).padStart(2, '0')}</div>
                        <strong>{presentation.subject || 'Asosiy g‘oya'}</strong>
                        <span>{s.takeaway || s.subtitle || s.title}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {s.layout === 'kpi_stats' && (
                <div className="prs-kpi-grid">
                  {(s.kpis || []).slice(0, 4).map((k, i) => (
                    <div key={i} className="prs-kpi-card">
                      <div className="prs-kpi-accent" style={{ background: theme.chartColors[i % theme.chartColors.length] }} />
                      <div className="prs-kpi-value" style={{ color: theme.chartColors[i % theme.chartColors.length] }}>
                        {k.value}
                      </div>
                      <div className="prs-kpi-label">{k.label}</div>
                      {k.note && <div className="prs-kpi-note">{k.note}</div>}
                    </div>
                  ))}
                </div>
              )}

              {s.layout === 'bar_chart' && (
                <div className="prs-chart-layout">
                  <div className="prs-chart-panel">
                    {s.chart?.title && <div className="prs-chart-title">{s.chart.title}</div>}
                    <BarChartSvg chart={s.chart} theme={theme} />
                  </div>
                  {(s.bullets || []).length > 0 && (
                    <div className="prs-chart-notes">
                      <h4>Asosiy xulosalar</h4>
                      <ul>
                        {s.bullets.slice(0, 4).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {s.layout === 'donut_chart' && (
                <div className="prs-chart-panel prs-donut-panel">
                  {s.chart?.title && <div className="prs-chart-title">{s.chart.title}</div>}
                  <DonutChartSvg chart={s.chart} theme={theme} />
                </div>
              )}

              {s.layout === 'line_chart' && (
                <div className="prs-chart-layout">
                  <div className="prs-chart-panel">
                    {s.chart?.title && <div className="prs-chart-title">{s.chart.title}</div>}
                    <LineChartSvg chart={s.chart} theme={theme} />
                  </div>
                  {(s.bullets || []).length > 0 && (
                    <div className="prs-chart-notes">
                      <h4>Dinamika tahlili</h4>
                      <ul>
                        {s.bullets.slice(0, 4).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {s.layout === 'comparison' && s.comparison && (
                <div className="prs-comp-grid">
                  <div className="prs-comp-col prs-comp-left">
                    <div className="prs-comp-head" style={{ background: theme.primary }}>
                      {s.comparison.leftTitle}
                    </div>
                    <ul>
                      {(s.comparison.leftItems || []).slice(0, 5).map((item, i) => (
                        <li key={i}>✓ {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="prs-comp-col prs-comp-right">
                    <div className="prs-comp-head" style={{ background: theme.accent }}>
                      {s.comparison.rightTitle}
                    </div>
                    <ul>
                      {(s.comparison.rightItems || []).slice(0, 5).map((item, i) => (
                        <li key={i}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {s.layout === 'timeline' && (
                <div className="prs-timeline-wrap">
                  <div className="prs-timeline-line" />
                  <div className="prs-timeline-grid">
                    {(s.timeline || []).slice(0, 5).map((t, i) => (
                      <div key={i} className="prs-timeline-node">
                        <div className="prs-tl-badge" style={{ background: theme.chartColors[i % theme.chartColors.length] }}>
                          {t.step}
                        </div>
                        <div className="prs-tl-card">
                          <strong>{t.title}</strong>
                          <p>{t.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {s.layout === 'cards_grid' && (
                <div className={`prs-cards-grid cols-${Math.min(4, Math.max(2, (s.cards || []).length))}`}>
                  {(s.cards || []).slice(0, 4).map((c, i) => (
                    <div key={i} className="prs-info-card">
                      <span
                        className="prs-info-badge"
                        style={{ background: theme.chartColors[i % theme.chartColors.length] }}
                      >
                        {c.badge || `0${i + 1}`}
                      </span>
                      <strong>{c.title}</strong>
                      <p>{c.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {s.layout === 'quote_highlight' && (
                <div className="prs-quote-wrap">
                  <div className="prs-quote-mark">“</div>
                  <blockquote>{s.quote?.text || s.takeaway || s.subtitle}</blockquote>
                  {s.quote?.author && <cite>— {s.quote.author}</cite>}
                  {(s.bullets || []).length > 0 && (
                    <div className="prs-quote-points">
                      {s.bullets.slice(0, 3).map((b, i) => (
                        <span key={i}>{b}</span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {s.layout === 'conclusion' && (
                <div className="prs-conclusion-grid">
                  <div className="prs-conclusion-main">
                    <h4>Asosiy xulosalar</h4>
                    <ul className="prs-bullet-list">
                      {(s.bullets || []).slice(0, 5).map((b, i) => (
                        <li key={i}>
                          <span className="prs-bullet-dot" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="prs-thanks-banner">
                      {s.subtitle || 'E’tiboringiz uchun rahmat!'}
                    </div>
                  </div>
                  {(s.sources || []).length > 0 && (
                    <div className="prs-conclusion-sources">
                      <h4>Foydalanilgan manbalar</h4>
                      <ol>
                        {s.sources.slice(0, 5).map((src, i) => (
                          <li key={i}>{src}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}
            </div>

            {s.takeaway && s.layout !== 'quote_highlight' && s.layout !== 'conclusion' && (
              <div className="prs-takeaway-bar">
                <strong>Asosiy fikr:</strong> {s.takeaway}
              </div>
            )}

            <footer className="prs-slide-footer">
              <span>{presentation.topic}</span>
              <span className="prs-page-num">
                {index + 1} / {total}
              </span>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
