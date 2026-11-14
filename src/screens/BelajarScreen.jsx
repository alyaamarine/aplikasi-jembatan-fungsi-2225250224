import { useEffect, useState } from 'react';
import { modulesList, moduleContent } from '../content/index.js';
import { useSettings } from '../store/settings.js';
import { getAllProgress } from '../telemetry/index.js';
import { needsWarmup, needsNotationSupport } from '../core/adaptive/index.js';
import { Capacitor } from '@capacitor/core';

const APK_URL = 'https://github.com/alyaamarine/aplikasi-jembatan-fungsi-2225250224/releases/latest/download/JembatanFungsi-v0.3.3-rilis.apk';

/** Hanya tampil di versi web (browser): tautan unduh APK Android. */
function DownloadApkCard() {
  if (Capacitor.isNativePlatform()) return null;
  return (
    <div className="card" style={{ background: 'var(--chrome)' }}>
      <div className="row">
        <span className="grow"><b>📲 Pakai di HP Android?</b><br /><span className="small muted">Unduh aplikasinya agar bisa dipakai tanpa internet.</span></span>
        <a className="btn primary" href={APK_URL} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>Unduh APK</a>
      </div>
    </div>
  );
}

function ModuleCard({ mod, open, progress, onStart, goLab, badge }) {
  const hasContent = Boolean(moduleContent[mod.id]);
  const p = progress[mod.id];
  const label = p?.done ? 'Ulangi' : p?.index > 0 ? 'Lanjutkan →' : 'Mulai →';
  return (
    <div className={`card ${open ? '' : 'lock'}`}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0 }}>{mod.id} · {mod.title}</h2>
        <span>{!open ? <span aria-label="terkunci">🔒</span> : p?.done ? <span className="status-ok">✓ Selesai</span> : badge ?? ''}</span>
      </div>
      <p className="small muted" style={{ margin: '4px 0 8px' }}>{mod.goal}</p>
      {!open && <span className="small muted">Menunggu dibuka oleh guru.</span>}
      {open && hasContent && (
        <div className="row">
          {mod.lab && <button className="btn" onClick={() => goLab(mod.lab)}>Lab</button>}
          <span className="grow" />
          <button className="btn primary" onClick={() => onStart(mod.id)}>{label}</button>
        </div>
      )}
    </div>
  );
}

/** Peta modul dengan Mode Kelas (F16), Cek Kesiapan (F11), dan jalur pemanasan. */
export default function BelajarScreen({ goLab, startModule }) {
  const { unlockedModules, teacherPinHash, studentCode } = useSettings();
  const classMode = Boolean(teacherPinHash);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    getAllProgress().then((rows) => setProgress(Object.fromEntries(rows.map((r) => [r.module, r]))));
  }, [studentCode]);

  const d0 = progress.D0;
  const warm = needsWarmup(d0);
  const w0 = { id: 'W0', title: 'Pemanasan Bilangan Negatif', goal: 'Latihan tanda pada perkalian dan penjumlahan (±7 menit). Disarankan sebelum M4.' };

  return (
    <div>
      <DownloadApkCard />
      {!studentCode && (
        <div className="card" style={{ borderColor: 'var(--accent)' }}>
          <b>Halo! 👋</b> Isi <b>kode siswa</b> dari gurumu dulu di tab <b>Saya</b>.
        </div>
      )}

      {!d0?.done ? (
        <div className="card" style={{ borderColor: 'var(--accent)' }}>
          <h2>🧭 Cek Kesiapan</h2>
          <p className="small muted" style={{ marginTop: 0 }}>6 soal singkat, ±5 menit, tidak dinilai. Kerjakan sekali sebelum mulai belajar.</p>
          <div className="row"><span className="grow" /><button className="btn primary" onClick={() => startModule('D0')}>{d0?.index > 0 ? 'Lanjutkan →' : 'Mulai →'}</button></div>
        </div>
      ) : (
        <p className="small muted">🧭 Cek kesiapan selesai{warm ? ' · pemanasan bilangan negatif disarankan sebelum M4' : ''}.
          {needsNotationSupport(d0) && <> Tip: ketuk simbol bergaris bawah atau buka tab <b>Kamus</b> saat bertemu notasi himpunan.</>}</p>
      )}

      {[1, 2, 3].map((m) => (
        <section key={m}>
          <h2 className="small muted" style={{ margin: '14px 0 6px' }}>PERTEMUAN {m}</h2>
          {m === 2 && warm && (
            <ModuleCard mod={w0} open progress={progress} onStart={startModule} goLab={goLab}
              badge={<span className="small" style={{ color: 'var(--feedback-retry)', fontWeight: 600 }}>Disarankan</span>} />
          )}
          {modulesList.filter((x) => x.meeting === m).map((mod) => (
            <ModuleCard key={mod.id} mod={mod} open={!classMode || unlockedModules.includes(mod.id)} progress={progress} onStart={startModule} goLab={goLab} />
          ))}
        </section>
      ))}
    </div>
  );
}
