/**
 * Netlify Function /api/tutor — chatbot "Kak Jembatan" (gratis).
 * Penyedia AI berurutan (semuanya gratis):
 *   1. Google Gemini (tingkat gratis) — bila GEMINI_API_KEY diisi di Netlify dan valid.
 *   2. Groq (tingkat gratis)          — bila GROQ_API_KEY diisi di Netlify dan valid.
 *   3. Pollinations.ai (tanpa kunci)  — cadangan terakhir; terbatas ±1 jawaban/45 detik per IP.
 * Prompt sistem (RMT + Cognitive Load + batas materi) disusun DI SINI; klien hanya mengirim percakapan.
 * Tidak ada kode siswa/nama yang dikirim; percakapan tidak disimpan di server.
 */
import {
  buildSystemPrompt, buildQnaPrompt, sanitizeRequest, finalizeReply, finalizeQna,
  RESPONSE_SCHEMA, QNA_SCHEMA, OPENING_CUE,
} from '../../src/tutor/prompt.js';

const ALLOWED_ORIGINS = [
  'https://jembatan-fungsi.netlify.app',
  'https://alyaamarine.github.io',
  'https://localhost', // APK (Capacitor Android)
  'http://localhost',
  'capacitor://localhost',
  'http://localhost:5173',
  'http://localhost:4173',
];
// Model "lite" lebih cepat (cukup untuk jawaban pendek); model lain sebagai cadangan.
const GEMINI_MODELS = () => [...new Set([process.env.GEMINI_MODEL, 'gemini-2.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-2.5-flash', 'gemini-flash-latest'].filter(Boolean))];
const POLLINATIONS_URL = 'https://text.pollinations.ai/openai';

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
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

const json = (status, data, headers) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });

/** Ambil objek JSON dari teks model (toleran terhadap ```json … ``` atau teks tambahan). */
export function parseModelJson(text) {
  try { return JSON.parse(text); } catch { /* lanjut */ }
  const m = String(text).match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch { /* lanjut */ } }
  return { pesan: String(text).trim() };
}

async function withTimeout(ms, fn) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try { return await fn(ctrl.signal); } finally { clearTimeout(t); }
}

/** Google Gemini. `turns`: [{role:'user'|'model', text}]. */
export async function callGemini({ system, turns, schema, apiKey, fetchImpl = fetch, perModelMs = 7000, budgetMs = 16000 }) {
  const notes = [];
  const start = Date.now();
  for (const model of GEMINI_MODELS()) {
    const left = budgetMs - (Date.now() - start);
    if (left < 1500) break;
    // Model 2.5 "berpikir" dulu sehingga lambat; untuk jawaban pendek, mode berpikir dimatikan.
    const thinking = /2\.5/.test(model) ? { thinkingConfig: { thinkingBudget: 0 } } : {};
    const t0 = Date.now();
    let res;
    try {
      res = await withTimeout(Math.min(perModelMs, left), (signal) => fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
          generationConfig: { temperature: 0.4, maxOutputTokens: 2048, responseMimeType: 'application/json', responseSchema: schema, ...thinking },
        }),
      }));
    } catch (e) {
      notes.push(`${model}: ${e.name === 'AbortError' ? 'terlalu lama' : e.message} (${Date.now() - t0} ms)`);
      continue; // model lambat/gagal jaringan → coba model berikutnya
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `Gemini ${res.status}`;
      notes.push(`${model}: ${res.status} ${msg}`);
      // Kunci salah/ditolak berlaku untuk semua model → berhenti.
      if (res.status === 400 || res.status === 401 || res.status === 403) break;
      continue; // 404 (model tidak ada), 429 (kuota model), 5xx (sibuk) → model berikutnya
    }
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!text) { notes.push(`${model}: jawaban kosong`); continue; }
    return { parsed: parseModelJson(text), provider: `gemini:${model}` };
  }
  const err = new Error(notes.join('; ') || 'Tidak ada model Gemini yang tersedia');
  if (notes.some((n) => /: 429 /.test(n))) err.status = 429;
  throw err;
}

