/**
 * Scene 3D "Adegan Konteks: Loket Ekspedisi" (D6, M6).
 * Paket (domain: berat) ditimbang satu per satu; ongkosnya muncul dan papan tarif yang cocok menyala hijau.
 * Tarif di papan yang tidak pernah muncul tetap kuning → bukan range.
 */
import { createStage, makeLabel, setColors, fmtNum } from './common.js';

export function createDelivery(container, { weights, prices, rule, reduceMotion = false, quality = 'high' }) {
  const st = createStage(container, { quality, reduceMotion, camPos: [0, 3.2, 11.5], target: [0, 0.6, 0] });
  const { THREE, scene, flat, track } = st;
  const C = setColors();

  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(14, 8)), flat('#CBD5E1'));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.6;
  scene.add(floor);
  const counter = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 1.1, 1.2)), flat('#94A3B8'));
  counter.position.set(-0.3, -0.05, 0);
  scene.add(counter);
  const scale = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 20)), flat('#475569'));
  scale.position.set(-0.3, 0.56, 0);
  scene.add(scale);
  const sign = makeLabel('Timbangan', { color: '#FFFFFF', bg: '#334155', size: 44, height: 0.38 });
  sign.position.set(-0.3, 0.05, 0.62); scene.add(sign);

  // Paket (domain, biru) di rak kiri
  const parcels = weights.map((w, i) => {
    const s = 0.28 + 0.1 * w;
    const g = new THREE.Group();
    g.add(new THREE.Mesh(track(new THREE.BoxGeometry(s, s, s)), flat(C.domain)));
    const lab = makeLabel(`${fmtNum(w)} kg`, { color: C.text, size: 48, height: 0.36 }); lab.position.set(0, s / 2 + 0.3, 0);
    g.add(lab);
    g.position.set(-4.1, -0.6 + s / 2, 1.2 - i * 0.95);
    scene.add(g);
    return { w, g, s, used: false };
  });
  const tD = makeLabel('Berat paket (domain)', { color: C.domain, size: 40, height: 0.34 }); tD.position.set(-4.1, 1.0, -2.1); scene.add(tD);

  // Papan tarif (kodomain) di kanan
  const board = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 3.4, 0.12)), flat('#F1F5F9'));
  board.position.set(3.4, 1.1, -0.6);
  scene.add(board);
  const tB = makeLabel('Papan tarif (kodomain)', { color: C.codomainText, size: 40, height: 0.34 }); tB.position.set(3.4, 3.1, -0.5); scene.add(tB);
  const tags = prices.map((p, i) => {
    const mat = flat(C.codomain);
    const tag = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.42, 0.08)), mat);
    const y = 2.45 - i * (2.8 / Math.max(prices.length - 1, 1));
    tag.position.set(3.4, y, -0.5);
    const lab = makeLabel(`Rp${fmtNum(p)}`, { color: C.text, size: 44, height: 0.32 }); lab.position.set(3.4, y, -0.4);
    scene.add(tag, lab);
    return { p, mat };
  });

  let priceLabel = null;
  let busy = false;

  async function next() {
    if (busy) return null;
    const item = parcels.find((x) => !x.used);
    if (!item) return null;
    busy = true;
    item.used = true;
    const from = item.g.position.clone();
    const to = new THREE.Vector3(-0.3, 0.62 + item.s / 2, 0);
    await st.animate((t) => item.g.position.lerpVectors(from, to, t).setY(from.y + (to.y - from.y) * t + Math.sin(Math.PI * t) * 0.8), 800);
    const price = rule(item.w);
    if (priceLabel) { scene.remove(priceLabel); priceLabel.material.map.dispose(); priceLabel.material.dispose(); }
    priceLabel = makeLabel(`Rp${fmtNum(price)}`, { color: '#FFFFFF', bg: C.range, size: 52, height: 0.48 });
    priceLabel.position.set(-0.3, 2.3, 0.3);
    scene.add(priceLabel);
    const tag = tags.find((t) => t.p === price);
    if (tag) tag.mat.color.set(C.range);
    st.render();
    // pindahkan paket ke tumpukan "terkirim"
    const done = parcels.filter((x) => x.used).length - 1;
    const from2 = item.g.position.clone();
    const to2 = new THREE.Vector3(1.4, -0.6 + item.s / 2, 1.5 - done * 0.7);
    await st.animate((t) => item.g.position.lerpVectors(from2, to2, t), 500);
    busy = false;
    return { x: item.w, y: price, inCodomain: Boolean(tag), remaining: parcels.filter((x) => !x.used).length };
  }

  st.render();
  return { next, dispose: st.dispose };
}
