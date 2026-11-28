import { useMemo, useRef, useState } from 'react';
import { parse, evaluate, asLinear, linearToString, fmt, parseAnswer } from '../core/math/index.js';
import { analyze, diagnoseRangeAnswer, comparePairs, sortValues } from '../core/relation/index.js';
import { FEEDBACK, shouldOfferHint } from '../core/hints/index.js';
import { logAttempt, logEvent } from '../telemetry/index.js';
import ArrowDiagram from './ArrowDiagram.jsx';
import CartesianPlot from './CartesianPlot.jsx';
import SubstitutionStepper from './SubstitutionStepper.jsx';
import RichText from './RichText.jsx';
import AskTutor from './AskTutor.jsx';

const sameSet = (a, b) => a.length === b.length && a.every((v) => b.includes(v));

/**
 * Pemutar satu butir soal dari bank soal (api.md §4.1).
 * ask: range, domain, choice, draw (gambar panah), is_function, value (isian angka).
 * representation: arrow, pairs, table, formula, story, graph_discrete, graph_continuous, number.
 */
export default function ItemPlayer({ item, onComplete }) {
  const g = item.given;
  // Rumus dipakai untuk menghitung pasangan pada SEMUA representasi (mis. soal cerita), bukan hanya 'formula'.
  const expr = useMemo(() => (g.formula ? parse(g.formula) : null), [g.formula]);
  const pairs = useMemo(() => g.pairs ?? (expr && g.domain ? g.domain.map((x) => [x, evaluate(expr, x)]) : []), [g, expr]);
  const codomain = g.codomain ?? sortValues([...new Set(pairs.map(([, y]) => y))]);
  const info = analyze(g.domain ?? [], codomain, pairs);

  const needsCalc = item.representation === 'formula';
  const [phase, setPhase] = useState(needsCalc ? 'calc' : 'answer');
  const [selected, setSelected] = useState([]);
  const [choice, setChoice] = useState(null);
  const [drawn, setDrawn] = useState([]);
  const [value, setValue] = useState('');
  const [fb, setFb] = useState(null);
  const [wrong, setWrong] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [short, setShort] = useState(false);
  const [explain, setExplain] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [asking, setAsking] = useState(false);
  const t0 = useRef(Date.now());

  const chips = item.ask === 'domain' ? sortValues([...new Set([...(g.domain ?? []), ...codomain])]) : codomain;
  const toggle = (v) => { setSelected((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v])); setFb(null); };
  const toggleArrow = (x, y) => {
    setDrawn((ps) => (ps.some(([a, b]) => a === x && b === y) ? ps.filter(([a, b]) => !(a === x && b === y)) : [...ps, [x, y]]));
    setFb(null);
  };
  const isFnOptions = ['Ya, fungsi', 'Bukan fungsi'];

  function answerPayload() {
    if (item.ask === 'choice' || item.ask === 'is_function') return choice;
    if (item.ask === 'draw') return drawn;
    if (item.ask === 'value') return value;
    return selected;
  }

  function check() {
    let correct = false;
    let errorType = null;
    if (item.ask === 'range') {
      const d = diagnoseRangeAnswer(selected, info);
      correct = d.type === 'correct';
      errorType = correct ? null : d.type;
    } else if (item.ask === 'domain') {
      correct = sameSet(selected, item.answer);
      if (!correct) errorType = selected.length && selected.every((v) => info.range.includes(v) && !item.answer.includes(v)) ? 'swapped_pair' : selected.some((v) => !item.answer.includes(v)) ? 'extra' : 'missing';
    } else if (item.ask === 'choice') {
      correct = choice === item.answer;
      errorType = correct ? null : 'wrong_choice';
    } else if (item.ask === 'is_function') {
      correct = (choice === 0) === item.answer;
      errorType = correct ? null : 'is_function_wrong';
    } else if (item.ask === 'draw') {
      const d = comparePairs(drawn, item.answer);
      correct = d.type === 'correct';
      errorType = correct ? null : d.type;
    } else if (item.ask === 'value') {
      const v = parseAnswer(value);
      correct = v !== null && Math.abs(v - item.answer) < 1e-9;
      errorType = correct ? null : v === null ? 'empty' : item.answer !== 0 && Math.abs(v + item.answer) < 1e-9 ? 'sign' : 'wrong_choice';
    }
    logAttempt({ itemId: item.id, module: item.module, stepIndex: 'final', answer: JSON.stringify(answerPayload()), correct, errorType, hintLevel, durationMs: Date.now() - t0.current });
    if (correct) setFb({ ok: true, text: 'Benar! 🎯' });
    else {
      setWrong((w) => w + 1);
      setFb({ ok: false, text: errorType === 'wrong_choice' && item.ask === 'value' ? 'Belum tepat. Hitung lagi pelan-pelan, ya.' : (FEEDBACK[errorType] ?? FEEDBACK.wrong_choice) });
    }
  }

  function askHint() {
    const lvl = Math.min(3, hintLevel + 1);
    setHintLevel(lvl);
    logEvent('hint_shown', { itemId: item.id, level: lvl, autoOffered: false });
  }

  function finish() {
    if (explain.trim()) logEvent('explain', { itemId: item.id, text: explain.trim().slice(0, 300) });
    logEvent('item_submit', { itemId: item.id, correct: !revealed, wrongAttempts: wrong, hintLevel, durationMs: Date.now() - t0.current });
    onComplete({ itemId: item.id, correct: !revealed, firstTry: !revealed && wrong === 0, wrong, hintLevel });
  }

  const done = fb?.ok || revealed;
  const showRange = done && item.ask !== 'choice' ? info.range : [];
  const pretty = expr && asLinear(expr) ? linearToString(asLinear(expr)) : g.formula;
  const canCheck = {
    choice: choice !== null, is_function: choice !== null, draw: drawn.length > 0, value: value.trim() !== '',
  }[item.ask] ?? selected.length > 0;

  const revealText = () => {
    if (item.ask === 'choice') return g.options[item.answer];
    if (item.ask === 'is_function') return item.answer ? 'fungsi' : 'bukan fungsi';
    if (item.ask === 'value') return fmt(item.answer);
    if (item.ask === 'draw') return item.answer.map(([x, y]) => `${typeof x === 'number' ? fmt(x) : x} → ${typeof y === 'number' ? fmt(y) : y}`).join(', ');
    return `{${sortValues(item.answer).map(fmt).join(', ')}}`;
  };

  const isStory = item.representation === 'story';

  return (
    <div>
      <div className="card">
        {isStory && item.promptShort && (
          <div className="seg" style={{ marginBottom: 6 }}>
            <button aria-pressed={!short} onClick={() => setShort(false)}>Soal lengkap</button>
            <button aria-pressed={short} onClick={() => { setShort(true); logEvent('story_short', { itemId: item.id }); }}>Ringkas</button>
          </div>
        )}
        <p style={{ marginTop: 0, fontSize: item.representation === 'number' ? '1.4rem' : undefined }} className={item.representation === 'number' ? 'math' : undefined}>
          <RichText text={short && item.promptShort ? item.promptShort : item.prompt} markable={isStory && !short} itemId={item.id} />
        </p>
        {isStory && !short && /\d/.test(item.prompt) && <p className="small muted" style={{ marginTop: -6 }}>Tip: ketuk angka penting untuk menandainya.</p>}

        {item.representation === 'arrow' && item.ask !== 'draw' && (
          <ArrowDiagram domain={g.domain} codomain={codomain} pairs={pairs} range={showRange} />
        )}
        {item.representation === 'pairs' && pairs.length > 0 && (
          <p className="math" style={{ fontSize: '1.1rem' }}>{'{'}{pairs.map(([x, y]) => `(${typeof x === 'number' ? fmt(x) : x}, ${typeof y === 'number' ? fmt(y) : y})`).join(', ')}{'}'}</p>
        )}
        {item.representation === 'table' && (
          <table className="linked math" style={{ maxWidth: 260 }}>
            <thead><tr><th>x</th><th>f(x)</th></tr></thead>
            <tbody>{pairs.map(([x, y], i) => <tr key={i}><td>{fmt(x)}</td><td>{fmt(y)}</td></tr>)}</tbody>
          </table>
        )}
        {item.representation === 'graph_discrete' && <CartesianPlot points={pairs} proj={done ? 'both' : false} />}
        {item.representation === 'graph_continuous' && <CartesianPlot segment={g.segment} proj={done ? 'both' : false} />}
        {needsCalc && phase === 'answer' && (
          <>
            <p className="small muted" style={{ marginBottom: 0 }}>Hasil hitunganmu:</p>
            <ArrowDiagram domain={g.domain} codomain={codomain} pairs={pairs} range={showRange} />
          </>
        )}
      </div>

      {phase === 'calc' && (
        <SubstitutionStepper expr={expr} formulaText={pretty} domain={g.domain} codomain={codomain} itemId={item.id}
          onDone={() => setPhase('answer')} />
      )}

      {phase === 'answer' && (
        <div className="card">
          {item.ask === 'range' && <b>Ketuk semua anggota <span style={{ color: 'var(--set-range)' }}>range</span>:</b>}
          {item.ask === 'domain' && <b>Ketuk semua anggota <span style={{ color: 'var(--set-domain)' }}>domain</span>:</b>}
          {(item.ask === 'range' || item.ask === 'domain') && (
            <div className="chips" role="group" style={{ marginTop: 8 }}>
              {chips.map((v) => (
                <button key={String(v)} className={`chip math ${item.ask === 'domain' ? 'pick-domain' : ''}`} aria-pressed={selected.includes(v)}
                  disabled={done} onClick={() => toggle(v)}>{fmt(v)}</button>
              ))}
            </div>
          )}

          {item.ask === 'draw' && (
            <>
              <b>Gambar panahnya:</b> <span className="small muted">seret dari kiri ke kanan, atau ketuk kiri lalu ketuk kanan.</span>
              <ArrowDiagram domain={g.domain} codomain={codomain} pairs={done && revealed ? item.answer : drawn} range={done ? analyze(g.domain, codomain, item.answer).range : []}
                editable={!done} onToggle={toggleArrow} />
              {!done && drawn.length > 0 && <button className="btn" onClick={() => { setDrawn([]); setFb(null); }}>Hapus semua panah</button>}
            </>
          )}

          {item.ask === 'value' && (
            <form className="step-box math" onSubmit={(e) => { e.preventDefault(); if (!done && canCheck) check(); }}>
              <span>Jawaban = </span>
              <input inputMode="decimal" aria-label="Jawabanmu" value={value} disabled={done} onChange={(e) => { setValue(e.target.value); setFb(null); }} />
              <div className="small muted" style={{ fontFamily: 'inherit' }}>Tanda minus: ketik "-"</div>
            </form>
          )}

          {(item.ask === 'choice' || item.ask === 'is_function') && (
            <div role="radiogroup">
              {(item.ask === 'choice' ? g.options : isFnOptions).map((o, i) => (
                <button key={o} role="radio" className="option" aria-checked={choice === i} disabled={done}
                  onClick={() => { setChoice(i); setFb(null); }}><RichText text={o} /></button>
              ))}
            </div>
          )}

          {fb && <div className={`feedback ${fb.ok ? 'ok' : 'retry'}`} role="status">{fb.text}</div>}
          {revealed && <div className="feedback retry" role="status">Jawabannya: {revealText()}. Tidak apa-apa, pelajari lalu lanjut.</div>}
          {!done && shouldOfferHint(wrong) && hintLevel === 0 && <div className="feedback retry">Sepertinya agak sulit. Mau pakai bantuan? 👇</div>}
          {!done && hintLevel > 0 && <div className="sheet"><b>Bantuan {hintLevel}:</b> <RichText text={item.hints[hintLevel - 1]} /></div>}

          {done && item.explainPrompt && (
            <label className="field" style={{ marginTop: 10 }}>💬 Jelaskan ke teman (boleh dilewati): {item.explainPrompt}
              <input value={explain} onChange={(e) => setExplain(e.target.value)} placeholder="Tulis dengan kata-katamu sendiri" />
            </label>
          )}

          <div className="row" style={{ marginTop: 10 }}>
            {!done && <button className="btn" onClick={askHint} disabled={hintLevel >= 3}>💡 {hintLevel === 0 ? 'Butuh bantuan?' : `Bantuan lagi (${hintLevel}/3)`}</button>}
            {!done && <button className="btn" onClick={() => setAsking(true)}>🤖 Tanya</button>}
            {!done && hintLevel >= 3 && wrong >= 4 && <button className="btn" onClick={() => { setRevealed(true); logEvent('answer_revealed', { itemId: item.id }); }}>Tampilkan jawaban</button>}
            <span className="grow" />
            {done
              ? <button className="btn primary" onClick={finish}>Lanjut →</button>
              : <button className="btn primary" onClick={check} disabled={!canCheck}>Cek</button>}
          </div>
        </div>
      )}
      {asking && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Tanya Kak Jembatan" onClick={(e) => { if (e.target === e.currentTarget) setAsking(false); }}>
          <div className="modal-sheet"><AskTutor item={{ id: item.id, prompt: item.prompt }} onClose={() => setAsking(false)} /></div>
        </div>
      )}
    </div>
  );
}
