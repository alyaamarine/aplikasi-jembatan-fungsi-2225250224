import { useEffect, useRef, useState } from 'react';
import { useSettings, detectTier } from '../store/settings.js';
import { parse, evaluate, linearToString, asLinear, fmt } from '../core/math/index.js';
import { analyze } from '../core/relation/index.js';
import ArrowDiagram from '../components/ArrowDiagram.jsx';
import RelationSummary from '../components/RelationSummary.jsx';
import { logEvent } from '../telemetry/index.js';

const RULES = [
  { src: '2x + 1', domain: [1, 2, 3, 4], codomain: [1, 3, 5, 7, 9, 11] },
  { src: 'x + 3', domain: [0, 1, 2, 3], codomain: [2, 3, 4, 5, 6, 7] },
  { src: '-2x + 5', domain: [0, 1, 2, 3], codomain: [-3, -1, 0, 1, 3, 5] },
];

/** Lab "Mesin Fungsi 3D": masukkan anggota domain satu per satu; hasil keluar ke kodomain. */
export default function MachinePanel() {
  const { enable3D, reduceMotion } = useSettings();
  const tier = useRef(detectTier()).current;
  const use3D = enable3D ?? tier !== 'low';
  const [ruleIdx, setRuleIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState(0);
  const [outputs, setOutputs] = useState([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(use3D);
  const boxRef = useRef(null);
  const sceneRef = useRef(null);
  const R = RULES[ruleIdx];
  const expr = parse(R.src);
  const pretty = linearToString(asLinear(expr));

  useEffect(() => {
    setOutputs([]);
    if (!use3D) return undefined;
    let alive = true;
    setLoading(true);
    import('../three/functionMachine.js')
      .then(({ createFunctionMachine }) => {
        if (!alive || !boxRef.current) return;
        sceneRef.current = createFunctionMachine(boxRef.current, {
          domain: R.domain, codomain: R.codomain, rule: (x) => evaluate(expr, x), ruleText: pretty,
          reduceMotion: reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          quality: tier === 'high' ? 'high' : 'mid',
        });
        setLoading(false);
        logEvent('scene3d_open', { scene: 'function_machine' });
      })
      .catch((e) => { console.warn('3D gagal', e); if (alive) { setFailed(true); setLoading(false); } });
    return () => { alive = false; sceneRef.current?.dispose(); sceneRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ruleIdx, run, use3D]);

  async function feed() {
    if (busy) return;
    setBusy(true);
    try { await runFeed(); } finally { setBusy(false); }
  }

  async function runFeed() {
    if (use3D && sceneRef.current && !failed) {
      const r = await sceneRef.current.feed();
      if (r) { setOutputs((o) => [...o, [r.x, r.y]]); logEvent('scene3d_step', { scene: 'function_machine', x: r.x }); }
    } else {
      const next = R.domain.find((x) => !outputs.some(([a]) => a === x));
      if (next !== undefined) setOutputs((o) => [...o, [next, evaluate(expr, next)]]);
    }
  }

  const info = analyze(R.domain, R.codomain, outputs);
  const done = outputs.length >= R.domain.length;

  return (
    <div className="card">
      <h2>Mesin Fungsi</h2>
      <p className="small muted" style={{ marginTop: 0 }}>
        Rumus itu seperti mesin: masukkan angka <b style={{ color: 'var(--set-domain)' }}>domain</b>, keluarlah pasangannya.
        Angka kodomain yang tidak pernah keluar dari mesin tetap <b style={{ color: 'var(--set-codomain)' }}>kuning</b>, jadi bukan range.
      </p>
      <div className="seg">
        {RULES.map((r, i) => (
          <button key={r.src} aria-pressed={i === ruleIdx} className="math" onClick={() => setRuleIdx(i)}>
            f(x) = {linearToString(asLinear(parse(r.src)))}
          </button>
        ))}
      </div>

      {use3D && !failed
        ? <div ref={boxRef} className="scene3d" aria-label={`Ilustrasi 3D mesin fungsi f(x) = ${pretty}`}>{loading && <p className="muted small" style={{ padding: 12 }}>Menyiapkan 3D…</p>}</div>
        : <p className="small muted">{failed ? '3D tidak didukung di HP ini, jadi ditampilkan versi 2D.' : 'Mode 2D (3D dimatikan di Pengaturan).'}</p>}

      <div className="row" style={{ margin: '10px 0' }}>
        <button className="btn primary" onClick={feed} disabled={done || loading || busy}>
          {done ? 'Semua sudah masuk' : `Masukkan x = ${fmt(R.domain[outputs.length])}`}
        </button>
        {done && <button className="btn" onClick={() => setRun((n) => n + 1)}>Ulangi</button>}
      </div>

      {(!use3D || failed) && <ArrowDiagram domain={R.domain} codomain={R.codomain} pairs={outputs} range={info.range} />}
      <RelationSummary info={info} showFunction={false} />
    </div>
  );
}
