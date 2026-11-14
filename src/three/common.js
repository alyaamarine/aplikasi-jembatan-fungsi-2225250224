/**
 * Fondasi bersama scene three.js (design.md §7):
 * render-on-demand (tanpa loop rAF permanen), warna dari token CSS, dispose penuh saat dilepas.
 */
import * as THREE from 'three';

export { THREE };

export function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export function setColors() {
  return {
    domain: cssVar('--set-domain', '#2563EB'),
    codomain: cssVar('--set-codomain-fill', '#FACC15'),
    codomainText: cssVar('--set-codomain', '#B45309'),
    range: cssVar('--set-range', '#16A34A'),
    arrow: cssVar('--arrow', '#334155'),
    text: cssVar('--text', '#0F172A'),
  };
}

export const fmtNum = (n) => {
  if (typeof n !== 'number') return String(n);
  const abs = Math.abs(n).toLocaleString('id-ID');
  return n < 0 ? `−${abs}` : abs;
};

/** Label teks sebagai sprite (selalu menghadap kamera). */
export function makeLabel(text, { color = '#0F172A', bg = null, size = 56, height = 0.5 } = {}) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  c.width = Math.ceil(ctx.measureText(text).width) + 32;
  c.height = size + 28;
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  if (bg) { ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(0, 0, c.width, c.height, 18); ctx.fill(); }
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  sprite.scale.set((height * c.width) / c.height, height, 1);
  sprite.renderOrder = 10;
  return sprite;
}

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * Panggung dasar: renderer, kamera, cahaya, resize, animasi sekali-jalan, dispose.
 * @param {HTMLElement} container
 */
export function createStage(container, { quality = 'high', fov = 50, camPos = [0, 1.5, 9], target = [0, 0.3, 0], reduceMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: quality === 'high', alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 2 : 1.5));
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.set(...camPos);
  camera.lookAt(...target);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 6, 5);
  scene.add(sun);

  const disposables = [];
  const track = (o) => { disposables.push(o); return o; };
  const flat = (color) => track(new THREE.MeshLambertMaterial({ color, flatShading: true }));
  const render = () => renderer.render(scene, camera);

  const resize = () => {
    const w = container.clientWidth || 320;
    const h = container.clientHeight || 320;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  let raf = 0;
  /** Jalankan animasi sekali (t: 0→1). Saat reduceMotion, langsung ke akhir. */
  function animate(step, ms = 800) {
    if (reduceMotion || ms === 0) { step(1); render(); return Promise.resolve(); }
    return new Promise((resolve) => {
      const t0 = performance.now();
      const frame = (now) => {
        const t = Math.min(1, (now - t0) / ms);
        step(ease(t));
        render();
        if (t < 1) raf = requestAnimationFrame(frame); else resolve();
      };
      raf = requestAnimationFrame(frame);
    });
  }

  /** Putar kamera terbatas dengan seret jari (orbit ±maxAngle), render hanya saat bergerak. */
  function enableDragRotate(group, maxAngle = 0.5) {
    let startX = null; let base = 0;
    const el = renderer.domElement;
    el.style.touchAction = 'pan-y';
    const down = (e) => { startX = e.clientX; base = group.rotation.y; };
    const move = (e) => {
      if (startX === null) return;
      group.rotation.y = Math.max(-maxAngle, Math.min(maxAngle, base + (e.clientX - startX) / 200));
      render();
    };
    const up = () => { startX = null; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    disposables.push({ dispose: () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); } });
  }

  function dispose() {
    cancelAnimationFrame(raf);
    ro.disconnect();
    scene.traverse((o) => {
      if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); }
      if (o.isMesh || o.isLine) { o.geometry?.dispose(); o.material?.dispose?.(); }
    });
    disposables.forEach((d) => d.dispose?.());
    renderer.dispose();
    renderer.domElement.remove();
  }

  resize();
  return { THREE, scene, camera, renderer, render, track, flat, animate, enableDragRotate, dispose };
}
