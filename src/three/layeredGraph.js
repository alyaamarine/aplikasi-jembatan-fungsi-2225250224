/**
 * Scene 3D "Grafik Kartesius Berlapis" (D6, hanya Lab).
 * Bidang grafik dapat dimiringkan 0°–35°; "bayangan" titik jatuh ke sumbu-X (biru = domain)
 * dan sumbu-Y (hijau = range). Default datar (sama seperti grafik 2D).
 */
import { createStage, makeLabel, setColors, fmtNum } from './common.js';

export function createLayeredGraph(container, { points = [], segment = null, reduceMotion = false, quality = 'high' }) {
  const st = createStage(container, { quality, reduceMotion, fov: 45, camPos: [0, 0, 11], target: [0, 0, 0] });
  const { THREE, scene, flat, track } = st;
  const C = setColors();

  const xs = [0, ...points.map((p) => p[0]), ...(segment ? [segment[0], segment[2]] : [])];
  const ys = [0, ...points.map((p) => p[1]), ...(segment ? [segment[1], segment[3]] : [])];
  const x0 = Math.floor(Math.min(...xs)) - 1, x1 = Math.ceil(Math.max(...xs)) + 1;
  const y0 = Math.floor(Math.min(...ys)) - 1, y1 = Math.ceil(Math.max(...ys)) + 1;
  const k = 7 / Math.max(x1 - x0, y1 - y0);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const P = (x, y, z = 0) => new THREE.Vector3((x - cx) * k, (y - cy) * k, z);

  const plane = new THREE.Group();
  scene.add(plane);

  // kisi
  const gridPts = [];
  for (let x = x0; x <= x1; x++) gridPts.push(P(x, y0), P(x, y1));
  for (let y = y0; y <= y1; y++) gridPts.push(P(x0, y), P(x1, y));
  const grid = new THREE.LineSegments(track(new THREE.BufferGeometry().setFromPoints(gridPts)), track(new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.5 })));
  plane.add(grid);

  const axis = (a, b, color) => {
    if (a.distanceTo(b) < 1e-6) return new THREE.Group(); // titik tepat di sumbu: tidak ada bayangan
    const m = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, a.distanceTo(b), 8)), flat(color));
    m.position.copy(a.clone().add(b).multiplyScalar(0.5));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  };
  plane.add(axis(P(x0, 0), P(x1, 0), C.domain), axis(P(0, y0), P(0, y1), C.range));
  const lx = makeLabel('X · domain', { color: C.domain, size: 40, height: 0.34 }); lx.position.copy(P(x1, 0, 0).add(new THREE.Vector3(-0.6, -0.45, 0))); plane.add(lx);
  const ly = makeLabel('Y · range', { color: C.range, size: 40, height: 0.34 }); ly.position.copy(P(0, y1, 0).add(new THREE.Vector3(0.8, -0.2, 0))); plane.add(ly);
  for (let x = x0 + 1; x < x1; x++) if (x !== 0) { const t = makeLabel(fmtNum(x), { color: C.text, size: 36, height: 0.26 }); t.position.copy(P(x, 0).add(new THREE.Vector3(0, -0.3, 0))); plane.add(t); }
  for (let y = y0 + 1; y < y1; y++) if (y !== 0) { const t = makeLabel(fmtNum(y), { color: C.text, size: 36, height: 0.26 }); t.position.copy(P(0, y).add(new THREE.Vector3(-0.35, 0, 0))); plane.add(t); }

  const shadows = new THREE.Group();
  plane.add(shadows);
  const ball = track(new THREE.SphereGeometry(0.16, 16, 12));
  const dark = flat('#0F172A');
  for (const [x, y] of points) {
    const m = new THREE.Mesh(ball, dark); m.position.copy(P(x, y, 0.15)); plane.add(m);
    shadows.add(axis(P(x, y, 0.05), P(x, 0, 0.05), C.domain), axis(P(x, y, 0.05), P(0, y, 0.05), C.range));
    const dx = new THREE.Mesh(ball, flat(C.domain)); dx.scale.setScalar(0.7); dx.position.copy(P(x, 0, 0.1)); shadows.add(dx);
    const dy = new THREE.Mesh(ball, flat(C.range)); dy.scale.setScalar(0.7); dy.position.copy(P(0, y, 0.1)); shadows.add(dy);
  }
  if (segment) {
    const [ax, ay, bx, by] = segment;
    plane.add(axis(P(ax, ay, 0.12), P(bx, by, 0.12), '#0F172A'));
    const band = (a, b, color) => { const m = axis(a, b, color); m.scale.set(3.5, 1, 3.5); return m; };
    shadows.add(band(P(Math.min(ax, bx), 0, 0.06), P(Math.max(ax, bx), 0, 0.06), C.domain));
    shadows.add(band(P(0, Math.min(ay, by), 0.06), P(0, Math.max(ay, by), 0.06), C.range));
  }
  shadows.visible = false;

  function setTilt(deg) {
    plane.rotation.x = -(deg * Math.PI) / 180;
    plane.rotation.y = (deg * Math.PI) / 180 / 2.5;
    st.render();
  }
  function setShadows(on) { shadows.visible = on; st.render(); }

  st.render();
  return { setTilt, setShadows, dispose: st.dispose };
}
