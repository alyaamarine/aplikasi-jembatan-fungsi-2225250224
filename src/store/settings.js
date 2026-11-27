import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/** localStorage yang tidak membuat aplikasi crash bila penyimpanan diblokir. */
const memory = new Map();
const safeStorage = {
  getItem: (k) => { try { return localStorage.getItem(k); } catch { return memory.get(k) ?? null; } },
  setItem: (k, v) => { try { localStorage.setItem(k, v); } catch { memory.set(k, v); } },
  removeItem: (k) => { try { localStorage.removeItem(k); } catch { memory.delete(k); } },
};

/** Deteksi tier perangkat (architecture.md §5). */
export function detectTier() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return 'low';
    const mem = navigator.deviceMemory ?? 4;
    if (mem <= 2) return 'low';
    if (mem <= 3) return 'mid';
    return 'high';
  } catch {
    return 'low';
  }
}

/** Hash sederhana untuk PIN (bukan keamanan tinggi; cukup agar PIN tidak tersimpan polos). */
export function hashPin(pin) {
  let h = 2166136261;
  for (const ch of `jf:${pin}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16);
}

export const useSettings = create(
  persist(
    (set) => ({
      studentCode: '',
      classCode: '',
      consent: false,
      fontScale: 1,
      reduceMotion: false,
      enable3D: null, // null = ikuti tier perangkat
      theme: 'system',
      teacherPinHash: '',
      unlockedModules: [],
      tutorNoticeSeen: false,
      set: (patch) => set(patch),
    }),
    { name: 'jf-settings', storage: createJSONStorage(() => safeStorage) },
  ),
);

export function applySettingsToDocument(s) {
  const root = document.documentElement;
  root.style.setProperty('--font-scale', String(s.fontScale));
  root.dataset.reduceMotion = String(s.reduceMotion);
  if (s.theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = s.theme;
}
