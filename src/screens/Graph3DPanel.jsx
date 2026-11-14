import { useEffect, useState } from 'react';
import { useScene3D } from '../components/useScene3D.js';
import CartesianPlot from '../components/CartesianPlot.jsx';
import { logEvent } from '../telemetry/index.js';

const DATA = [
  { label: 'Titik f(x) = x + 2', points: [[0, 2], [1, 3], [2, 4], [3, 5]], segment: null },
  { label: 'Garis (−2, −1) → (3, 4)', points: [], segment: [-2, -1, 3, 4] },
];

/** Lab "Grafik Berlapis" (M5): miringkan bidang grafik untuk melihat bayangan ke sumbu. Default datar. */
export default function Graph3DPanel() {
  const [idx, setIdx] = useState(0);
  const [tilt, setTilt] = useState(0);
  const [shadow, setShadow] = useState(false);
  const D = DATA[idx];
  const { ref, api, status, show3D } = useScene3D(
    () => import('../three/layeredGraph.js'),
    (m, el, o) => m.createLayeredGraph(el, { points: D.points, segment: D.segment, ...o }),
    'layered_graph', [idx],
  );

  useEffect(() => { if (status === 'ready') { api.current?.setTilt(tilt); api.current?.setShadows(shadow); } }, [tilt, shadow, status, api]);

  return (
    <div className="card">
      <h2>Grafik Berlapis</h2>
      <p className="small muted" style={{ marginTop: 0 }}>
        Nyalakan bayangan: titik "jatuh" ke sumbu-X (<b style={{ color: 'var(--set-domain)' }}>domain</b>) dan sumbu-Y (<b style={{ color: 'var(--set-range)' }}>range</b>).
        Geser kemiringan untuk melihatnya dari samping.
      </p>
      <div className="seg">
        {DATA.map((d, i) => <button key={d.label} aria-pressed={i === idx} onClick={() => setIdx(i)}>{d.label}</button>)}
      </div>
      {show3D
        ? <div ref={ref} className="scene3d" aria-label="Ilustrasi 3D grafik Kartesius yang bisa dimiringkan">{status === 'loading' && <p className="muted small" style={{ padding: 12 }}>Menyiapkan 3D…</p>}</div>
        : <CartesianPlot points={D.points} segment={D.segment} proj={shadow ? 'both' : false} />}
      <label className="row" style={{ minHeight: 44 }}>
        <input type="checkbox" checked={shadow} onChange={(e) => { setShadow(e.target.checked); logEvent('scene3d_step', { scene: 'layered_graph', shadow: e.target.checked }); }} />
        <span>Tampilkan bayangan ke sumbu</span>
      </label>
      {show3D && (
        <label className="field">Kemiringan: {tilt}°
          <input type="range" min={0} max={35} step={1} value={tilt} aria-label="Kemiringan bidang grafik" onChange={(e) => setTilt(Number(e.target.value))} style={{ minHeight: 36, padding: 0 }} />
        </label>
      )}
      {show3D && tilt > 0 && <button className="btn" onClick={() => setTilt(0)}>Ratakan (2D)</button>}
    </div>
  );
}
