import { useMemo, useState, useRef, useEffect } from 'react';
import { evaluateSteps, checkStep, parseAnswer, fmt, asLinear } from '../core/math/index.js';
import { analyze, checkRangeSubset } from '../core/relation/index.js';
import { FEEDBACK, hintFor, shouldOfferHint } from '../core/hints/index.js';
import { logAttempt, logEvent } from '../telemetry/index.js';
import ArrowDiagram from './ArrowDiagram.jsx';

/**
 * Substitusi Bertahap (F3): satu anggota domain, satu langkah per layar.
 * Siswa mengisi hasil kali, lalu hasil tambah/kurang. Tempo dikendalikan siswa.
 */
export default function SubstitutionStepper({ expr, formulaText, domain, codomain, onClose, onDone, itemId }) {
  const evals = useMemo(() => evaluateSteps(expr, domain), [expr, domain]);
  const lin = useMemo(() => asLinear(expr), [expr]);
  // Langkah yang perlu diisi siswa
  const tasks = useMemo(() => evals.flatMap((ev, i) =>
    ev.steps.map((s, j) => ({ ev, i, j, step: s })).filter((t) => t.step.kind === 'multiply' || t.step.kind === 'add' || (!lin && t.step.kind === 'result'))), [evals, lin]);

  const [k, setK] = useState(0);
  const [value, setValue] = useState('');
  const [fb, setFb] = useState(null);
  const [wrong, setWrong] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [doneX, setDoneX] = useState(0); // banyak anggota domain yang selesai
  const [check, setCheck] = useState(null);
  const started = useRef(Date.now());
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, [k]);

  const finished = k >= tasks.length;
  const cur = tasks[k];
  const pairsDone = evals.slice(0, doneX).map((e) => [e.x, e.y]);
  const codomainShown = codomain ?? [...new Set(evals.map((e) => e.y))];
  const info = analyze(domain, codomainShown, pairsDone);

  // Mode tertanam (di dalam soal modul): beri tahu induk saat semua langkah selesai.
  useEffect(() => {
    if (finished && onDone) onDone(evals);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  function submit(e) {
    e?.preventDefault();
    if (!cur) return;
    const ans = parseAnswer(value);
    const res = checkStep(cur.step, ans);
    logAttempt({ itemId: (itemId ?? `lab:${formulaText}`), stepIndex: k, answer: value, correct: res.correct, errorType: res.errorType, hintLevel, skillTag: cur.step.skillTag ?? '', durationMs: Date.now() - started.current });
    if (res.correct) {
      setFb({ ok: true, text: cur.step.kind === 'multiply' ? `Benar! ${cur.step.display} = ${fmt(cur.step.expected)}` : `Benar! Jadi f(${fmt(cur.ev.x)}) = ${fmt(cur.ev.y)}` });
    } else {
      setWrong((w) => w + 1);
      setFb({ ok: false, text: FEEDBACK[res.errorType] ?? 'Coba lagi, ya.' });
    }
  }

  function next() {
    const lastOfX = !tasks[k + 1] || tasks[k + 1].i !== cur.i;
    if (lastOfX) setDoneX(cur.i + 1);
    setK(k + 1); setValue(''); setFb(null); setWrong(0); setHintLevel(0);
    started.current = Date.now();
  }

  function askHint() {
    const lvl = Math.min(3, hintLevel + 1);
    setHintLevel(lvl);
    logEvent('hint_shown', { itemId: (itemId ?? `lab:${formulaText}`), level: lvl, autoOffered: false });
  }

  if (finished) {
    if (onDone) return null;
    const range = [...new Set(evals.map((e) => e.y))].sort((a, b) => a - b);
    const subset = checkRangeSubset(range, codomainShown);
    return (
      <div className="card">
        <h2>Selesai! 🎯</h2>
        <p>Semua anggota domain sudah masuk ke mesin <span className="math">f(x) = {formulaText}</span>.</p>
        <ArrowDiagram domain={domain} codomain={codomainShown} pairs={evals.map((e) => [e.x, e.y])} range={range} />
        <p className="math">Pasangan berurutan: {'{'}{evals.map((e) => `(${fmt(e.x)}, ${fmt(e.y)})`).join(', ')}{'}'}</p>
        <div className="sheet">
          <b>Cek kewajaran:</b> apakah semua angka range ada di dalam kodomain?
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={() => setCheck(subset.ok ? 'ok' : 'retry')}>Ya, ada semua</button>
            <button className="btn" onClick={() => setCheck(!subset.ok ? 'ok' : 'retry')}>Tidak, ada yang di luar</button>
          </div>
          {check && (
            <div className={`feedback ${check}`}>
              {check === 'ok'
                ? (subset.ok ? 'Tepat! Range selalu bagian dari kodomain.' : `Tepat! ${subset.outside.map(fmt).join(', ')} tidak ada di kodomain. Kodomainnya perlu diperbaiki.`)
                : 'Coba lihat lagi: cocokkan setiap angka range dengan daftar kodomain.'}
            </div>
          )}
        </div>
        <div className="row" style={{ marginTop: 12 }}><button className="btn primary" onClick={onClose}>Kembali</button></div>
      </div>
    );
  }

  const prevValue = cur.j > 0 ? cur.ev.steps.slice(0, cur.j).reverse().find((s) => s.expected != null)?.expected : undefined;
  const offer = shouldOfferHint(wrong) && hintLevel === 0;

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="math"><b>f(x) = {formulaText}</b></span>
        <span className="small muted">Anggota {cur.i + 1} dari {evals.length}</span>
      </div>
      <div className="progress" aria-hidden="true"><div style={{ width: `${(k / tasks.length) * 100}%` }} /></div>

      <p style={{ marginBottom: 0 }}>Masukkan <b className="math" style={{ color: 'var(--set-domain)' }}>x = {fmt(cur.ev.x)}</b> ke rumus:</p>
      {lin && <p className="math muted" style={{ margin: '2px 0' }}>f({fmt(cur.ev.x)}) = {cur.ev.steps[0].display}</p>}

      <form className="step-box math" onSubmit={fb?.ok ? (e) => { e.preventDefault(); next(); } : submit}>
        <span>{cur.step.kind === 'result' ? `f(${fmt(cur.ev.x)})` : cur.step.display} = </span>
        <input ref={inputRef} inputMode="decimal" aria-label="Jawabanmu" value={value} disabled={fb?.ok}
          onChange={(e) => { setValue(e.target.value); if (fb && !fb.ok) setFb(null); }} />
        <div className="small muted" style={{ fontFamily: 'inherit' }}>Tanda minus: ketik "-"</div>
      </form>

      {fb && <div className={`feedback ${fb.ok ? 'ok' : 'retry'}`} role="status">{fb.ok ? '✓ ' : ''}{fb.text}</div>}
      {offer && !fb?.ok && <div className="feedback retry">Sepertinya agak sulit. Mau pakai bantuan? 👇</div>}

      <div className="row">
        {!fb?.ok && <button className="btn" type="button" onClick={askHint} disabled={hintLevel >= 3}>💡 {hintLevel === 0 ? 'Butuh bantuan?' : `Bantuan lagi (${hintLevel}/3)`}</button>}
        <span className="grow" />
        {fb?.ok
          ? <button className="btn primary" onClick={next}>Lanjut →</button>
          : <button className="btn primary" onClick={submit}>Cek</button>}
      </div>

      {hintLevel > 0 && !fb?.ok && (
        <div className="sheet" role="note">
          <b>Bantuan {hintLevel}:</b> {hintFor(cur.step, hintLevel, { a: lin?.a, x: cur.ev.x, prevValue })}
        </div>
      )}

      <div className="sheet">
        <div className="small muted">Diagram terisi sedikit demi sedikit:</div>
        <ArrowDiagram domain={domain} codomain={codomainShown} pairs={pairsDone} range={info.range} selected={cur.ev.x} />
      </div>
      {onClose && <div className="row"><button className="btn" onClick={onClose}>Keluar</button></div>}
    </div>
  );
}
