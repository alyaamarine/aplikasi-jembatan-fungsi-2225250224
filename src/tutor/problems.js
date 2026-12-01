/**
 * Soal Mathematical Literacy untuk Tutor AI, masing-masing dengan rencana bimbingan RMT
 * (Kinard & Kozulin, 2008): analisis struktural → langkah berurutan, tiap langkah punya
 * fase RMT, fungsi kognitif (Tabel 4.1), alat psikologis, pertanyaan pemandu, dan 3 tingkat bantuan.
 *
 * Konteks sengaja berbeda dari instrumen tes (lihat validator & instrumen/).
 * `kunci` dan `jawabanAkhir` hanya untuk tutor; tidak pernah ditampilkan sebelum bantuan tingkat 3.
 */

/** Fase RMT (bab 5): I Pengembangan kognitif · II Konten sebagai proses · III Konstruksi konsep. */
export const FASE = {
  1: 'Fase I · Pengembangan kognitif',
  2: 'Fase II · Konten sebagai proses',
  3: 'Fase III · Konstruksi konsep',
};

export const INDIKATOR = {
  reasoning: 'Mathematical Reasoning',
  formulating: 'Formulating Situations Mathematically',
  employing: 'Employing Concepts, Facts, and Procedures',
  interpreting: 'Interpreting, Applying, and Evaluating Outcomes',
};

