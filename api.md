# API — Jembatan Fungsi

> Kontrak antarmodul internal (TypeScript), skema data, dan rancangan REST opsional.
> MVP **tidak** memiliki server. §1–4 adalah API internal; §5 adalah rancangan untuk tahap lanjut ⏳.

## 1. `core/math` — parser & substitusi bertahap

```ts
type Expr =
  | { kind: "num"; value: number }
  | { kind: "var"; name: "x" }
  | { kind: "neg"; arg: Expr }
  | { kind: "bin"; op: "+" | "-" | "*" | "/" | "^"; left: Expr; right: Expr };

/** "f(x) = -3x + 2" atau "-3x+2" → AST. Melempar ParseError berbahasa Indonesia. */
function parse(input: string): Expr;

/** Untuk MVP: hanya menerima bentuk linear ax + b (a, b bilangan bulat/pecahan). */
function asLinear(expr: Expr): { a: number; b: number } | null;

type StepKind = "substitute" | "multiply" | "add" | "result";

interface SubstStep {
  kind: StepKind;
  /** Teks tampilan, mis. "−3 × (−2)" */
  display: string;
  /** Jawaban yang diharapkan pada langkah ini */
  expected: number;
  /** Petunjuk konsep yang relevan, mis. "neg_times_neg" */
  skillTag?: SkillTag;
}

interface Evaluation {
  x: number;
  steps: SubstStep[];
  y: number;
}

/** Hitung f(x) untuk setiap anggota domain beserta langkahnya. */
function evaluateSteps(expr: Expr, domain: number[]): Evaluation[];

type SkillTag = "neg_times_pos" | "neg_times_neg" | "add_negative" | "subtract" | "large_number";
```

**Contoh**

```ts
evaluateSteps(parse("-3x + 2"), [-2])
// → [{ x: -2, y: 8, steps: [
//      { kind:"substitute", display:"−3 × (−2) + 2", expected: NaN },
//      { kind:"multiply",   display:"−3 × (−2)", expected: 6, skillTag:"neg_times_neg" },
//      { kind:"add",        display:"6 + 2",     expected: 8 },
//      { kind:"result",     display:"(−2, 8)",   expected: 8 } ] }]
```

## 2. `core/relation`

```ts
type Pair = [number | string, number | string];

interface RelationInfo {
  domain: Value[];        // himpunan A (diberikan)
  codomain: Value[];      // himpunan B (diberikan)
  range: Value[];         // anggota B yang kena panah, urut sesuai B
  isFunction: boolean;
  /** Alasan bila bukan fungsi */
  violations: Array<
    | { type: "no_image"; x: Value }          // anggota A tanpa pasangan
    | { type: "multiple_images"; x: Value; ys: Value[] }
  >;
}

type Value = number | string;

function analyze(domain: Value[], codomain: Value[], pairs: Pair[]): RelationInfo;

/** Cek kewajaran (F8): apakah semua jawaban range ada di kodomain? */
function checkRangeSubset(answer: Value[], codomain: Value[]): { ok: boolean; outside: Value[] };

/** Diagnosis miskonsepsi dari jawaban range siswa. */
function diagnoseRangeAnswer(answer: Value[], info: RelationInfo):
  | { type: "correct" }
  | { type: "codomain_as_range" }  // IL01: memasukkan anggota kodomain tanpa panah
  | { type: "domain_as_range" }
  | { type: "missing"; values: Value[] }
  | { type: "extra"; values: Value[] };
```

## 3. `core/notation` — penerjemah bahasa santai (F4)

```ts
interface NotationToken {
  symbol: string;            // "∈", "{", "|", "≤", "R" ...
  start: number; end: number;// posisi di string sumber
  glossKey: string;          // kunci ke content/notation/glossary.json
}

function tokenize(source: string): NotationToken[];

/** {x | x < 5, x ∈ R} → "Kumpulan semua angka x dengan syarat x lebih kecil dari 5 ..." */
function toCasual(source: string): { sentence: string; tokens: NotationToken[] };
```

`content/notation/glossary.json`

```json
{
  "member_of": { "symbol": "∈", "formal": "anggota dari", "casual": "termasuk di dalam", "validated": false },
  "such_that": { "symbol": "|", "formal": "dengan syarat", "casual": "dengan syarat", "validated": false }
}
```

`validated` diubah menjadi `true` hanya setelah ditinjau ahli materi.

## 4. `core/hints`, `core/adaptive`, dan telemetri

```ts
interface HintRequest {
  itemId: string;
  stepIndex: number;
  wrongAttempts: number;
  learnerMastery: number;   // 0..1 dari core/adaptive
  requested: boolean;       // siswa menekan tombol hint
}

interface HintResponse {
  level: 0 | 1 | 2 | 3;     // 0 = belum perlu hint
  text: string;
  autoOffered: boolean;     // ditawarkan otomatis setelah 2x salah
}

function nextHint(req: HintRequest, item: Item): HintResponse;

/** Diagnostik → jalur belajar */
function planPath(diagnostic: DiagnosticResult): { modules: string[]; warmups: string[] };
```

### 4.1 Skema konten: `Item` (bank soal)

