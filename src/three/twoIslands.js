/**
 * Scene 3D "Dua Pulau & Jembatan" (D6): pulau domain dan pulau kodomain, jembatan = panah.
 * Rumah di pulau kanan berubah kuning → hijau saat dihubungkan jembatan (= range).
 * Rumah kiri tanpa jembatan, atau dengan dua jembatan, menunjukkan relasi "bukan fungsi".
 */
import { createStage, makeLabel, setColors, fmtNum } from './common.js';

export function createTwoIslands(container, { domain, codomain, pairs, reduceMotion = false, quality = 'high' }) {
  const st = createStage(container, { quality, reduceMotion, camPos: [0, 4.8, 9.8], target: [0, 0, 0] });
  const { THREE, scene, flat, track } = st;
  const C = setColors();
  const world = new THREE.Group();
  scene.add(world);

  const water = new THREE.Mesh(track(new THREE.PlaneGeometry(14, 10)), flat('#7DD3FC'));
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.3;
  world.add(water);

  const islandGeo = track(new THREE.CylinderGeometry(1.6, 1.9, 0.5, 6));
  const left = new THREE.Mesh(islandGeo, flat('#E7D9B0'));
  left.scale.z = 1.6; left.position.set(-2.7, -0.1, 0);
  const right = new THREE.Mesh(islandGeo, flat('#E7D9B0'));
  right.scale.z = 1.6; right.position.set(2.7, -0.1, 0);
  world.add(left, right);

  const tA = makeLabel('Domain', { color: C.domain, size: 48 }); tA.position.set(-2.7, 2.2, -1.8); world.add(tA);
  const tB = makeLabel('Kodomain', { color: C.codomainText, size: 48 }); tB.position.set(2.7, 2.2, -1.8); world.add(tB);

  const zOf = (i, k) => (k === 1 ? 0 : -1.8 + (i * 3.6) / (k - 1));
  const bodyGeo = track(new THREE.BoxGeometry(0.5, 0.5, 0.5));
  const roofGeo = track(new THREE.ConeGeometry(0.42, 0.4, 4));

  function house(color, x, z, text) {
    const g = new THREE.Group();
    const mat = flat(color);
    const body = new THREE.Mesh(bodyGeo, mat); body.position.y = 0.4;
    const roof = new THREE.Mesh(roofGeo, flat('#64748B')); roof.position.y = 0.85; roof.rotation.y = Math.PI / 4;
    const lab = makeLabel(fmtNum(text), { color: C.text, size: 56, height: 0.42 }); lab.position.set(0, 1.35, 0);
    g.add(body, roof, lab);
    g.position.set(x, 0.15, z);
    world.add(g);
    return { g, mat };
  }

  const L = new Map(domain.map((v, i) => [String(v), house(C.domain, -2.7, zOf(i, domain.length), v)]));
  const R = new Map(codomain.map((v, i) => [String(v), house(C.codomain, 2.7, zOf(i, codomain.length), v)]));

  const bridgeMat = flat('#8B5E34');
  let built = 0;

  async function next() {
    if (built >= pairs.length) return null;
    const [x, y] = pairs[built++];
    const a = L.get(String(x)).g.position, b = R.get(String(y)).g.position;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(a.x + 0.35, 0.5, a.z), new THREE.Vector3(0, 1.4, (a.z + b.z) / 2), new THREE.Vector3(b.x - 0.35, 0.5, b.z));
    const geo = track(new THREE.TubeGeometry(curve, 32, 0.07, 6, false));
    const total = geo.index.count;
    geo.setDrawRange(0, 0);
    world.add(new THREE.Mesh(geo, bridgeMat));
    await st.animate((t) => geo.setDrawRange(0, Math.floor((total * t) / 6) * 6), 700);
    R.get(String(y)).mat.color.set(C.range);
    st.render();
    return { x, y, remaining: pairs.length - built };
  }

  st.enableDragRotate(world, 0.6);
  st.render();
  return { next, dispose: st.dispose };
}
