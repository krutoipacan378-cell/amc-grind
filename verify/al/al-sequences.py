from fractions import Fraction as F

import sympy as sp

from amc import notes, problem

b, q, d, m = sp.symbols("b q d m")


@notes("al-sequences")
def _():
    assert list(range(5, 999, 3))[19] == 62 and 10 + 4 * 4 == 26
    assert len(range(7, 101, 3)) == 32 and range(7, 101, 3)[-1] == 100
    assert sum(range(101)) == 5050 and 1 + 3 + 5 + 7 == 16
    assert [3 * 2**i for i in range(6)][5] == 96 and 3 + 6 + 12 + 24 == 45
    k = sp.symbols("k")
    assert sp.summation(sp.Rational(1, 3) ** k, (k, 0, sp.oo)) == sp.Rational(3, 2)
    assert 2 * 10 == 4 + 16 and 10**2 == 4 * 25
    # Приёмы
    assert sum(range(10, 17)) == 91 and 6 * 9 == 54
    assert sum(F(1, i * (i + 1)) for i in range(1, 10)) == F(9, 10)
    assert sp.summation(k / 2**k, (k, 1, sp.oo)) == 2
    assert 5 + 8 + 11 == 24 and 5 * 8 * 11 == 440
    # Объяснения
    assert list(range(2, 999, 5))[23] == 117 and list(range(2, 999, 5))[25] == 127
    assert sum(F(1, i * (i + 2)) for i in range(1, 19, 2)) == F(9, 19)
    assert len(range(1, 20, 2)) == 10


@problem("al-sequences-1")
def _():
    a = sp.symbols("a")
    s = sp.solve([a + 3 * d - 17, a + 9 * d - 47])
    return s[a] + 24 * s[d]


@problem("al-sequences-2")
def _():
    return sum(range(7, 84, 4))


@problem("al-sequences-3")
def _():
    r = next(r for r in range(1, 50) if 6 * r**3 == 162)
    return sum(sp.Rational(6, r) * r**i for i in range(5))


@problem("al-sequences-4")
def _():
    return next(n for n in range(-99, 99) if sum(range(n, n + 25)) == 900)


@problem("al-sequences-5")
def _():
    return sum(sp.Rational(1, i * (i + 2)) for i in range(1, 20, 2))


@problem("al-sequences-6")
def _():
    sols = sp.solve([b - 12 * (1 - q), b**2 - 48 * (1 - q**2)], [b, q])
    good = [s for s in sols if abs(s[1]) < 1 and s[0] != 0]
    assert len(good) == 1
    return good[0][0]


@problem("al-sequences-7")
def _():
    good = [v for v in sp.solve((12 - d + 1) * (12 + d + 43) - 16**2) if v > 0]
    assert len(good) == 1
    return 12 + good[0]
