import { fmt } from '../core/math/format.js';
import { explainFunction, sortValues } from '../core/relation/index.js';

const show = (arr) => `{${sortValues(arr).map((v) => (typeof v === 'number' ? fmt(v) : v)).join(', ')}}`;

/** Ringkasan langsung di bawah diagram (DS01): domain, kodomain, range, fungsi atau bukan. */
export default function RelationSummary({ info, showFunction = true }) {
  return (
    <div className="sets" aria-live="polite">
      <div className="line"><span className="tag domain">● Domain</span><span className="math">{show(info.domain)}</span></div>
      <div className="line"><span className="tag codomain">○ Kodomain</span><span className="math">{show(info.codomain)}</span></div>
      <div className="line"><span className="tag range">◉ Range</span><span className="math">{show(info.range)}</span></div>
      <div className="small muted">Range = anggota kodomain yang <b>kena panah</b>.</div>
      {showFunction && info.range.length === 0 && info.domain.length > 0 && (
        <div className="muted">Belum ada panah. Yuk, buat panah pertamamu! 👆</div>
      )}
      {showFunction && info.range.length > 0 && (
        <div className={info.isFunction ? 'status-ok' : 'status-retry'}>
          {info.isFunction ? '✓ ' : '• '}{explainFunction(info)}
        </div>
      )}
    </div>
  );
}
