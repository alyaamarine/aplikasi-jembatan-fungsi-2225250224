import { useRef, useState, useId } from 'react';
import { fmt } from '../core/math/format.js';

const W = 360;
const LX = 90;
const RX = 270;
const GAP = 50;
const R = 20;

const label = (v) => (typeof v === 'number' ? fmt(v) : String(v));
/** Setengah lebar node: bulat untuk angka pendek, pil untuk teks (mis. "Nasi goreng"). */
const halfW = (v) => (label(v).length > 3 ? Math.min(62, label(v).length * 3.9 + 12) : R);

function Node({ v, p, fill, stroke, strokeWidth, textFill }) {
  const hw = halfW(v);
  const long = label(v).length > 3;
  return (
    <>
      <rect x={p.x - hw - 6} y={p.y - R - 6} width={2 * hw + 12} height={2 * R + 12} fill="transparent" />
      {long
        ? <rect x={p.x - hw} y={p.y - R} width={2 * hw} height={2 * R} rx={R} style={{ fill, stroke, strokeWidth }} />
        : <circle cx={p.x} cy={p.y} r={R} style={{ fill, stroke, strokeWidth }} />}
      <text x={p.x} y={p.y + 5} textAnchor="middle" style={{ fill: textFill, fontSize: long ? 13 : 16, fontWeight: 700, pointerEvents: 'none' }}>{label(v)}</text>
    </>
  );
}
const same = (a, b) => typeof a === typeof b && a === b;

/**
 * Diagram panah (F1/F2). Bisa dipakai hanya-tampil atau dapat diedit:
 *  - seret dari anggota domain ke anggota kodomain untuk membuat/menghapus panah,
 *  - atau ketuk anggota domain lalu ketuk anggota kodomain (alternatif tanpa seret),
 *  - ketuk panah untuk menghapusnya.
 */
