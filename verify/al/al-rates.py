from fractions import Fraction as F

import sympy as sp

from amc import notes, problem

Q = lambda f: sp.Rational(f.numerator, f.denominator)


@notes("al-rates")
def _():
    assert 60 * F(20, 60) == 20
    assert F(60) / (F(30, 30) + F(30, 60)) == 40
    assert F(100, 30 + 20) == 2
    assert 10 + 2 == 12 and 10 - 2 == 8
    assert 1 / (F(1, 3) + F(1, 6)) == 2 and 1 / (F(1, 3) - F(1, 6)) == 6
    assert 1 / (F(1, 4) + F(1, 6) + F(1, 12)) == 2
    assert F(120) / (F(60, 20) + F(60, 30)) == 24
    assert F(400, 5 - 3) == 200 and F(100 + 300, 20) == 20
    assert 4 * (2 + 4) == 6 * 4
    # Объяснения
    assert 1 / (F(1, 4) + F(1, 6)) == F(12, 5) and 1 / (F(1, 4) + F(1, 6) + F(1, 12)) == 2
    assert 20 * F(120, 50) == 48 and 30 * F(120, 50) == 72
    assert 1 / ((F(1, 2) + F(1, 3)) / 2) == F(12, 5) and F(1, 90) + F(1, 60) == F(1, 36)


@problem("al-rates-1")
def _():
    return Q(F(240) / (F(120, 40) + F(120, 60)))


@problem("al-rates-2")
def _():
    return Q(1 / (F(1, 4) + F(1, 6) - F(1, 12)))


@problem("al-rates-3")
def _():
    t = sp.symbols("t")
    return 20 * sp.solve(20 * t + 30 * (t - 1) - 120)[0]


@problem("al-rates-4")
def _():
    length, v = sp.symbols("L v", positive=True)
    return sp.solve([length - 8 * v, length + 240 - 20 * v])[length]


@problem("al-rates-5")
def _():
    v, c = sp.symbols("v c")
    s = sp.solve([2 * (v + c) - 1, 3 * (v - c) - 1])
    return 1 / s[c]


@problem("al-rates-6")
def _():
    a, b = sp.symbols("a b")
    s = sp.solve([36 * (a + b) - 1, 180 * (a - b) - 1])
    return 1 / s[a]


@problem("al-rates-7")
def _():
    a, b, c = sp.symbols("a b c")
    s = sp.solve([12 * (a + b) - 1, 15 * (b + c) - 1, 20 * (a + c) - 1])
    return (1 - 2 * (s[a] + s[b] + s[c])) / (s[b] + s[c])
