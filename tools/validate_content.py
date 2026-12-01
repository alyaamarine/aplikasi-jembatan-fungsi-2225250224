"""
Validator bank soal & kamus notasi Jembatan Fungsi (Python + Pydantic).

Memeriksa content/*.json sebelum dibangun menjadi APK:
  - struktur sesuai skema `Item` (api.md §4.1)
  - label literasi wajib ada
  - kunci jawaban range dihitung ulang dari rumus/pasangan
  - soal range wajib memuat anggota kodomain yang BUKAN range (miskonsepsi IL01)
  - konteks soal tidak boleh sama dengan butir pre/post-test (instrumen/)
  - rumus, notasi domain, dan himpunan range tes tidak boleh muncul di modul, soal, Lab, Kamus, atau Tutor
  - ringkasan sebaran soal dibandingkan dengan kisi-kisi di content.md §5

Pakai:  .venv\\Scripts\\python tools\\validate_content.py
"""
from __future__ import annotations

import ast
import json
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Literal, Optional, Union

from pydantic import BaseModel, Field, ValidationError, field_validator, model_validator

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"

Value = Union[int, float, str]

# Konteks yang dipakai di instrumen pre/post-test — tidak boleh muncul di latihan.
TEST_CONTEXTS = [
    "rental sepeda", "sewa sepeda", "kostum", "parkir", "penitipan tas", "loker",
    "pendingin", "freezer", "pulpen", "buku tulis",
]

# Rumus ax + b, notasi domain, dan himpunan range di pre/post-test (kisi-kisi di instrumen/).
TEST_FORMULAS = {
    (5000, 10000), (8000, 0), (1000, 1000), (-3, 2), (3000, 0),   # pre-test 1–4
    (4000, 12000), (7000, 0), (2000, 1000), (-4, 3), (4000, 0),   # post-test 1–4
}
TEST_DOMAIN_NOTATION = re.compile(r"0\s*(?:≤|<=)\s*x\s*(?:≤|<=)\s*5(?!\d)")
TEST_RANGES = [
    {15000, 20000, 25000, 30000}, {8000, 16000, 24000, 32000}, {2000, 3000, 4000, 5000, 6000},
    {-13, -10, -7, -4, -1, 2}, {3000, 6000, 9000, 12000},
    {16000, 20000, 24000, 28000, 32000}, {7000, 14000, 21000, 28000, 35000}, {3000, 5000, 7000, 9000},
    {-17, -13, -9, -5, -1, 3}, {4000, 8000, 12000},
]
# Berkas yang isinya bisa dilihat siswa.
STUDENT_FILES = ["content/**/*.json", "src/screens/*.jsx", "src/components/*.jsx", "src/three/*.js", "src/tutor/*.js"]

BLUEPRINT = {"M1": 8, "M2": 8, "M3": 8, "M4": 8, "M5": 8, "M6": 8}


# ---------- evaluator rumus aman (tanpa eval bebas) ----------
def _normalize(src: str) -> str:
    s = re.sub(r"^\s*[fgh]\s*\(\s*x\s*\)\s*=\s*", "", src)
    s = s.replace("−", "-").replace("×", "*").replace("·", "*").replace(":", "/").replace("^", "**")
    s = s.replace(" ", "")
    s = re.sub(r"(\d)(x|\()", r"\1*\2", s)
    s = re.sub(r"(x|\))(\d|x|\()", r"\1*\2", s)
    return s


_ALLOWED = (ast.Expression, ast.BinOp, ast.UnaryOp, ast.Constant, ast.Name, ast.Add, ast.Sub,
            ast.Mult, ast.Div, ast.Pow, ast.USub, ast.UAdd, ast.Load)


