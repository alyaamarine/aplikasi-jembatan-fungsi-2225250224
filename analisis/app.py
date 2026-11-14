"""
Dasbor Peneliti Jembatan Fungsi (Python + Streamlit).
Jalankan:  .venv\\Scripts\\streamlit run analisis\\app.py
Data tidak dikirim ke mana pun; semuanya diproses di laptop peneliti.
"""
import io
import sys
from pathlib import Path

import pandas as pd
import streamlit as st

sys.path.insert(0, str(Path(__file__).resolve().parent))
import stats as S  # noqa: E402

st.set_page_config(page_title="Dasbor Peneliti · Jembatan Fungsi", page_icon="📊", layout="wide")
st.title("📊 Dasbor Peneliti — Jembatan Fungsi")
st.caption("Analisis tahap Evaluate (ADDIE). Gunakan kode siswa, bukan nama.")


def template(df: pd.DataFrame, name: str, label: str):
    buf = io.StringIO()
    df.to_csv(buf, index=False)
    st.download_button(f"⬇ Unduh templat {label}", buf.getvalue(), file_name=name, mime="text/csv")


def read_csv(label: str, key: str):
    f = st.file_uploader(label, type="csv", key=key)
    return pd.read_csv(f) if f else None


tab_gain, tab_aiken, tab_prak, tab_log = st.tabs(["📈 N-gain Literasi", "✅ Validitas (Aiken's V)", "👍 Kepraktisan", "📱 Log Aplikasi"])

with tab_gain:
    st.subheader("Peningkatan literasi matematika (pre-test → post-test)")
    st.write("Skor maksimum total **24**; per indikator **6** (Reasoning, Formulating, Employing, Interpreting).")
    cols = ["studentCode", "pre_total", "post_total"] + [f"{p}_{i}" for p in ("pre", "post") for i in S.INDICATORS]
    template(pd.DataFrame([["S-8G-001", 8, 17, 2, 2, 2, 2, 5, 4, 4, 4]], columns=cols), "templat_pre_post.csv", "pre/post")
    df = read_csv("Unggah CSV nilai pre/post", "gain")
    if df is not None:
        tbl = S.n_gain_table(df)
        c1, c2, c3 = st.columns(3)
        mean_g = tbl["n_gain"].mean()
        c1.metric("Rata-rata N-gain", f"{mean_g:.2f}", S.hake_category(mean_g))
        c2.metric("Rata-rata pre", f"{tbl['pre'].mean():.2f}")
        c3.metric("Rata-rata post", f"{tbl['post'].mean():.2f}")
        st.dataframe(tbl, width="stretch")
        st.bar_chart(tbl["kategori"].value_counts())
        g_cols = [c for c in tbl.columns if c.startswith("g_")]
        if g_cols:
            st.write("**Rata-rata N-gain per indikator**")
            st.bar_chart(tbl[g_cols].mean().rename(lambda c: c[2:].capitalize()))
        res = S.paired_test(df["pre_total"], df["post_total"])
        st.write("**Uji beda pre–post**", res)

with tab_aiken:
    st.subheader("Validitas isi oleh ahli")
    c1, c2, c3 = st.columns(3)
    lo = c1.number_input("Skor terendah skala", 0, 5, 1)
    c = c2.number_input("Jumlah kategori skala", 2, 10, 4)
    thr = c3.number_input("Batas V valid (dari tabel Aiken, sesuai jumlah ahli & kategori)", 0.0, 1.0, 0.0, 0.01,
                          help="Isi dari tabel Aiken (1985). Dasbor ini tidak mengarang batasnya.")
    template(pd.DataFrame({"aspek": ["Kebenaran konsep range", "Kejelasan bahasa santai"], "ahli1": [4, 3], "ahli2": [3, 3], "ahli3": [4, 4]}),
             "templat_validasi.csv", "validasi")
    r = read_csv("Unggah CSV skor validasi", "aiken")
    if r is not None:
        v = S.aiken_v(r, lo=int(lo), c=int(c))
        if thr > 0:
            v["status"] = v["V"].map(lambda x: "Valid" if x >= thr else "Perlu revisi")
        st.dataframe(v.style.format({"V": "{:.3f}"}), width="stretch")
        st.metric("Rata-rata V", f"{v['V'].mean():.3f}")

with tab_prak:
    st.subheader("Angket kepraktisan (skala 1–4)")
    mx = st.number_input("Skor maksimum per butir", 2, 10, 4)
    template(pd.DataFrame({"responden": ["S-8G-001", "S-8G-002"], "b1": [4, 3], "b2": [3, 3], "b3": [4, 4]}), "templat_angket.csv", "angket")
    a = read_csv("Unggah CSV angket", "prak")
    if a is not None:
        res = S.practicality(a, int(mx))
        st.metric("Kepraktisan", f"{res['persentase']:.1f}%", res["kategori"])
        st.dataframe(a.select_dtypes("number").mean().rename("rata-rata per butir"))

with tab_log:
    st.subheader("Data log dari aplikasi (ekspor CSV Mode Guru)")
    st.caption("Log adalah data pendukung, bukan pengganti tes.")
    att = read_csv("CSV jawaban (attempts)", "att")
    ev = read_csv("CSV aktivitas (events) — opsional", "ev")
    if att is not None:
        res = S.log_indicators(att, ev)
        c1, c2, c3 = st.columns(3)
        c1.metric("Siswa", res["siswa"])
        c2.metric("Persen langkah benar", f"{res.get('persen_benar', 0):.1f}%")
        c3.metric("Kesalahan tanda negatif", res.get("kesalahan_tanda", 0))
        if res.get("kesalahan_per_jenis"):
            st.write("**Jenis kesalahan**")
            st.bar_chart(pd.Series(res["kesalahan_per_jenis"]))
        if res.get("beban_per_modul"):
            st.write("**Rata-rata skala beban kognitif per modul (1–9)**")
            st.bar_chart(pd.Series(res["beban_per_modul"]))
        st.json(res)
