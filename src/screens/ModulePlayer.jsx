import { useEffect, useMemo, useState } from 'react';
import { moduleContent, itemsById } from '../content/index.js';
import { analyze } from '../core/relation/index.js';
import { logEvent, saveProgress, getProgress } from '../telemetry/index.js';
import ArrowDiagram from '../components/ArrowDiagram.jsx';
import CartesianPlot from '../components/CartesianPlot.jsx';
import RichText from '../components/RichText.jsx';
import ItemPlayer from '../components/ItemPlayer.jsx';
import LoadRating from '../components/LoadRating.jsx';

function Visual({ v }) {
  if (!v) return null;
  if (v.type === 'arrow') {
    const info = analyze(v.domain, v.codomain, v.pairs);
    return <ArrowDiagram domain={v.domain} codomain={v.codomain} pairs={v.pairs} range={v.showRange ? info.range : []} />;
  }
  if (v.type === 'cartesian') return <CartesianPlot points={v.points ?? []} segment={v.segment ?? null} proj={v.proj ?? false} />;
  return null;
}

/** Susun modul menjadi urutan layar: pengantar → contoh → coba → refleksi → variasi → ringkasan → skala beban. */
function buildScreens(mod) {
  const s = [];
  (mod.intro ?? []).forEach((x, i) => s.push({ kind: 'intro', section: 'Pengantar', ...x, key: `intro${i}` }));
  (mod.examples ?? []).forEach((ex, e) => ex.steps.forEach((st, i) =>
    s.push({ kind: 'example', section: 'Contoh terbimbing', title: ex.title, ...st, step: i + 1, steps: ex.steps.length, key: `ex${e}-${i}` })));
  (mod.practice ?? []).forEach((id) => s.push({ kind: 'item', section: mod.practiceLabel ?? 'Coba sendiri', id, key: id }));
  if (mod.reflect) s.push({ kind: 'reflect', section: 'Cek & jelaskan', key: 'reflect' });
  (mod.variation ?? []).forEach((id) => s.push({ kind: 'item', section: 'Variasi konteks', id, key: id }));
  if (mod.summary) s.push({ kind: 'summary', section: 'Ringkasan', key: 'summary' });
  if (mod.loadRating !== false) s.push({ kind: 'load', section: 'Ringkasan', key: 'load' });
  s.push({ kind: 'done', section: 'Selesai', key: 'done' });
  return s;
}

function Reflect({ reflect, onNext }) {
  const [pick, setPick] = useState(null);
  const ex = reflect.explain;
  const right = pick === ex.correct;
  return (
    <div className="card">
      <p style={{ marginTop: 0 }}>✅ <RichText text={reflect.check} /></p>
      <div className="sheet">
        <b>💬 Jelaskan ke teman:</b> <RichText text={ex.prompt} />
        <div role="radiogroup" style={{ marginTop: 8 }}>
          {ex.options.map((o, i) => (
            <button key={o} role="radio" className="option" aria-checked={pick === i}
              onClick={() => { setPick(i); logEvent('explain_choice', { prompt: ex.prompt, choice: i, correct: i === ex.correct }); }}>
              <RichText text={o} />
            </button>
          ))}
        </div>
        {pick !== null && <div className={`feedback ${right ? 'ok' : 'retry'}`}>{right ? ex.feedback : 'Hmm, coba pikirkan lagi. Ingat contoh tadi, lalu pilih ulang.'}</div>}
      </div>
      <div className="row" style={{ marginTop: 10 }}><span className="grow" /><button className="btn primary" disabled={!right} onClick={onNext}>Lanjut →</button></div>
    </div>
  );
}

export default function ModulePlayer({ moduleId, onExit }) {
  const mod = moduleContent[moduleId];
  const screens = useMemo(() => buildScreens(mod), [mod]);
  const [idx, setIdx] = useState(0);
  const [ready, setReady] = useState(false);
  const [results, setResults] = useState({});

  useEffect(() => {
    getProgress(moduleId).then((p) => {
      if (p && !p.done && p.index > 0 && p.index < screens.length) { setIdx(p.index); setResults(p.results ?? {}); }
      setReady(true);
    });
    logEvent('session_start', { module: moduleId });
  }, [moduleId, screens.length]);

  useEffect(() => {
    if (ready) saveProgress(moduleId, { index: idx, done: screens[idx].kind === 'done' });
    document.querySelector('.app-main')?.scrollTo(0, 0);
  }, [idx, ready, moduleId, screens]);

  if (!ready) return null;
  const cur = screens[idx];
  const next = () => setIdx((i) => Math.min(i + 1, screens.length - 1));
  const canBack = idx > 0 && (cur.kind === 'intro' || cur.kind === 'example');

  return (
    <div>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
        <button className="btn" onClick={() => { logEvent('session_end', { module: moduleId, index: idx }); onExit(); }} aria-label="Tutup modul">✕</button>
        <span className="small muted">{mod.id} · {cur.section}</span>
      </div>
      <div className="progress" aria-label={`Kemajuan ${idx + 1} dari ${screens.length}`} style={{ marginBottom: 12 }}>
        <div style={{ width: `${((idx + 1) / screens.length) * 100}%` }} />
      </div>

      {cur.kind === 'intro' && (
        <div className="card"><p style={{ marginTop: 0, fontSize: '1.05rem' }}><RichText text={cur.text} /></p><Visual v={cur.visual} /></div>
      )}
      {cur.kind === 'example' && (
        <div className="card">
          <h2>{cur.title}</h2>
          <p className="small muted" style={{ margin: 0 }}>Langkah {cur.step} dari {cur.steps}</p>
          <p style={{ fontSize: '1.05rem' }}><RichText text={cur.text} /></p>
          <Visual v={cur.visual} />
        </div>
      )}
      {cur.kind === 'item' && (
        <ItemPlayer key={cur.id} item={itemsById.get(cur.id)} onComplete={(r) => {
          const nextResults = { ...results, [r.itemId]: r.firstTry };
          setResults(nextResults);
          saveProgress(moduleId, { results: nextResults });
          next();
        }} />
      )}
      {cur.kind === 'reflect' && <Reflect reflect={mod.reflect} onNext={next} />}
      {cur.kind === 'summary' && (
        <div className="card">
          <h2>Ringkasan {mod.title}</h2>
          <ul>{mod.summary.map((s) => <li key={s} style={{ marginBottom: 6 }}><RichText text={s} /></li>)}</ul>
        </div>
      )}
      {cur.kind === 'load' && <LoadRating module={moduleId} onDone={next} />}
      {cur.kind === 'done' && (
        <div className="card" style={{ textAlign: 'center' }}>
          <h2>{mod.doneTitle ?? `Modul ${mod.id} selesai 🎉`}</h2>
          <p className="muted">{mod.doneText ?? 'Kerja bagus! Kamu bisa mengulang modul ini kapan saja.'}</p>
          <button className="btn primary" onClick={onExit}>Kembali ke daftar modul</button>
        </div>
      )}

      {(cur.kind === 'intro' || cur.kind === 'example' || cur.kind === 'summary') && (
        <div className="row">
          {canBack && <button className="btn" onClick={() => setIdx(idx - 1)}>← Kembali</button>}
          <span className="grow" />
          <button className="btn primary" onClick={next}>Lanjut →</button>
        </div>
      )}
    </div>
  );
}
