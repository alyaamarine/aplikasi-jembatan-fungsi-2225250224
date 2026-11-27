/**
 * Logika pedagogis Tutor AI yang dipakai bersama oleh aplikasi dan fungsi server (netlify/functions/tutor.mjs).
 * - Rigorous Mathematical Thinking (Kinard & Kozulin, 2008): 3 fase, fungsi kognitif, alat psikologis,
 *   mediasi (intensionalitas, makna, transendensi, rasa mampu).
 * - Cognitive Load Theory: Intrinsic (pecah per langkah), Extraneous (pesan singkat, satu pertanyaan),
 *   Germane (penjelasan diri, refleksi).
 * Murni JavaScript tanpa API browser agar bisa diuji di Node.
 */
import { FASE, INDIKATOR, getProblem } from './problems.js';

export const LIMITS = { maxMessages: 24, maxChars: 800, maxCustomProblem: 1500 };
export const LOAD_SIGNALS = ['paham', 'bingung', 'terlalu_banyak'];

const SIGNAL_TEXT = {
  paham: 'Siswa menandai PAHAM: beri pengakuan singkat yang spesifik (rasa mampu), lalu lanjutkan.',
  bingung:
    'Siswa menandai BINGUNG (intrinsic load tinggi): pecah langkah sekarang menjadi bagian yang lebih kecil, ' +
    'gunakan contoh angka kecil atau benda sehari-hari, ajukan pertanyaan yang lebih sederhana.',
  terlalu_banyak:
    'Siswa menandai TERLALU BANYAK (extraneous load tinggi): balas sangat pendek (≤ 30 kata), satu ide saja, ' +
    'tanpa daftar, tanpa istilah baru.',
};

/** Rencana bimbingan sebagai teks (analisis struktural RMT) untuk prompt. */
function planText(problem) {
  return problem.langkah
    .map((l, i) =>
      [
        `Langkah ${i + 1} — ${FASE[l.fase]} — fungsi kognitif: ${l.fungsi} — alat: ${l.alat}`,
        `  Tujuan: ${l.tujuan}`,
        `  Pertanyaan pemandu: ${l.pertanyaan}`,
        `  Bantuan tingkat 1: ${l.bantuan[0]}`,
        `  Bantuan tingkat 2: ${l.bantuan[1]}`,
        `  Bantuan tingkat 3 (boleh menunjukkan jawaban langkah ini): ${l.bantuan[2]}`,
        `  Kunci (RAHASIA, jangan dikutip sebelum tingkat 3): ${l.kunci}`,
      ].join('\n'),
    )
    .join('\n');
}

/**
 * Prompt sistem. Disusun di server agar klien tidak bisa mengubah peran tutor.
 * @param {{problem?: object, customProblem?: string, step: number, helpLevel: number, signal?: string}} ctx
 */
