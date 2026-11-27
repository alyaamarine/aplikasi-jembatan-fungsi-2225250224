/**
 * Netlify Function: proksi Tutor AI → Google Gemini (tingkat gratis Google AI Studio).
 * Kunci API hanya ada di variabel lingkungan Netlify (GEMINI_API_KEY), tidak pernah di APK/web/GitHub.
 * Prompt sistem RMT + Cognitive Load disusun DI SINI (src/tutor/prompt.js), klien hanya mengirim percakapan.
 * Tidak ada kode siswa/nama yang dikirim; percakapan tidak disimpan di server.
 */
import { buildSystemPrompt, sanitizeRequest, finalizeReply, RESPONSE_SCHEMA, OPENING_CUE } from '../../src/tutor/prompt.js';

const ALLOWED_ORIGINS = [
  'https://jembatan-fungsi.netlify.app',
  'https://alyaamarine.github.io',
  'https://localhost', // APK (Capacitor Android)
  'http://localhost',
  'capacitor://localhost',
  'http://localhost:5173',
  'http://localhost:4173',
];
const MODELS = () => [process.env.GEMINI_MODEL, 'gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.0-flash'].filter(Boolean);

// Pembatas sederhana per IP (berlaku selama instance fungsi hangat).
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 20;
}

function cors(origin) {
  const allow = ALLOWED_ORIGINS.includes(origin) || /^https:\/\/[a-z0-9-]+--jembatan-fungsi\.netlify\.app$/.test(origin || '');
  return {
    'Access-Control-Allow-Origin': allow ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

const json = (status, data, headers) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });

/** Panggil Gemini; coba beberapa nama model bila yang pertama tidak tersedia (404). */
export async function callGemini({ system, contents, apiKey, fetchImpl = fetch }) {
  let lastErr;
  for (const model of MODELS()) {
    const res = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
    });
    if (res.status === 404) { lastErr = new Error(`model ${model} tidak tersedia`); continue; }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data?.error?.message || `Gemini ${res.status}`);
      err.status = res.status;
      throw err;
    }
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    let parsed;
    try { parsed = JSON.parse(text); } catch { parsed = { pesan: text }; }
    return { parsed, model };
  }
  throw lastErr || new Error('Tidak ada model yang tersedia');
}

export default async (req) => {
  const origin = req.headers.get('origin') || '';
  const h = cors(origin);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method === 'GET') return json(200, { ok: true, configured: Boolean(process.env.GEMINI_API_KEY) }, h);
  if (req.method !== 'POST') return json(405, { error: 'Metode tidak didukung.' }, h);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return json(503, { error: 'Tutor AI belum dikonfigurasi (GEMINI_API_KEY belum diisi di Netlify).' }, h);

  const ip = req.headers.get('x-nf-client-connection-ip') || 'anon';
  if (rateLimited(ip)) return json(429, { error: 'Terlalu banyak pesan. Tunggu sebentar, ya.' }, h);

  let r;
  try {
    r = sanitizeRequest(await req.json());
  } catch (e) {
    return json(400, { error: e.message || 'Permintaan tidak valid.' }, h);
  }

  const system = buildSystemPrompt(r);
  const contents = [{ role: 'user', parts: [{ text: OPENING_CUE }] }];
  for (const m of r.messages) contents.push({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] });
  if (contents.at(-1).role === 'model') contents.push({ role: 'user', parts: [{ text: '(lanjutkan)' }] });

  try {
    const { parsed, model } = await callGemini({ system, contents, apiKey });
    return json(200, { reply: finalizeReply(parsed, r), model }, h);
  } catch (e) {
    const status = e.status === 429 ? 429 : 502;
    const detail = String(e.message || '').replace(/key=[^&\s]+/gi, 'key=***').slice(0, 200);
    console.error('tutor gagal:', e.status, detail);
    return json(status, { error: status === 429 ? 'Kuota AI gratis sedang penuh. Coba lagi sebentar.' : 'Tutor AI sedang tidak dapat dihubungi.', detail }, h);
  }
};

export const config = { path: '/api/tutor' };
