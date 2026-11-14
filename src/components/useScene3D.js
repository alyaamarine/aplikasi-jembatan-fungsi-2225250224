import { useEffect, useRef, useState } from 'react';
import { useSettings, detectTier } from '../store/settings.js';
import { logEvent } from '../telemetry/index.js';

/**
 * Muat scene three.js secara malas (lazy) dan aman:
 * status 'off' (3D dimatikan / HP lemah) atau 'failed' (WebGL gagal) → komponen menampilkan versi 2D.
 * @param {() => Promise<any>} load    import() modul scene
 * @param {(mod, el, opts) => any} create  pembuat scene → objek dengan dispose()
 * @param {string} sceneName
 * @param {any[]} deps
 */
export function useScene3D(load, create, sceneName, deps) {
  const { enable3D, reduceMotion } = useSettings();
  const tier = useRef(detectTier()).current;
  const use3D = enable3D ?? tier !== 'low';
  const ref = useRef(null);
  const api = useRef(null);
  const [status, setStatus] = useState(use3D ? 'loading' : 'off');

  useEffect(() => {
    if (!use3D) { setStatus('off'); return undefined; }
    let alive = true;
    setStatus('loading');
    load()
      .then((mod) => {
        if (!alive || !ref.current) return;
        api.current = create(mod, ref.current, {
          reduceMotion: reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          quality: tier === 'high' ? 'high' : 'mid',
        });
        setStatus('ready');
        logEvent('scene3d_open', { scene: sceneName });
      })
      .catch((e) => { console.warn('3D gagal', e); if (alive) setStatus('failed'); });
    return () => { alive = false; api.current?.dispose(); api.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [use3D, ...deps]);

  return { ref, api, status, show3D: use3D && status !== 'failed' };
}
