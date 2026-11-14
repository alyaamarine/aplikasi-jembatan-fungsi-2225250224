import CanvasPanel from './CanvasPanel.jsx';
import GeneratorPanel from './GeneratorPanel.jsx';
import MachinePanel from './MachinePanel.jsx';
import IslandsPanel from './IslandsPanel.jsx';
import DeliveryPanel from './DeliveryPanel.jsx';
import Graph3DPanel from './Graph3DPanel.jsx';

const TABS = [
  ['canvas', 'Kanvas Panah', CanvasPanel],
  ['islands', 'Dua Pulau 3D', IslandsPanel],
  ['machine', 'Mesin Fungsi 3D', MachinePanel],
  ['generator', 'Rumus → Diagram', GeneratorPanel],
  ['graph3d', 'Grafik Berlapis 3D', Graph3DPanel],
  ['delivery', 'Loket Ekspedisi 3D', DeliveryPanel],
];

export default function LabScreen({ tab, setTab }) {
  const Panel = (TABS.find(([k]) => k === tab) ?? TABS[0])[2];
  return (
    <div>
      <div className="seg" role="tablist">
        {TABS.map(([k, label]) => (
          <button key={k} role="tab" aria-pressed={tab === k} aria-selected={tab === k} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      <Panel />
    </div>
  );
}
