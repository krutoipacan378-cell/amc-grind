from fractions import Fraction as F
from math import ceil, floor, isqrt

import sympy as sp

from amc import notes, problem

grid = lambda lo, hi, d: (F(n, d) for n in range(lo * d, hi * d + 1))


@notes("al-floor")
def _():
    fl = lambda s: floor(F(s))
    assert fl("3.8") == 3 and fl("5") == 5 and fl("-2.3") == -3
    assert {v for v in grid(0, 20, 10) if floor(v / 2) == 3} == {v for v in grid(0, 20, 10) if 6 <= v < 8}
    assert F("-2.3") - fl("-2.3") == F("0.7")
    assert fl("7.6") == 7 and fl("4.2") == 4
    assert len([n for n in range(1, 101) if n % 7 == 0]) == 14
    assert (ceil(F("3.2")), ceil(F("-3.2")), ceil(6)) == (4, -3, 6)
    # Приёмы
    assert [v for v in grid(-20, 20, 3) if 3 * v == 4 * floor(v) + 1] == [-1, F(1, 3), F(5, 3)]
    assert F("3.4") + 3 == F("6.4")
    assert sum(isqrt(n) for n in range(1, 16)) == 34
    assert {floor(v) + floor(2 * v) for v in grid(0, 20, 2)} == {n for n in range(61) if n % 3 != 2}
    assert [n for n in range(1, 61) if n // 4 + n // 6 == F(5 * n, 12)] == [12, 24, 36, 48, 60]
    # Объяснения
    assert sum(isqrt(n) for n in range(1, 25)) == 70
    six = {floor(v) + floor(2 * v) + floor(3 * v) for v in grid(0, 30, 6)}
    assert len([n for n in range(1, 97) if n in six]) == 64 and not {4, 5, 100} & six and {97, 98, 99} <= six


@problem("al-floor-1")
def _():
    return floor(F("7.4")) + floor(F("-7.4")) + floor(-2)


@problem("al-floor-2")
def _():
    return sum(isqrt(n) == 6 for n in range(1, 1000))


@problem("al-floor-3")
def _():
    good = [n + (F(17, 2) - 2 * n) for n in range(-50, 50) if 0 <= F(17, 2) - 2 * n < 1]
    assert len(good) == 1
    return sp.Rational(good[0].numerator, good[0].denominator)


@problem("al-floor-4")
def _():
    return sum(isqrt(n) for n in range(1, 31))


@problem("al-floor-5")
def _():
    return sum(n // 2 + n // 3 == F(5 * n, 6) for n in range(1, 101))


@problem("al-floor-6")
def _():
    out = set()
    for n in range(-50, 50):
        if 4 * n + 5 >= 0:
            for r in (sp.sqrt(4 * n + 5), -sp.sqrt(4 * n + 5)):
                if sp.floor(r) == n:
                    out.add(r)
    return sum(r**2 for r in out)


@problem("al-floor-7")
def _():
    vals = {floor(v) + floor(2 * v) + floor(3 * v) for v in grid(-2, 30, 6)}
    return len(vals & set(range(1, 101)))
