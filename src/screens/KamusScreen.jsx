import { useState } from 'react';
import glossary from '../../content/notation/glossary.json';
import { toCasual } from '../core/notation/index.js';
import { logEvent } from '../telemetry/index.js';

const EXAMPLES = ['{x | −2 ≤ x ≤ 3, x ∈ Z}', '{x | x < 5, x ∈ R}', '{x | 0 ≤ x ≤ 3, x ∈ bilangan cacah}', '{x | 1 < x < 5, x ∈ N}'];

/** Kamus Notasi (F4): penerjemah + daftar simbol. */
export default function KamusScreen() {
  const [src, setSrc] = useState(EXAMPLES[0]);
  const out = toCasual(src, glossary);
  return (
    <div>
      <div className="card">
        <h2>Penerjemah Notasi</h2>
        <label className="field">Tulis atau pilih notasi
          <input className="math" value={src} onChange={(e) => setSrc(e.target.value)} onBlur={() => logEvent('notation_translate', { src })} />
        </label>
        <div className="seg">
          {EXAMPLES.map((e) => <button key={e} className="math" aria-pressed={e === src} onClick={() => setSrc(e)}>{e}</button>)}
        </div>
        <div className="pop" aria-live="polite"><b>💬 Bahasa santai:</b> {out.sentence}</div>
        <p className="small muted">Ketik ≤ sebagai &lt;= dan ≥ sebagai &gt;= kalau tidak ada di keyboard.</p>
      </div>
      <div className="card">
        <h2>Daftar Simbol</h2>
        <table className="linked plain">
          <thead><tr><th>Simbol</th><th>Istilah</th><th>Bahasa santai</th></tr></thead>
          <tbody>
            {Object.entries(glossary).map(([k, g]) => (
              <tr key={k}><td className="math">{g.symbol}</td><td className="small">{g.formal}</td><td className="small" style={{ textAlign: 'left' }}>{g.casual}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="small muted">Terjemahan masih menunggu validasi ahli materi.</p>
      </div>
    </div>
  );
}
