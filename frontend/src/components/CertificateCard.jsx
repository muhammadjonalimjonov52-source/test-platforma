import { useMemo, useState } from 'react';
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
  // 10-hexagon dense golden-brown honeycomb matching the reference photo's exact corners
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

  const isBottomLeft = position === 'bl';
  return (
    <svg
      className={`cert-corner-hex ${isBottomLeft ? 'cert-corner-bl' : 'cert-corner-tr'}`}
      viewBox="0 0 264 200"
      aria-hidden="true"
    >
      <g transform={isBottomLeft ? 'rotate(180 132 100)' : undefined}>
        {hexes.map((h, i) => (
          <g key={i} opacity={h.op}>
            <polygon
              points={hexPoints(h.cx, h.cy, h.r)}
              fill="#f1e2be"
              fillOpacity="0.48"
              stroke="#977233"
              strokeWidth="4.6"
            />
            <polygon
              points={hexPoints(h.cx, h.cy, h.r - 7)}
              fill="#faf2de"
              fillOpacity="0.6"
              stroke="#c49d4e"
              strokeWidth="2.1"
            />
            <polygon
              points={hexPoints(h.cx, h.cy, h.r - 12)}
              fill="none"
              stroke="#815e26"
              strokeWidth="1.2"
              opacity="0.72"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}

function AcademicLogoFallback() {
  return (
    <svg className="cert-emblem-svg" viewBox="0 0 140 140" role="img" aria-label="Bilim Markazi logotipi">
      <circle cx="70" cy="70" r="64" fill="#ffffff" />
      <path
        d="M36 30 L104 30 L104 68 C104 88 88 99 70 106 C52 99 36 88 36 68 Z"
        fill="#fdf8ea"
        stroke="#7f5e23"
        strokeWidth="2.4"
      />
      <polygon points="70,41 91,49 70,57 49,49" fill="#5e4418" />
      <text x="70" y="85" textAnchor="middle" fontFamily="PT Serif, Georgia, serif" fontSize="9" fontWeight="700" fill="#3e2c11">
        BILIM
      </text>
      <text x="70" y="95" textAnchor="middle" fontFamily="PT Serif, Georgia, serif" fontSize="6.5" fontWeight="700" fill="#8f6b29">
        MARKAZI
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
  const [logoError, setLogoError] = useState(false);
  if (!certificate) return null;
  const meta = getCertificateMeta(certificate);

  return (
    <div className="cert-sheet">
      <div className="cert-frame-outer">
        <div className="cert-frame-inner">
          <CornerHexCluster position="tr" />
          <CornerHexCluster position="bl" />

          <div className="cert-content">
            {/* Top Custom Education Emblem */}
            <div className="cert-emblem-wrap">
              <div className="cert-emblem-badge">
                {!logoError ? (
                  <img
                    src="/cert/logo.jpg"
                    alt="Bilim Markazi logotipi"
                    className="cert-emblem-img"
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <AcademicLogoFallback />
                )}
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
              <div className="cert-kv-row cert-kv-code">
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

            {/* Subject & Milliy Sertifikat 65-ball Scores Block */}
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

            {/* Final Exam Result Row (open space above, matching reference photo 1:1) */}
            <div className="cert-result-row">
              <span className="cert-label">Test sinovi natijasi:</span>
              <strong className="cert-result-score">{meta.scoreText}</strong>
            </div>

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

            {/* Centered QR Code between Director and Director Name */}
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
