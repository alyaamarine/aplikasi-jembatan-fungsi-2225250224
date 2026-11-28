# Arsitektur — Jembatan Fungsi

> Versi 0.1 (draf) · Keputusan bertanda ⏳ menunggu sesi interview

## 1. Keputusan utama

| Keputusan | Pilihan sementara | Alasan |
|---|---|---|
| Pendekatan | **Hibrida web → Android** (Capacitor) ✅ D1 | three.js berjalan natif di web; satu basis kode TypeScript cocok untuk *vibe coding*; bisa dijalankan di browser saat pengembangan |
| UI | **React 19 + JavaScript (JSX, JSDoc) + Vite** ✅ D13 | Ekosistem besar dan paling dikenal AI coding agent; JavaScript sesuai syarat mata kuliah |
| Alat peneliti | **Python**: Pydantic (validator konten), Streamlit + pandas + SciPy (dasbor analisis) ✅ D13 | Tidak masuk APK; berjalan di laptop peneliti, sehingga aplikasi tetap offline |
| Grafik 2D (diagram panah, Kartesius) | **SVG** dirender React | Tajam di semua layar, mudah diberi warna dan label aksesibel, mudah di-hit-test untuk drag |
| Ilustrasi 3D | **three.js** (langsung, tanpa react-three-fiber) | Sesuai permintaan; kontrol penuh atas render-on-demand (hemat baterai) |
| State | **Zustand** | Ringan, sederhana |
| Penyimpanan lokal | **IndexedDB via Dexie** | Log percobaan bisa ribuan baris; kueri untuk ekspor |
| Mesin matematika | **Modul sendiri** (`src/core/math`) | Perlu langkah substitusi yang dapat dijelaskan; pustaka umum hanya memberi hasil akhir |
| Pengujian | Vitest (unit), Playwright (E2E di browser) | — |
| Backend | **Tidak ada**, offline penuh ✅ D3 | Sekolah sering berinternet terbatas; data riset diekspor CSV |
| Perangkat | **Tier otomatis** ✅ D2 | Spesifikasi HP siswa campuran, jadi 3D harus menyesuaikan (§5) |

### Alternatif yang dipertimbangkan

- **Native Kotlin + Jetpack Compose + WebView untuk three.js**: performa UI 2D lebih baik, tapi dua bahasa sekaligus (Kotlin + JS) dan lebih sulit untuk vibe coding.
- **Flutter**: tidak punya three.js; 3D harus lewat WebView atau mesin lain.

## 2. Diagram lapisan

```
┌───────────────────────────────────────────────────────────┐
│  Android (Capacitor shell: WebView + plugin native)        │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  UI Layer (React)                                    │  │
│  │  screens/  ── Beranda, Modul, Latihan, Diagnostik    │  │
│  │  components/                                         │  │
│  │    ArrowDiagram (SVG)  CartesianPlot (SVG)           │  │
│  │    SubstitutionStepper NotationChip  HintPanel       │  │
│  │    StoryProblem        Scene3D (wrapper three.js)    │  │
│  ├─────────────────────────────────────────────────────┤  │
│  │  Domain Layer (TypeScript murni, tanpa React)        │  │
│  │  core/math       parser, evaluator, langkah subst.   │  │
│  │  core/relation   cek fungsi, domain/kodomain/range   │  │
│  │  core/notation   penerjemah notasi → bahasa santai   │  │
│  │  core/hints      mesin hint bertingkat + fading      │  │
│  │  core/adaptive   jalur belajar dari diagnostik       │  │
│  ├─────────────────────────────────────────────────────┤  │
│  │  Data Layer                                          │  │
│  │  content/   bank soal & modul (JSON, tervalidasi)    │  │
│  │  store/     Zustand (sesi) + Dexie (persisten)       │  │
│  │  telemetry/ log event belajar → ekspor CSV           │  │
│  ├─────────────────────────────────────────────────────┤  │
│  │  3D Layer (lazy-loaded chunk)                        │  │
│  │  three/scenes  FunctionMachine, ContextScenes        │  │
│  │  three/engine  renderer, render-on-demand, dispose   │  │
│  └─────────────────────────────────────────────────────┘  │
│  Plugin Capacitor: Filesystem (ekspor CSV), Share,        │
│  Preferences, App (lifecycle), Haptics (opsional)         │
└───────────────────────────────────────────────────────────┘
```

**Aturan dependensi:** `screens → components → core`. `core` **tidak boleh** mengimpor React, three.js, atau Capacitor. Hal ini membuat logika matematika dapat diuji murni.

### Alat Python (di luar APK)

```
content/*.json ──► tools/validate_content.py (Pydantic) ──► lolos? ──► npm run build
                                                                   
APK ──ekspor CSV──► laptop peneliti ──► analisis/app.py (Streamlit)
                                         ├─ stats.py: N-gain, uji-t/Wilcoxon, Aiken's V, kepraktisan
                                         └─ indikator log (miskonsepsi, kesalahan tanda, hint, beban)
```

