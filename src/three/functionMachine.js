/**
 * Scene 3D "Mesin Fungsi" (F13) — three.js.
 * Aturan design.md §7: statis secara default, bergerak hanya saat siswa menekan tombol,
 * render-on-demand (tanpa loop rAF permanen), warna mengikuti token himpunan, dispose saat dilepas.
 */
import * as THREE from 'three';

function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function makeLabel(text, { color = '#0F172A', bg = null, size = 64 } = {}) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  const w = Math.ceil(ctx.measureText(text).width) + 32;
  c.width = w; c.height = size + 28;
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  if (bg) { ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(0, 0, c.width, c.height, 18); ctx.fill(); }
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  const h = 0.5;
  sprite.scale.set((h * c.width) / c.height, h, 1);
  sprite.renderOrder = 10;
  return sprite;
}

const fmt = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * @param {HTMLElement} container
 * @param {{domain:number[], codomain:number[], rule:(x:number)=>number, ruleText:string, reduceMotion?:boolean, quality?:'high'|'mid'}} opts
 */
export function createFunctionMachine(container, opts) {
  const { domain, codomain, rule, ruleText, reduceMotion = false, quality = 'high' } = opts;
  const COL = {
    domain: cssVar('--set-domain', '#2563EB'),
    codomain: cssVar('--set-codomain-fill', '#FACC15'),
    range: cssVar('--set-range', '#16A34A'),
    surface: cssVar('--surface', '#F8FAFC'),
    text: cssVar('--text', '#0F172A'),
  };

  const renderer = new THREE.WebGLRenderer({ antialias: quality === 'high', alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 2 : 1.5));
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 1.2, 8.2);
  camera.lookAt(0, 0.3, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 6, 5);
  scene.add(sun);

  const disposables = [];
  const track = (o) => { disposables.push(o); return o; };
  const flat = (color) => track(new THREE.MeshLambertMaterial({ color, flatShading: true }));

  // Mesin
  const machine = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 1.8, 1.4)), flat('#64748B'));
  machine.position.set(0, 0.2, 0);
  scene.add(machine);
  const funnel = new THREE.Mesh(track(new THREE.ConeGeometry(0.7, 0.9, 6, 1, true)), flat('#94A3B8'));
  funnel.rotation.x = Math.PI;
  funnel.position.set(-0.5, 1.55, 0);
  scene.add(funnel);
  const chute = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.5, 0.9)), flat('#94A3B8'));
  chute.position.set(1.45, -0.4, 0);
  scene.add(chute);
  const ruleLabel = makeLabel(`f(x) = ${ruleText}`, { color: '#FFFFFF', bg: '#334155', size: 56 });
  ruleLabel.position.set(0, 0.2, 0.75);
  scene.add(ruleLabel);

  const ballGeo = track(new THREE.IcosahedronGeometry(0.32, 1));
  const ringGeo = track(new THREE.TorusGeometry(0.4, 0.06, 6, 20));

  const yOf = (i, k) => 2.0 - (i * 4.0) / Math.max(k - 1, 1) - (k === 1 ? 2.0 : 0);

  // Domain (kiri, biru)
  const inputs = domain.map((x, i) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(ballGeo, flat(COL.domain)));
    const lab = makeLabel(fmt(x), { color: COL.text }); lab.position.set(-0.7, 0, 0); g.add(lab);
    g.position.set(-3.0, yOf(i, domain.length), 0);
    scene.add(g);
    return { x, g, lab, used: false };
  });

  // Kodomain (kanan, kuning → hijau bila kena)
  const slots = codomain.map((y, i) => {
    const g = new THREE.Group();
    const mat = flat(COL.codomain);
    const ball = new THREE.Mesh(ballGeo, mat);
    g.add(ball);
    const ring = new THREE.Mesh(ringGeo, flat(COL.range));
    ring.visible = false;
    g.add(ring);
    const lab = makeLabel(fmt(y), { color: COL.text }); lab.position.set(0.72, 0, 0); g.add(lab);
    g.position.set(2.95, yOf(i, codomain.length), 0);
    scene.add(g);
    return { y, g, mat, ring };
  });

  const title1 = makeLabel('Domain', { color: COL.domain, size: 48 }); title1.position.set(-3.0, 2.85, 0); scene.add(title1);
  const title2 = makeLabel('Kodomain', { color: cssVar('--set-codomain', '#B45309'), size: 48 }); title2.position.set(2.95, 2.85, 0); scene.add(title2);

  function resize() {
    const w = container.clientWidth || 320;
    const h = container.clientHeight || 240;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  }
  function render() { renderer.render(scene, camera); }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  let busy = false;
  let raf = 0;

  function animatePath(obj, points, ms) {
    if (reduceMotion || ms === 0) { obj.position.copy(points[points.length - 1]); render(); return Promise.resolve(); }
    const curve = new THREE.CatmullRomCurve3(points);
    return new Promise((resolve) => {
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - t0) / ms);
        obj.position.copy(curve.getPoint(ease(t)));
        render();
        if (t < 1) raf = requestAnimationFrame(step); else resolve();
      };
      raf = requestAnimationFrame(step);
    });
  }

  /** Masukkan anggota domain berikutnya ke mesin. */
  async function feed() {
    if (busy) return null;
    const item = inputs.find((it) => !it.used);
    if (!item) return null;
    busy = true;
    item.used = true;
    item.g.remove(item.lab);
    const start = item.g.position.clone();
    await animatePath(item.g, [start, new THREE.Vector3(-1.8, 2.5, 0), new THREE.Vector3(-0.5, 2.3, 0), new THREE.Vector3(-0.5, 0.6, 0)], 900);
    item.g.visible = false;
    render();

    const y = rule(item.x);
    const out = new THREE.Group();
    out.add(new THREE.Mesh(ballGeo, flat(COL.range)));
    const lab = makeLabel(fmt(y), { color: COL.text }); lab.position.set(0, 0.6, 0); out.add(lab);
    out.position.set(1.45, -0.4, 0);
    scene.add(out);
    const slot = slots.find((s) => s.y === y);
    const end = slot ? slot.g.position.clone().add(new THREE.Vector3(-0.75, 0, 0.2)) : new THREE.Vector3(2.2, -1.8, 0.4);
    await animatePath(out, [out.position.clone(), new THREE.Vector3(2.2, -0.2, 0.3), end], 800);
    if (slot) { slot.mat.color.set(COL.range); slot.ring.visible = true; }
    render();
    busy = false;
    return { x: item.x, y, inCodomain: !!slot, remaining: inputs.filter((it) => !it.used).length };
  }

  function dispose() {
    cancelAnimationFrame(raf);
    ro.disconnect();
    scene.traverse((o) => {
      if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); }
      if (o.isMesh) o.material.dispose?.();
    });
    disposables.forEach((d) => d.dispose?.());
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { feed, dispose, render };
}