```ts
interface Item {
  id: string;                            // "M3-RANGE-007"
  module: string;                        // "M3"
  representation: "arrow" | "pairs" | "table" | "formula" | "graph_discrete" | "graph_continuous" | "story";
  literacy: {
    process: "formulate" | "employ" | "interpret" | "reason";
    context: "personal" | "occupational" | "societal" | "scientific" | "intra_math";
  };
  difficulty: 1 | 2 | 3;
  prompt: string;                        // boleh mengandung notasi; dirender NotationChip
  promptShort?: string;                  // versi ringkas untuk StoryProblem
  given: { domain?: Value[]; codomain?: Value[]; pairs?: Pair[]; formula?: string; options?: string[] };  // options untuk ask "choice"; answer = indeks opsi
  ask: "domain" | "codomain" | "range" | "is_function" | "pairs" | "value" | "choice";
  answer: unknown;
  hints: [string, string, string];       // level 1..3
  misconceptionTargets?: string[];       // mis. ["codomain_as_range"]
  explainPrompt?: string;                // F9
  reviewedBy?: string;                   // inisial validator ahli
}
```

### 4.2 Penyimpanan lokal (Dexie)

| Tabel | Kunci | Isi |
|---|---|---|
| `profile` | `id` | `studentCode`, `classCode`, `consent: boolean`, `createdAt` |
| `progress` | `[studentCode+module]` | `mastery`, `completedItems[]`, `updatedAt` |
| `attempts` | `++id` | `studentCode`, `itemId`, `stepIndex`, `answer`, `correct`, `errorType`, `hintLevel`, `durationMs`, `ts` |
| `events` | `++id` | `studentCode`, `type`, `payload`, `ts` |
| `settings` | `key` | `fontScale`, `reduceMotion`, `enable3D`, `theme` |

### 4.3 Event telemetri

| `type` | `payload` |
|---|---|
| `session_start` / `session_end` | `{ module? }` |
| `item_start` / `item_submit` | `{ itemId, correct, durationMs }` |
| `step_attempt` | `{ itemId, stepIndex, errorType, skillTag }` |
| `hint_shown` | `{ itemId, level, autoOffered }` |
| `notation_open` | `{ glossKey }` |
| `arrow_create` / `arrow_delete` | `{ from, to }` |
| `scene3d_open` / `scene3d_step` | `{ scene }` |
| `load_rating` | `{ module, value }` (skala beban kognitif singkat) |
| `tutor_turn` | `{ problem, step, status, help, offline }` (tanpa teks percakapan) |
| `tutor_ask` | `{ item, sesuai, offline, guarded, signal }` (tanpa teks pertanyaan) |

### 4.4 Ekspor CSV (F14)

```ts
function exportCsv(table: "attempts" | "events" | "progress", filter?: { classCode?: string }): Promise<{ uri: string }>;
```

Kolom pertama selalu `studentCode`. Tidak ada kolom nama.

## 5. Tutor AI — `POST /api/tutor` (D15, aktif)

Fungsi Netlify `netlify/functions/tutor.mjs` → AI gratis, dicoba berurutan: Google Gemini (`GEMINI_API_KEY`, opsional `GEMINI_MODEL`; model lite dicoba dulu, model yang lambat >7 detik dilewati) → Groq (`GROQ_API_KEY`, opsional `GROQ_MODEL`, bawaan `llama-3.3-70b-versatile`) → Pollinations.ai (tanpa kunci; opsional `POLLINATIONS_TOKEN`). Semua kunci hanya di variabel lingkungan Netlify.

```ts
// Permintaan (tanpa kode siswa)
{ problemId?: "T1"|"T2"|"T3"|"T4", customProblem?: string /*≤1500*/, messages: { role: "user"|"tutor", text: string /*≤800*/ }[] /*≤24*/,
  step: number, helpLevel: 0|1|2|3, signal?: "paham"|"bingung"|"terlalu_banyak" }
// Jawaban 200
{ reply: { pesan: string, langkah: number, fase: 1|2|3, fungsi_kognitif: string, alat: string,
           status: "bertanya"|"memberi_petunjuk"|"mengonfirmasi"|"selesai", guarded: boolean }, model: string }
// Mode tanya-jawab (Tanya Kak Jembatan)
{ mode: "tanya", itemId?: string /* soal modul yang sedang dikerjakan */, messages: [...], signal?: ... }
// Jawaban 200
{ reply: { pesan: string, sesuai: boolean /* false = di luar materi */, saran: string /* "M3", "Lab", … */, guarded: boolean }, provider: string, catatan?: string /* alasan penyedia utama dilewati, tanpa kunci */ }
// Galat: 400 (permintaan), 429 (semua penyedia penuh/batas), 502 (AI gagal, + `detail`). GET → { ok, gemini, groq, fallback }.
```

Prompt sistem RMT + Cognitive Load + batas materi (`src/tutor/materi.js`) disusun di server (`src/tutor/prompt.js`). `finalizeReply` mengganti balasan yang membocorkan `jawabanAkhir` sebelum bantuan tingkat 3; `finalizeQna` + `leaksAnswer` (`src/tutor/items.js`) mencegah kebocoran jawaban soal modul. Bila AI gagal, klien memakai mode terpandu (`src/tutor/fallback.js`) atau jawaban dasar (`localAnswer`).

## 6. REST opsional — DIBEKUKAN (keputusan D3: offline + CSV)

Disimpan sebagai rujukan bila suatu saat dibutuhkan. **Jangan diimplementasikan.**

| Metode | Endpoint | Fungsi |
|---|---|---|
| `POST` | `/v1/classes/{classCode}/join` | Siswa bergabung dengan kode kelas → token perangkat |
| `POST` | `/v1/sync/attempts` | Kirim batch `attempts` (idempoten via `clientId`) |
| `POST` | `/v1/sync/events` | Kirim batch `events` |
| `GET` | `/v1/teacher/classes/{classCode}/summary` | Ringkasan mastery & miskonsepsi kelas |
| `GET` | `/v1/teacher/classes/{classCode}/export.csv` | Ekspor data kelas |

Prinsip: offline-first (antrean lokal, kirim saat online), pseudonim (kode siswa), autentikasi guru terpisah.
