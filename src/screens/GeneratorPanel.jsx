import { useMemo, useState } from 'react';
import { parse, evaluateSteps, asLinear, linearToString, fmt, ParseError } from '../core/math/index.js';
import { analyze } from '../core/relation/index.js';
import { enumerate } from '../core/notation/index.js';
import ArrowDiagram from '../components/ArrowDiagram.jsx';
import RelationSummary from '../components/RelationSummary.jsx';
import NotationText from '../components/NotationText.jsx';
import SubstitutionStepper from '../components/SubstitutionStepper.jsx';
import { logEvent } from '../telemetry/index.js';

function readSet(text, what) {
  const t = text.trim();
  if (!t) return { error: `${what} masih kosong.` };
  const list = enumerate(t.startsWith('{') ? t : `{${t}}`) ?? enumerate(t);
  if (!list) return { error: `${what} belum bisa dibaca. Tulis seperti "1, 2, 3" atau "{x | −2 ≤ x ≤ 2, x ∈ Z}".` };
  if (list.length === 0) return { error: `${what} tidak punya anggota.` };
  if (list.length > 8) return { error: `${what} paling banyak 8 anggota agar diagram tetap jelas.` };
  return { list: [...new Set(list)] };
}

/** Generator Diagram dari f(x) (F2): rumus → tabel, pasangan berurutan, dan diagram panah yang saling tertaut. */
export default function GeneratorPanel() {
  const [formula, setFormula] = useState('2x + 1');
  const [domainText, setDomainText] = useState('1, 2, 3, 4');
  const [codomainText, setCodomainText] = useState('1, 3, 5, 7, 9, 11');
  const [selected, setSelected] = useState(null);
  const [stepping, setStepping] = useState(false);

  const result = useMemo(() => {
    try {
      const expr = parse(formula);
      const d = readSet(domainText, 'Domain');
      if (d.error) return { error: d.error };
      const c = codomainText.trim() ? readSet(codomainText, 'Kodomain') : { list: null };
      if (c.error) return { error: c.error };
      const evals = evaluateSteps(expr, d.list);
      const ys = [...new Set(evals.map((e) => e.y))];
      const codomain = c.list ?? [...ys].sort((a, b) => a - b);
      const info = analyze(d.list, codomain, evals.map((e) => [e.x, e.y]));
      const outside = ys.filter((y) => !codomain.includes(y));
      const lin = asLinear(expr);
      return { expr, evals, domain: d.list, codomain, info, outside, pretty: lin ? linearToString(lin) : formula.replace(/^\s*f\s*\(\s*x\s*\)\s*=\s*/i, '') };
    } catch (e) {
      if (e instanceof ParseError) return { error: e.message };
      throw e;
    }
  }, [formula, domainText, codomainText]);

  if (stepping && !result.error) {
    return <SubstitutionStepper expr={result.expr} formulaText={result.pretty} domain={result.domain}
      codomain={result.outside.length ? null : result.codomain} onClose={() => setStepping(false)} />;
  }

  return (
    <div>
      <div className="card">
        <h2>Dari Rumus ke Diagram</h2>
        <label className="field">Rumus f(x)
          <input className="math" value={formula} onChange={(e) => setFormula(e.target.value)} placeholder="mis. −3x + 2" />
        </label>
        <label className="field">Domain (daerah asal)
          <input className="math" value={domainText} onChange={(e) => setDomainText(e.target.value)} placeholder="1, 2, 3  atau  {x | −2 ≤ x ≤ 2, x ∈ Z}" />
        </label>
        {domainText.includes('|') && <div className="small" style={{ marginTop: -6, marginBottom: 10 }}>Arti notasi: <NotationText>{domainText}</NotationText></div>}
        <label className="field">Kodomain (daerah kawan) — boleh dikosongkan
          <input className="math" value={codomainText} onChange={(e) => setCodomainText(e.target.value)} placeholder="1, 3, 5, 7, 9" />
        </label>
        {result.error && <p className="err" role="alert">{result.error}</p>}
        {!result.error && (
          <div className="row">
            <button className="btn primary" onClick={() => { setStepping(true); logEvent('stepper_open', { formula }); }}>▶ Hitung langkah demi langkah</button>
          </div>
        )}
      </div>

      {!result.error && (
        <div className="card two-col">
          <div>
            <ArrowDiagram domain={result.domain} codomain={result.codomain} pairs={result.evals.map((e) => [e.x, e.y])}
              range={result.info.range} selected={selected} onSelect={setSelected} />
          </div>
          <div>
            <table className="linked math" aria-label="Tabel fungsi">
              <thead><tr><th>x</th><th>f(x) = {result.pretty}</th><th>f(x)</th></tr></thead>
              <tbody>
                {result.evals.map((e) => (
                  <tr key={e.x} className={selected === e.x ? 'sel' : ''} onClick={() => setSelected(e.x)}>
                    <td>{fmt(e.x)}</td><td className="small">{e.steps[0].display}</td><td>{fmt(e.y)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="math small">
              Pasangan berurutan: {'{'}{result.evals.map((e) => (
                <span key={e.x} style={selected === e.x ? { background: 'var(--set-range-bg)', fontWeight: 700 } : undefined}>
                  ({fmt(e.x)}, {fmt(e.y)})
                </span>
              )).reduce((acc, el, i) => (i ? [...acc, ', ', el] : [el]), [])}{'}'}
            </p>
            <RelationSummary info={result.info} showFunction={false} />
            {result.outside.length > 0 && (
              <p className="err">Hasil {result.outside.map(fmt).join(', ')} tidak ada di kodomain. Kodomain harus memuat semua hasil fungsi.</p>
            )}
            <p className="small muted">Ketuk baris tabel atau bulatan biru untuk menyorot pasangan yang sama di semua tampilan.</p>
          </div>
        </div>
      )}
    </div>
  );
}