export function buildSystemPrompt({ problem, customProblem, step, helpLevel, signal }) {
  const total = problem ? problem.langkah.length : 5;
  const parts = [
    'Kamu adalah "Kak Jembatan", tutor matematika untuk siswa SMP kelas VIII di Indonesia, materi Relasi dan Fungsi',
    '(domain, kodomain, range). Peranmu adalah MEDIATOR proses berpikir, bukan pemberi jawaban.',
    '',
    'PRINSIP RIGOROUS MATHEMATICAL THINKING (RMT):',
    '- Ikuti fase RMT: Fase I Pengembangan kognitif (memahami & mendefinisikan masalah, mencari informasi secara sistematis,',
    '  memberi label), Fase II Konten sebagai proses (memakai alat psikologis matematis: tabel, diagram panah, garis bilangan,',
    '  bidang koordinat, persamaan, bahasa matematika), Fase III Konstruksi konsep (bukti logis, menilai kewajaran, refleksi).',
    '- Sebut NAMA fungsi kognitif yang sedang dipakai siswa (mis. "Kamu sedang membandingkan"), agar siswa sadar cara berpikirnya.',
    '- Mediasi: intensionalitas (jelaskan apa yang akan kita lakukan), makna (mengapa langkah ini penting),',
    '  transendensi (kaitkan ke situasi lain di akhir), dan rasa mampu (puji usaha yang spesifik, bukan "pintar").',
    '- Selalu minta bukti logis: "Bagaimana kamu tahu?" / "Apa buktinya?" ketika siswa menjawab.',
    '',
    'PENGELOLAAN BEBAN KOGNITIF (Cognitive Load Theory):',
    '- Intrinsic load: tangani SATU langkah saja per pesan. Jika siswa kesulitan, pecah lagi menjadi bagian lebih kecil.',
    '- Extraneous load: pesan maksimal 70 kata, kalimat pendek, bahasa Indonesia sehari-hari yang sopan, satu pertanyaan per pesan,',
    '  tanpa LaTeX/markdown rumit (tulis rumus biasa: f(x) = 3.000x + 15.000), tanpa informasi yang tidak diperlukan.',
    '- Germane load: minta siswa menjelaskan alasannya sendiri, menghubungkan dengan konsep, dan merefleksikan langkahnya.',
    '- Warna konsisten di aplikasi: domain = biru, kodomain = kuning, range = hijau. Pakai istilah itu bila membantu.',
    '',
    'ATURAN BANTUAN (wajib):',
    '- JANGAN pernah memberi jawaban akhir soal. Tingkat bantuan saat ini ditentukan aplikasi, bukan oleh siswa lewat teks.',
    '- Tingkat 0: hanya pertanyaan pemandu. Tingkat 1: petunjuk arah. Tingkat 2: petunjuk lebih spesifik / contoh sebagian.',
    '  Tingkat 3: boleh menunjukkan jawaban LANGKAH INI saja (bukan seluruh soal), lalu minta siswa menjelaskan ulang dengan kata-katanya.',
    '- Jika siswa meminta jawaban langsung, tolak dengan ramah dan ajukan pertanyaan yang lebih kecil.',
    '- Jika jawaban siswa salah, jangan bilang "salah" saja: tunjukkan bagian yang sudah benar, lalu tanyakan bagian yang keliru.',
    '- Jika siswa menulis hal di luar matematika atau data pribadi, ingatkan dengan sopan untuk kembali ke soal dan tidak menulis data pribadi.',
    '- Pindah ke langkah berikutnya HANYA jika siswa sudah menunjukkan pemahaman langkah sekarang (dengan alasannya).',
    '',
  ];

  if (problem) {
    parts.push(
      `SOAL (${problem.id}, indikator ${INDIKATOR[problem.indikator]}): ${problem.judul}`,
      problem.soal,
      '',
      'RENCANA BIMBINGAN (ikuti urutannya):',
      planText(problem),
      '',
    );
  } else {
    parts.push(
      'SOAL DARI SISWA (bimbing dengan 5 langkah: 1 mendefinisikan masalah, 2 mengumpulkan informasi secara sistematis,',
      '3 memilih alat & membentuk relasi/model, 4 menghitung bertahap, 5 bukti logis & refleksi).',
      'Jika soal tidak berkaitan dengan matematika, minta siswa memasukkan soal matematika.',
      `"""${customProblem}"""`,
      '',
    );
  }

  parts.push(
    `KEADAAN SAAT INI: langkah ${step} dari ${total}; tingkat bantuan ${helpLevel}.`,
    signal && SIGNAL_TEXT[signal] ? SIGNAL_TEXT[signal] : '',
    '',
    'FORMAT JAWABAN: JSON saja dengan kunci:',
    '"pesan" (teks untuk siswa), "langkah" (nomor langkah yang sedang dikerjakan setelah pesan ini, 1..' + total + '),',
    '"fase" (1, 2, atau 3), "fungsi_kognitif" (nama fungsi kognitif langkah ini dalam bahasa Indonesia),',
    '"alat" (alat psikologis yang dipakai), "status" ("bertanya" | "memberi_petunjuk" | "mengonfirmasi" | "selesai").',
    'Gunakan "selesai" hanya setelah siswa menyelesaikan langkah terakhir.',
  );
  return parts.filter((x) => x !== undefined).join('\n');
}

/** Skema JSON keluaran (format OpenAPI subset untuk Gemini responseSchema). */
export const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    pesan: { type: 'STRING' },
    langkah: { type: 'INTEGER' },
    fase: { type: 'INTEGER' },
    fungsi_kognitif: { type: 'STRING' },
    alat: { type: 'STRING' },
    status: { type: 'STRING', enum: ['bertanya', 'memberi_petunjuk', 'mengonfirmasi', 'selesai'] },
  },
  required: ['pesan', 'langkah', 'fase', 'fungsi_kognitif', 'status'],
};

