/**
 * Klien Tutor AI. Memanggil fungsi Netlify (kunci API tersimpan di server, bukan di aplikasi).
 * Bila internet/AI tidak tersedia, layar Tutor memakai mode terpandu lokal (fallback.js).
 */
export const TUTOR_URL = import.meta.env?.VITE_TUTOR_URL || 'https://jembatan-fungsi.netlify.app/api/tutor';

/**
 * @param {{problemId?:string, customProblem?:string, messages:{role:'user'|'tutor',text:string}[], step:number, helpLevel:number, signal?:string}} payload
 * @returns {Promise<{pesan:string, langkah:number, fase:number, fungsi_kognitif:string, alat:string, status:string}>}
 */
export async function askTutor(payload, { timeoutMs = 30000, fetchImpl = fetch } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchImpl(TUTOR_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.reply) {
      const err = new Error(data.error || `Tutor AI tidak tersedia (${res.status}).`);
      err.status = res.status;
      throw err;
    }
    return data.reply;
  } finally {
    clearTimeout(timer);
  }
}