/** Pemanggil API kompatibel OpenAI (Groq, Pollinations). */
export async function callOpenAICompatible({ url, model, apiKey, name, extra = {}, system, turns, fetchImpl = fetch, timeoutMs = 9000 }) {
  const res = await withTimeout(timeoutMs, (signal) => fetchImpl(url, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: system }, ...turns.map((t) => ({ role: t.role === 'model' ? 'assistant' : 'user', content: t.text }))],
      ...extra,
    }),
  }));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = typeof data?.error === 'string' ? data.error : data?.error?.message;
    const err = new Error(msg || `${name} ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const text = data?.choices?.[0]?.message?.content ?? '';
  if (!text) throw new Error(`${name}: jawaban kosong`);
  return { parsed: parseModelJson(text), provider: name };
}

/** Groq (gratis dengan kunci dari console.groq.com). */
export const callGroq = (args, apiKey, model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile') =>
  callOpenAICompatible({ ...args, url: 'https://api.groq.com/openai/v1/chat/completions', model, apiKey, name: `groq:${model}`, timeoutMs: 6000 });

/** Pollinations.ai — gratis; tanpa kunci dibatasi ±1 jawaban/45 detik per IP (POLLINATIONS_TOKEN opsional). */
export const callPollinations = (args, token = process.env.POLLINATIONS_TOKEN) =>
  callOpenAICompatible({ ...args, url: POLLINATIONS_URL, model: 'openai', apiKey: token, name: 'pollinations', extra: { referrer: 'jembatan-fungsi' } });

/** Hapus apa pun yang mirip kunci API dari teks galat. */
export const redact = (s) => String(s || '')
  .replace(/key=[^&\s]+/gi, 'key=***')
  .replace(/AIza[0-9A-Za-z_-]{10,}/g, 'AIza***')
  .replace(/gsk_[0-9A-Za-z]{10,}/g, 'gsk_***')
  .slice(0, 300);

/** Urutan penyedia gratis: Gemini → Groq → Pollinations. */
export async function callAI(args, env = process.env) {
  const errors = [];
  if (env.GEMINI_API_KEY) {
    try { return await callGemini({ ...args, apiKey: env.GEMINI_API_KEY }); } catch (e) { errors.push(`gemini: ${e.message}`); }
  }
  if (env.GROQ_API_KEY) {
    try { return await callGroq(args, env.GROQ_API_KEY); } catch (e) { errors.push(`groq: ${e.message}`); }
  }
  try { return { ...(await callPollinations(args, env.POLLINATIONS_TOKEN)), skipped: errors }; } catch (e) { errors.push(`pollinations: ${e.message}`); }
  const err = new Error(errors.join(' | '));
  err.status = errors.some((x) => /429|quota|rate|limit/i.test(x)) ? 429 : 502;
  throw err;
}

export default async (req) => {
  const origin = req.headers.get('origin') || '';
  const h = cors(origin);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method === 'GET') return json(200, { ok: true, gemini: Boolean(process.env.GEMINI_API_KEY), groq: Boolean(process.env.GROQ_API_KEY), fallback: 'pollinations' }, h);
  if (req.method !== 'POST') return json(405, { error: 'Metode tidak didukung.' }, h);

  const ip = req.headers.get('x-nf-client-connection-ip') || 'anon';
  if (rateLimited(ip)) return json(429, { error: 'Terlalu banyak pesan. Tunggu sebentar, ya.' }, h);

  let r;
  try {
    r = sanitizeRequest(await req.json());
  } catch (e) {
    return json(400, { error: e.message || 'Permintaan tidak valid.' }, h);
  }

  const qna = r.mode === 'tanya';
  const system = qna ? buildQnaPrompt(r) : buildSystemPrompt(r);
  const turns = qna ? [] : [{ role: 'user', text: OPENING_CUE }];
  for (const m of r.messages) turns.push({ role: m.role === 'user' ? 'user' : 'model', text: m.text });
  if (turns.at(-1).role === 'model') turns.push({ role: 'user', text: '(lanjutkan)' });

  try {
    const { parsed, provider, skipped } = await callAI({ system, turns, schema: qna ? QNA_SCHEMA : RESPONSE_SCHEMA });
    const out = { reply: qna ? finalizeQna(parsed, r) : finalizeReply(parsed, r), provider };
    // Alasan penyedia utama dilewati (tanpa kunci), agar peneliti bisa memeriksa pengaturan Netlify.
    if (skipped?.length) {
      out.catatan = redact(skipped.join(' | '));
      console.warn('penyedia dilewati:', out.catatan);
    }
    return json(200, out, h);
  } catch (e) {
    const detail = redact(e.message);
    console.error('tutor gagal:', detail);
    const status = e.status === 429 ? 429 : 502;
    return json(status, { error: status === 429 ? 'Layanan AI gratis sedang ramai. Coba lagi sebentar.' : 'Tutor AI sedang tidak dapat dihubungi.', detail }, h);
  }
};

export const config = { path: '/api/tutor' };
