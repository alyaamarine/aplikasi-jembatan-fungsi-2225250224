import { useEffect, useRef, useState } from 'react';
import { PROBLEMS, FASE, INDIKATOR, getProblem } from '../tutor/problems.js';
import { askTutor } from '../tutor/client.js';
import { localOpening, localAfterAnswer, localHint, localNext } from '../tutor/fallback.js';
import { useSettings } from '../store/settings.js';
import { logEvent } from '../telemetry/index.js';
import AskTutor from '../components/AskTutor.jsx';

const SIGNALS = [
  ['paham', '👍 Paham'],
  ['bingung', '😵 Bingung'],
  ['terlalu_banyak', '📚 Terlalu banyak'],
];

/** Pemberitahuan sekali sebelum memakai Tutor AI (privacy.md §AI). */
function Notice({ onOk }) {
  return (
    <div className="card" style={{ borderColor: 'var(--accent)' }}>
      <h2>🤖 Tentang Tutor AI</h2>
      <ul className="small" style={{ paddingLeft: 18, margin: '6px 0' }}>
        <li>Kak Jembatan menjawab pertanyaanmu tentang <b>materi Relasi dan Fungsi</b> dan membimbing soal <b>langkah demi langkah</b>. Ia tidak langsung memberi jawaban soal.</li>
        <li>Pesanmu dikirim lewat internet ke layanan AI gratis (Google Gemini atau Pollinations.ai). <b>Jangan menulis nama, nomor HP, atau data pribadi.</b></li>
        <li>Kode siswa tidak ikut dikirim. Tanpa internet, Tutor tetap bisa dipakai dengan jawaban dasar dan mode terpandu.</li>
      </ul>
      <div className="row"><span className="grow" /><button className="btn primary" onClick={onOk}>Saya mengerti</button></div>
    </div>
  );
}

