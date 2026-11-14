import { useState } from 'react';
import { useScene3D } from '../components/useScene3D.js';
import ArrowDiagram from '../components/ArrowDiagram.jsx';
import RelationSummary from '../components/RelationSummary.jsx';
import { analyze } from '../core/relation/index.js';
import { logEvent } from '../telemetry/index.js';

const PRESETS = [
  { label: 'x → x + 1', domain: [1, 2, 3], codomain: [2, 3, 4, 5], pairs: [[1, 2], [2, 3], [3, 4]] },
  { label: 'Semua ke 5', domain: [1, 2, 3], codomain: [5, 6], pairs: [[1, 5], [2, 5], [3, 5]] },
  { label: 'Bukan fungsi', domain: [1, 2, 3], codomain: [2, 3, 4], pairs: [[1, 2], [1, 3], [2, 4]] },
];

/** Lab "Dua Pulau & Jembatan" (M1–M2): jembatan = panah; dibangun satu per satu oleh siswa. */
export default function IslandsPanel() {
  const [idx, setIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState(0);
  const [built, setBuilt] = useState([]);
  const P = PRESETS[idx];
  const { ref, api, status, show3D } = useScene3D(
    () => import('../three/twoIslands.js'),
    (m, el, o) => { setBuilt([]); return m.createTwoIslands(el, { ...P, ...o }); },
    'two_islands', [idx, run],
  );

  async function next() {
    if (busy) return;
    setBusy(true);
    try { await runNext(); } finally { setBusy(false); }
  }

  async function runNext() {
    if (show3D && api.current) {
      const r = await api.current.next();
      if (r) { setBuilt((b) => [...b, [r.x, r.y]]); logEvent('scene3d_step', { scene: 'two_islands', x: r.x }); }
    } else if (built.length < P.pairs.length) {
      setBuilt((b) => [...b, P.pairs[b.length]]);
    }
  }

  const info = analyze(P.domain, P.codomain, built);
  const done = built.length >= P.pairs.length;

  return (
    <div className="card">
      <h2>Dua Pulau & Jembatan</h2>
      <p className="small muted" style={{ marginTop: 0 }}>
        Pulau kiri = <b style={{ color: 'var(--set-domain)' }}>domain</b>, pulau kanan = <b style={{ color: 'var(--set-codomain)' }}>kodomain</b>, jembatan = panah.
        Fungsi: <b>setiap</b> rumah kiri punya <b>tepat satu</b> jembatan. Seret layar untuk memutar sedikit.
      </p>
      <div className="seg">
        {PRESETS.map((p, i) => <button key={p.label} aria-pressed={i === idx} onClick={() => { setIdx(i); setBuilt([]); }}>{p.label}</button>)}
      </div>
      {show3D
        ? <div ref={ref} className="scene3d" aria-label="Ilustrasi 3D dua pulau dengan jembatan">{status === 'loading' && <p className="muted small" style={{ padding: 12 }}>Menyiapkan 3D…</p>}</div>
        : <ArrowDiagram domain={P.domain} codomain={P.codomain} pairs={built} range={info.range} />}
      <div className="row" style={{ margin: '10px 0' }}>
        <button className="btn primary" onClick={next} disabled={done || status === 'loading' || busy}>{done ? 'Semua jembatan selesai' : 'Bangun jembatan berikutnya'}</button>
        {done && <button className="btn" onClick={() => { setBuilt([]); setRun((n) => n + 1); }}>Ulangi</button>}
      </div>
      <RelationSummary info={info} showFunction={done} />
    </div>
  );
}
