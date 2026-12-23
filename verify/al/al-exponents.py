from fractions import Fraction as F

import sympy as sp

from amc import notes, problem

x = sp.symbols("x", real=True)
s = sp.sqrt


@notes("al-exponents")
def _():
    assert F(2**7 * 2**2, 2**4) == 32 and 4**5 == 1024 and 2**4 * 5**4 == 10**4
    assert F(2) ** -3 == F(1, 8) and F(2, 3) ** -2 == F(9, 4)
    assert sp.Integer(8) ** sp.Rational(2, 3) == 4
    assert 2**10 + 2**12 == 5 * 2**10 and s(72) == 6 * s(2)
    assert sp.radsimp(1 / (s(5) - 2)) == s(5) + 2
    assert sp.solve(3 * x - 2 * x - 2) == [2] and 8**2 == 4**3
    assert 2**7 * 5**4 == 80000 and 3 * 3**8 == 3**9
    assert sp.expand((s(5) + s(3)) ** 2) == 8 + 2 * s(15)
    assert [n for n in range(-50, 50) if n != 2 and F(n - 2) ** (n + 1) == 1] == [-1, 1, 3]
    # Объяснения
    assert F(2) ** (10 + 6 - 15) == 2 and 16 * 4**20 == 4**22
    assert sp.solve(2 * x**2 - 3 * x - 9) == [-sp.Rational(3, 2), 3]
    assert sp.expand((3 + s(2)) ** 2) == 11 + 6 * s(2)


@problem("al-exponents-1")
def _():
    return sp.Rational(4**5 * 8**3, 2**15)


@problem("al-exponents-2")
def _():
    return sp.simplify(9 ** (sp.log(5) / sp.log(3)) * 9)


@problem("al-exponents-3")
def _():
    return len(str(4**13 * 5**22))


@problem("al-exponents-4")
def _():
    total = sum([4**20] * 16)
    return next(n for n in range(500) if 2**n == total)


@problem("al-exponents-5")
def _():
    r = sp.solve(2 * x**2 - 3 * (x + 3))
    assert all(abs(float(9 ** (v**2) - 27 ** (v + 3))) < 1e-6 for v in r) and len(r) == 2
    return r[0] * r[1]


@problem("al-exponents-6")
def _():
    v = s(11 + 6 * s(2)) + s(11 - 6 * s(2))
    return sp.sqrtdenest(v)


@problem("al-exponents-7")
def _():
    return sum(n for n in range(-60, 60) if not (n == 6) and F(n - 6) ** (n * n - 9) == 1)
