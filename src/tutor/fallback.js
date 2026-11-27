/**
 * Mode terpandu tanpa internet: mengikuti rencana RMT yang sama dengan Tutor AI,
 * tetapi tidak menilai teks jawaban (siswa memeriksa sendiri dengan bantuan bertingkat).
 */
import { FASE } from './problems.js';

const reply = (problem, step, pesan, status = 'bertanya') => {
  const l = problem.langkah[step - 1];
  return { pesan, langkah: step, fase: l.fase, fungsi_kognitif: l.fungsi, alat: l.alat, status };
};

export function localOpening(problem) {
  const l = problem.langkah[0];
  return reply(problem, 1,
    `Halo! Kita akan menyelesaikan soal "${problem.judul}" langkah demi langkah. ${FASE[l.fase]}: kita mulai dengan ${l.fungsi.toLowerCase()}. ${l.pertanyaan}`);
}

/** Tanggapan setelah siswa menulis jawaban pada langkah `step`. */
export function localAfterAnswer(problem, step) {
  return reply(problem, step,
    'Terima kasih sudah menuliskan pemikiranmu! Sekarang buktikan: bagaimana kamu tahu jawabanmu benar? ' +
    `Baca lagi pertanyaannya: "${problem.langkah[step - 1].pertanyaan}" Jika sudah yakin, tekan "Lanjut". Jika ragu, tekan "Beri petunjuk".`, 'mengonfirmasi');
}

/** Bantuan tingkat 1–3 untuk langkah `step`. */
export function localHint(problem, step, level) {
  const l = problem.langkah[step - 1];
  const lv = Math.min(3, Math.max(1, level));
  const tail = lv === 3 ? ' Sekarang jelaskan ulang dengan kata-katamu sendiri.' : ' Coba lagi, ya.';
  return reply(problem, step, `Petunjuk ${lv}: ${l.bantuan[lv - 1]}${tail}`, 'memberi_petunjuk');
}

/** Pindah ke langkah berikutnya, atau penutup bila sudah langkah terakhir. */
export function localNext(problem, step) {
  if (step >= problem.langkah.length) {
    return reply(problem, step,
      'Hebat, kamu sudah melewati semua langkah! Refleksikan: fungsi kognitif mana yang paling membantumu, dan di mana lagi kamu bisa memakai cara berpikir ini?',
      'selesai');
  }
  const l = problem.langkah[step];
  return reply(problem, step + 1, `Bagus! Langkah ${step + 1}: kita ${l.fungsi.toLowerCase()}. ${l.pertanyaan}`);
}
