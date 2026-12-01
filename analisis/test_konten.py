"""Soal tes (pre/post) tidak boleh bocor ke konten aplikasi."""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import validate_content as vc  # noqa: E402


@pytest.mark.parametrize("text", [
    "f(x) = −3x + 2", "-3 × (-2) + 2 = -4", "f(x) = 4.000x", '"formula": "4000x"',
    "{x | 0 ≤ x ≤ 5, x ∈ bilangan cacah}", "Range = {−13, −10, −7, −4, −1, 2}", "f(x) = −4x + 3",
])
def test_soal_tes_tertangkap(text):
    assert vc.overlaps_with_tests(text)


@pytest.mark.parametrize("text", [
    "f(x) = −2x + 1", "f(x) = −3x + 20", "f(x) = 3.000x + 5.000", "f(x) = 13.000x", "{x | 0 ≤ x ≤ 3}", "−4x + 1", "x + 2",
])
def test_konten_biasa_lolos(text):
    assert not vc.overlaps_with_tests(text)


def test_seluruh_konten_aplikasi_bersih():
    for pattern in vc.STUDENT_FILES:
        for path in vc.ROOT.glob(pattern):
            for line in path.read_text(encoding="utf-8").splitlines():
                assert not vc.overlaps_with_tests(line), f"{path}: {line.strip()}"
