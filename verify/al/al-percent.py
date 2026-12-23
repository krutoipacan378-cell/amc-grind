from fractions import Fraction as F

import sympy as sp

from amc import notes, problem

x = sp.symbols("x")
R = sp.Rational


@notes("al-percent")
def _():
    assert F(15, 100) * 80 == 12 and F(11, 10) * F(9, 10) == F(99, 100)
    assert F(25, 125) == F(20, 100) and 1000 * F(11, 10) ** 2 == 1210
    assert (F(1, 10) * 2 + F(2, 10) * 3) / 5 == F(16, 100)
    assert F(10 * 2 + 40 * 1, 3) == 20
    assert 100 * F(3, 2) * F(6, 10) == 90
    assert F(6, 10) / F(15, 100) == 4
    assert F(2 + 4, 8 + 4) == F(1, 2)
    assert 10 * F(8, 10) ** 2 == F(64, 10) and 70 * F(1, 2) + 30 * F(1, 5) == 41
    # Объяснения
    assert F(25, 100) * 140 == 35 and F(45 * 60 + 30 * 40, 100) == 39 and F(6 + 30, 60) == F(3, 5)
    assert (F(40, 100) + F(30, 100)) / 2 == F(35, 100) and 40 - 5 == 35


@problem("al-percent-1")
def _():
    return R(140 * 75, 100)


@problem("al-percent-2")
def _():
    return R(60 * 30 + 40 * 45, 100)


@problem("al-percent-3")
def _():
    return sp.solve(sp.Eq((6 + x) / (30 + x), R(2, 5)))[0]


@problem("al-percent-4")
def _():
    return sp.solve(sp.Eq(160 * (1 - x / 100), 100))[0]


@problem("al-percent-5")
def _():
    return sp.solve(sp.Eq(x * R(10, 100), 5 * R(80, 100)))[0]


@problem("al-percent-6")
def _():
    return sp.solve(sp.Eq(x * R(2, 5) + (50 - x) * R(3, 10), 50 * R(36, 100)))[0]


@problem("al-percent-7")
def _():
    return next(s for s in sp.solve(sp.Eq((40 - x) * (1 - x / 40), R(45, 2))) if 0 < s < 40)


@problem("al-percent-8")
def _():
    return min(b + g for b in range(5, 200, 5) for g in range(4, 200, 4)
               if F(2 * b, 5) / (F(2 * b, 5) + F(g, 4)) == F(3, 5))