function Stepper({ total, step, fase }) {
  return (
    <div className="tutor-stepper" aria-label={`Langkah ${step} dari ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i + 1 < step ? 'done' : i + 1 === step ? 'now' : ''} />
      ))}
      <span className="small muted" style={{ marginLeft: 6 }}>{FASE[fase] ?? ''}</span>
    </div>
  );
}

function Chat({ source, onExit }) {
  const problem = source.problemId ? getProblem(source.problemId) : null;
  const total = problem ? problem.langkah.length : 5;
  const [msgs, setMsgs] = useState([]); // {role, text}
  const [meta, setMeta] = useState({ langkah: 1, fase: 1, fungsi_kognitif: '', alat: '', status: 'bertanya' });
  const [help, setHelp] = useState(0);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const [showSoal, setShowSoal] = useState(true);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' }); }, [msgs, busy]);

  const apply = (r, history) => {
    setMsgs([...history, { role: 'tutor', text: r.pesan }]);
    if (r.langkah !== meta.langkah) setHelp(0);
    setMeta(r);
    logEvent('tutor_turn', { problem: source.problemId || 'custom', step: r.langkah, status: r.status, help, offline: !!r.offline });
  };

  const send = async (history, { helpLevel = help, signal } = {}) => {
    setBusy(true);
    try {
      const r = await askTutor({ problemId: source.problemId, customProblem: source.custom, messages: history, step: meta.langkah, helpLevel, signal });
      setOffline(false);
      apply(r, history);
    } catch (e) {
      if (!problem) {
        setMsgs([...history, { role: 'tutor', text: `Maaf, Tutor AI belum bisa dihubungi (${e.message}). Soal buatan sendiri butuh internet. Coba lagi nanti, atau pilih soal latihan yang tersedia.` }]);
      } else {
        setOffline(true);
        const last = history.at(-1);
        const r = history.length === 0 ? localOpening(problem)
          : helpLevel > help ? localHint(problem, meta.langkah, helpLevel)
          : last?.role === 'user' ? localAfterAnswer(problem, meta.langkah)
          : localHint(problem, meta.langkah, Math.max(1, helpLevel));
        apply({ ...r, offline: true }, history);
      }
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { send([]); /* pesan pembuka */ }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    send([...msgs, { role: 'user', text }]);
  };

  const askHint = () => {
    const lv = Math.min(3, help + 1);
    setHelp(lv);
    if (offline && problem) { apply({ ...localHint(problem, meta.langkah, lv), offline: true }, msgs); return; }
    send([...msgs, { role: 'user', text: `💡 Saya butuh petunjuk (tingkat ${lv}).` }], { helpLevel: lv });
  };

  const sendSignal = (sig, label) => send([...msgs, { role: 'user', text: label.replace(/^\S+\s/, '') }], { signal: sig });

  const next = () => { setHelp(0); apply({ ...localNext(problem, meta.langkah), offline: true }, msgs); };

  return (
    <div>
      <div className="row" style={{ marginBottom: 8 }}>
        <button className="btn" onClick={onExit}>← Pilih soal</button>
        <span className="grow" />
        <span className="small muted">{offline ? '📴 Mode terpandu (tanpa internet)' : '🤖 Tutor AI'}</span>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0 }}>{problem ? problem.judul : 'Soal buatanmu'}</h2>
          <button className="btn" style={{ minHeight: 36 }} onClick={() => setShowSoal((v) => !v)}>{showSoal ? 'Sembunyikan' : 'Lihat soal'}</button>
        </div>
        {showSoal && <p style={{ whiteSpace: 'pre-line', margin: '8px 0 0' }}>{problem ? problem.soal : source.custom}</p>}
      </div>

      <Stepper total={total} step={meta.langkah} fase={meta.fase} />
      {(meta.fungsi_kognitif || meta.alat) && (
        <div className="row small" style={{ margin: '6px 0 10px' }}>
          {meta.fungsi_kognitif && <span className="tag">🧠 {meta.fungsi_kognitif}</span>}
          {meta.alat && <span className="tag">🛠️ {meta.alat}</span>}
        </div>
      )}

      <div className="tutor-log" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`bubble ${m.role === 'user' ? 'me' : 'bot'}`}>
            {m.role === 'tutor' && <b className="small">Kak Jembatan</b>}
            <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>
          </div>
        ))}
        {busy && <div className="bubble bot small muted">Kak Jembatan sedang berpikir…</div>}
        <div ref={endRef} />
      </div>

      {meta.status !== 'selesai' && (
        <>
          <div className="row" style={{ margin: '10px 0 6px' }}>
            <button className="btn" onClick={askHint} disabled={busy || help >= 3}>💡 Beri petunjuk {help > 0 ? `(${help}/3)` : ''}</button>
            {offline && problem && <button className="btn" onClick={next} disabled={busy}>Lanjut →</button>}
          </div>
          {!offline && (
            <div className="row small" style={{ marginBottom: 6 }}>
              <span className="muted">Rasanya:</span>
              {SIGNALS.map(([k, label]) => (
                <button key={k} className="btn" style={{ minHeight: 36, padding: '0 10px' }} disabled={busy} onClick={() => sendSignal(k, label)}>{label}</button>
              ))}
            </div>
          )}
          <form className="row tutor-input" onSubmit={submit}>
            <textarea
              aria-label="Tulis jawaban atau pertanyaanmu"
              rows={2}
              maxLength={800}
              value={input}
              placeholder="Tulis jawaban dan alasanmu…"
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="btn primary" type="submit" disabled={busy || !input.trim()}>Kirim</button>
          </form>
        </>
      )}
      {meta.status === 'selesai' && (
        <div className="card" style={{ marginTop: 10 }}>
          <b>🎉 Soal selesai!</b> <span className="small">Catat fungsi kognitif yang kamu pakai di jurnal RMT-mu.</span>
          <div className="row" style={{ marginTop: 8 }}><span className="grow" /><button className="btn primary" onClick={onExit}>Soal lain</button></div>
        </div>
      )}
    </div>
  );
}

/** Tab Tutor: chatbot pembimbing Mathematical Literacy berbasis RMT + Cognitive Load Theory. */
export default function TutorScreen() {
  const { tutorNoticeSeen, set } = useSettings();
  const [source, setSource] = useState(null);
  const [custom, setCustom] = useState('');
  const [asking, setAsking] = useState(false);

  if (!tutorNoticeSeen) return <Notice onOk={() => set({ tutorNoticeSeen: true })} />;
  if (asking) return (
    <div>
      <div className="row" style={{ marginBottom: 8 }}><button className="btn" onClick={() => setAsking(false)}>← Kembali</button></div>
      <AskTutor />
    </div>
  );
  if (source) return <Chat key={source.problemId || source.custom} source={source} onExit={() => setSource(null)} />;

  return (
    <div>
      <div className="card" style={{ borderColor: 'var(--accent)' }}>
        <h2>💬 Tanya Kak Jembatan</h2>
        <p className="small muted" style={{ marginTop: 0 }}>Belum paham? Tanyakan apa saja tentang relasi, fungsi, domain, kodomain, range, rumus, grafik, atau notasi.</p>
        <div className="row"><span className="grow" /><button className="btn primary" onClick={() => setAsking(true)}>Mulai bertanya →</button></div>
      </div>
      <h2 className="small muted" style={{ margin: "14px 0 6px" }}>LATIHAN SOAL BERSAMA TUTOR</h2>
      <p className="small muted" style={{ marginTop: 0 }}>
        Kak Jembatan membimbingmu berpikir dalam 3 fase RMT: memahami masalah → memakai alat matematika → membuktikan &amp; merefleksi.
      </p>
      {PROBLEMS.map((p) => (
        <div key={p.id} className="card">
          <div className="small muted">{INDIKATOR[p.indikator]}</div>
          <h2 style={{ margin: '2px 0 8px' }}>{p.judul}</h2>
          <div className="row"><span className="grow" /><button className="btn primary" onClick={() => setSource({ problemId: p.id })}>Mulai →</button></div>
        </div>
      ))}
      <div className="card">
        <h2>✍️ Soal sendiri</h2>
        <p className="small muted" style={{ marginTop: 0 }}>Tempel soal relasi &amp; fungsi dari buku atau guru (butuh internet).</p>
        <textarea aria-label="Soal sendiri" rows={3} maxLength={1500} value={custom} onChange={(e) => setCustom(e.target.value)} style={{ width: '100%' }} />
        <div className="row"><span className="grow" /><button className="btn primary" disabled={custom.trim().length < 15} onClick={() => setSource({ custom: custom.trim() })}>Bimbing aku →</button></div>
      </div>
    </div>
  );
}
