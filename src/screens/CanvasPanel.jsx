import { useState } from 'react';
import ArrowDiagram from '../components/ArrowDiagram.jsx';
import RelationSummary from '../components/RelationSummary.jsx';
import { analyze } from '../core/relation/index.js';
import { logEvent } from '../telemetry/index.js';

const PRESETS = {
  angka: { domain: [1, 2, 3, 4], codomain: [1, 3, 5, 7, 9, 11], label: 'Angka (coba buat x → 2x − 1)' },
  ekskul: { domain: ['Ani', 'Budi', 'Cici'], codomain: ['Pramuka', 'PMR', 'Futsal', 'Paduan Suara'], label: 'Siswa → ekskul' },
};

/** Kanvas Diagram Panah (F1): siswa membuat panah sendiri, ringkasan diperbarui langsung. */
export default function CanvasPanel() {
  const [presetKey, setPresetKey] = useState('angka');
  const preset = PRESETS[presetKey];
  const [pairs, setPairs] = useState([]);
  const info = analyze(preset.domain, preset.codomain, pairs);

  const toggle = (x, y) => {
    setPairs((ps) => {
      const exists = ps.some(([a, b]) => a === x && b === y);
      logEvent(exists ? 'arrow_delete' : 'arrow_create', { from: x, to: y });
      return exists ? ps.filter(([a, b]) => !(a === x && b === y)) : [...ps, [x, y]];
    });
  };

  return (
    <div>
      <div className="card">
        <h2>Kanvas Diagram Panah</h2>
        <p className="small muted" style={{ margin: 0 }}>
          Seret dari bulatan <b style={{ color: 'var(--set-domain)' }}>biru</b> ke bulatan kanan untuk membuat panah,
          atau ketuk kiri lalu ketuk kanan. Ketuk panah untuk menghapusnya.
        </p>
        <div className="seg" style={{ marginTop: 10 }}>
          {Object.entries(PRESETS).map(([k, p]) => (
            <button key={k} aria-pressed={k === presetKey} onClick={() => { setPresetKey(k); setPairs([]); }}>{p.label}</button>
          ))}
        </div>
        <ArrowDiagram domain={preset.domain} codomain={preset.codomain} pairs={pairs} range={info.range} editable onToggle={toggle} />
        <RelationSummary info={info} />
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn" onClick={() => setPairs([])}>Hapus semua panah</button>
        </div>
      </div>
    </div>
  );
}
