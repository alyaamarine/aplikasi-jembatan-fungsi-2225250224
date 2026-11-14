import { useState } from 'react';
import { useScene3D } from '../components/useScene3D.js';
import ArrowDiagram from '../components/ArrowDiagram.jsx';
import RelationSummary from '../components/RelationSummary.jsx';
import { analyze } from '../core/relation/index.js';
import { fmt } from '../core/math/format.js';
import { logEvent } from '../telemetry/index.js';

const WEIGHTS = [1, 2, 3, 4];
const PRICES = [8000, 10000, 11000, 14000, 17000, 20000];
const rule = (x) => 3000 * x + 5000;

/** Lab "Loket Ekspedisi" (M6): adegan konteks ongkos kirim f(x) = 3.000x + 5.000. */
export default function DeliveryPanel() {
  const [run, setRun] = useState(0);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState([]);
  const { ref, api, status, show3D } = useScene3D(
    () => import('../three/deliveryScene.js'),
    (m, el, o) => { setOut([]); return m.createDelivery(el, { weights: WEIGHTS, prices: PRICES, rule, ...o }); },
    'delivery', [run],
  );

  async function next() {
    if (busy) return;
    setBusy(true);
    try { await runNext(); } finally { setBusy(false); }
  }

  async function runNext() {
    if (show3D && api.current) {
      const r = await api.current.next();
      if (r) { setOut((b) => [...b, [r.x, r.y]]); logEvent('scene3d_step', { scene: 'delivery', x: r.x }); }
    } else if (out.length < WEIGHTS.length) {
      const x = WEIGHTS[out.length];
      setOut((b) => [...b, [x, rule(x)]]);
    }
  }

  const info = analyze(WEIGHTS, PRICES, out);
  const done = out.length >= WEIGHTS.length;
  const last = out[out.length - 1];

  return (
    <div className="card">
      <h2>Loket Ekspedisi</h2>
      <p className="small muted" style={{ marginTop: 0 }}>
        Ongkos kirim Rp8.000 untuk 1 kg pertama + Rp3.000 per kg berikutnya: <span className="math">f(x) = 3.000x + 5.000</span>.
        Timbang paket satu per satu. Tarif di papan yang tetap <b style={{ color: 'var(--set-codomain)' }}>kuning</b> bukan range.
      </p>
      {show3D
        ? <div ref={ref} className="scene3d" aria-label="Ilustrasi 3D loket ekspedisi">{status === 'loading' && <p className="muted small" style={{ padding: 12 }}>Menyiapkan 3D…</p>}</div>
        : <ArrowDiagram domain={WEIGHTS} codomain={PRICES} pairs={out} range={info.range} domainLabel="Berat (kg)" codomainLabel="Tarif (Rp)" />}
      {last && <p className="math" aria-live="polite">f({fmt(last[0])}) = 3.000 × {fmt(last[0])} + 5.000 = <b>{fmt(last[1])}</b></p>}
      <div className="row" style={{ margin: '10px 0' }}>
        <button className="btn primary" onClick={next} disabled={done || status === 'loading' || busy}>{done ? 'Semua paket ditimbang' : `Timbang paket ${WEIGHTS[out.length]} kg`}</button>
        {done && <button className="btn" onClick={() => { setOut([]); setRun((n) => n + 1); }}>Ulangi</button>}
      </div>
      <RelationSummary info={info} showFunction={false} />
    </div>
  );
}
