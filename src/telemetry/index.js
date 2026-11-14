/**
 * Telemetri lokal (F14): semua event disimpan di IndexedDB (Dexie), tidak pernah dikirim ke internet.
 * Skema: api.md §4.2–4.3.
 */
import Dexie from 'dexie';
import { useSettings } from '../store/settings.js';

export const db = new Dexie('jembatan-fungsi');
db.version(1).stores({
  attempts: '++id, studentCode, itemId, ts',
  events: '++id, studentCode, type, ts',
  progress: '[studentCode+module], studentCode',
});

function code() {
  return useSettings.getState().studentCode || 'BELUM-ADA-KODE';
}

export async function logEvent(type, payload = {}) {
  try {
    await db.events.add({ studentCode: code(), type, payload: JSON.stringify(payload), ts: Date.now() });
  } catch (e) {
    console.warn('telemetri gagal', e);
  }
}

export async function logAttempt(a) {
  try {
    await db.attempts.add({ studentCode: code(), ts: Date.now(), ...a });
  } catch (e) {
    console.warn('telemetri gagal', e);
  }
}

/**
 * Progres modul (untuk melanjutkan dari layar terakhir).
 * Penyimpanan diantrekan: dua penyimpanan yang berjalan bersamaan (hasil soal + posisi layar)
 * tidak boleh saling menimpa dengan data lama.
 */
let progressQueue = Promise.resolve();
export function saveProgress(module, patch) {
  progressQueue = progressQueue.then(async () => {
    try {
      const key = [code(), module];
      const prev = (await db.progress.get(key)) ?? { studentCode: code(), module };
      await db.progress.put({ ...prev, ...patch, done: Boolean(prev.done || patch.done), updatedAt: Date.now() });
    } catch (e) {
      console.warn('progres gagal disimpan', e);
    }
  });
  return progressQueue;
}

export async function getProgress(module) {
  await progressQueue;
  try { return await db.progress.get([code(), module]); } catch { return undefined; }
}

export async function getAllProgress() {
  await progressQueue;
  try { return await db.progress.where('studentCode').equals(code()).toArray(); } catch { return []; }
}

function toCsv(rows) {
  if (rows.length === 0) return 'studentCode\n';
  const cols = ['studentCode', ...Object.keys(rows[0]).filter((k) => k !== 'studentCode')];
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}

/** Ekspor tabel sebagai CSV. Di Android memakai Filesystem + Share; di browser mengunduh file. */
export async function exportCsv(table) {
  const consentOnly = (rows) => (useSettings.getState().consent ? rows : []);
  const rows = consentOnly(await db[table].toArray());
  const csv = toCsv(rows);
  const name = `jembatan-fungsi_${table}_${new Date().toISOString().slice(0, 10)}.csv`;
  const { Capacitor } = await import('@capacitor/core');
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const res = await Filesystem.writeFile({ path: name, data: csv, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: name, url: res.uri });
  } else {
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    a.click();
    URL.revokeObjectURL(url);
  }
  return { count: rows.length, name };
}

export async function clearAll() {
  await Promise.all([db.attempts.clear(), db.events.clear(), db.progress.clear()]);
}
