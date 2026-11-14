import math

import pandas as pd
import pytest

import stats as S


def test_n_gain_and_category():
    assert S.n_gain(8, 20) == pytest.approx(0.75)
    assert S.hake_category(0.75) == "Tinggi"
    assert S.hake_category(0.5) == "Sedang"
    assert S.hake_category(0.1) == "Rendah"
    assert math.isnan(S.n_gain(24, 24))


def test_n_gain_table_per_indicator():
    df = pd.DataFrame({"studentCode": ["A"], "pre_total": [12], "post_total": [18], "pre_reasoning": [3], "post_reasoning": [6]})
    t = S.n_gain_table(df)
    assert t.loc[0, "n_gain"] == pytest.approx(0.5)
    assert t.loc[0, "g_reasoning"] == pytest.approx(1.0)


def test_aiken_v():
    r = pd.DataFrame({"aspek": ["a", "b"], "ahli1": [5, 3], "ahli2": [5, 3], "ahli3": [5, 3]})
    v = S.aiken_v(r, lo=1, c=5)
    assert v["V"].tolist() == pytest.approx([1.0, 0.5])


def test_practicality():
    res = S.practicality(pd.DataFrame({"b1": [4, 3], "b2": [3, 2]}), 4)
    assert res["persentase"] == pytest.approx(75.0)
    assert res["kategori"] == "Praktis"


def test_paired_test_runs():
    pre = pd.Series([5, 6, 8, 9, 10, 7, 6, 8])
    post = pd.Series([12, 14, 15, 13, 18, 16, 11, 17])
    res = S.paired_test(pre, post)
    assert res["signifikan"] is True


def test_log_indicators():
    att = pd.DataFrame({"studentCode": ["A", "A", "B"], "correct": ["true", "false", "false"],
                        "errorType": ["", "sign", "add"], "hintLevel": [0, 3, 1]})
    ev = pd.DataFrame({"studentCode": ["A", "B"], "type": ["load_rating", "notation_open"],
                       "payload": ['{"module":"M4","value":6}', '{}']})
    res = S.log_indicators(att, ev)
    assert res["kesalahan_tanda"] == 1
    assert res["buka_kamus"] == 1
    assert res["beban_per_modul"] == {"M4": 6.0}
