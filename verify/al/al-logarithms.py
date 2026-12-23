from fractions import Fraction as F
from math import log

import sympy as sp

from amc import notes, problem

x, t, p, q = sp.symbols("x t p q")
L = lambda b, n: sp.simplify(sp.expand_log(sp.log(n), force=True) / sp.log(b))
near = lambda a, b: abs(a - b) < 1e-9


@notes("al-logarithms")
def _():
    assert 2**3 == 8 and F(5) ** -2 == F(1, 25) and 7**0 == 1
    assert 4 * 25 == 10**2 and 9**10 == 3**20 and 8**5 == 32**3 and 2**3 == 8
    assert near(log(3, 2) * log(16, 3), 4)
    assert sp.solve(x * (x - 2) - 8) == [-2, 4]
    # Приёмы
    assert near(log(16, 2) + log(16, 4), 6) and near(log(3, 2) * log(4, 3), 2)
    assert near(4 ** log(4, 2), 16) and near(0.25 ** log(0.25, 2), 16)
    assert len(str(2**100)) == 31
    # Объяснения
    assert near(log(27, 8), log(3, 2)) and near(log(64, 4), 3)


@problem("al-logarithms-1")
def _():
    def exact(b, v):
        return next(n for n in range(-20, 20) if F(b) ** n == v)
    return exact(2, 32) + exact(3, F(1, 9)) + exact(5, 1)


@problem("al-logarithms-2")
def _():
    v = log(4, 6) + 2 * log(3, 6)
    assert 6 ** round(v) == 4 * 3**2 and near(v, round(v))
    return round(v)


@problem("al-logarithms-3")
def _():
    # log_8 9 = k * log_2 3 с рациональным k: из 8^m = 2^(3m) и 9 = 3^2
    k = next(sp.Rational(m, n) for n in range(1, 9) for m in range(1, 9) if near(n * log(9, 8), m * log(3, 2)))
    assert sp.log(9).equals(k * sp.log(8) * sp.log(3) / sp.log(2))
    return rf"$\dfrac{{{k.p}a}}{{{k.q}}}$"


@problem("al-logarithms-4")
def _():
    return sum(r for r in sp.solve(x * (x - 6) - 16) if r > 0 and r - 6 > 0)


@problem("al-logarithms-5")
def _():
    v = 1.0
    for n in range(2, 64):
        v *= log(n + 1) / log(n)
    assert near(v, round(v))
    return round(v)


@problem("al-logarithms-6")
def _():
    out = 1
    for r in sp.solve(t * t - 5 * t + 4):
        v = 2**r
        assert v**r * 16 == v**5
        out *= v
    return out


@problem("al-logarithms-7")
def _():
    s = sp.solve([p + q / 2 - 5, p / 2 + q - 4])
    return 2 ** (s[p] + s[q])