def evaluate(formula: str, x: float) -> float:
    tree = ast.parse(_normalize(formula), mode="eval")
    for node in ast.walk(tree):
        if not isinstance(node, _ALLOWED) or (isinstance(node, ast.Name) and node.id != "x"):
            raise ValueError(f"rumus tidak didukung: {formula!r}")
    value = eval(compile(tree, "<rumus>", "eval"), {"__builtins__": {}}, {"x": x})  # noqa: S307 (AST sudah disaring)
    return round(value, 9)


# ---------- skema ----------
class Literacy(BaseModel):
    process: Literal["formulate", "employ", "interpret", "reason"]
    context: Literal["personal", "occupational", "societal", "scientific", "intra_math"]


class Given(BaseModel):
    domain: Optional[list[Value]] = None
    codomain: Optional[list[Value]] = None
    pairs: Optional[list[tuple[Value, Value]]] = None
    formula: Optional[str] = None
    options: Optional[list[str]] = None
    segment: Optional[list[float]] = None
    x: Optional[float] = None


class Item(BaseModel):
    id: str = Field(pattern=r"^(M[1-6]|D0|W0)-[A-Z]+-\d{3}$")
    module: Literal["M1", "M2", "M3", "M4", "M5", "M6", "D0", "W0"]
    representation: Literal["arrow", "pairs", "table", "formula", "graph_discrete", "graph_continuous", "story", "number"]
    literacy: Literacy
    difficulty: Literal[1, 2, 3]
    prompt: str = Field(min_length=5)
    promptShort: Optional[str] = None
    given: Given
    ask: Literal["domain", "codomain", "range", "is_function", "pairs", "value", "choice", "draw"]
    answer: Union[list[Value], bool, int, float, str, list[tuple[Value, Value]]]
    hints: list[str] = Field(min_length=3, max_length=3)
    misconceptionTargets: list[str] = []
    explainPrompt: Optional[str] = None
    reviewedBy: Optional[str] = None

    @field_validator("hints")
    @classmethod
    def hints_not_empty(cls, v: list[str]) -> list[str]:
        if any(not h.strip() for h in v):
            raise ValueError("ketiga hint wajib diisi")
        return v

    @model_validator(mode="after")
    def check(self) -> "Item":
        if not self.id.startswith(self.module):
            raise ValueError(f"id {self.id} tidak cocok dengan modul {self.module}")
        if self.representation == "story" and not self.promptShort:
            raise ValueError("soal cerita wajib punya promptShort (mode Ringkas, F7)")
        if len(self.prompt.split()) > 60:
            raise ValueError("prompt lebih dari 60 kata")
        return self


class Gloss(BaseModel):
    symbol: str
    formal: str
    casual: str
    validated: bool


# ---------- pemeriksaan semantik ----------
def computed_pairs(item: Item) -> Optional[list[tuple[Value, Value]]]:
    g = item.given
    if g.pairs is not None:
        return [tuple(p) for p in g.pairs]
    if g.formula and g.domain is not None:
        return [(x, evaluate(g.formula, x)) for x in g.domain]  # type: ignore[arg-type]
    return None


def norm(v: Value) -> Value:
    if isinstance(v, float) and v.is_integer():
        return int(v)
    return v