## 3. Struktur folder (rencana)

```
Aplikasi_Relasi_Fungsi/
├─ README.md  AGENTS.md  prd.md  architecture.md  design.md  api.md  task.md
├─ package.json  vite.config.ts  tsconfig.json  capacitor.config.ts
├─ android/                  # dibuat oleh `npx cap add android`
├─ public/
├─ content/
│  ├─ modules/*.json         # modul belajar
│  ├─ items/*.json           # bank soal
│  └─ notation/glossary.json # kamus notasi → bahasa santai
├─ src/
│  ├─ main.tsx  App.tsx  router.tsx
│  ├─ screens/
│  ├─ components/
│  ├─ core/{math,relation,notation,hints,adaptive}/
│  ├─ three/{engine,scenes}/
│  ├─ store/
│  ├─ telemetry/
│  ├─ theme/tokens.css       # token warna dari design.md
│  └─ types/
└─ tests/{unit,e2e}/
```

## 4. Alur data utama

### 4.1 Generator diagram dari f(x) (F2)

```
Input "f(x) = -3x + 2", domain {-2,-1,0,1,2}
  → core/math.parse()           → AST
  → core/math.evaluateSteps()   → [{x:-2, steps:[...], y:8}, ...]
  → core/relation.fromPairs()   → {domain, codomain, range, isFunction}
  → UI: ArrowDiagram + Table + OrderedPairs (tertaut via selectedId)
  → telemetry.log("generate", {...})
```

### 4.2 Substitusi bertahap (F3)

```
SubstitutionStepper menerima steps[] dari core/math
  → menampilkan 1 langkah, menunggu input siswa
  → core/hints.evaluate(answer, step) → {correct, errorType, hintLevel}
     errorType: "sign" | "multiply" | "add" | "skipped" | "other"
  → bila salah 2x → tawarkan hint (F10)
  → telemetry.log("step_attempt", {...})
```

### 4.3 Siklus hidup scene 3D (F13)

```
Scene3D dipasang (mount) → import() dinamis chunk three
  → buat renderer (antialias sesuai tier perangkat)
  → render HANYA saat ada interaksi atau langkah animasi yang diminta
  → saat unmount / app ke background → dispose geometri, material, renderer
  → bila WebGL gagal atau tier "low" → tampilkan fallback SVG 2D
```

## 5. Tier perangkat

Dideteksi saat start (RAM perkiraan via `navigator.deviceMemory`, uji WebGL, ukuran layar):

| Tier | Kriteria (sementara ⏳) | Perilaku |
|---|---|---|
| high | ≥ 4 GB RAM, WebGL2 | 3D penuh, antialias, pixelRatio ≤ 2 |
| mid | 3 GB | 3D tanpa antialias, pixelRatio 1.5, bayangan mati |
| low | ≤ 2 GB atau WebGL gagal | 3D dimatikan, fallback 2D |

Siswa/guru dapat mematikan 3D secara manual di Pengaturan.

## 6. Penyimpanan & privasi

- Identitas: **kode siswa** (mis. `S-8G-014`) yang diisi guru/peneliti. Nama tidak pernah disimpan.
- Dexie tables: `profile`, `progress`, `attempts`, `events`, `settings` (skema di [api.md](api.md)).
- Ekspor: CSV ke folder Documents via Capacitor Filesystem, lalu dibagikan lewat Share sheet.
- Tidak ada SDK analitik pihak ketiga dan tidak ada iklan.
- Pengecualian jaringan tunggal: **Tutor AI** (D15). Aplikasi → `https://jembatan-fungsi.netlify.app/api/tutor` (Netlify Function, kunci di server) → AI gratis (Gemini → Groq → Pollinations.ai tanpa kunci). Hanya teks percakapan (dan ID soal bila bertanya dari dalam soal) yang dikirim, tanpa kode siswa; tanpa internet berlaku mode terpandu/jawaban dasar lokal. Rincian: [api.md §5](api.md), [privacy.md §9](privacy.md).

## 7. Build & rilis

```
npm run dev            # pengembangan di browser (Chrome DevTools mode perangkat)
npm run test           # Vitest
npm run build          # Vite → dist/
npx cap sync android   # salin dist ke proyek Android
npx cap open android   # buka di Android Studio → build APK/AAB
```

Distribusi: **APK langsung** (D8). Simpan `keystore` rilis di luar repositori dan cadangkan. Kehilangan keystore berarti siswa harus uninstall sebelum bisa memasang versi baru, dan data lokal ikut hilang. Naikkan `versionCode` setiap rilis.

## 8. Perluasan masa depan (bukan MVP)

- Backend sinkronisasi + dasbor guru (mis. Supabase/Firebase). Kontrak endpoint sudah dirancang di [api.md §5](api.md) agar tidak perlu refactor besar.
- Modul fungsi kuadrat dan grafik kontinu penuh.
