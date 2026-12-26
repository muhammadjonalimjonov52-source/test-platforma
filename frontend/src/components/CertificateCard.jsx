import { useMemo } from 'react';
import { getCertificateMeta, buildQrMatrix } from '../utils/certificateMeta.js';

function hexPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function CornerHexCluster({ position }) {
  // Exact 7-hexagon honeycomb cluster matching the reference photo's corner ornament
  const hexes = [
    { cx: 196, cy: 18, r: 28, op: 0.92 },
    { cx: 146, cy: 36, r: 29, op: 0.95 },
    { cx: 214, cy: 68, r: 29, op: 0.9 },
    { cx: 164, cy: 90, r: 31, op: 0.98 },
    { cx: 218, cy: 122, r: 29, op: 0.94 },
    { cx: 184, cy: 148, r: 27, op: 0.85 },
    { cx: 230, cy: 174, r: 26, op: 0.8 }
  ];

  const isBottomLeft = position === 'bl';
  return (
    <svg
      className={`cert-corner-hex ${isBottomLeft ? 'cert-corner-bl' : 'cert-corner-tr'}`}
      viewBox="0 0 250 220"
      aria-hidden="true"
    >
      <g transform={isBottomLeft ? 'rotate(180 125 110)' : undefined}>
        {hexes.map((h, i) => (
          <g key={i} opacity={h.op}>
            <polygon
              points={hexPoints(h.cx, h.cy, h.r)}
              fill="#f3e7c8"
              fillOpacity="0.45"
              stroke="#9a7638"
              strokeWidth="4.8"
            />
            <polygon
              points={hexPoints(h.cx, h.cy, h.r - 7)}
              fill="#faf2de"
              fillOpacity="0.55"
              stroke="#c49f54"
              strokeWidth="2.1"
            />
            <polygon
              points={hexPoints(h.cx, h.cy, h.r - 12)}
              fill="none"
              stroke="#86632b"
              strokeWidth="1.2"
              opacity="0.7"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}

function AcademicLogoBadge() {
  return (
    <svg className="cert-emblem-svg" viewBox="0 0 140 140" role="img" aria-label="Bilim Markazi logotipi">
      <defs>
        <linearGradient id="certGoldRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#dfc07a" />
          <stop offset="50%" stopColor="#a98235" />
          <stop offset="100%" stopColor="#e5cb8d" />
        </linearGradient>
        <linearGradient id="certShieldBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf6" />
          <stop offset="100%" stopColor="#f3e6c6" />
        </linearGradient>
      </defs>

      {/* Outer crisp white disc + double antique gold rings */}
      <circle cx="70" cy="70" r="66" fill="#ffffff" stroke="url(#certGoldRing)" strokeWidth="2.4" />
      <circle cx="70" cy="70" r="61" fill="none" stroke="#c8a85c" strokeWidth="1" strokeOpacity="0.85" />

      {/* Laurel leaves left arc */}
      <g fill="#b58d3d" opacity="0.9">
        <ellipse cx="29" cy="91" rx="5.5" ry="2.6" transform="rotate(-55 29 91)" />
        <ellipse cx="35" cy="100" rx="5.5" ry="2.6" transform="rotate(-38 35 100)" />
        <ellipse cx="44" cy="108" rx="5.5" ry="2.6" transform="rotate(-22 44 108)" />
        <ellipse cx="55" cy="113" rx="5.2" ry="2.4" transform="rotate(-8 55 113)" />
        <ellipse cx="24" cy="80" rx="5.2" ry="2.4" transform="rotate(-70 24 80)" />
      </g>
      {/* Laurel leaves right arc */}
      <g fill="#b58d3d" opacity="0.9">
        <ellipse cx="111" cy="91" rx="5.5" ry="2.6" transform="rotate(55 111 91)" />
        <ellipse cx="105" cy="100" rx="5.5" ry="2.6" transform="rotate(38 105 100)" />
        <ellipse cx="96" cy="108" rx="5.5" ry="2.6" transform="rotate(22 96 108)" />
        <ellipse cx="85" cy="113" rx="5.2" ry="2.4" transform="rotate(8 85 113)" />
        <ellipse cx="116" cy="80" rx="5.2" ry="2.4" transform="rotate(70 116 80)" />
      </g>
      <circle cx="70" cy="115" r="2.2" fill="#9b752c" />

      {/* Academic Heraldic Shield */}
      <path
        d="M36 30 L104 30 L104 68 C104 88 88 99 70 106 C52 99 36 88 36 68 Z"
        fill="url(#certShieldBg)"
        stroke="#7f5e23"
        strokeWidth="2.4"
      />
      <path
        d="M40.5 34.5 L99.5 34.5 L99.5 67.5 C99.5 84.5 85.5 94.5 70 100.8 C54.5 94.5 40.5 84.5 40.5 67.5 Z"
        fill="none"
        stroke="#c9a452"
        strokeWidth="1"
      />

      {/* Three tiny gold stars at top of shield */}
      <g fill="#b98f3b">
        <polygon points="70,19 71.4,22.4 75,22.7 72.2,25 73.1,28.5 70,26.6 66.9,28.5 67.8,25 65,22.7 68.6,22.4" />
        <polygon points="56,22.5 57,24.8 59.5,25 57.6,26.6 58.2,29 56,27.7 53.8,29 54.4,26.6 52.5,25 55,24.8" />
        <polygon points="84,22.5 85,24.8 87.5,25 85.6,26.6 86.2,29 84,27.7 81.8,29 82.4,26.6 80.5,25 83,24.8" />
      </g>

      {/* Graduation Cap (Mortarboard) */}
      <polygon points="70,41 91,49 70,57 49,49" fill="#5e4418" />
      <path d="M58 53.2 L58 60.5 C58 63.2 82 63.2 82 60.5 L82 53.2 L70 57.8 Z" fill="#8f6b29" />
      <line x1="90" y1="49.5" x2="90" y2="61.5" stroke="#b98f3b" strokeWidth="1.5" />
      <circle cx="90" cy="62.2" r="2.1" fill="#b98f3b" />

      {/* Open Book below cap */}
      <path d="M53 69 C60 66.5 65 67.5 70 70.5 C75 67.5 80 66.5 87 69 L87 77 C80 74.8 75 75.8 70 78.5 C65 75.8 60 74.8 53 77 Z" fill="#ffffff" stroke="#7f5e23" strokeWidth="1.6" />
      <line x1="70" y1="70.5" x2="70" y2="78.5" stroke="#7f5e23" strokeWidth="1.4" />

      {/* Brand Serif Text inside shield */}
      <text
        x="70"
        y="88.5"
        textAnchor="middle"
        fontFamily="PT Serif, Georgia, serif"
        fontSize="7.4"
        fontWeight="700"
        letterSpacing="0.55"
        fill="#3e2c11"
      >
        BILIM MARKAZI
      </text>
      <text
        x="70"
        y="95.5"
        textAnchor="middle"
        fontFamily="PT Serif, Georgia, serif"
        fontSize="4.6"
        fontWeight="700"
        letterSpacing="0.6"
        fill="#8f6b29"
      >
        TA’LIM · SERTIFIKAT
      </text>
    </svg>
  );
}

function QrSvg({ value }) {
  const matrix = useMemo(() => buildQrMatrix(value), [value]);
  const quiet = 3;
  const viewSize = matrix.size + quiet * 2;

  const rects = [];
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (matrix.cells[r * matrix.size + c]) {
        rects.push(<rect key={`${r}-${c}`} x={c + quiet} y={r + quiet} width="1.02" height="1.02" />);
      }
    }
  }

  return (
    <svg
      className="cert-qr-svg"
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Sertifikatni tekshirish QR kodi"
    >
      <rect width={viewSize} height={viewSize} fill="#ffffff" />
      <g fill="#121212">{rects}</g>
    </svg>
  );
}

export default function CertificateCard({ certificate }) {
  if (!certificate) return null;
  const meta = getCertificateMeta(certificate);

  return (
    <div className="cert-sheet">
      <div className="cert-frame-outer">
        <div className="cert-frame-inner">
          <CornerHexCluster position="tr" />
          <CornerHexCluster position="bl" />

          <div className="cert-content">
            {/* Top Education Emblem */}
            <div className="cert-emblem-wrap">
              <div className="cert-emblem-badge">
                <AcademicLogoBadge />
              </div>
            </div>

            {/* Organization & Certificate Title */}
            <div className="cert-org">
              <div>{meta.orgTop}</div>
              <div>{meta.orgSub}</div>
            </div>
            <div className="cert-title-rule" />

            <h1 className="cert-title">
              <span>{meta.titleLine1}</span>
              <span>{meta.titleLine2}</span>
            </h1>

            {/* Certificate Code Row */}
            <div className="cert-section cert-section-code">
              <div className="cert-kv-row">
                <span className="cert-label">Sertifikat raqami:</span>
                <strong className="cert-value cert-value-mono">{meta.certificateCode}</strong>
              </div>
            </div>

            <div className="cert-thin-divider" />

            {/* Recipient Block + Gold Grade Medallion */}
            <div className="cert-recipient-block">
              <div className="cert-recipient-rows">
                <div className="cert-kv-row">
                  <span className="cert-label">Talabgorning shaxsiy kodi:</span>
                  <strong className="cert-value">{meta.personalCode}</strong>
                </div>
                <div className="cert-kv-row">
                  <span className="cert-label">Familiyasi:</span>
                  <strong className="cert-value cert-value-upper">{meta.surname}</strong>
                </div>
                <div className="cert-kv-row">
                  <span className="cert-label">Ismi:</span>
                  <strong className="cert-value cert-value-upper">{meta.firstName}</strong>
                </div>
              </div>

              <div className="cert-grade-medallion" aria-label={`Daraja ${meta.grade}`}>
                <div className="cert-grade-medallion-inner">
                  <span className="cert-medallion-top">DARAJA</span>
                  <strong className="cert-medallion-grade">{meta.grade}</strong>
                  <span className="cert-medallion-sub">{meta.medallionSubject}</span>
                </div>
              </div>
            </div>

            <div className="cert-thin-divider" />

            {/* Subject & Scores Block */}
            <div className="cert-section cert-scores-block">
              <div className="cert-kv-row cert-kv-wide">
                <span className="cert-label">Umumta’lim fani:</span>
                <strong className="cert-value">{meta.subjectName}</strong>
              </div>
              <div className="cert-kv-row cert-kv-wide">
                <span className="cert-label">Umumiy to‘plagan bali:</span>
                <strong className="cert-value">{meta.scoreText}</strong>
              </div>
              <div className="cert-kv-row cert-kv-wide">
                <span className="cert-label">Umumiy ballga nisbatan foiz ko‘rsatkichi:</span>
                <strong className="cert-value">{meta.percentageText}</strong>
              </div>
              <div className="cert-kv-row cert-kv-wide">
                <span className="cert-label">Sertifikat darajasi:</span>
                <strong className="cert-value">{meta.grade}</strong>
              </div>
            </div>

            <div className="cert-thin-divider" />

            {/* Final Exam Result Row */}
            <div className="cert-result-row">
              <span className="cert-label">Test sinovi natijasi:</span>
              <strong className="cert-result-score">{meta.scoreText}</strong>
            </div>

            {/* Bottom spacer pushes dates & QR to lower edge */}
            <div className="cert-flex-spacer" />

            <div className="cert-thin-divider" />

            {/* Dates Row */}
            <div className="cert-dates-row">
              <div>
                <span className="cert-date-label">Berilgan sanasi: </span>
                <strong className="cert-date-value">{meta.issuedDate}</strong>
              </div>
              <div>
                <span className="cert-date-label">Amal qilish muddati: </span>
                <strong className="cert-date-value">{meta.expiryDate}</strong>
              </div>
            </div>

            {/* Director + QR + Director Name */}
            <div className="cert-sign-qr-row">
              <div className="cert-director-left">{meta.directorTitle}</div>
              <div className="cert-qr-box">
                <QrSvg value={meta.verifyUrl} />
              </div>
              <div className="cert-director-right">{meta.directorName}</div>
            </div>

            {/* Disclaimer */}
            <div className="cert-footer-note">{meta.footerNote}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
