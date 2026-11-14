"""
Fungsi statistik untuk tahap Evaluate (evaluation.md §4). Murni pandas/scipy, tanpa Streamlit,
agar bisa diuji dengan pytest dan dipakai ulang di Jupyter.
"""
from __future__ import annotations

import json
import math

import pandas as pd
from scipy import stats

INDICATORS = ["reasoning", "formulating", "employing", "interpreting"]
MAX_TOTAL = 24
MAX_INDICATOR = 6


# ---------- N-gain (Hake) ----------
def hake_category(g: float) -> str:
    if g is None or (isinstance(g, float) and math.isnan(g)):
        return "-"
    if g >= 0.7:
        return "Tinggi"
    if g >= 0.3:
        return "Sedang"
    return "Rendah"


def n_gain(pre: float, post: float, max_score: float = MAX_TOTAL) -> float:
    if max_score - pre == 0:
        return float("nan")
    return (post - pre) / (max_score - pre)


def n_gain_table(df: pd.DataFrame) -> pd.DataFrame:
    """
    df: kolom studentCode, pre_total, post_total, dan opsional pre_<indikator>, post_<indikator>.
    """
    out = df[["studentCode"]].copy()
    out["pre"] = df["pre_total"]
    out["post"] = df["post_total"]
    out["n_gain"] = [n_gain(a, b) for a, b in zip(df["pre_total"], df["post_total"])]
    out["kategori"] = out["n_gain"].map(hake_category)
    for ind in INDICATORS:
        a, b = f"pre_{ind}", f"post_{ind}"
        if a in df and b in df:
            out[f"g_{ind}"] = [n_gain(x, y, MAX_INDICATOR) for x, y in zip(df[a], df[b])]
    return out


def paired_test(pre: pd.Series, post: pd.Series, alpha: float = 0.05) -> dict:
    """Shapiro–Wilk pada selisih → uji-t berpasangan (normal) atau Wilcoxon (tidak normal)."""
    diff = (post - pre).dropna()
    if len(diff) < 3:
        return {"uji": "-", "catatan": "Data kurang dari 3 pasang."}
    sw = stats.shapiro(diff)
    normal = sw.pvalue > alpha
    if normal:
        t = stats.ttest_rel(post, pre, nan_policy="omit")
        res = {"uji": "Uji-t berpasangan", "statistik": float(t.statistic), "p": float(t.pvalue)}
    else:
        w = stats.wilcoxon(post, pre, nan_policy="omit")
        res = {"uji": "Wilcoxon signed-rank", "statistik": float(w.statistic), "p": float(w.pvalue)}
    res.update({"shapiro_p": float(sw.pvalue), "normal": bool(normal), "signifikan": res["p"] < alpha, "n": int(len(diff))})
    return res


# ---------- Aiken's V ----------
def aiken_v(ratings: pd.DataFrame, lo: int = 1, c: int = 5) -> pd.DataFrame:
    """
    ratings: baris = butir/aspek (kolom 'aspek'), kolom lain = skor tiap ahli.
    V = Σ(r − lo) / [n (c − 1)]
    """
    raters = [col for col in ratings.columns if col != "aspek"]
    n = len(raters)
    s = ratings[raters].sub(lo).sum(axis=1)
    out = ratings[["aspek"]].copy() if "aspek" in ratings else pd.DataFrame(index=ratings.index)
    out["V"] = s / (n * (c - 1))
    return out


# ---------- Kepraktisan ----------
def practicality_category(pct: float) -> str:
    if pct > 80:
        return "Sangat praktis"
    if pct > 60:
        return "Praktis"
    if pct > 40:
        return "Cukup praktis"
    return "Kurang praktis"


def practicality(responses: pd.DataFrame, max_per_item: int = 4) -> dict:
    """responses: baris = responden, kolom = butir angket (angka 1..max)."""
    items = responses.select_dtypes("number")
    got = items.to_numpy().sum()
    maximum = items.size * max_per_item
    pct = 100 * got / maximum if maximum else float("nan")
    return {"persentase": pct, "kategori": practicality_category(pct), "responden": len(items)}


# ---------- Indikator log aplikasi (evaluation.md §4.5) ----------
def log_indicators(attempts: pd.DataFrame, events: pd.DataFrame | None = None) -> dict:
    a = attempts.copy()
    res: dict = {"jumlah_percobaan": len(a), "siswa": a["studentCode"].nunique() if len(a) else 0}
    if len(a):
        a["correct"] = a["correct"].astype(str).str.lower().isin(["true", "1"])
        res["persen_benar"] = 100 * a["correct"].mean()
        wrong = a[~a["correct"]]
        res["kesalahan_tanda"] = int((wrong["errorType"] == "sign").sum())
        res["kesalahan_per_jenis"] = wrong["errorType"].value_counts().to_dict()
        if "hintLevel" in a:
            res["persen_dengan_hint_level3"] = 100 * (pd.to_numeric(a["hintLevel"], errors="coerce") >= 3).mean()
    if events is not None and len(events):
        e = events.copy()
        res["buka_kamus"] = int((e["type"] == "notation_open").sum())
        lr = e[e["type"] == "load_rating"]
        if len(lr):
            payload = lr["payload"].map(json.loads)
            lr = lr.assign(module=payload.map(lambda p: p.get("module")), value=payload.map(lambda p: p.get("value")))
            res["beban_per_modul"] = lr.groupby("module")["value"].mean().round(2).to_dict()
    return res
