import { useState } from 'react';
import { logEvent } from '../telemetry/index.js';

const LABELS = { 1: 'Sangat-sangat ringan', 5: 'Sedang', 9: 'Sangat-sangat berat' };

/** Skala beban kognitif Paas (1 butir, 9 poin) di akhir modul (D12, content.md §9). */
export default function LoadRating({ module, onDone }) {
  const [value, setValue] = useState(null);
  return (
    <div className="card">
      <h2>Seberapa besar usaha pikiranmu untuk memahami modul tadi?</h2>
      <p className="small muted" style={{ marginTop: 0 }}>Tidak ada jawaban benar atau salah. Pilih yang paling sesuai.</p>
      <div className="scale" role="radiogroup" aria-label="Skala usaha pikiran 1 sampai 9">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button key={n} role="radio" aria-checked={value === n} aria-label={`${n}${LABELS[n] ? `, ${LABELS[n]}` : ''}`}
            className="scale-btn math" onClick={() => setValue(n)}>{n}</button>
        ))}
      </div>
      <div className="scale-labels small muted"><span>Sangat-sangat<br />ringan</span><span>Sedang</span><span>Sangat-sangat<br />berat</span></div>
      <div className="row" style={{ marginTop: 12 }}>
        <span className="grow" />
        <button className="btn primary" disabled={value === null}
          onClick={() => { logEvent('load_rating', { module, value }); onDone(value); }}>Simpan</button>
      </div>
    </div>
  );
}
