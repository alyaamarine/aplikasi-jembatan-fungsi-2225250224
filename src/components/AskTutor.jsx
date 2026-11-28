import { useEffect, useRef, useState } from 'react';
import { askTutor } from '../tutor/client.js';
import { localAnswer, SARAN_PERTANYAAN } from '../tutor/materi.js';
import { logEvent } from '../telemetry/index.js';

const SARAN_LABEL = { Lab: 'menu Lab', Kamus: 'tab Kamus', W0: 'Pemanasan Bilangan Negatif' };

/**
 * Chatbot tanya-jawab "Kak Jembatan" — siswa bertanya bebas, tutor hanya membantu materi aplikasi.
 * @param {{ item?: {id:string, prompt:string}, onClose?: () => void }} props
 *   `item`: soal yang sedang dikerjakan (tutor membantu tanpa memberi jawaban akhir).
 */
export default function AskTutor({ item, onClose }) {
  const greet = item
    ? 'Hai! Bagian mana dari soal ini yang membuatmu bingung? Ceritakan apa yang sudah kamu coba, ya.'
    : 'Hai, aku Kak Jembatan! Tanyakan apa saja tentang relasi, fungsi, domain, kodomain, range, rumus, atau grafik.';
  const [msgs, setMsgs] = useState([{ role: 'tutor', text: greet }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' }); }, [msgs, busy]);

  const ask = async (text, signal) => {
    const q = text.trim();
    if (!q || busy) return;
    const history = [...msgs, { role: 'user', text: q }];
    setMsgs(history);
    setInput('');
    setBusy(true);
    let r;
    let isOffline = false;
    try {
      // Sapaan pembuka tidak dikirim; hanya percakapan sesungguhnya.
      r = await askTutor({ mode: 'tanya', itemId: item?.id, messages: history.slice(1), signal });
    } catch (e) {
      isOffline = true;
      r = localAnswer(q);
      if (e?.status === 429) r = { ...r, pesan: `⏳ Kak Jembatan (AI) sedang ramai, jadi ini jawaban dasar dulu. Coba kirim lagi sekitar 1 menit lagi.\n\n${r.pesan}` };
    }
    setOffline(isOffline);
    const saran = r.sesuai && r.saran ? `\n👉 Lihat juga: ${SARAN_LABEL[r.saran] ?? `modul ${r.saran}`}` : '';
    setMsgs([...history, { role: 'tutor', text: r.pesan + saran }]);
    logEvent('tutor_ask', { item: item?.id ?? null, sesuai: r.sesuai, offline: isOffline, guarded: !!r.guarded, signal: signal ?? null });
    setBusy(false);
  };

  const submit = (e) => { e.preventDefault(); ask(input); };

  return (
    <div className="ask-tutor">
      <div className="row" style={{ marginBottom: 8 }}>
        <b>🤖 Tanya Kak Jembatan</b>
        <span className="grow" />
        <span className="small muted">{offline ? '📴 Jawaban dasar (AI tidak terhubung)' : 'AI · hanya materi Relasi & Fungsi'}</span>
        {onClose && <button className="btn" style={{ minHeight: 36 }} onClick={onClose} aria-label="Tutup tanya-jawab">✕</button>}
      </div>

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

      {msgs.length === 1 && !item && (
        <div className="row small" style={{ margin: '10px 0 4px' }}>
          {SARAN_PERTANYAAN.map((s) => (
            <button key={s} className="btn" style={{ minHeight: 36, padding: '0 10px', fontWeight: 500 }} disabled={busy} onClick={() => ask(s)}>{s}</button>
          ))}
        </div>
      )}
      {msgs.length > 2 && (
        <div className="row small" style={{ margin: '10px 0 4px' }}>
          <span className="muted">Rasanya:</span>
          <button className="btn" style={{ minHeight: 36, padding: '0 10px' }} disabled={busy} onClick={() => ask('Aku masih bingung, bisa dijelaskan lebih sederhana?', 'bingung')}>😵 Masih bingung</button>
          <button className="btn" style={{ minHeight: 36, padding: '0 10px' }} disabled={busy} onClick={() => ask('Terlalu panjang, bisa lebih singkat?', 'terlalu_banyak')}>📚 Terlalu panjang</button>
          <button className="btn" style={{ minHeight: 36, padding: '0 10px' }} disabled={busy} onClick={() => ask('Oke, aku paham.', 'paham')}>👍 Paham</button>
        </div>
      )}

      <form className="row tutor-input" style={{ marginTop: 8 }} onSubmit={submit}>
        <textarea aria-label="Tulis pertanyaanmu" rows={2} maxLength={800} value={input}
          placeholder="Tulis pertanyaanmu…" onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input); } }} />
        <button className="btn primary" type="submit" disabled={busy || !input.trim()}>Kirim</button>
      </form>
      <p className="small muted" style={{ margin: '6px 0 0' }}>Jangan menulis nama, nomor HP, atau data pribadi.</p>
    </div>
  );
}
