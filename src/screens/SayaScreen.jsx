import { useState } from 'react';
import modules from '../../content/modules.json';
import { useSettings, hashPin, detectTier } from '../store/settings.js';
import { exportCsv, clearAll } from '../telemetry/index.js';

const VERSION = '0.3.2';

function TeacherMode() {
  const s = useSettings();
  const [pin, setPin] = useState('');
  const [ok, setOk] = useState(false);
  const [msg, setMsg] = useState('');
  const hasPin = Boolean(s.teacherPinHash);

  const unlock = (e) => {
    e.preventDefault();
    if (!/^\d{4,6}$/.test(pin)) { setMsg('PIN harus 4â€“6 angka.'); return; }
    if (!hasPin) { s.set({ teacherPinHash: hashPin(pin) }); setOk(true); setMsg('PIN guru dibuat. Mode Kelas aktif.'); }
    else if (hashPin(pin) === s.teacherPinHash) { setOk(true); setMsg(''); }
    else setMsg('PIN salah.');
    setPin('');
  };

  if (!ok) {
    return (
      <form onSubmit={unlock}>
        <label className="field">{hasPin ? 'Masukkan PIN guru' : 'Buat PIN guru (4â€“6 angka)'}
          <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} />
        </label>
        <button className="btn primary">{hasPin ? 'Masuk' : 'Buat PIN'}</button>
        {msg && <p className="err">{msg}</p>}
      </form>
    );
  }

  const toggle = (id) => s.set({ unlockedModules: s.unlockedModules.includes(id) ? s.unlockedModules.filter((m) => m !== id) : [...s.unlockedModules, id] });
  const doExport = async (t) => { const r = await exportCsv(t); setMsg(s.consent ? `${r.count} baris diekspor (${r.name}).` : 'Siswa belum disetujui ikut penelitian, data tidak diekspor.'); };

  return (
    <div>
      {msg && <p className="status-ok">{msg}</p>}
      <b>Buka modul untuk pertemuan ini</b>
      {modules.map((m) => (
        <label key={m.id} className="row" style={{ minHeight: 44 }}>
          <input type="checkbox" checked={s.unlockedModules.includes(m.id)} onChange={() => toggle(m.id)} />
          <span>P{m.meeting} Â· {m.id} {m.title}</span>
        </label>
      ))}
      <label className="row" style={{ minHeight: 44, marginTop: 8 }}>
        <input type="checkbox" checked={s.consent} onChange={(e) => s.set({ consent: e.target.checked })} />
        <span>Orang tua sudah menyetujui siswa ini ikut penelitian</span>
      </label>
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={() => doExport('attempts')}>Ekspor jawaban (CSV)</button>
        <button className="btn" onClick={() => doExport('events')}>Ekspor aktivitas (CSV)</button>
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={async () => { if (confirm('Hapus semua data belajar di HP ini?')) { await clearAll(); setMsg('Data dihapus.'); } }}>Hapus data siswa ini</button>
        <button className="btn" onClick={() => { s.set({ teacherPinHash: '', unlockedModules: [] }); setOk(false); }}>Matikan Mode Kelas</button>
      </div>
    </div>
  );
}

export default function SayaScreen() {
  const s = useSettings();
  const tier = detectTier();
  return (
    <div>
      <div className="card">
        <h2>Kode Siswa</h2>
        <label className="field">Kode dari guru (bukan nama)
          <input className="math" value={s.studentCode} placeholder="mis. S-8G-014"
            onChange={(e) => s.set({ studentCode: e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16) })} />
        </label>
      </div>

      <div className="card">
        <h2>Pengaturan</h2>
        <label className="field">Ukuran huruf
          <select value={s.fontScale} onChange={(e) => s.set({ fontScale: Number(e.target.value) })}>
            <option value={0.9}>Kecil</option><option value={1}>Normal</option><option value={1.15}>Besar</option><option value={1.3}>Sangat besar</option>
          </select>
        </label>
        <label className="field">Tema
          <select value={s.theme} onChange={(e) => s.set({ theme: e.target.value })}>
            <option value="system">Ikuti HP</option><option value="light">Terang</option><option value="dark">Gelap</option>
          </select>
        </label>
        <label className="field">Ilustrasi 3D
          <select value={s.enable3D === null ? 'auto' : String(s.enable3D)} onChange={(e) => s.set({ enable3D: e.target.value === 'auto' ? null : e.target.value === 'true' })}>
            <option value="auto">Otomatis (HP ini: {tier === 'low' ? 'mati' : 'nyala'})</option><option value="true">Nyala</option><option value="false">Mati (2D saja)</option>
          </select>
        </label>
        <label className="row" style={{ minHeight: 44 }}>
          <input type="checkbox" checked={s.reduceMotion} onChange={(e) => s.set({ reduceMotion: e.target.checked })} />
          <span>Kurangi gerak (tanpa animasi)</span>
        </label>
      </div>

      <div className="card">
        <h2>Mode Guru</h2>
        <TeacherMode />
      </div>
      <p className="small muted" style={{ textAlign: 'center' }}>Jembatan Fungsi v{VERSION} Â· data tersimpan di HP ini saja</p>
    </div>
  );
}