def semantic_errors(item: Item) -> list[str]:
    errs: list[str] = []
    text = f"{item.prompt} {item.promptShort or ''}".lower()
    for ctx in TEST_CONTEXTS:
        if ctx in text:
            errs.append(f"memakai konteks '{ctx}' yang sudah dipakai di instrumen tes")
    if item.ask == "choice":
        opts = item.given.options or []
        if len(opts) < 2:
            errs.append("soal pilihan butuh minimal 2 given.options")
        if not isinstance(item.answer, int) or isinstance(item.answer, bool) or not 0 <= item.answer < len(opts):
            errs.append("answer soal pilihan harus indeks opsi (0, 1, 2, …)")
    if item.ask == "draw":
        g = item.given
        if g.domain is None or g.codomain is None or not isinstance(item.answer, list):
            errs.append("soal gambar panah butuh given.domain, given.codomain, dan answer berupa daftar pasangan")
        else:
            dom, cod = {norm(v) for v in g.domain}, {norm(v) for v in g.codomain}
            for p in item.answer:
                if not (isinstance(p, (list, tuple)) and len(p) == 2 and norm(p[0]) in dom and norm(p[1]) in cod):
                    errs.append(f"panah {p} tidak dari domain ke kodomain")
    if item.ask == "is_function":
        pairs = computed_pairs(item)
        if not isinstance(item.answer, bool):
            errs.append("answer soal fungsi/bukan harus true/false")
        elif pairs is not None and item.given.domain is not None:
            counts = Counter(norm(x) for x, _ in {(norm(a), norm(b)) for a, b in pairs})
            is_fn = all(counts.get(norm(x), 0) == 1 for x in item.given.domain)
            if is_fn != item.answer:
                errs.append(f"kunci fungsi={item.answer} tetapi hasil cek pasangan = {is_fn}")
    if item.ask == "value":
        if item.given.formula is None:
            errs.append("soal isian angka butuh given.formula untuk mengecek kunci")
        else:
            got = evaluate(item.given.formula, item.given.x or 0)
            if norm(got) != norm(item.answer):
                errs.append(f"kunci {item.answer} ≠ hasil hitung {got}")
    if item.ask == "domain":
        pairs = computed_pairs(item)
        if pairs is not None and isinstance(item.answer, list):
            if {norm(x) for x, _ in pairs} != {norm(v) for v in item.answer}:
                errs.append("kunci domain tidak cocok dengan pasangan")
    if item.ask == "range":
        pairs = computed_pairs(item)
        if pairs is None:
            errs.append("soal range butuh given.pairs atau given.formula + given.domain")
        else:
            rng = {norm(y) for _, y in pairs}
            ans = {norm(v) for v in item.answer} if isinstance(item.answer, list) else set()
            if rng != ans:
                errs.append(f"kunci range {sorted(ans, key=str)} ≠ hasil hitung {sorted(rng, key=str)}")
            cod = item.given.codomain
            if cod is not None:
                outside = rng - {norm(c) for c in cod}
                if outside:
                    errs.append(f"hasil {sorted(outside, key=str)} tidak ada di kodomain")
                if item.module in {"M3", "M4", "M5", "M6"} and not ({norm(c) for c in cod} - rng):
                    errs.append("kodomain wajib punya ≥1 anggota yang bukan range (sasaran miskonsepsi IL01)")
    return errs


_FORMULA = re.compile(r"(?<![\w.])(-?\s?\d+)\s*x(?!\w)(?:\s*([+-])\s*(\d+)(?![\dx]))?")
_WORKED = re.compile(r"(?<![\w.])(-?\d+)\s*×\s*(?:\(\s*-?\d+\s*\)|\d+)\s*([+-])\s*(\d+)(?!\d|\s*×)")
_SET = re.compile(r"[{\[]([-\d\s,;]+)[}\]]")


def overlaps_with_tests(text: str) -> list[str]:
    """Rumus/notasi/himpunan soal tes yang muncul di teks yang dapat dilihat siswa."""
    s = re.sub(r"(?<=\d)\.(?=\d{3}(?!\d))", "", text.replace("−", "-"))
    found: list[str] = []
    for rx in (_FORMULA, _WORKED):
        for m in rx.finditer(s):
            pair = (int(m.group(1).replace(" ", "")), int((m.group(2) or "+") + (m.group(3) or "0")))
            if pair in TEST_FORMULAS and not (rx is _WORKED and pair[1] == 0):
                found.append(f"rumus tes {pair[0]}x + ({pair[1]}) pada {m.group(0).strip()!r}")
    if TEST_DOMAIN_NOTATION.search(s):
        found.append("notasi domain tes 0 ≤ x ≤ 5")
    for m in _SET.finditer(s):
        nums = {int(n) for n in re.findall(r"-?\d+", m.group(1))}
        if nums in TEST_RANGES:
            found.append(f"himpunan range tes {m.group(0)}")
    return found