export const PROBLEMS = [
  {
    id: 'T1',
    indikator: 'reasoning',
    judul: 'Jadwal Piket Kelas',
    soal:
      'Lima siswa (Ani, Beni, Cici, Dodi, Eka) akan dibagi ke hari piket Senin–Jumat. Ada tiga usulan:\n' +
      '• Usulan A: Ani–Senin, Beni–Selasa, Cici–Selasa, Dodi–Kamis, Eka–Jumat.\n' +
      '• Usulan B: Ani–Senin, Beni–Rabu, Beni–Kamis, Cici–Selasa, Dodi–Jumat, Eka–Senin.\n' +
      '• Usulan C: Ani–Senin, Beni–Selasa, Cici–Rabu, Eka–Jumat (Dodi belum dapat hari).\n' +
      'Usulan mana yang merupakan fungsi dari himpunan siswa ke himpunan hari? Berikan alasan matematis.',
    konsepInti: ['relasi', 'syarat fungsi: setiap anggota domain tepat satu pasangan'],
    jawabanAkhir: ['usulan a'],
    langkah: [
      {
        fase: 1, fungsi: 'Mendefinisikan masalah', alat: 'Bahasa matematika',
        tujuan: 'Siswa menyebut apa yang ditanyakan dan menamai domain (siswa) serta kodomain (hari).',
        pertanyaan: 'Sebelum memilih, apa sebenarnya yang ditanyakan soal ini? Himpunan mana yang menjadi domain, dan mana kodomain?',
        bantuan: [
          'Fungsinya "dari himpunan siswa ke himpunan hari". Kata "dari" menunjuk himpunan asal.',
          'Domain = himpunan asal panah. Himpunan apa yang disebut setelah kata "dari"?',
          'Domain = {Ani, Beni, Cici, Dodi, Eka}; kodomain = {Senin, Selasa, Rabu, Kamis, Jumat}.',
        ],
        kunci: 'Domain = siswa, kodomain = hari; ditanya usulan mana yang fungsi.',
      },
      {
        fase: 1, fungsi: 'Mencari secara sistematis', alat: 'Tabel / diagram panah',
        tujuan: 'Siswa memeriksa setiap siswa satu per satu: berapa hari yang ia dapat di tiap usulan.',
        pertanyaan: 'Coba periksa satu per satu: di setiap usulan, berapa hari yang didapat masing-masing siswa? Tabel kecil bisa membantu.',
        bantuan: [
          'Buat tabel: baris = nama siswa, kolom = Usulan A, B, C. Isi dengan banyaknya hari.',
          'Lihat Beni di Usulan B dan Dodi di Usulan C. Berapa hari yang mereka dapat?',
          'Usulan A: semua siswa 1 hari. Usulan B: Beni 2 hari. Usulan C: Dodi 0 hari.',
        ],
        kunci: 'A: semua tepat 1; B: Beni 2 hari; C: Dodi 0 hari.',
      },
      {
        fase: 2, fungsi: 'Membandingkan', alat: 'Syarat fungsi',
        tujuan: 'Siswa membandingkan temuan dengan syarat fungsi.',
        pertanyaan: 'Apa syarat sebuah relasi disebut fungsi? Bandingkan syarat itu dengan temuanmu di setiap usulan.',
        bantuan: [
          'Ingat kalimat kuncinya: "setiap anggota domain …"',
          'Syaratnya: setiap anggota domain punya TEPAT SATU pasangan. "Tepat satu" berarti tidak boleh 0 dan tidak boleh 2.',
          'A memenuhi; B gagal karena Beni punya 2 pasangan; C gagal karena Dodi tidak punya pasangan.',
        ],
        kunci: 'Hanya A memenuhi syarat tepat satu pasangan.',
      },
      {
        fase: 3, fungsi: 'Memberikan bukti logis', alat: 'Bahasa matematika',
        tujuan: 'Siswa menyimpulkan dengan alasan matematis yang lengkap.',
        pertanyaan: 'Jadi usulan mana yang kamu pilih? Tuliskan kesimpulanmu beserta bukti logisnya dalam satu atau dua kalimat.',
        bantuan: [
          'Kesimpulan yang baik menyebut pilihan DAN alasan untuk menolak usulan lain.',
          'Pola: "Usulan … adalah fungsi karena …, sedangkan … bukan fungsi karena …"',
          'Usulan A adalah fungsi karena setiap siswa tepat satu hari; B bukan (Beni dua hari), C bukan (Dodi tidak dapat hari). Cici dan Beni sama-sama Selasa itu boleh.',
        ],
        kunci: 'Usulan A, dengan alasan syarat fungsi.',
      },
      {
        fase: 3, fungsi: 'Merefleksi aktivitas matematis', alat: 'Jurnal RMT',
        tujuan: 'Transendensi: siswa menamai fungsi kognitif yang dipakai dan mencari contoh fungsi lain di kehidupannya.',
        pertanyaan: 'Fungsi kognitif apa saja yang barusan kamu pakai? Sebutkan satu contoh lain di sekitarmu yang juga merupakan fungsi.',
        bantuan: [
          'Ingat langkahmu: menentukan apa yang ditanya, memeriksa satu per satu, lalu membandingkan dengan syarat.',
          'Contoh fungsi: setiap siswa punya tepat satu nomor absen.',
          'Fungsi kognitif: mendefinisikan masalah, mencari sistematis, membandingkan, memberi bukti logis.',
        ],
        kunci: 'Refleksi terbuka.',
      },
    ],
  },
  {
    id: 'T2',
    indikator: 'formulating',
    judul: 'Paket Data Internet',
    soal:
      'Sebuah layanan internet mengenakan biaya pendaftaran Rp15.000 ditambah Rp3.000 untuk setiap GB data yang dipakai. ' +
      'Bulan ini Sinta memakai 8 GB. Buatlah model matematika (fungsi biaya) dari situasi ini, lalu tentukan biaya yang dibayar Sinta.',
    konsepInti: ['variabel', 'model fungsi linear', 'substitusi'],
    jawabanAkhir: ['39.000', '39000'],
    langkah: [
      {
        fase: 1, fungsi: 'Mencari secara sistematis', alat: 'Daftar diketahui–ditanya',
        tujuan: 'Siswa memilah informasi relevan: biaya tetap, biaya per GB, pemakaian, yang ditanya.',
        pertanyaan: 'Informasi apa saja yang diketahui, dan apa yang ditanyakan? Tulis dalam daftar singkat.',
        bantuan: [
          'Cari bilangan di soal dan beri nama: biaya apa masing-masing?',
          'Ada biaya yang dibayar sekali saja dan biaya yang bergantung pada banyak GB.',
          'Diketahui: biaya awal Rp15.000, Rp3.000/GB, pemakaian 8 GB. Ditanya: model fungsi dan biaya Sinta.',
        ],
        kunci: 'Rp15.000 tetap, Rp3.000/GB, 8 GB; ditanya model dan biaya.',
      },
      {
        fase: 1, fungsi: 'Memberi label (labeling)', alat: 'Simbol / variabel',
        tujuan: 'Siswa menentukan besaran dan memberi nama variabel.',
        pertanyaan: 'Besaran mana yang berubah-ubah? Beri nama variabelnya: x untuk apa, dan f(x) untuk apa?',
        bantuan: [
          'Yang berubah dari bulan ke bulan adalah banyaknya GB yang dipakai.',
          'x = banyak GB (masukan); f(x) = biaya total (keluaran).',
          'x = banyak GB data, f(x) = biaya total dalam rupiah.',
        ],
        kunci: 'x = GB, f(x) = biaya.',
      },
      {
        fase: 2, fungsi: 'Membentuk relasi fungsional', alat: 'Tabel → rumus',
        tujuan: 'Siswa menyusun rumus fungsi, boleh lewat tabel 1 GB, 2 GB, 3 GB.',
        pertanyaan: 'Berapa biayanya kalau memakai 1 GB? 2 GB? Dari pola itu, tuliskan rumus f(x).',
        bantuan: [
          'Biaya 1 GB = 15.000 + 3.000. Biaya 2 GB = 15.000 + 3.000 + 3.000.',
          'Bagian yang tetap: 15.000. Bagian yang berulang: 3.000 sebanyak x kali.',
          'f(x) = 3.000x + 15.000.',
        ],
        kunci: 'f(x) = 3000x + 15000.',
      },
      {
        fase: 2, fungsi: 'Menganalisis–mengintegrasi', alat: 'Substitusi bertahap',
        tujuan: 'Siswa menyubstitusi x = 8 langkah demi langkah.',
        pertanyaan: 'Sekarang gunakan rumusmu untuk Sinta. x-nya berapa? Hitung pelan-pelan, satu langkah dulu.',
        bantuan: [
          'Ganti x dengan 8: f(8) = 3.000 × 8 + 15.000.',
          'Kalikan dulu: 3.000 × 8 = ….',
          'f(8) = 24.000 + 15.000 = 39.000.',
        ],
        kunci: 'f(8) = 39.000.',
      },
      {
        fase: 3, fungsi: 'Memberikan bukti logis', alat: 'Bahasa matematika',
        tujuan: 'Siswa menulis kesimpulan dalam konteks dan memeriksa kewajaran.',
        pertanyaan: 'Tuliskan kesimpulan dalam kalimat sesuai konteks soal. Apakah hasilnya masuk akal? Mengapa?',
        bantuan: [
          'Kalimat kesimpulan menyebut siapa, berapa GB, dan berapa rupiah.',
          'Cek kewajaran: biaya pasti lebih dari biaya awal Rp15.000.',
          'Jadi, biaya internet Sinta bulan ini Rp39.000. Masuk akal karena lebih dari Rp15.000 dan 8 GB × Rp3.000 = Rp24.000.',
        ],
        kunci: 'Biaya Sinta Rp39.000.',
      },
    ],
  },
  {
    id: 'T3',
    indikator: 'employing',
    judul: 'Tiket Rombongan Kebun Binatang',
    soal:
      'Biaya kunjungan rombongan ke kebun binatang dinyatakan dengan f(x) = 6.000x + 10.000, dengan x = banyak anggota rombongan ' +
      '(Rp10.000 adalah biaya pemandu).\n' +
      'a. Tentukan range fungsi jika domainnya {5, 10, 15, 20}.\n' +
      'b. Sebuah rombongan membayar Rp160.000. Berapa banyak anggotanya?',
    konsepInti: ['domain', 'range', 'persamaan linear'],
    jawabanAkhir: ['40.000, 70.000, 100.000, 130.000', 'x = 25', '25 orang'],
    langkah: [
      {
        fase: 1, fungsi: 'Mendefinisikan masalah', alat: 'Bahasa matematika',
        tujuan: 'Siswa membedakan dua pertanyaan: a mencari keluaran (range), b mencari masukan (x).',
        pertanyaan: 'Soal ini punya dua bagian. Pada bagian a, yang dicari masukan atau keluaran? Bagaimana dengan bagian b?',
        bantuan: [
          'Range = himpunan keluaran (hasil f(x)).',
          'Bagian a: x diketahui, f(x) dicari. Bagian b: f(x) diketahui, x dicari.',
          'a mencari keluaran untuk setiap anggota domain; b mencari masukan x dari keluaran 160.000.',
        ],
        kunci: 'a: keluaran; b: masukan.',
      },
      {
        fase: 2, fungsi: 'Membentuk relasi', alat: 'Tabel x–f(x)',
        tujuan: 'Siswa menghitung f(x) untuk setiap anggota domain dengan tabel.',
        pertanyaan: 'Buat tabel x dan f(x). Mulai dari x = 5 saja dulu: berapa f(5)?',
        bantuan: [
          'f(5) = 6.000 × 5 + 10.000. Kalikan dulu.',
          'f(5) = 30.000 + 10.000. Lanjutkan untuk 10, 15, 20 dengan cara yang sama.',
          'f(5)=40.000, f(10)=70.000, f(15)=100.000, f(20)=130.000.',
        ],
        kunci: '40.000; 70.000; 100.000; 130.000.',
      },
      {
        fase: 2, fungsi: 'Mempertahankan konstansi', alat: 'Tabel (selisih)',
        tujuan: 'Siswa melihat pola: tiap x naik 5, f(x) naik 30.000 (yang tetap: pertambahannya).',
        pertanyaan: 'Lihat tabelmu. Apa yang berubah dan apa yang tetap sama setiap x naik 5? Lalu tuliskan range-nya.',
        bantuan: [
          'Hitung selisih dua hasil yang berurutan.',
          'Setiap x naik 5, f(x) selalu naik 30.000. Range = himpunan semua hasil.',
          'Range = {40.000, 70.000, 100.000, 130.000}.',
        ],
        kunci: 'Range {40.000, 70.000, 100.000, 130.000}.',
      },
      {
        fase: 2, fungsi: 'Menganalisis–mengintegrasi', alat: 'Persamaan',
        tujuan: 'Siswa menyelesaikan 6.000x + 10.000 = 160.000 dengan operasi kebalikan.',
        pertanyaan: 'Untuk bagian b, tuliskan persamaannya. Apa langkah pertama untuk "membuka" persamaan itu?',
        bantuan: [
          'Persamaan: 6.000x + 10.000 = 160.000.',
          'Kurangi kedua ruas dengan 10.000 dulu, baru bagi dengan 6.000.',
          '6.000x = 150.000, jadi x = 25.',
        ],
        kunci: 'x = 25.',
      },
      {
        fase: 3, fungsi: 'Memberikan bukti logis', alat: 'Substitusi balik',
        tujuan: 'Siswa memeriksa jawaban dengan substitusi balik dan menyimpulkan dengan satuan.',
        pertanyaan: 'Bagaimana kamu bisa membuktikan bahwa jawabanmu untuk b benar? Tulis kesimpulan lengkap dengan satuannya.',
        bantuan: [
          'Masukkan kembali jawabanmu ke rumus f(x).',
          'Hitung f(jawabanmu). Apakah hasilnya 160.000?',
          'f(25) = 150.000 + 10.000 = 160.000 ✓. Jadi rombongan itu terdiri atas 25 orang.',
        ],
        kunci: '25 orang, terbukti f(25)=160.000.',
      },
    ],
  },
  {
    id: 'T4',
    indikator: 'interpreting',
    judul: 'Baterai Ponsel',
    soal:
      'Baterai ponsel Raka penuh (100%). Saat dipakai menonton video, baterainya berkurang 8% setiap jam. ' +
      'Raka menghitung dengan B(t) = 100 − 8t dan menyimpulkan: "Setelah 15 jam, baterai tinggal −20%." ' +
      'Apakah kamu setuju? Tentukan domain dan range yang masuk akal, lalu jelaskan alasanmu.',
    konsepInti: ['domain kontekstual', 'range kontekstual', 'kewajaran hasil'],
    jawabanAkhir: ['12,5', '12.5', '0 ≤ t ≤ 12'],
    langkah: [
      {
        fase: 1, fungsi: 'Mendefinisikan masalah', alat: 'Bahasa matematika',
        tujuan: 'Siswa memahami bahwa yang diminta adalah MENILAI hasil Raka, bukan sekadar menghitung.',
        pertanyaan: 'Apa yang sebenarnya diminta soal ini: menghitung, atau menilai pekerjaan Raka? Apa arti t dan B(t)?',
        bantuan: [
          'Perhatikan kalimat "Apakah kamu setuju?"',
          't = lama pemakaian (jam), B(t) = sisa baterai (%). Kita diminta menilai kesimpulan Raka.',
          'Tugasnya menilai kewajaran hasil −20% dan menentukan domain–range yang masuk akal.',
        ],
        kunci: 'Menilai kewajaran; t = jam, B = persen.',
      },
      {
        fase: 2, fungsi: 'Menganalisis–mengintegrasi', alat: 'Substitusi bertahap',
        tujuan: 'Siswa memeriksa perhitungan Raka.',
        pertanyaan: 'Periksa hitungan Raka: berapa B(15)? Tulis langkahnya.',
        bantuan: [
          'B(15) = 100 − 8 × 15. Kalikan dulu.',
          '8 × 15 = 120, lalu 100 − 120.',
          'B(15) = −20. Hitungannya benar secara aljabar.',
        ],
        kunci: 'B(15) = −20, hitungan benar.',
      },
      {
        fase: 3, fungsi: 'Berpikir inferensial-hipotetis', alat: 'Konteks nyata',
        tujuan: 'Siswa menilai kewajaran: persen baterai tidak mungkin negatif.',
        pertanyaan: 'Hitungannya benar, tetapi apakah −20% masuk akal untuk baterai sungguhan? Mengapa?',
        bantuan: [
          'Bayangkan layar ponselmu. Pernahkah baterai menunjukkan angka di bawah 0%?',
          'Baterai paling rendah 0%, lalu ponsel mati. Jadi rumus tidak berlaku lagi setelah baterai habis.',
          'Tidak masuk akal: baterai minimal 0%; setelah habis, ponsel mati.',
        ],
        kunci: 'Tidak masuk akal; minimal 0%.',
      },
      {
        fase: 3, fungsi: 'Mempertahankan konstansi', alat: 'Garis bilangan / persamaan',
        tujuan: 'Siswa menentukan kapan baterai habis, lalu domain dan range yang masuk akal.',
        pertanyaan: 'Kapan baterai tepat habis (B(t) = 0)? Dari situ, tentukan domain dan range yang masuk akal.',
        bantuan: [
          'Selesaikan 100 − 8t = 0.',
          '8t = 100, jadi t = 100 : 8. Domain: dari 0 sampai saat baterai habis. Range: dari 0% sampai 100%.',
          't = 12,5 jam. Domain 0 ≤ t ≤ 12,5; range 0 ≤ B(t) ≤ 100.',
        ],
        kunci: 'Domain 0 ≤ t ≤ 12,5; range 0 ≤ B ≤ 100.',
      },
      {
        fase: 3, fungsi: 'Memberikan bukti logis', alat: 'Bahasa matematika',
        tujuan: 'Siswa mengambil keputusan dan menjelaskannya dalam konteks; transendensi ke situasi lain.',
        pertanyaan: 'Jadi, setuju atau tidak dengan Raka? Tulis keputusanmu beserta alasannya. Situasi lain apa yang juga punya batas seperti ini?',
        bantuan: [
          'Sebutkan keputusanmu, lalu kaitkan dengan saat baterai habis.',
          'Pola: "Saya tidak setuju karena baterai habis setelah … jam, sehingga setelah 15 jam baterai …"',
          'Tidak setuju: baterai habis setelah 12,5 jam, jadi setelah 15 jam baterai 0% (ponsel mati), bukan −20%.',
        ],
        kunci: 'Tidak setuju; 0%, bukan −20%.',
      },
    ],
  },
];

export const getProblem = (id) => PROBLEMS.find((p) => p.id === id) ?? null;
