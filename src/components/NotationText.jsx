import { useState } from 'react';
import glossary from '../../content/notation/glossary.json';
import { toCasual } from '../core/notation/index.js';
import { logEvent } from '../telemetry/index.js';

/**
 * Notasi bergaris bawah titik. Ketuk → kartu "bahasa santai" muncul tepat di bawahnya (F4),
 * bukan pop-up layar penuh, agar soal tetap terlihat (prinsip P5).
 */
export default function NotationText({ children }) {
  const [open, setOpen] = useState(false);
  const src = String(children);
  const { sentence, parts } = toCasual(src, glossary);
  return (
    <span>
      <button type="button" className="notation math" aria-expanded={open}
        onClick={() => { setOpen((o) => !o); if (!open) logEvent('notation_open', { src }); }}>
        {src}
      </button>
      {open && (
        <div className="pop" role="note">
          <div><b>💬 Bahasa santai:</b> {sentence}</div>
          {parts.length > 0 && (
            <ul className="small">
              {parts.map((p) => <li key={p.key}><span className="math">{p.symbol}</span> = {p.casual}</li>)}
            </ul>
          )}
        </div>
      )}
    </span>
  );
}