def main() -> int:
    problems = 0
    for pattern in STUDENT_FILES:
        for path in sorted(ROOT.glob(pattern)):
            for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
                for msg in overlaps_with_tests(line):
                    problems += 1
                    print(f"✗ {path.relative_to(ROOT)}:{n}: {msg}")
    modules = {m["id"] for m in json.loads((CONTENT / "modules.json").read_text(encoding="utf-8"))}
    modules |= {p.stem for p in (CONTENT / "modules").glob("*.json")}  # termasuk D0 (cek kesiapan) & W0 (pemanasan)

    gloss = json.loads((CONTENT / "notation" / "glossary.json").read_text(encoding="utf-8"))
    unvalidated = 0
    for key, g in gloss.items():
        try:
            unvalidated += not Gloss(**g).validated
        except ValidationError as e:
            problems += 1
            print(f"✗ glossary[{key}]: {e.errors()[0]['msg']}")
    print(f"Kamus notasi: {len(gloss)} simbol, {unvalidated} belum divalidasi ahli")

    items: list[Item] = []
    seen: set[str] = set()
    for path in sorted((CONTENT / "items").glob("*.json")):
        for raw in json.loads(path.read_text(encoding="utf-8")):
            rid = raw.get("id", "?")
            try:
                item = Item(**raw)
            except ValidationError as e:
                problems += 1
                for err in e.errors():
                    loc = ".".join(str(p) for p in err["loc"])
                    print(f"✗ {path.name} {rid} [{loc}]: {err['msg']}")
                continue
            if item.id in seen:
                problems += 1
                print(f"✗ {path.name} {item.id}: id ganda")
            seen.add(item.id)
            if item.module not in modules:
                problems += 1
                print(f"✗ {item.id}: modul {item.module} tidak ada di modules.json")
            for msg in semantic_errors(item):
                problems += 1
                print(f"✗ {path.name} {item.id}: {msg}")
            items.append(item)

    for mpath in sorted((CONTENT / "modules").glob("*.json")):
        mod = json.loads(mpath.read_text(encoding="utf-8"))
        refs = mod.get("practice", []) + mod.get("variation", [])
        for ref in refs:
            if ref not in seen:
                problems += 1
                print(f"✗ {mpath.name}: soal {ref} tidak ada di content/items")
        ex = mod.get("reflect", {}).get("explain")
        if ex and not 0 <= ex.get("correct", -1) < len(ex.get("options", [])):
            problems += 1
            print(f"✗ {mpath.name}: reflect.explain.correct tidak valid")
        if len(mod.get("intro", [])) > 3:
            problems += 1
            print(f"✗ {mpath.name}: pengantar lebih dari 3 layar (content.md §3)")
        print(f"Modul {mod['id']}: {len(refs)} soal dirujuk")

    learn = [i for i in items if i.module.startswith("M")]  # D0/W0 tidak dihitung dalam kisi-kisi
    per_mod = Counter(i.module for i in items)
    per_proc = Counter(i.literacy.process for i in learn)
    per_ctx = Counter(i.literacy.context for i in learn)
    per_diff = {m: Counter(i.difficulty for i in learn if i.module == m) for m in BLUEPRINT}
    print(f"\nButir valid: {len(items)}")
    print("Per modul (terisi / target content.md §5):")
    for m, target in BLUEPRINT.items():
        d = per_diff[m]
        print(f"  {m}: {per_mod.get(m, 0):>2} / {target}   kesulitan 1/2/3 = {d[1]}/{d[2]}/{d[3]}")
    print("Per proses literasi:", dict(per_proc))
    print("Per konteks:", dict(per_ctx))

    if problems:
        print(f"\n{problems} masalah ditemukan.")
        return 1
    print("\n✓ Semua konten lolos pemeriksaan.")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