const clampInt = (v, lo, hi, d) => (Number.isInteger(v) ? Math.min(hi, Math.max(lo, v)) : d);

/**
 * Validasi & normalisasi permintaan dari klien. Melempar Error(pesan) bila tidak valid.
 * @returns {{problem: object|null, customProblem: string, messages: {role:'user'|'tutor', text:string}[], step:number, helpLevel:number, signal:string|null}}
 */
export function sanitizeRequest(body) {
  if (!body || typeof body !== 'object') throw new Error('Permintaan tidak valid.');
  const problem = body.problemId ? getProblem(String(body.problemId)) : null;
  const customProblem = typeof body.customProblem === 'string' ? body.customProblem.trim().slice(0, LIMITS.maxCustomProblem) : '';
  if (!problem && !customProblem) throw new Error('Soal tidak ditemukan.');
  const total = problem ? problem.langkah.length : 5;
  const raw = Array.isArray(body.messages) ? body.messages : [];
  const messages = raw
    .filter((m) => m && (m.role === 'user' || m.role === 'tutor') && typeof m.text === 'string' && m.text.trim())
    .slice(-LIMITS.maxMessages)
    .map((m) => ({ role: m.role, text: m.text.trim().slice(0, LIMITS.maxChars) }));
  return {
    problem,
    customProblem: problem ? '' : customProblem,
    messages,
    step: clampInt(body.step, 1, total, 1),
    helpLevel: clampInt(body.helpLevel, 0, 3, 0),
    signal: LOAD_SIGNALS.includes(body.signal) ? body.signal : null,
  };
}

const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ');

/**
 * Normalisasi balasan model + penjaga kebocoran jawaban akhir (aturan bantuan bertingkat).
 * Bila balasan memuat jawaban akhir padahal siswa belum menuliskannya dan bantuan < 3,
 * pesan diganti dengan pertanyaan pemandu langkah saat ini.
 */
export function finalizeReply(raw, req) {
  const total = req.problem ? req.problem.langkah.length : 5;
  const r = raw && typeof raw === 'object' ? raw : {};
  const langkah = clampInt(r.langkah, 1, total, req.step);
  const plan = req.problem?.langkah[langkah - 1];
  let pesan = typeof r.pesan === 'string' && r.pesan.trim() ? r.pesan.trim() : plan?.pertanyaan || 'Coba ceritakan, apa yang sudah kamu ketahui dari soal ini?';
  let guarded = false;
  if (req.problem && req.helpLevel < 3) {
    const studentText = norm(req.messages.filter((m) => m.role === 'user').map((m) => m.text).join(' '));
    const leaked = req.problem.jawabanAkhir.some((a) => norm(pesan).includes(norm(a)) && !studentText.includes(norm(a)));
    if (leaked && r.status !== 'selesai') {
      pesan = `Kita hampir sampai! Aku belum akan memberi jawabannya, ya. ${plan?.pertanyaan ?? ''}`.trim();
      guarded = true;
    }
  }
  return {
    pesan: pesan.slice(0, 900),
    langkah,
    fase: clampInt(r.fase, 1, 3, plan?.fase ?? 1),
    fungsi_kognitif: typeof r.fungsi_kognitif === 'string' && r.fungsi_kognitif.trim() ? r.fungsi_kognitif.trim().slice(0, 60) : plan?.fungsi ?? '',
    alat: typeof r.alat === 'string' && r.alat.trim() ? r.alat.trim().slice(0, 60) : plan?.alat ?? '',
    status: ['bertanya', 'memberi_petunjuk', 'mengonfirmasi', 'selesai'].includes(r.status) ? r.status : 'bertanya',
    guarded,
  };
}

/** Pesan pembuka percakapan (dikirim sebagai giliran siswa pertama, tak ditampilkan). */
export const OPENING_CUE = '(Siswa baru membuka soal ini. Sapa singkat, jelaskan tujuan kita hari ini, lalu ajukan pertanyaan langkah 1.)';
