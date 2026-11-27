import { useEffect, useRef, useState } from 'react';
import { useSettings, applySettingsToDocument } from './store/settings.js';
import { logEvent } from './telemetry/index.js';
import BelajarScreen from './screens/BelajarScreen.jsx';
import LabScreen from './screens/LabScreen.jsx';
import KamusScreen from './screens/KamusScreen.jsx';
import SayaScreen from './screens/SayaScreen.jsx';
import TutorScreen from './screens/TutorScreen.jsx';
import ModulePlayer from './screens/ModulePlayer.jsx';

const TABS = [
  ['belajar', 'Belajar', '📘'],
  ['tutor', 'Tutor', '🤖'],
  ['lab', 'Lab', '🧪'],
  ['kamus', 'Kamus', '💬'],
  ['saya', 'Saya', '👤'],
];
const SUB = {
  belajar: 'Domain, kodomain, dan range, pelan-pelan.',
  tutor: 'Kak Jembatan membimbingmu berpikir, langkah demi langkah.',
  lab: 'Coba sendiri: buat panah, ubah rumus, jalankan mesin.',
  kamus: 'Simbol matematika dalam bahasa sehari-hari.',
  saya: 'Kode siswa, pengaturan, dan Mode Guru.',
};

export default function App() {
  const settings = useSettings();
  // Tautan langsung, mis. #lab/generator atau #modul/M3 (berguna untuk demo & pengujian)
  const [initTab, initSub] = (window.location.hash.slice(1) || 'belajar').split('/');
  const [tab, setTab] = useState(TABS.some(([k]) => k === initTab) ? initTab : 'belajar');
  const [labTab, setLabTab] = useState(initTab === 'lab' && initSub ? initSub : 'canvas');
  const [activeModule, setActiveModule] = useState(initTab === 'modul' ? initSub : null);
  const moduleRef = useRef(activeModule);
  moduleRef.current = activeModule;

  useEffect(() => { applySettingsToDocument(settings); }, [settings]);
  useEffect(() => { logEvent('session_start'); }, []);

  // Tombol kembali Android: keluar modul → tab Belajar → kecilkan aplikasi.
  useEffect(() => {
    let remove;
    import('@capacitor/core').then(({ Capacitor }) => {
      if (!Capacitor.isNativePlatform()) return;
      import('@capacitor/app').then(({ App: CapApp }) => {
        CapApp.addListener('backButton', () => {
          if (moduleRef.current) { setActiveModule(null); return; }
          setTab((t) => { if (t === 'belajar') CapApp.minimizeApp(); return 'belajar'; });
        }).then((h) => { remove = () => h.remove(); });
      }).catch(() => {});
    });
    return () => remove?.();
  }, []);

  if (activeModule) {
    return (
      <div className="app">
        <main className="app-main" style={{ paddingTop: 14 }}>
          <ModulePlayer moduleId={activeModule} onExit={() => { setActiveModule(null); setTab('belajar'); }} />
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Jembatan Fungsi</h1>
        <p>{SUB[tab]}</p>
      </header>
      <main className="app-main">
        {tab === 'belajar' && <BelajarScreen goLab={(t) => { setLabTab(t); setTab('lab'); }} startModule={setActiveModule} />}
        {tab === 'tutor' && <TutorScreen />}
        {tab === 'lab' && <LabScreen tab={labTab} setTab={setLabTab} />}
        {tab === 'kamus' && <KamusScreen />}
        {tab === 'saya' && <SayaScreen />}
      </main>
      <nav className="tabbar" aria-label="Navigasi utama">
        {TABS.map(([k, label, ico]) => (
          <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}>
            <span className="ico" aria-hidden="true">{ico}</span>{label}
          </button>
        ))}
      </nav>
    </div>
  );
}
