import { fmt } from '../core/math/format.js';

const S = 320;
const PAD = 34;

/**
 * Grafik Kartesius + Highlighter (F5).
 * - points: titik diskrit [[x, y], …]
 * - segment: garis kontinu [x1, y1, x2, y2]
 * - proj: false | 'x' | 'both' → bayangan domain (biru, sumbu-X) dan range (hijau, sumbu-Y)
 */
export default function CartesianPlot({ points = [], segment = null, proj = false }) {
  const xs = [0, ...points.map((p) => p[0]), ...(segment ? [segment[0], segment[2]] : [])];
  const ys = [0, ...points.map((p) => p[1]), ...(segment ? [segment[1], segment[3]] : [])];
  const x0 = Math.floor(Math.min(...xs)) - 1, x1 = Math.ceil(Math.max(...xs)) + 1;
  const y0 = Math.floor(Math.min(...ys)) - 1, y1 = Math.ceil(Math.max(...ys)) + 1;
  const sx = (x) => PAD + ((x - x0) / (x1 - x0)) * (S - 2 * PAD);
  const sy = (y) => S - PAD - ((y - y0) / (y1 - y0)) * (S - 2 * PAD);
  const step = (lo, hi) => (hi - lo > 14 ? 2 : 1);
  const ticks = (lo, hi) => { const out = []; for (let v = lo; v <= hi; v += step(lo, hi)) out.push(v); return out; };
  const showX = proj === 'x' || proj === 'both';
  const showY = proj === 'both';
  const desc = segment
    ? `Grafik garis dari (${fmt(segment[0])}, ${fmt(segment[1])}) sampai (${fmt(segment[2])}, ${fmt(segment[3])})`
    : `Grafik titik ${points.map(([x, y]) => `(${fmt(x)}, ${fmt(y)})`).join(', ')}`;

  const segY = segment ? [Math.min(segment[1], segment[3]), Math.max(segment[1], segment[3])] : null;
  const segX = segment ? [Math.min(segment[0], segment[2]), Math.max(segment[0], segment[2])] : null;

  return (
    <svg className="diagram" viewBox={`0 0 ${S} ${S}`} role="img" aria-label={desc}>
      {ticks(x0, x1).map((v) => <line key={`gx${v}`} x1={sx(v)} y1={sy(y0)} x2={sx(v)} y2={sy(y1)} style={{ stroke: 'var(--border)', strokeWidth: 1 }} />)}
      {ticks(y0, y1).map((v) => <line key={`gy${v}`} x1={sx(x0)} y1={sy(v)} x2={sx(x1)} y2={sy(v)} style={{ stroke: 'var(--border)', strokeWidth: 1 }} />)}

      {/* sumbu */}
      <line x1={sx(x0)} y1={sy(0)} x2={sx(x1)} y2={sy(0)} style={{ stroke: 'var(--set-domain)', strokeWidth: showX ? 2.5 : 1.5 }} />
      <line x1={sx(0)} y1={sy(y0)} x2={sx(0)} y2={sy(y1)} style={{ stroke: 'var(--set-range)', strokeWidth: showY ? 2.5 : 1.5 }} />
      <text x={sx(x1) - 4} y={sy(0) + 28} textAnchor="end" style={{ fill: 'var(--set-domain)', fontSize: 12, fontWeight: 700 }}>X (domain)</text>
      <text x={sx(0) + 6} y={sy(y1) + 12} style={{ fill: 'var(--set-range)', fontSize: 12, fontWeight: 700 }}>Y (range)</text>
      {ticks(x0, x1).filter((v) => v !== 0).map((v) => <text key={`tx${v}`} x={sx(v)} y={sy(0) + 14} textAnchor="middle" style={{ fill: 'var(--text-muted)', fontSize: 10 }}>{fmt(v)}</text>)}
      {ticks(y0, y1).filter((v) => v !== 0).map((v) => <text key={`ty${v}`} x={sx(0) - 5} y={sy(v) + 3} textAnchor="end" style={{ fill: 'var(--text-muted)', fontSize: 10 }}>{fmt(v)}</text>)}
      <text x={sx(0) - 5} y={sy(0) + 14} textAnchor="end" style={{ fill: 'var(--text-muted)', fontSize: 10 }}>0</text>

      {/* bayangan garis kontinu: pita */}
      {segment && showX && <rect x={sx(segX[0])} y={sy(0) - 5} width={sx(segX[1]) - sx(segX[0])} height={10} rx={5} style={{ fill: 'var(--set-domain)', opacity: 0.45 }} />}
      {segment && showY && <rect x={sx(0) - 5} y={sy(segY[1])} width={10} height={sy(segY[0]) - sy(segY[1])} rx={5} style={{ fill: 'var(--set-range)', opacity: 0.45 }} />}

      {/* bayangan titik: garis putus-putus */}
      {points.map(([x, y]) => (
        <g key={`p${x},${y}`}>
          {showX && <line x1={sx(x)} y1={sy(y)} x2={sx(x)} y2={sy(0)} style={{ stroke: 'var(--set-domain)', strokeWidth: 1.5, strokeDasharray: '4 4' }} />}
          {showX && <circle cx={sx(x)} cy={sy(0)} r={4} style={{ fill: 'var(--set-domain)' }} />}
          {showY && <line x1={sx(x)} y1={sy(y)} x2={sx(0)} y2={sy(y)} style={{ stroke: 'var(--set-range)', strokeWidth: 1.5, strokeDasharray: '4 4' }} />}
          {showY && <circle cx={sx(0)} cy={sy(y)} r={4} style={{ fill: 'var(--set-range)' }} />}
        </g>
      ))}

      {segment && (
        <g>
          <line x1={sx(segment[0])} y1={sy(segment[1])} x2={sx(segment[2])} y2={sy(segment[3])} style={{ stroke: 'var(--text)', strokeWidth: 3 }} />
          <circle cx={sx(segment[0])} cy={sy(segment[1])} r={5} style={{ fill: 'var(--text)' }} />
          <circle cx={sx(segment[2])} cy={sy(segment[3])} r={5} style={{ fill: 'var(--text)' }} />
        </g>
      )}
      {points.map(([x, y]) => (
        <g key={`d${x},${y}`}>
          <circle cx={sx(x)} cy={sy(y)} r={6} style={{ fill: 'var(--text)' }} />
          <text x={sx(x) + 8} y={sy(y) - 8} style={{ fill: 'var(--text)', fontSize: 11 }}>({fmt(x)}, {fmt(y)})</text>
        </g>
      ))}
    </svg>
  );
}