export default function ArrowDiagram({
  domain, codomain, pairs, range = [], editable = false, onToggle, selected, onSelect,
  domainLabel = 'A · Domain', codomainLabel = 'B · Kodomain',
}) {
  const svgRef = useRef(null);
  const [drag, setDrag] = useState(null);
  const [pending, setPending] = useState(null);
  const markerId = useId().replace(/:/g, '');

  const n = Math.max(domain.length, codomain.length, 1);
  const cy = 56 + (n * GAP) / 2;
  const H = cy + (n * GAP) / 2 + 30;
  const yOf = (i, k) => cy - ((k - 1) * GAP) / 2 + i * GAP;
  const dPos = new Map(domain.map((v, i) => [label(v), { x: LX, y: yOf(i, domain.length) }]));
  const cPos = new Map(codomain.map((v, i) => [label(v), { x: RX, y: yOf(i, codomain.length) }]));
  const ry = (n * GAP) / 2 + 20;
  const inRange = (v) => range.some((r) => same(r, v));
  const rxL = Math.max(58, ...domain.map((v) => halfW(v) + 10));
  const rxR = Math.max(58, ...codomain.map((v) => halfW(v) + 10));

  const toSvg = (e) => {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  const hitCodomain = (p) => codomain.find((v) => {
    const c = cPos.get(label(v));
    return Math.abs(c.x - p.x) < halfW(v) + 12 && Math.abs(c.y - p.y) < R + 12;
  });

  const startDrag = (e, x) => {
    if (!editable) { onSelect?.(x); return; }
    e.preventDefault();
    svgRef.current.setPointerCapture(e.pointerId);
    const from = dPos.get(label(x));
    setDrag({ x, from, to: from, moved: false });
  };
  const move = (e) => {
    if (!drag) return;
    const p = toSvg(e);
    setDrag((d) => ({ ...d, to: p, moved: d.moved || Math.hypot(p.x - d.from.x, p.y - d.from.y) > 12 }));
  };
  const end = (e) => {
    if (!drag) return;
    const target = hitCodomain(toSvg(e));
    if (drag.moved && target !== undefined) { onToggle?.(drag.x, target); setPending(null); }
    else if (!drag.moved) { setPending((p) => (p !== null && same(p, drag.x) ? null : drag.x)); onSelect?.(drag.x); }
    setDrag(null);
  };
  const tapCodomain = (y) => {
    if (editable && pending !== null) { onToggle?.(pending, y); setPending(null); }
  };

  return (
    <svg
      ref={svgRef}
      className="diagram"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Diagram panah dari ${domainLabel} ke ${codomainLabel} dengan ${pairs.length} panah`}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={() => setDrag(null)}
    >
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" style={{ fill: 'var(--arrow)' }} />
        </marker>
      </defs>

      <text x={LX} y={22} textAnchor="middle" style={{ fill: 'var(--set-domain)', fontWeight: 700, fontSize: 15 }}>{domainLabel}</text>
      <text x={RX} y={22} textAnchor="middle" style={{ fill: 'var(--set-codomain)', fontWeight: 700, fontSize: 15 }}>{codomainLabel}</text>
      <ellipse cx={LX} cy={cy} rx={rxL} ry={ry} style={{ fill: 'var(--set-domain-bg)', stroke: 'var(--set-domain)', strokeWidth: 1.5 }} />
      <ellipse cx={RX} cy={cy} rx={rxR} ry={ry} style={{ fill: 'var(--set-codomain-bg)', stroke: 'var(--set-codomain)', strokeWidth: 1.5 }} />

      {pairs.map(([x, y]) => {
        const a = dPos.get(label(x)), b = cPos.get(label(y));
        if (!a || !b) return null;
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const x1 = a.x + halfW(x) * Math.cos(ang), y1 = a.y + R * Math.sin(ang);
        const x2 = b.x - (halfW(y) + 3) * Math.cos(ang), y2 = b.y - (R + 3) * Math.sin(ang);
        const hot = selected !== undefined && selected !== null && same(selected, x);
        return (
          <g key={`${label(x)}->${label(y)}`}>
            <line className="arrow-line" x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={`url(#${markerId})`}
              style={{ stroke: hot ? 'var(--set-range)' : 'var(--arrow)', strokeWidth: hot ? 3 : 2 }} />
            {editable && (
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={18}
                role="button" aria-label={`Hapus panah dari ${label(x)} ke ${label(y)}`}
                onClick={() => onToggle?.(x, y)} style={{ cursor: 'pointer' }} />
            )}
          </g>
        );
      })}

      {drag && drag.moved && (
        <line x1={drag.from.x} y1={drag.from.y} x2={drag.to.x} y2={drag.to.y}
          style={{ stroke: 'var(--arrow)', strokeWidth: 2, strokeDasharray: '6 5' }} />
      )}

      {domain.map((v) => {
        const p = dPos.get(label(v));
        const isPending = pending !== null && same(pending, v);
        const hot = isPending || (selected !== undefined && selected !== null && same(selected, v));
        return (
          <g key={`d-${label(v)}`} className="node" role="button" aria-label={`Anggota domain ${label(v)}`}
            onPointerDown={(e) => startDrag(e, v)}>
            <Node v={v} p={p} fill="var(--set-domain)" stroke={hot ? 'var(--text)' : 'none'} strokeWidth={3} textFill="#fff" />
          </g>
        );
      })}

      {codomain.map((v) => {
        const p = cPos.get(label(v));
        const r = inRange(v);
        return (
          <g key={`c-${label(v)}`} className="node" role="button"
            aria-label={`Anggota kodomain ${label(v)}${r ? ', termasuk range' : ', bukan range'}`}
            onPointerUp={() => tapCodomain(v)}>
            <Node v={v} p={p} textFill="var(--text)"
              fill={r ? 'var(--set-range-bg)' : 'var(--set-codomain-bg)'}
              stroke={r ? 'var(--set-range)' : 'var(--set-codomain)'} strokeWidth={r ? 4 : 2} />
          </g>
        );
      })}

      {editable && pending !== null && (
        <text x={W / 2} y={H - 8} textAnchor="middle" style={{ fill: 'var(--text-muted)', fontSize: 12 }}>
          Sekarang ketuk pasangannya di kanan
        </text>
      )}
    </svg>
  );
}
